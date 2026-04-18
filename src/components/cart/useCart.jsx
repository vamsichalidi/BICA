/**
 * useCart — shared hook for the unified BICA cart.
 * Maintains ONE active Cart per customer (by phone/customerId stored in localStorage).
 * All mutations auto-refresh cart items via React Query.
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

// ── helpers ──────────────────────────────────────────────────────────────────

/** Get or create the single active cart for a customer */
export async function getOrCreateCart(customerId) {
  const carts = await base44.entities.Cart.filter({ customerId, status: 'active' }, '-created_date', 1);
  if (carts.length > 0) return carts[0];
  return base44.entities.Cart.create({ customerId, status: 'active', currency: 'INR' });
}

/** Ensure a customerId exists — creates a guest Customer if not */
export async function ensureCustomerId(setCustomerId) {
  let cid = localStorage.getItem('bica_customer_id');
  if (!cid) {
    const customer = await base44.entities.Customer.create({ fullName: 'Guest', phone: '', email: '' });
    cid = customer.id;
    localStorage.setItem('bica_customer_id', cid);
    window.dispatchEvent(new Event('bica_customer_changed'));
    if (setCustomerId) setCustomerId(cid);
  }
  return cid;
}

/** Generate a short order number */
function generateOrderNo() {
  const ts = Date.now().toString().slice(-6);
  return `BICA-${new Date().getFullYear()}-${ts}`;
}

// ── hook ──────────────────────────────────────────────────────────────────────

