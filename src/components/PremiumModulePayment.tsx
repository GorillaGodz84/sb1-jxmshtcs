import { useState } from 'react';
import { PayPalButtons, usePayPalScriptReducer } from '@paypal/react-paypal-js';
import { Shield, CheckCircle, AlertCircle, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface PremiumModule {
  id: string;
  name: string;
  price: number;
  description: string;
  runtime: string;
}

interface PremiumModulePaymentProps {
  module: PremiumModule;
  onPaymentComplete: (orderId: string, moduleId: string) => void;
  onCancel: () => void;
}

export function PremiumModulePayment({ module, onPaymentComplete, onCancel }: PremiumModulePaymentProps) {
  const [{ isPending, isResolved }] = usePayPalScriptReducer();
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  console.log('PremiumModulePayment rendered with module:', module);
  console.log('PayPal status:', { isPending, isResolved });

  const createOrder = async () => {
    try {
      setError(null);
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-paypal-order`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            amount: module.price,
            scanMode: 'premium_module',
            description: module.name,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create order');
      }

      return data.orderId;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create order');
      throw err;
    }
  };

  const onApprove = async (data: { orderID: string }) => {
    try {
      setProcessing(true);
      setError(null);

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/capture-paypal-order`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            orderId: data.orderID,
            scanMode: 'premium_module',
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Payment capture failed');
      }

      const { data: { user } } = await supabase.auth.getUser();

      await supabase.from('payments').insert({
        user_id: user?.id,
        order_id: data.orderID,
        scan_mode: 'premium_module',
        amount: module.price,
        status: 'completed',
        payment_details: {
          ...result,
          module_id: module.id,
          module_name: module.name,
        },
      });

      onPaymentComplete(data.orderID, module.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment processing failed');
      setProcessing(false);
      throw err;
    }
  };

  const onError = (err: Record<string, unknown>) => {
    console.error('PayPal Error:', err);
    setError('Payment failed. Please try again.');
    setProcessing(false);
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[9999] flex items-center justify-center p-6">
      <div className="max-w-lg w-full relative">
        <div className="bg-gradient-to-br from-[#0f0f0f] to-black border-2 border-luxury-crimson/30 rounded-2xl p-8 shadow-[0_0_60px_rgba(193,18,31,0.3)]">
          <button
            onClick={onCancel}
            className="absolute top-4 right-4 text-luxury-fog hover:text-luxury-ivory transition-colors"
          >
            <X size={24} />
          </button>

          <div className="text-center mb-8">
            <div className="inline-block p-3 bg-luxury-crimson/20 rounded-full mb-4 border border-luxury-crimson/40">
              <Shield className="text-luxury-crimson" size={40} strokeWidth={1.5} />
            </div>
            <h2 className="text-3xl font-black text-luxury-ivory mb-2 font-heading tracking-wider">
              SECURE CHECKOUT
            </h2>
            <div className="h-1 w-20 bg-luxury-crimson mx-auto mb-4" />
            <p className="text-luxury-fog text-sm uppercase tracking-wider">
              {module.name}
            </p>
          </div>

          <div className="bg-black/60 p-6 rounded-lg mb-6 border border-luxury-crimson/20">
            <div className="flex justify-between items-center mb-3">
              <span className="text-luxury-fog text-xs uppercase tracking-wider">Module</span>
              <span className="text-luxury-ivory font-bold text-sm">{module.name}</span>
            </div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-luxury-fog text-xs uppercase tracking-wider">Runtime</span>
              <span className="text-luxury-ivory font-medium text-sm">{module.runtime}</span>
            </div>
            <div className="h-px bg-luxury-crimson/20 mb-4" />
            <div className="flex justify-between items-center">
              <span className="text-luxury-ivory text-lg font-bold uppercase tracking-wider">Total</span>
              <span className="text-luxury-crimson text-4xl font-black font-data">${module.price}</span>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-3">
              <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={18} />
              <div className="text-sm text-red-400">{error}</div>
            </div>
          )}

          {processing && (
            <div className="mb-6 p-4 bg-luxury-crimson/10 border border-luxury-crimson/30 rounded-lg flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-luxury-crimson/30 border-t-luxury-crimson rounded-full animate-spin" />
              <div className="text-sm text-luxury-ivory">Processing payment...</div>
            </div>
          )}

          <div className="mb-6">
            {isPending && (
              <div className="w-full h-[50px] flex items-center justify-center gap-3">
                <div className="w-5 h-5 border-2 border-luxury-fog/30 border-t-luxury-fog rounded-full animate-spin" />
                <span className="text-luxury-fog text-sm">Loading PayPal...</span>
              </div>
            )}
            {!isPending && !isResolved && (
              <div className="w-full p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                <p className="text-yellow-400 text-sm">PayPal is initializing. Please wait...</p>
              </div>
            )}
            {isResolved && !processing && (
              <PayPalButtons
                createOrder={createOrder}
                onApprove={onApprove}
                onError={onError}
                style={{
                  layout: 'vertical',
                  color: 'blue',
                  shape: 'rect',
                  label: 'paypal',
                  height: 48,
                }}
                disabled={processing}
              />
            )}
          </div>

          <div className="space-y-2 mb-6 pb-6 border-b border-luxury-crimson/10">
            <div className="flex items-center gap-2 text-luxury-fog text-sm">
              <CheckCircle size={16} className="text-luxury-crimson flex-shrink-0" />
              <span>Instant module activation</span>
            </div>
            <div className="flex items-center gap-2 text-luxury-fog text-sm">
              <CheckCircle size={16} className="text-luxury-crimson flex-shrink-0" />
              <span>Secure encrypted payment</span>
            </div>
            <div className="flex items-center gap-2 text-luxury-fog text-sm">
              <CheckCircle size={16} className="text-luxury-crimson flex-shrink-0" />
              <span>Professional analysis results</span>
            </div>
          </div>

          <button
            onClick={onCancel}
            disabled={processing}
            className="w-full text-luxury-fog hover:text-luxury-ivory text-xs uppercase tracking-wider transition-colors py-3 bg-luxury-steel/30 hover:bg-luxury-steel/50 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
        </div>

        <div className="text-center mt-4">
          <p className="text-luxury-fog/60 text-xs">
            Secure payment processing powered by PayPal
          </p>
        </div>
      </div>
    </div>
  );
}
