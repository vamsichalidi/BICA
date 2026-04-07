import React, { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { VehicleProvider } from './components/vehicle/VehicleContext';
import { CartProvider } from './components/cart/CartContext';
import ErrorBoundary from './components/ErrorBoundary';
import DevErrorBanner from './components/DevErrorBanner';
import FloatingContactWidget from './components/FloatingContactWidget';
import BicaFooter from './components/layout/BicaFooter';
import TopProgressBar from './components/ui/TopProgressBar';

// Primary bottom-nav tab routes that should stay mounted (keep-alive)
const TAB_ROUTES = ['/', '/Home', '/Categories', '/VehicleSelection', '/Cart', '/Account'];

// Pages where the widget should be hidden
const HIDDEN_PAGES = [
  'AdminDashboard', 'AdminProducts', 'AdminOrders', 'AdminBookings',
  'AdminSettings', 'AdminUsers', 'AdminGarages', 'AdminPricingRules',
  'AdminServiceCombos', 'AdminServiceSettings', 'AdminAddOns',
  'AdminCategories', 'AdminSubCategories', 'AdminBulkUpload',
  'AdminDataFix', 'AdminDataMigration', 'UnifiedOrderConfirmation',
  'OrderConfirmation', 'AdminProductForm', 'AdminProductFormWizard',
  'AdminSubCategory1', 'AdminCategorySetup', 'AdminFixServiceParts',
  'AdminServiceOrders',
  'AdminOilConfig',
  'AdminQADashboard',
  'AdminProductReadiness',
  'AdminBookingSchedule',
];

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    // Scroll every possible container immediately and after paint
    const resetScroll = () => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      ['root', 'app-scroll', 'main-scroll'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.scrollTop = 0;
      });
      // Also scroll any element with overflow scroll/auto
      document.querySelectorAll('[data-scroll-container]').forEach(el => {
        el.scrollTop = 0;
      });
    };
    resetScroll();
    // Re-run after React paints the new page
    const raf = requestAnimationFrame(resetScroll);
    return () => cancelAnimationFrame(raf);
  }, [pathname]);
  return null;
}

// KeepAliveTabs mounts all primary tab pages once and hides inactive ones.
// This preserves scroll position and component state across tab switches.
function KeepAliveTabs({ currentPath, children }) {
  const mountedTabs = useRef(new Set());
  const isTabRoute = TAB_ROUTES.includes(currentPath);

  if (isTabRoute) {
    mountedTabs.current.add(currentPath);
  }

  return (
    <>
      {/* Keep-alive tab slots — mounted but hidden when inactive */}
      {Array.from(mountedTabs.current).map((tabPath) => (
        <div
          key={tabPath}
          style={{ display: tabPath === currentPath ? 'contents' : 'none' }}
          aria-hidden={tabPath !== currentPath}
        >
          {tabPath === currentPath && isTabRoute ? children : null}
        </div>
      ))}

      {/* Non-tab pages render normally */}
      {!isTabRoute && children}
    </>
  );
}

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const showWidget = !HIDDEN_PAGES.includes(currentPageName);

  return (
    <ErrorBoundary>
      <DevErrorBanner />
      <CartProvider>
      <VehicleProvider>
        <ScrollToTop />
        <div className="min-h-screen bg-[#F4F4F4] overflow-x-hidden w-full">
          <style>{`
            :root {
              --bica-blue: #003A70;
              --bica-yellow: #FFD100;
              --bica-white: #FFFFFF;
              --bica-light-gray: #F4F4F4;
              --bica-dark-text: #1A1A1A;
              --bica-light-text: #6B6B6B;
            }
            
            *, *::before, *::after {
              -webkit-tap-highlight-color: transparent;
            }
            
            button, a, [role="button"], [tabindex] {
              -webkit-tap-highlight-color: transparent;
              touch-action: manipulation;
            }
            
            .safe-area-bottom {
              padding-bottom: env(safe-area-inset-bottom);
            }
            
            .scrollbar-hide::-webkit-scrollbar {
              display: none;
            }
            
            .scrollbar-hide {
              -ms-overflow-style: none;
              scrollbar-width: none;
            }
            
            input, textarea, select {
              font-size: 16px !important;
            }

            html, body {
              margin: 0;
              padding: 0;
              overflow-x: hidden;
              width: 100%;
              height: 100%;
              -webkit-overflow-scrolling: touch;
              overscroll-behavior-y: none;
            }

            #root {
              margin: 0;
              padding: 0;
              overflow-x: hidden;
              width: 100%;
              min-height: 100%;
            }

            body[data-scroll-locked] {
              overflow: hidden !important;
            }

            html {
              scroll-behavior: smooth;
            }

            @media (min-width: 1024px) {
              .mobile-bottom-nav {
                display: none;
              }
            }

            @keyframes pageSlideIn {
              from { opacity: 0; transform: translateX(18px); }
              to   { opacity: 1; transform: translateX(0); }
            }
            .page-enter {
              animation: pageSlideIn 0.22s cubic-bezier(0.25, 0.46, 0.45, 0.94) both;
            }
          `}</style>
          
          <TopProgressBar />
        <div id="app-scroll" className="w-full bg-white min-h-screen relative overflow-x-hidden flex flex-col max-w-full">
            <main
              key={TAB_ROUTES.includes(location.pathname) ? 'tabs' : location.pathname}
              className={`flex-1${TAB_ROUTES.includes(location.pathname) ? '' : ' page-enter'}${!HIDDEN_PAGES.includes(currentPageName) ? ' pb-20 lg:pb-0' : ''}`}
            >
              <KeepAliveTabs currentPath={location.pathname}>
                {children}
              </KeepAliveTabs>
            </main>
            {!HIDDEN_PAGES.includes(currentPageName) && <BicaFooter />}
          </div>
          {showWidget && <FloatingContactWidget />}
        </div>
      </VehicleProvider>
      </CartProvider>
    </ErrorBoundary>
  );
}