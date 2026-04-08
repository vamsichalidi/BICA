import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { User, FileText, Shield, HelpCircle, LogOut, ChevronRight, Package } from 'lucide-react';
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
    { icon: Package,    label: 'My Orders',        action: () => navigate('/Orders') },
    { icon: HelpCircle, label: 'Help & Support',    action: () => navigate('/Support') },
    { icon: FileText,   label: 'Terms & Conditions',action: () => navigate('/Terms') },
    { icon: Shield,     label: 'Privacy Policy',    action: () => navigate('/Privacy') },
  ];

  return (
    <div className="min-h-screen bg-[#F5F6FA]">
      <AppHeader title="More" />

      <div className="px-4 py-5 space-y-4">
        {/* Profile card */}
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          {isAuth && user ? (
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[#0B3D91] flex items-center justify-center">
                <User size={24} color="white" />
              </div>
              <div>
                <p className="font-extrabold text-[#1A1A1A] text-base">{user.full_name}</p>
                <p className="text-sm text-gray-500">{user.email}</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-[#1A1A1A]">Welcome to BICA</p>
                <p className="text-sm text-gray-500">Sign in to manage your account</p>
              </div>
              <button
                onClick={() => base44.auth.redirectToLogin('/app/more')}
                className="bg-[#0B3D91] text-white font-bold text-sm px-4 py-2 rounded-xl active:scale-95 transition-transform"
              >
                Sign In
              </button>
            </div>
          )}
        </div>

        {/* Menu */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm divide-y divide-gray-100">
          {menuItems.map(({ icon: Icon, label, action }) => (
            <button
              key={label}
              onClick={action}
              className="w-full flex items-center justify-between px-4 py-4 active:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Icon size={18} color="#6B7280" />
                <span className="text-sm font-medium text-[#1A1A1A]">{label}</span>
              </div>
              <ChevronRight size={16} color="#D1D5DB" />
            </button>
          ))}
        </div>

        {/* Account actions */}
        {isAuth && (
          <div className="space-y-2">
            <button
              onClick={() => navigate('/Account')}
              className="w-full bg-white rounded-2xl px-4 py-4 flex items-center justify-between shadow-sm active:bg-gray-50"
            >
              <div className="flex items-center gap-3">
                <User size={18} color="#6B7280" />
                <span className="text-sm font-medium text-[#1A1A1A]">Account Settings</span>
              </div>
              <ChevronRight size={16} color="#D1D5DB" />
            </button>
            <button
              onClick={() => base44.auth.logout('/app/home')}
              className="w-full bg-white rounded-2xl px-4 py-4 flex items-center justify-center gap-2 text-red-500 font-medium shadow-sm active:bg-red-50"
            >
              <LogOut size={16} />
              Sign Out
            </button>
          </div>
        )}

        <p className="text-center text-xs text-gray-400 py-2">BICA App · Version 1.0.0</p>
      </div>
    </div>
  );
}