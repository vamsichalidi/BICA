import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, ShoppingCart, Search } from 'lucide-react';
import { useCartContext } from '@/components/cart/CartContext';

// Tab roots — these are the main nav destinations (no back button)
const TAB_ROOTS = ['/', '/app', '/app/home', '/app/services', '/app/my-garage', '/app/location', '/app/more'];

export default function AppHeader({ title, showBack, showSearch = false, right = null }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { totalItems } = useCartContext();

  // Auto-detect back button: show it on any route deeper than a tab root
  // unless caller explicitly sets showBack=false
  const isHome = location.pathname === '/' || location.pathname === '/app/home';
const autoBack = !isHome;
  const displayBack = showBack !== undefined ? showBack : autoBack;

  return (
    <header className="sticky top-0 z-40 bg-[#003A70]" style={{ boxShadow: '0 2px 12px rgba(0,58,112,0.18)' }}>
      <div className="flex items-center h-14 px-4 gap-3" style={{ marginTop: 0 }}>

        {/* Left: back button OR BICA logo */}
        {displayBack ? (
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-white/20 active:bg-white/30 transition-colors shrink-0"
            style={{ minHeight: 'unset' }}
          >
            <ChevronLeft size={20} color="white" strokeWidth={2.5} />
          </button>
        ) : (
          <button
            onClick={() => navigate('/app/home')}
            className="flex items-center shrink-0"
            style={{ minHeight: 'unset' }}
          >
            <span className="text-white font-extrabold text-xl tracking-tight leading-none">BICA</span>
            <span className="text-[#FFD100] font-extrabold text-2xl leading-none" style={{ lineHeight: 1 }}>.</span>
          </button>
        )}

        {/* Center: page title */}
        <span className="flex-1 font-semibold text-white/90 text-sm truncate">
          {displayBack ? (title || '') : ''}
        </span>

        {/* Right actions */}
        <div className="flex items-center gap-1 shrink-0">
          {right}
          {showSearch && (
            <button
              onClick={() => navigate('/app/categories')}
              className="w-9 h-9 flex items-center justify-center rounded-full active:bg-white/20 transition-colors"
              style={{ minHeight: 'unset' }}
            >
              <Search size={20} color="white" strokeWidth={2} />
            </button>
          )}
          <button
            onClick={() => navigate('/app/cart')}
            className="w-9 h-9 flex items-center justify-center rounded-full active:bg-white/20 transition-colors relative"
            style={{ minHeight: 'unset' }}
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