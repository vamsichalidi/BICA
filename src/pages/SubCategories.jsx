import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ChevronRight, Disc, Battery, Cog, Wind, Lightbulb, Droplet, ThermometerSun, Car, Radio, Wrench, Shield, Gauge, Snowflake, Sparkles, Luggage, Tag } from 'lucide-react';
import TopHeader from '@/components/navigation/TopHeader';
import Breadcrumb from '@/components/ui/Breadcrumb';
import ProductCard from '@/components/products/ProductCard';
import VehicleRequiredDialog from '@/components/vehicle/VehicleRequiredDialog';
import { useVehicle } from '@/components/vehicle/VehicleContext';
import { Button } from '@/components/ui/button';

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
};

export default function SubCategories() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { selectedVehicle } = useVehicle();
  const [showVehicleDialog, setShowVehicleDialog] = useState(false);
  const [debugInfo, setDebugInfo] = useState(null);
  
  const urlParams = new URLSearchParams(window.location.search);
  const categoryId = urlParams.get('category');
  const categorySlug = urlParams.get('slug');
  const debug = urlParams.get('debug') === '1';
  const [totalProductsInDb, setTotalProductsInDb] = useState(0);
  const [filteredByFitment, setFilteredByFitment] = useState(0);

  const { data: category, isLoading: categoryLoading } = useQuery({
    queryKey: ['category', categoryId, categorySlug],
    queryFn: async () => {
      if (categorySlug) {
        const categories = await base44.entities.Category.filter({ slug: categorySlug });
        return categories[0] || null;
      } else if (categoryId) {
        const categories = await base44.entities.Category.filter({ id: categoryId });
        return categories[0] || null;
      }
      return null;
    },
  });

  const { data: subCategories = [] } = useQuery({
    queryKey: ['subCategories', category?.id],
    queryFn: () => category?.id ? base44.entities.Category.filter({ parent_id: category.id }) : Promise.resolve([]),
    enabled: !!category?.id
  });

  // Fetch direct products with fitment filtering
  const { data: directProducts = [] } = useQuery({
    queryKey: ['directProducts', category?.id, selectedVehicle?.id, debug],
    queryFn: async () => {
      if (!category?.id) return [];

      // For parent categories with subcategories, don't show any products
      const subcats = await base44.entities.Category.filter({ parent_id: category.id });
      if (subcats.length > 0) {
        return [];
      }
      
      const isSubcategory = category?.parent_id;
      
      // Get all products for this category by category_id
      const allProducts = await base44.entities.Product.filter({ 
        category_id: category.id
      });

      setTotalProductsInDb(allProducts.length);

      // DEBUG MODE: Skip vehicle/fitment filtering
      if (debug) {
        setDebugInfo({
          categorySlug: category.slug,
          categoryId: category.id,
          totalProducts: allProducts.length,
          filteredByFitment: allProducts.length,
          selectedVehicle,
          vehicleFilterApplied: false,
          debugMode: true
        });
        setFilteredByFitment(allProducts.length);
        return allProducts;
      }
      
      // Normal mode: require vehicle for subcategories
      if (isSubcategory && !selectedVehicle) {
        setDebugInfo(null);
        return [];
      }
      
      // If not a subcategory or no vehicle, return all products
      if (!isSubcategory || !selectedVehicle) {
        setDebugInfo(null);
        return allProducts;
      }
      
      // Filter by fitment for subcategories with vehicle selected
      const fitments = await base44.entities.Fitment.list();

      const compatibleProducts = allProducts.filter(product => {
        const productFitments = fitments.filter(f => f.SKU === product.product_code);

        // If no fitment data exists, still show the product (don't hide it)
        if (productFitments.length === 0) {
          return true;
        }

        return productFitments.some(fitment => {
          const makeMatch = fitment.Make?.toLowerCase() === selectedVehicle.make?.toLowerCase();
          const modelMatch = fitment.Model?.toLowerCase() === selectedVehicle.model?.toLowerCase();
          const yearMatch = selectedVehicle.year >= fitment.YearFrom && 
                           selectedVehicle.year <= fitment.YearTo;
          const fuelMatch = !fitment.FuelType || fitment.FuelType === selectedVehicle.fuel_type;

          return makeMatch && modelMatch && yearMatch && fuelMatch;
        });
      });

      setFilteredByFitment(compatibleProducts.length);
      setDebugInfo({
        categorySlug: category.slug,
        categoryId: category.id,
        totalProducts: allProducts.length,
        filteredByFitment: compatibleProducts.length,
        selectedVehicle,
        vehicleFilterApplied: true,
        debugMode: false
      });
      return compatibleProducts;
    },
    enabled: !!category?.id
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
  const isSubcategoryPage = category?.parent_id;
  const needsVehicle = isSubcategoryPage && !selectedVehicle;
  const isInvalidCategory = !categoryLoading && !category;
  const isMissingParams = !categoryLoading && !categoryId && !categorySlug;

  if (isMissingParams || isInvalidCategory) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="Category Not Found" showBack={true} />
        <div className="px-4 lg:px-6 py-8 max-w-7xl mx-auto">
          <div className="bg-white rounded-xl p-8 text-center">
            <p className="text-red-600 font-semibold">Invalid category</p>
            <p className="text-[#6B6B6B] mt-2">The category you're looking for doesn't exist or is missing required parameters.</p>
            <Button onClick={() => navigate(createPageUrl('Categories'))} className="mt-4 bg-[#003A70] hover:bg-[#002855]">
              Browse Categories
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (categoryLoading) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="Loading..." showBack={true} />
        <div className="px-4 lg:px-6 py-8 max-w-7xl mx-auto">
          <div className="bg-white rounded-xl p-8 text-center">
            <div className="w-8 h-8 border-4 border-[#003A70] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-[#6B6B6B]">Loading category...</p>
          </div>
        </div>
      </div>
    );
  }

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

      {/* Debug Counter */}
      {debug && (
        <div className="mx-4 my-3 bg-yellow-50 border border-yellow-300 rounded-lg p-4">
          <p className="text-xs font-semibold text-yellow-900 mb-2">🐛 DEBUG MODE (?debug=1)</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs font-mono">
            <div><span className="text-yellow-700">Category ID:</span> <strong>{category?.id}</strong></div>
            <div><span className="text-yellow-700">Category Slug:</span> <strong>{category?.slug}</strong></div>
            <div><span className="text-yellow-700">Total in DB:</span> <strong>{totalProductsInDb}</strong></div>
            <div><span className="text-yellow-700">After Fitment:</span> <strong>{filteredByFitment}</strong></div>
            <div><span className="text-yellow-700">Vehicle Filter:</span> <strong>{selectedVehicle ? 'Applied' : 'Bypassed'}</strong></div>
            <div className="md:col-span-4"><span className="text-yellow-700">Vehicle:</span> <strong>{selectedVehicle ? `${selectedVehicle.make} ${selectedVehicle.model} (${selectedVehicle.year})` : 'None'}</strong></div>
          </div>
        </div>
      )}

      <div className="px-4 pb-5 space-y-3">
        {/* View All Products in Category */}
        <Link
          to={createPageUrl('ProductListing') + `?category=${category.id}`}
          className="flex items-center justify-between bg-[#003A70] rounded-xl p-4 text-white"
        >
          <span className="font-semibold">View All {categoryName}</span>
          <ChevronRight className="w-5 h-5" />
        </Link>

        {/* Subcategories List */}
        {hasSubcategories && (
          <>
            <h2 className="text-sm font-semibold text-[#6B6B6B] uppercase tracking-wide mt-4 mb-2">
              Browse by Type
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {subCategories.map((subCategory) => {
                const Icon = iconMap[subCategory.icon] || Cog;
                return (
                  <Link
                    key={subCategory.id}
                    to={createPageUrl('SubCategories') + `?category=${subCategory.id}`}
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
        )}

        {/* Vehicle Required Message for Subcategory Pages */}
        {!hasSubcategories && needsVehicle && (
          <div className="bg-white rounded-xl p-8 text-center space-y-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-[#003A70]/10 flex items-center justify-center">
              <Car className="w-8 h-8 text-[#003A70]" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#1A1A1A] mb-2">
                Enter Your Vehicle
              </h3>
              <p className="text-[#6B6B6B] mb-4">
                Please enter your car registration number to see compatible parts for your vehicle.
              </p>
              <Button 
                onClick={() => navigate(createPageUrl('VehicleSelection'))}
                className="bg-[#003A70] hover:bg-[#002855]"
              >
                Enter Registration Number
              </Button>
            </div>
          </div>
        )}

        {/* No Products Message */}
        {!hasSubcategories && !needsVehicle && !hasDirectProducts && (
          <div className="bg-white rounded-xl p-6 text-center">
            <p className="text-[#6B6B6B]">No products available</p>
          </div>
        )}

        {/* Show Products for Subcategory Pages */}
        {!hasSubcategories && !needsVehicle && hasDirectProducts && (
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
        )}
      </div>

      {/* Vehicle Required Dialog */}
      <VehicleRequiredDialog 
        open={showVehicleDialog} 
        onOpenChange={setShowVehicleDialog}
      />
    </div>
  );
}