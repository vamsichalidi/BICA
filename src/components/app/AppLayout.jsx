import React from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import AppBottomNav from './AppBottomNav';
import { CartProvider } from '@/components/cart/CartContext';

const HIDE_NAV_ROUTES = ['/app/booking', '/app/product'];

export default function AppLayout({ children }) {
  const location = useLocation();
  const navType = useNavigationType();
  const hideNav = HIDE_NAV_ROUTES.some(r => location.pathname.startsWith(r));

  return (
    <CartProvider>
      <style>{`
        /* ── App shell styles ── */
        .app-shell-outer {
          min-height: 100dvh;
          width: 100%;
          display: flex;
          justify-content: center;
          background: #E5E7EB;
        }
        .app-shell-inner {
          position: relative;
          display: flex;
          flex-direction: column;
          background: #F4F4F4;
          width: 100%;
          max-width: 480px;
          min-height: 100dvh;
          box-shadow: 0 0 40px rgba(0,0,0,0.15);
          overflow: hidden;
        }
        /* On real phones: full bleed, no grey surround, no shadow */
        @media (max-width: 480px) {
          .app-shell-outer { background: #F4F4F4; }
          .app-shell-inner { max-width: 100%; box-shadow: none; }
        }
        /* Page transition */
        @keyframes appPageIn {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .app-page-enter {
          animation: appPageIn 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94) both;
        }
        /* Scroll */
        .app-main {
          flex: 1;
          overflow-y: auto;
          overscroll-behavior-y: contain;
          -webkit-overflow-scrolling: touch;
        }
        /* No tap flash */
        .app-shell-inner * { -webkit-tap-highlight-color: transparent; }
        /* Minimum 48px touch targets */
        .app-shell-inner button,
        .app-shell-inner a { min-height: 48px; }
        /* Active press scale on all buttons */
        .app-shell-inner button:active { transform: scale(0.97); transition: transform 0.1s ease; }
        /* Card shadow standard */
        .app-card {
          background: #fff;
          border-radius: 16px;
          box-shadow: 0 2px 12px rgba(0,58,112,0.07);
        }
        /* Skeleton shimmer */
        @keyframes shimmer {
          0%   { background-position: -400px 0; }
          100% { background-position: 400px 0; }
        }
        .app-skeleton {
          background: linear-gradient(90deg, #e8e8e8 25%, #f2f2f2 50%, #e8e8e8 75%);
          background-size: 800px 100%;
          animation: shimmer 1.4s infinite linear;
          border-radius: 12px;
        }
      `}</style>

      <div className="app-shell-outer">
        <div className="app-shell-inner">

          {/* Page content with enter animation */}
          <main
            key={location.pathname}
            className={`app-main app-page-enter ${hideNav ? '' : 'pb-[72px]'}`}
          >
            {children}
          </main>

          {/* Bottom nav — sticky within the shell */}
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