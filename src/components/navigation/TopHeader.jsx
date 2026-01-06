import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ChevronLeft, Heart, Menu } from 'lucide-react';

export default function TopHeader({ 
  title, 
  showBack = false, 
  showLogo = false,
  showWishlist = true,
  onBack,
  rightAction
}) {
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
        
        <div className="flex items-center gap-2">
          {rightAction}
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