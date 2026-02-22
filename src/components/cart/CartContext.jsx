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

  return (
    <CartCtx.Provider value={{ customerId, setCustomerId, ...cart }}>
      {children}
    </CartCtx.Provider>
  );
}

export function useCartContext() {
  const ctx = useContext(CartCtx);
  if (!ctx) throw new Error('useCartContext must be used inside CartProvider');
  return ctx;
}