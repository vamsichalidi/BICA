import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ChevronLeft, Heart, Menu, Car, Bike, ArrowLeftRight, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function TopHeader({ 
  title, 
  showBack = false, 
  showLogo = false,
  showWishlist = true,
  showVehicleSwitch = true,
  showViewBasket = false,
  onBack,
  rightAction
}) {
  const navigate = useNavigate();
  const vehicleType = localStorage.getItem('vehicleType') || 'car';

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
          {showViewBasket && (
            <Link to={createPageUrl('Cart')} className="hidden lg:block ml-2">
              <Button className="h-10 px-5 bg-[#FFD100] hover:bg-[#FFD100]/90 text-[#003A70] font-bold rounded-lg">
                <ShoppingCart className="w-4 h-4 mr-2" />
                View Basket
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}