import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ShoppingCart, Search } from 'lucide-react';
import { useCartContext } from '@/components/cart/CartContext';

export default function AppHeader({ title, showBack = false, showSearch = false, right = null }) {
  const navigate = useNavigate();
  const { totalItems } = useCartContext();

  return (
    <header className="sticky top-0 z-40 bg-[#003A70] shadow-sm">
      <div className="flex items-center h-14 px-4 gap-3">

        {/* Left: back button OR BICA logo */}
        {showBack ? (
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-white/20 active:bg-white/30 transition-colors shrink-0"
          >
            <ChevronLeft size={20} color="white" strokeWidth={2.5} />
          </button>
        ) : (
          <button
            onClick={() => navigate('/app/home')}
            className="flex items-center shrink-0"
          >
            <span className="text-white font-extrabold text-xl tracking-tight leading-none">BICA</span>
            <span className="text-[#FFD100] font-extrabold text-2xl leading-none" style={{ lineHeight: 1 }}>.</span>
          </button>
        )}

        {/* Center: page title (only when showBack) */}
        <span className="flex-1 font-semibold text-white/90 text-sm truncate">
          {showBack ? title : ''}
        </span>

        {/* Right: custom slot, search, cart */}
        <div className="flex items-center gap-1 shrink-0">
          {right}
          {showSearch && (
            <button
              onClick={() => navigate('/app/categories')}
              className="w-9 h-9 flex items-center justify-center rounded-full active:bg-white/20 transition-colors"
            >
              <Search size={20} color="white" strokeWidth={2} />
            </button>
          )}
          {/* Cart icon — always visible */}
          <button
            onClick={() => navigate('/app/cart')}
            className="w-9 h-9 flex items-center justify-center rounded-full active:bg-white/20 transition-colors relative"
          >
            <ShoppingCart size={20} color="white" strokeWidth={2} />
            {totalItems > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#FFD100] text-[#003A70] text-[9px] font-extrabold flex items-center justify-center">
                {totalItems > 9 ? '9+' : totalItems}
              </span>
            )}
          </button>
        </div>

      </div>
    </header>
  );
}