import { supabase } from '../lib/supabase';

export interface AIInsight {
  id: string;
  type: 'optimization' | 'warning' | 'opportunity' | 'trend';
  title: string;
  description: string;
  actionable: boolean;
  priority: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  metadata?: any;
}

export async function generateAnalyticsInsights(metrics: any): Promise<AIInsight[]> {
  const insights: AIInsight[] = [];

  if (metrics.conversionRate < 30) {
    insights.push({
      id: 'conv-1',
      type: 'warning',
      title: 'Low Conversion Rate Detected',
      description: `Current conversion rate of ${metrics.conversionRate.toFixed(1)}% is below industry standard. Consider optimizing your intake flow and value proposition.`,
      actionable: true,
      priority: 'high',
      confidence: 0.92
    });
  }

  if (metrics.totalScans > 0 && metrics.totalClients / metrics.totalScans < 0.5) {
    insights.push({
      id: 'conv-2',
      type: 'opportunity',
      title: 'Scan-to-Client Conversion Opportunity',
      description: `Only ${Math.round((metrics.totalClients / metrics.totalScans) * 100)}% of scans convert to clients. Implement follow-up automation to increase conversion.`,
      actionable: true,
      priority: 'medium',
      confidence: 0.88
    });
  }

  if (metrics.avgBGI > 7.5) {
    insights.push({
      id: 'pos-1',
      type: 'opportunity',
      title: 'High-Quality Brand Performance',
      description: `Average Brand Gravity Index of ${metrics.avgBGI.toFixed(1)} indicates strong brand positioning. Leverage this in marketing materials.`,
      actionable: true,
      priority: 'medium',
      confidence: 0.95
    });
  }

  if (metrics.totalRevenue > 1000 && metrics.totalScans > 0) {
    const revenuePerScan = metrics.totalRevenue / metrics.totalScans;
    insights.push({
      id: 'rev-1',
      type: 'trend',
      title: 'Revenue Per Scan Analysis',
      description: `Current average: $${revenuePerScan.toFixed(2)} per scan. Consider premium upsells to increase this metric.`,
      actionable: true,
      priority: 'low',
      confidence: 0.85
    });
  }

  return insights;
}

export async function generateClientInsights(clientData: any[]): Promise<AIInsight[]> {
  const insights: AIInsight[] = [];

  const inactiveClients = clientData.filter(c => {
    const lastActivity = new Date(c.created_at);
    const daysSinceActivity = (Date.now() - lastActivity.getTime()) / (1000 * 60 * 60 * 24);
    return daysSinceActivity > 30;
  });

  if (inactiveClients.length > 0) {
    insights.push({
      id: 'client-1',
      type: 'warning',
      title: 'Inactive Clients Detected',
      description: `${inactiveClients.length} clients haven't engaged in 30+ days. Deploy re-engagement campaign.`,
      actionable: true,
      priority: 'high',
      confidence: 0.90
    });
  }

  const highValueClients = clientData.filter(c => c.brand_gravity_index > 7.5);
  if (highValueClients.length > 0) {
    insights.push({
      id: 'client-2',
      type: 'opportunity',
      title: 'Premium Client Upsell Potential',
      description: `${highValueClients.length} clients have high BGI scores. Perfect candidates for premium services.`,
      actionable: true,
      priority: 'medium',
      confidence: 0.88
    });
  }

  return insights;
}

export async function generateScanInsights(scan: any): Promise<AIInsight[]> {
  const insights: AIInsight[] = [];

  if (!scan.scan_data) return insights;

  const data = scan.scan_data;
  const avgScore = data.rubric_scores?.reduce((sum: number, s: any) => sum + s.score, 0) / (data.rubric_scores?.length || 1);

  if (avgScore < 6) {
    insights.push({
      id: 'scan-1',
      type: 'warning',
      title: 'Below Average Performance',
      description: 'This brand shows significant improvement opportunities across multiple dimensions. Recommend comprehensive strategy overhaul.',
      actionable: true,
      priority: 'high',
      confidence: 0.93
    });
  }

  if (data.blind_spots && data.blind_spots.length > 3) {
    insights.push({
      id: 'scan-2',
      type: 'optimization',
      title: 'Multiple Blind Spots Identified',
      description: `${data.blind_spots.length} critical blind spots detected. Prioritize immediate action on high-impact areas.`,
      actionable: true,
      priority: 'critical',
      confidence: 0.96
    });
  }

  if (data.competitive_advantages && data.competitive_advantages.length > 0) {
    insights.push({
      id: 'scan-3',
      type: 'opportunity',
      title: 'Competitive Advantages Found',
      description: `${data.competitive_advantages.length} unique strengths identified. Amplify these in market positioning.`,
      actionable: true,
      priority: 'medium',
      confidence: 0.89
    });
  }

  return insights;
}

