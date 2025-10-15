import { supabase } from '../lib/supabase';

export interface InboxMessage {
  id: string;
  lead_id?: string;
  campaign_id?: string;
  from_email: string;
  to_email: string;
  subject?: string;
  body_html?: string;
  body_text?: string;
  intent?: 'positive_interest' | 'info_request' | 'objection' | 'technical_legal' | 'opt_out' | 'unknown';
  intent_confidence?: number;
  sentiment?: 'positive' | 'neutral' | 'negative';
  requires_escalation: boolean;
  auto_response_sent: boolean;
  auto_response_id?: string;
  handled_by?: string;
  handled_at?: string;
  received_at: string;
  created_at?: string;
}

export interface DNCEntry {
  id: string;
  email: string;
  reason: 'unsubscribed' | 'bounced' | 'complaint' | 'manual';
  source?: string;
  added_by?: string;
  added_at: string;
  notes?: string;
}

export const inboxService = {
  async detectIntent(messageBody: string): Promise<{
    intent: InboxMessage['intent'];
    confidence: number;
    sentiment: InboxMessage['sentiment'];
  }> {
    const lowerBody = messageBody.toLowerCase();

    if (
      lowerBody.includes('interested') ||
      lowerBody.includes('schedule') ||
      lowerBody.includes('call me') ||
      lowerBody.includes('yes') ||
      lowerBody.includes('sounds good')
    ) {
      return {
        intent: 'positive_interest',
        confidence: 0.92,
        sentiment: 'positive'
      };
    }

    if (
      lowerBody.includes('unsubscribe') ||
      lowerBody.includes('remove me') ||
      lowerBody.includes('stop emailing')
    ) {
      return {
        intent: 'opt_out',
        confidence: 0.98,
        sentiment: 'negative'
      };
    }

    if (
      lowerBody.includes('how much') ||
      lowerBody.includes('pricing') ||
      lowerBody.includes('cost') ||
      lowerBody.includes('tell me more')
    ) {
      return {
        intent: 'info_request',
        confidence: 0.87,
        sentiment: 'neutral'
      };
    }

    if (
      lowerBody.includes('not interested') ||
      lowerBody.includes('too expensive') ||
      lowerBody.includes('already have')
    ) {
      return {
        intent: 'objection',
        confidence: 0.85,
        sentiment: 'negative'
      };
    }

    return {
      intent: 'unknown',
      confidence: 0.45,
      sentiment: 'neutral'
    };
  },

  async generateAutoResponse(message: InboxMessage): Promise<string> {
    const responses = {
      positive_interest: `Thank you for your interest! I'd be happy to schedule a call to discuss how we can help ${message.from_email.split('@')[1]}.

What does your calendar look like this week? I have availability:
- Tuesday 2-4 PM
- Wednesday 10 AM - 12 PM
- Thursday 1-3 PM

Just reply with your preferred time and I'll send over a calendar invite.

Looking forward to connecting!

Best,
Alpha Brand AI Team`,

      info_request: `Thanks for reaching out! I'd be happy to provide more information.

Our brand intelligence suite helps businesses like yours:
- Identify blind spots in your market positioning
- Optimize messaging for maximum conversion
- Build authentic brand authority
- Scale with data-driven strategies

We offer a complimentary brand analysis to show you exactly where the opportunities are. Would you like me to run one for your brand?

Best,
Alpha Brand AI Team`,

      objection: `I appreciate you taking the time to reply. I completely understand your position.

If anything changes or you'd like to revisit this conversation down the line, feel free to reach out. No pressure.

Wishing you all the best with your brand.

Best,
Alpha Brand AI Team`,

      technical_legal: `Thank you for your message. I've forwarded your inquiry to our compliance team and you should hear back within 24 hours.

Best,
Alpha Brand AI Team`,

      opt_out: `You've been removed from our mailing list. You will not receive any further emails from us.

We apologize for any inconvenience.

Best,
Alpha Brand AI Team`
    };

    return responses[message.intent || 'info_request'] || responses.info_request;
  },

  async processInboxMessage(message: Partial<InboxMessage>): Promise<InboxMessage> {
    const detection = await this.detectIntent(message.body_text || message.body_html || '');

    const shouldAutoRespond =
      detection.intent !== 'unknown' &&
      detection.confidence > 0.7 &&
      detection.intent !== 'opt_out';

    const requiresEscalation =
      detection.confidence < 0.7 ||
      detection.intent === 'technical_legal';

    const { data, error } = await supabase
      .from('inbox_messages')
      .insert({
        ...message,
        intent: detection.intent,
        intent_confidence: detection.confidence,
        sentiment: detection.sentiment,
        requires_escalation: requiresEscalation,
        auto_response_sent: false,
        received_at: message.received_at || new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;

    if (detection.intent === 'opt_out') {
      await this.addToDNC({
        email: message.from_email!,
        reason: 'unsubscribed',
        source: 'inbox_auto',
        added_at: new Date().toISOString()
      });
    }

    if (shouldAutoRespond) {
      const responseBody = await this.generateAutoResponse(data);

      const { data: emailData } = await supabase
        .from('outreach_emails')
        .insert({
          lead_id: data.lead_id,
          campaign_id: data.campaign_id,
          touch_number: 0,
          subject: `Re: ${data.subject || 'Your Inquiry'}`,
          body_text: responseBody,
          from_email: 'outreach@alphabrandai.com',
          to_email: data.from_email,
          status: 'sent',
          sent_at: new Date().toISOString()
        })
        .select()
        .single();

      if (emailData) {
        await supabase
          .from('inbox_messages')
          .update({
            auto_response_sent: true,
            auto_response_id: emailData.id
          })
          .eq('id', data.id);
      }
    }

    return data;
  },

  async getInboxMessages(filters?: {
    intent?: string;
    requires_escalation?: boolean;
    handled?: boolean;
  }): Promise<InboxMessage[]> {
    let query = supabase
      .from('inbox_messages')
      .select('*')
      .order('received_at', { ascending: false });

    if (filters?.intent) {
      query = query.eq('intent', filters.intent);
    }
    if (filters?.requires_escalation !== undefined) {
      query = query.eq('requires_escalation', filters.requires_escalation);
    }
    if (filters?.handled !== undefined) {
      if (filters.handled) {
        query = query.not('handled_at', 'is', null);
      } else {
        query = query.is('handled_at', null);
      }
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  },

  async markAsHandled(messageId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('inbox_messages')
      .update({
        handled_by: userId,
        handled_at: new Date().toISOString()
      })
      .eq('id', messageId);

    if (error) throw error;
  },

  async addToDNC(entry: Partial<DNCEntry>): Promise<DNCEntry> {
    const { data, error } = await supabase
      .from('dnc_list')
      .insert(entry)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async checkDNC(email: string): Promise<boolean> {
    const { data } = await supabase
      .from('dnc_list')
      .select('id')
      .eq('email', email.toLowerCase())
      .maybeSingle();

    return !!data;
  },

  async getDNCList(): Promise<DNCEntry[]> {
    const { data, error } = await supabase
      .from('dnc_list')
      .select('*')
      .order('added_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }
};
