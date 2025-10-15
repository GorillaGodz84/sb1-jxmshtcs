import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { checkRateLimit } from "../_shared/rateLimit.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const TABLES_TO_BACKUP = [
  'user_profiles',
  'brand_scans',
  'brand_metrics',
  'payments',
  'premium_analyses',
  'social_scans',
  'coupon_codes',
  'client_intelligence',
  'freelance_opportunities',
  'outreach_emails',
  'outreach_sequences',
  'qa_test_cases',
  'qa_test_runs',
  'ai_performance_metrics',
  'audit_logs'
];

interface BackupRequest {
  backupType?: 'full' | 'manual';
  tables?: string[];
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

async function backupTable(
  supabase: any,
  backupId: string,
  tableName: string
): Promise<{ success: boolean; recordCount: number; error?: string }> {
  try {
    const { data, error } = await supabase
      .from(tableName)
      .select('*');

    if (error) {
      console.error(`Error backing up ${tableName}:`, error);
      return { success: false, recordCount: 0, error: error.message };
    }

    const recordCount = data?.length || 0;

    if (recordCount > 0) {
      const { error: snapshotError } = await supabase
        .from('backup_data_snapshots')
        .insert({
          backup_id: backupId,
          table_name: tableName,
          record_count: recordCount,
          data_snapshot: data
        });

      if (snapshotError) {
        console.error(`Error saving snapshot for ${tableName}:`, snapshotError);
        return { success: false, recordCount: 0, error: snapshotError.message };
      }
    }

    return { success: true, recordCount };
  } catch (error) {
    console.error(`Exception backing up ${tableName}:`, error);
    return { success: false, recordCount: 0, error: error.message };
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

    const rateLimit = checkRateLimit(authHeader, 10, 3600000);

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
            "X-RateLimit-Limit": "10",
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

    const { backupType = 'manual', tables = TABLES_TO_BACKUP }: BackupRequest =
      req.method === 'POST' ? await req.json() : {};

    const backupName = `${backupType}_backup_${new Date().toISOString().replace(/[:.]/g, '-')}`;
    const restorePointName = `restore_point_${Date.now()}`;

    const { data: backup, error: backupError } = await supabase
      .from('database_backups')
      .insert({
        backup_name: backupName,
        backup_type: backupType,
        status: 'in_progress',
        restore_point_name: restorePointName,
        tables_backed_up: tables
      })
      .select()
      .single();

    if (backupError) {
      console.error('Error creating backup record:', backupError);
      return new Response(
        JSON.stringify({ error: "Failed to create backup record" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let totalRecords = 0;
    let totalSize = 0;
    const backedUpTables: string[] = [];
    const errors: string[] = [];

    for (const tableName of tables) {
      const result = await backupTable(supabase, backup.id, tableName);

      if (result.success) {
        totalRecords += result.recordCount;
        backedUpTables.push(tableName);
        totalSize += JSON.stringify({ table: tableName, count: result.recordCount }).length;
      } else {
        errors.push(`${tableName}: ${result.error}`);
      }
    }

    const finalStatus = errors.length === 0 ? 'completed' :
                       backedUpTables.length === 0 ? 'failed' : 'completed';

    await supabase
      .from('database_backups')
      .update({
        status: finalStatus,
        total_records: totalRecords,
        backup_size_bytes: totalSize,
        completed_at: new Date().toISOString(),
        tables_backed_up: backedUpTables,
        error_message: errors.length > 0 ? errors.join('; ') : null
      })
      .eq('id', backup.id);

    return new Response(
      JSON.stringify({
        success: true,
        backup: {
          id: backup.id,
          name: backupName,
          restore_point: restorePointName,
          status: finalStatus,
          total_records: totalRecords,
          size_bytes: totalSize,
          tables_backed_up: backedUpTables.length,
          errors: errors.length > 0 ? errors : undefined
        }
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );

  } catch (error) {
    console.error('Backup error:', error);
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