export async function generateReportInsights(allScans: any[]): Promise<AIInsight[]> {
  const insights: AIInsight[] = [];

  if (allScans.length === 0) return insights;

  const recentScans = allScans.filter(s => {
    const scanDate = new Date(s.created_at);
    const daysSince = (Date.now() - scanDate.getTime()) / (1000 * 60 * 60 * 24);
    return daysSince <= 7;
  });

  if (recentScans.length > 5) {
    insights.push({
      id: 'report-1',
      type: 'trend',
      title: 'High Scan Volume This Week',
      description: `${recentScans.length} scans completed in the last 7 days. Traffic is trending up.`,
      actionable: false,
      priority: 'low',
      confidence: 0.99
    });
  }

  const scansByMode = allScans.reduce((acc, scan) => {
    acc[scan.scan_mode] = (acc[scan.scan_mode] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const mostPopularMode = Object.entries(scansByMode).sort(([,a], [,b]) => b - a)[0];
  if (mostPopularMode) {
    insights.push({
      id: 'report-2',
      type: 'trend',
      title: `${mostPopularMode[0]} Mode Popular`,
      description: `${mostPopularMode[1]} scans (${Math.round((mostPopularMode[1] / allScans.length) * 100)}%) used ${mostPopularMode[0]} mode. Consider promoting this package.`,
      actionable: true,
      priority: 'low',
      confidence: 0.91
    });
  }

  return insights;
}

export async function getAIHealthStatus(): Promise<{
  status: 'healthy' | 'warning' | 'critical';
  score: number;
  issues: string[];
  recommendations: string[];
}> {
  const { data: alerts } = await supabase
    .from('ai_monitoring_alerts')
    .select('*')
    .in('status', ['new', 'acknowledged']);

  const criticalCount = alerts?.filter(a => a.severity === 'critical').length || 0;
  const warningCount = alerts?.filter(a => a.severity === 'warning').length || 0;

  let status: 'healthy' | 'warning' | 'critical' = 'healthy';
  let score = 100;
  const issues: string[] = [];
  const recommendations: string[] = [];

  if (criticalCount > 0) {
    status = 'critical';
    score = Math.max(0, 100 - (criticalCount * 30));
    issues.push(`${criticalCount} critical alerts require immediate attention`);
    recommendations.push('Navigate to AI Control Center to review and resolve critical issues');
  } else if (warningCount > 0) {
    status = 'warning';
    score = Math.max(60, 100 - (warningCount * 10));
    issues.push(`${warningCount} warnings detected`);
    recommendations.push('Review AI monitoring alerts to prevent escalation');
  } else {
    recommendations.push('All systems operating optimally');
  }

  return { status, score, issues, recommendations };
}

export async function generateDashboardAIWidget(): Promise<{
  insights: AIInsight[];
  healthStatus: any;
  quickActions: Array<{ label: string; action: string; priority: string }>;
}> {
  const healthStatus = await getAIHealthStatus();

  const quickActions = [];

  if (healthStatus.status === 'critical') {
    quickActions.push({
      label: 'Resolve Critical Alerts',
      action: 'qacontrol',
      priority: 'critical'
    });
  }

  quickActions.push(
    {
      label: 'View AI Insights',
      action: 'analytics',
      priority: 'medium'
    },
    {
      label: 'Check System Health',
      action: 'qacontrol',
      priority: 'low'
    }
  );

  return {
    insights: [],
    healthStatus,
    quickActions: quickActions.slice(0, 3)
  };
}

export async function generateCouponInsights(): Promise<AIInsight[]> {
  const insights: AIInsight[] = [];

  try {
    const { data: coupons } = await supabase
      .from('coupon_codes')
      .select('*')
      .eq('is_active', true);

    if (!coupons || coupons.length === 0) {
      insights.push({
        id: 'coupon-1',
        type: 'opportunity',
        title: 'No Active Coupons Found',
        description: 'Create promotional codes to boost conversions. Consider offering 15-20% discounts for first-time users or weekend specials.',
        actionable: true,
        priority: 'medium',
        confidence: 0.95
      });
      return insights;
    }

    const now = new Date();
    const expiringCoupons = coupons.filter(c => {
      if (!c.valid_until) return false;
      const expiryDate = new Date(c.valid_until);
      const daysUntilExpiry = (expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      return daysUntilExpiry > 0 && daysUntilExpiry <= 7;
    });

    if (expiringCoupons.length > 0) {
      insights.push({
        id: 'coupon-2',
        type: 'warning',
        title: 'Coupons Expiring Soon',
        description: `${expiringCoupons.length} coupon(s) expiring within 7 days. Consider extending validity or creating replacement campaigns.`,
        actionable: true,
        priority: 'medium',
        confidence: 0.99
      });
    }

    const highUsageCoupons = coupons.filter(c =>
      c.max_uses && c.times_used >= c.max_uses * 0.8
    );

    if (highUsageCoupons.length > 0) {
      insights.push({
        id: 'coupon-3',
        type: 'opportunity',
        title: 'High-Performing Coupons Detected',
        description: `${highUsageCoupons.length} coupon(s) at 80%+ capacity. Clone successful codes with similar offers to maintain momentum.`,
        actionable: true,
        priority: 'high',
        confidence: 0.92
      });
    }

    const underutilizedCoupons = coupons.filter(c =>
      c.times_used === 0 &&
      new Date(c.created_at).getTime() < now.getTime() - (7 * 24 * 60 * 60 * 1000)
    );

    if (underutilizedCoupons.length > 0) {
      insights.push({
        id: 'coupon-4',
        type: 'optimization',
        title: 'Unused Coupons Need Promotion',
        description: `${underutilizedCoupons.length} coupon(s) have zero usage after 7+ days. Increase visibility through email campaigns or landing page banners.`,
        actionable: true,
        priority: 'medium',
        confidence: 0.87
      });
    }

    const totalRedemptions = coupons.reduce((sum, c) => sum + c.times_used, 0);
    const avgRedemptionRate = totalRedemptions / coupons.length;

    if (avgRedemptionRate > 5) {
      insights.push({
        id: 'coupon-5',
        type: 'trend',
        title: 'Strong Coupon Performance',
        description: `Average ${avgRedemptionRate.toFixed(1)} redemptions per coupon. Your promotional strategy is effective - continue current approach.`,
        actionable: false,
        priority: 'low',
        confidence: 0.94
      });
    }

  } catch (error) {
    console.error('Error generating coupon insights:', error);
  }

  return insights;
}

export async function getBackupHealthStatus(): Promise<{
  status: 'healthy' | 'warning' | 'critical';
  lastBackup: Date | null;
  backupCount: number;
  totalSize: number;
  recommendations: string[];
}> {
  try {
    const { data: backups } = await supabase
      .from('backup_metadata')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);

    const now = new Date();
    const lastBackup = backups?.[0]?.created_at ? new Date(backups[0].created_at) : null;
    const hoursSinceBackup = lastBackup
      ? (now.getTime() - lastBackup.getTime()) / (1000 * 60 * 60)
      : null;

    let status: 'healthy' | 'warning' | 'critical' = 'healthy';
    const recommendations: string[] = [];

    if (!lastBackup) {
      status = 'critical';
      recommendations.push('No backups found - run initial backup immediately');
    } else if (hoursSinceBackup && hoursSinceBackup > 48) {
      status = 'critical';
      recommendations.push('Last backup over 48 hours ago - schedule backup now');
    } else if (hoursSinceBackup && hoursSinceBackup > 30) {
      status = 'warning';
      recommendations.push('Backup overdue - verify automated schedule is active');
    } else {
      recommendations.push('Backup schedule running normally');
    }

    const totalSize = backups?.reduce((sum, b) => sum + (b.size_bytes || 0), 0) || 0;
    const backupCount = backups?.length || 0;

    if (backupCount < 3) {
      recommendations.push('Maintain at least 7 days of backup history for safety');
    }

    if (totalSize > 1024 * 1024 * 1024 * 10) {
      recommendations.push('Backup storage exceeding 10GB - consider archive rotation policy');
    }

    return {
      status,
      lastBackup,
      backupCount,
      totalSize,
      recommendations
    };

  } catch (error) {
    console.error('Error checking backup health:', error);
    return {
      status: 'warning',
      lastBackup: null,
      backupCount: 0,
      totalSize: 0,
      recommendations: ['Unable to verify backup status - check system logs']
    };
  }
}
