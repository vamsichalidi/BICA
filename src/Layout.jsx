import React from 'react';
import { useEffect } from "react";
import { VehicleProvider } from './components/vehicle/VehicleContext';
import { CartProvider } from './components/cart/CartContext';
import ErrorBoundary from './components/ErrorBoundary';
import DevErrorBanner from './components/DevErrorBanner';
import FloatingContactWidget from './components/FloatingContactWidget';
import BicaFooter from './components/layout/BicaFooter';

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
  'AdminQADashboard',
  'AdminProductReadiness',
  'VehicleTypeLanding',
];

export default function Layout({ children, currentPageName }) {
  useEffect(() => {
  const script1 = document.createElement("script");
  script1.async = true;
  script1.src = "https://www.googletagmanager.com/gtag/js?id=G-2FKVPD7634";
  document.head.appendChild(script1);

  const script2 = document.createElement("script");
  script2.innerHTML = `
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-2FKVPD7634');
  `;
  document.head.appendChild(script2);
}, []);
  const showWidget = !HIDDEN_PAGES.includes(currentPageName);

  return (
    <ErrorBoundary>
      <DevErrorBanner />
      <CartProvider>
      <VehicleProvider>
        <div className="min-h-screen bg-[#F4F4F4]">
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

            html, body, #root {
              margin: 0;
              padding: 0;
              overflow-x: hidden;
              width: 100%;
            }
            
            /* Desktop: Hide bottom nav on large screens */
            @media (min-width: 1024px) {
              .mobile-bottom-nav {
                display: none;
              }
            }
          `}</style>
          
          <div className="w-full bg-white min-h-screen relative overflow-x-hidden flex flex-col">
            <main className="flex-1">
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