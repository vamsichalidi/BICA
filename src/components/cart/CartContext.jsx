/**
 * CartContext — provides customerId + useCart hook app-wide.
 * customerId is resolved from localStorage (set during booking / customer creation).
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useCart } from './useCart';

const CartCtx = createContext(null);

export function CartProvider({ children }) {
  const [customerId, setCustomerId] = useState(() => localStorage.getItem('bica_customer_id') || null);

  // Keep in sync with localStorage changes (e.g., after customer creation)
  useEffect(() => {
    const handler = () => setCustomerId(localStorage.getItem('bica_customer_id'));
    window.addEventListener('bica_customer_changed', handler);
    return () => window.removeEventListener('bica_customer_changed', handler);
  }, []);

  const cart = useCart(customerId);

  // Allow external code to update customerId in context
  const handleSetCustomerId = (id) => {
    setCustomerId(id);
  };

  return (
    <CartCtx.Provider value={{ customerId, setCustomerId: handleSetCustomerId, ...cart }}>
      {children}
    </CartCtx.Provider>
  );
}

export function useCartContext() {
  const ctx = useContext(CartCtx);
  if (!ctx) throw new Error('useCartContext must be used inside CartProvider');
  return ctx;
}