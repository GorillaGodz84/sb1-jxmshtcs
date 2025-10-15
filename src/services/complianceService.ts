import { supabase } from '../lib/supabase';
import { auditService } from './auditService';

export interface ComplianceLog {
  action: string;
  userId?: string;
  email?: string;
  details: Record<string, any>;
  timestamp: string;
}

export const complianceService = {
  async logUnsubscribe(email: string, source: string = 'email_link'): Promise<void> {
    try {
      await supabase.from('dnc_list').insert({
        email: email.toLowerCase(),
        reason: 'unsubscribed',
        source,
        added_at: new Date().toISOString()
      });

      await auditService.log({
        action: 'unsubscribe',
        details: {
          email,
          source,
          timestamp: new Date().toISOString()
        }
      });
    } catch (error) {
      console.error('Error logging unsubscribe:', error);
    }
  },

  async logBounce(email: string, bounceType: 'hard' | 'soft'): Promise<void> {
    try {
      if (bounceType === 'hard') {
        await supabase.from('dnc_list').insert({
          email: email.toLowerCase(),
          reason: 'bounced',
          source: 'email_bounce',
          added_at: new Date().toISOString(),
          notes: 'Hard bounce - permanent delivery failure'
        });
      }

      await auditService.log({
        action: 'email_bounce',
        details: {
          email,
          bounceType,
          timestamp: new Date().toISOString()
        }
      });
    } catch (error) {
      console.error('Error logging bounce:', error);
    }
  },

  async logComplaint(email: string, complaintType: string): Promise<void> {
    try {
      await supabase.from('dnc_list').insert({
        email: email.toLowerCase(),
        reason: 'complaint',
        source: 'spam_report',
        added_at: new Date().toISOString(),
        notes: `Complaint: ${complaintType}`
      });

      await auditService.log({
        action: 'spam_complaint',
        details: {
          email,
          complaintType,
          timestamp: new Date().toISOString()
        }
      });
    } catch (error) {
      console.error('Error logging complaint:', error);
    }
  },

  async verifyConsent(email: string): Promise<boolean> {
    const { data } = await supabase
      .from('dnc_list')
      .select('id')
      .eq('email', email.toLowerCase())
      .maybeSingle();

    return !data;
  },

  async getComplianceReport(dateRange?: {
    start: string;
    end: string;
  }): Promise<{
    totalUnsubscribes: number;
    totalBounces: number;
    totalComplaints: number;
    bounceRate: number;
    complaintRate: number;
  }> {
    let query = supabase
      .from('dnc_list')
      .select('reason, added_at');

    if (dateRange) {
      query = query
        .gte('added_at', dateRange.start)
        .lte('added_at', dateRange.end);
    }

    const { data, error } = await query;
    if (error) throw error;

    const entries = data || [];

    const totalUnsubscribes = entries.filter(e => e.reason === 'unsubscribed').length;
    const totalBounces = entries.filter(e => e.reason === 'bounced').length;
    const totalComplaints = entries.filter(e => e.reason === 'complaint').length;

    const { data: emailsData } = await supabase
      .from('outreach_emails')
      .select('id');

    const totalEmails = emailsData?.length || 0;

    return {
      totalUnsubscribes,
      totalBounces,
      totalComplaints,
      bounceRate: totalEmails > 0 ? (totalBounces / totalEmails) * 100 : 0,
      complaintRate: totalEmails > 0 ? (totalComplaints / totalEmails) * 100 : 0
    };
  },

  generateUnsubscribeLink(email: string, campaignId: string): string {
    const encodedEmail = encodeURIComponent(email);
    const encodedCampaign = encodeURIComponent(campaignId);
    return `${window.location.origin}/unsubscribe?email=${encodedEmail}&campaign=${encodedCampaign}`;
  },

  generateCASLFooter(email: string, campaignId: string): string {
    const unsubLink = this.generateUnsubscribeLink(email, campaignId);

    return `
---
You are receiving this email because you matched our ideal client profile for brand intelligence services.

If you would like to stop receiving emails from Alpha Brand AI, please click here:
${unsubLink}

Alpha Brand AI
outreach@alphabrandai.com

This email complies with Canada's Anti-Spam Legislation (CASL) and GDPR requirements.
`;
  },

  async exportDNCList(): Promise<string> {
    const { data, error } = await supabase
      .from('dnc_list')
      .select('*')
      .order('added_at', { ascending: false });

    if (error) throw error;

    const csv = [
      'Email,Reason,Source,Added At,Notes',
      ...(data || []).map(entry =>
        `"${entry.email}","${entry.reason}","${entry.source || ''}","${entry.added_at}","${entry.notes || ''}"`
      )
    ].join('\n');

    return csv;
  },

  async importDNCList(csv: string): Promise<number> {
    const lines = csv.split('\n').slice(1);
    let imported = 0;

    for (const line of lines) {
      const match = line.match(/"([^"]+)"/);
      if (match) {
        const email = match[1];
        try {
          await supabase.from('dnc_list').insert({
            email: email.toLowerCase(),
            reason: 'manual',
            source: 'csv_import',
            added_at: new Date().toISOString()
          });
          imported++;
        } catch (error) {
          console.error(`Error importing ${email}:`, error);
        }
      }
    }

    await auditService.log({
      action: 'dnc_import',
      details: {
        imported,
        timestamp: new Date().toISOString()
      }
    });

    return imported;
  }
};
