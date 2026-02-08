import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ChevronLeft, ChevronRight, Check, MapPin, Truck, CreditCard, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import PickupLocationSelector from '@/components/checkout/PickupLocationSelector';
import ServiceMethodSelector from '@/components/checkout/ServiceMethodSelector';

const STEPS = ['Delivery', 'Payment', 'Review'];

const generateRecommendedParts = (vehicle, serviceType) => {
  const baseParts = [];
  
  if (vehicle.engine) {
    const engineCC = parseInt(vehicle.engine);
    let oilSpec = '5W-30';
    let oilQuantity = 3.5;
    
    if (engineCC <= 1200) {
      oilSpec = '5W-30 or 10W-40';
      oilQuantity = 3.0;
    } else if (engineCC <= 1600) {
      oilSpec = '5W-30 or 10W-40';
      oilQuantity = 3.5;
    } else if (engineCC <= 2000) {
      oilSpec = '5W-40 or 10W-40';
      oilQuantity = 4.0;
    } else {
      oilSpec = '5W-40';
      oilQuantity = 5.0;
    }
    
    baseParts.push({
      part_name: 'Engine Oil',
      part_code: `OIL-${vehicle.make?.substring(0, 3).toUpperCase()}-${engineCC}`,
      specification: `${oilSpec} Synthetic/Semi-Synthetic - ${oilQuantity}L`,
      quantity: 1
    });
  }
  
  baseParts.push({
    part_name: 'Oil Filter',
    part_code: `OF-${vehicle.make?.substring(0, 3).toUpperCase()}-${vehicle.model?.substring(0, 3).toUpperCase()}`,
    specification: `OEM/Compatible for ${vehicle.make} ${vehicle.model}`,
    quantity: 1
  });
  
  if (serviceType?.toLowerCase().includes('basic') || serviceType?.toLowerCase().includes('full')) {
    baseParts.push({
      part_name: 'Air Filter',
      part_code: `AF-${vehicle.make?.substring(0, 3).toUpperCase()}-${vehicle.model?.substring(0, 3).toUpperCase()}`,
      specification: `OEM/Compatible for ${vehicle.make} ${vehicle.model}`,
      quantity: 1
    });
  }
  
  if (serviceType?.toLowerCase().includes('full')) {
    baseParts.push({
      part_name: 'Fuel Filter',
      part_code: `FF-${vehicle.make?.substring(0, 3).toUpperCase()}-${vehicle.model?.substring(0, 3).toUpperCase()}`,
      specification: vehicle.fuel_type === 'diesel' ? 'Diesel Filter' : 'Petrol Filter',
      quantity: 1
    });
  }
  
  baseParts.push({
    part_name: 'Cabin Air Filter',
    part_code: `CF-${vehicle.make?.substring(0, 3).toUpperCase()}-${vehicle.model?.substring(0, 3).toUpperCase()}`,
    specification: `Cabin filter for ${vehicle.make} ${vehicle.model}`,
    quantity: 1
  });
  
  return baseParts;
};

