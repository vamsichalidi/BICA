import React from 'react';
import { VehicleProvider } from './components/vehicle/VehicleContext';
import { CartProvider } from './components/cart/CartContext';
import ErrorBoundary from './components/ErrorBoundary';
import DevErrorBanner from './components/DevErrorBanner';
import ContactFAB from './components/common/ContactFAB';

const HIDE_FAB_PAGES = ['AdminDashboard', 'AdminBookings', 'AdminProducts', 'AdminOrders',
  'AdminServiceOrders', 'AdminUsers', 'AdminCategories', 'AdminSubCategories', 'AdminGarages',
  'AdminAddOns', 'AdminServiceCombos', 'AdminPricingRules', 'AdminServiceSettings',
  'AdminProductForm', 'AdminProductFormWizard', 'AdminBulkUpload', 'AdminDataFix',
  'AdminDataMigration', 'AdminSettings', 'AdminCategorySetup', 'AdminSubCategory1',
  'AdminFixServiceParts', 'AdminSubCategory1', 'UnifiedOrderConfirmation', 'OrderConfirmation'];

export default function Layout({ children, currentPageName }) {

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
            
            /* Desktop: Hide bottom nav on large screens */
            @media (min-width: 1024px) {
              .mobile-bottom-nav {
                display: none;
              }
            }
          `}</style>
          
          <div className="max-w-lg lg:max-w-7xl mx-auto bg-white min-h-screen lg:shadow-xl relative">
            <main>
              {children}
            </main>
          </div>
        </div>
      </VehicleProvider>
      </CartProvider>
    </ErrorBoundary>
  );
}