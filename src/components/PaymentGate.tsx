import { useState } from 'react';
import { PayPalButtons, usePayPalScriptReducer } from '@paypal/react-paypal-js';
import { ScanMode } from '../types';
import { Shield, CheckCircle, AlertCircle, Home, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface PaymentGateProps {
  mode: ScanMode;
  onPaymentComplete: (orderId: string) => void;
  onCancel: () => void;
}

const PRICING = {
  scan: { amount: 29, label: 'Quick Scan' },
  fullbreakdown: { amount: 199, label: 'Full Breakdown' },
  alphaedition: { amount: 699, label: 'Alpha Strategy' },
  socialscanner: { amount: 99.99, label: 'Social Scanner AI' }
};

export function PaymentGate({ mode, onPaymentComplete, onCancel }: PaymentGateProps) {
  const [{ isPending, isResolved, isRejected }] = usePayPalScriptReducer();
  const [error, setError] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponError, setCouponError] = useState('');
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const pricing = PRICING[mode];

  const finalAmount = appliedCoupon
    ? appliedCoupon.discount_type === 'percentage'
      ? pricing.amount * (1 - appliedCoupon.discount_value / 100)
      : pricing.amount - appliedCoupon.discount_value
    : pricing.amount;

  console.log('PayPal Script Status:', { isPending, isResolved, isRejected });
  console.log('PayPal Client ID from env:', import.meta.env.VITE_PAYPAL_CLIENT_ID);

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;

    setValidatingCoupon(true);
    setCouponError('');

    try {
      const { data, error } = await supabase
        .from('coupon_codes')
        .select('*')
        .eq('code', couponCode.toUpperCase())
        .eq('is_active', true)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        setCouponError('Invalid coupon code');
        return;
      }

      if (data.valid_until && new Date(data.valid_until) < new Date()) {
        setCouponError('This coupon has expired');
        return;
      }

      if (data.max_uses && data.times_used >= data.max_uses) {
        setCouponError('This coupon has reached its usage limit');
        return;
      }

      if (!data.applies_to.includes(mode)) {
        setCouponError('This coupon is not valid for this scan type');
        return;
      }

      setAppliedCoupon(data);
      setCouponError('');
    } catch (err) {
      console.error('Error validating coupon:', err);
      setCouponError('Error validating coupon');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponError('');
  };

  const createOrder = async () => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-paypal-order`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            amount: finalAmount,
            scanMode: mode,
            couponCode: appliedCoupon?.code,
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
            scanMode: mode,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Payment capture failed');
      }

      const { data: { user } } = await supabase.auth.getUser();

      await supabase.from('payments').insert({
        order_id: data.orderID,
        scan_mode: mode,
        amount: finalAmount,
        status: 'completed',
        payment_details: result,
      });

      if (appliedCoupon) {
        await supabase.from('coupon_usage').insert({
          coupon_id: appliedCoupon.id,
          user_id: user?.id,
          order_id: data.orderID,
          original_amount: pricing.amount,
          discount_amount: pricing.amount - finalAmount,
          final_amount: finalAmount,
          scan_mode: mode,
        });

        await supabase
          .from('coupon_codes')
          .update({ times_used: appliedCoupon.times_used + 1 })
          .eq('id', appliedCoupon.id);
      }

      onPaymentComplete(data.orderID);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment processing failed');
      throw err;
    }
  };

  const onError = (err: Record<string, unknown>) => {
    console.error('PayPal Error:', err);
    setError('Payment failed. Please try again.');
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 sm:p-8 relative overflow-hidden">
      <div className="absolute inset-0 gg-cityscape-bg" />

      <div className="absolute inset-0 opacity-10" style={{
        backgroundImage: 'linear-gradient(rgba(193, 18, 31, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(193, 18, 31, 0.3) 1px, transparent 1px)',
        backgroundSize: '50px 50px'
      }} />

      <div className="max-w-lg w-full relative z-10">
        <div className="gg-glass p-10 sm:p-12">
          <div className="text-center mb-10">
            <div className="inline-block p-3 gg-glass rounded-full mb-5">
              <Shield className="text-gg-red" size={40} strokeWidth={1.5} />
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white mb-3 gg-heading gg-text-shadow">
              SECURE PAYMENT
            </h1>
            <div className="h-1 w-20 bg-gg-red mx-auto mb-4 gg-glow-red" />
            <p className="text-gg-silver text-xs uppercase tracking-[0.25em]">
              {pricing.label}
            </p>
          </div>

          <div className="bg-black/40 p-5 rounded-lg mb-6 border border-gg-silver/20">
            <div className="flex justify-between items-center mb-3">
              <span className="text-gg-silver text-xs uppercase tracking-wider">Report Type</span>
              <span className="text-white font-bold text-sm">{pricing.label}</span>
            </div>
            {appliedCoupon && (
              <>
                <div className="flex justify-between items-center mb-3 text-sm">
                  <span className="text-gg-silver">Subtotal</span>
                  <span className="text-white">${pricing.amount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center mb-3 text-sm">
                  <span className="text-green-400 flex items-center gap-2">
                    Discount ({appliedCoupon.code})
                    <button
                      onClick={removeCoupon}
                      className="text-red-400 hover:text-red-300"
                    >
                      <X size={14} />
                    </button>
                  </span>
                  <span className="text-green-400">
                    -{appliedCoupon.discount_type === 'percentage'
                      ? `${appliedCoupon.discount_value}%`
                      : `$${appliedCoupon.discount_value}`
                    }
                  </span>
                </div>
              </>
            )}
            <div className="h-px bg-gg-silver/20 mb-3" />
            <div className="flex justify-between items-center">
              <span className="text-white text-base font-bold uppercase tracking-wider">Total</span>
              <span className="text-gg-red text-3xl font-black gg-heading">${finalAmount.toFixed(2)}</span>
            </div>
          </div>

          {!appliedCoupon && (
            <div className="mb-6">
              <label className="block text-gg-silver text-xs uppercase tracking-wider mb-2">
                Have a coupon code?
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  onKeyPress={(e) => e.key === 'Enter' && applyCoupon()}
                  placeholder="ENTER CODE"
                  className="flex-1 px-4 py-2 bg-black/40 border border-gg-silver/20 rounded text-white uppercase placeholder-gg-silver/40 focus:border-gg-red focus:outline-none"
                  disabled={validatingCoupon}
                />
                <button
                  onClick={applyCoupon}
                  disabled={validatingCoupon || !couponCode.trim()}
                  className="px-6 py-2 bg-gg-red text-white font-bold rounded hover:bg-gg-red/80 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {validatingCoupon ? 'Checking...' : 'Apply'}
                </button>
              </div>
              {couponError && (
                <p className="mt-2 text-red-400 text-xs">{couponError}</p>
              )}
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-3">
              <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={18} />
              <div className="text-sm text-red-400">{error}</div>
            </div>
          )}

          <div className="mb-8">
            {isPending && (
              <div className="w-full h-[50px] flex items-center justify-center gap-3">
                <div className="w-5 h-5 border-2 border-gg-silver/30 border-t-gg-silver rounded-full animate-spin" />
                <span className="text-gg-silver text-sm">Loading PayPal...</span>
              </div>
            )}
            {isRejected && (
              <div className="w-full p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                <p className="text-red-400 text-sm font-semibold mb-2">PayPal failed to load</p>
                <p className="text-red-400/80 text-xs">Please check your internet connection and refresh the page. If the issue persists, contact support.</p>
              </div>
            )}
            {!isPending && !isResolved && !isRejected && (
              <div className="w-full p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                <p className="text-yellow-400 text-sm">PayPal is initializing. Please wait...</p>
              </div>
            )}
            {isResolved && (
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
              />
            )}
          </div>

          <div className="space-y-2.5 mb-8 pb-8 border-b border-gg-silver/10">
            <div className="flex items-center gap-2.5 text-gg-silver text-sm">
              <CheckCircle size={16} className="text-gg-red flex-shrink-0" />
              <span>Instant report delivery</span>
            </div>
            <div className="flex items-center gap-2.5 text-gg-silver text-sm">
              <CheckCircle size={16} className="text-gg-red flex-shrink-0" />
              <span>256-bit SSL encryption</span>
            </div>
            <div className="flex items-center gap-2.5 text-gg-silver text-sm">
              <CheckCircle size={16} className="text-gg-red flex-shrink-0" />
              <span>100% money-back guarantee</span>
            </div>
          </div>

          <button
            onClick={onCancel}
            className="w-full text-gg-silver hover:text-white text-xs uppercase tracking-[0.2em] transition-colors py-3 flex items-center justify-center gap-2 gg-glass hover:bg-white/5"
          >
            <Home size={16} />
            Return to Main Page
          </button>
        </div>

        <div className="text-center mt-6">
          <p className="text-gg-silver/60 text-xs">
            Secure payment processing powered by PayPal
          </p>
        </div>
      </div>
    </div>
  );
}
