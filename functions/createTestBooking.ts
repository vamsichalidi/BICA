/**
 * createTestBooking — replicates the exact frontend booking flow for QA testing.
 *
 * Flow:
 *   1. Find first active ServiceComboConfig
 *   2. Find the pricing rule for that combo (tier B, ~1200-1500cc)
 *   3. Create a Customer (same as BookSlotModal.handleSubmit)
 *   4. Create a Cart (getOrCreateCart)
 *   5. Create a CartItem (service_combo) — same shape as BookSlotModal
 *   6. Create a UnifiedOrder + OrderItem (same as useCart.checkout)
 *   7. Mark Cart as checked_out
 *   8. Log to AppEvents
 */
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

function generateOrderNo() {
  const ts = Date.now().toString().slice(-6);
  return `BICA-${new Date().getFullYear()}-${ts}`;
}

// Next business day from today (skip Sunday)
function nextServiceDate() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  if (d.getDay() === 0) d.setDate(d.getDate() + 1); // skip Sunday
  return d.toISOString().split('T')[0];
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Auth check — admin only
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Forbidden: admin only' }, { status: 403 });
    }

    // ── Step 1: find first active combo ─────────────────────────────────────
    const combos = await base44.asServiceRole.entities.ServiceComboConfig.filter({ status: 'active' }, 'sortOrder', 1);
    if (!combos.length) {
      return Response.json({ error: 'No active service combo found. Please create one first.' }, { status: 400 });
    }
    const combo = combos[0];

    // ── Step 2: find pricing rule (tier B = 1201-1500cc) ────────────────────
    const rules = await base44.asServiceRole.entities.PricingRule.filter({ comboId: combo.comboId });
    const tierBRule = rules.find(r => r.tierName === 'B') || rules.find(r => r.tierName === 'A') || rules[0];
    if (!tierBRule) {
      return Response.json({ error: `No pricing rule found for combo "${combo.comboId}".` }, { status: 400 });
    }
    const unitPrice = tierBRule.price;
    const serviceMode = 'garage'; // garage mode — no home fee

    // Dummy vehicle (mid-size car, Tier B)
    const dummyVehicle = {
      make: 'Maruti Suzuki',
      model: 'Swift',
      fuel: 'Petrol',
      engineCC: 1197,
    };

    // ── Step 3: Create Customer ──────────────────────────────────────────────
    const customer = await base44.asServiceRole.entities.Customer.create({
      fullName: 'Test User',
      phone: '9999999999',
      email: 'test@bica.co.in',
    });

    // ── Step 4: Create Cart ──────────────────────────────────────────────────
    const cart = await base44.asServiceRole.entities.Cart.create({
      customerId: customer.id,
      status: 'active',
      currency: 'INR',
    });

    // ── Step 5: Create CartItem (service_combo) ──────────────────────────────
    const serviceDate = nextServiceDate();
    const serviceSlot = '10:00 AM';
    const title = `${combo.name} — ${dummyVehicle.make} ${dummyVehicle.model}`;

    const cartItem = await base44.asServiceRole.entities.CartItem.create({
      cartId: cart.id,
      itemType: 'service_combo',
      title,
      unitPrice,
      qty: 1,
      lineTotal: unitPrice,
      serviceMode,
      homeFee: 0,
      serviceDate,
      serviceSlot,
      garagePincode: '',
      garageLat: null,
      garageLng: null,
      homeAddressLine1: '',
      homeLandmark: '',
      homePincode: '',
      homeCity: '',
      contactPhone: '9999999999',
      selectedAddons: [],
    });

    // ── Step 6: Create UnifiedOrder + OrderItem ──────────────────────────────
    const order = await base44.asServiceRole.entities.UnifiedOrder.create({
      orderNo: generateOrderNo(),
      customerId: customer.id,
      currency: 'INR',
      subtotal: unitPrice,
      totalAmount: unitPrice,
      paymentStatus: 'pending',
      orderStatus: 'created',
      cartId: cart.id,
    });

    await base44.asServiceRole.entities.OrderItem.create({
      orderId: order.id,
      itemType: 'service_combo',
      title,
      unitPrice,
      qty: 1,
      lineTotal: unitPrice,
      serviceComboId: combo.id || combo.comboId || '',
      vehicleId: '',
      serviceMode,
      homeFee: 0,
      partId: '',
      sku: '',
      brand: '',
      imageUrl: '',
    });

    // ── Step 7: Mark Cart as checked_out ─────────────────────────────────────
    await base44.asServiceRole.entities.Cart.update(cart.id, { status: 'checked_out' });

    // ── Step 8: Log to AppEvents ─────────────────────────────────────────────
    await base44.asServiceRole.entities.AppEvents.create({
      timestamp: new Date().toISOString(),
      actorType: 'admin',
      actorId: user.email,
      eventType: 'test_booking_created',
      entityType: 'UnifiedOrder',
      entityId: order.id,
      success: true,
      message: `Test booking created via createTestBooking function. OrderNo: ${order.orderNo}, Customer: Test User (9999999999), Combo: ${combo.name}, Vehicle: ${dummyVehicle.make} ${dummyVehicle.model}, Date: ${serviceDate} ${serviceSlot}`,
      details: JSON.stringify({
        orderId: order.id,
        orderNo: order.orderNo,
        customerId: customer.id,
        cartId: cart.id,
        cartItemId: cartItem.id,
        combo: combo.comboId,
        comboName: combo.name,
        price: unitPrice,
        vehicle: dummyVehicle,
        serviceDate,
        serviceSlot,
        serviceMode,
      }),
      isTestMode: true,
    });

    return Response.json({
      success: true,
      message: 'Test booking created successfully using the same flow as the frontend.',
      booking: {
        orderId: order.id,
        orderNo: order.orderNo,
        customerId: customer.id,
        cartId: cart.id,
        cartItemId: cartItem.id,
        combo: combo.name,
        comboId: combo.comboId,
        price: `₹${unitPrice.toLocaleString('en-IN')}`,
        vehicle: `${dummyVehicle.make} ${dummyVehicle.model} (${dummyVehicle.fuel}, ${dummyVehicle.engineCC}cc)`,
        serviceDate,
        serviceSlot,
        serviceMode,
        customer: {
          id: customer.id,
          name: 'Test User',
          phone: '9999999999',
          email: 'test@bica.co.in',
        },
        paymentStatus: 'pending',
        orderStatus: 'created',
      },
      verification: {
        checkAdminBookings: 'Go to Admin > Service Orders / Bookings — look for "Test User" with phone 9999999999',
        checkAppEvents: 'Go to Admin > QA Dashboard > Recent Events — look for event type "test_booking_created"',
      }
    });

  } catch (error) {
    return Response.json({ error: error.message, stack: error.stack }, { status: 500 });
  }
});