import { supabase } from '../lib/supabase';
import type { ScanMetric } from '../types';

export interface BrandMetricRecord {
  id: string;
  user_id: string;
  brand_name: string;
  scan_id?: string;
  brand_clarity: number;
  visual_power: number;
  conversion_efficiency: number;
  message_resonance: number;
  growth_potential: number;
  godz_score: number;
  recorded_at: string;
  created_at: string;
}

export const metricsService = {
  async saveMetric(
    brandName: string,
    metric: Omit<ScanMetric, 'date'>,
    scanId?: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return { success: false, error: 'User not authenticated' };
      }

      const { error } = await supabase.from('brand_metrics').insert({
        user_id: user.id,
        brand_name: brandName,
        scan_id: scanId,
        brand_clarity: metric.brandClarity,
        visual_power: metric.visualPower,
        conversion_efficiency: metric.conversionEfficiency,
        message_resonance: metric.messageResonance,
        growth_potential: metric.growthPotential,
        godz_score: metric.godzScore,
      });

      if (error) throw error;

      return { success: true };
    } catch (error) {
      console.error('Error saving metric:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  },

  async getMetricsForBrand(brandName: string, limit: number = 12): Promise<ScanMetric[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from('brand_metrics')
        .select('*')
        .eq('user_id', user.id)
        .eq('brand_name', brandName)
        .order('recorded_at', { ascending: true })
        .limit(limit);

      if (error) throw error;

      return (data || []).map((record: BrandMetricRecord) => ({
        date: record.recorded_at.split('T')[0],
        brandClarity: record.brand_clarity,
        visualPower: record.visual_power,
        conversionEfficiency: record.conversion_efficiency,
        messageResonance: record.message_resonance,
        growthPotential: record.growth_potential,
        godzScore: record.godz_score,
      }));
    } catch (error) {
      console.error('Error fetching metrics:', error);
      return [];
    }
  },

  async getAllBrandsForUser(): Promise<{ brand_name: string; latest_scan: string }[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from('brand_metrics')
        .select('brand_name, recorded_at')
        .eq('user_id', user.id)
        .order('recorded_at', { ascending: false });

      if (error) throw error;

      const brandsMap = new Map<string, string>();
      (data || []).forEach((record: { brand_name: string; recorded_at: string }) => {
        if (!brandsMap.has(record.brand_name)) {
          brandsMap.set(record.brand_name, record.recorded_at);
        }
      });

      return Array.from(brandsMap.entries()).map(([brand_name, latest_scan]) => ({
        brand_name,
        latest_scan,
      }));
    } catch (error) {
      console.error('Error fetching brands:', error);
      return [];
    }
  },

  async getLatestMetricForBrand(brandName: string): Promise<ScanMetric | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data, error } = await supabase
        .from('brand_metrics')
        .select('*')
        .eq('user_id', user.id)
        .eq('brand_name', brandName)
        .order('recorded_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      if (!data) return null;

      return {
        date: data.recorded_at.split('T')[0],
        brandClarity: data.brand_clarity,
        visualPower: data.visual_power,
        conversionEfficiency: data.conversion_efficiency,
        messageResonance: data.message_resonance,
        growthPotential: data.growth_potential,
        godzScore: data.godz_score,
      };
    } catch (error) {
      console.error('Error fetching latest metric:', error);
      return null;
    }
  },
};
