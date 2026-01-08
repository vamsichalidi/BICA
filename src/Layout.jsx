import React from 'react';
import BottomNav from '@/components/navigation/BottomNav';

const pagesWithoutBottomNav = ['Checkout', 'OrderConfirmation', 'Landing', 'AdminDashboard', 'AdminProducts', 'AdminOrders', 'AdminCustomers', 'AdminInventory', 'AdminReports', 'AdminSettings', 'AdminRoles'];

export default function Layout({ children, currentPageName }) {
  const showBottomNav = !pagesWithoutBottomNav.includes(currentPageName);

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
      `}</style>
      
      <div className="max-w-lg mx-auto bg-white min-h-screen shadow-xl relative">
        <main className={showBottomNav ? 'pb-20' : ''}>
          {children}
        </main>
        
        {showBottomNav && <BottomNav />}
      </div>
    </div>
  );
}