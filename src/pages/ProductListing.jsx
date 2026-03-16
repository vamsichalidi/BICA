import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { SlidersHorizontal, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import TopHeader from '@/components/navigation/TopHeader';
import SearchBar from '@/components/search/SearchBar';
import Breadcrumb from '@/components/ui/Breadcrumb';
import ProductCard from '@/components/products/ProductCard';
import FilterDrawer from '@/components/products/FilterDrawer';
import VehicleRequiredDialog from '@/components/vehicle/VehicleRequiredDialog';
import { useVehicle } from '@/components/vehicle/VehicleContext';
import { createPageUrl } from '@/utils';
import VehicleLoader from '@/components/loading/VehicleLoader';
import LaunchingSoonPlaceholder from '@/components/products/LaunchingSoonPlaceholder';
import { ProductCardSkeleton } from '@/components/loading/ProductCardSkeleton';

const MOCK_PRODUCTS = [
  { id: '1', name: 'Premium Brake Pads Set - Front', brand: 'Brembo', price: 45.99, original_price: 59.99, image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=300&fit=crop', stock_quantity: 15 },
  { id: '2', name: 'Performance Brake Discs Pair', brand: 'TRW', price: 89.99, image_url: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=300&h=300&fit=crop', stock_quantity: 8 },
  { id: '3', name: 'Brake Caliper Assembly - Right', brand: 'ATE', price: 124.99, original_price: 149.99, image_url: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=300&h=300&fit=crop', stock_quantity: 5 },
  { id: '4', name: 'Brake Pad Wear Sensor', brand: 'Bosch', price: 12.99, image_url: 'https://images.unsplash.com/photo-1620714223084-8fcacc6dfd8d?w=300&h=300&fit=crop', stock_quantity: 25 },
  { id: '5', name: 'Brake Fluid DOT 4 - 1L', brand: 'Castrol', price: 8.99, image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=300&fit=crop', stock_quantity: 50 },
  { id: '6', name: 'Handbrake Cable', brand: 'Febi', price: 24.99, original_price: 32.99, image_url: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=300&h=300&fit=crop', stock_quantity: 12 },
];

export default function ProductListing() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { selectedVehicle } = useVehicle();
  const [showVehicleDialog, setShowVehicleDialog] = useState(false);
  
  const urlParams = new URLSearchParams(window.location.search);
  const categoryId = urlParams.get('category');
  const subcategoryId = urlParams.get('subcategory');
  const searchQuery = urlParams.get('search');

  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    brands: [],
    priceRange: [0, 5000],
    inStock: false,
    onSale: false,
  });
  const [sortBy, setSortBy] = useState('relevance');

  const vehicleType = localStorage.getItem('vehicleType') || 'car';

  // Check if parts page requires vehicle selection
  React.useEffect(() => {
    const isParts = categoryId || subcategoryId;
    if (isParts && !selectedVehicle) {
      setShowVehicleDialog(true);
    }
  }, [categoryId, subcategoryId, selectedVehicle]);

  const urlDebug = urlParams.get('debug') === '1';
  const [debugInfo, setDebugInfo] = React.useState({});

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products', categoryId, subcategoryId, searchQuery, selectedVehicle],
    queryFn: async () => {
      const debug = {};
      
      // DIAGNOSTIC: Total product count
      const allProductsInDb = await base44.entities.Product.list();
      debug.totalInDb = allProductsInDb.length;
      debug.categoryId = categoryId;
      debug.subcategoryId = subcategoryId;
      debug.selectedVehicle = selectedVehicle ? `${selectedVehicle.make} ${selectedVehicle.model} (${selectedVehicle.year})` : 'none';
      
      let query = {};
      
      if (subcategoryId) {
        query.category_id = subcategoryId;
      } else if (categoryId) {
        const subcats = await base44.entities.Category.filter({ parent_id: categoryId });
        if (subcats.length > 0) {
          const subcategoryProducts = await Promise.all(
            subcats.map(subcat => base44.entities.Product.filter({ ...query, category_id: subcat.id }))
          );
          let allProducts = subcategoryProducts.flat();
          debug.beforeFitment = allProducts.length;
          
          // Filter by fitment if vehicle selected
          if (selectedVehicle) {
            const fitments = await base44.entities.Fitment.list();
            const uniqueProducts = new Map();
            allProducts = allProducts.filter(product => {
              const productFitments = fitments.filter(f => f.product_id === product.id);
              if (productFitments.length === 0) return false;
              
              const hasMatch = productFitments.some(fitment => {
                const makeMatch = fitment.make?.toLowerCase() === selectedVehicle.make?.toLowerCase();
                const modelMatch = fitment.model?.toLowerCase() === selectedVehicle.model?.toLowerCase();
                const yearMatch = selectedVehicle.year >= fitment.year_from && selectedVehicle.year <= fitment.year_to;
                const fuelMatch = !fitment.fuel || fitment.fuel?.toLowerCase() === (selectedVehicle.fuel || selectedVehicle.fuel_type)?.toLowerCase();
                const engineMatch = !fitment.engine_cc || fitment.engine_cc === selectedVehicle.engine_cc;
                return makeMatch && modelMatch && yearMatch && fuelMatch && engineMatch;
              });
              
              if (hasMatch && !uniqueProducts.has(product.id)) {
                uniqueProducts.set(product.id, product);
                return true;
              }
              return false;
            });
            debug.matchedFitments = allProducts.length;
          }
          debug.returned = allProducts.length;
          setDebugInfo(debug);
          return allProducts;
        } else {
          query.category_id = categoryId;
        }
      }
      
      let allProducts = await base44.entities.Product.filter(query);
      debug.beforeFitment = allProducts.length;

       // Filter by fitment if vehicle selected and parts page
       if (selectedVehicle && (categoryId || subcategoryId)) {
         const fitments = await base44.entities.Fitment.list();
         
         // Separate by fitment mode
         const manualProducts = allProducts.filter(p => !p.fitment_mode || p.fitment_mode === 'manual_confirmation');
         const strictProducts = allProducts.filter(p => p.fitment_mode === 'strict');
         
         // Filter only strict products
         const uniqueProducts = new Map();
         const strictMatched = strictProducts.filter(product => {
           const productFitments = fitments.filter(f => f.product_id === product.id);
           if (productFitments.length === 0) return false;
           
           const hasMatch = productFitments.some(fitment => {
             const makeMatch = fitment.make?.toLowerCase() === selectedVehicle.make?.toLowerCase();
             const modelMatch = fitment.model?.toLowerCase() === selectedVehicle.model?.toLowerCase();
             const yearMatch = selectedVehicle.year >= fitment.year_from && selectedVehicle.year <= fitment.year_to;
             const fuelMatch = !fitment.fuel || fitment.fuel?.toLowerCase() === (selectedVehicle.fuel || selectedVehicle.fuel_type)?.toLowerCase();
             const engineMatch = !fitment.engine_cc || fitment.engine_cc === selectedVehicle.engine_cc;
             return makeMatch && modelMatch && yearMatch && fuelMatch && engineMatch;
           });
           
           if (hasMatch && !uniqueProducts.has(product.id)) {
             uniqueProducts.set(product.id, product);
             return true;
           }
           return false;
         });
         
         // Combine: manual products (all) + strict products (filtered)
         allProducts = [...manualProducts, ...strictMatched];
         debug.matchedFitments = strictMatched.length;
       }

       debug.returned = allProducts.length;
       setDebugInfo(debug);
       return allProducts;
    },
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

  // Apply filters and sorting
  let filteredProducts = [...products];
  
  if (filters.brands.length > 0) {
    filteredProducts = filteredProducts.filter(p => filters.brands.includes(p.brand));
  }
  if (filters.inStock) {
    filteredProducts = filteredProducts.filter(p => (p.stock_quantity || 0) > 0);
  }
  if (filters.onSale) {
    filteredProducts = filteredProducts.filter(p => p.original_price && p.original_price > p.price);
  }
  filteredProducts = filteredProducts.filter(p => 
    p.price >= filters.priceRange[0] && p.price <= filters.priceRange[1]
  );

  // Sort
  switch (sortBy) {
    case 'price-low':
      filteredProducts.sort((a, b) => a.price - b.price);
      break;
    case 'price-high':
      filteredProducts.sort((a, b) => b.price - a.price);
      break;
    case 'name':
      filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
      break;
  }

  const pageTitle = searchQuery ? `Results for "${searchQuery}"` : 'Products';
  const isMissingParams = !categoryId && !subcategoryId && !searchQuery;

  if (isMissingParams) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="Invalid Request" showBack={true} />
        <div className="px-4 lg:px-6 py-8 max-w-7xl mx-auto">
          <div className="bg-white rounded-xl p-8 text-center">
            <p className="text-red-600 font-semibold">No category or search query provided</p>
            <p className="text-[#6B6B6B] mt-2">Please select a category or use the search bar.</p>
            <Button onClick={() => navigate(createPageUrl('Categories'))} className="mt-4 bg-[#003A70] hover:bg-[#002855]">
              Browse Categories
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title={pageTitle} showBack={true} />

      {/* Search */}
      <div className="bg-[#003A70] px-4 lg:px-6 pb-5 pt-2">
        <div className="max-w-2xl mx-auto">
          <SearchBar placeholder="Search products..." />
        </div>
      </div>

      <div className="px-4 lg:px-6 max-w-7xl mx-auto">
        <Breadcrumb 
          items={[
            { label: 'Categories', href: createPageUrl('Categories') },
            { label: pageTitle }
          ]}
        />
      </div>

      {/* Debug Panel */}
      {urlDebug && (
        <div className="mx-4 my-3 bg-yellow-50 border border-yellow-300 rounded-lg p-4">
          <p className="text-xs font-semibold text-yellow-900 mb-2">🔍 DEBUG MODE</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs font-mono">
            <div><span className="text-yellow-700">Selected Vehicle:</span> <strong>{debugInfo.selectedVehicle}</strong></div>
            <div><span className="text-yellow-700">Category ID:</span> <strong>{debugInfo.categoryId || 'none'}</strong></div>
            <div><span className="text-yellow-700">Subcategory ID:</span> <strong>{debugInfo.subcategoryId || 'none'}</strong></div>
            <div><span className="text-yellow-700">Total in DB:</span> <strong>{debugInfo.totalInDb}</strong></div>
            <div><span className="text-yellow-700">Before Fitment:</span> <strong>{debugInfo.beforeFitment}</strong></div>
            <div><span className="text-yellow-700">Matched Fitments:</span> <strong>{debugInfo.matchedFitments}</strong></div>
            <div className="md:col-span-3"><span className="text-yellow-700">Returned:</span> <strong>{debugInfo.returned}</strong></div>
          </div>
        </div>
      )}

      {/* Filter & Sort Bar */}
      <div className="px-4 pb-4">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() => setShowFilters(true)}
            className="flex-1 h-11 bg-white border-gray-200 text-[#1A1A1A] font-medium"
          >
            <SlidersHorizontal className="w-4 h-4 mr-2" />
            Filters
            {(filters.brands.length > 0 || filters.inStock || filters.onSale) && (
              <span className="ml-2 w-5 h-5 rounded-full bg-[#003A70] text-white text-xs flex items-center justify-center">
                {filters.brands.length + (filters.inStock ? 1 : 0) + (filters.onSale ? 1 : 0)}
              </span>
            )}
          </Button>
          
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="flex-1 h-11 bg-white border-gray-200">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="relevance">Relevance</SelectItem>
              <SelectItem value="price-low">Price: Low to High</SelectItem>
              <SelectItem value="price-high">Price: High to Low</SelectItem>
              <SelectItem value="name">Name A-Z</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Results Count */}
        <p className="text-sm text-[#6B6B6B] mt-3">
          {filteredProducts.length} products found
        </p>
      </div>

      {/* Products List */}
      <div className="px-4 max-w-7xl mx-auto pb-6">
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center space-y-4">
            <p className="text-[#1A1A1A] font-semibold text-lg">No products found</p>
            {selectedVehicle ? (
              <>
                <p className="text-[#6B6B6B]">We couldn't find parts that fit your {selectedVehicle.make} {selectedVehicle.model} ({selectedVehicle.year})</p>
                <Button
                  onClick={() => navigate(createPageUrl('VehicleSelection'))}
                  className="bg-[#003A70] hover:bg-[#002855]"
                >
                  Change Vehicle
                </Button>
              </>
            ) : (
              <>
                <p className="text-[#6B6B6B]">No products available in this category</p>
                <Button
                  onClick={() => navigate(createPageUrl('Categories'))}
                  className="bg-[#003A70] hover:bg-[#002855]"
                >
                  Browse Categories
                </Button>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredProducts.map((product) => (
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

      {/* Filter Drawer */}
      <FilterDrawer
        open={showFilters}
        onClose={() => setShowFilters(false)}
        filters={filters}
        onApplyFilters={setFilters}
      />

      {/* Vehicle Required Dialog */}
      <VehicleRequiredDialog 
        open={showVehicleDialog} 
        onOpenChange={setShowVehicleDialog}
      />
    </div>
  );
}