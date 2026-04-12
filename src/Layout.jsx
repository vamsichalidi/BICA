import React from 'react';
import { useEffect } from "react";
import { useLocation, useNavigationType } from 'react-router-dom';
import { VehicleProvider } from './components/vehicle/VehicleContext';
import { CartProvider } from './components/cart/CartContext';
import ErrorBoundary from './components/ErrorBoundary';
import DevErrorBanner from './components/DevErrorBanner';
import FloatingContactWidget from './components/FloatingContactWidget';
import BicaFooter from './components/layout/BicaFooter';
import TopProgressBar from './components/ui/TopProgressBar';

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

export default function Layout({ children, currentPageName }) {
  const location = useLocation();

  // Admin pages use their own AdminLayout — render bare, no customer chrome
  if (currentPageName?.startsWith('Admin') || currentPageName === 'LaunchReadinessReport') {
    return <>{children}</>;
  }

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
            
            * {
              -webkit-tap-highlight-color: transparent;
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
              /* Smooth momentum scrolling on iOS */
              -webkit-overflow-scrolling: touch;
            }

            #root {
              margin: 0;
              padding: 0;
              overflow-x: hidden;
              width: 100%;
              min-height: 100%;
            }

            /* Prevent body scroll lock after modal/drawer close */
            body[data-scroll-locked] {
              overflow: hidden !important;
            }

            /* Smooth scroll globally */
            html {
              scroll-behavior: smooth;
            }

            /* Desktop: Hide bottom nav on large screens */
            @media (min-width: 1024px) {
              .mobile-bottom-nav {
                display: none;
              }
            }

            /* Page fade-in animation */
            @keyframes pageFadeIn {
              from { opacity: 0; transform: translateY(6px); }
              to   { opacity: 1; transform: translateY(0); }
            }
            .page-enter {
              animation: pageFadeIn 0.25s ease-out both;
            }
          `}</style>
          
          <TopProgressBar />
        <div id="app-scroll" className="w-full bg-white min-h-screen relative overflow-x-hidden flex flex-col max-w-full">
            <main key={location.pathname} className={`flex-1 page-enter${!HIDDEN_PAGES.includes(currentPageName) ? ' pb-20 lg:pb-0' : ''}`}>
              {children}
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