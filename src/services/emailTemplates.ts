export interface EmailTemplateData {
  recipientName?: string;
  senderName?: string;
  companyName?: string;
  brandName?: string;
  customMessage?: string;
  ctaUrl?: string;
  ctaText?: string;
}

export const emailStyles = `
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #1a1a1a;
      background-color: #f5f5f5;
      margin: 0;
      padding: 0;
    }
    .email-container {
      max-width: 600px;
      margin: 40px auto;
      background: #ffffff;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    .email-header {
      background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
      padding: 32px;
      text-align: center;
    }
    .email-logo {
      font-size: 28px;
      font-weight: 900;
      color: #ffffff;
      letter-spacing: -0.5px;
      text-transform: uppercase;
    }
    .email-body {
      padding: 40px 32px;
    }
    .email-greeting {
      font-size: 18px;
      font-weight: 600;
      color: #1a1a1a;
      margin-bottom: 16px;
    }
    .email-content {
      font-size: 15px;
      color: #4a4a4a;
      margin-bottom: 24px;
    }
    .email-cta {
      display: inline-block;
      padding: 14px 32px;
      background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
      color: #ffffff;
      text-decoration: none;
      border-radius: 8px;
      font-weight: 600;
      margin: 24px 0;
      transition: transform 0.2s;
    }
    .email-cta:hover {
      transform: translateY(-2px);
    }
    .email-footer {
      background: #f9f9f9;
      padding: 24px 32px;
      text-align: center;
      border-top: 1px solid #e5e5e5;
    }
    .email-footer-text {
      font-size: 13px;
      color: #6b7280;
      margin-bottom: 8px;
    }
    .email-footer-link {
      color: #dc2626;
      text-decoration: none;
    }
    .divider {
      height: 1px;
      background: linear-gradient(to right, transparent, #e5e5e5, transparent);
      margin: 24px 0;
    }
    .highlight {
      background: linear-gradient(135deg, rgba(220, 38, 38, 0.1) 0%, rgba(153, 27, 27, 0.1) 100%);
      padding: 16px;
      border-radius: 8px;
      border-left: 4px solid #dc2626;
      margin: 16px 0;
    }
  </style>
`;

