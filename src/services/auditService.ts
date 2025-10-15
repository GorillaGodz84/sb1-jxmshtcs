import { supabase } from '../lib/supabase';

export interface AuditEventDetails {
  [key: string]: any;
}

export const AuditActions = {
  // User Authentication
  EMAIL_LOGIN: 'email_login',
  EMAIL_SIGNUP: 'email_signup',
  GOOGLE_LOGIN: 'google_login',
  LOGOUT: 'logout',

  // User Actions
  PROFILE_UPDATE: 'profile_update',
  SCAN_CREATED: 'scan_created',
  SCAN_VIEWED: 'scan_viewed',
  PAYMENT_INITIATED: 'payment_initiated',
  PAYMENT_COMPLETED: 'payment_completed',
  DATA_EXPORT: 'data_export',

  // System Admin Actions
  ADMIN_ACTION: 'admin_action',
  SYSTEM_HEALTH_CHECK: 'system_health_check',
  DATABASE_AUDIT: 'database_audit',
  RLS_POLICY_AUDIT: 'rls_policy_audit',
  PAYMENT_SYSTEM_AUDIT: 'payment_system_audit',
  WEBHOOK_VERIFICATION: 'webhook_verification',
  BACKUP_CREATED: 'backup_created',
  BACKUP_RESTORED: 'backup_restored',
  SECURITY_SCAN: 'security_scan',
  PERFORMANCE_AUDIT: 'performance_audit',
  USER_DATA_AUDIT: 'user_data_audit',
  COMPLIANCE_CHECK: 'compliance_check',

  // Webhook Events
  PAYPAL_WEBHOOK: 'paypal_webhook',
  PAYMENT_REFUNDED: 'payment_refunded',
  PAYMENT_DISPUTED: 'payment_disputed',
} as const;

export type AuditAction = typeof AuditActions[keyof typeof AuditActions];

export async function logAuditEvent(
  action: AuditAction,
  details: AuditEventDetails = {},
  ipAddress?: string,
  userAgent?: string
): Promise<void> {
  try {
    await supabase.from('audit_log').insert({
      action,
      details,
      ip_address: ipAddress,
      user_agent: userAgent,
    });
  } catch (err) {
    console.error('Failed to log audit event:', err);
  }
}

export async function getAuditLogs(userId?: string, limit: number = 50) {
  try {
    let query = supabase
      .from('audit_log')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (userId) {
      query = query.eq('user_id', userId);
    }

    const { data, error } = await query;

    if (error) throw error;
    return data;
  } catch (err) {
    console.error('Failed to fetch audit logs:', err);
    return [];
  }
}

export async function ensureUserProfile(user: any) {
  const { data: existingProfile } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (!existingProfile) {
    const googleSub = user.user_metadata?.sub || user.user_metadata?.provider_id;
    const { data: newProfile } = await supabase
      .from('user_profiles')
      .insert({
        id: user.id,
        email: user.email,
        full_name: user.user_metadata?.full_name || user.user_metadata?.name,
        google_sub: googleSub,
        google_avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture,
        email_verified: user.email_confirmed_at ? true : false,
        last_login_at: new Date().toISOString(),
      })
      .select()
      .single();
    return newProfile;
  } else {
    await supabase
      .from('user_profiles')
      .update({ last_login_at: new Date().toISOString() })
      .eq('id', user.id);
    return existingProfile;
  }
}

// QA & System Audit Functions
export async function logSystemHealthCheck(details: AuditEventDetails) {
  return logAuditEvent(AuditActions.SYSTEM_HEALTH_CHECK, details);
}

export async function logDatabaseAudit(details: AuditEventDetails) {
  return logAuditEvent(AuditActions.DATABASE_AUDIT, details);
}

export async function logRLSPolicyAudit(details: AuditEventDetails) {
  return logAuditEvent(AuditActions.RLS_POLICY_AUDIT, details);
}

export async function logPaymentSystemAudit(details: AuditEventDetails) {
  return logAuditEvent(AuditActions.PAYMENT_SYSTEM_AUDIT, details);
}

export async function logWebhookVerification(details: AuditEventDetails) {
  return logAuditEvent(AuditActions.WEBHOOK_VERIFICATION, details);
}

export async function logSecurityScan(details: AuditEventDetails) {
  return logAuditEvent(AuditActions.SECURITY_SCAN, details);
}

export async function logComplianceCheck(details: AuditEventDetails) {
  return logAuditEvent(AuditActions.COMPLIANCE_CHECK, details);
}
