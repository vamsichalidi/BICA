import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Car, Bike, ChevronRight, Phone, Truck, Shield, RotateCcw, Wrench, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import TopHeader from '@/components/navigation/TopHeader';
import PageContainer from '@/components/layout/PageContainer';
import SearchBar from '@/components/search/SearchBar';
import VehicleRegLookup from '@/components/vehicle/VehicleRegLookup';

import CategoryCard from '@/components/products/CategoryCard';
import OfferBanner from '@/components/home/OfferBanner';
import PopularProducts from '@/components/home/PopularProducts';
import ServiceComboPanel from '@/components/service/ServiceComboPanel';

const MOCK_CATEGORIES = [];

function safeStr(val) {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val.CurrentTextValue != null) return String(val.CurrentTextValue);
  return String(val);
}


const MOCK_PRODUCTS = [
{ id: '1', name: 'Premium Brake Pads Set', brand: 'Brembo', price: 45.99, original_price: 59.99, image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=300&fit=crop' },
{ id: '2', name: 'Car Battery 12V 60Ah', brand: 'Bosch', price: 89.99, image_url: 'https://images.unsplash.com/photo-1620714223084-8fcacc6dfd8d?w=300&h=300&fit=crop' },
{ id: '3', name: 'Oil Filter Premium', brand: 'Mann', price: 12.99, original_price: 16.99, image_url: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=300&h=300&fit=crop' },
{ id: '4', name: 'Air Filter Performance', brand: 'K&N', price: 34.99, image_url: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=300&h=300&fit=crop' }];


export default function Home() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const vehicleType = localStorage.getItem('vehicleType') || 'car';
  const [foundVehicle, setFoundVehicle] = useState(null);
  const [serviceComboOpen, setServiceComboOpen] = useState(false);

  React.useEffect(() => {
    if (!localStorage.getItem('vehicleType')) {
      navigate(createPageUrl('VehicleTypeLanding'));
    }
    // Load selected vehicle from localStorage
    const savedVehicle = localStorage.getItem('bica_selected_vehicle');
    if (savedVehicle) {
      setFoundVehicle(JSON.parse(savedVehicle));
    }
  }, [navigate]);

  const { data: categories = MOCK_CATEGORIES } = useQuery({
    queryKey: ['categories', vehicleType],
    queryFn: async () => {
      const cats = await base44.entities.Category.filter({ vehicle_type: vehicleType });
      return cats.filter((c) => !c.parent_id && c.slug !== 'service-combo');
    },
    initialData: MOCK_CATEGORIES
  });

  const { data: serviceComboCategory } = useQuery({
    queryKey: ['serviceComboCategory', vehicleType],
    queryFn: async () => {
      const cats = await base44.entities.Category.filter({ vehicle_type: vehicleType, slug: 'service-combo' });
      return cats.length > 0 ? cats[0] : null;
    }
  });

  const { data: products = [] } = useQuery({
    queryKey: ['featuredProducts', vehicleType],
    queryFn: () => base44.entities.Product.filter({ is_featured: true, vehicle_type: vehicleType })
  });

  const { data: cartItems = [] } = useQuery({
    queryKey: ['cartItems'],
    queryFn: () => base44.entities.CartItem.list()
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

  const displayCategories = categories.slice(0, 9);
  const displayProducts = products;

  const handleVehicleFound = async (vehicle) => {
     setFoundVehicle(vehicle);
     // Store vehicle in localStorage for consistency
     localStorage.setItem('bica_selected_vehicle', JSON.stringify(vehicle));

     // Auto-confirm: Save vehicle to database and ensure fitment exists for demo
     try {
       const existingVehicles = await base44.entities.SavedVehicle.list();
       const alreadySaved = existingVehicles.some(v => 
         v.make === vehicle.make && 
         v.model === vehicle.model && 
         v.year === vehicle.year
       );

       if (!alreadySaved) {
         await base44.entities.SavedVehicle.create({
           registration: vehicle.registration,
           make: vehicle.make,
           model: vehicle.model,
           year: vehicle.year,
           fuel_type: vehicle.fuel_type,
           is_primary: existingVehicles.length === 0
         });
       }

       // For demo vehicle (Mahindra Thar 2025), ensure fitment exists
       if (vehicle.make === 'Mahindra' && vehicle.model === 'Thar' && vehicle.year === 2025) {
         const fitments = await base44.entities.Fitment.list();
         const fitmentExists = fitments.some(f => 
           f.Make === 'Mahindra' && 
           f.Model === 'Thar' && 
           f.YearFrom <= 2025 && 
           f.YearTo >= 2025 &&
           f.FuelType === 'Diesel'
         );

         if (!fitmentExists) {
           // Find an oil filter product to create fitment
           const products = await base44.entities.Product.list();
           const oilFilterProduct = products.find(p => p.product_code && p.product_code.startsWith('BICA-OF-'));

           if (oilFilterProduct) {
             await base44.entities.Fitment.create({
               SKU: oilFilterProduct.product_code,
               Make: 'Mahindra',
               Model: 'Thar',
               YearFrom: 2024,
               YearTo: 2026,
               FuelType: 'Diesel'
             });
           }
         }
       }

       // Refresh featured products for confirmed vehicle
       queryClient.invalidateQueries({ queryKey: ['featuredProducts'] });
     } catch (error) {
       console.error('Error saving vehicle:', error);
     }
   };

  return (
    <div className="min-h-screen bg-[#F4F4F4] w-full">
        {/* Header with Logo */}
        <TopHeader showLogo={true} />

        {/* Search Section */}
        <div className="bg-[#003A70] pb-4 pt-2">
          <div className="flex justify-center px-4">
            <div className="w-full max-w-2xl">
              <SearchBar placeholder="Search parts, brands..." />
            </div>
          </div>
        </div>

        {/* Active Vehicle Indicator */}
        {foundVehicle && (
          <div className="bg-green-50 border-b border-green-200 py-3">
            <PageContainer>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center shrink-0">
                    <Car className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-green-700 uppercase tracking-wide">Selected Vehicle</p>
                    <p className="text-sm font-bold text-[#1A1A1A]">
                      {safeStr(foundVehicle.make)} {safeStr(foundVehicle.model)} {safeStr(foundVehicle.year)} {safeStr(foundVehicle.fuel || foundVehicle.fuel_type)}
                      {foundVehicle.engine_cc ? ` ${safeStr(foundVehicle.engine_cc)}cc` : ''}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setFoundVehicle(null);
                    localStorage.removeItem('bica_selected_vehicle');
                    navigate(createPageUrl('VehicleSelection'));
                  }}
                  className="text-sm text-green-700 font-semibold hover:text-green-900 underline"
                >
                  Change
                </button>
              </div>
            </PageContainer>
          </div>
        )}

      {/* Main Content */}
      <PageContainer className="py-6 sm:py-10 lg:py-14 space-y-8 sm:space-y-10 lg:space-y-14">
        {/* Vehicle Lookup Section - Split Layout for Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-4 lg:items-stretch">
          {/* Left: Vehicle Lookup */}
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <h2 className="text-base font-bold text-[#1A1A1A] mb-2.5">
              Find Parts for Your Vehicle
            </h2>
            <VehicleRegLookup onVehicleFound={handleVehicleFound} />

            <div className="flex items-center gap-2 my-2">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-xs text-[#6B6B6B]">or</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            <Link to={createPageUrl('VehicleSelection')}>
              <Button
                variant="outline"
                className="w-full h-12 border-[#003A70] text-[#003A70] font-semibold rounded-lg hover:bg-[#003A70]/5">
                <Car className="w-5 h-5 mr-2" />
                Select Your Vehicle Manually
              </Button>
            </Link>
          </div>

          {/* Right: Vehicle Details (Desktop/Tablet only) */}
          <div className="hidden lg:flex lg:justify-end">
            {foundVehicle ? (
              <div className="bg-white rounded-xl p-4 shadow-sm w-[300px] h-full flex flex-col justify-center">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-[#6B6B6B] mb-0.5">Make</p>
                      <p className="font-bold text-[#003A70] text-sm">{safeStr(foundVehicle.make)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-[#6B6B6B] mb-0.5">Model</p>
                        <p className="font-bold text-[#003A70] text-sm">{safeStr(foundVehicle.model)}</p>
                      </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs text-[#6B6B6B] mb-0.5">Year</p>
                        <p className="font-semibold text-[#1A1A1A] text-sm">{safeStr(foundVehicle.year)}</p>
                      </div>
                      <div>
                       <p className="text-xs text-[#6B6B6B] mb-0.5">Fuel Type</p>
                       <p className="font-semibold text-[#1A1A1A] text-sm capitalize">{safeStr(foundVehicle.fuel || foundVehicle.fuel_type)}</p>
                      </div>
                      </div>

                      {foundVehicle.engine_cc && (
                      <div>
                       <p className="text-xs text-[#6B6B6B] mb-1">Engine Size</p>
                       <div className="inline-block px-3 py-1 bg-[#FFD100] text-[#003A70] font-bold text-sm rounded">
                         {safeStr(foundVehicle.engine_cc)} cc
                       </div>
                      </div>
                      )}
                </div>
              </div>
            ) : (
              <div className="bg-gradient-to-br rounded-xl p-5 from-[#003A70]/5 to-[#FFD100]/10 shadow-sm flex flex-col items-center justify-center w-[300px] h-full min-h-[200px]">
                {vehicleType === 'bike' ? (
                  <Bike className="w-12 h-12 text-[#003A70]/20 mb-2" />
                ) : (
                  <Car className="w-12 h-12 text-[#003A70]/20 mb-2" />
                )}
                <p className="text-[#6B6B6B] text-center text-xs leading-relaxed px-2">
                  Enter a registration number to view your vehicle details
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Service Combo Banner */}
        <div className="rounded-xl overflow-hidden">
          <button
            onClick={() => setServiceComboOpen(o => !o)}
            className="w-full bg-gradient-to-r from-[#003A70] to-[#0052a3] rounded-xl p-4 flex items-center justify-between hover:shadow-lg transition-all">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[#FFD100] flex items-center justify-center shrink-0">
                <Wrench className="w-7 h-7 text-[#003A70]" />
              </div>
              <div className="text-left">
                <h3 className="text-lg font-bold text-white mb-0.5">
                  {serviceComboCategory?.name || 'BICA Service Plans'}
                </h3>
                <p className="text-sm text-white/90">
                  {serviceComboCategory?.description || 'Complete service plans for your vehicle'}
                </p>
              </div>
            </div>
            <ChevronRight className={`w-6 h-6 text-white shrink-0 transition-transform ${serviceComboOpen ? 'rotate-90' : ''}`} />
          </button>

          {serviceComboOpen && (
            <ServiceComboPanel vehicle={foundVehicle} />
          )}
        </div>

        {/* Categories Grid */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#1A1A1A]">Shop by Category</h2>
            <Link
              to={createPageUrl('Categories')}
              className="flex items-center text-sm text-[#003A70] font-medium">

              View All
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {displayCategories.map((category) =>
            <CategoryCard key={category.id} category={category} />
            )}
          </div>
        </div>

        {/* Offer Banner */}
        <OfferBanner
          title="Summer Sale"
          subtitle="Up to 40% off brake parts"
          ctaText="Shop Now" />


        {/* Popular Products */}
        <PopularProducts
          products={displayProducts}
          title="Popular Products"
          onAddToCart={(product) => addToCartMutation.mutate(product)} />


        {/* Quick Links / Features */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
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
      </PageContainer>
    </div>
  );
}