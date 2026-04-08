import React from 'react';
import { useLocation } from 'react-router-dom';
import AppBottomNav from './AppBottomNav';
import { CartProvider } from '@/components/cart/CartContext';

export default function AppLayout({ children }) {
  const location = useLocation();
  const hideNav = location.pathname === '/app/booking';

  return (
    <CartProvider>
      <div className="flex flex-col min-h-screen bg-[#F4F4F4] max-w-md mx-auto relative">
        <main className={`flex-1 overflow-y-auto ${hideNav ? '' : 'pb-20'}`}>
          {children}
        </main>
        {!hideNav && <AppBottomNav />}
      </div>
    </CartProvider>
  );
}