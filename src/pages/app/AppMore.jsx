import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { User, FileText, Shield, HelpCircle, LogOut, ChevronRight, Package, Settings } from 'lucide-react';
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

  const menuItems = [
    { icon: Package,    label: 'My Orders',         action: () => navigate('/app/orders') },
    { icon: HelpCircle, label: 'Help & Support',     action: () => navigate('/app/help') },
    { icon: FileText,   label: 'Terms & Conditions', action: () => navigate('/app/terms') },
    { icon: Shield,     label: 'Privacy Policy',     action: () => navigate('/app/privacy') },
  ];

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <AppHeader title="More" showSearch />

      <div className="px-4 py-5 space-y-4">

        {/* Profile card */}
        <div className="bg-[#003A70] rounded-2xl p-5">
          {isAuth && user ? (
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[#FFD100] flex items-center justify-center shrink-0">
                <span className="text-[#003A70] font-extrabold text-lg">
                  {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-extrabold text-white text-base truncate">{user.full_name}</p>
                <p className="text-white/60 text-sm truncate">{user.email}</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div>
                <p className="font-extrabold text-white text-base">Welcome to BICA</p>
                <p className="text-white/60 text-sm mt-0.5">Sign in to manage your account</p>
              </div>
              <button
                onClick={() => base44.auth.redirectToLogin('/app/more')}
                className="bg-[#FFD100] text-[#003A70] font-extrabold text-sm px-4 py-2.5 rounded-xl active:scale-95 transition-transform"
              >
                Sign In
              </button>
            </div>
          )}
        </div>

        {/* Menu items */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm divide-y divide-gray-50">
          {menuItems.map(({ icon: Icon, label, action }) => (
            <button
              key={label}
              onClick={action}
              className="w-full flex items-center justify-between px-4 py-4 active:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#F4F4F4] flex items-center justify-center">
                  <Icon size={16} color="#003A70" />
                </div>
                <span className="text-sm font-semibold text-[#1A1A1A]">{label}</span>
              </div>
              <ChevronRight size={15} color="#D1D5DB" />
            </button>
          ))}
        </div>

        {/* Account actions */}
        {isAuth && (
          <div className="bg-white rounded-2xl overflow-hidden shadow-sm divide-y divide-gray-50">
            <button
              onClick={() => navigate('/app/account')}
              className="w-full flex items-center justify-between px-4 py-4 active:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#F4F4F4] flex items-center justify-center">
                  <Settings size={16} color="#003A70" />
                </div>
                <span className="text-sm font-semibold text-[#1A1A1A]">Account Settings</span>
              </div>
              <ChevronRight size={15} color="#D1D5DB" />
            </button>
            <button
              onClick={() => base44.auth.logout('/app/home')}
              className="w-full flex items-center gap-3 px-4 py-4 active:bg-red-50 transition-colors"
            >
              <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center">
                <LogOut size={16} color="#DC2626" />
              </div>
              <span className="text-sm font-semibold text-red-500">Sign Out</span>
            </button>
          </div>
        )}

        <p className="text-center text-xs text-gray-400 py-2">BICA · v1.0.0</p>
      </div>
    </div>
  );
}