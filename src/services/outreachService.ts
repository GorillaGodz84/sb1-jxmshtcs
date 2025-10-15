import { supabase } from '../lib/supabase';
import { EMAIL_TEMPLATES, type EmailTemplateData } from './emailTemplates';

export interface OutreachSequence {
  id: string;
  name: string;
  description?: string;
  mode: 'manual' | 'semi_auto' | 'fully_auto';
  touches: EmailTouch[];
  template_variables?: Record<string, string>;
  is_active: boolean;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
}

export interface EmailTouch {
  day: number;
  subject: string;
  body: string;
  include_attachment?: boolean;
  attachment_type?: 'pdf_scan' | 'funnel_preview';
}

export interface OutreachCampaign {
  id: string;
  lead_id: string;
  sequence_id: string;
  current_touch: number;
  status: 'active' | 'paused' | 'completed' | 'stopped';
  stop_reason?: string;
  started_at: string;
  last_touch_sent_at?: string;
  next_touch_scheduled_at?: string;
  completed_at?: string;
  created_at?: string;
}

export interface OutreachEmail {
  id: string;
  campaign_id: string;
  lead_id: string;
  sequence_id: string;
  touch_number: number;
  subject: string;
  body_html?: string;
  body_text?: string;
  from_email: string;
  to_email: string;
  attachment_urls?: string[];
  status: 'draft' | 'queued' | 'sending' | 'sent' | 'delivered' | 'opened' | 'clicked' | 'replied' | 'bounced' | 'failed' | 'unsubscribed';
  sent_at?: string;
  opened_at?: string;
  clicked_at?: string;
  replied_at?: string;
  bounced_at?: string;
  error_message?: string;
  tracking_data?: Record<string, any>;
  created_at?: string;
}

export interface OutreachAnalytics {
  id: string;
  date: string;
  sequence_id?: string;
  emails_sent: number;
  emails_delivered: number;
  emails_opened: number;
  emails_clicked: number;
  emails_replied: number;
  emails_bounced: number;
  calls_booked: number;
  revenue_generated: number;
  created_at?: string;
}

export function generateEmailBody(
  templateType: 'outreach' | 'followUp' | 'value' | 'breakup',
  data: EmailTemplateData
): string {
  const template = EMAIL_TEMPLATES[templateType];
  return template(data);
}

export interface DomainHealth {
  id: string;
  domain: string;
  sent_count: number;
  delivered_count: number;
  opened_count: number;
  clicked_count: number;
  replied_count: number;
  bounced_count: number;
  complaint_count: number;
  reputation_score: number;
  spf_status: boolean;
  dkim_status: boolean;
  dmarc_status: boolean;
  last_checked_at?: string;
  created_at?: string;
  updated_at?: string;
}

