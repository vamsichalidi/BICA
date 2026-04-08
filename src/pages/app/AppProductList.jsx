import React, { useMemo } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ShoppingCart } from 'lucide-react';
import AppHeader from '@/components/app/AppHeader';
import { useCartContext } from '@/components/cart/CartContext';
import { useToast } from '@/components/ui/use-toast';

function ProductCard({ product, onTap, onAddToCart }) {
  const discount = product.original_price && product.original_price > product.price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : null;

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm flex flex-col">
      <button onClick={() => onTap(product)} className="relative">
        <div className="aspect-square bg-gray-100">
          <img
            src={product.image_url || 'https://via.placeholder.com/300x300/003A70/FFD100?text=BICA'}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={e => { e.target.src = 'https://via.placeholder.com/300x300/003A70/FFD100?text=BICA'; }}
          />
        </div>
        {discount && (
          <span className="absolute top-2 left-2 bg-green-500 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full">
            -{discount}%
          </span>
        )}
      </button>
      <div className="p-3 flex flex-col flex-1">
        <button onClick={() => onTap(product)} className="text-left flex-1">
          <p className="text-[#1A1A1A] font-semibold text-xs leading-tight line-clamp-2 mb-1">{product.name}</p>
          {product.brand && <p className="text-[#6B6B6B] text-[10px] mb-1">{product.brand}</p>}
          <div className="flex items-center gap-1.5 mb-2.5">
            <span className="text-[#003A70] font-extrabold text-sm">₹{(product.price || 0).toLocaleString('en-IN')}</span>
            {product.original_price > product.price && (
              <span className="text-[#6B6B6B] text-[10px] line-through">₹{product.original_price.toLocaleString('en-IN')}</span>
            )}
          </div>
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onAddToCart(product); }}
          className="w-full bg-[#003A70] text-white text-[11px] font-extrabold py-2 rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
        >
          <ShoppingCart size={12} /> Add to Cart
        </button>
      </div>
    </div>
  );
}

function SkeletonGrid() {
  return (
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
  );
}

export default function AppProductList() {
  const { slug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addPartToCart } = useCartContext();
  const { toast } = useToast();

  // Category info passed via navigation state OR derived from slug
  const categoryId = location.state?.categoryId;
  const categoryName = location.state?.categoryName || slug?.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) || 'Products';

  // 1. Fetch all products (active)
  const { data: allProducts = [], isLoading } = useQuery({
    queryKey: ['app-products-all'],
    queryFn: () => base44.entities.Product.filter({ is_active: true }, '-created_date', 200),
  });

  // 2. Fetch categories to resolve category_id by slug if needed
  const { data: allCategories = [] } = useQuery({
    queryKey: ['app-categories'],
    queryFn: () => base44.entities.Category.list('-display_order', 50),
  });

  // 3. Resolve which category IDs to filter by
  const resolvedCategoryIds = React.useMemo(() => {
    if (categoryId) return [categoryId];
    // Try to find by slug
    const matched = allCategories.filter(c => c.slug === slug);
    if (matched.length > 0) return matched.map(c => c.id);
    return [];
  }, [categoryId, allCategories, slug]);

  // 4. Filter products by category_id if we have one, otherwise show all
  const products = React.useMemo(() => {
    if (resolvedCategoryIds.length === 0) return allProducts;
    return allProducts.filter(p => resolvedCategoryIds.includes(p.category_id));
  }, [allProducts, resolvedCategoryIds]);

  const handleAddToCart = async (product) => {
    await addPartToCart(product);
    toast({ title: 'Added to cart', description: product.name, duration: 2000 });
  };

  const handleTap = (product) => {
    navigate(`/app/product/${product.id}`, { state: { product } });
  };

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <AppHeader title={categoryName} showBack showSearch />

      <div className="px-4 pt-5 pb-10">
        {isLoading ? (
          <SkeletonGrid />
        ) : products.length > 0 ? (
          <>
            <p className="text-[#6B6B6B] text-xs mb-3">{products.length} product{products.length !== 1 ? 's' : ''} found</p>
            <div className="grid grid-cols-2 gap-3">
              {products.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onTap={handleTap}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          </>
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