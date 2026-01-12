import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { SlidersHorizontal, ChevronDown, Loader2 } from 'lucide-react';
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
import { createPageUrl } from '@/utils';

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
  const urlParams = new URLSearchParams(window.location.search);
  const categoryId = urlParams.get('category');
  const subcategoryId = urlParams.get('subcategory');
  const searchQuery = urlParams.get('search');
  const vehicleType = urlParams.get('type') || localStorage.getItem('selectedVehicleType') || 'car';

  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    brands: [],
    priceRange: [0, 50000],
    inStock: false,
    onSale: false,
  });
  const [sortBy, setSortBy] = useState('relevance');

  const { data: products = MOCK_PRODUCTS, isLoading } = useQuery({
    queryKey: ['products', categoryId, subcategoryId, searchQuery, vehicleType],
    queryFn: async () => {
      let query = { is_active: true };
      if (categoryId) query.category_id = categoryId;
      if (vehicleType) query.vehicle_type = vehicleType;
      
      let results = await base44.entities.Product.filter(query);
      
      // Filter out products without required fields
      results = results.filter(product => {
        if (!product.image_url) return false;
        if (!product.price || product.price <= 0) return false;
        if (product.stock_quantity === undefined || product.stock_quantity < 0) return false;
        if (!product.compatible_vehicles || product.compatible_vehicles.length === 0) return false;
        return true;
      });
      
      return results.length > 0 ? results : MOCK_PRODUCTS;
    },
    initialData: MOCK_PRODUCTS,
  });

  const saveToWishlistMutation = useMutation({
    mutationFn: async (product) => {
      return base44.entities.WishlistItem.create({
        product_id: product.id,
        product_name: product.name,
        product_image: product.image_url,
        price: product.price
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlistItems'] });
    }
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

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title={pageTitle} showBack={true} />

      {/* Search */}
      <div className="bg-[#003A70] px-4 pb-5 pt-2">
        <SearchBar placeholder="Search products..." />
      </div>

      <div className="px-4">
        <Breadcrumb 
          items={[
            { label: 'Categories', href: createPageUrl('Categories') },
            { label: pageTitle }
          ]}
        />
      </div>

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

      {/* Products Grid */}
      <div className="px-4 pb-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-[#6B6B6B]">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredProducts.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onAddToCart={(p) => addToCartMutation.mutate(p)}
                onSave={(p) => saveToWishlistMutation.mutate(p)}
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
    </div>
  );
}