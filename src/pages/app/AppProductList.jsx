import React, { useMemo } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ShoppingCart, Car, Bike } from 'lucide-react';
import AppHeader from '@/components/app/AppHeader';
import { useCartContext } from '@/components/cart/CartContext';
import { useToast } from '@/components/ui/use-toast';
import { useAppVehicleType } from '@/lib/useAppVehicleType';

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
  const { vehicleType, setVehicleType } = useAppVehicleType();

  const categoryId = location.state?.categoryId;
  const categoryName = location.state?.categoryName
    || slug?.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
    || 'Products';

  // Fetch all active products
  const { data: allProducts = [], isLoading } = useQuery({
    queryKey: ['app-products-all'],
    queryFn: () => base44.entities.Product.filter({ is_active: true }, '-created_date', 200),
  });

  // Fetch categories to resolve category_id by slug if needed
  const { data: allCategories = [] } = useQuery({
    queryKey: ['app-categories'],
    queryFn: () => base44.entities.Category.list('-display_order', 50),
  });

  // Resolve which category IDs to filter by
  const resolvedCategoryIds = useMemo(() => {
    if (categoryId) return [categoryId];
    const matched = allCategories.filter(c => c.slug === slug);
    if (matched.length > 0) return matched.map(c => c.id);
    return [];
  }, [categoryId, allCategories, slug]);

  // Filter by category then by vehicleType
  const products = useMemo(() => {
    let list = allProducts;

    // Filter by category
    if (resolvedCategoryIds.length > 0) {
      list = list.filter(p => resolvedCategoryIds.includes(p.category_id));
    }

    // Filter by vehicle type if set
    // Products that have a vehicle_type field set must match; products with no vehicle_type show for all
    if (vehicleType) {
      list = list.filter(p => !p.vehicle_type || p.vehicle_type === vehicleType);
    }

    return list;
  }, [allProducts, resolvedCategoryIds, vehicleType]);

  const handleAddToCart = async (product) => {
    await addPartToCart(product);
    toast({ title: 'Added to cart', description: product.name, duration: 2000 });
  };

  const handleTap = (product) => {
    navigate(`/app/product/${product.id}`, { state: { product } });
  };

  const switchVehicle = (type) => {
    setVehicleType(type);
  };

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <AppHeader title={categoryName} showBack showSearch />

      <div className="px-4 pt-4 pb-10">

        {/* Vehicle type toggle */}
        <div className="flex items-center gap-2 mb-4">
          <button
            onClick={() => switchVehicle('car')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-colors ${
              vehicleType === 'car'
                ? 'bg-[#003A70] text-white'
                : 'bg-white text-[#6B6B6B] border border-gray-200'
            }`}
          >
            <Car size={13} /> Car
          </button>
          <button
            onClick={() => switchVehicle('bike')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-colors ${
              vehicleType === 'bike'
                ? 'bg-[#003A70] text-white'
                : 'bg-white text-[#6B6B6B] border border-gray-200'
            }`}
          >
            <Bike size={13} /> Bike
          </button>
          {vehicleType && (
            <button
              onClick={() => setVehicleType(null)}
              className="ml-auto text-[#6B6B6B] text-[11px] underline"
            >
              Show all
            </button>
          )}
        </div>

        {isLoading ? (
          <SkeletonGrid />
        ) : products.length > 0 ? (
          <>
            <p className="text-[#6B6B6B] text-xs mb-3">
              {products.length} product{products.length !== 1 ? 's' : ''}
              {vehicleType ? ` for ${vehicleType}s` : ''}
            </p>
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
              {vehicleType === 'car' ? <Car size={28} color="#003A70" strokeWidth={1.5} />
                : vehicleType === 'bike' ? <Bike size={28} color="#003A70" strokeWidth={1.5} />
                : <ShoppingCart size={28} color="#003A70" strokeWidth={1.5} />}
            </div>
            <p className="font-extrabold text-[#1A1A1A] text-base mb-1">
              {vehicleType ? `No ${vehicleType} products here` : 'Coming Soon'}
            </p>
            <p className="text-[#6B6B6B] text-sm">
              {vehicleType
                ? `No products available for ${vehicleType}s in this category yet.`
                : 'Products for this category are being added shortly.'}
            </p>
            {vehicleType && (
              <button
                onClick={() => setVehicleType(null)}
                className="mt-4 text-[#003A70] text-sm font-bold underline"
              >
                Show all products
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}