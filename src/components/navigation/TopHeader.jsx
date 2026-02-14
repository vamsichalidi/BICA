import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ChevronLeft, Menu, Car, Bike, ArrowLeftRight, ShoppingCart, LayoutGrid, Package, Heart, MapPin, HelpCircle, FileText, Shield, ChevronRight, LogOut, User } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';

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
    base44.auth.redirectToLogin(createPageUrl('Account'));
    setMenuOpen(false);
  };

  const menuItems = [
    { icon: Package, label: 'My Orders', path: 'Orders' },
    { icon: Car, label: 'Saved Vehicles', path: 'SavedVehicles' },
    { icon: Heart, label: 'Wishlist', path: 'Wishlist' },
    { icon: MapPin, label: 'Addresses', path: 'Addresses' },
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
            <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
              <DropdownMenuTrigger asChild>
                <button className="text-white hover:bg-white/10 rounded-lg p-2 transition-colors">
                  <LayoutGrid className="w-6 h-6" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-64 mt-2">
                {/* User Info */}
                <div className="px-3 py-2 border-b">
                  {isAuthenticated ? (
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-[#003A70] flex items-center justify-center">
                        <User className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">{user?.full_name || 'Welcome!'}</p>
                        <p className="text-xs text-[#6B6B6B] truncate">{user?.email}</p>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <p className="font-semibold text-sm">Welcome to BICA</p>
                      <p className="text-xs text-[#6B6B6B]">Sign in to continue</p>
                    </div>
                  )}
                </div>

                {/* Menu Items */}
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <DropdownMenuItem
                      key={item.path}
                      onClick={() => {
                        navigate(createPageUrl(item.path));
                        setMenuOpen(false);
                      }}
                      className="cursor-pointer px-3 py-2"
                    >
                      <Icon className="w-4 h-4 mr-3 text-[#003A70]" />
                      <span>{item.label}</span>
                    </DropdownMenuItem>
                  );
                })}

                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-xs text-[#6B6B6B] font-semibold">
                  Support & Legal
                </DropdownMenuLabel>

                {/* Support Items */}
                {supportItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <DropdownMenuItem
                      key={item.path}
                      onClick={() => {
                        navigate(createPageUrl(item.path));
                        setMenuOpen(false);
                      }}
                      className="cursor-pointer px-3 py-2"
                    >
                      <Icon className="w-4 h-4 mr-3 text-[#6B6B6B]" />
                      <span>{item.label}</span>
                    </DropdownMenuItem>
                  );
                })}

                <DropdownMenuSeparator />

                {/* Auth Actions */}
                {isAuthenticated ? (
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="cursor-pointer px-3 py-2 text-red-500 focus:text-red-500"
                  >
                    <LogOut className="w-4 h-4 mr-3" />
                    <span>Sign Out</span>
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    onClick={handleLogin}
                    className="cursor-pointer px-3 py-2 text-[#003A70] font-semibold"
                  >
                    <User className="w-4 h-4 mr-3" />
                    <span>Sign In</span>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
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