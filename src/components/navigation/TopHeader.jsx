import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ChevronLeft, Menu, Car, Bike, ArrowLeftRight, ShoppingCart, Package, Heart, MapPin, HelpCircle, FileText, Shield, LogOut, User, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from '@/components/ui/sheet';

export default function TopHeader({ 
  title, 
  showBack = false, 
  showLogo = false,
  showVehicleSwitch = true,
  onBack,
  rightAction
}) {
  const navigate = useNavigate();
  const vehicleType = localStorage.getItem('vehicleType') || 'car';
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const authenticated = await base44.auth.isAuthenticated();
      setIsAuthenticated(authenticated);
      if (authenticated) {
        const userData = await base44.auth.me();
        setUser(userData);
      }
    };
    checkAuth();
  }, []);

  const { data: cartItems = [] } = useQuery({
    queryKey: ['cartItems'],
    queryFn: () => base44.entities.CartItem.list()
  });

  const handleVehicleSwitch = () => {
    navigate(createPageUrl('VehicleTypeLanding'));
  };

  const handleLogout = () => {
    base44.auth.logout(createPageUrl('Home'));
    setMenuOpen(false);
  };

  const handleLogin = () => {
    base44.auth.redirectToLogin(createPageUrl('Home'));
    setMenuOpen(false);
  };

  const handleRegister = () => {
    base44.auth.redirectToLogin(createPageUrl('Home'));
    setMenuOpen(false);
  };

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
    <header className="sticky top-0 left-0 right-0 bg-[#003A70] z-40">
      <div className="max-w-lg lg:max-w-7xl mx-auto flex items-center justify-between h-14 lg:h-16 px-4 lg:px-6">
        <div className="flex items-center gap-3">
          {showBack && (
            <button 
              onClick={onBack || (() => window.history.back())}
              className="text-white p-1 -ml-1"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}
          {showLogo && (
            <>
              <button 
                onClick={() => setMenuOpen(true)}
                className="text-white hover:bg-white/10 rounded-lg p-2 transition-colors"
              >
                <Menu className="w-6 h-6" />
              </button>
              <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
                <SheetContent side="left" className="w-80 p-0">
                  <SheetHeader className="bg-[#003A70] text-white p-4 border-b">
                    {isAuthenticated ? (
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                          <User className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1 min-w-0 text-left">
                          <p className="font-semibold truncate">{user?.full_name || 'Welcome!'}</p>
                          <p className="text-xs text-white/80 truncate">{user?.email}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="text-left">
                        <p className="font-semibold text-lg">Welcome to BICA</p>
                        <p className="text-sm text-white/80">Sign in to continue</p>
                      </div>
                    )}
                  </SheetHeader>

                  <div className="overflow-y-auto h-[calc(100vh-120px)]">
                    {/* Sign In & Register (Top) */}
                    {!isAuthenticated && (
                      <div className="py-2 px-6 border-b border-gray-100">
                        <div className="flex flex-col lg:flex-row gap-2">
                          <button
                            onClick={handleLogin}
                            className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#003A70] text-white font-semibold rounded-lg hover:bg-[#002855] transition-colors"
                          >
                            <User className="w-5 h-5" />
                            <span>Sign In</span>
                          </button>
                          <button
                            onClick={handleRegister}
                            className="flex-1 flex items-center justify-center gap-2 py-3 bg-white border-2 border-[#003A70] text-[#003A70] font-semibold rounded-lg hover:bg-[#003A70]/5 transition-colors"
                          >
                            <User className="w-5 h-5" />
                            <span>Register</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Menu Items */}
                    <div className="py-2">
                      {menuItems.map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.path}
                            onClick={() => {
                              navigate(createPageUrl(item.path));
                              setMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-4 px-6 py-4 hover:bg-[#F4F4F4] transition-colors"
                          >
                            <div className="w-10 h-10 rounded-full bg-[#F4F4F4] flex items-center justify-center shrink-0">
                              <Icon className="w-5 h-5 text-[#003A70]" />
                            </div>
                            <div className="flex-1 text-left">
                              <p className="font-medium text-[#1A1A1A]">{item.label}</p>
                              <p className="text-xs text-[#6B6B6B]">{item.description}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="h-2 bg-[#F4F4F4]" />

                    {/* Support Items */}
                    <div className="py-2">
                      <p className="px-6 py-3 text-xs font-semibold text-[#6B6B6B] uppercase tracking-wide">
                        Support & Legal
                      </p>
                      {supportItems.map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.path}
                            onClick={() => {
                              navigate(createPageUrl(item.path));
                              setMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-4 px-6 py-4 hover:bg-[#F4F4F4] transition-colors"
                          >
                            <Icon className="w-5 h-5 text-[#6B6B6B]" />
                            <span className="text-[#1A1A1A]">{item.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Sign Out (Bottom) */}
                    {isAuthenticated && (
                      <>
                        <div className="h-2 bg-[#F4F4F4]" />
                        <div className="py-2 px-6">
                          <button
                            onClick={handleLogout}
                            className="w-full flex items-center justify-center gap-2 py-3 bg-red-50 text-red-500 font-medium rounded-lg hover:bg-red-100 transition-colors"
                          >
                            <LogOut className="w-5 h-5" />
                            <span>Sign Out</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </SheetContent>
              </Sheet>
            </>
          )}
          {showLogo ? (
            <Link to={createPageUrl('Home')} className="flex items-center">
              <span className="text-2xl font-black text-white tracking-tight">BICA</span>
              <span className="text-[#FFD100] text-2xl font-black">.</span>
            </Link>
          ) : (
            <h1 className="text-white font-semibold text-lg truncate">{title}</h1>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {rightAction}
          {showVehicleSwitch && (
            <button
              onClick={handleVehicleSwitch}
              className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 rounded-lg px-2.5 py-1.5 transition-colors"
              title="Switch Vehicle Type"
            >
              {vehicleType === 'car' ? (
                <>
                  <Car className="w-4 h-4 text-white" />
                  <ArrowLeftRight className="w-3 h-3 text-white" />
                </>
              ) : (
                <>
                  <Bike className="w-4 h-4 text-white" />
                  <ArrowLeftRight className="w-3 h-3 text-white" />
                </>
              )}
            </button>
          )}
          <button
            onClick={() => navigate(createPageUrl('Cart'))}
            className="relative h-9 bg-[#FFD100] text-[#003A70] font-semibold rounded-lg px-3 flex items-center gap-2 hover:bg-[#FFD100]/90 transition-colors"
          >
            <ShoppingCart className="w-4 h-4" />
            <span className="hidden sm:inline text-sm">View Cart</span>
            {cartItems.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-[#003A70] text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}