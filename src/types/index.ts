export type ScanMode = 'scan' | 'fullbreakdown' | 'alphaedition' | 'socialscanner';

export interface IntakeData {
  brand_name: string;
  site_url: string;
  socials: string[];
  offer_urls: string[];
  logo_url?: string;
  market?: string;
  core_offer?: string;
  target_customer?: string;
  brand_feel?: string;
  focus_area?: string;
  admired_brands?: string;
  choke_point?: string;
  biggest_fix?: string;
}

export interface RubricScore {
  category: string;
  score: number;
  rationale: string;
}

export interface BlindSpot {
  title: string;
  description: string;
  impact: string;
}

export interface ScanResult {
  rubric_scores: RubricScore[];
  blind_spots: BlindSpot[];
  priority_move: string;
  overall_verdict: string;
  action_map?: {
    days_0_30: string[];
    days_30_90: string[];
    days_90_plus: string[];
  };
  expansion_strategy?: string;
}

export interface BrandScan {
  id: string;
  brand_name: string;
  site_url: string;
  socials: string[];
  offer_urls: string[];
  logo_url?: string;
  market?: string;
  core_offer?: string;
  target_customer?: string;
  brand_feel?: string;
  scan_mode: ScanMode;
  intake_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface ScanMetric {
  date: string;
  brandClarity: number;
  visualPower: number;
  conversionEfficiency: number;
  messageResonance: number;
  growthPotential: number;
  godzScore: number;
}

export interface ActionSuggestion {
  id: string;
  title: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  impact: string;
  description: string;
  generator?: () => string;
}

export interface MemberBadge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
}
