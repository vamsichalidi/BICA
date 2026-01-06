import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Heart, Check, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function ProductCard({ product, onAddToCart, showFitment = true }) {
  const hasDiscount = product.original_price && product.original_price > product.price;
  const discountPercent = hasDiscount 
    ? Math.round((1 - product.price / product.original_price) * 100) 
    : 0;

  return (
    <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 flex flex-col">
      <Link 
        to={createPageUrl('ProductDetails') + `?id=${product.id}`}
        className="relative aspect-square bg-[#F4F4F4] p-4 flex items-center justify-center"
      >
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="max-w-full max-h-full object-contain"
          />
        ) : (
          <div className="w-16 h-16 bg-gray-200 rounded-lg" />
        )}
        
        {hasDiscount && (
          <Badge className="absolute top-2 left-2 bg-[#FFD100] text-[#003A70] font-bold px-2 py-0.5 text-xs">
            -{discountPercent}%
          </Badge>
        )}
        
        <button className="absolute top-2 right-2 p-2 bg-white/80 rounded-full hover:bg-white transition-colors">
          <Heart className="w-4 h-4 text-[#6B6B6B]" />
        </button>
      </Link>
      
      <div className="p-3 flex flex-col flex-1">
        {product.brand && (
          <span className="text-xs text-[#6B6B6B] font-medium uppercase tracking-wide">
            {product.brand}
          </span>
        )}
        
        <Link 
          to={createPageUrl('ProductDetails') + `?id=${product.id}`}
          className="mt-1"
        >
          <h3 className="text-sm font-semibold text-[#1A1A1A] line-clamp-2 leading-snug hover:text-[#003A70] transition-colors">
            {product.name}
          </h3>
        </Link>
        
        {showFitment && (
          <div className="flex items-center gap-1 mt-2">
            <Check className="w-3.5 h-3.5 text-green-600" />
            <span className="text-xs text-green-600 font-medium">Fits your vehicle</span>
          </div>
        )}
        
        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-[#003A70]">
              ₹{product.price?.toFixed(0)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-[#6B6B6B] line-through">
                ₹{product.original_price?.toFixed(0)}
              </span>
            )}
          </div>
          
          <Button
            onClick={(e) => {
              e.preventDefault();
              onAddToCart?.(product);
            }}
            className="w-full mt-2 h-10 bg-[#FFD100] hover:bg-[#E6BC00] text-[#003A70] font-semibold rounded-lg text-sm"
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            Add to Cart
          </Button>
        </div>
      </div>
    </div>
  );
}