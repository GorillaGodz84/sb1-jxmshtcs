import { supabase } from '../lib/supabase';

export const seedDefaultSequences = async () => {
  const { data: existingSequences } = await supabase
    .from('outreach_sequences')
    .select('id')
    .limit(1);

  if (existingSequences && existingSequences.length > 0) {
    console.log('Default sequences already exist');
    return;
  }

  const defaultSequence = {
    name: 'Brand Authority 3-Touch Sequence',
    description: 'Standard 3-touch outreach sequence for brand intelligence prospects',
    mode: 'semi_auto' as const,
    touches: [
      {
        day: 0,
        subject: '{business_name} - Brand Authority Insights',
        body: `Hi {business_name} team,

I've been researching brands in the {industry} space and came across your work in {location}. Your brand has strong potential, but I noticed some opportunities to amplify your market presence.

I ran a quick brand analysis and found some interesting insights about your digital authority and messaging clarity that could significantly impact your growth.

Would you be open to a 15-minute call to discuss what I found?

Best,
Alpha Brand AI Team

P.S. I can send over the preliminary analysis if you'd like to take a look first.`,
        include_attachment: true,
        attachment_type: 'pdf_scan' as const
      },
      {
        day: 3,
        subject: 'Re: {business_name} - Quick Question',
        body: `Hi {business_name} team,

I wanted to follow up on my previous email about your brand positioning. I understand you're busy, so I'll keep this brief.

The analysis I mentioned revealed some specific blind spots in your:
- Content authority positioning
- Trust signals across touchpoints
- Conversion messaging clarity

These are fixable issues that most {industry} brands overlook, but they're costing you qualified leads.

Would a quick 10-minute call work to discuss?

Best,
Alpha Brand AI Team`,
        include_attachment: false
      },
      {
        day: 7,
        subject: 'Last Note - {business_name}',
        body: `Hi {business_name} team,

This will be my last email - I don't want to clutter your inbox.

I genuinely believe there's an opportunity here for {business_name} to dominate your category in {location}, but I understand if the timing isn't right.

If you ever want to explore brand intelligence strategies, feel free to reach out. The offer for a complimentary analysis stands.

Wishing you continued success.

Best,
Alpha Brand AI Team

P.S. If you'd prefer not to receive future emails, just reply with "unsubscribe" and I'll remove you immediately.`,
        include_attachment: false
      }
    ],
    template_variables: {
      business_name: 'Business Name',
      industry: 'Industry',
      location: 'Location',
      website: 'Website URL'
    },
    is_active: true
  };

  try {
    const { data, error } = await supabase
      .from('outreach_sequences')
      .insert(defaultSequence)
      .select()
      .single();

    if (error) throw error;

    console.log('Default outreach sequence created:', data);

    await supabase
      .from('email_domain_health')
      .insert({
        domain: 'alphabrandai.com',
        sent_count: 0,
        delivered_count: 0,
        opened_count: 0,
        clicked_count: 0,
        replied_count: 0,
        bounced_count: 0,
        complaint_count: 0,
        reputation_score: 100,
        spf_status: true,
        dkim_status: true,
        dmarc_status: true,
        last_checked_at: new Date().toISOString()
      });

    console.log('Domain health initialized');

    return data;
  } catch (error) {
    console.error('Error seeding default sequences:', error);
    throw error;
  }
};
