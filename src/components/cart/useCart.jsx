/**
 * useCart — shared hook for the unified BICA cart.
 * Maintains ONE active Cart per customer (by phone/customerId stored in localStorage).
 * Mutations use optimistic updates for immediate UI feedback.
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

// ── helpers ──────────────────────────────────────────────────────────────────

export async function getOrCreateCart(customerId) {
  const carts = await base44.entities.Cart.filter({ customerId, status: 'active' }, '-created_date', 1);
  if (carts.length > 0) return carts[0];
  return base44.entities.Cart.create({ customerId, status: 'active', currency: 'INR' });
}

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
  const itemsKey = ['cartItems', cart?.id];

  const itemsQuery = useQuery({
    queryKey: itemsKey,
    queryFn: () => base44.entities.CartItem.filter({ cartId: cart.id }, 'created_date'),
    enabled: !!cart?.id,
    initialData: [],
    staleTime: 0,
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: itemsKey });
    qc.invalidateQueries({ queryKey: ['cart', customerId] });
  };

  const refreshCart = () => {
    qc.invalidateQueries({ queryKey: ['cart', customerId] });
    if (cart?.id) qc.invalidateQueries({ queryKey: itemsKey });
  };

  // ── add service combo (optimistic) ─────────────────────────────────────────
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
    onMutate: async (vars) => {
      await qc.cancelQueries({ queryKey: itemsKey });
      const prev = qc.getQueryData(itemsKey) || [];
      const optimistic = {
        id: `optimistic-${Date.now()}`,
        itemType: 'service_combo',
        title: vars.title,
        unitPrice: vars.unitPrice,
        qty: 1,
        lineTotal: vars.unitPrice + (vars.serviceMode === 'home' ? (vars.homeFee || 0) : 0),
        serviceComboId: vars.serviceComboId,
        vehicleId: vars.vehicleId || '',
        serviceMode: vars.serviceMode || 'garage',
        homeFee: vars.homeFee || 0,
        cartId: cart?.id,
      };
      // Replace existing same combo or append
      const existing = prev.findIndex(i => i.serviceComboId === vars.serviceComboId);
      const next = existing >= 0
        ? prev.map((i, idx) => idx === existing ? { ...i, ...optimistic, id: i.id } : i)
        : [...prev, optimistic];
      qc.setQueryData(itemsKey, next);
      return { prev };
    },
    onError: (_e, _v, ctx) => { if (ctx?.prev) qc.setQueryData(itemsKey, ctx.prev); },
    onSettled: invalidate,
  });

  // ── add part (optimistic) ──────────────────────────────────────────────────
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
    onMutate: async (vars) => {
      await qc.cancelQueries({ queryKey: itemsKey });
      const prev = qc.getQueryData(itemsKey) || [];
      const existingIdx = prev.findIndex(i => i.itemType === 'part' && i.partId === vars.partId);
      let next;
      if (existingIdx >= 0) {
        next = prev.map((i, idx) => {
          if (idx !== existingIdx) return i;
          const qty = (i.qty || 1) + 1;
          return { ...i, qty, lineTotal: vars.unitPrice * qty };
        });
      } else {
        next = [...prev, {
          id: `optimistic-${Date.now()}`,
          itemType: 'part',
          title: vars.title,
          unitPrice: vars.unitPrice,
          qty: 1,
          lineTotal: vars.unitPrice,
          partId: vars.partId,
          sku: vars.sku || '',
          brand: vars.brand || '',
          vehicleId: vars.vehicleId || '',
          imageUrl: vars.imageUrl || '',
          cartId: cart?.id,
        }];
      }
      qc.setQueryData(itemsKey, next);
      return { prev };
    },
    onError: (_e, _v, ctx) => { if (ctx?.prev) qc.setQueryData(itemsKey, ctx.prev); },
    onSettled: invalidate,
  });

  // ── remove item (optimistic) ───────────────────────────────────────────────
  const removeItem = useMutation({
    mutationFn: (itemId) => base44.entities.CartItem.delete(itemId),
    onMutate: async (itemId) => {
      await qc.cancelQueries({ queryKey: itemsKey });
      const prev = qc.getQueryData(itemsKey) || [];
      qc.setQueryData(itemsKey, prev.filter(i => i.id !== itemId));
      return { prev };
    },
    onError: (_e, _v, ctx) => { if (ctx?.prev) qc.setQueryData(itemsKey, ctx.prev); },
    onSettled: invalidate,
  });

  // ── update qty (optimistic) ────────────────────────────────────────────────
  const updateQty = useMutation({
    mutationFn: async ({ itemId, qty, unitPrice }) => {
      if (qty < 1) return base44.entities.CartItem.delete(itemId);
      return base44.entities.CartItem.update(itemId, { qty, lineTotal: unitPrice * qty });
    },
    onMutate: async ({ itemId, qty, unitPrice }) => {
      await qc.cancelQueries({ queryKey: itemsKey });
      const prev = qc.getQueryData(itemsKey) || [];
      const next = qty < 1
        ? prev.filter(i => i.id !== itemId)
        : prev.map(i => i.id === itemId ? { ...i, qty, lineTotal: unitPrice * qty } : i);
      qc.setQueryData(itemsKey, next);
      return { prev };
    },
    onError: (_e, _v, ctx) => { if (ctx?.prev) qc.setQueryData(itemsKey, ctx.prev); },
    onSettled: invalidate,
  });

  // ── update service mode ────────────────────────────────────────────────────
  const updateServiceMode = useMutation({
    mutationFn: async ({ itemId, serviceMode, unitPrice, homeFee }) => {
      const lineTotal = unitPrice + (serviceMode === 'home' ? homeFee : 0);
      return base44.entities.CartItem.update(itemId, { serviceMode, lineTotal });
    },
    onMutate: async ({ itemId, serviceMode, unitPrice, homeFee }) => {
      await qc.cancelQueries({ queryKey: itemsKey });
      const prev = qc.getQueryData(itemsKey) || [];
      const lineTotal = unitPrice + (serviceMode === 'home' ? homeFee : 0);
      qc.setQueryData(itemsKey, prev.map(i => i.id === itemId ? { ...i, serviceMode, lineTotal } : i));
      return { prev };
    },
    onError: (_e, _v, ctx) => { if (ctx?.prev) qc.setQueryData(itemsKey, ctx.prev); },
    onSettled: invalidate,
  });

  // ── checkout ──────────────────────────────────────────────────────────────
  const checkout = useMutation({
    mutationFn: async () => {
      const items = itemsQuery.data || [];
      if (!items.length) throw new Error('Cart is empty');
      const subtotal = items.reduce((s, i) => s + (i.lineTotal || 0), 0);
      const vehicle_type = (localStorage.getItem('vehicleType') || 'car') === 'bike' ? 'bike' : 'car';
      const order = await base44.entities.UnifiedOrder.create({
        orderNo: generateOrderNo(),
        customerId,
        currency: 'INR',
        subtotal,
        totalAmount: subtotal,
        paymentStatus: 'pending',
        orderStatus: 'created',
        cartId: cart.id,
        vehicle_type,
      });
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
  const totalItems = allItems.reduce((s, i) => s + (i.itemType === 'part' ? (i.qty || 1) : 1), 0);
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