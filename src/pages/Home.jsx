import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Car, Bike, ChevronRight, Phone, Truck, Shield, RotateCcw, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import TopHeader from '@/components/navigation/TopHeader';
import SearchBar from '@/components/search/SearchBar';
import VehicleRegLookup from '@/components/vehicle/VehicleRegLookup';
import CategoryCard from '@/components/products/CategoryCard';
import OfferBanner from '@/components/home/OfferBanner';
import PopularProducts from '@/components/home/PopularProducts';
import VehicleTypeHeader from '@/components/vehicle/VehicleTypeHeader';

const CAR_CATEGORIES = [
  { id: 'service-combo-car', name: 'Service Combo', icon: 'Wrench', slug: 'service-combo', isServiceCombo: true },
  { id: '1', name: 'Brakes', icon: 'Disc', slug: 'brakes' },
  { id: '2', name: 'Batteries', icon: 'Battery', slug: 'batteries' },
  { id: '3', name: 'Engine', icon: 'Cog', slug: 'engine' },
  { id: '4', name: 'Filters', icon: 'Wind', slug: 'filters' },
  { id: '5', name: 'Lighting', icon: 'Lightbulb', slug: 'lighting' },
  { id: '6', name: 'Oils & Fluids', icon: 'Droplet', slug: 'oils-fluids' },
  { id: '7', name: 'Cooling', icon: 'ThermometerSun', slug: 'cooling' },
  { id: '8', name: 'Electrical', icon: 'Radio', slug: 'electrical' },
];

const BIKE_CATEGORIES = [
  { id: 'service-combo-bike', name: 'Service Combo', icon: 'Wrench', slug: 'service-combo', isServiceCombo: true },
  { id: 'b1', name: 'Brakes', icon: 'Disc', slug: 'brakes' },
  { id: 'b2', name: 'Batteries', icon: 'Battery', slug: 'batteries' },
  { id: 'b3', name: 'Engine', icon: 'Cog', slug: 'engine' },
  { id: 'b4', name: 'Chains', icon: 'Link', slug: 'chains' },
  { id: 'b5', name: 'Tyres', icon: 'Circle', slug: 'tyres' },
  { id: 'b6', name: 'Oils & Fluids', icon: 'Droplet', slug: 'oils-fluids' },
  { id: 'b7', name: 'Lighting', icon: 'Lightbulb', slug: 'lighting' },
  { id: 'b8', name: 'Electrical', icon: 'Radio', slug: 'electrical' },
];

