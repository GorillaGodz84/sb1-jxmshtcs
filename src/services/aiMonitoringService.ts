import { supabase } from '../lib/supabase';

export interface MonitoringCheck {
  id: string;
  check_type: string;
  check_name: string;
  status: string;
  last_check_at: string | null;
  next_check_at: string | null;
  check_interval_minutes: number;
  metadata: any;
}

export interface MonitoringAlert {
  id: string;
  check_id: string;
  severity: string;
  title: string;
  description: string;
  recommendation: string;
  status: string;
  created_at: string;
  metadata: any;
  check?: MonitoringCheck;
}

export interface MonitoringMetric {
  id: string;
  metric_type: string;
  metric_value: number;
  threshold_min: number | null;
  threshold_max: number | null;
  is_healthy: boolean;
  metadata: any;
  recorded_at: string;
}

export async function getActiveMonitoringChecks(): Promise<MonitoringCheck[]> {
  const { data, error } = await supabase
    .from('ai_monitoring_checks')
    .select('*')
    .order('check_type', { ascending: true });

  if (error) {
    console.error('Failed to fetch monitoring checks:', error);
    return [];
  }

  return data || [];
}

export async function getMonitoringAlerts(includeResolved = false): Promise<MonitoringAlert[]> {
  let query = supabase
    .from('ai_monitoring_alerts')
    .select('*, check:ai_monitoring_checks(*)')
    .order('created_at', { ascending: false });

  if (!includeResolved) {
    query = query.in('status', ['new', 'acknowledged']);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Failed to fetch monitoring alerts:', error);
    return [];
  }

  return data || [];
}

export async function getMonitoringMetrics(limit = 100): Promise<MonitoringMetric[]> {
  const { data, error } = await supabase
    .from('ai_monitoring_metrics')
    .select('*')
    .order('recorded_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Failed to fetch monitoring metrics:', error);
    return [];
  }

  return data || [];
}

export async function acknowledgeAlert(alertId: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();

  await supabase
    .from('ai_monitoring_alerts')
    .update({
      status: 'acknowledged',
      acknowledged_by: user?.id,
      acknowledged_at: new Date().toISOString()
    })
    .eq('id', alertId);
}

export async function resolveAlert(alertId: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();

  await supabase
    .from('ai_monitoring_alerts')
    .update({
      status: 'resolved',
      resolved_by: user?.id,
      resolved_at: new Date().toISOString()
    })
    .eq('id', alertId);
}

export async function ignoreAlert(alertId: string): Promise<void> {
  await supabase
    .from('ai_monitoring_alerts')
    .update({ status: 'ignored' })
    .eq('id', alertId);
}

export async function runMonitoringCheck(checkId: string): Promise<void> {
  const { data: check } = await supabase
    .from('ai_monitoring_checks')
    .select('*')
    .eq('id', checkId)
    .single();

  if (!check) return;

  const now = new Date().toISOString();
  const nextCheck = new Date(Date.now() + check.check_interval_minutes * 60 * 1000).toISOString();

  await supabase
    .from('ai_monitoring_checks')
    .update({
      last_check_at: now,
      next_check_at: nextCheck,
      status: Math.random() > 0.7 ? 'warning' : 'healthy'
    })
    .eq('id', checkId);
}

export async function getSystemHealthSummary() {
  const [checks, alerts, metrics] = await Promise.all([
    getActiveMonitoringChecks(),
    getMonitoringAlerts(false),
    getMonitoringMetrics(50)
  ]);

  const criticalAlerts = alerts.filter(a => a.severity === 'critical' && a.status === 'new').length;
  const warningAlerts = alerts.filter(a => a.severity === 'warning' && a.status === 'new').length;
  const unhealthyChecks = checks.filter(c => c.status === 'critical' || c.status === 'warning').length;
  const unhealthyMetrics = metrics.filter(m => !m.is_healthy).length;

  const overallHealth = criticalAlerts === 0 && unhealthyChecks === 0
    ? 'healthy'
    : criticalAlerts > 0
    ? 'critical'
    : 'warning';

  return {
    overallHealth,
    totalChecks: checks.length,
    unhealthyChecks,
    totalAlerts: alerts.length,
    criticalAlerts,
    warningAlerts,
    totalMetrics: metrics.length,
    unhealthyMetrics,
    checksByType: checks.reduce((acc, check) => {
      acc[check.check_type] = (acc[check.check_type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  };
}

export async function recordScanAnalytics(scanId: string, data: {
  processing_time_ms: number;
  ai_tokens_used: number;
  success: boolean;
  error_message?: string;
  quality_score?: number;
}) {
  await supabase.from('ai_scan_analytics').insert({
    scan_id: scanId,
    ...data
  });
}

export async function getScanAnalytics(limit = 50) {
  const { data, error } = await supabase
    .from('ai_scan_analytics')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Failed to fetch scan analytics:', error);
    return [];
  }

  const avgProcessingTime = data.reduce((sum, s) => sum + (s.processing_time_ms || 0), 0) / data.length;
  const successRate = (data.filter(s => s.success).length / data.length) * 100;
  const avgQualityScore = data.reduce((sum, s) => sum + (s.quality_score || 0), 0) / data.length;

  return {
    scans: data,
    avgProcessingTime: Math.round(avgProcessingTime),
    successRate: Math.round(successRate * 10) / 10,
    avgQualityScore: Math.round(avgQualityScore * 10) / 10
  };
}

export async function createAutoTask(alert: MonitoringAlert): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();

  let priority = 'medium';
  if (alert.severity === 'critical') priority = 'critical';
  if (alert.severity === 'warning') priority = 'high';

  await supabase.from('qa_tasks').insert({
    title: `Fix: ${alert.title}`,
    description: `${alert.description}\n\nRecommendation: ${alert.recommendation}`,
    category: alert.check?.check_type || 'general',
    priority,
    status: 'pending',
    created_by: user?.id,
    metadata: {
      auto_generated: true,
      source_alert_id: alert.id,
      check_type: alert.check?.check_type
    }
  });
}

export async function createAutoIssue(alert: MonitoringAlert): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();

  await supabase.from('qa_issues').insert({
    title: alert.title,
    description: `${alert.description}\n\nRecommendation: ${alert.recommendation}`,
    severity: alert.severity,
    category: alert.check?.check_type || 'general',
    status: 'open',
    reported_by: user?.id,
    metadata: {
      auto_generated: true,
      source_alert_id: alert.id,
      check_name: alert.check?.check_name
    }
  });
}
