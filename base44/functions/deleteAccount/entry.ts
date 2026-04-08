import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);

  const user = await base44.auth.me();
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = user.id;
  const userEmail = user.email;

  // 1. Anonymize Bookings (keep for business records but remove PII)
  const bookings = await base44.asServiceRole.entities.Booking.filter({ mobileNumber: userEmail });
  for (const booking of bookings) {
    await base44.asServiceRole.entities.Booking.update(booking.id, {
      name: 'Deleted User',
      mobileNumber: 'deleted',
      homeAddressLine1: null,
      homeLandmark: null,
      homePincode: null,
      homeCity: null,
      userLat: null,
      userLng: null,
      internalNotes: `Account deleted by user. Original email: ${userEmail}`,
    });
  }

  // 2. Delete SavedVehicles
  const savedVehicles = await base44.asServiceRole.entities.SavedVehicle.filter({ created_by: userEmail });
  for (const v of savedVehicles) {
    await base44.asServiceRole.entities.SavedVehicle.delete(v.id);
  }

  // 3. Delete Addresses
  const addresses = await base44.asServiceRole.entities.Address.filter({ created_by: userEmail });
  for (const a of addresses) {
    await base44.asServiceRole.entities.Address.delete(a.id);
  }

  // 4. Delete WishlistItems
  const wishlistItems = await base44.asServiceRole.entities.WishlistItem.filter({ created_by: userEmail });
  for (const w of wishlistItems) {
    await base44.asServiceRole.entities.WishlistItem.delete(w.id);
  }

  // 5. Delete CartItems and Cart entries
  const cartItems = await base44.asServiceRole.entities.CartItem.filter({ created_by: userEmail });
  for (const ci of cartItems) {
    await base44.asServiceRole.entities.CartItem.delete(ci.id);
  }

  // 6. Delete Orders (product orders — anonymize to keep for fulfilment)
  const orders = await base44.asServiceRole.entities.Order.filter({ created_by: userEmail });
  for (const o of orders) {
    await base44.asServiceRole.entities.Order.update(o.id, {
      shipping_address: { full_name: 'Deleted User', address_line1: 'deleted', city: 'deleted', postcode: 'deleted', phone: 'deleted' },
    });
  }

  // 7. Delete Vehicle records
  try {
    const vehicles = await base44.asServiceRole.entities.Vehicle.filter({ created_by: userEmail });
    for (const v of vehicles) {
      await base44.asServiceRole.entities.Vehicle.delete(v.id);
    }
  } catch (_) { /* entity may not exist */ }

  // 8. Delete Customer record
  try {
    const customers = await base44.asServiceRole.entities.Customer.filter({ created_by: userEmail });
    for (const c of customers) {
      await base44.asServiceRole.entities.Customer.delete(c.id);
    }
  } catch (_) { /* entity may not exist */ }

  // 9. Anonymize the User record itself (cannot hard-delete via SDK, so wipe PII fields)
  try {
    await base44.auth.updateMe({
      full_name: 'Deleted User',
      role: 'deleted',
    });
  } catch (_) { /* best effort */ }

  return Response.json({ success: true });
});