import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Star, ChevronRight, Store, Truck, Check, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';

export default function ProductLayoutPreview() {
  const [selectedVariant, setSelectedVariant] = useState(0);

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.list('-created_date', 1)
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
      </div>
    );
  }

  const product = products[0];

  if (!product) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-[#6B6B6B]">No products found</p>
      </div>
    );
  }

  // Mock variants - in production these would come from product data
  const variants = [
    { id: 1, brand: 'Castrol', size: '1L', badge: 'Performance', price: product.price },
    { id: 2, brand: 'Castrol', size: '5L', badge: 'Performance', price: product.price * 4.5 },
  ];

  const rating = product.rating || 4.5;
  const reviewCount = product.review_count || 128;

  return (
    <div className="bg-white p-4 space-y-4 max-w-2xl mx-auto">
      {/* 1. Product Info Row */}
      <div className="flex gap-4">
        {/* Left: Product Image */}
        <div className="w-32 h-32 flex-shrink-0 bg-gray-50 rounded-lg overflow-hidden">
          {product.image_url ? (
            <img 
              src={product.image_url} 
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300">
              No Image
            </div>
          )}
        </div>

        {/* Right: Product Details */}
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <Badge className="bg-[#FFD100] text-[#003A70] font-semibold mb-2 hover:bg-[#FFD100]">
              Performance
            </Badge>
            <h1 className="text-lg font-bold text-[#1A1A1A] mb-1">
              {product.name}
            </h1>
            <p className="text-sm text-[#6B6B6B] mb-2">
              Product Code: {product.product_code}
            </p>
            <div className="flex items-center gap-2 mb-2">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(rating)
                        ? 'fill-[#FFD100] text-[#FFD100]'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-[#6B6B6B]">({reviewCount})</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-[#003A70]">
              £{product.price.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Product Link */}
      <button className="flex items-center gap-2 text-[#003A70] font-semibold text-sm hover:underline">
        View Product Details
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* 3. Delivery Information */}
      <div className="space-y-3 border-t border-b border-gray-200 py-4">
        {/* Click & Collect */}
        <div className="flex items-start gap-3">
          <Store className="w-5 h-5 text-[#003A70] flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold text-[#1A1A1A]">Free Click & Collect</p>
            <p className="text-sm text-[#6B6B6B]">
              Free Same Day Collection from Halfords Autocentres
            </p>
          </div>
          <button className="text-sm text-[#003A70] font-semibold hover:underline whitespace-nowrap">
            Change Store
          </button>
        </div>

        {/* Express Delivery */}
        <div className="flex items-start gap-3">
          <Truck className="w-5 h-5 text-[#003A70] flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold text-[#1A1A1A]">Express Delivery Available</p>
            <p className="text-sm text-[#6B6B6B]">
              Free delivery for orders above £25*
            </p>
          </div>
        </div>
      </div>

      {/* 4. Variant Selector */}
      <div className="space-y-2">
        <p className="font-semibold text-[#1A1A1A]">Select Size</p>
        {variants.map((variant, index) => (
          <button
            key={variant.id}
            onClick={() => setSelectedVariant(index)}
            className={`w-full flex items-center gap-3 p-3 rounded-lg border-2 transition-all ${
              selectedVariant === index
                ? 'border-[#003A70] bg-[#003A70]/5'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
              selectedVariant === index
                ? 'border-[#003A70]'
                : 'border-gray-300'
            }`}>
              {selectedVariant === index && (
                <div className="w-3 h-3 rounded-full bg-[#003A70]" />
              )}
            </div>
            
            <div className="flex-1 flex items-center gap-3">
              <span className="font-semibold text-[#1A1A1A]">{variant.brand}</span>
              <span className="text-[#6B6B6B]">{variant.size}</span>
              <Badge className="bg-[#FFD100] text-[#003A70] font-semibold hover:bg-[#FFD100] ml-auto">
                {variant.badge}
              </Badge>
            </div>

            <span className="font-bold text-[#003A70]">
              £{variant.price.toFixed(2)}
            </span>
          </button>
        ))}
      </div>

      {/* 5. Stock Status */}
      <div className="border-2 border-green-500 rounded-lg p-3 flex items-center gap-2">
        <Check className="w-5 h-5 text-green-600" />
        <span className="font-semibold text-green-700">In Stock</span>
      </div>

      {/* 6. Actions */}
      <div className="flex gap-3">
        <Button
          variant="outline"
          className="h-12 px-6 border-[#003A70] text-[#003A70] hover:bg-[#003A70]/5"
        >
          <Heart className="w-5 h-5 mr-2" />
          Save
        </Button>
        <Button
          className="flex-1 h-12 bg-[#003A70] text-white hover:bg-[#002855] font-semibold"
        >
          Add to Basket
        </Button>
      </div>
    </div>
  );
}