export default function Checkout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    fullName: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    postcode: '',
    phone: '',
    landmark: '',
    deliveryMethod: 'next_day',
    pickupLocationId: null,
    paymentMethod: 'card',
    serviceMethod: 'garage', // 'garage' or 'home'
    selectedGarageId: null,
  });
  const [bookingDate, setBookingDate] = useState(null);
  const [bookingTime, setBookingTime] = useState(null);

  const { data: cartItems = [] } = useQuery({
    queryKey: ['cartItems'],
    queryFn: () => base44.entities.CartItem.list(),
  });

  const { data: products = [] } = useQuery({
    queryKey: ['cartProducts', cartItems],
    queryFn: async () => {
      if (cartItems.length === 0) return [];
      const productIds = [...new Set(cartItems.map(item => item.product_id))];
      const prods = await Promise.all(
        productIds.map(id => base44.entities.Product.filter({ id }))
      );
      return prods.flat();
    },
    enabled: cartItems.length > 0,
  });

  // Check if cart contains Service Combo products
  const hasServiceCombo = products.some(p => p.category_id && p.name?.toLowerCase().includes('service'));
  const vehicleType = localStorage.getItem('vehicleType') || 'car';
  const serviceFee = formData.serviceMethod === 'home' 
    ? (vehicleType === 'bike' ? 199 : 299)
    : 0;

  // Get selected vehicle from SavedVehicles
  const { data: savedVehicles = [] } = useQuery({
    queryKey: ['savedVehicles'],
    queryFn: () => base44.entities.SavedVehicle.filter({ is_primary: true }),
    enabled: hasServiceCombo,
  });
  
  const selectedVehicle = savedVehicles.length > 0 ? savedVehicles[0] : null;
  const serviceComboProduct = hasServiceCombo ? products.find(p => p.name?.toLowerCase().includes('service')) : null;

  const { data: deliveryMethods = [] } = useQuery({
    queryKey: ['deliveryMethods'],
    queryFn: async () => {
      const methods = await base44.entities.DeliveryMethod.filter({ is_active: true });
      return methods.sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
    }
  });

  const { data: selectedPickupLocation } = useQuery({
    queryKey: ['pickupLocation', formData.pickupLocationId],
    queryFn: () => base44.entities.PickupLocation.filter({ id: formData.pickupLocationId }),
    enabled: !!formData.pickupLocationId,
    select: (data) => data[0]
  });

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const selectedDeliveryMethod = deliveryMethods.find(m => m.id === formData.deliveryMethod);
  const deliveryFee = hasServiceCombo ? serviceFee : (selectedDeliveryMethod?.price || 0);
  const total = subtotal + deliveryFee;

  const createOrderMutation = useMutation({
    mutationFn: async () => {
      const orderNumber = 'BICA-' + Date.now().toString(36).toUpperCase();
      
      // Generate recommended parts for service combo
      const recommendedParts = hasServiceCombo && selectedVehicle 
        ? generateRecommendedParts(selectedVehicle, serviceComboProduct?.name)
        : [];
      
      const order = await base44.entities.Order.create({
        order_number: orderNumber,
        status: 'confirmed',
        items: cartItems.map(item => ({
          product_id: item.product_id,
          product_name: item.product_name,
          product_image: item.product_image,
          price: item.price,
          quantity: item.quantity
        })),
        subtotal,
        shipping_cost: deliveryFee,
        total,
        shipping_address: {
          full_name: formData.fullName,
          address_line1: formData.addressLine1,
          address_line2: formData.addressLine2,
          city: formData.city,
          postcode: formData.postcode,
          phone: formData.phone,
        },
        delivery_method: selectedDeliveryMethod?.name || 'Standard',
        payment_method: formData.paymentMethod,
        pickup_location_id: formData.pickupLocationId,
        estimated_delivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        is_service_combo: hasServiceCombo,
        service_method: hasServiceCombo ? formData.serviceMethod : undefined,
        selected_garage_id: hasServiceCombo && formData.serviceMethod === 'garage' ? formData.selectedGarageId : undefined,
        booking_date: hasServiceCombo && bookingDate ? bookingDate.toISOString().split('T')[0] : undefined,
        booking_time_slot: hasServiceCombo && bookingTime ? bookingTime : undefined,
        vehicle_details: hasServiceCombo && selectedVehicle ? {
          make: selectedVehicle.make,
          model: selectedVehicle.model,
          year: selectedVehicle.year,
          engine: selectedVehicle.engine,
          fuel_type: selectedVehicle.fuel_type,
          registration: selectedVehicle.registration
        } : undefined,
        recommended_parts: recommendedParts.length > 0 ? recommendedParts : undefined,
      });

      // Clear cart
      await Promise.all(cartItems.map(item => base44.entities.CartItem.delete(item.id)));
      
      return order;
    },
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['cartItems'] });
      navigate(createPageUrl('OrderConfirmation') + `?order=${order.order_number}`);
    }
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        if (hasServiceCombo) {
          // Service Combo validation
          if (formData.serviceMethod === 'garage') {
            return formData.selectedGarageId && bookingDate && bookingTime;
          } else if (formData.serviceMethod === 'home') {
            return formData.fullName && formData.addressLine1 && formData.city && 
                   formData.postcode && formData.postcode.length === 6 && 
                   formData.phone && formData.phone.length === 10 &&
                   bookingDate && bookingTime;
          }
          return false;
        }
        
        // Regular product validation
        if (formData.deliveryMethod === 'click_collect') {
          return formData.fullName && formData.phone && formData.phone.length === 10 && formData.pickupLocationId;
        }
        return formData.fullName && formData.addressLine1 && formData.city && 
               formData.postcode && formData.postcode.length === 6 && 
               formData.phone && formData.phone.length === 10;
      case 1:
        return formData.deliveryMethod && (
          formData.deliveryMethod !== 'click_collect' || formData.pickupLocationId
        );
      case 2:
        return formData.paymentMethod;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      createOrderMutation.mutate();
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      {/* Header */}
      <header className="sticky top-0 bg-[#003A70] z-40">
        <div className="max-w-lg lg:max-w-4xl mx-auto flex items-center h-14 lg:h-16 px-4 lg:px-6">
          <button 
            onClick={() => currentStep > 0 ? setCurrentStep(currentStep - 1) : navigate(-1)}
            className="text-white p-1 -ml-1"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="text-white font-semibold text-lg ml-2">Checkout</h1>
        </div>
      </header>

      {/* Progress Steps */}
      <div className="bg-white px-4 lg:px-6 py-4 border-b">
        <div className="max-w-lg lg:max-w-4xl mx-auto flex items-center justify-between">
          {STEPS.map((step, index) => (
            <div key={step} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                index < currentStep 
                  ? 'bg-green-500 text-white'
                  : index === currentStep
                    ? 'bg-[#003A70] text-white'
                    : 'bg-[#F4F4F4] text-[#6B6B6B]'
              }`}>
                {index < currentStep ? <Check className="w-4 h-4" /> : index + 1}
              </div>
              {index < STEPS.length - 1 && (
                <div className={`w-8 h-0.5 mx-1 ${
                  index < currentStep ? 'bg-green-500' : 'bg-[#F4F4F4]'
                }`} />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-between mt-2">
          {STEPS.map((step, index) => (
            <span key={step} className={`text-xs ${
              index === currentStep ? 'text-[#003A70] font-medium' : 'text-[#6B6B6B]'
            }`}>
              {step}
            </span>
          ))}
        </div>
      </div>

      <div className="px-4 lg:px-6 py-5 pb-32 max-w-4xl mx-auto">
        {/* Step 1: Service Method (for Service Combo) or Address / Pickup */}
        {currentStep === 0 && (
          <div className="space-y-4">
            {/* Service Combo: Service Method Selection */}
            {hasServiceCombo ? (
              <ServiceMethodSelector
                vehicleType={vehicleType}
                serviceMethod={formData.serviceMethod}
                onServiceMethodChange={(method) => handleInputChange('serviceMethod', method)}
                selectedGarageId={formData.selectedGarageId}
                onGarageSelect={(id) => handleInputChange('selectedGarageId', id)}
                formData={formData}
                onInputChange={handleInputChange}
                vehicle={selectedVehicle}
                serviceComboName={serviceComboProduct?.name}
                bookingDate={bookingDate}
                bookingTime={bookingTime}
                onBookingDateChange={setBookingDate}
                onBookingTimeChange={setBookingTime}
              />
            ) : (
              <>
                {/* Regular Products: Delivery Method Selection */}
                <div className="bg-white rounded-xl p-4">
              <div className="flex items-center gap-2 mb-4">
                <Truck className="w-5 h-5 text-[#003A70]" />
                <h2 className="font-semibold text-[#1A1A1A]">Choose Delivery Method</h2>
              </div>
              
              <RadioGroup 
                value={formData.deliveryMethod} 
                onValueChange={(v) => {
                  handleInputChange('deliveryMethod', v);
                  if (v !== 'click_collect') {
                    handleInputChange('pickupLocationId', null);
                  }
                }}
                className="space-y-3"
              >
                {deliveryMethods.map((method) => (
                  <label 
                    key={method.id}
                    className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer ${
                      formData.deliveryMethod === method.id ? 'border-[#003A70] bg-[#003A70]/5' : 'border-gray-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value={method.id} />
                      <div>
                        <p className="font-medium text-[#1A1A1A]">{method.name}</p>
                        <p className="text-sm text-[#6B6B6B]">{method.description}</p>
                      </div>
                    </div>
                    <span className={`font-semibold ${method.price === 0 ? 'text-green-600' : 'text-[#1A1A1A]'}`}>
                      {method.price === 0 ? 'FREE' : `₹${method.price}`}
                    </span>
                  </label>
                ))}
              </RadioGroup>
            </div>

            {/* Address or Pickup Location */}
            {formData.deliveryMethod === 'click_collect' ? (
              <div className="bg-white rounded-xl p-4">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="w-5 h-5 text-[#003A70]" />
                  <h2 className="font-semibold text-[#1A1A1A]">Select Pickup Location</h2>
                </div>

                <div className="space-y-4 mb-4">
                  <div>
                    <Label htmlFor="fullName">Full Name *</Label>
                    <Input
                      id="fullName"
                      value={formData.fullName}
                      onChange={(e) => handleInputChange('fullName', e.target.value)}
                      className="mt-1 h-11"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^0-9]/g, '');
                        if (value.length <= 10) handleInputChange('phone', value);
                      }}
                      placeholder="10-digit mobile number"
                      className="mt-1 h-11"
                    />
                    {formData.phone && formData.phone.length !== 10 && (
                      <p className="text-xs text-red-600 mt-1">Mobile number must be 10 digits</p>
                    )}
                  </div>
                </div>

                <PickupLocationSelector
                  selectedLocationId={formData.pickupLocationId}
                  onSelectLocation={(id) => handleInputChange('pickupLocationId', id)}
                />
              </div>
            ) : (
              <div className="bg-white rounded-xl p-4 space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="w-5 h-5 text-[#003A70]" />
                  <h2 className="font-semibold text-[#1A1A1A]">Delivery Address</h2>
                </div>
            
            <div>
              <Label htmlFor="fullName">Full Name *</Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) => handleInputChange('fullName', e.target.value)}
                className="mt-1 h-11"
              />
            </div>
            
            <div>
              <Label htmlFor="addressLine1">Address Line 1 *</Label>
              <Input
                id="addressLine1"
                value={formData.addressLine1}
                onChange={(e) => handleInputChange('addressLine1', e.target.value)}
                className="mt-1 h-11"
              />
            </div>
            
            <div>
              <Label htmlFor="addressLine2">Address Line 2</Label>
              <Input
                id="addressLine2"
                value={formData.addressLine2}
                onChange={(e) => handleInputChange('addressLine2', e.target.value)}
                className="mt-1 h-11"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                  className="mt-1 h-11"
                />
              </div>
              <div>
                <Label htmlFor="postcode">PIN Code *</Label>
                <Input
                  id="postcode"
                  value={formData.postcode}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/g, '');
                    if (value.length <= 6) handleInputChange('postcode', value);
                  }}
                  placeholder="6-digit PIN code"
                  className="mt-1 h-11"
                />
                {formData.postcode && formData.postcode.length !== 6 && (
                  <p className="text-xs text-red-600 mt-1">PIN code must be 6 digits</p>
                )}
              </div>
            </div>
            
            <div>
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => {
                  const value = e.target.value.replace(/[^0-9]/g, '');
                  if (value.length <= 10) handleInputChange('phone', value);
                }}
                placeholder="10-digit mobile number"
                className="mt-1 h-11"
              />
              {formData.phone && formData.phone.length !== 10 && (
                <p className="text-xs text-red-600 mt-1">Mobile number must be 10 digits</p>
              )}
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={async () => {
                if (!navigator.geolocation) {
                  alert('Geolocation is not supported by your browser');
                  return;
                }
                
                navigator.geolocation.getCurrentPosition(
                  async (position) => {
                    try {
                      const { latitude, longitude } = position.coords;
                      const response = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
                      );
                      const data = await response.json();
                      
                      if (data.address) {
                        handleInputChange('addressLine1', data.address.road || data.address.suburb || '');
                        handleInputChange('city', data.address.city || data.address.town || data.address.state_district || '');
                        handleInputChange('postcode', data.address.postcode || '');
                        handleInputChange('addressLine2', data.address.neighbourhood || '');
                      }
                    } catch (error) {
                      alert('Unable to retrieve address from location');
                    }
                  },
                  () => {
                    alert('Unable to retrieve your location');
                  }
                );
              }}
              className="w-full h-11 mt-4 border-[#003A70] text-[#003A70] hover:bg-[#003A70] hover:text-white"
            >
              <MapPin className="w-4 h-4 mr-2" />
              Use Current Location
            </Button>
              </div>
            )}
              </>
            )}
          </div>
        )}

        {/* Step 2: Payment Method (moved from step 3) */}
        {currentStep === 1 && (
          <div className="bg-white rounded-xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <CreditCard className="w-5 h-5 text-[#003A70]" />
              <h2 className="font-semibold text-[#1A1A1A]">Payment Method</h2>
            </div>
            
            <RadioGroup 
              value={formData.paymentMethod} 
              onValueChange={(v) => handleInputChange('paymentMethod', v)}
              className="space-y-3"
            >
              <label className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer ${
                formData.paymentMethod === 'card' ? 'border-[#003A70] bg-[#003A70]/5' : 'border-gray-200'
              }`}>
                <div className="flex items-center gap-3">
                  <RadioGroupItem value="card" />
                  <div>
                    <p className="font-medium text-[#1A1A1A]">Credit / Debit Card</p>
                    <p className="text-sm text-[#6B6B6B]">Visa, Mastercard, Amex</p>
                  </div>
                </div>
              </label>
              
              <label className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer ${
                formData.paymentMethod === 'paypal' ? 'border-[#003A70] bg-[#003A70]/5' : 'border-gray-200'
              }`}>
                <div className="flex items-center gap-3">
                  <RadioGroupItem value="paypal" />
                  <div>
                    <p className="font-medium text-[#1A1A1A]">PayPal</p>
                    <p className="text-sm text-[#6B6B6B]">Pay with your PayPal account</p>
                  </div>
                </div>
              </label>
              
              <label className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer ${
                formData.paymentMethod === 'klarna' ? 'border-[#003A70] bg-[#003A70]/5' : 'border-gray-200'
              }`}>
                <div className="flex items-center gap-3">
                  <RadioGroupItem value="klarna" />
                  <div>
                    <p className="font-medium text-[#1A1A1A]">Klarna</p>
                    <p className="text-sm text-[#6B6B6B]">Pay in 3 instalments</p>
                  </div>
                </div>
              </label>
            </RadioGroup>
          </div>
        )}

        {/* Step 3: Review Order (moved from step 4) */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl p-4">
              <h2 className="font-semibold text-[#1A1A1A] mb-3">Order Summary</h2>
              <div className="space-y-3">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-[#F4F4F4] rounded-lg overflow-hidden shrink-0">
                      {item.product_image && (
                        <img src={item.product_image} alt="" className="w-full h-full object-contain p-1" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#1A1A1A] truncate">{item.product_name}</p>
                      <p className="text-xs text-[#6B6B6B]">Qty: {item.quantity}</p>
                    </div>
                    <span className="text-sm font-semibold text-[#1A1A1A]">
                      ₹{(item.price * item.quantity).toFixed(0)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl p-4">
              <h3 className="font-medium text-[#1A1A1A] mb-2">
                {hasServiceCombo 
                  ? (formData.serviceMethod === 'garage' ? 'Selected Garage' : 'Service Address')
                  : (formData.deliveryMethod === 'click_collect' ? 'Pickup Location' : 'Delivery Address')
                }
              </h3>
              {hasServiceCombo && formData.serviceMethod === 'garage' && formData.selectedGarageId ? (
                <div className="text-sm text-[#6B6B6B]">
                  {(() => {
                    const garage = products.length > 0 
                      ? null // Will fetch from query
                      : null;
                    return garage ? (
                      <>
                        <p className="font-medium text-[#1A1A1A]">{garage.name}</p>
                        <p>{garage.address}</p>
                        <p>{garage.city} - {garage.pincode}</p>
                      </>
                    ) : (
                      <p>Garage selected</p>
                    );
                  })()}
                </div>
              ) : hasServiceCombo && formData.serviceMethod === 'home' ? (
                <p className="text-sm text-[#6B6B6B]">
                  {formData.fullName}<br />
                  {formData.addressLine1}<br />
                  {formData.addressLine2 && <>{formData.addressLine2}<br /></>}
                  {formData.city}, {formData.postcode}<br />
                  {formData.phone}
                  {formData.landmark && <><br />Landmark: {formData.landmark}</>}
                </p>
              ) : formData.deliveryMethod === 'click_collect' && selectedPickupLocation ? (
                <div className="text-sm text-[#6B6B6B]">
                  <p className="font-medium text-[#1A1A1A]">{selectedPickupLocation.name}</p>
                  <p>{selectedPickupLocation.address}</p>
                  <p>{selectedPickupLocation.city} - {selectedPickupLocation.pincode}</p>
                  {selectedPickupLocation.phone && <p>Phone: {selectedPickupLocation.phone}</p>}
                  {selectedPickupLocation.opening_hours && <p>Hours: {selectedPickupLocation.opening_hours}</p>}
                  <p className="mt-2 font-medium text-green-600">Ready in 2 hours</p>
                  <div className="mt-3 pt-3 border-t">
                    <p>Contact: {formData.fullName}</p>
                    <p>Phone: {formData.phone}</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-[#6B6B6B]">
                  {formData.fullName}<br />
                  {formData.addressLine1}<br />
                  {formData.addressLine2 && <>{formData.addressLine2}<br /></>}
                  {formData.city}, {formData.postcode}<br />
                  {formData.phone}
                </p>
              )}
            </div>

            <div className="bg-white rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-[#6B6B6B]">Subtotal</span>
                <span className="text-[#1A1A1A]">₹{subtotal.toFixed(0)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#6B6B6B]">
                  {hasServiceCombo ? 'Service Fee' : 'Delivery'}
                </span>
                <span className={deliveryFee === 0 ? 'text-green-600' : 'text-[#1A1A1A]'}>
                  {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee.toFixed(0)}`}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t">
                <span className="font-semibold text-[#1A1A1A]">Total</span>
                <span className="font-bold text-lg text-[#003A70]">₹{total.toFixed(0)}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Fixed Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 lg:p-6 z-40">
        <div className="max-w-lg lg:max-w-4xl mx-auto">
          <Button
            onClick={handleNext}
            disabled={!canProceed() || createOrderMutation.isPending}
            className="w-full h-12 bg-[#003A70] hover:bg-[#002855] text-white font-bold rounded-lg"
          >
            {createOrderMutation.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : currentStep === STEPS.length - 1 ? (
              <>Place Order - ₹{total.toFixed(0)}</>
            ) : (
              <>
                Continue
                <ChevronRight className="w-5 h-5 ml-2" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}