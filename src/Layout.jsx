import React from 'react';
import BottomNav from '@/components/navigation/BottomNav';
import { VehicleProvider, useVehicle } from '@/components/VehicleContext';
import VehicleSelectionPrompt from '@/components/VehicleSelectionPrompt';

const pagesWithoutBottomNav = ['Checkout', 'OrderConfirmation'];
const pagesRequiringVehicle = ['Categories', 'SubCategories', 'ProductListing', 'ProductDetails'];

function LayoutContent({ children, currentPageName }) {
  const { selectedVehicleId } = useVehicle();
  const [promptDismissed, setPromptDismissed] = React.useState(false);
  const showBottomNav = !pagesWithoutBottomNav.includes(currentPageName);
  const shouldShowPrompt = pagesRequiringVehicle.includes(currentPageName) && !selectedVehicleId && !promptDismissed;
  
  React.useEffect(() => {
    setPromptDismissed(false);
  }, [currentPageName]);

  return (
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
        <main className={showBottomNav ? 'pb-20 lg:pb-0' : ''}>
          {children}
        </main>
        
        {showBottomNav && <BottomNav />}
        
        {shouldShowPrompt && <VehicleSelectionPrompt onClose={() => setPromptDismissed(true)} />}
      </div>
    </div>
  );
}

export default function Layout({ children, currentPageName }) {
  return (
    <VehicleProvider>
      <LayoutContent children={children} currentPageName={currentPageName} />
    </VehicleProvider>
  );
}