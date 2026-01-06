import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ChevronLeft, ChevronRight, Check, MapPin, Truck, CreditCard, Loader2, LocateFixed } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

const STEPS = ['Address', 'Delivery', 'Payment', 'Review'];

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
    deliveryMethod: 'standard',
    paymentMethod: 'card',
  });
  const [isLocating, setIsLocating] = useState(false);

  const { data: cartItems = [] } = useQuery({
    queryKey: ['cartItems'],
    queryFn: () => base44.entities.CartItem.list(),
  });

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryCosts = {
    standard: subtotal >= 500 ? 0 : 49,
    express: 99,
    next_day: 149,
    click_collect: 0,
  };
  const deliveryFee = deliveryCosts[formData.deliveryMethod];
  const total = subtotal + deliveryFee;

  const createOrderMutation = useMutation({
    mutationFn: async () => {
      const orderNumber = 'BICA-' + Date.now().toString(36).toUpperCase();
      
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
        delivery_method: formData.deliveryMethod,
        payment_method: formData.paymentMethod,
        estimated_delivery: new Date(Date.now() + (formData.deliveryMethod === 'next_day' ? 1 : formData.deliveryMethod === 'express' ? 2 : 4) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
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

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        // Use reverse geocoding to get address
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`
        );
        const data = await response.json();
        
        if (data && data.address) {
          const addr = data.address;
          setFormData(prev => ({
            ...prev,
            addressLine1: [addr.house_number, addr.road].filter(Boolean).join(' ') || addr.suburb || '',
            addressLine2: addr.neighbourhood || addr.suburb || '',
            city: addr.city || addr.town || addr.village || addr.state_district || '',
            postcode: addr.postcode || '',
          }));
        }
        setIsLocating(false);
      },
      (error) => {
        setIsLocating(false);
        alert('Unable to retrieve your location. Please enter address manually.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return formData.fullName && formData.addressLine1 && formData.city && formData.postcode && formData.phone;
      case 1:
        return formData.deliveryMethod;
      case 2:
        return formData.paymentMethod;
      case 3:
        return true;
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
        <div className="max-w-lg mx-auto flex items-center h-14 px-4">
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
      <div className="bg-white px-4 py-4 border-b">
        <div className="max-w-lg mx-auto flex items-center justify-between">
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

      <div className="px-4 py-5 pb-32">
        {/* Step 1: Address */}
        {currentStep === 0 && (
          <div className="bg-white rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#003A70]" />
                <h2 className="font-semibold text-[#1A1A1A]">Delivery Address</h2>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleUseCurrentLocation}
                disabled={isLocating}
                className="text-[#003A70] border-[#003A70] hover:bg-[#003A70]/5"
              >
                {isLocating ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-1" />
                ) : (
                  <LocateFixed className="w-4 h-4 mr-1" />
                )}
                Use Current Location
              </Button>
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
                  onChange={(e) => handleInputChange('postcode', e.target.value)}
                  className="mt-1 h-11"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                className="mt-1 h-11"
              />
            </div>
          </div>
        )}

        {/* Step 2: Delivery Method */}
        {currentStep === 1 && (
          <div className="bg-white rounded-xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <Truck className="w-5 h-5 text-[#003A70]" />
              <h2 className="font-semibold text-[#1A1A1A]">Delivery Method</h2>
            </div>
            
            <RadioGroup 
              value={formData.deliveryMethod} 
              onValueChange={(v) => handleInputChange('deliveryMethod', v)}
              className="space-y-3"
            >
              <label className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer ${
                formData.deliveryMethod === 'standard' ? 'border-[#003A70] bg-[#003A70]/5' : 'border-gray-200'
              }`}>
                <div className="flex items-center gap-3">
                  <RadioGroupItem value="standard" />
                  <div>
                    <p className="font-medium text-[#1A1A1A]">Standard Delivery</p>
                    <p className="text-sm text-[#6B6B6B]">3-5 business days</p>
                  </div>
                </div>
                <span className={`font-semibold ${subtotal >= 50 ? 'text-green-600' : 'text-[#1A1A1A]'}`}>
                  {subtotal >= 500 ? 'FREE' : '₹49'}
                </span>
              </label>
              
              <label className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer ${
                formData.deliveryMethod === 'express' ? 'border-[#003A70] bg-[#003A70]/5' : 'border-gray-200'
              }`}>
                <div className="flex items-center gap-3">
                  <RadioGroupItem value="express" />
                  <div>
                    <p className="font-medium text-[#1A1A1A]">Express Delivery</p>
                    <p className="text-sm text-[#6B6B6B]">1-2 business days</p>
                  </div>
                </div>
                <span className="font-semibold text-[#1A1A1A]">₹99</span>
              </label>
              
              <label className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer ${
                formData.deliveryMethod === 'next_day' ? 'border-[#003A70] bg-[#003A70]/5' : 'border-gray-200'
              }`}>
                <div className="flex items-center gap-3">
                  <RadioGroupItem value="next_day" />
                  <div>
                    <p className="font-medium text-[#1A1A1A]">Next Day Delivery</p>
                    <p className="text-sm text-[#6B6B6B]">Order before 3pm</p>
                  </div>
                </div>
                <span className="font-semibold text-[#1A1A1A]">₹149</span>
              </label>
              
              <label className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer ${
                formData.deliveryMethod === 'click_collect' ? 'border-[#003A70] bg-[#003A70]/5' : 'border-gray-200'
              }`}>
                <div className="flex items-center gap-3">
                  <RadioGroupItem value="click_collect" />
                  <div>
                    <p className="font-medium text-[#1A1A1A]">Click & Collect</p>
                    <p className="text-sm text-[#6B6B6B]">Ready in 2 hours</p>
                  </div>
                </div>
                <span className="font-semibold text-green-600">FREE</span>
              </label>
            </RadioGroup>
          </div>
        )}

        {/* Step 3: Payment Method */}
        {currentStep === 2 && (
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

        {/* Step 4: Review Order */}
        {currentStep === 3 && (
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
              <h3 className="font-medium text-[#1A1A1A] mb-2">Delivery Address</h3>
              <p className="text-sm text-[#6B6B6B]">
                {formData.fullName}<br />
                {formData.addressLine1}<br />
                {formData.addressLine2 && <>{formData.addressLine2}<br /></>}
                {formData.city}, {formData.postcode}<br />
                {formData.phone}
              </p>
            </div>

            <div className="bg-white rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-[#6B6B6B]">Subtotal</span>
                <span className="text-[#1A1A1A]">₹{subtotal.toFixed(0)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#6B6B6B]">Delivery</span>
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
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-40">
        <div className="max-w-lg mx-auto">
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