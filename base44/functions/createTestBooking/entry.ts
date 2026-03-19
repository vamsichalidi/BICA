import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

function generateOrderNo() {
  const ts = Date.now().toString().slice(-6);
  return `BICA-${new Date().getFullYear()}-${ts}`;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin only' }, { status: 403 });
    }

    const { vehicle_type = 'car' } = await req.json().catch(() => ({}));

    // ── 1. Get first active service combo ──────────────────────────────────────
    const combos = await base44.asServiceRole.entities.ServiceComboConfig.filter({ status: 'active' }, 'sortOrder', 1);
    if (!combos.length) return Response.json({ error: 'No active ServiceComboConfig found' }, { status: 404 });
    const combo = combos[0];

    // ── 2. Get pricing rule for this combo (Tier A, smallest engine) ───────────
    const pricingRules = await base44.asServiceRole.entities.PricingRule.filter({ comboId: combo.comboId }, 'price', 1);
    const basePrice = pricingRules.length > 0 ? pricingRules[0].price : 999;
    const homeFee   = vehicle_type === 'bike' ? 99 : 299;

    // ── 3. Dummy vehicle ────────────────────────────────────────────────────────
    const vehicle = vehicle_type === 'bike'
      ? { make: 'Honda', model: 'CB Shine', fuel: 'Petrol', engine_cc: 125 }
      : { make: 'Maruti', model: 'Swift', fuel: 'Petrol', engine_cc: 1197 };

    // ── 4. Create / reuse Customer (same as frontend ensureCustomerId) ──────────
    const phone = '9999999999';
    const existingCustomers = await base44.asServiceRole.entities.Customer.filter({ phone });
    let customer;
    if (existingCustomers.length > 0) {
      customer = existingCustomers[0];
    } else {
      customer = await base44.asServiceRole.entities.Customer.create({
        fullName: 'Test User',
        phone,
        email: 'test@bica.co.in',
      });
    }

    // ── 5. Get / create active Cart (mirrors getOrCreateCart) ─────────────────
    const activeCarts = await base44.asServiceRole.entities.Cart.filter({ customerId: customer.id, status: 'active' }, '-created_date', 1);
    let cart;
    if (activeCarts.length > 0) {
      cart = activeCarts[0];
    } else {
      cart = await base44.asServiceRole.entities.Cart.create({ customerId: customer.id, status: 'active', currency: 'INR' });
    }

    // ── 6. Build CartItem (same shape as BookSlotModal.handleSubmit) ────────────
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const serviceDate = tomorrow.toISOString().split('T')[0];
    const serviceSlot = '10:00 AM';
    const lineTotal   = basePrice; // garage mode, no home fee

    const title = `${combo.name} — ${vehicle.make} ${vehicle.model} [TEST]`;

    const cartItemData = {
      cartId: cart.id,
      itemType: 'service_combo',
      title,
      unitPrice: basePrice,
      qty: 1,
      lineTotal,
      serviceMode: 'garage',
      homeFee: 0,
      serviceDate,
      serviceSlot,
      garagePincode: '520001',
      garageLat: null,
      garageLng: null,
      homeAddressLine1: '',
      homeLandmark: '',
      homePincode: '',
      homeCity: '',
      contactPhone: phone,
      selectedAddons: [],
    };

    const cartItem = await base44.asServiceRole.entities.CartItem.create(cartItemData);

    // ── 7. Create UnifiedOrder (same as useCart.checkout) ─────────────────────
    const orderNo = generateOrderNo();
    const order = await base44.asServiceRole.entities.UnifiedOrder.create({
      orderNo,
      customerId: customer.id,
      currency: 'INR',
      subtotal: lineTotal,
      totalAmount: lineTotal,
      paymentStatus: 'pending',
      orderStatus: 'created',
      cartId: cart.id,
      vehicle_type,
    });

    // ── 8. Create OrderItem ────────────────────────────────────────────────────
    await base44.asServiceRole.entities.OrderItem.create({
      orderId: order.id,
      itemType: cartItem.itemType,
      title: cartItem.title,
      unitPrice: cartItem.unitPrice,
      qty: cartItem.qty,
      lineTotal: cartItem.lineTotal,
      serviceComboId: cartItem.serviceComboId || '',
      vehicleId: cartItem.vehicleId || '',
      serviceMode: cartItem.serviceMode || '',
      homeFee: cartItem.homeFee || 0,
      partId: cartItem.partId || '',
      sku: cartItem.sku || '',
      brand: cartItem.brand || '',
      imageUrl: cartItem.imageUrl || '',
    });

    // Close the cart (same as checkout)
    await base44.asServiceRole.entities.Cart.update(cart.id, { status: 'checked_out' });

    // ── 9. Log to AppEvents ────────────────────────────────────────────────────
    await base44.asServiceRole.entities.AppEvents.create({
      timestamp: new Date().toISOString(),
      actorType: 'admin',
      actorId: user.email,
      eventType: 'test_booking_created',
      entityType: 'UnifiedOrder',
      entityId: order.id,
      success: true,
      message: `[TEST] ${vehicle_type.toUpperCase()} booking created via createTestBooking function`,
      details: JSON.stringify({
        orderNo,
        customerId: customer.id,
        vehicle_type,
        vehicle,
        combo: combo.name,
        serviceDate,
        serviceSlot,
        totalAmount: lineTotal,
      }),
      isTestMode: true,
    });

    return Response.json({
      success: true,
      message: `Test ${vehicle_type} booking created successfully`,
      booking_id: order.id,
      order_no: orderNo,
      customer_id: customer.id,
      vehicle_type,
      combo_used: combo.name,
      service_date: serviceDate,
      total_amount: lineTotal,
      payment_status: 'pending',
      order_status: 'created',
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});