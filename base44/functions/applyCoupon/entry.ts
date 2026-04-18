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

    // Check one-time use — this is the critical security check
    if (coupon.is_used) {
      return Response.json({ valid: false, reason: 'This coupon has already been used' });
    }

    // Check expiry
    if (coupon.expiry_date) {
      const expiry = new Date(coupon.expiry_date);
      expiry.setHours(23, 59, 59, 999);
      if (new Date() > expiry) {
        return Response.json({ valid: false, reason: 'This coupon has expired' });
      }
    }

    // Check if assigned to a specific user
    if (coupon.assigned_user_id && customerId && coupon.assigned_user_id !== customerId) {
      return Response.json({ valid: false, reason: 'This coupon is not valid for your account' });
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