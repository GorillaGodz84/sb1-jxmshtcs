import { supabase } from '../lib/supabase';

interface CouponValidationResult {
  valid: boolean;
  error?: string;
  discountAmount?: number;
  finalAmount?: number;
}

export async function validateCoupon(
  code: string,
  scanType: string,
  originalAmount: number,
  userId: string
): Promise<CouponValidationResult> {
  try {
    const { data: coupon, error } = await supabase
      .from('coupon_codes')
      .select('*')
      .eq('code', code.toUpperCase())
      .maybeSingle();

    if (error) throw error;

    if (!coupon) {
      return { valid: false, error: 'Invalid coupon code' };
    }

    if (!coupon.is_active) {
      return { valid: false, error: 'This coupon is not active' };
    }

    const now = new Date();
    const validFrom = new Date(coupon.valid_from);
    const validUntil = coupon.valid_until ? new Date(coupon.valid_until) : null;

    if (now < validFrom) {
      return { valid: false, error: 'This coupon is not yet valid' };
    }

    if (validUntil && now > validUntil) {
      return { valid: false, error: 'This coupon has expired' };
    }

    if (!coupon.applies_to.includes(scanType)) {
      return { valid: false, error: 'This coupon does not apply to this scan type' };
    }

    if (coupon.max_uses !== null && coupon.times_used >= coupon.max_uses) {
      return { valid: false, error: 'This coupon has reached its maximum uses' };
    }

    if (coupon.max_uses_per_customer !== null) {
      const { data: usageData, error: usageError } = await supabase
        .from('coupon_usage')
        .select('id')
        .eq('coupon_id', coupon.id)
        .eq('user_id', userId)
        .eq('scan_type', scanType);

      if (usageError) throw usageError;

      const customerUsageCount = usageData?.length || 0;

      if (customerUsageCount >= coupon.max_uses_per_customer) {
        return {
          valid: false,
          error: `You have already used this coupon ${coupon.max_uses_per_customer} time(s) for this scan type`
        };
      }
    }

    let discountAmount = 0;
    if (coupon.discount_type === 'percentage') {
      discountAmount = (originalAmount * coupon.discount_value) / 100;
    } else {
      discountAmount = coupon.discount_value;
    }

    discountAmount = Math.min(discountAmount, originalAmount);
    const finalAmount = Math.max(originalAmount - discountAmount, 0);

    return {
      valid: true,
      discountAmount,
      finalAmount
    };

  } catch (error) {
    console.error('Error validating coupon:', error);
    return { valid: false, error: 'Failed to validate coupon' };
  }
}

export async function recordCouponUsage(
  couponCode: string,
  userId: string,
  scanType: string,
  orderId: string,
  originalAmount: number,
  discountAmount: number,
  finalAmount: number
): Promise<boolean> {
  try {
    const { data: coupon, error: couponError } = await supabase
      .from('coupon_codes')
      .select('id')
      .eq('code', couponCode.toUpperCase())
      .maybeSingle();

    if (couponError || !coupon) {
      console.error('Coupon not found:', couponError);
      return false;
    }

    const { error: usageError } = await supabase
      .from('coupon_usage')
      .insert({
        coupon_id: coupon.id,
        user_id: userId,
        scan_type: scanType,
        order_id: orderId,
        original_amount: originalAmount,
        discount_amount: discountAmount,
        final_amount: finalAmount
      });

    if (usageError) {
      console.error('Error recording coupon usage:', usageError);
      return false;
    }

    const { error: updateError } = await supabase
      .from('coupon_codes')
      .update({ times_used: coupon.times_used + 1 })
      .eq('id', coupon.id);

    if (updateError) {
      console.error('Error updating coupon times_used:', updateError);
    }

    return true;
  } catch (error) {
    console.error('Error in recordCouponUsage:', error);
    return false;
  }
}