export const outreachService = {
  async getSequences(): Promise<OutreachSequence[]> {
    const { data, error } = await supabase
      .from('outreach_sequences')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async createSequence(sequence: Partial<OutreachSequence>): Promise<OutreachSequence> {
    const { data: userData } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from('outreach_sequences')
      .insert({
        ...sequence,
        created_by: userData?.user?.id,
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async startCampaign(leadId: string, sequenceId: string): Promise<OutreachCampaign> {
    const { data: lead } = await supabase
      .from('leads')
      .select('*')
      .eq('id', leadId)
      .single();

    if (!lead) throw new Error('Lead not found');

    const { data: sequence } = await supabase
      .from('outreach_sequences')
      .select('*')
      .eq('id', sequenceId)
      .single();

    if (!sequence) throw new Error('Sequence not found');

    const { data: campaign, error } = await supabase
      .from('outreach_campaigns')
      .insert({
        lead_id: leadId,
        sequence_id: sequenceId,
        current_touch: 1,
        status: 'active',
        started_at: new Date().toISOString(),
        last_touch_sent_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;

    const touches = sequence.touches as EmailTouch[];
    if (touches && touches.length > 0) {
      const firstTouch = touches[0];

      let subject = firstTouch.subject;
      let body = firstTouch.body;

      if (lead.business_name) {
        subject = subject.replace('{business_name}', lead.business_name);
        body = body.replace(/{business_name}/g, lead.business_name);
      }
      if (lead.industry) {
        body = body.replace(/{industry}/g, lead.industry);
      }
      if (lead.location) {
        body = body.replace(/{location}/g, lead.location);
      }

      await this.sendEmail({
        campaign_id: campaign.id,
        lead_id: leadId,
        sequence_id: sequenceId,
        touch_number: 1,
        subject,
        body_text: body,
        body_html: body.replace(/\n/g, '<br>'),
        from_email: 'outreach@alphabrandai.com',
        to_email: lead.contact_email || 'unknown@example.com'
      });

      if (touches.length > 1) {
        const nextTouch = touches[1];
        const nextTouchDate = new Date();
        nextTouchDate.setDate(nextTouchDate.getDate() + nextTouch.day);

        await supabase
          .from('outreach_campaigns')
          .update({
            next_touch_scheduled_at: nextTouchDate.toISOString()
          })
          .eq('id', campaign.id);
      }
    }

    return campaign;
  },

  async startCampaignWithEmail(
    leadId: string,
    sequenceId: string,
    customSubject: string,
    customBody: string
  ): Promise<OutreachCampaign> {
    const { data: lead } = await supabase
      .from('leads')
      .select('*')
      .eq('id', leadId)
      .single();

    if (!lead) throw new Error('Lead not found');

    const { data: sequence } = await supabase
      .from('outreach_sequences')
      .select('*')
      .eq('id', sequenceId)
      .single();

    if (!sequence) throw new Error('Sequence not found');

    const { data: campaign, error } = await supabase
      .from('outreach_campaigns')
      .insert({
        lead_id: leadId,
        sequence_id: sequenceId,
        current_touch: 1,
        status: 'active',
        started_at: new Date().toISOString(),
        last_touch_sent_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;

    await this.sendEmail({
      campaign_id: campaign.id,
      lead_id: leadId,
      sequence_id: sequenceId,
      touch_number: 1,
      subject: customSubject,
      body_text: customBody,
      body_html: customBody.replace(/\n/g, '<br>'),
      from_email: 'outreach@alphabrandai.com',
      to_email: lead.contact_email || 'unknown@example.com'
    });

    const touches = sequence.touches as EmailTouch[];
    if (touches && touches.length > 1) {
      const nextTouch = touches[1];
      const nextTouchDate = new Date();
      nextTouchDate.setDate(nextTouchDate.getDate() + nextTouch.day);

      await supabase
        .from('outreach_campaigns')
        .update({
          next_touch_scheduled_at: nextTouchDate.toISOString()
        })
        .eq('id', campaign.id);
    }

    return campaign;
  },

  async getCampaigns(filters?: {
    status?: string;
    lead_id?: string;
  }): Promise<OutreachCampaign[]> {
    let query = supabase
      .from('outreach_campaigns')
      .select('*')
      .order('created_at', { ascending: false });

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    if (filters?.lead_id) {
      query = query.eq('lead_id', filters.lead_id);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  async sendEmail(email: Partial<OutreachEmail>): Promise<OutreachEmail> {
    const { data, error } = await supabase
      .from('outreach_emails')
      .insert({
        ...email,
        status: 'queued',
        from_email: email.from_email || 'outreach@alphabrandai.com'
      })
      .select()
      .single();

    if (error) throw error;

    (async () => {
      try {
        await supabase
          .from('outreach_emails')
          .update({ status: 'sending' })
          .eq('id', data.id);

        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

        const response = await fetch(`${supabaseUrl}/functions/v1/send-outreach-email`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${supabaseKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            to: email.to_email,
            subject: email.subject,
            html: email.body,
            from: email.from_email || 'Alpha Brand AI <outreach@alphabrandai.com>',
            replyTo: email.from_email,
          }),
        });

        const result = await response.json();

        if (result.success) {
          await supabase
            .from('outreach_emails')
            .update({
              status: 'sent',
              sent_at: new Date().toISOString()
            })
            .eq('id', data.id);

          setTimeout(async () => {
            await supabase
              .from('outreach_emails')
              .update({ status: 'delivered' })
              .eq('id', data.id);
          }, 3000);
        } else {
          await supabase
            .from('outreach_emails')
            .update({
              status: 'failed',
              error_message: result.error || 'Failed to send email'
            })
            .eq('id', data.id);
        }
      } catch (err) {
        console.error('Email sending error:', err);
        await supabase
          .from('outreach_emails')
          .update({
            status: 'failed',
            error_message: err instanceof Error ? err.message : 'Unknown error'
          })
          .eq('id', data.id);
      }
    })();

    return data;
  },

  async getEmails(filters?: {
    campaign_id?: string;
    lead_id?: string;
    status?: string;
  }): Promise<OutreachEmail[]> {
    let query = supabase
      .from('outreach_emails')
      .select('*')
      .order('created_at', { ascending: false });

    if (filters?.campaign_id) {
      query = query.eq('campaign_id', filters.campaign_id);
    }
    if (filters?.lead_id) {
      query = query.eq('lead_id', filters.lead_id);
    }
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  async trackEmailEvent(
    emailId: string,
    event: 'opened' | 'clicked' | 'replied' | 'bounced'
  ): Promise<void> {
    const updates: Partial<OutreachEmail> = {
      status: event,
      [`${event}_at`]: new Date().toISOString()
    };

    const { error } = await supabase
      .from('outreach_emails')
      .update(updates)
      .eq('id', emailId);

    if (error) throw error;
  },

  async getAnalytics(dateRange?: {
    start: string;
    end: string;
  }): Promise<OutreachAnalytics[]> {
    let query = supabase
      .from('outreach_analytics')
      .select('*')
      .order('date', { ascending: false });

    if (dateRange) {
      query = query
        .gte('date', dateRange.start)
        .lte('date', dateRange.end);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  async getDomainHealth(domain: string = 'alphabrandai.com'): Promise<DomainHealth | null> {
    const { data, error } = await supabase
      .from('email_domain_health')
      .select('*')
      .eq('domain', domain)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async updateDomainHealth(domain: string, updates: Partial<DomainHealth>): Promise<void> {
    const { error } = await supabase
      .from('email_domain_health')
      .upsert({
        domain,
        ...updates,
        updated_at: new Date().toISOString()
      });

    if (error) throw error;
  },

  async deleteEmail(emailId: string): Promise<void> {
    const { error } = await supabase
      .from('outreach_emails')
      .delete()
      .eq('id', emailId);

    if (error) throw error;
  }
};
