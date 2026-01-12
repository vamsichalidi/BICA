import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Heart, Check, ShoppingCart, Star, Truck, MapPin, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const DELIVERY_LABELS = {
  home_delivery: { icon: Truck, label: 'Delivery' },
  click_collect: { icon: MapPin, label: 'Collect' },
  garage_service: { icon: Wrench, label: 'Garage' },
};

export default function ProductCard({ product, onAddToCart, onSave, showFitment = true }) {
  const hasDiscount = product.original_price && product.original_price > product.price;
  const discountPercent = hasDiscount 
    ? Math.round((1 - product.price / product.original_price) * 100) 
    : 0;

  const deliveryOptions = product.delivery_options || ['home_delivery', 'click_collect', 'garage_service'];
  const rating = product.rating || 4.5;
  const reviewCount = product.review_count || 0;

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
        
        <button 
          onClick={(e) => {
            e.preventDefault();
            onSave?.(product);
          }}
          className="absolute top-2 right-2 p-2 bg-white/80 rounded-full hover:bg-white transition-colors"
        >
          <Heart className="w-4 h-4 text-[#6B6B6B]" />
        </button>
      </Link>
      
      <div className="p-3 flex flex-col flex-1">
        {/* Brand & SKU */}
        <div className="flex items-center justify-between">
          {product.brand && (
            <span className="text-xs text-[#6B6B6B] font-medium uppercase tracking-wide">
              {product.brand}
            </span>
          )}
          {product.sku && (
            <span className="text-xs text-[#6B6B6B]">
              {product.sku}
            </span>
          )}
        </div>
        
        {/* Product Name */}
        <Link 
          to={createPageUrl('ProductDetails') + `?id=${product.id}`}
          className="mt-1"
        >
          <h3 className="text-sm font-semibold text-[#1A1A1A] line-clamp-2 leading-snug hover:text-[#003A70] transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-1 mt-1.5">
          <div className="flex items-center">
            {[1,2,3,4,5].map((star) => (
              <Star 
                key={star} 
                className={`w-3 h-3 ${star <= Math.floor(rating) ? 'text-[#FFD100] fill-[#FFD100]' : 'text-gray-300'}`} 
              />
            ))}
          </div>
          <span className="text-xs text-[#6B6B6B]">({reviewCount})</span>
        </div>
        
        {/* Fitment Badge */}
        {showFitment && (
          <div className="flex items-center gap-1 mt-2">
            <Check className="w-3.5 h-3.5 text-green-600" />
            <span className="text-xs text-green-600 font-medium">Fits your vehicle</span>
          </div>
        )}

        {/* Delivery Options */}
        <div className="flex items-center gap-2 mt-2 flex-wrap">
          {deliveryOptions.map(opt => {
            const config = DELIVERY_LABELS[opt];
            if (!config) return null;
            const Icon = config.icon;
            return (
              <span key={opt} className="flex items-center gap-0.5 text-xs text-[#6B6B6B]">
                <Icon className="w-3 h-3" />
                {config.label}
              </span>
            );
          })}
        </div>
        
        {/* Price */}
        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-[#003A70]">
              ₹{product.price?.toLocaleString()}
            </span>
            {hasDiscount && (
              <span className="text-sm text-[#6B6B6B] line-through">
                ₹{product.original_price?.toLocaleString()}
              </span>
            )}
          </div>
          
          {/* Action Buttons */}
          <div className="flex gap-2 mt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.preventDefault();
                onSave?.(product);
              }}
              className="flex-1 h-9 text-[#003A70] border-[#003A70]"
            >
              <Heart className="w-3.5 h-3.5 mr-1" />
              Save
            </Button>
            <Button
              onClick={(e) => {
                e.preventDefault();
                onAddToCart?.(product);
              }}
              className="flex-1 h-9 bg-[#FFD100] hover:bg-[#E6BC00] text-[#003A70] font-semibold text-sm"
            >
              <ShoppingCart className="w-3.5 h-3.5 mr-1" />
              Add
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}