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
        <div className="w-64 h-64 flex-shrink-0 bg-white border-2 border-gray-300 rounded overflow-hidden">
          {product.image_url ? (
            <img 
              src={product.image_url} 
              alt={product.name}
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300">
              No Image
            </div>
          )}
        </div>

        {/* Right: Product Details */}
        <div className="flex-1 space-y-2">
          <Badge className="bg-[#FFD100] text-black font-semibold hover:bg-[#FFD100] px-3 py-1">
            Performance
          </Badge>
          <h1 className="text-xl font-bold text-[#1A1A1A]">
            {product.name}
          </h1>
          <p className="text-base text-[#6B6B6B]">
            Code: {product.product_code || 'N/A'}
          </p>
          <div className="flex items-center gap-2">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-5 h-5 ${
                    i < Math.floor(rating)
                      ? 'fill-[#FFD100] text-[#FFD100]'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            <span className="text-base text-[#6B6B6B]">({reviewCount})</span>
          </div>
          <div className="pt-4">
            <p className="text-4xl font-bold text-[#1A1A1A]">
              £{product.price.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Product Link */}
      <button className="flex items-center gap-2 text-[#003A70] font-bold text-base hover:underline">
        View Product Details
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* 3. Delivery Information */}
      <div className="space-y-4">
        {/* Click & Collect */}
        <div className="flex items-start gap-3">
          <Store className="w-6 h-6 text-[#003A70] flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold text-[#1A1A1A] text-base">Free Click & Collect</p>
            <p className="text-sm text-[#6B6B6B]">
              Free Same Day Collection from Stockton
            </p>
          </div>
          <button className="text-base text-[#003A70] font-bold hover:underline whitespace-nowrap flex items-center gap-1">
            Change Store
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Express Delivery */}
        <div className="flex items-start gap-3">
          <Truck className="w-6 h-6 text-[#003A70] flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold text-[#1A1A1A] text-base">Express Delivery Available</p>
            <p className="text-sm text-[#6B6B6B]">
              Free delivery for orders above £25*
            </p>
          </div>
        </div>
      </div>

      {/* 4. Variant Selector */}
      <div className="space-y-3">
        {variants.map((variant, index) => (
          <button
            key={variant.id}
            onClick={() => setSelectedVariant(index)}
            className={`w-full flex items-center gap-4 p-4 rounded border-2 transition-all ${
              selectedVariant === index
                ? 'border-[#003A70] bg-white'
                : 'border-gray-300 bg-white hover:border-gray-400'
            }`}
          >
            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
              selectedVariant === index
                ? 'border-[#003A70]'
                : 'border-gray-400'
            }`}>
              {selectedVariant === index && (
                <div className="w-3.5 h-3.5 rounded-full bg-[#003A70]" />
              )}
            </div>
            
            <div className="w-12 h-12 flex-shrink-0">
              <img 
                src="https://upload.wikimedia.org/wikipedia/en/thumb/e/e8/Shell_logo.svg/200px-Shell_logo.svg.png" 
                alt="Shell"
                className="w-full h-full object-contain"
              />
            </div>

            <span className="text-2xl font-bold text-[#1A1A1A]">{variant.size}</span>

            <Badge className="bg-[#FFD100] text-black font-semibold hover:bg-[#FFD100] ml-auto px-3 py-1">
              {variant.badge}
            </Badge>

            <span className="text-xl font-bold text-[#003A70] ml-2">
              £{variant.price.toFixed(2)}
            </span>
          </button>
        ))}
      </div>

      {/* 5. Stock Status */}
      <div className="border-2 border-green-600 rounded p-4 flex items-center gap-3">
        <Check className="w-6 h-6 text-green-700 font-bold" />
        <span className="text-base font-bold text-green-700">In Stock</span>
      </div>

      {/* 6. Actions */}
      <div className="flex gap-3">
        <Button
          variant="outline"
          className="h-14 px-8 border-2 border-gray-400 text-[#1A1A1A] hover:bg-gray-50 text-lg font-bold"
        >
          <Heart className="w-6 h-6 mr-2" />
          Save
        </Button>
        <Button
          className="flex-1 h-14 bg-[#003A70] text-white hover:bg-[#002855] font-bold text-lg"
        >
          🛒 Add to Basket
        </Button>
      </div>
    </div>
  );
}