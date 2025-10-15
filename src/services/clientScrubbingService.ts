import { supabase } from '../lib/supabase';

export interface Lead {
  id: string;
  business_name: string;
  contact_email?: string;
  contact_phone?: string;
  website?: string;
  industry?: string;
  location?: string;
  summary?: string;
  confidence_score?: number;
  brand_fit_scores?: {
    trust?: number;
    authority?: number;
    perception?: number;
    conversion?: number;
    messaging?: number;
  };
  suggested_funnel?: string;
  discovery_source?: string;
  status: 'new' | 'contacted' | 'responded' | 'qualified' | 'closed' | 'dnc';
  assigned_to?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ProspectSearchCriteria {
  industry?: string;
  location?: string;
  competitors?: string[];
  keywords?: string[];
  min_confidence?: number;
  global?: boolean;
}

const generateGlobalProspects = (): Lead[] => {
  const industries = [
    'Health & Wellness', 'Food & Beverage', 'Technology', 'E-commerce',
    'Professional Services', 'Fashion & Apparel', 'Home & Garden', 'Beauty & Cosmetics',
    'Education & Training', 'Real Estate', 'Financial Services', 'Automotive'
  ];

  const globalLocations = [
    'New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Austin, TX', 'Miami, FL',
    'Toronto, Canada', 'Vancouver, Canada', 'London, UK', 'Sydney, Australia',
    'Singapore', 'Dubai, UAE', 'Berlin, Germany', 'Amsterdam, Netherlands',
    'Tokyo, Japan', 'Melbourne, Australia', 'Barcelona, Spain'
  ];

  const businessNames = [
    'Urban Fitness Co.', 'Artisan Coffee Roasters', 'TechFlow Solutions', 'ModernStyle Boutique',
    'Green Valley Organics', 'Coastal Real Estate Group', 'Summit Consulting', 'Luxe Beauty Lab',
    'Peak Performance Training', 'Digital Marketing Hub', 'Culinary Creations Co.', 'Smart Home Systems',
    'Elite Financial Advisors', 'Vintage Auto Restoration', 'Global Logistics Partners', 'Wellness Center Plus'
  ];

  const summaries = [
    'Strong local presence but limited digital brand authority',
    'Excellent product quality but weak online messaging',
    'Growing market share with inconsistent brand communication',
    'High customer satisfaction but low brand awareness',
    'Innovative offerings with unclear value proposition',
    'Established reputation needing digital transformation',
    'Premium positioning with conversion optimization needs',
    'Strong social following but weak funnel infrastructure',
    'Trusted brand with authority building opportunities',
    'Market leader requiring perception enhancement',
    'Rising competitor with messaging clarity gaps',
    'Mature brand needing modern positioning strategy'
  ];

  const funnels = [
    'Content Authority Boost',
    'Trust Optimization',
    'Brand Perception Enhancement',
    'Conversion Efficiency Optimization',
    'Message Resonance Alignment',
    'Digital Authority Acceleration'
  ];

  const sources = [
    'Industry Search',
    'Competitor Analysis',
    'Market Intelligence',
    'Social Listening',
    'Web Scraping',
    'Global Directory'
  ];

  const prospects: Lead[] = [];

  for (let i = 0; i < 15; i++) {
    const industry = industries[Math.floor(Math.random() * industries.length)];
    const location = globalLocations[Math.floor(Math.random() * globalLocations.length)];
    const businessName = businessNames[Math.floor(Math.random() * businessNames.length)] + ` ${i + 1}`;

    const trust = Math.floor(Math.random() * 30) + 65;
    const authority = Math.floor(Math.random() * 30) + 60;
    const perception = Math.floor(Math.random() * 30) + 70;
    const conversion = Math.floor(Math.random() * 30) + 55;
    const messaging = Math.floor(Math.random() * 30) + 60;

    const avgScore = Math.round((trust + authority + perception + conversion + messaging) / 5);
    const confidenceScore = Math.floor(Math.random() * 20) + 75;

    prospects.push({
      id: crypto.randomUUID(),
      business_name: businessName,
      contact_email: `contact@${businessName.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '')}.com`,
      contact_phone: `+1-555-${String(Math.floor(Math.random() * 9000) + 1000)}`,
      website: `https://${businessName.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '')}.com`,
      industry,
      location,
      summary: summaries[Math.floor(Math.random() * summaries.length)],
      confidence_score: confidenceScore,
      brand_fit_scores: {
        trust,
        authority,
        perception,
        conversion,
        messaging
      },
      suggested_funnel: funnels[Math.floor(Math.random() * funnels.length)],
      discovery_source: sources[Math.floor(Math.random() * sources.length)],
      status: 'new',
      created_at: new Date().toISOString()
    });
  }

  return prospects;
};

export const clientScrubbingService = {
  async discoverProspects(criteria: ProspectSearchCriteria): Promise<Lead[]> {
    const prospects = generateGlobalProspects();
    return prospects;
  },

  async analyzeBrandFit(lead: Lead): Promise<{
    scores: Lead['brand_fit_scores'];
    suggestions: string[];
    funnel: string;
  }> {
    const scores = {
      trust: Math.floor(Math.random() * 30) + 70,
      authority: Math.floor(Math.random() * 30) + 65,
      perception: Math.floor(Math.random() * 30) + 70,
      conversion: Math.floor(Math.random() * 30) + 60,
      messaging: Math.floor(Math.random() * 30) + 65
    };

    const lowestScore = Object.entries(scores).sort((a, b) => a[1] - b[1])[0];

    const funnels = {
      trust: 'Trust Optimization Funnel',
      authority: 'Content Authority Boost',
      perception: 'Brand Perception Enhancement',
      conversion: 'Conversion Efficiency Optimization',
      messaging: 'Message Resonance Alignment'
    };

    const suggestions = [
      `Improve ${lowestScore[0]} score through targeted content strategy`,
      'Implement social proof elements on primary touchpoints',
      'Optimize messaging clarity across all brand channels',
      'Enhance visual consistency to strengthen brand authority'
    ];

    return {
      scores,
      suggestions,
      funnel: funnels[lowestScore[0] as keyof typeof funnels]
    };
  },

  async generateOutreachDraft(lead: Lead): Promise<{
    subject: string;
    body: string;
    touch_number: number;
  }> {
    const templates = [
      {
        subject: `${lead.business_name} - Brand Authority Analysis`,
        body: `Hi ${lead.business_name} team,

I've been researching brands in the ${lead.industry || 'your'} space and came across your work. Your brand has strong potential, but I noticed some opportunities to amplify your market presence.

I ran a quick brand analysis and found some interesting insights about your digital authority and messaging clarity that could significantly impact your growth.

Would you be open to a 15-minute call to discuss what I found?

Best,
Alpha Brand AI Team

P.S. I can send over the preliminary analysis if you'd like to take a look first.`
      }
    ];

    return {
      subject: templates[0].subject,
      body: templates[0].body,
      touch_number: 1
    };
  },

  async createLead(lead: Partial<Lead>): Promise<Lead> {
    const { data, error } = await supabase
      .from('leads')
      .insert({
        ...lead,
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getLeads(filters?: {
    status?: string;
    assigned_to?: string;
    min_confidence?: number;
  }): Promise<Lead[]> {
    let query = supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false });

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    if (filters?.assigned_to) {
      query = query.eq('assigned_to', filters.assigned_to);
    }
    if (filters?.min_confidence) {
      query = query.gte('confidence_score', filters.min_confidence);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  async updateLead(id: string, updates: Partial<Lead>): Promise<Lead> {
    const { data, error } = await supabase
      .from('leads')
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

  async deleteLead(id: string): Promise<void> {
    const { error } = await supabase
      .from('leads')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
};
