import React, { useRef } from 'react';
import { useLocation } from 'react-router-dom';
import AppBottomNav from './AppBottomNav';
import { CartProvider } from '@/components/cart/CartContext';

// Tab routes to keep alive (mounted but hidden when inactive)
const KEEP_ALIVE_ROUTES = ['/app/home', '/app/services', '/app/my-garage', '/app/location', '/app/more'];
const HIDE_NAV_ROUTES   = ['/app/booking', '/app/product'];

// Normalise /app → /app/home
function normalisePath(p) {
  return p === '/app' ? '/app/home' : p;
}

function isTabRoute(path) {
  return KEEP_ALIVE_ROUTES.includes(normalisePath(path));
}

/**
 * KeepAlive — mounts all tab pages once, then shows/hides them with
 * CSS display:none so scroll position + component state is preserved.
 */
function KeepAlive({ currentPath, tabContent }) {
  const mountedRef = useRef(new Set());
  const active = normalisePath(currentPath);

  if (isTabRoute(currentPath)) {
    mountedRef.current.add(active);
  }

  return (
    <>
      {KEEP_ALIVE_ROUTES.map(route => {
        if (!mountedRef.current.has(route)) return null;
        return (
          <div key={route} style={{ display: route === active ? 'contents' : 'none' }}>
            {tabContent[route]}
          </div>
        );
      })}
    </>
  );
}

export default function AppLayout({ children }) {
  const location = useLocation();
  const hideNav = HIDE_NAV_ROUTES.some(r => location.pathname.startsWith(r));
  const currentIsTab = isTabRoute(location.pathname);

  // Build a stable tab→children map so KeepAlive can render each slot
  // We use a ref so the content for each tab is only set once (on first mount).
  const tabChildrenRef = useRef({});
  if (currentIsTab) {
    const key = normalisePath(location.pathname);
    // Always update so the tab gets fresh children on first render
    tabChildrenRef.current[key] = children;
  }

  return (
    <CartProvider>
      <style>{`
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
          overflow-x: hidden;
          /* Safe area insets for notch/gesture bar */
          padding-top: env(safe-area-inset-top);
          padding-bottom: env(safe-area-inset-bottom);
        }
        @media (max-width: 480px) {
          .app-shell-outer { background: #F4F4F4; }
          .app-shell-inner { max-width: 100%; box-shadow: none; }
        }
        @keyframes appPageIn {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .app-page-enter {
          animation: appPageIn 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94) both;
        }
        .app-main {
          flex: 1;
          overflow-y: auto;
          overscroll-behavior-y: none;
          -webkit-overflow-scrolling: touch;
          position: relative;
        }
        .app-shell-inner * { -webkit-tap-highlight-color: transparent; }
        .app-shell-inner button,
        .app-shell-inner a { min-height: 48px; }
        .app-shell-inner button:active { transform: scale(0.97); transition: transform 0.1s ease; }
        /* Allow text selection where content warrants it */
        .app-shell-inner p,
        .app-shell-inner span,
        .app-shell-inner h1,
        .app-shell-inner h2,
        .app-shell-inner h3 { user-select: text; -webkit-user-select: text; }
        .app-card {
          background: #fff;
          border-radius: 16px;
          box-shadow: 0 2px 12px rgba(0,58,112,0.07);
        }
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
          <main className={`app-main ${hideNav ? '' : 'pb-[80px]'}`}>

            {/* Keep-alive tab slots */}
            <KeepAlive
              currentPath={location.pathname}
              tabContent={tabChildrenRef.current}
            />

            {/* Non-tab pages animate in normally */}
            {!currentIsTab && (
              <div key={location.pathname} className="app-page-enter">
                {children}
              </div>
            )}
          </main>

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