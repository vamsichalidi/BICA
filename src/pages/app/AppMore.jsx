import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { FileText, Shield, HelpCircle, LogOut, ChevronRight, Package, Heart, MapPin, CalendarCheck, Car } from 'lucide-react';
import AppHeader from '@/components/app/AppHeader';

export default function AppMore() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isAuth, setIsAuth] = useState(false);

  useEffect(() => {
    base44.auth.isAuthenticated().then(auth => {
      setIsAuth(auth);
      if (auth) base44.auth.me().then(setUser);
    });
  }, []);

  const handleWishlistClick = () => {
    if (isAuth) {
      navigate('/app/wishlist');
    } else {
      base44.auth.redirectToLogin('/app/wishlist');
    }
  };

  const handleAddressesClick = () => {
    if (isAuth) {
      navigate('/app/addresses');
    } else {
      base44.auth.redirectToLogin('/app/addresses');
    }
  };

  const topMenuItems = [
    { icon: CalendarCheck, label: 'My Bookings',  action: () => navigate('/app/my-bookings') },
    { icon: Car,           label: 'My Garage',    action: () => navigate('/app/my-garage') },
    { icon: Package,       label: 'My Orders',    action: () => navigate('/app/orders') },
    { icon: Heart,         label: 'Wishlist',     action: handleWishlistClick },
    { icon: MapPin,        label: 'Addresses',    action: handleAddressesClick },
  ];

  const supportMenuItems = [
    { icon: HelpCircle, label: 'Help & Support', action: () => navigate('/app/help') },
    { icon: FileText, label: 'Terms & Conditions', action: () => navigate('/app/terms') },
    { icon: Shield, label: 'Privacy Policy', action: () => navigate('/app/privacy') },
  ];

  return (
    <div className="w-full h-screen bg-[#F4F4F4] flex flex-col">
      <AppHeader title="More" />

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-6">

        {/* Profile card - clickable when authenticated */}
        <button
          onClick={() => isAuth && navigate('/app/account')}
          disabled={!isAuth}
          className="w-full bg-[#003A70] rounded-2xl p-4 text-left active:opacity-80 transition-opacity disabled:opacity-100 disabled:cursor-default"
        >
          {isAuth && user ? (
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#FFD100] flex items-center justify-center shrink-0">
                <span className="text-[#003A70] font-extrabold text-base">
                  {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-extrabold text-white text-sm truncate">{user.full_name}</p>
                <p className="text-white/60 text-xs truncate">{user.email}</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div>
                <p className="font-extrabold text-white text-sm">Welcome to BICA</p>
                <p className="text-white/60 text-xs mt-0.5">Sign in to manage your account</p>
              </div>
              <span onClick={(e) => { e.stopPropagation(); base44.auth.redirectToLogin('/app/more'); }} className="bg-[#FFD100] text-[#003A70] font-extrabold text-xs px-3 py-1.5 rounded-lg shrink-0">
                Sign In
              </span>
            </div>
          )}
        </button>

        {/* Top menu section */}
        <div className="bg-white rounded-2xl overflow-hidden divide-y divide-gray-50">
          {topMenuItems.map(({ icon: Icon, label, action }) => (
            <button
              key={label}
              onClick={action}
              className="w-full flex items-center justify-between px-4 py-3.5 active:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#F4F4F4] flex items-center justify-center shrink-0">
                  <Icon size={16} color="#003A70" />
                </div>
                <span className="text-sm font-semibold text-[#1A1A1A]">{label}</span>
              </div>
              <ChevronRight size={15} color="#D1D5DB" className="shrink-0 ml-2" />
            </button>
          ))}
        </div>

        {/* Support & Legal Section */}
        <div>
          <p className="text-xs font-semibold text-[#6B6B6B] uppercase tracking-wider px-2 py-2 mb-2">Support & Legal</p>
          <div className="bg-white rounded-2xl overflow-hidden divide-y divide-gray-50">
            {supportMenuItems.map(({ icon: Icon, label, action }) => (
              <button
                key={label}
                onClick={action}
                className="w-full flex items-center justify-between px-4 py-3.5 active:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#F4F4F4] flex items-center justify-center shrink-0">
                    <Icon size={16} color="#003A70" />
                  </div>
                  <span className="text-sm font-semibold text-[#1A1A1A]">{label}</span>
                </div>
                <ChevronRight size={15} color="#D1D5DB" className="shrink-0 ml-2" />
              </button>
            ))}
          </div>
        </div>

        {/* Sign out button */}
        {isAuth && (
          <button
            onClick={() => base44.auth.logout('/app/home')}
            className="w-full bg-white rounded-2xl px-4 py-3.5 flex items-center justify-center gap-2 text-red-500 font-semibold hover:bg-red-50 transition-colors active:bg-red-50"
          >
            <LogOut size={16} color="#DC2626" />
            Sign Out
          </button>
        )}

        <p className="text-center text-xs text-gray-400 py-2">BICA · v1.0.0</p>
      </div>
    </div>
  );
}