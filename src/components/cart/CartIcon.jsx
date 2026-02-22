import React from 'react';
import { ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useCartContext } from './CartContext';

export default function CartIcon({ className = '' }) {
  const { totalItems } = useCartContext();
  return (
    <Link to={createPageUrl('UnifiedCart')} className={`relative inline-flex ${className}`}>
      <ShoppingCart className="w-6 h-6 text-[#003A70]" />
      {totalItems > 0 && (
        <span className="absolute -top-1.5 -right-1.5 bg-[#FFD100] text-[#003A70] text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center leading-none">
          {totalItems > 9 ? '9+' : totalItems}
        </span>
      )}
    </Link>
  );
}