import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { code, totalAmount, customerId } = await req.json();

    if (!code || !totalAmount) {
      return Response.json({ valid: false, reason: 'Missing code or total amount' }, { status: 400 });
    }

    const normalizedCode = String(code).trim().toUpperCase();

    // 1. Find coupon
    const coupons = await base44.asServiceRole.entities.Coupon.filter({ code: normalizedCode });
    if (!coupons || coupons.length === 0) {
      return Response.json({ valid: false, reason: 'Invalid coupon code' });
    }
    const coupon = coupons[0];

    // 2. Active check
    if (!coupon.is_active) {
      return Response.json({ valid: false, reason: 'This coupon is no longer active' });
    }

    // 3. Expiry check
    if (coupon.expiry_date) {
      const expiry = new Date(coupon.expiry_date);
      expiry.setHours(23, 59, 59, 999);
      if (new Date() > expiry) {
        return Response.json({ valid: false, reason: 'This coupon has expired' });
      }
    }

    // 4. Type-specific validation
    if (coupon.coupon_type === 'private') {
      // Private: strict one-time use
      if (coupon.is_used) {
        return Response.json({ valid: false, reason: 'This coupon has already been used' });
      }
      // Optional: assigned to specific user
      if (coupon.assigned_user_id && customerId && coupon.assigned_user_id !== customerId) {
        return Response.json({ valid: false, reason: 'This coupon is not valid for your account' });
      }
    } else {
      // Public: usage_limit and per_user_limit checks
      const usageLimit = coupon.usage_limit || 0;
      if (usageLimit > 0 && (coupon.used_count || 0) >= usageLimit) {
        return Response.json({ valid: false, reason: 'Coupon usage limit has been reached' });
      }
      // Per-user limit: check past orders with this coupon
      const perUserLimit = coupon.per_user_limit ?? 1;
      if (perUserLimit > 0 && customerId) {
        const pastOrders = await base44.asServiceRole.entities.UnifiedOrder.filter({
          customerId,
          couponCode: normalizedCode,
        });
        if (pastOrders.length >= perUserLimit) {
          return Response.json({ valid: false, reason: 'You have already used this coupon' });
        }
      }
    }

    // 5. Minimum order check
    if (coupon.min_order_value && totalAmount < coupon.min_order_value) {
      return Response.json({
        valid: false,
        reason: `Minimum order of ₹${Number(coupon.min_order_value).toLocaleString('en-IN')} required`,
      });
    }

    // 6. Calculate discount server-side (never trust frontend)
    let discount = 0;
    if (coupon.discount_type === 'flat') {
      discount = coupon.discount_value;
    } else {
      discount = (totalAmount * coupon.discount_value) / 100;
      if (coupon.max_discount && discount > coupon.max_discount) {
        discount = coupon.max_discount;
      }
    }
    discount = Math.min(Math.round(discount), totalAmount);

    return Response.json({
      valid: true,
      discount,
      discount_type: coupon.discount_type,
      coupon_type: coupon.coupon_type,
      code: normalizedCode,
      couponId: coupon.id,
    });
  } catch (error) {
    return Response.json({ valid: false, reason: error.message }, { status: 500 });
  }
});