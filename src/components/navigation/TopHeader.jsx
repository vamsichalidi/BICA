import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ChevronLeft, Heart, Menu, Car, Bike, ArrowLeftRight, ShoppingCart } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export default function TopHeader({ 
  title, 
  showBack = false, 
  showLogo = false,
  showWishlist = true,
  showVehicleSwitch = true,
  showCart = true,
  onBack,
  rightAction
}) {
  const navigate = useNavigate();
  const vehicleType = localStorage.getItem('vehicleType') || 'car';

  const { data: cartItems = [] } = useQuery({
    queryKey: ['cartItems'],
    queryFn: () => base44.entities.CartItem.list()
  });

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleVehicleSwitch = () => {
    navigate(createPageUrl('VehicleTypeLanding'));
  };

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
          {showLogo ? (
            <Link to={createPageUrl('Home')} className="flex items-center">
              <span className="text-2xl font-black text-white tracking-tight">BICA</span>
              <span className="text-[#FFD100] text-2xl font-black">.</span>
            </Link>
          ) : (
            <h1 className="text-white font-semibold text-lg truncate">{title}</h1>
          )}
        </div>
        
        <div className="flex items-center gap-1">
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
          {showWishlist && (
            <Link to={createPageUrl('Wishlist')} className="text-white p-2">
              <Heart className="w-5 h-5" />
            </Link>
          )}
          {showCart && (
            <Link 
              to={createPageUrl('Cart')} 
              className="relative p-2 bg-[#FFD100] hover:bg-[#FFD100]/90 rounded-lg transition-colors ml-1"
            >
              <ShoppingCart className="w-5 h-5 text-[#003A70]" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}