export function createOutreachEmailTemplate(data: EmailTemplateData): string {
  const {
    recipientName = 'there',
    senderName = 'Alpha Brand AI Team',
    companyName,
    customMessage,
    ctaUrl,
    ctaText = 'Learn More'
  } = data;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      ${emailStyles}
    </head>
    <body>
      <div class="email-container">
        <div class="email-header">
          <div class="email-logo">ALPHA BRAND AI</div>
        </div>

        <div class="email-body">
          <div class="email-greeting">
            Hey ${recipientName},
          </div>

          <div class="email-content">
            ${customMessage || `
              <p>I noticed ${companyName ? `${companyName}'s` : 'your'} brand presence and thought you might be interested in something we've been working on.</p>

              <p>We specialize in helping brands like yours identify blind spots and unlock growth opportunities through AI-powered brand intelligence.</p>

              <div class="highlight">
                <strong>What we've found:</strong> Most brands are sitting on untapped potential but can't see it from the inside. That's where we come in.
              </div>

              <p>Would you be open to a quick conversation about how we could help ${companyName ? companyName : 'your brand'} level up?</p>
            `}
          </div>

          ${ctaUrl ? `
            <center>
              <a href="${ctaUrl}" class="email-cta">${ctaText}</a>
            </center>
          ` : ''}

          <div class="divider"></div>

          <div class="email-content" style="font-size: 14px;">
            <p>Best regards,<br><strong>${senderName}</strong></p>
          </div>
        </div>

        <div class="email-footer">
          <div class="email-footer-text">
            Alpha Brand AI - Neural Brand Intelligence System
          </div>
          <div class="email-footer-text">
            <a href="{{unsubscribe_url}}" class="email-footer-link">Unsubscribe</a>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
}

export function createFollowUpEmailTemplate(data: EmailTemplateData): string {
  const {
    recipientName = 'there',
    senderName = 'Alpha Brand AI Team',
    brandName,
    customMessage,
    ctaUrl,
    ctaText = 'Schedule a Call'
  } = data;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      ${emailStyles}
    </head>
    <body>
      <div class="email-container">
        <div class="email-header">
          <div class="email-logo">ALPHA BRAND AI</div>
        </div>

        <div class="email-body">
          <div class="email-greeting">
            Hey ${recipientName},
          </div>

          <div class="email-content">
            ${customMessage || `
              <p>I wanted to follow up on my previous message about ${brandName ? `${brandName}'s` : 'your'} brand strategy.</p>

              <p>I know inboxes get busy, so I wanted to make sure this didn't get lost.</p>

              <div class="highlight">
                <strong>Quick context:</strong> We help brands identify blind spots and unlock growth through AI-powered analysis. Think of it as having a strategic advisor who can see what you can't.
              </div>

              <p>If you're interested in learning more, I'd love to share some specific insights that could benefit ${brandName || 'your brand'}.</p>

              <p>Worth a quick chat?</p>
            `}
          </div>

          ${ctaUrl ? `
            <center>
              <a href="${ctaUrl}" class="email-cta">${ctaText}</a>
            </center>
          ` : ''}

          <div class="divider"></div>

          <div class="email-content" style="font-size: 14px;">
            <p>Best,<br><strong>${senderName}</strong></p>
          </div>
        </div>

        <div class="email-footer">
          <div class="email-footer-text">
            Alpha Brand AI - Neural Brand Intelligence System
          </div>
          <div class="email-footer-text">
            <a href="{{unsubscribe_url}}" class="email-footer-link">Unsubscribe</a>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
}

export function createValueEmailTemplate(data: EmailTemplateData): string {
  const {
    recipientName = 'there',
    senderName = 'Alpha Brand AI Team',
    brandName,
    customMessage,
    ctaUrl,
    ctaText = 'Get Your Free Analysis'
  } = data;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      ${emailStyles}
    </head>
    <body>
      <div class="email-container">
        <div class="email-header">
          <div class="email-logo">ALPHA BRAND AI</div>
        </div>

        <div class="email-body">
          <div class="email-greeting">
            ${recipientName},
          </div>

          <div class="email-content">
            ${customMessage || `
              <p>I ran a quick analysis on ${brandName || 'your brand'} and found some interesting opportunities.</p>

              <div class="highlight">
                <strong>Here's what stood out:</strong>
                <ul style="margin: 12px 0; padding-left: 20px;">
                  <li>Strong foundation but untapped growth potential</li>
                  <li>Opportunities for improved positioning</li>
                  <li>Quick wins that could boost conversions</li>
                </ul>
              </div>

              <p>I've put together some specific recommendations that could help ${brandName || 'you'} capture more market share.</p>

              <p>Want me to send over the full breakdown? It's completely free and might spark some ideas.</p>
            `}
          </div>

          ${ctaUrl ? `
            <center>
              <a href="${ctaUrl}" class="email-cta">${ctaText}</a>
            </center>
          ` : ''}

          <div class="divider"></div>

          <div class="email-content" style="font-size: 14px;">
            <p>Talk soon,<br><strong>${senderName}</strong></p>
          </div>
        </div>

        <div class="email-footer">
          <div class="email-footer-text">
            Alpha Brand AI - Neural Brand Intelligence System
          </div>
          <div class="email-footer-text">
            <a href="{{unsubscribe_url}}" class="email-footer-link">Unsubscribe</a>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
}

export function createBreakupEmailTemplate(data: EmailTemplateData): string {
  const {
    recipientName = 'there',
    senderName = 'Alpha Brand AI Team',
    brandName
  } = data;

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      ${emailStyles}
    </head>
    <body>
      <div class="email-container">
        <div class="email-header">
          <div class="email-logo">ALPHA BRAND AI</div>
        </div>

        <div class="email-body">
          <div class="email-greeting">
            ${recipientName},
          </div>

          <div class="email-content">
            <p>I've reached out a few times about ${brandName || 'your brand'} and haven't heard back.</p>

            <p>That's totally fine – I know you're busy and this might not be a priority right now.</p>

            <p>I'll take that as a signal to close your file and stop reaching out.</p>

            <div class="highlight">
              <p style="margin: 0;"><strong>But before I do...</strong></p>
              <p style="margin: 8px 0 0 0;">If there's any chance you're interested in learning more about brand optimization, just hit reply and let me know. I'd be happy to share some insights.</p>
            </div>

            <p>Otherwise, no hard feelings and best of luck with ${brandName || 'everything'}!</p>
          </div>

          <div class="divider"></div>

          <div class="email-content" style="font-size: 14px;">
            <p>All the best,<br><strong>${senderName}</strong></p>
          </div>
        </div>

        <div class="email-footer">
          <div class="email-footer-text">
            Alpha Brand AI - Neural Brand Intelligence System
          </div>
          <div class="email-footer-text">
            <a href="{{unsubscribe_url}}" class="email-footer-link">Unsubscribe</a>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
}

export const EMAIL_TEMPLATES = {
  outreach: createOutreachEmailTemplate,
  followUp: createFollowUpEmailTemplate,
  value: createValueEmailTemplate,
  breakup: createBreakupEmailTemplate,
};
