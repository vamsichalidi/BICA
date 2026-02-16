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

const STRICT_FITMENT_MODE = true; // Euro Car Parts behavior: only show compatible products

export default function SubCategories() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { selectedVehicle } = useVehicle();
  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [showFitmentModal, setShowFitmentModal] = useState(false);
  const [fitmentModalProduct, setFitmentModalProduct] = useState(null);
  const [lastError, setLastError] = useState(null);
  
  const urlParams = new URLSearchParams(window.location.search);
  const categorySlug = urlParams.get('slug') || '';
  const debug = urlParams.get('debug') === '1';
  const [totalProductsInDb, setTotalProductsInDb] = useState(0);
  const [totalFitmentMatched, setTotalFitmentMatched] = useState(0);
  const [totalShown, setTotalShown] = useState(0);

  const { data: category, isLoading: categoryLoading, isError: categoryError } = useQuery({
    queryKey: ['category', categorySlug],
    queryFn: async () => {
      try {
        if (!categorySlug) return null;
        const categories = await base44.entities.Category.filter({ slug: categorySlug });
        return categories?.[0] || null;
      } catch (err) {
        console.error('Category lookup error:', err);
        setLastError('Failed to load category');
        throw err;
      }
    },
  });

  const { data: subCategories = [] } = useQuery({
    queryKey: ['subCategories', category?.id],
    queryFn: async () => {
      try {
        if (!category?.id) return [];
        const subs = await base44.entities.Category.filter({ parent_id: category.id });
        return subs || [];
      } catch (err) {
        console.error('Subcategories lookup error:', err);
        return [];
      }
    },
    enabled: !!category?.id
  });

  // Fetch and filter products based on vehicle selection
  const { data: directProducts = [] } = useQuery({
    queryKey: ['directProducts', category?.id, selectedVehicle],
    queryFn: async () => {
      try {
        if (!category?.id) return [];

        // Check if this is a parent category with subcategories
        const subcats = await base44.entities.Category.filter({ parent_id: category.id }) || [];
        if (subcats.length > 0) {
          return [];
        }
        
        // Get all products for this category
        const allProducts = await base44.entities.Product.filter({ category_id: category.id }) || [];
        setTotalProductsInDb(allProducts.length || 0);
        setLastError(null);

        // If no vehicle selected, show modal forcing selection
        if (!selectedVehicle) {
          setTotalFitmentMatched(0);
          setTotalShown(0);
          return [];
        }

        // Vehicle is selected: separate by fitment mode
        const manualConfirmationProducts = (allProducts || []).filter(p => 
          !p.fitment_mode || p.fitment_mode === 'manual_confirmation'
        );
        
        const strictProducts = (allProducts || []).filter(p => 
          p.fitment_mode === 'strict'
        );

        // For strict products, apply fitment filtering
        let strictMatchedProducts = [];
        if (strictProducts.length > 0) {
          try {
            const fitments = await base44.entities.Fitment.list() || [];
            strictMatchedProducts = strictProducts.filter(product => {
              if (!product || !product.id) return false;
              const productFitments = (fitments || []).filter(f => f?.product_id === product.id);

              if (!productFitments || productFitments.length === 0) return false;

              return productFitments.some(fitment => {
                if (!fitment || !selectedVehicle) return false;
                const makeMatch = fitment.make?.toLowerCase() === selectedVehicle.make?.toLowerCase();
                const modelMatch = fitment.model?.toLowerCase() === selectedVehicle.model?.toLowerCase();
                const yearMatch = selectedVehicle.year >= fitment.year_from && selectedVehicle.year <= fitment.year_to;
                const fuelMatch = !fitment.fuel || fitment.fuel?.toLowerCase() === (selectedVehicle.fuel || selectedVehicle.fuel_type)?.toLowerCase();
                const engineMatch = !fitment.engine_cc || fitment.engine_cc === selectedVehicle.engine_cc;
                return makeMatch && modelMatch && yearMatch && fuelMatch && engineMatch;
              });
            });
          } catch (err) {
            console.warn('Fitment lookup failed:', err);
            setLastError('Fitment data unavailable for strict mode products');
          }
        }

        // Combine: manual_confirmation (all) + strict (filtered)
        const allProductsToShow = [...manualConfirmationProducts, ...strictMatchedProducts];
        
        setTotalFitmentMatched(strictMatchedProducts?.length || 0);
        setTotalShown(allProductsToShow?.length || 0);

        return allProductsToShow;
      } catch (err) {
        console.error('Product fetch error:', err);
        setLastError('Failed to load products');
        return [];
      }
    },
    enabled: !!category?.id
  });

  const handleAddToCart = (product) => {
    // If no vehicle selected and this is a service parts category, show vehicle selection modal
    if (!selectedVehicle && isServiceParts) {
      setShowVehicleModal(true);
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
      
      const isManualConfirmation = !product.fitment_mode || product.fitment_mode === 'manual_confirmation';
      
      return base44.entities.CartItem.create({
        product_id: product.id,
        product_name: product.name,
        product_image: product.image_url,
        price: product.price,
        quantity: 1,
        vehicle_details: selectedVehicle ? {
          make: selectedVehicle.make,
          model: selectedVehicle.model,
          year: selectedVehicle.year,
          fuel: selectedVehicle.fuel,
          engine_cc: selectedVehicle.engine_cc
        } : null,
        requires_manual_confirmation: isManualConfirmation
      });
    },
    onSuccess: () => {
      setShowFitmentModal(false);
      queryClient.invalidateQueries({ queryKey: ['cartItems'] });
    }
  });

  const categoryName = category?.name || 'Category';
  const hasSubcategories = (subCategories || []).length > 0;
  const hasDirectProducts = (directProducts || []).length > 0;
  const isServiceParts = category?.slug === 'service-parts-car';
  const isInvalidCategory = (!categoryLoading && !category) || categoryError;
  const isMissingSlug = !categoryLoading && !categorySlug;

  if (isMissingSlug) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="Categories" showBack={true} />
        <div className="px-4 lg:px-6 py-8 max-w-7xl mx-auto">
          <div className="bg-white rounded-xl p-8 text-center space-y-4">
            <p className="text-[#1A1A1A] font-semibold text-lg">No category specified</p>
            <p className="text-[#6B6B6B]">Please select a category to browse products.</p>
            <Button onClick={() => navigate(createPageUrl('Categories'))} className="bg-[#003A70] hover:bg-[#002855]">
              Browse Categories
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (isInvalidCategory) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="Category Not Found" showBack={true} />
        <div className="px-4 lg:px-6 py-8 max-w-7xl mx-auto">
          <div className="bg-white rounded-xl p-8 text-center space-y-4">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-2" />
            <p className="text-[#1A1A1A] font-semibold text-lg">Category doesn't exist</p>
            <p className="text-[#6B6B6B]">The category "{categorySlug}" could not be found or failed to load.</p>
            <Button onClick={() => navigate(createPageUrl('Categories'))} className="bg-[#003A70] hover:bg-[#002855]">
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

      {/* Debug Info */}
      {debug && (
        <div className="mx-4 my-3 bg-yellow-50 border border-yellow-300 rounded-lg p-4">
          <p className="text-xs font-semibold text-yellow-900 mb-2">🔍 DEBUG MODE</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs font-mono space-y-1">
            <div><span className="text-yellow-700">Slug:</span> <strong>{categorySlug || 'none'}</strong></div>
            <div><span className="text-yellow-700">Category ID:</span> <strong>{category?.id || 'not found'}</strong></div>
            <div><span className="text-yellow-700">Category Name:</span> <strong>{category?.name || 'none'}</strong></div>
            <div><span className="text-yellow-700">Total in DB:</span> <strong>{totalProductsInDb}</strong></div>
            <div><span className="text-yellow-700">Fitment Matched:</span> <strong>{totalFitmentMatched}</strong></div>
            <div><span className="text-yellow-700">Shown:</span> <strong>{totalShown}</strong></div>
            <div><span className="text-yellow-700">Strict Mode:</span> <strong>{STRICT_FITMENT_MODE ? 'ON' : 'OFF'}</strong></div>
            <div className="md:col-span-4"><span className="text-yellow-700">Selected Vehicle:</span> <strong>{selectedVehicle ? `${selectedVehicle.make} ${selectedVehicle.model} (${selectedVehicle.year})` : 'none'}</strong></div>
            {lastError && <div className="md:col-span-4 text-red-600"><span className="text-yellow-700">Error:</span> <strong>{lastError}</strong></div>}
          </div>
        </div>
      )}

      {/* Error Banner */}
      {lastError && !debug && (
        <div className="mx-4 my-3 bg-amber-50 border border-amber-300 rounded-lg p-3 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-700">{lastError}</p>
        </div>
      )}

      <div className="px-4 pb-5 space-y-3">
        {/* Vehicle Required Gate - Euro Car Parts Style */}
        {!selectedVehicle && !hasSubcategories && (
          <div className="flex items-center justify-center min-h-[50vh]">
            <div className="bg-white rounded-xl p-8 text-center max-w-md mx-auto shadow-lg">
              <div className="w-16 h-16 bg-[#FFD100] rounded-full flex items-center justify-center mx-auto mb-4">
                <Car className="w-8 h-8 text-[#003A70]" />
              </div>
              <h2 className="text-xl font-bold text-[#1A1A1A] mb-2">
                Enter your car registration number to see compatible parts
              </h2>
              <p className="text-sm text-[#6B6B6B] mb-6">
                We'll show you parts that fit your specific vehicle
              </p>
              <Button
                onClick={() => navigate(createPageUrl('VehicleSelection'))}
                className="w-full bg-[#003A70] hover:bg-[#002855] text-white h-12"
              >
                Enter Registration Number
              </Button>
            </div>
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
                    to={createPageUrl('SubCategories') + `?slug=${subCategory.slug}`}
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



        {/* No Products Message - Only show if vehicle selected and truly 0 products */}
        {!hasSubcategories && !hasDirectProducts && selectedVehicle && (
          <div className="bg-white rounded-xl p-8 text-center space-y-3">
            <p className="text-[#1A1A1A] font-semibold text-lg">No products in this category</p>
            <p className="text-[#6B6B6B]">There are currently no products available in {categoryName}</p>
            <Button
              onClick={() => navigate(createPageUrl('Categories'))}
              className="bg-[#003A70] hover:bg-[#002855] mt-4"
            >
              Browse Other Categories
            </Button>
          </div>
        )}

        {/* Show Products - Only if vehicle selected */}
        {!hasSubcategories && hasDirectProducts && selectedVehicle && (
          <div className="space-y-3">
            {(directProducts || []).map((product) => {
              if (!product || !product.id) return null;
              const isStrictMode = product.fitment_mode === 'strict';
              const isManualConfirmation = !product.fitment_mode || product.fitment_mode === 'manual_confirmation';
              return (
                <ProductCard 
                  key={product.id}
                  product={product}
                  variant="list"
                  onAddToCart={(p) => handleAddToCart(p)}
                  showFitment={isStrictMode}
                  showManualConfirmation={isManualConfirmation}
                />
              );
            })}
          </div>
        )}
      </div>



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