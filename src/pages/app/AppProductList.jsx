import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ShoppingCart } from 'lucide-react';
import AppHeader from '@/components/app/AppHeader';
import { useCartContext } from '@/components/cart/CartContext';

const SLUG_LABELS = {
  'service-parts': 'Service Parts',
  'car-service-plans': 'Car Service Plans',
  'bike-service-plans': 'Bike Service Plans',
  'batteries': 'Batteries',
  'bulbs': 'Bulbs',
  'tools': 'Tools',
  'oils': 'Oils & Fluids',
  'bike-parts': 'Bike Parts',
  'tyres': 'Tyres',
};

function ProductCard({ product, onAddToCart }) {
  const discount = product.original_price && product.original_price > product.price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : null;

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
      <div className="aspect-square bg-gray-100 relative">
        <img
          src={product.image_url || 'https://via.placeholder.com/300x300/003A70/FFD100?text=BICA'}
          alt={product.name}
          className="w-full h-full object-cover"
        />
        {discount && (
          <span className="absolute top-2 left-2 bg-green-500 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full">
            -{discount}%
          </span>
        )}
      </div>
      <div className="p-3">
        <p className="text-[#1A1A1A] font-semibold text-xs leading-tight line-clamp-2 mb-1.5">{product.name}</p>
        {product.brand && <p className="text-[#6B6B6B] text-[10px] mb-1.5">{product.brand}</p>}
        <div className="flex items-center gap-1.5 mb-2.5">
          <span className="text-[#003A70] font-extrabold text-sm">₹{product.price?.toLocaleString('en-IN')}</span>
          {product.original_price > product.price && (
            <span className="text-[#6B6B6B] text-[10px] line-through">₹{product.original_price?.toLocaleString('en-IN')}</span>
          )}
        </div>
        <button
          onClick={() => onAddToCart(product)}
          className="w-full bg-[#003A70] text-white text-[11px] font-extrabold py-2 rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
        >
          <ShoppingCart size={12} /> Add to Cart
        </button>
      </div>
    </div>
  );
}

export default function AppProductList() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addPartToCart } = useCartContext();
  const title = SLUG_LABELS[slug] || 'Products';

  // Fetch products from the Product entity
  const { data: products = [], isLoading } = useQuery({
    queryKey: ['app-products', slug],
    queryFn: () => base44.entities.Product.filter({ is_active: true }),
  });

  const handleAddToCart = (product) => {
    addPartToCart({
      partId: product.id,
      title: product.name,
      unitPrice: product.price,
      qty: 1,
      sku: product.product_code,
      brand: product.brand,
      imageUrl: product.image_url,
    });
  };

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <AppHeader title={title} showBack showSearch />

      <div className="px-4 pt-5 pb-10">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm animate-pulse">
                <div className="aspect-square bg-gray-200" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                  <div className="h-8 bg-gray-200 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">
            {products.map(product => (
              <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-[#003A70]/8 rounded-2xl flex items-center justify-center mb-4">
              <ShoppingCart size={28} color="#003A70" strokeWidth={1.5} />
            </div>
            <p className="font-extrabold text-[#1A1A1A] text-base mb-1">Coming Soon</p>
            <p className="text-[#6B6B6B] text-sm">Products for this category are being added shortly.</p>
          </div>
        )}
      </div>
    </div>
  );
}