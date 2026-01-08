import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { 
  User, Package, Car, Heart, MapPin, CreditCard, 
  HelpCircle, FileText, Shield, ChevronRight, LogOut, Loader2, LayoutDashboard 
} from 'lucide-react';
import TopHeader from '@/components/navigation/TopHeader';
import { Button } from '@/components/ui/button';

export default function Account() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const authenticated = await base44.auth.isAuthenticated();
      setIsAuthenticated(authenticated);
      if (authenticated) {
        const userData = await base44.auth.me();
        setUser(userData);
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const handleLogout = () => {
    base44.auth.logout(createPageUrl('Home'));
  };

  const handleLogin = () => {
    base44.auth.redirectToLogin(createPageUrl('Account'));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="My Account" showBack={false} />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
        </div>
      </div>
    );
  }

  const menuItems = [
    { icon: Package, label: 'My Orders', path: 'Orders', description: 'Track and view orders' },
    { icon: Car, label: 'Saved Vehicles', path: 'SavedVehicles', description: 'Manage your vehicles' },
    { icon: Heart, label: 'Wishlist', path: 'Wishlist', description: 'Your saved items' },
    { icon: MapPin, label: 'Addresses', path: 'Addresses', description: 'Delivery addresses' },
  ];

  const supportItems = [
    { icon: HelpCircle, label: 'Help & Support', path: 'Support' },
    { icon: FileText, label: 'Terms & Conditions', path: 'Terms' },
    { icon: Shield, label: 'Privacy Policy', path: 'Privacy' },
  ];

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title="My Account" showBack={false} />

      <div className="px-4 py-5 space-y-4">
        {/* User Profile Card */}
        <div className="bg-white rounded-xl p-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#003A70] flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
              {isAuthenticated ? (
                <>
                  <h2 className="text-lg font-bold text-[#1A1A1A]">
                    {user?.full_name || 'Welcome!'}
                  </h2>
                  <p className="text-sm text-[#6B6B6B]">{user?.email}</p>
                </>
              ) : (
                <>
                  <h2 className="text-lg font-bold text-[#1A1A1A]">Welcome to BICA</h2>
                  <p className="text-sm text-[#6B6B6B]">Sign in to access your account</p>
                </>
              )}
            </div>
          </div>
          
          {!isAuthenticated && (
            <div className="mt-4 flex gap-3">
              <Button 
                onClick={handleLogin}
                className="flex-1 h-11 bg-[#003A70] hover:bg-[#002855] text-white font-semibold"
              >
                Sign In
              </Button>
              <Button 
                onClick={handleLogin}
                variant="outline"
                className="flex-1 h-11 border-[#003A70] text-[#003A70] font-semibold"
              >
                Register
              </Button>
            </div>
          )}
        </div>

        {/* Account Menu */}
        <div className="bg-white rounded-xl overflow-hidden">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={createPageUrl(item.path)}
                className={`flex items-center justify-between p-4 hover:bg-[#F4F4F4] transition-colors ${
                  index !== menuItems.length - 1 ? 'border-b border-gray-100' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#F4F4F4] flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#003A70]" />
                  </div>
                  <div>
                    <p className="font-medium text-[#1A1A1A]">{item.label}</p>
                    <p className="text-xs text-[#6B6B6B]">{item.description}</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[#6B6B6B]" />
              </Link>
            );
          })}
        </div>

        {/* Support Menu */}
        <div className="bg-white rounded-xl overflow-hidden">
          <p className="px-4 py-3 text-xs font-semibold text-[#6B6B6B] uppercase tracking-wide border-b border-gray-100">
            Support & Legal
          </p>
          {supportItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={createPageUrl(item.path)}
                className={`flex items-center justify-between p-4 hover:bg-[#F4F4F4] transition-colors ${
                  index !== supportItems.length - 1 ? 'border-b border-gray-100' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-5 h-5 text-[#6B6B6B]" />
                  <span className="text-[#1A1A1A]">{item.label}</span>
                </div>
                <ChevronRight className="w-5 h-5 text-[#6B6B6B]" />
              </Link>
            );
          })}
        </div>

        {/* Admin Dashboard Link */}
        {isAuthenticated && user?.role === 'admin' && (
          <Link
            to={createPageUrl('AdminDashboard')}
            className="flex items-center justify-center gap-2 p-4 bg-[#003A70] rounded-xl text-white font-medium hover:bg-[#002855] transition-colors"
          >
            <LayoutDashboard className="w-5 h-5" />
            Admin Dashboard
          </Link>
        )}

        {/* Logout Button */}
        {isAuthenticated && (
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 p-4 bg-white rounded-xl text-red-500 font-medium hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        )}

        {/* About */}
        <div className="text-center py-4">
          <Link to={createPageUrl('About')} className="text-sm text-[#003A70] font-medium">
            About BICA
          </Link>
          <p className="text-xs text-[#6B6B6B] mt-2">Version 1.0.0</p>
        </div>
      </div>
    </div>
  );
}