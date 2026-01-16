import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ChevronLeft, Heart, Menu, Car, Bike } from 'lucide-react';

export default function TopHeader({ 
  title, 
  showBack = false, 
  showLogo = false,
  showWishlist = true,
  showVehicleToggle = true,
  onBack,
  rightAction
}) {
  const [vehicleType, setVehicleType] = useState(localStorage.getItem('vehicleType') || 'car');

  const handleVehicleToggle = () => {
    const newType = vehicleType === 'car' ? 'bike' : 'car';
    setVehicleType(newType);
    localStorage.setItem('vehicleType', newType);
    window.location.reload();
  };

  return (
    <header className="sticky top-0 left-0 right-0 bg-[#003A70] z-40">
      <div className="max-w-lg mx-auto flex items-center justify-between h-14 px-4">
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
          {showVehicleToggle && (
            <button
              onClick={handleVehicleToggle}
              className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 rounded-lg px-2.5 py-1.5 transition-colors"
              title={`Switch to ${vehicleType === 'car' ? 'Bike' : 'Car'}`}
            >
              {vehicleType === 'car' ? (
                <>
                  <Car className="w-4 h-4 text-white" />
                  <span className="text-white text-xs font-medium">Car</span>
                </>
              ) : (
                <>
                  <Bike className="w-4 h-4 text-white" />
                  <span className="text-white text-xs font-medium">Bike</span>
                </>
              )}
            </button>
          )}
          {showWishlist && (
            <Link to={createPageUrl('Wishlist')} className="text-white p-2">
              <Heart className="w-5 h-5" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}