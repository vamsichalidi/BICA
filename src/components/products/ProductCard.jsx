import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Heart, Check, ShoppingCart, Star, Home, MapPin, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCartContext } from '@/components/cart/CartContext';
import { toast } from 'sonner';

export default function ProductCard({ product, onAddToCart, showFitment = false, showManualConfirmation = false, variant = 'grid', vehicleId = '' }) {
  const navigate = useNavigate();
  const { addPart } = useCartContext();

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (onAddToCart) { onAddToCart(product); return; }
    const customerId = localStorage.getItem('bica_customer_id');
    if (!customerId) {
      toast.error('Please complete a service booking first to use the cart.');
      return;
    }
    await addPart.mutateAsync({
      title: product.name,
      unitPrice: getPrice(product),
      partId: product.id,
      sku: product.product_code || product.sku || '',
      brand: product.brand || '',
      vehicleId,
      imageUrl: product.image_url || (product.images?.[0] || ''),
    });
    toast.success('Added to cart!');
    navigate(createPageUrl('UnifiedCart'));
  };
  const hasDiscount = product.original_price && product.original_price > product.price;
  const discountPercent = hasDiscount 
    ? Math.round((1 - product.price / product.original_price) * 100) 
    : 0;

  const deliveryIcons = {
    home_delivery: { icon: Home, label: 'Next Day Delivery' },
    click_collect: { icon: MapPin, label: 'Click & Collect' },
    garage_service: { icon: Wrench, label: 'Garage Service' },
  };

  // Default logo for products missing images
  const DEFAULT_LOGO_URL = 'https://via.placeholder.com/400x400/003A70/FFD100?text=BICA';
  
  // Get image or fallback to default
  const getImageUrl = (product) => {
    if (product.image_url && product.image_url !== 'https://via.placeholder.com/400x400/003A70/FFD100?text=BICA') {
      return product.image_url;
    }
    if (product.images?.length > 0) return product.images[0];
    return DEFAULT_LOGO_URL;
  };

  // Get price with fallback
  const getPrice = (product) => {
    if (product.price && product.price > 0) return product.price;
    // Default price for BICA-OF products
    if (product.product_code?.startsWith('BICA-OF')) return 100;
    return 100;
  };

  // Vertical list variant
  if (variant === 'list') {
    return (
      <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 flex flex-col md:flex-row">
        <Link 
          to={createPageUrl('ProductDetails') + `?id=${product.id}`}
          className="relative w-full md:w-48 aspect-square md:aspect-auto bg-[#F4F4F4] p-4 flex items-center justify-center flex-shrink-0"
        >
          <img
            src={getImageUrl(product)}
            alt={product.name}
            className="max-w-full max-h-full object-contain"
          />
          
          {hasDiscount && (
            <Badge className="absolute top-2 left-2 bg-[#FFD100] text-[#003A70] font-bold px-2 py-0.5 text-xs">
              -{discountPercent}%
            </Badge>
          )}
        </Link>
        
        <div className="p-4 flex-1 flex flex-col">
          {/* Header Row */}
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="flex-1">
              {product.brand && (
                <span className="text-xs text-[#6B6B6B] font-medium uppercase tracking-wide">
                  {product.brand}
                </span>
              )}
              
              <Link 
                to={createPageUrl('ProductDetails') + `?id=${product.id}`}
                className="block mt-1"
              >
                <h3 className="text-base font-semibold text-[#1A1A1A] leading-snug hover:text-[#003A70] transition-colors">
                  {product.name}
                </h3>
              </Link>

              {(product.product_code || product.sku) && (
                <div className="flex gap-3 mt-1 text-xs text-[#6B6B6B]">
                  {product.product_code && <span>Code: {product.product_code}</span>}
                  {product.sku && <span>SKU: {product.sku}</span>}
                </div>
              )}
            </div>

            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0">
              <Heart className="w-5 h-5 text-[#6B6B6B]" />
            </button>
          </div>

          {/* Rating */}
          {product.rating > 0 && (
            <div className="flex items-center gap-1 mb-2">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-3.5 h-3.5 ${
                      i < Math.floor(product.rating) 
                        ? 'fill-[#FFD100] text-[#FFD100]' 
                        : 'text-gray-300'
                    }`} 
                  />
                ))}
              </div>
              <span className="text-xs text-[#6B6B6B]">({product.review_count || 0})</span>
            </div>
          )}

          {/* Fitment Badge */}
          {showFitment && (
            <div className="flex items-center gap-1 mb-2">
              <Check className="w-4 h-4 text-green-600" />
              <span className="text-sm text-green-600 font-medium">Compatible</span>
            </div>
          )}
          
          {/* Manual Confirmation Badge */}
          {showManualConfirmation && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-2 mb-2">
              <div className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-orange-600 flex-shrink-0" />
                <span className="text-xs text-orange-900 font-medium">Compatibility Confirmed Before Dispatch</span>
              </div>
              <p className="text-xs text-orange-700 mt-1">We verify fitment before dispatch. If incompatible, free replacement/refund.</p>
            </div>
          )}

          {/* Stock Status */}
          {product.stock_quantity !== undefined && (
            <div className="mb-2">
              {product.stock_quantity > 0 ? (
                <span className="text-sm text-green-600 font-medium">
                  In Stock ({product.stock_quantity} available)
                </span>
              ) : (
                <span className="text-sm text-red-600 font-medium">Out of Stock</span>
              )}
            </div>
          )}

          {/* Delivery Options */}
          {product.delivery_options?.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {product.delivery_options.map((option) => {
                const delivery = deliveryIcons[option];
                if (!delivery) return null;
                const Icon = delivery.icon;
                return (
                  <div 
                    key={option}
                    className="flex items-center gap-1.5 text-xs text-[#1A1A1A] bg-[#F4F4F4] px-3 py-1.5 rounded-full font-medium"
                  >
                    <Icon className="w-3.5 h-3.5 text-[#003A70]" />
                    <span>{delivery.label}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Price and Add to Cart */}
          <div className="mt-auto flex items-center justify-between gap-4">
           <div className="flex items-baseline gap-2">
             <span className="text-2xl font-bold text-[#003A70]">
               ₹{getPrice(product).toFixed(0)}
             </span>
              {hasDiscount && (
                <span className="text-sm text-[#6B6B6B] line-through">
                  ₹{product.original_price?.toFixed(0)}
                </span>
              )}
            </div>
            
            <Button
              onClick={handleAddToCart}
              disabled={addPart.isPending}
              className="h-11 px-6 bg-[#FFD100] hover:bg-[#E6BC00] text-[#003A70] font-semibold rounded-lg"
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              Add to Cart
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Default grid variant
  return (
    <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 flex flex-col">
      <Link 
        to={createPageUrl('ProductDetails') + `?id=${product.id}`}
        className="relative aspect-square bg-[#F4F4F4] p-4 flex items-center justify-center"
      >
        <img
          src={getImageUrl(product)}
          alt={product.name}
          className="max-w-full max-h-full object-contain"
        />
        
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

        {product.product_code && (
          <p className="text-xs text-[#6B6B6B] mt-1">SKU: {product.sku || product.product_code}</p>
        )}

        {/* Rating */}
        {product.rating > 0 && (
          <div className="flex items-center gap-1 mt-2">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  className={`w-3 h-3 ${
                    i < Math.floor(product.rating) 
                      ? 'fill-[#FFD100] text-[#FFD100]' 
                      : 'text-gray-300'
                  }`} 
                />
              ))}
            </div>
            <span className="text-xs text-[#6B6B6B]">({product.review_count || 0})</span>
          </div>
        )}
        
        {showFitment && (
          <div className="flex items-center gap-1 mt-2">
            <Check className="w-3.5 h-3.5 text-green-600" />
            <span className="text-xs text-green-600 font-medium">Compatible</span>
          </div>
        )}
        
        {showManualConfirmation && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-2 mt-2">
            <div className="flex items-center gap-1">
              <Check className="w-3 h-3 text-orange-600 flex-shrink-0" />
              <span className="text-xs text-orange-900 font-semibold">Confirmed Before Dispatch</span>
            </div>
            <p className="text-xs text-orange-700 mt-0.5">We verify fitment before dispatch. Free replacement/refund if incompatible.</p>
          </div>
        )}

        {/* Delivery Options */}
        {product.delivery_options?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {product.delivery_options.map((option) => {
              const delivery = deliveryIcons[option];
              if (!delivery) return null;
              const Icon = delivery.icon;
              return (
                <div 
                  key={option}
                  className="flex items-center gap-1 text-xs text-[#6B6B6B] bg-[#F4F4F4] px-2 py-1 rounded"
                  title={delivery.label}
                >
                  <Icon className="w-3 h-3" />
                  <span>{delivery.label}</span>
                </div>
              );
            })}
          </div>
        )}
        
        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-[#003A70]">
              ₹{getPrice(product).toFixed(0)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-[#6B6B6B] line-through">
                ₹{product.original_price?.toFixed(0)}
              </span>
            )}
          </div>
          
          <Button
            onClick={handleAddToCart}
            disabled={addPart.isPending}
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