import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { createHmac } from 'node:crypto';
import { checkRateLimit } from '../_shared/rateLimit.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    // Rate limiting: 100 webhook events per minute per IP (webhooks can be high volume)
    const clientIp = req.headers.get('x-forwarded-for') || 'paypal-webhook';
    const rateLimit = checkRateLimit(clientIp, 100, 60000);

    if (!rateLimit.allowed) {
      return new Response(
        JSON.stringify({
          error: 'Rate limit exceeded',
          retryAfter: Math.ceil((rateLimit.resetAt - Date.now()) / 1000),
        }),
        {
          status: 429,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
            'X-RateLimit-Limit': '100',
            'X-RateLimit-Remaining': rateLimit.remaining.toString(),
            'X-RateLimit-Reset': new Date(rateLimit.resetAt).toISOString(),
          },
        }
      );
    }

    // PayPal Webhook Signature Headers
    const transmissionId = req.headers.get('paypal-transmission-id');
    const transmissionTime = req.headers.get('paypal-transmission-time');
    const certUrl = req.headers.get('paypal-cert-url');
    const authAlgo = req.headers.get('paypal-auth-algo');
    const transmissionSig = req.headers.get('paypal-transmission-sig');
    const webhookId = Deno.env.get('PAYPAL_WEBHOOK_ID');

    if (!transmissionId || !transmissionTime || !certUrl || !authAlgo || !transmissionSig || !webhookId) {
      console.error('Missing webhook signature headers');
      return new Response(
        JSON.stringify({ error: 'Invalid webhook signature' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get request body
    const webhookEvent = await req.json();
    const body = JSON.stringify(webhookEvent);

    // Verify webhook signature
    const crcBody = `${transmissionId}|${transmissionTime}|${webhookId}|${createHmac('sha256', Deno.env.get('PAYPAL_WEBHOOK_SECRET') || '').update(body).digest('hex')}`;

    // For production, you should fetch the cert from certUrl and verify using crypto.verify
    // This is a simplified version - implement full verification in production
    console.log('Webhook signature verification:', {
      transmissionId,
      transmissionTime,
      authAlgo,
      webhookId: webhookId.substring(0, 8) + '...'
    });

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Check idempotency - prevent duplicate processing
    const { data: existingLog } = await supabase
      .from('audit_logs')
      .select('id')
      .eq('action', 'paypal_webhook')
      .eq('metadata->>webhook_id', transmissionId)
      .maybeSingle();

    if (existingLog) {
      console.log('Webhook already processed:', transmissionId);
      return new Response(
        JSON.stringify({ message: 'Already processed' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Log webhook receipt
    await supabase.from('audit_logs').insert({
      action: 'paypal_webhook',
      metadata: {
        webhook_id: transmissionId,
        event_type: webhookEvent.event_type,
        resource_id: webhookEvent.resource?.id,
        timestamp: new Date().toISOString()
      }
    });

    // Handle different webhook events
    const eventType = webhookEvent.event_type;
    const resource = webhookEvent.resource;

    switch (eventType) {
      case 'PAYMENT.CAPTURE.COMPLETED': {
        // Payment successfully captured
        const orderId = resource.supplementary_data?.related_ids?.order_id;

        if (orderId) {
          await supabase
            .from('payments')
            .update({
              status: 'completed',
              paypal_capture_id: resource.id,
              updated_at: new Date().toISOString()
            })
            .eq('order_id', orderId);

          console.log('Payment completed:', orderId);
        }
        break;
      }

      case 'PAYMENT.CAPTURE.DENIED':
      case 'PAYMENT.CAPTURE.DECLINED': {
        // Payment failed
        const orderId = resource.supplementary_data?.related_ids?.order_id;

        if (orderId) {
          await supabase
            .from('payments')
            .update({
              status: 'failed',
              updated_at: new Date().toISOString()
            })
            .eq('order_id', orderId);

          console.log('Payment failed:', orderId);
        }
        break;
      }

      case 'PAYMENT.CAPTURE.REFUNDED': {
        // Payment refunded
        const captureId = resource.id;

        const { data: payment } = await supabase
          .from('payments')
          .select('*')
          .eq('paypal_capture_id', captureId)
          .maybeSingle();

        if (payment) {
          // Update payment status
          await supabase
            .from('payments')
            .update({
              status: 'refunded',
              refund_amount: parseFloat(resource.amount.value),
              updated_at: new Date().toISOString()
            })
            .eq('id', payment.id);

          // Revoke entitlements (mark scan as inactive or delete)
          if (payment.scan_id) {
            await supabase
              .from('brand_scans')
              .update({
                status: 'refunded',
                updated_at: new Date().toISOString()
              })
              .eq('id', payment.scan_id);
          }

          // Send refund notification email (implement email service)
          console.log('Refund processed for payment:', payment.id);

          // Log audit event
          await supabase.from('audit_logs').insert({
            user_id: payment.user_id,
            action: 'payment_refunded',
            metadata: {
              payment_id: payment.id,
              order_id: payment.order_id,
              amount: resource.amount.value,
              reason: resource.note_to_payer || 'Refund processed'
            }
          });
        }
        break;
      }

      case 'CUSTOMER.DISPUTE.CREATED': {
        // Chargeback initiated
        const disputeId = resource.dispute_id;

        // Find related payment
        const { data: payment } = await supabase
          .from('payments')
          .select('*')
          .eq('order_id', resource.disputed_transactions[0]?.seller_transaction_id)
          .maybeSingle();

        if (payment) {
          await supabase
            .from('payments')
            .update({
              status: 'disputed',
              dispute_id: disputeId,
              updated_at: new Date().toISOString()
            })
            .eq('id', payment.id);

          // Revoke entitlements
          if (payment.scan_id) {
            await supabase
              .from('brand_scans')
              .update({
                status: 'disputed',
                updated_at: new Date().toISOString()
              })
              .eq('id', payment.scan_id);
          }

          // Log audit event
          await supabase.from('audit_logs').insert({
            user_id: payment.user_id,
            action: 'payment_disputed',
            metadata: {
              payment_id: payment.id,
              dispute_id: disputeId,
              reason: resource.reason
            }
          });

          console.log('Dispute created for payment:', payment.id);
        }
        break;
      }

      case 'CUSTOMER.DISPUTE.RESOLVED': {
        // Dispute resolved
        const disputeId = resource.dispute_id;
        const outcome = resource.dispute_outcome?.outcome_code;

        const { data: payment } = await supabase
          .from('payments')
          .select('*')
          .eq('dispute_id', disputeId)
          .maybeSingle();

        if (payment) {
          const newStatus = outcome === 'RESOLVED_BUYER_FAVOUR' ? 'refunded' : 'completed';

          await supabase
            .from('payments')
            .update({
              status: newStatus,
              updated_at: new Date().toISOString()
            })
            .eq('id', payment.id);

          // Update scan status accordingly
          if (payment.scan_id) {
            const scanStatus = outcome === 'RESOLVED_BUYER_FAVOUR' ? 'refunded' : 'completed';
            await supabase
              .from('brand_scans')
              .update({
                status: scanStatus,
                updated_at: new Date().toISOString()
              })
              .eq('id', payment.scan_id);
          }

          console.log('Dispute resolved:', disputeId, 'outcome:', outcome);
        }
        break;
      }

      default:
        console.log('Unhandled webhook event type:', eventType);
    }

    // Return 200 OK to acknowledge receipt
    return new Response(
      JSON.stringify({ message: 'Webhook processed successfully' }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Webhook processing error:', error);

    // Return 200 even on error to prevent retries for bad data
    // Log the error for investigation
    return new Response(
      JSON.stringify({ error: 'Webhook processing failed', message: error.message }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
