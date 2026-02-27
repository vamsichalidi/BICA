import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useCartContext } from '@/components/cart/CartContext';
import { toast } from 'sonner';
import { Heart, Share2, Check, Truck, RotateCcw, Minus, Plus, ShoppingCart, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { useVehicle } from '@/components/vehicle/VehicleContext';
import VehicleRequiredDialog from '@/components/vehicle/VehicleRequiredDialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import TopHeader from '@/components/navigation/TopHeader';
import Breadcrumb from '@/components/ui/Breadcrumb';
import { getProductImageUrl, DEFAULT_PRODUCT_IMAGE_URL } from '@/components/products/productImageUtils';

const MOCK_PRODUCT = {
  id: '1',
  name: 'Premium Brake Pads Set - Front Axle',
  brand: 'Brembo',
  price: 45.99,
  original_price: 59.99,
  sku: 'BRM-BP-001',
  description: 'High-performance brake pads designed for optimal stopping power and durability. Features advanced friction material technology for consistent braking in all conditions. Low dust formula keeps your wheels clean.',
  image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=600&fit=crop',
  images: [
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=600&fit=crop',
    'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=600&h=600&fit=crop',
  ],
  specifications: [
    { label: 'Brand', value: 'Brembo' },
    { label: 'Part Number', value: 'P 85 020' },
    { label: 'Position', value: 'Front Axle' },
    { label: 'Brake System', value: 'ATE' },
    { label: 'Width', value: '156.3 mm' },
    { label: 'Height', value: '52.4 mm' },
    { label: 'Thickness', value: '17.0 mm' },
    { label: 'Wear Indicator', value: 'Yes' },
  ],
  compatible_vehicles: [
    { make: 'BMW', model: '3 Series', year_from: 2012, year_to: 2019, engine: '2.0L Diesel' },
    { make: 'BMW', model: '3 Series', year_from: 2012, year_to: 2019, engine: '2.0L Petrol' },
    { make: 'BMW', model: '4 Series', year_from: 2014, year_to: 2020, engine: '2.0L Diesel' },
  ],
  stock_quantity: 15,
  delivery_days: 2,
};

export default function ProductDetails() {
  const navigate = useNavigate();
  const { selectedVehicle } = useVehicle();
  const { addPartToCart } = useCartContext();
  const [addingToCart, setAddingToCart] = useState(false);
  const [showVehicleDialog, setShowVehicleDialog] = useState(false);
  const [isCompatible, setIsCompatible] = useState(true);
  
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');
  
  // Show error if no product ID provided
  if (!productId) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="Product Not Found" showBack={true} />
        <div className="px-4 lg:px-6 py-8 max-w-7xl mx-auto">
          <div className="bg-white rounded-xl p-8 text-center">
            <p className="text-red-600 font-semibold">Product not found</p>
            <p className="text-[#6B6B6B] mt-2">The product you're looking for doesn't exist or is missing required parameters.</p>
            <Button onClick={() => navigate(createPageUrl('ProductListing'))} className="mt-4 bg-[#003A70] hover:bg-[#002855]">
              Back to Products
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const [quantity, setQuantity] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', productId, selectedVehicle?.id],
    queryFn: async () => {
      const products = await base44.entities.Product.filter({ id: productId });
      if (!products[0]) {
        throw new Error('Product not found');
      }
      const prod = products[0];

      // Check compatibility with selected vehicle
      if (selectedVehicle && prod.product_code) {
        const fitments = await base44.entities.Fitment.filter({ SKU: prod.product_code });
        const compatible = fitments.some(fitment => {
          const makeMatch = fitment.Make?.toLowerCase() === selectedVehicle.make?.toLowerCase();
          const modelMatch = fitment.Model?.toLowerCase() === selectedVehicle.model?.toLowerCase();
          const yearMatch = selectedVehicle.year >= fitment.YearFrom && 
                           selectedVehicle.year <= fitment.YearTo;
          const engineMatch = !fitment.Engine || fitment.Engine === selectedVehicle.engine_cc.toString();
          const fuelMatch = !fitment.FuelType || fitment.FuelType?.toLowerCase() === selectedVehicle.fuel_type?.toLowerCase();
          return makeMatch && modelMatch && yearMatch && engineMatch && fuelMatch;
        });
        setIsCompatible(compatible);
      }

      return prod;
      },
      });
      useEffect(() => {
  if (product) {
    window.trackEvent("view_item", {
      currency: "INR",
      value: product.price,
      item_name: product.name
    });
  }
}, [product]);

      // Handle error or missing product
      const { isError: isProductError } = useQuery({
      queryKey: ['product', productId, selectedVehicle?.id],
      });

      if (isProductError || (product === undefined && !isLoading)) {
      return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="Product Not Found" showBack={true} />
        <div className="px-4 lg:px-6 py-8 max-w-7xl mx-auto">
          <div className="bg-white rounded-xl p-8 text-center">
            <p className="text-red-600 font-semibold">Product not found</p>
            <p className="text-[#6B6B6B] mt-2">This product is no longer available.</p>
            <Button onClick={() => navigate(createPageUrl('ProductListing'))} className="mt-4 bg-[#003A70] hover:bg-[#002855]">
              Back to Products
            </Button>
          </div>
        </div>
      </div>
      );
      }

  const handleAddToCart = async () => {
  if (!product) return;
  setAddingToCart(true);

  for (let i = 0; i < quantity; i++) {
    await addPartToCart({ ...product, vehicleId: selectedVehicle?.id || '' });
  }

  // 🔥 TRACKING
  window.trackEvent("add_to_cart", {
    currency: "INR",
    value: product.price * quantity,
    item_name: product.name
  });

  toast.success('Added to cart!');
  setAddingToCart(false);
  navigate(createPageUrl('UnifiedCart'));
};

  if (isLoading || !product) {
    return (
      <div className="min-h-screen bg-[#F4F4F4] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
      </div>
    );
  }

  // Inactive product — show unavailable message
  if (product.is_active === false) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="Product Unavailable" showBack={true} />
        <div className="px-4 lg:px-6 py-12 max-w-5xl mx-auto">
          <div className="bg-white rounded-xl p-10 text-center shadow-sm">
            <img src={DEFAULT_PRODUCT_IMAGE_URL} alt="Unavailable" className="w-32 h-32 mx-auto mb-4 opacity-60" />
            <p className="text-lg font-bold text-[#1A1A1A]">{product.name}</p>
            <p className="text-[#6B6B6B] mt-2">This product is currently unavailable.</p>
            <Button onClick={() => navigate(createPageUrl('ProductListing'))} className="mt-6 bg-[#003A70] hover:bg-[#002855]">
              Back to Products
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const primaryImage = getProductImageUrl(product);
  const images = product.images?.length > 0 ? product.images : [primaryImage];
  const hasDiscount = product.original_price && product.original_price > product.price;
  const discountPercent = hasDiscount 
    ? Math.round((1 - product.price / product.original_price) * 100) 
    : 0;

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader 
        title="Product Details" 
        showBack={true}
        rightAction={
          <button className="p-2 text-white">
            <Share2 className="w-5 h-5" />
          </button>
        }
      />

      <div className="px-4 lg:px-6 pb-32 max-w-5xl mx-auto lg:grid lg:grid-cols-2 lg:gap-6">
        <Breadcrumb 
          items={[
            { label: 'Products', href: createPageUrl('ProductListing') },
            { label: product.name }
          ]}
        />

        {/* Product Images */}
        <div className="bg-white rounded-xl overflow-hidden mb-4">
          <div className="relative aspect-square bg-[#F4F4F4] p-6">
            <img
              src={images[currentImageIndex]}
              alt={product.name}
              className="w-full h-full object-contain"
            />
            
            {hasDiscount && (
              <Badge className="absolute top-4 left-4 bg-[#FFD100] text-[#003A70] font-bold px-3 py-1">
                -{discountPercent}% OFF
              </Badge>
            )}
            
            <button className="absolute top-4 right-4 p-2 bg-white rounded-full shadow-md hover:bg-gray-50">
              <Heart className="w-5 h-5 text-[#6B6B6B]" />
            </button>

            {images.length > 1 && (
              <>
                <button
                  onClick={() => setCurrentImageIndex(i => i > 0 ? i - 1 : images.length - 1)}
                  className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-white rounded-full shadow-md"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setCurrentImageIndex(i => i < images.length - 1 ? i + 1 : 0)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-white rounded-full shadow-md"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnail Strip */}
          {images.length > 1 && (
            <div className="flex gap-2 p-3 justify-center">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentImageIndex(idx)}
                  className={`w-12 h-12 rounded-lg overflow-hidden border-2 transition-colors ${
                    idx === currentImageIndex ? 'border-[#003A70]' : 'border-gray-200'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="bg-white rounded-xl p-4 mb-4">
          {product.brand && (
            <span className="text-sm text-[#6B6B6B] font-medium uppercase tracking-wide">
              {product.brand}
            </span>
          )}
          <h1 className="text-xl font-bold text-[#1A1A1A] mt-1">
            {product.name}
          </h1>
          


          <p className="text-sm text-[#6B6B6B] mt-2">
            SKU: {product.sku}
          </p>

          <div className="flex items-baseline gap-3 mt-4">
            <span className="text-2xl font-bold text-[#003A70]">
              ₹{product.price?.toFixed(0)}
            </span>
            {hasDiscount && (
              <span className="text-lg text-[#6B6B6B] line-through">
                ₹{product.original_price?.toFixed(0)}
              </span>
            )}
          </div>
        </div>

        {/* Manual Confirmation Notice */}
        {(!product.fitment_mode || product.fitment_mode === 'manual_confirmation') && (
          <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-4">
            <div className="flex items-start gap-3">
              <Check className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-orange-900 mb-1">
                  Compatibility will be confirmed before dispatch
                </p>
                <p className="text-xs text-orange-700 leading-relaxed">
                  Our team verifies fitment with your vehicle before shipping. {selectedVehicle && `We'll confirm compatibility with your ${selectedVehicle.make} ${selectedVehicle.model}.`}
                  We verify fitment before dispatch. If incompatible, free replacement/refund.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Delivery Info */}
        <div className="bg-white rounded-xl p-4 mb-4 space-y-3">
          <div className="flex items-center gap-3">
            <Truck className="w-5 h-5 text-[#003A70]" />
            <div>
              <p className="text-sm font-medium text-[#1A1A1A]">
                Delivery in {product.delivery_days || 2}-{(product.delivery_days || 2) + 1} days
              </p>
              <p className="text-xs text-[#6B6B6B]">Free delivery over ₹500</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <RotateCcw className="w-5 h-5 text-[#003A70]" />
            <div>
              <p className="text-sm font-medium text-[#1A1A1A]">30-day returns</p>
              <p className="text-xs text-[#6B6B6B]">Easy returns policy</p>
            </div>
          </div>
        </div>

        {/* Tabs: Description, Specs, Fitment */}
        <div className="bg-white rounded-xl overflow-hidden mb-4">
          <Tabs defaultValue="description">
            <TabsList className="w-full grid grid-cols-3 bg-[#F4F4F4] rounded-none h-12">
              <TabsTrigger value="description" className="data-[state=active]:bg-white rounded-none">
                Description
              </TabsTrigger>
              <TabsTrigger value="specs" className="data-[state=active]:bg-white rounded-none">
                Specs
              </TabsTrigger>
              <TabsTrigger value="fitment" className="data-[state=active]:bg-white rounded-none">
                Fitment
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="description" className="p-4">
              <p className="text-sm text-[#1A1A1A] leading-relaxed">
                {product.description}
              </p>
            </TabsContent>
            
            <TabsContent value="specs" className="p-4">
              <div className="space-y-2">
                {(product.specifications || MOCK_PRODUCT.specifications).map((spec, idx) => (
                  <div 
                    key={idx}
                    className={`flex justify-between py-2 ${
                      idx !== (product.specifications?.length || MOCK_PRODUCT.specifications.length) - 1 
                        ? 'border-b border-gray-100' 
                        : ''
                    }`}
                  >
                    <span className="text-sm text-[#6B6B6B]">{spec.label}</span>
                    <span className="text-sm font-medium text-[#1A1A1A]">{spec.value}</span>
                  </div>
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="fitment" className="p-4">
              <p className="text-sm text-[#6B6B6B] mb-3">Compatible with:</p>
              <div className="space-y-2">
                {(product.compatible_vehicles || MOCK_PRODUCT.compatible_vehicles).map((vehicle, idx) => (
                  <div 
                    key={idx}
                    className="flex items-center gap-2 p-3 bg-[#F4F4F4] rounded-lg"
                  >
                    <Check className="w-4 h-4 text-green-600 shrink-0" />
                    <span className="text-sm text-[#1A1A1A]">
                      {vehicle.make} {vehicle.model} ({vehicle.year_from}-{vehicle.year_to}) - {vehicle.engine}
                    </span>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Fixed Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 lg:p-6 z-40">
        <div className="max-w-lg lg:max-w-5xl mx-auto flex items-center gap-3">
          {/* Quantity Selector */}
          <div className="flex items-center bg-[#F4F4F4] rounded-lg">
            <button
              onClick={() => setQuantity(q => Math.max(1, q - 1))}
              className="p-3 text-[#1A1A1A] hover:bg-gray-200 rounded-l-lg"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-10 text-center font-semibold text-[#1A1A1A]">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity(q => q + 1)}
              className="p-3 text-[#1A1A1A] hover:bg-gray-200 rounded-r-lg"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Add to Cart Button */}
          <Button
            onClick={handleAddToCart}
            disabled={addingToCart}
            className="flex-1 h-12 bg-[#FFD100] hover:bg-[#E6BC00] text-[#003A70] font-bold rounded-lg disabled:opacity-50"
          >
            {addingToCart ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <ShoppingCart className="w-5 h-5 mr-2" />
                Add to Cart - ₹{((product.price || 0) * quantity).toFixed(0)}
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Vehicle Required Dialog */}
      <VehicleRequiredDialog 
        open={showVehicleDialog} 
        onOpenChange={setShowVehicleDialog}
      />
    </div>
  );
}