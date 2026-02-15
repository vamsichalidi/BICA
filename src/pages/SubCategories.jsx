import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ChevronRight, Disc, Battery, Cog, Wind, Lightbulb, Droplet, ThermometerSun, Car, Radio, Wrench, Shield, Gauge, Snowflake, Sparkles, Luggage, Tag, CheckCircle, AlertCircle } from 'lucide-react';
import TopHeader from '@/components/navigation/TopHeader';
import Breadcrumb from '@/components/ui/Breadcrumb';
import ProductCard from '@/components/products/ProductCard';
import VehicleRequiredDialog from '@/components/vehicle/VehicleRequiredDialog';
import FitmentRequiredModal from '@/components/products/FitmentRequiredModal';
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
  const { selectedVehicle, selectVehicle } = useVehicle();
  const [showVehicleDialog, setShowVehicleDialog] = useState(false);
  const [showFitmentModal, setShowFitmentModal] = useState(false);
  const [fitmentModalProduct, setFitmentModalProduct] = useState(null);
  const [debugInfo, setDebugInfo] = useState(null);
  
  const urlParams = new URLSearchParams(window.location.search);
  const categoryId = urlParams.get('category');
  const categorySlug = urlParams.get('slug');
  const debug = urlParams.get('debug') === '1';
  const [totalProductsInDb, setTotalProductsInDb] = useState(0);
  const [totalAfterFitment, setTotalAfterFitment] = useState(0);
  const [totalAfterDedup, setTotalAfterDedup] = useState(0);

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

  // Fetch and filter products based on vehicle selection
  const { data: directProducts = [] } = useQuery({
    queryKey: ['directProducts', category?.id, selectedVehicle, debug],
    queryFn: async () => {
      if (!category?.id) return [];

      // For parent categories with subcategories, don't show any products
      const subcats = await base44.entities.Category.filter({ parent_id: category.id });
      if (subcats.length > 0) {
        return [];
      }
      
      // Get all products for this category
      const allProducts = await base44.entities.Product.filter({ 
        category_id: category.id
      });

      setTotalProductsInDb(allProducts.length);

      // If no vehicle selected, return all products as-is
      if (!selectedVehicle) {
        setTotalAfterFitment(allProducts.length);
        setTotalAfterDedup(allProducts.length);
        return allProducts;
      }

      // Vehicle is selected: filter by fitment
      const fitments = await base44.entities.Fitment.list();
      
      const fitmentMatchedProducts = allProducts.filter(product => {
        const productFitments = fitments.filter(f => 
          f.SKU === product.product_code
        );

        // If no fitment data, include the product
        if (productFitments.length === 0) {
          return true;
        }

        // Check if any fitment matches the selected vehicle
        return productFitments.some(fitment => {
          const makeMatch = fitment.Make?.toLowerCase() === selectedVehicle.make?.toLowerCase();
          const modelMatch = fitment.Model?.toLowerCase() === selectedVehicle.model?.toLowerCase();
          const yearMatch = selectedVehicle.year >= fitment.YearFrom && 
                           selectedVehicle.year <= fitment.YearTo;
          const fuelMatch = !fitment.FuelType || fitment.FuelType === selectedVehicle.fuel_type;

          return makeMatch && modelMatch && yearMatch && fuelMatch;
        });
      });

      setTotalAfterFitment(fitmentMatchedProducts.length);

      // Deduplicate by part type (Euro Car Parts style)
      const partTypeMap = new Map();
      
      fitmentMatchedProducts.forEach(product => {
        // Extract part type from product name
        let partType = product.name;
        if (product.name.includes('Oil Filter')) partType = 'Oil Filter';
        else if (product.name.includes('Air Filter')) partType = 'Air Filter';
        else if (product.name.includes('Cabin Filter')) partType = 'Cabin Filter';
        // Add more part types as needed

        if (!partTypeMap.has(partType)) {
          partTypeMap.set(partType, []);
        }
        partTypeMap.get(partType).push(product);
      });

      // For each part type, select the best match
      const dedupedProducts = [];
      partTypeMap.forEach((products, partType) => {
        if (products.length === 1) {
          dedupedProducts.push(products[0]);
        } else {
          // Sort by: engine_cc match > year range specificity > updated_date
          const fitments = fitmentMatchedProducts.length > 0 ? 
            (await base44.entities.Fitment.list()) : [];

          const scoredProducts = products.map(prod => {
            const prodFitments = fitments.filter(f => f.SKU === prod.product_code);
            const engineMatch = prodFitments.some(f => 
              f.Engine?.toLowerCase() === selectedVehicle.engine_cc?.toString()
            ) ? 1 : 0;
            const yearRangeScore = prodFitments.length > 0 ? 
              Math.max(...prodFitments.map(f => (f.YearTo - f.YearFrom) * -1)) : 0;
            
            return { product: prod, score: (engineMatch * 1000) + yearRangeScore };
          });

          scoredProducts.sort((a, b) => b.score - a.score);
          dedupedProducts.push(scoredProducts[0].product);
        }
      });

      setTotalAfterDedup(dedupedProducts.length);

      return dedupedProducts;
    },
    enabled: !!category?.id
  });

  const handleAddToCart = (product) => {
    // If no vehicle selected and this is a fitment-based category, show modal
    if (!selectedVehicle && category?.slug === 'service-parts-car') {
      setFitmentModalProduct(product);
      setShowFitmentModal(true);
      return;
    }
    
    addToCartMutation.mutate(product);
  };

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
        quantity: 1,
        unchecked_fitment: !selectedVehicle
      });
    },
    onSuccess: () => {
      setShowFitmentModal(false);
      queryClient.invalidateQueries({ queryKey: ['cartItems'] });
    }
  });

  const categoryName = category?.name || 'Category';
  const hasSubcategories = subCategories.length > 0;
  const hasDirectProducts = directProducts.length > 0;
  const isSubcategoryPage = category?.parent_id;
  const isServiceParts = category?.slug === 'service-parts-car';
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
          <p className="text-xs font-semibold text-yellow-900 mb-2">🔍 DEBUG INFO</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs font-mono">
            <div><span className="text-yellow-700">Category:</span> <strong>{category?.slug}</strong></div>
            <div><span className="text-yellow-700">Total in DB:</span> <strong>{totalProductsInDb}</strong></div>
            <div><span className="text-yellow-700">After Fitment:</span> <strong>{totalAfterFitment}</strong></div>
            <div><span className="text-yellow-700">After Dedup:</span> <strong>{totalAfterDedup}</strong></div>
            <div className="md:col-span-4"><span className="text-yellow-700">Vehicle:</span> <strong>{selectedVehicle ? `${selectedVehicle.make} ${selectedVehicle.model} (${selectedVehicle.year})` : 'None selected'}</strong></div>
          </div>
        </div>
      )}

      <div className="px-4 pb-5 space-y-3">
        {/* Vehicle Selection Banner */}
        {isServiceParts && !selectedVehicle && (
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-blue-900 text-sm">Select your vehicle for exact fit</p>
                <p className="text-xs text-blue-700 mt-1">Choose the right parts matched to your car specifications.</p>
              </div>
            </div>
            <Button
              onClick={() => navigate(createPageUrl('VehicleSelection'))}
              className="w-full mt-3 bg-blue-600 hover:bg-blue-700 text-white text-sm"
            >
              Enter Registration Number
            </Button>
          </div>
        )}

        {/* Vehicle Selected Banner */}
        {isServiceParts && selectedVehicle && (
          <div className="bg-gradient-to-r from-green-50 to-green-100 border border-green-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-green-900 text-sm">Showing compatible parts</p>
                <p className="text-xs text-green-700 mt-1">{selectedVehicle.make} {selectedVehicle.model} ({selectedVehicle.year})</p>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() => navigate(createPageUrl('VehicleSelection'))}
              className="w-full mt-3 text-sm border-green-300 hover:bg-green-50"
            >
              Change Vehicle
            </Button>
          </div>
        )}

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



        {/* No Products Message */}
        {!hasSubcategories && !needsVehicle && !hasDirectProducts && (
          <div className="bg-white rounded-xl p-6 text-center">
            <p className="text-[#6B6B6B]">No products available</p>
          </div>
        )}

        {/* Show Products */}
        {!hasSubcategories && hasDirectProducts && (
          <div className="space-y-3">
            {directProducts.map((product) => {
              const isFitmentChecked = selectedVehicle && isServiceParts;
              return (
                <div key={product.id}>
                  {!isFitmentChecked && isServiceParts && (
                    <div className="flex items-center gap-2 mb-2 text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded-lg">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>Fitment not checked</span>
                    </div>
                  )}
                  <ProductCard 
                    product={product}
                    variant="list"
                    onAddToCart={(p) => handleAddToCart(p)}
                    showFitment={isFitmentChecked}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Vehicle Required Dialog */}
      <VehicleRequiredDialog 
        open={showVehicleDialog} 
        onOpenChange={setShowVehicleDialog}
      />

      {/* Fitment Required Modal */}
      <FitmentRequiredModal
        open={showFitmentModal}
        onOpenChange={setShowFitmentModal}
        product={fitmentModalProduct}
        onContinue={() => {
          if (fitmentModalProduct) {
            addToCartMutation.mutate(fitmentModalProduct);
          }
        }}
        onSelectVehicle={() => {
          navigate(createPageUrl('VehicleSelection'));
          setShowFitmentModal(false);
        }}
      />
    </div>
  );
}