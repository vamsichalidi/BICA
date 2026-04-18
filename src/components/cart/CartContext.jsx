/**
 * CartContext — provides customerId + useCart hook app-wide.
 * customerId is resolved from localStorage, and synced reactively.
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useCart, getOrCreateCart, ensureCustomerId } from './useCart';
import { base44 } from '@/api/base44Client';

const CartCtx = createContext(null);

export function CartProvider({ children }) {
  const [customerId, setCustomerIdState] = useState(() => localStorage.getItem('bica_customer_id') || null);
  const [coupon, setCoupon] = useState(null); // { code, discount, type, couponId, valid }

  const cart = useCart(customerId);

  const setCustomerId = (id) => {
    if (id) {
      localStorage.setItem('bica_customer_id', id);
    }
    setCustomerIdState(id);
  };

  // Listen for storage changes from other tabs OR same-tab custom events
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === 'bica_customer_id' && e.newValue !== customerId) {
        setCustomerIdState(e.newValue);
      }
    };
    const handleCustom = () => {
      const id = localStorage.getItem('bica_customer_id');
      if (id && id !== customerId) setCustomerIdState(id);
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('bica_customer_changed', handleCustom);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('bica_customer_changed', handleCustom);
    };
  }, [customerId]);

  /**
   * Standalone addPartToCart — usable from ANY component via useCartContext().
   * Does NOT navigate away. Toasts are handled by callers.
   */
  const addPartToCart = async (part) => {
    const cid = await ensureCustomerId(setCustomerId);
    if (cid !== customerId) setCustomerId(cid);
    const c = cart.cart || await getOrCreateCart(cid);
    const unitPrice = Number(part.price || part.unitPrice || 0);
    const partId = part.id || part.partId || '';
    const existing = await base44.entities.CartItem.filter({ cartId: c.id, itemType: 'part', partId });
    if (existing.length > 0) {
      const item = existing[0];
      const qty = (item.qty || 1) + 1;
      await base44.entities.CartItem.update(item.id, { qty, lineTotal: unitPrice * qty });
    } else {
      await base44.entities.CartItem.create({
        cartId: c.id,
        itemType: 'part',
        title: part.name || part.title || 'Part',
        unitPrice,
        qty: 1,
        lineTotal: unitPrice,
        partId,
        sku: part.product_code || part.sku || '',
        brand: part.brand || '',
        vehicleId: part.vehicleId || '',
        imageUrl: part.image_url || part.imageUrl || (part.images?.[0] || ''),
      });
    }
    cart.refreshCart();
  };

  const applyCoupon = (couponData) => setCoupon(couponData);
  const removeCoupon = () => setCoupon(null);
  const couponDiscount = coupon?.valid ? (coupon.discount || 0) : 0;
  const finalTotal = Math.max(0, (cart.grandTotal || 0) - couponDiscount);

  return (
    <CartCtx.Provider value={{ customerId, setCustomerId, addPartToCart, coupon, applyCoupon, removeCoupon, couponDiscount, finalTotal, ...cart }}>
      {children}
    </CartCtx.Provider>
  );
}

export function useCartContext() {
  const ctx = useContext(CartCtx);
  if (!ctx) throw new Error('useCartContext must be used inside CartProvider');
  return ctx;
}