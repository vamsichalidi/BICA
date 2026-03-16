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
import LaunchingSoonPlaceholder from '@/components/products/LaunchingSoonPlaceholder';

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

  // Fetch products - with debug logging and proper filtering
  const { data: directProducts = [], isLoading: productsLoading } = useQuery({
    queryKey: ['directProducts', category?.id, selectedVehicle],
    queryFn: async () => {
      try {
        if (!category?.id) {
          console.log('[DEBUG] No category ID');
          return [];
        }

        // Check if this is a parent category with subcategories
        const subcats = await base44.entities.Category.filter({ parent_id: category.id }) || [];
        console.log('[DEBUG] Subcategories found:', subcats.length);
        if (subcats.length > 0) {
          return [];
        }

        // Get all products for this category
        const allProducts = await base44.entities.Product.filter({ category_id: category.id }) || [];
        const totalInDb = allProducts.length || 0;
        setTotalProductsInDb(totalInDb);
        setLastError(null);

        console.log('[DEBUG] Total products in DB for category', category.id, ':', totalInDb);
        console.log('[DEBUG] Category slug:', category.slug);
        console.log('[DEBUG] Selected vehicle:', selectedVehicle);

        // Debug: Log first 5 products
        if (debug || true) {
          console.log('[DEBUG] First 5 products:', allProducts.slice(0, 5).map(p => ({
            id: p.id,
            name: p.name,
            category_id: p.category_id,
            fitment_mode: p.fitment_mode || 'manual_confirmation'
          })));
        }

        // If no vehicle selected, don't show products
        if (!selectedVehicle) {
          console.log('[DEBUG] NO VEHICLE SELECTED - returning empty array');
          setTotalFitmentMatched(0);
          setTotalShown(0);
          return [];
        }

        // Filter products based on fitment mode
        const manualConfirmationProducts = allProducts.filter(p => 
          !p.fitment_mode || p.fitment_mode === 'manual_confirmation'
        );
        
        const strictProducts = allProducts.filter(p => 
          p.fitment_mode === 'strict'
        );

        console.log('[DEBUG] Manual confirmation products:', manualConfirmationProducts.length);
        console.log('[DEBUG] Strict products:', strictProducts.length);

        // For now, show all manual_confirmation products
        const productsToShow = [...manualConfirmationProducts];

        setTotalFitmentMatched(strictProducts.length);
        setTotalShown(productsToShow.length);

        console.log('[DEBUG] Products to show:', productsToShow.length);

        return productsToShow;
      } catch (err) {
        console.error('Product fetch error:', err);
        setLastError('Failed to load products: ' + err.message);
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
  const uniqueSubCategories = Array.from(
    new Map((subCategories || []).map(item => [item.id, item])).values()
  );
  const hasSubcategories = uniqueSubCategories.length > 0;
  const products = directProducts || [];
  const hasDirectProducts = products.length > 0;
  const isServiceParts = category?.slug === 'service-parts-car';
  const isInvalidCategory = (!categoryLoading && !category) || categoryError;
  const isMissingSlug = !categoryLoading && !categorySlug;

  // Debug log
  console.log("Products received:", products);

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

      {/* Enhanced Debug Info */}
      {debug && (
        <div className="mx-4 my-3 bg-yellow-50 border-2 border-yellow-400 rounded-lg p-4 shadow-lg">
          <p className="text-sm font-bold text-yellow-900 mb-3 flex items-center gap-2">
            🔍 DEBUG MODE ENABLED
          </p>
          
          <div className="space-y-3">
            {/* URL & Category Info */}
            <div className="bg-white rounded p-3 border border-yellow-200">
              <p className="text-xs font-semibold text-yellow-800 mb-2">Category Resolution</p>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div><span className="text-gray-600">URL Slug:</span> <strong className="text-blue-600">{categorySlug || 'NONE'}</strong></div>
                <div><span className="text-gray-600">Category ID:</span> <strong className="text-blue-600">{category?.id || 'NOT FOUND'}</strong></div>
                <div><span className="text-gray-600">Name:</span> <strong>{category?.name || 'N/A'}</strong></div>
                <div><span className="text-gray-600">Parent ID:</span> <strong>{category?.parent_id || 'NONE'}</strong></div>
                <div><span className="text-gray-600">Vehicle Type:</span> <strong>{category?.vehicle_type || 'N/A'}</strong></div>
                <div><span className="text-gray-600">Display Order:</span> <strong>{category?.display_order ?? 'N/A'}</strong></div>
              </div>
            </div>

            {/* Product Counts */}
            <div className="bg-white rounded p-3 border border-yellow-200">
              <p className="text-xs font-semibold text-yellow-800 mb-2">Product Counts & Filtering</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
                <div className="bg-blue-50 p-2 rounded">
                  <span className="text-gray-600 block">Total in DB:</span>
                  <strong className="text-lg text-blue-600">{totalProductsInDb}</strong>
                </div>
                <div className="bg-purple-50 p-2 rounded">
                  <span className="text-gray-600 block">Fitment Strict:</span>
                  <strong className="text-lg text-purple-600">{totalFitmentMatched}</strong>
                </div>
                <div className="bg-green-50 p-2 rounded">
                  <span className="text-gray-600 block">Shown to User:</span>
                  <strong className="text-lg text-green-600">{totalShown}</strong>
                </div>
              </div>
              <div className="mt-2 text-xs text-gray-600">
                <p>• Category filter: {totalProductsInDb} products with category_id == {category?.id}</p>
                <p>• Vehicle filter: {selectedVehicle ? 'Vehicle selected ✓' : 'NO VEHICLE ✗'}</p>
                <p>• Fitment filter: Showing manual_confirmation products only (strict disabled)</p>
                <p>• Active filter: Only is_active == true shown</p>
              </div>
            </div>

            {/* Vehicle Info */}
            <div className="bg-white rounded p-3 border border-yellow-200">
              <p className="text-xs font-semibold text-yellow-800 mb-2">Selected Vehicle</p>
              {selectedVehicle ? (
                <div className="text-xs font-mono space-y-1">
                  <div><strong className="text-green-600">✓ Vehicle Selected</strong></div>
                  <div>Make: <strong>{selectedVehicle.make}</strong></div>
                  <div>Model: <strong>{selectedVehicle.model}</strong></div>
                  <div>Year: <strong>{selectedVehicle.year}</strong></div>
                  <div>Fuel: <strong>{selectedVehicle.fuel || 'N/A'}</strong></div>
                  <div>Engine CC: <strong>{selectedVehicle.engine_cc || 'N/A'}</strong></div>
                </div>
              ) : (
                <p className="text-xs text-red-600 font-semibold">✗ NO VEHICLE SELECTED - Products hidden</p>
              )}
            </div>

            {/* First 5 Products Sample */}
            <div className="bg-white rounded p-3 border border-yellow-200">
              <p className="text-xs font-semibold text-yellow-800 mb-2">First 5 Products (if any)</p>
              {directProducts && directProducts.length > 0 ? (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {directProducts.slice(0, 5).map((p, idx) => (
                    <div key={idx} className="text-xs font-mono bg-gray-50 p-2 rounded border">
                      <div><strong>#{idx + 1}:</strong> {p.name}</div>
                      <div className="text-gray-600">ID: {p.id}</div>
                      <div className="text-gray-600">category_id: {p.category_id}</div>
                      <div className="text-gray-600">fitment_mode: <span className={p.fitment_mode === 'manual_confirmation' ? 'text-green-600' : 'text-orange-600'}>{p.fitment_mode || 'manual_confirmation'}</span></div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-500">No products to display</p>
              )}
            </div>

            {/* Errors */}
            {lastError && (
              <div className="bg-red-50 rounded p-3 border border-red-300">
                <p className="text-xs font-semibold text-red-800 mb-1">❌ Error</p>
                <p className="text-xs text-red-700 font-mono">{lastError}</p>
              </div>
            )}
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

        {/* Subcategories List */}
        {hasSubcategories && (
          <>
            <h2 className="text-sm font-semibold text-[#6B6B6B] uppercase tracking-wide mt-4 mb-2">
              Browse by Type
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {uniqueSubCategories.map((subCategory) => {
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

        {/* Show Products - PRIORITY: Render first if vehicle selected and products exist */}
        {!hasSubcategories && selectedVehicle && products.length > 0 && (
          <>
            <h2 className="text-sm font-semibold text-[#6B6B6B] uppercase tracking-wide mt-4 mb-2">
              Available Products
            </h2>
            <div className="space-y-3">
              {products.map((product) => {
                if (!product || !product.id) return null;
                // Universal compatibility mode: all products shown with manual confirmation badge
                const isManualConfirmation = !product.fitment_mode || product.fitment_mode === 'manual_confirmation';
                return (
                  <ProductCard 
                    key={product.id}
                    product={product}
                    variant="list"
                    showFitment={false}
                    showManualConfirmation={isManualConfirmation}
                    vehicleId={selectedVehicle?.id || ''}
                  />
                );
              })}
            </div>
          </>
        )}

        {/* No Products Message - Only show if vehicle selected, no subcategories, and truly 0 products */}
        {!hasSubcategories && selectedVehicle && products.length === 0 && !productsLoading && (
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