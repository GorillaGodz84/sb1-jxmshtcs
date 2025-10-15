import { supabase } from '../lib/supabase';

export interface FreelanceOpportunity {
  id: string;
  platform: 'fiverr' | 'upwork' | 'freelancer' | 'peopleperhour' | 'guru' | 'toptal' | '99designs' | 'other';
  opportunity_type: 'gig_request' | 'job_posting' | 'buyer_request' | 'rfp' | 'contest';
  title: string;
  description?: string;
  budget_min?: number;
  budget_max?: number;
  currency: string;
  client_name?: string;
  client_country?: string;
  posted_at?: string;
  deadline?: string;
  category?: string;
  tags?: string[];
  url?: string;
  status: 'new' | 'applied' | 'responded' | 'won' | 'lost' | 'expired' | 'ignored';
  match_score?: number;
  keywords_matched?: string[];
  recommended_response?: string;
  applied_at?: string;
  applied_by?: string;
  response_status?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface FreelanceResponse {
  id: string;
  opportunity_id: string;
  response_type: 'proposal' | 'message' | 'quote' | 'bid';
  subject?: string;
  body: string;
  price_quoted?: number;
  delivery_time_days?: number;
  sent_at: string;
  status: 'draft' | 'sent' | 'viewed' | 'replied' | 'accepted' | 'rejected';
  client_response?: string;
  client_responded_at?: string;
  won: boolean;
  revenue_generated: number;
  created_at?: string;
}

const generateMockOpportunities = (): Partial<FreelanceOpportunity>[] => {
  const platforms: FreelanceOpportunity['platform'][] = ['fiverr', 'upwork', 'freelancer', 'peopleperhour', 'guru'];
  const types: FreelanceOpportunity['opportunity_type'][] = ['gig_request', 'job_posting', 'buyer_request', 'rfp'];

  const titles = [
    'Need Brand Identity for Tech Startup',
    'Looking for Brand Strategy Consultant',
    'Rebrand My E-commerce Business',
    'Complete Brand Audit & Analysis Needed',
    'Brand Positioning for SaaS Company',
    'Visual Identity Design for Wellness Brand',
    'Brand Messaging & Voice Development',
    'Startup Needs Full Branding Package',
    'Brand Guidelines Creation Project',
    'Social Media Brand Strategy Required',
    'Brand Development for Real Estate Firm',
    'Marketing Strategy & Brand Alignment',
    'Brand Refresh for Established Company',
    'Brand Consultant Needed for Launch',
    'Professional Brand Analysis Service'
  ];

  const descriptions = [
    'We are launching a new tech startup and need a complete brand identity that resonates with modern developers.',
    'Seeking experienced brand strategist to help position our B2B SaaS product in a competitive market.',
    'Our e-commerce brand needs a complete refresh. Looking for someone who understands online retail branding.',
    'Need comprehensive brand audit covering messaging, visual identity, and market positioning.',
    'Help us define our brand positioning and create a messaging framework that converts.',
    'Looking for visual identity design including logo, color palette, typography, and brand assets.',
    'We need help developing our brand voice and messaging across all customer touchpoints.',
    'Complete branding package for new startup including strategy, identity, and guidelines.',
    'Create comprehensive brand guidelines document for our team and partners.',
    'Develop social media branding strategy aligned with our overall brand positioning.',
    'Real estate company needs brand development to stand out in local market.',
    'Align our marketing efforts with strong brand strategy and positioning.',
    'Established company looking to modernize brand while maintaining recognition.',
    'Pre-launch brand consulting to ensure strong market entry and positioning.',
    'Professional brand analysis to identify blind spots and opportunities.'
  ];

  const countries = ['United States', 'United Kingdom', 'Canada', 'Australia', 'Germany', 'Singapore', 'UAE', 'Netherlands'];
  const categories = ['Brand Strategy', 'Brand Identity', 'Brand Consulting', 'Marketing', 'Design'];

  const opportunities: Partial<FreelanceOpportunity>[] = [];

  for (let i = 0; i < 15; i++) {
    const platform = platforms[Math.floor(Math.random() * platforms.length)];
    const type = types[Math.floor(Math.random() * types.length)];
    const titleIdx = Math.floor(Math.random() * titles.length);

    const budgetMin = Math.floor(Math.random() * 500) + 200;
    const budgetMax = budgetMin + Math.floor(Math.random() * 1000) + 300;

    const matchScore = Math.floor(Math.random() * 25) + 75;

    const daysAgo = Math.floor(Math.random() * 7);
    const postedDate = new Date();
    postedDate.setDate(postedDate.getDate() - daysAgo);

    const deadlineDays = Math.floor(Math.random() * 14) + 3;
    const deadlineDate = new Date();
    deadlineDate.setDate(deadlineDate.getDate() + deadlineDays);

    const relevantKeywords = [
      'brand identity', 'brand strategy', 'brand positioning',
      'brand audit', 'brand messaging', 'rebranding'
    ];
    const matchedKeywords = relevantKeywords.slice(0, Math.floor(Math.random() * 3) + 1);

    opportunities.push({
      platform,
      opportunity_type: type,
      title: titles[titleIdx],
      description: descriptions[titleIdx],
      budget_min: budgetMin,
      budget_max: budgetMax,
      currency: 'USD',
      client_name: `Client_${i + 1}`,
      client_country: countries[Math.floor(Math.random() * countries.length)],
      posted_at: postedDate.toISOString(),
      deadline: deadlineDate.toISOString(),
      category: categories[Math.floor(Math.random() * categories.length)],
      tags: ['branding', 'strategy', 'identity', 'design'].slice(0, Math.floor(Math.random() * 3) + 1),
      url: `https://${platform}.com/job/${Math.random().toString(36).substr(2, 9)}`,
      status: 'new',
      match_score: matchScore,
      keywords_matched: matchedKeywords
    });
  }

  return opportunities;
};

export const freelanceOpportunityService = {
  async discoverOpportunities(filters?: {
    platforms?: string[];
    min_budget?: number;
    min_match_score?: number;
  }): Promise<FreelanceOpportunity[]> {
    const mockOpportunities = generateMockOpportunities();

    let filtered = mockOpportunities;

    if (filters?.platforms) {
      filtered = filtered.filter(opp => filters.platforms!.includes(opp.platform!));
    }

    if (filters?.min_budget) {
      filtered = filtered.filter(opp => (opp.budget_min || 0) >= filters.min_budget!);
    }

    if (filters?.min_match_score) {
      filtered = filtered.filter(opp => (opp.match_score || 0) >= filters.min_match_score!);
    }

    return filtered as FreelanceOpportunity[];
  },

  async getOpportunities(filters?: {
    status?: string;
    platform?: string;
    min_match_score?: number;
  }): Promise<FreelanceOpportunity[]> {
    let query = supabase
      .from('freelance_opportunities')
      .select('*')
      .order('posted_at', { ascending: false });

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    if (filters?.platform) {
      query = query.eq('platform', filters.platform);
    }
    if (filters?.min_match_score) {
      query = query.gte('match_score', filters.min_match_score);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  async createOpportunity(opportunity: Partial<FreelanceOpportunity>): Promise<FreelanceOpportunity> {
    const { data, error } = await supabase
      .from('freelance_opportunities')
      .insert({
        ...opportunity,
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateOpportunity(id: string, updates: Partial<FreelanceOpportunity>): Promise<FreelanceOpportunity> {
    const { data, error } = await supabase
      .from('freelance_opportunities')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async generateResponse(opportunity: FreelanceOpportunity): Promise<{
    subject: string;
    body: string;
    price_quoted: number;
    delivery_time_days: number;
  }> {
    const basePrice = opportunity.budget_max || opportunity.budget_min || 500;
    const priceQuoted = Math.round(basePrice * 0.85);

    const deliveryDays = opportunity.budget_max && opportunity.budget_max > 1000 ? 14 : 7;

    const subject = `Professional Brand Intelligence Service - ${opportunity.title}`;

    const body = `Hi,

I noticed your project "${opportunity.title}" and I believe our AI-powered brand intelligence service would be a perfect fit for your needs.

**What We Offer:**
- Complete brand analysis using advanced AI technology
- 9-point rubric scoring across critical brand dimensions
- Blind spot identification and strategic recommendations
- Data-driven insights for brand positioning
- Actionable 30/60/90 day improvement roadmap

**Why Choose Us:**
✓ AI-powered analysis for objective insights
✓ Fast turnaround (${deliveryDays} days)
✓ Proven methodology used by 100+ brands
✓ Comprehensive reports with visual analysis
✓ Strategic recommendations tailored to your market

**Proposed Investment:** $${priceQuoted} USD
**Timeline:** ${deliveryDays} business days

This includes:
- Complete brand audit across all digital touchpoints
- Competitive positioning analysis
- Strategic recommendations report
- 90-day action plan
- One revision round included

I'd love to discuss how we can help elevate your brand positioning and market presence. Our approach combines AI technology with strategic brand expertise to deliver insights you can act on immediately.

Ready to get started? Let's schedule a brief call to discuss your specific needs.

Best regards,
Alpha Brand AI Team

P.S. Check out our portfolio and client testimonials at alphabrandai.com`;

    return {
      subject,
      body,
      price_quoted: priceQuoted,
      delivery_time_days: deliveryDays
    };
  },

  async submitResponse(response: Partial<FreelanceResponse>): Promise<FreelanceResponse> {
    const { data, error } = await supabase
      .from('freelance_responses')
      .insert({
        ...response,
        sent_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;

    await this.updateOpportunity(response.opportunity_id!, {
      status: 'applied',
      applied_at: new Date().toISOString()
    });

    return data;
  },

  async getResponses(opportunityId?: string): Promise<FreelanceResponse[]> {
    let query = supabase
      .from('freelance_responses')
      .select('*')
      .order('sent_at', { ascending: false });

    if (opportunityId) {
      query = query.eq('opportunity_id', opportunityId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  async getStatistics(): Promise<{
    totalOpportunities: number;
    newOpportunities: number;
    applied: number;
    won: number;
    totalRevenue: number;
    avgMatchScore: number;
    topPlatforms: { platform: string; count: number }[];
  }> {
    const { data: opportunities } = await supabase
      .from('freelance_opportunities')
      .select('*');

    const { data: responses } = await supabase
      .from('freelance_responses')
      .select('won, revenue_generated');

    const opps = opportunities || [];
    const resps = responses || [];

    const platformCounts: Record<string, number> = {};
    opps.forEach(opp => {
      platformCounts[opp.platform] = (platformCounts[opp.platform] || 0) + 1;
    });

    const topPlatforms = Object.entries(platformCounts)
      .map(([platform, count]) => ({ platform, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const totalRevenue = resps
      .filter(r => r.won)
      .reduce((sum, r) => sum + (r.revenue_generated || 0), 0);

    const avgMatchScore = opps.length > 0
      ? Math.round(opps.reduce((sum, o) => sum + (o.match_score || 0), 0) / opps.length)
      : 0;

    return {
      totalOpportunities: opps.length,
      newOpportunities: opps.filter(o => o.status === 'new').length,
      applied: opps.filter(o => o.status === 'applied').length,
      won: resps.filter(r => r.won).length,
      totalRevenue,
      avgMatchScore,
      topPlatforms
    };
  }
};
