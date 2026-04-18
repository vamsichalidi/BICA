import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { code, totalAmount, customerId } = await req.json();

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

    // Check global usage limit
    if (coupon.usage_limit > 0 && (coupon.used_count || 0) >= coupon.usage_limit) {
      return Response.json({ valid: false, reason: 'Coupon usage limit reached' });
    }

    // Check per-user limit (based on completed UnifiedOrders with this coupon code)
    const perUserLimit = coupon.per_user_limit ?? 1;
    if (perUserLimit > 0 && customerId) {
      const previousOrders = await base44.asServiceRole.entities.UnifiedOrder.filter({
        customerId,
        couponCode: normalizedCode,
      });
      if (previousOrders.length >= perUserLimit) {
        return Response.json({ valid: false, reason: 'You have already used this coupon' });
      }
    }

    // Check minimum amount
    if (coupon.min_amount && totalAmount < coupon.min_amount) {
      return Response.json({
        valid: false,
        reason: `Minimum order of ₹${Number(coupon.min_amount).toLocaleString('en-IN')} required`,
      });
    }

    // Calculate discount server-side (never trust frontend)
    let discount = 0;
    if (coupon.type === 'flat') {
      discount = coupon.value;
    } else if (coupon.type === 'percentage') {
      discount = (totalAmount * coupon.value) / 100;
      if (coupon.max_discount && discount > coupon.max_discount) {
        discount = coupon.max_discount;
      }
    }

    discount = Math.min(Math.round(discount), totalAmount);

    return Response.json({
      valid: true,
      discount,
      type: coupon.type,
      code: normalizedCode,
      couponId: coupon.id,
    });
  } catch (error) {
    return Response.json({ valid: false, reason: error.message }, { status: 500 });
  }
});