import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { code, totalAmount } = await req.json();

    if (!code || !totalAmount) {
      return Response.json({ valid: false, reason: 'Missing code or total amount' }, { status: 400 });
    }

    const normalizedCode = String(code).trim().toUpperCase();

    // Find coupon
    const coupons = await base44.asServiceRole.entities.Coupon.filter({ code: normalizedCode });
    if (!coupons || coupons.length === 0) {
      return Response.json({ valid: false, reason: 'Invalid coupon code' });
    }

    const coupon = coupons[0];

    // Check active
    if (!coupon.is_active) {
      return Response.json({ valid: false, reason: 'This coupon is no longer active' });
    }

    // Check expiry
    if (coupon.expiry_date) {
      const expiry = new Date(coupon.expiry_date);
      expiry.setHours(23, 59, 59, 999);
      if (new Date() > expiry) {
        return Response.json({ valid: false, reason: 'This coupon has expired' });
      }
    }

    // Check usage limit
    if (coupon.usage_limit > 0 && (coupon.used_count || 0) >= coupon.usage_limit) {
      return Response.json({ valid: false, reason: 'Coupon usage limit reached' });
    }

    // Check minimum amount
    if (coupon.min_amount && totalAmount < coupon.min_amount) {
      return Response.json({
        valid: false,
        reason: `Minimum order amount of ₹${coupon.min_amount.toLocaleString('en-IN')} required`
      });
    }

    // Calculate discount
    let discount = 0;
    if (coupon.type === 'flat') {
      discount = coupon.value;
    } else if (coupon.type === 'percentage') {
      discount = (totalAmount * coupon.value) / 100;
      if (coupon.max_discount && discount > coupon.max_discount) {
        discount = coupon.max_discount;
      }
    }

    discount = Math.min(discount, totalAmount); // can't discount more than total

    return Response.json({
      valid: true,
      discount: Math.round(discount),
      type: coupon.type,
      code: normalizedCode,
      couponId: coupon.id,
    });
  } catch (error) {
    return Response.json({ valid: false, reason: error.message }, { status: 500 });
  }
});