const MOCK_PRODUCTS = [
  { id: '1', name: 'Premium Brake Pads Set', brand: 'Brembo', price: 45.99, original_price: 59.99, image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=300&fit=crop' },
  { id: '2', name: 'Car Battery 12V 60Ah', brand: 'Bosch', price: 89.99, image_url: 'https://images.unsplash.com/photo-1620714223084-8fcacc6dfd8d?w=300&h=300&fit=crop' },
  { id: '3', name: 'Oil Filter Premium', brand: 'Mann', price: 12.99, original_price: 16.99, image_url: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=300&h=300&fit=crop' },
  { id: '4', name: 'Air Filter Performance', brand: 'K&N', price: 34.99, image_url: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=300&h=300&fit=crop' },
];

export default function Home() {
  const queryClient = useQueryClient();
  const vehicleType = localStorage.getItem('selectedVehicleType') || 'car';
  const MOCK_CATEGORIES = vehicleType === 'bike' ? BIKE_CATEGORIES : CAR_CATEGORIES;

  const { data: categories = MOCK_CATEGORIES } = useQuery({
    queryKey: ['categories'],
    queryFn: () => base44.entities.Category.list(),
    initialData: MOCK_CATEGORIES,
  });

  const { data: products = MOCK_PRODUCTS } = useQuery({
    queryKey: ['featuredProducts'],
    queryFn: () => base44.entities.Product.filter({ is_featured: true }),
    initialData: MOCK_PRODUCTS,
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

  const displayCategories = categories.length > 0 ? categories.slice(0, 9) : MOCK_CATEGORIES;
  const displayProducts = products.length > 0 ? products : MOCK_PRODUCTS;

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      {/* Header with Logo */}
              <TopHeader showLogo={true} rightAction={<VehicleTypeHeader />} />
      
      {/* Search Section */}
      <div className="bg-[#003A70] px-4 pb-6 pt-2">
        <SearchBar placeholder="Search parts, brands..." />
      </div>

      {/* Main Content */}
      <div className="px-4 py-5 space-y-6">
        {/* Vehicle Lookup Section */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <h2 className="text-base font-bold text-[#1A1A1A] mb-3">
                          Find Parts for Your {vehicleType === 'bike' ? 'Bike' : 'Car'}
                        </h2>
          <VehicleRegLookup />
          
          <div className="flex items-center gap-2 my-3">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-[#6B6B6B]">or</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>
          
          <Link to={createPageUrl('VehicleSelection')}>
            <Button 
              variant="outline" 
              className="w-full h-12 border-[#003A70] text-[#003A70] font-semibold rounded-lg hover:bg-[#003A70]/5"
            >
              {vehicleType === 'bike' ? <Bike className="w-5 h-5 mr-2" /> : <Car className="w-5 h-5 mr-2" />}
                                Select Your {vehicleType === 'bike' ? 'Bike' : 'Vehicle'} Manually
            </Button>
          </Link>
        </div>

        {/* Service Combo - Featured Category */}
                    <Link
                      to={createPageUrl('SubCategories') + `?category=service-combo-${vehicleType}`}
                      className="block bg-[#FFD100] rounded-xl p-4 hover:shadow-lg transition-all"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-[#003A70] flex items-center justify-center">
                          <Wrench className="w-8 h-8 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-[#003A70]">Service Combo</h3>
                          <p className="text-sm text-[#003A70]/70">
                            Complete service packages for your {vehicleType === 'bike' ? 'bike' : 'car'}
                          </p>
                        </div>
                        <ChevronRight className="w-6 h-6 text-[#003A70]" />
                      </div>
                    </Link>

                    {/* Categories Grid */}
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold text-[#1A1A1A]">Shop by Category</h2>
                        <Link 
                          to={createPageUrl('Categories')}
                          className="flex items-center text-sm text-[#003A70] font-medium"
                        >
                          View All
                          <ChevronRight className="w-4 h-4" />
                        </Link>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        {displayCategories.filter(c => !c.isServiceCombo).map((category) => (
                          <CategoryCard key={category.id} category={category} />
                        ))}
                      </div>
                    </div>

        {/* Offer Banner */}
        <OfferBanner 
          title="Summer Sale"
          subtitle="Up to 40% off brake parts"
          ctaText="Shop Now"
        />

        {/* Popular Products */}
        <PopularProducts 
          products={displayProducts}
          title="Popular Products"
          onAddToCart={(product) => addToCartMutation.mutate(product)}
        />

        {/* Quick Links / Features */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#003A70]/10 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5 text-[#003A70]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1A1A1A]">Free Delivery</p>
              <p className="text-xs text-[#6B6B6B]">Orders over ₹500</p>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#003A70]/10 flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5 text-[#003A70]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1A1A1A]">Easy Returns</p>
              <p className="text-xs text-[#6B6B6B]">30 day returns</p>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#003A70]/10 flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5 text-[#003A70]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1A1A1A]">Guarantee</p>
              <p className="text-xs text-[#6B6B6B]">Quality assured</p>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#003A70]/10 flex items-center justify-center shrink-0">
              <Phone className="w-5 h-5 text-[#003A70]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1A1A1A]">Support</p>
              <p className="text-xs text-[#6B6B6B]">24/7 help</p>
            </div>
          </div>
        </div>

        {/* Footer Links */}
        <div className="bg-white rounded-xl p-4">
          <h3 className="font-semibold text-[#1A1A1A] mb-3">Quick Links</h3>
          <div className="space-y-2">
            <Link to={createPageUrl('About')} className="flex items-center justify-between py-2 text-[#6B6B6B] hover:text-[#003A70]">
              <span className="text-sm">About Us</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
            <Link to={createPageUrl('Support')} className="flex items-center justify-between py-2 text-[#6B6B6B] hover:text-[#003A70]">
              <span className="text-sm">Contact & Support</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
            <Link to={createPageUrl('Terms')} className="flex items-center justify-between py-2 text-[#6B6B6B] hover:text-[#003A70]">
              <span className="text-sm">Terms & Conditions</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
            <Link to={createPageUrl('Privacy')} className="flex items-center justify-between py-2 text-[#6B6B6B] hover:text-[#003A70]">
              <span className="text-sm">Privacy Policy</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Copyright */}
        <div className="text-center py-4">
          <p className="text-xs text-[#6B6B6B]">
            © 2024 BICA. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}