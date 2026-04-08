import React, { useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ShoppingCart, ChevronLeft, CheckCircle2 } from 'lucide-react';
import { useCartContext } from '@/components/cart/CartContext';
import { useToast } from '@/components/ui/use-toast';

export default function AppProductDetail() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addPartToCart } = useCartContext();
  const { toast } = useToast();
  const [adding, setAdding] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);

  // Use product passed via state if available (instant load), otherwise fetch
  const passedProduct = location.state?.product;

  const { data: fetchedProduct } = useQuery({
    queryKey: ['app-product', id],
    queryFn: () => base44.entities.Product.filter({ id }),
    enabled: !passedProduct,
    select: data => data[0],
  });

  const product = passedProduct || fetchedProduct;

  const handleAddToCart = async () => {
    if (!product) return;
    setAdding(true);
    await addPartToCart(product);
    toast({ title: 'Added to cart', description: product.name, duration: 2000 });
    setAdding(false);
  };

  if (!product) {
    return (
      <div className="min-h-screen bg-[#F4F4F4] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#003A70]/20 border-t-[#003A70] rounded-full animate-spin" />
      </div>
    );
  }

  const images = [product.image_url, ...(product.images || [])].filter(Boolean);
  const currentImage = images[selectedImage] || 'https://via.placeholder.com/400x400/003A70/FFD100?text=BICA';

  const discount = product.original_price && product.original_price > product.price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : null;

  return (
    <div className="min-h-screen bg-white pb-28">

      {/* Custom header with back */}
      <div className="sticky top-0 z-40 bg-[#003A70] h-14 flex items-center px-4 gap-3">
        <button
          onClick={() => navigate(-1)}
          className="w-9 h-9 flex items-center justify-center rounded-full bg-white/20 active:bg-white/30"
        >
          <ChevronLeft size={20} color="white" strokeWidth={2.5} />
        </button>
        <span className="flex-1 font-semibold text-white text-sm truncate">{product.name}</span>
        <button
          onClick={() => navigate('/app/cart')}
          className="w-9 h-9 flex items-center justify-center rounded-full active:bg-white/20"
        >
          <ShoppingCart size={20} color="white" strokeWidth={2} />
        </button>
      </div>

      {/* Product image */}
      <div className="bg-gray-50 relative">
        <img
          src={currentImage}
          alt={product.name}
          className="w-full aspect-square object-contain p-4"
          onError={e => { e.target.src = 'https://via.placeholder.com/400x400/003A70/FFD100?text=BICA'; }}
        />
        {discount && (
          <span className="absolute top-4 left-4 bg-green-500 text-white text-xs font-extrabold px-2 py-1 rounded-full">
            -{discount}% OFF
          </span>
        )}
      </div>

      {/* Thumbnail strip */}
      {images.length > 1 && (
        <div className="flex gap-2 px-4 py-3 overflow-x-auto scrollbar-hide bg-gray-50 border-b border-gray-100">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setSelectedImage(i)}
              className={`w-14 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-colors ${i === selectedImage ? 'border-[#003A70]' : 'border-transparent'}`}
            >
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Product info */}
      <div className="px-4 pt-4 pb-6">
        {product.brand && (
          <p className="text-[#6B6B6B] text-xs font-semibold uppercase tracking-wide mb-1">{product.brand}</p>
        )}
        <h1 className="text-[#1A1A1A] font-extrabold text-lg leading-snug mb-3">{product.name}</h1>

        {/* Price */}
        <div className="flex items-baseline gap-2 mb-4">
          <span className="text-[#003A70] font-extrabold text-2xl">₹{(product.price || 0).toLocaleString('en-IN')}</span>
          {product.original_price > product.price && (
            <span className="text-[#6B6B6B] text-sm line-through">₹{product.original_price.toLocaleString('en-IN')}</span>
          )}
          {discount && (
            <span className="text-green-600 text-sm font-bold">{discount}% off</span>
          )}
        </div>

        {/* Description */}
        {product.description && (
          <div className="mb-4">
            <p className="font-bold text-[#1A1A1A] text-sm mb-1.5">Description</p>
            <p className="text-[#6B6B6B] text-sm leading-relaxed">{product.description}</p>
          </div>
        )}

        {/* Specifications */}
        {product.specifications?.length > 0 && (
          <div className="mb-4">
            <p className="font-bold text-[#1A1A1A] text-sm mb-2">Specifications</p>
            <div className="rounded-2xl overflow-hidden border border-gray-100">
              {product.specifications.map((spec, i) => (
                <div
                  key={i}
                  className={`flex justify-between px-3 py-2.5 text-sm ${i % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}
                >
                  <span className="text-[#6B6B6B]">{spec.label}</span>
                  <span className="text-[#1A1A1A] font-semibold text-right max-w-[55%]">{spec.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Trust badges */}
        <div className="flex gap-2 flex-wrap">
          {['Genuine Part', 'Warranty Included', 'Free Returns'].map(badge => (
            <div key={badge} className="flex items-center gap-1 bg-green-50 rounded-full px-3 py-1">
              <CheckCircle2 size={12} color="#16a34a" />
              <span className="text-green-700 text-[11px] font-semibold">{badge}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sticky Add to Cart */}
      <div
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-100 px-4 py-4"
        style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))' }}
      >
        <button
          onClick={handleAddToCart}
          disabled={adding}
          className="w-full bg-[#003A70] text-white font-extrabold text-base rounded-2xl py-4 flex items-center justify-center gap-2 active:scale-[0.97] transition-transform disabled:opacity-70"
        >
          <ShoppingCart size={18} />
          {adding ? 'Adding...' : `Add to Cart · ₹${(product.price || 0).toLocaleString('en-IN')}`}
        </button>
      </div>
    </div>
  );
}