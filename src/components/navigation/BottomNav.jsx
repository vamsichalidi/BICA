import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Home, Grid3X3, Car, ShoppingCart, User } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export default function BottomNav() {
  const location = useLocation();
  
  const { data: cartItems = [] } = useQuery({
    queryKey: ['cartItems'],
    queryFn: () => base44.entities.CartItem.list(),
  });

  const cartCount = cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0);

  const navItems = [
    { icon: Home, label: 'Home', path: 'Home' },
    { icon: Grid3X3, label: 'Categories', path: 'Categories' },
    { icon: Car, label: 'Vehicle', path: 'VehicleSelection' },
    { icon: ShoppingCart, label: 'Cart', path: 'Cart', badge: cartCount },
    { icon: User, label: 'Account', path: 'Account' },
  ];

  const isActive = (path) => {
    const currentPath = location.pathname.split('/').pop();
    return currentPath === path || (path === 'Home' && currentPath === '');
  };

  return (
    <nav className="mobile-bottom-nav fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 safe-area-bottom">
      <div className="max-w-lg lg:max-w-7xl mx-auto flex items-center justify-around h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              to={createPageUrl(item.path)}
              className={`flex flex-col items-center justify-center flex-1 h-full relative transition-colors ${
                active ? 'text-[#003A70]' : 'text-[#6B6B6B]'
              }`}
            >
              <div className="relative">
                <Icon className={`w-6 h-6 ${active ? 'stroke-[2.5px]' : 'stroke-[1.5px]'}`} />
                {item.badge > 0 && (
                  <span className="absolute -top-2 -right-2 bg-[#FFD100] text-[#003A70] text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
              <span className={`text-[10px] mt-1 font-medium ${active ? 'font-semibold' : ''}`}>
                {item.label}
              </span>
              {active && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-[#003A70] rounded-b-full" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}