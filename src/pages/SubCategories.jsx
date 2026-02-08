import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ChevronRight, Disc, Battery, Cog, Wind, Lightbulb, Droplet, ThermometerSun, Car, Radio, Wrench, Shield, Gauge, Snowflake, Sparkles, Luggage, Tag, Fuel, Zap, Flame } from 'lucide-react';
import TopHeader from '@/components/navigation/TopHeader';
import Breadcrumb from '@/components/ui/Breadcrumb';
import ProductCard from '@/components/products/ProductCard';

const iconMap = {
  'Disc': Disc,
  'Battery': Battery,
  'Cog': Cog,
  'Wind': Wind,
  'Lightbulb': Lightbulb,
  'Droplet': Droplet,
  'ThermometerSun': ThermometerSun,
  'Car': Car,
  'Radio': Radio,
  'Wrench': Wrench,
  'Shield': Shield,
  'Gauge': Gauge,
  'Snowflake': Snowflake,
  'Sparkles': Sparkles,
  'Luggage': Luggage,
  'Tag': Tag,
  'Fuel': Fuel,
  'Zap': Zap,
  'Flame': Flame,
};

export default function SubCategories() {
  const queryClient = useQueryClient();
  const urlParams = new URLSearchParams(window.location.search);
  const categoryId = urlParams.get('category');

  if (!categoryId) {
    return (
      <div className="min-h-screen bg-[#F4F4F4] flex items-center justify-center">
        <div className="text-center">
          <p className="text-[#6B6B6B]">Invalid category ID</p>
        </div>
      </div>
    );
  }

  const { data: category, refetch: refetchCategory } = useQuery({
    queryKey: ['category', categoryId],
    queryFn: async () => {
      console.log('🔍 Fetching category with ID:', categoryId);
      const categories = await base44.entities.Category.filter({ id: categoryId });
      console.log('✅ Found category:', categories[0]);
      return categories[0];
    },
    enabled: !!categoryId,
    staleTime: 0,
    refetchOnMount: 'always',
  });

  const { data: subCategories = [], refetch: refetchSubCategories } = useQuery({
    queryKey: ['subCategories', categoryId],
    queryFn: async () => {
      console.log('🔍 Fetching subcategories for parent_id:', categoryId);
      const subs = await base44.entities.Category.filter({ parent_id: categoryId });
      console.log('✅ Fetched subcategories:', subs.length, 'items', subs);
      const sorted = subs.sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
      return sorted;
    },
    enabled: !!categoryId,
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

  // Force refetch on mount
  React.useEffect(() => {
    refetchCategory();
    refetchSubCategories();
  }, [categoryId]);

  const { data: directProducts = [] } = useQuery({
    queryKey: ['directProducts', categoryId],
    queryFn: () => base44.entities.Product.filter({ category_id: categoryId, is_active: true }),
    enabled: !!categoryId,
  });

  const addToCartMutation = useMutation({
    mutationFn: async (product) => {
      const existingItems = await base44.entities.CartItem.filter({ product_id: product.id });
      if (existingItems.length > 0) {
        return base44.entities.CartItem.update(existingItems[0].id, {
          quantity: existingItems[0].quantity + 1
        });
      }
      return base44.entities.CartItem.create({
        product_id: product.id,
        product_name: product.name,
        product_image: product.image_url,
        price: product.price,
        quantity: 1
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cartItems'] });
    }
  });

  const categoryName = category?.name || 'Category';
  const hasSubcategories = subCategories.length > 0;
  const hasDirectProducts = directProducts.length > 0;

  console.log('📊 SubCategories Page State:', {
    categoryId,
    categoryName,
    hasSubcategories,
    subCategoriesCount: subCategories.length,
    hasDirectProducts,
    directProductsCount: directProducts.length
  });

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title={categoryName} showBack={true} />

      <div className="px-4 lg:px-6 max-w-7xl mx-auto">
        <Breadcrumb 
          items={[
            { label: 'Categories', href: createPageUrl('Categories') },
            { label: categoryName }
          ]}
        />
      </div>

      <div className="px-4 pb-5 space-y-3">
        {/* Debug Info */}
        {process.env.NODE_ENV === 'development' && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-2 text-xs text-blue-700">
            <p>Category ID: {categoryId}</p>
            <p>Found {subCategories.length} subcategories</p>
          </div>
        )}

        {/* View All Products in Category */}
        <Link
          to={createPageUrl('ProductListing') + `?category=${categoryId}`}
          className="flex items-center justify-between bg-[#003A70] rounded-xl p-4 text-white"
        >
          <span className="font-semibold">View All {categoryName}</span>
          <ChevronRight className="w-5 h-5" />
        </Link>

        {/* Subcategories List */}
        {hasSubcategories ? (
          <>
            <h2 className="text-sm font-semibold text-[#6B6B6B] uppercase tracking-wide mt-4 mb-2">
              Browse by Type ({subCategories.length} subcategories)
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {subCategories.map((subCategory) => {
                const Icon = iconMap[subCategory.icon] || Cog;
                return (
                  <Link
                    key={`${subCategory.id}-${subCategory.name}`}
                    to={createPageUrl('ProductListing') + `?category=${categoryId}&subcategory=${subCategory.id}`}
                    className="bg-white rounded-xl p-4 flex flex-col items-center text-center hover:shadow-md transition-all border border-gray-100 hover:border-[#003A70]"
                  >
                    <div className="w-14 h-14 rounded-full bg-[#F4F4F4] hover:bg-[#003A70]/10 flex items-center justify-center mb-3 transition-colors">
                      <Icon className="w-7 h-7 text-[#003A70]" />
                    </div>
                    <h3 className="text-sm font-semibold text-[#1A1A1A] leading-tight">
                      {subCategory.name}
                    </h3>
                  </Link>
                );
              })}
            </div>
          </>
        ) : (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mt-4">
            <p className="text-sm text-yellow-800">
              No subcategories found for category ID: {categoryId}
            </p>
          </div>
        )}

        {/* Direct Products in Main Category */}
        {hasDirectProducts && (
          <>
            <h2 className="text-sm font-semibold text-[#6B6B6B] uppercase tracking-wide mt-6 mb-2">
              {hasSubcategories ? 'Products in this Category' : 'All Products'}
            </h2>
            <div className="space-y-3">
              {directProducts.map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product}
                  variant="list"
                  onAddToCart={(p) => addToCartMutation.mutate(p)}
                />
              ))}
            </div>
          </>
        )}

        {!hasSubcategories && !hasDirectProducts && (
          <div className="bg-white rounded-xl p-6 text-center">
            <p className="text-[#6B6B6B]">No products or subcategories available</p>
          </div>
        )}
      </div>
    </div>
  );
}