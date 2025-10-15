import { supabase } from '../lib/supabase';

export interface AnalyticsEvent {
  event_type: 'page_view' | 'button_click' | 'scan_start' | 'upsell_view' | 'upsell_click' | 'dashboard_view' | 'feature_interaction';
  event_name: string;
  metadata?: Record<string, any>;
}

class AnalyticsService {
  private sessionId: string;

  constructor() {
    this.sessionId = this.getOrCreateSessionId();
  }

  private getOrCreateSessionId(): string {
    let sessionId = sessionStorage.getItem('analytics_session_id');
    if (!sessionId) {
      sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem('analytics_session_id', sessionId);
    }
    return sessionId;
  }

  async track(event: AnalyticsEvent): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      await supabase.from('analytics_events').insert({
        event_type: event.event_type,
        event_name: event.event_name,
        user_id: user?.id || null,
        session_id: this.sessionId,
        metadata: event.metadata || {},
      });
    } catch (error) {
      console.error('Analytics tracking error:', error);
    }
  }

  trackPageView(pageName: string, metadata?: Record<string, any>): void {
    this.track({
      event_type: 'page_view',
      event_name: pageName,
      metadata,
    });
  }

  trackButtonClick(buttonName: string, metadata?: Record<string, any>): void {
    this.track({
      event_type: 'button_click',
      event_name: buttonName,
      metadata,
    });
  }

  trackScanStart(scanMode: string, metadata?: Record<string, any>): void {
    this.track({
      event_type: 'scan_start',
      event_name: `scan_${scanMode}`,
      metadata: { scan_mode: scanMode, ...metadata },
    });
  }

  trackUpsellView(upsellName: string, metadata?: Record<string, any>): void {
    this.track({
      event_type: 'upsell_view',
      event_name: upsellName,
      metadata,
    });
  }

  trackUpsellClick(upsellName: string, metadata?: Record<string, any>): void {
    this.track({
      event_type: 'upsell_click',
      event_name: upsellName,
      metadata,
    });
  }

  trackDashboardView(dashboardType: 'admin' | 'client', metadata?: Record<string, any>): void {
    this.track({
      event_type: 'dashboard_view',
      event_name: `dashboard_${dashboardType}`,
      metadata,
    });
  }

  trackFeatureInteraction(featureName: string, metadata?: Record<string, any>): void {
    this.track({
      event_type: 'feature_interaction',
      event_name: featureName,
      metadata,
    });
  }

  async getAnalyticsSummary(startDate?: Date, endDate?: Date) {
    try {
      let query = supabase
        .from('analytics_events')
        .select('event_type, event_name, metadata, created_at, user_id');

      if (startDate) {
        query = query.gte('created_at', startDate.toISOString());
      }
      if (endDate) {
        query = query.lte('created_at', endDate.toISOString());
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;

      return data || [];
    } catch (error) {
      console.error('Error fetching analytics:', error);
      return [];
    }
  }
}

export const analyticsService = new AnalyticsService();