export function useCart(customerId) {
  const qc = useQueryClient();

  const cartQuery = useQuery({
    queryKey: ['cart', customerId],
    queryFn: async () => {
      if (!customerId) return null;
      return getOrCreateCart(customerId);
    },
    enabled: !!customerId,
    staleTime: 0,
  });

  const cart = cartQuery.data;

  const itemsQuery = useQuery({
    queryKey: ['cartItems', cart?.id],
    queryFn: () => base44.entities.CartItem.filter({ cartId: cart.id }, 'created_date'),
    enabled: !!cart?.id,
    initialData: [],
    staleTime: 0,
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['cartItems', cart?.id] });
    qc.invalidateQueries({ queryKey: ['cart', customerId] });
  };

  const refreshCart = () => {
    qc.invalidateQueries({ queryKey: ['cart', customerId] });
    if (cart?.id) qc.invalidateQueries({ queryKey: ['cartItems', cart.id] });
  };

  // ── add service combo ───────────────────────────────────────────────────────
  const addServiceCombo = useMutation({
    mutationFn: async ({ title, unitPrice, homeFee = 0, serviceMode = 'garage', serviceComboId, vehicleId }) => {
      if (!customerId) throw new Error('No customer ID. Please complete a booking first.');
      const c = cart || await getOrCreateCart(customerId);
      const items = await base44.entities.CartItem.filter({ cartId: c.id, itemType: 'service_combo', serviceComboId, vehicleId: vehicleId || '' });
      const lineTotal = unitPrice + (serviceMode === 'home' ? homeFee : 0);
      if (items.length > 0) {
        return base44.entities.CartItem.update(items[0].id, { unitPrice, homeFee, serviceMode, lineTotal, title });
      }
      return base44.entities.CartItem.create({ cartId: c.id, itemType: 'service_combo', title, unitPrice, qty: 1, lineTotal, serviceComboId, vehicleId: vehicleId || '', serviceMode, homeFee });
    },
    onSuccess: invalidate,
  });

  // ── add part ────────────────────────────────────────────────────────────────
  const addPart = useMutation({
    mutationFn: async ({ title, unitPrice, partId, sku, brand, vehicleId, imageUrl }) => {
      if (!customerId) throw new Error('No customer ID. Please complete a booking first.');
      const c = cart || await getOrCreateCart(customerId);
      const existing = await base44.entities.CartItem.filter({ cartId: c.id, itemType: 'part', partId });
      if (existing.length > 0) {
        const item = existing[0];
        const qty = (item.qty || 1) + 1;
        return base44.entities.CartItem.update(item.id, { qty, lineTotal: unitPrice * qty });
      }
      return base44.entities.CartItem.create({ cartId: c.id, itemType: 'part', title, unitPrice, qty: 1, lineTotal: unitPrice, partId, sku: sku || '', brand: brand || '', vehicleId: vehicleId || '', imageUrl: imageUrl || '' });
    },
    onSuccess: invalidate,
  });

  // ── remove item ─────────────────────────────────────────────────────────────
  const removeItem = useMutation({
    mutationFn: (itemId) => base44.entities.CartItem.delete(itemId),
    onSuccess: invalidate,
  });

  // ── update qty (parts) ───────────────────────────────────────────────────────
  const updateQty = useMutation({
    mutationFn: async ({ itemId, qty, unitPrice }) => {
      if (qty < 1) return base44.entities.CartItem.delete(itemId);
      return base44.entities.CartItem.update(itemId, { qty, lineTotal: unitPrice * qty });
    },
    onSuccess: invalidate,
  });

  // ── update service mode ──────────────────────────────────────────────────────
  const updateServiceMode = useMutation({
    mutationFn: async ({ itemId, serviceMode, unitPrice, homeFee }) => {
      const lineTotal = unitPrice + (serviceMode === 'home' ? homeFee : 0);
      return base44.entities.CartItem.update(itemId, { serviceMode, lineTotal });
    },
    onSuccess: invalidate,
  });

  // ── checkout ─────────────────────────────────────────────────────────────────
  const checkout = useMutation({
    mutationFn: async ({ coupon } = {}) => {
      const items = itemsQuery.data || [];
      if (!items.length) throw new Error('Cart is empty');
      const subtotal = items.reduce((s, i) => s + (i.lineTotal || 0), 0);
      const couponDiscount = coupon?.valid ? (coupon.discount || 0) : 0;
      const totalAmount = Math.max(0, subtotal - couponDiscount);
      // Infer vehicle_type from localStorage (set when user picks car/bike)
      const vehicle_type = (localStorage.getItem('vehicleType') || 'car') === 'bike' ? 'bike' : 'car';
      const order = await base44.entities.UnifiedOrder.create({
        orderNo: generateOrderNo(),
        customerId,
        currency: 'INR',
        subtotal,
        couponCode: coupon?.code || '',
        couponDiscount,
        totalAmount,
        paymentStatus: 'pending',
        orderStatus: 'created',
        cartId: cart.id,
        vehicle_type,
      });
      // Track coupon usage — private: mark is_used; public: increment used_count
      if (coupon?.couponId) {
        try {
          if (coupon.coupon_type === 'private') {
            await base44.entities.Coupon.update(coupon.couponId, {
              is_used: true,
              used_by: customerId || '',
              used_at: new Date().toISOString(),
            });
          } else {
            const existing = await base44.entities.Coupon.filter({ id: coupon.couponId });
            if (existing.length > 0) {
              await base44.entities.Coupon.update(coupon.couponId, {
                used_count: (existing[0].used_count || 0) + 1,
              });
            }
          }
        } catch (_) { /* non-blocking */ }
      }
      await Promise.all(items.map(item =>
        base44.entities.OrderItem.create({
          orderId: order.id,
          itemType: item.itemType,
          title: item.title,
          unitPrice: item.unitPrice,
          qty: item.qty,
          lineTotal: item.lineTotal,
          serviceComboId: item.serviceComboId || '',
          vehicleId: item.vehicleId || '',
          serviceMode: item.serviceMode || '',
          homeFee: item.homeFee || 0,
          partId: item.partId || '',
          sku: item.sku || '',
          brand: item.brand || '',
          imageUrl: item.imageUrl || '',
        })
      ));
      await base44.entities.Cart.update(cart.id, { status: 'checked_out' });
      qc.invalidateQueries(['cart', customerId]);
      qc.invalidateQueries(['cartItems', cart?.id]);
      return order;
    },
  });

  const allItems = itemsQuery.data || [];
  const totalItems = allItems.reduce((s, i) => {
    return s + (i.itemType === 'part' ? (i.qty || 1) : 1);
  }, 0);
  const grandTotal = allItems.reduce((s, i) => s + (i.lineTotal || 0), 0);

  return {
    cart,
    items: allItems,
    isLoading: cartQuery.isLoading || itemsQuery.isLoading,
    totalItems,
    grandTotal,
    addServiceCombo,
    addPart,
    removeItem,
    updateQty,
    updateServiceMode,
    checkout,
    refreshCart,
  };
}