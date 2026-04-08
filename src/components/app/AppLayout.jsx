import React from 'react';
import { useLocation } from 'react-router-dom';
import AppBottomNav from './AppBottomNav';

export default function AppLayout({ children }) {
  const location = useLocation();
  // Hide bottom nav on booking flow sub-pages
  const hideNav = ['/app/booking'].some(p => location.pathname === p);

  return (
    <div className="flex flex-col min-h-screen bg-[#F5F6FA] max-w-md mx-auto relative">
      <main className={`flex-1 overflow-y-auto ${hideNav ? '' : 'pb-20'}`}>
        {children}
      </main>
      {!hideNav && <AppBottomNav />}
    </div>
  );
}