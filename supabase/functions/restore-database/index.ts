import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { checkRateLimit } from "../_shared/rateLimit.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface RestoreRequest {
  backupId?: string;
  restorePointName?: string;
  tables?: string[];
  mode?: 'overwrite' | 'merge';
}

async function verifyAdmin(supabase: any): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return false;

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('is_admin')
    .eq('user_id', user.id)
    .maybeSingle();

  return profile?.is_admin === true;
}

async function restoreTable(
  supabase: any,
  tableName: string,
  data: any[],
  mode: 'overwrite' | 'merge'
): Promise<{ success: boolean; recordsRestored: number; error?: string }> {
  try {
    if (mode === 'overwrite') {
      const { error: deleteError } = await supabase
        .from(tableName)
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000');

      if (deleteError) {
        console.error(`Error clearing ${tableName}:`, deleteError);
        return { success: false, recordsRestored: 0, error: deleteError.message };
      }
    }

    if (data.length === 0) {
      return { success: true, recordsRestored: 0 };
    }

    const BATCH_SIZE = 100;
    let totalRestored = 0;

    for (let i = 0; i < data.length; i += BATCH_SIZE) {
      const batch = data.slice(i, i + BATCH_SIZE);

      const { error: insertError } = await supabase
        .from(tableName)
        .upsert(batch, {
          onConflict: 'id',
          ignoreDuplicates: mode === 'merge'
        });

      if (insertError) {
        console.error(`Error restoring batch to ${tableName}:`, insertError);
        return {
          success: false,
          recordsRestored: totalRestored,
          error: insertError.message
        };
      }

      totalRestored += batch.length;
    }

    return { success: true, recordsRestored: totalRestored };
  } catch (error) {
    console.error(`Exception restoring ${tableName}:`, error);
    return { success: false, recordsRestored: 0, error: error.message };
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Authorization required" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const rateLimit = checkRateLimit(authHeader, 5, 3600000);

    if (!rateLimit.allowed) {
      return new Response(
        JSON.stringify({
          error: "Rate limit exceeded",
          retryAfter: Math.ceil((rateLimit.resetAt - Date.now()) / 1000),
        }),
        {
          status: 429,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
            "X-RateLimit-Limit": "5",
            "X-RateLimit-Remaining": rateLimit.remaining.toString(),
            "X-RateLimit-Reset": new Date(rateLimit.resetAt).toISOString(),
          },
        }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      },
      global: {
        headers: {
          Authorization: authHeader
        }
      }
    });

    const isAdmin = await verifyAdmin(supabase);
    if (!isAdmin) {
      return new Response(
        JSON.stringify({ error: "Admin access required" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const {
      backupId,
      restorePointName,
      tables,
      mode = 'merge'
    }: RestoreRequest = await req.json();

    if (!backupId && !restorePointName) {
      return new Response(
        JSON.stringify({ error: "Either backupId or restorePointName is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let backupQuery = supabase
      .from('database_backups')
      .select('*')
      .eq('status', 'completed');

    if (backupId) {
      backupQuery = backupQuery.eq('id', backupId);
    } else {
      backupQuery = backupQuery.eq('restore_point_name', restorePointName);
    }

    const { data: backup, error: backupError } = await backupQuery.maybeSingle();

    if (backupError || !backup) {
      return new Response(
        JSON.stringify({ error: "Backup not found or not completed" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: snapshots, error: snapshotError } = await supabase
      .from('backup_data_snapshots')
      .select('*')
      .eq('backup_id', backup.id);

    if (snapshotError || !snapshots || snapshots.length === 0) {
      return new Response(
        JSON.stringify({ error: "Backup data not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const tablesToRestore = tables || snapshots.map(s => s.table_name);
    let totalRestored = 0;
    const restoredTables: string[] = [];
    const errors: string[] = [];

    for (const snapshot of snapshots) {
      if (!tablesToRestore.includes(snapshot.table_name)) continue;

      const result = await restoreTable(
        supabase,
        snapshot.table_name,
        snapshot.data_snapshot,
        mode
      );

      if (result.success) {
        totalRestored += result.recordsRestored;
        restoredTables.push(snapshot.table_name);
      } else {
        errors.push(`${snapshot.table_name}: ${result.error}`);
      }
    }

    await supabase.from('audit_logs').insert({
      action: 'database_restored',
      metadata: {
        backup_id: backup.id,
        backup_name: backup.backup_name,
        restore_mode: mode,
        tables_restored: restoredTables.length,
        total_records: totalRestored,
        errors: errors.length > 0 ? errors : null
      }
    });

    return new Response(
      JSON.stringify({
        success: true,
        restore: {
          backup_name: backup.backup_name,
          restore_point: backup.restore_point_name,
          mode,
          tables_restored: restoredTables.length,
          total_records: totalRestored,
          restored_tables: restoredTables,
          errors: errors.length > 0 ? errors : undefined
        }
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );

  } catch (error) {
    console.error('Restore error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});
