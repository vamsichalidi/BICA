import React from 'react';
import { useLocation } from 'react-router-dom';
import AppBottomNav from './AppBottomNav';
import { CartProvider } from '@/components/cart/CartContext';

// Routes where bottom nav should be hidden
const HIDE_NAV_ROUTES = ['/app/booking', '/app/product'];

export default function AppLayout({ children }) {
  const location = useLocation();
  const hideNav = HIDE_NAV_ROUTES.some(r => location.pathname.startsWith(r));

  return (
    <CartProvider>
      {/*
        Outer shell: full viewport, neutral bg for desktop view.
        On mobile this is invisible; on desktop it shows a grey surround
        so the 480px app sits centred like a phone frame.
      */}
      <div
        className="min-h-screen w-full flex justify-center"
        style={{ background: '#E5E7EB' }}
      >
        {/*
          Inner shell: the actual "phone".
          - max-w-[480px] hard caps the width
          - relative so bottom nav + header can be sticky inside it
          - overflow-hidden clips anything that tries to break out
        */}
        <div
          className="relative flex flex-col bg-[#F4F4F4] w-full"
          style={{
            maxWidth: '480px',
            minHeight: '100dvh',
            boxShadow: '0 0 40px rgba(0,0,0,0.15)',
          }}
        >
          {/* Page content */}
          <main className={`flex-1 overflow-y-auto overscroll-none ${hideNav ? '' : 'pb-[72px]'}`}>
            {children}
          </main>

          {/* Sticky bottom nav — pinned to the bottom of the 480px shell */}
          {!hideNav && (
            <div className="sticky bottom-0 left-0 right-0 z-50">
              <AppBottomNav />
            </div>
          )}
        </div>
      </div>
    </CartProvider>
  );
}