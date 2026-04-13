import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useCartContext } from '@/components/cart/CartContext';
import { useVehicle } from '@/components/vehicle/VehicleContext';
import PageContainer from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft, CheckCircle2, Loader2, AlertCircle,
  Banknote, Smartphone, CreditCard, Building,
  Home, Building2, Car, Bike, CalendarDays, MapPin, Tag
} from 'lucide-react';

const COMBO_NAMES = { basic: 'Basic', smart: 'Smart', proLite: 'Pro Lite', pro: 'Pro' };

const PAYMENT_METHODS = [
  {
    id: 'cash',
    label: 'Pay After Service (Cash)',
    desc: 'Pay directly to the technician after service is completed',
    icon: Banknote,
  },
  {
    id: 'upi',
    label: 'UPI (Google Pay / PhonePe / Paytm)',
    desc: 'Pay instantly using any UPI app',
    icon: Smartphone,
  },
  {
    id: 'card',
    label: 'Credit / Debit Card',
    desc: 'Visa, Mastercard, Rupay supported',
    icon: CreditCard,
  },
  {
    id: 'netbanking',
    label: 'Net Banking',
    desc: 'All major banks supported',
    icon: Building,
  },
];

function Row({ label, value, icon: Icon }) {
  return (
    <div className="flex items-start gap-2 py-2.5 border-b border-gray-50 last:border-0">
      {Icon && <Icon className="w-4 h-4 text-[#6B6B6B] shrink-0 mt-0.5" />}
      <span className="text-[#6B6B6B] text-sm shrink-0 min-w-[110px]">{label}</span>
      <span className="font-medium text-sm text-[#1A1A1A] text-right flex-1">{value || '—'}</span>
    </div>
  );
}

function OrderSummaryCard({ serviceItem, vehicle, grandTotal }) {
  const isBike = vehicle?.vehicle_type === 'bike';
  const VehicleIcon = isBike ? Bike : Car;

  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
      <div className="bg-[#003A70] px-5 py-4">
        <h2 className="font-bold text-white text-base">Order Summary</h2>
      </div>

      <div className="px-5 py-4 space-y-0">
        {vehicle && (
          <Row
            label="Vehicle"
            icon={VehicleIcon}
            value={`${vehicle.make} ${vehicle.model}${vehicle.engine_cc ? ` · ${vehicle.engine_cc}cc` : ''}${vehicle.reg_number ? ` · ${vehicle.reg_number}` : ''}`}
          />
        )}

        {serviceItem && (
          <>
            <Row
              label="Service Plan"
              icon={Tag}
              value={serviceItem.title || COMBO_NAMES[serviceItem.serviceComboId] || serviceItem.serviceComboId || '—'}
            />
            <Row
              label="Service Type"
              icon={serviceItem.serviceMode === 'home' ? Home : Building2}
              value={serviceItem.serviceMode === 'home' ? 'Home Service' : 'Garage Drop-in'}
            />
            {serviceItem.serviceDate && (
              <Row
                label="Date & Time"
                icon={CalendarDays}
                value={`${serviceItem.serviceDate}${serviceItem.serviceSlot ? ` · ${serviceItem.serviceSlot}` : ''}`}
              />
            )}
            {serviceItem.serviceMode === 'home' && serviceItem.homeAddressLine1 && (
              <Row
                label="Address"
                icon={MapPin}
                value={[serviceItem.homeAddressLine1, serviceItem.homeCity, serviceItem.homePincode].filter(Boolean).join(', ')}
              />
            )}
            {serviceItem.serviceMode === 'garage' && serviceItem.garagePincode && (
              <Row
                label="Garage Pincode"
                icon={MapPin}
                value={serviceItem.garagePincode}
              />
            )}
          </>
        )}
      </div>

      <div className="mx-5 mb-5 bg-[#003A70]/5 rounded-xl px-5 py-4 flex items-center justify-between">
        <span className="font-bold text-[#1A1A1A]">Total Amount</span>
        <span className="text-2xl font-bold text-[#003A70]">₹{grandTotal?.toLocaleString('en-IN')}</span>
      </div>
    </div>
  );
}

export default function CheckoutPayment() {
  const navigate = useNavigate();
  const { items, grandTotal, customerId, refreshCart } = useCartContext();
  const { selectedVehicle } = useVehicle();

  const [selectedMethod, setSelectedMethod] = useState('cash');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (customerId && refreshCart) refreshCart();
  }, [customerId]);

  const serviceItem = items.find(i => i.itemType === 'service_combo');
  const total = grandTotal || 0;

  const isOnline = selectedMethod !== 'cash';
  const btnText = isOnline
    ? `Proceed to Pay ₹${total.toLocaleString('en-IN')}`
    : 'Confirm Booking';

  const handleConfirm = async () => {
    setError('');
    setProcessing(true);

    try {
      if (selectedMethod === 'cash') {
        // Update booking record with payment method
        const bookings = await base44.entities.Booking.filter({ status: 'pending' });
        // Find the matching booking (most recent)
        if (bookings.length > 0) {
          const latest = bookings.sort((a, b) => new Date(b.created_date) - new Date(a.created_date))[0];
          await base44.entities.Booking.update(latest.id, {
            status: 'confirmed',
          });
          navigate(`/checkout/success?bookingId=${latest.id}&method=cash`);
        } else {
          // No booking found, still proceed
          navigate(`/checkout/success?method=cash`);
        }
      } else {
        // Load Razorpay script
        await loadRazorpay();

        const options = {
          key: 'rzp_test_placeholder', // Replace with actual Razorpay key
          amount: total * 100,
          currency: 'INR',
          name: 'BICA Auto Services',
          description: serviceItem?.title || 'Vehicle Service',
          prefill: {
            name: serviceItem?.contactPhone ? '' : '',
            contact: serviceItem?.contactPhone || '',
          },
          theme: { color: '#003A70' },
          handler: async (response) => {
            // Payment successful
            const bookings = await base44.entities.Booking.filter({ status: 'pending' });
            if (bookings.length > 0) {
              const latest = bookings.sort((a, b) => new Date(b.created_date) - new Date(a.created_date))[0];
              await base44.entities.Booking.update(latest.id, {
                status: 'confirmed',
              });
              navigate(`/checkout/success?bookingId=${latest.id}&method=online&paymentId=${response.razorpay_payment_id}`);
            } else {
              navigate(`/checkout/success?method=online&paymentId=${response.razorpay_payment_id}`);
            }
            setProcessing(false);
          },
          modal: {
            ondismiss: () => {
              setProcessing(false);
              setError('Payment was cancelled. Please try again.');
            }
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', (response) => {
          setProcessing(false);
          setError(`Payment failed: ${response.error?.description || 'Please try again.'}`);
        });
        rzp.open();
        return; // don't reset processing — Razorpay handles it
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      if (selectedMethod === 'cash') setProcessing(false);
    }
  };

  const loadRazorpay = () => {
    return new Promise((resolve, reject) => {
      if (window.Razorpay) return resolve();
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = resolve;
      script.onerror = () => reject(new Error('Failed to load payment gateway'));
      document.body.appendChild(script);
    });
  };

  const CtaButton = (
    <Button
      onClick={handleConfirm}
      disabled={processing}
      className="w-full h-13 text-base font-bold bg-[#FFD100] hover:bg-[#e6bc00] text-[#003A70] rounded-xl disabled:opacity-60"
      style={{ height: '52px' }}
    >
      {processing
        ? <><Loader2 className="w-5 h-5 animate-spin mr-2" />Processing…</>
        : btnText}
    </Button>
  );

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      {/* Header */}
      <div className="bg-[#003A70] text-white pt-10 pb-5">
        <PageContainer>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="p-1.5 rounded-full hover:bg-white/10 transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold flex-1">Checkout</h1>
            <span className="text-sm text-white/60">₹{total.toLocaleString('en-IN')}</span>
          </div>
        </PageContainer>
      </div>

      <PageContainer className="py-6 lg:py-10">
        <div className="flex flex-col lg:flex-row-reverse gap-6 lg:gap-8 lg:items-start">

          {/* ORDER SUMMARY — top on mobile, right on desktop */}
          <div className="w-full lg:w-80 xl:w-96 shrink-0 lg:sticky lg:top-6">
            <OrderSummaryCard
              serviceItem={serviceItem}
              vehicle={selectedVehicle}
              grandTotal={total}
            />
          </div>

          {/* PAYMENT METHODS — below on mobile, left on desktop */}
          <div className="flex-1 min-w-0 space-y-4">
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100">
                <h2 className="font-bold text-[#1A1A1A] text-base">Select Payment Method</h2>
                <p className="text-sm text-[#6B6B6B] mt-0.5">Choose how you'd like to pay</p>
              </div>
              <div className="p-4 space-y-3">
                {PAYMENT_METHODS.map((method) => {
                  const Icon = method.icon;
                  const isSelected = selectedMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      onClick={() => setSelectedMethod(method.id)}
                      className={`w-full flex items-start gap-4 p-4 rounded-xl border-2 transition-all text-left ${
                        isSelected
                          ? 'border-[#003A70] bg-[#003A70]/5'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {/* Radio indicator */}
                      <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        isSelected ? 'border-[#003A70]' : 'border-gray-300'
                      }`}>
                        {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-[#003A70]" />}
                      </div>

                      <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${isSelected ? 'text-[#003A70]' : 'text-[#6B6B6B]'}`} />

                      <div className="flex-1">
                        <p className={`font-semibold text-sm ${isSelected ? 'text-[#003A70]' : 'text-[#1A1A1A]'}`}>
                          {method.label}
                          {method.id === 'cash' && (
                            <span className="ml-2 text-xs font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Default</span>
                          )}
                        </p>
                        <p className="text-xs text-[#6B6B6B] mt-0.5">{method.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Security note */}
            <div className="flex items-center gap-2 text-xs text-[#6B6B6B] px-1">
              <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
              <span>All payments are secured and encrypted. Your data is safe with us.</span>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* CTA — desktop only (mobile has sticky) */}
            <div className="hidden lg:block">
              {CtaButton}
              <button onClick={() => navigate(-1)} className="w-full text-center text-sm text-[#6B6B6B] hover:text-[#003A70] mt-3 py-1 transition-colors">
                ← Back to Cart
              </button>
            </div>
          </div>
        </div>
      </PageContainer>

      {/* Mobile sticky bottom CTA */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 z-40 safe-area-bottom">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-[#6B6B6B]">Total</span>
          <span className="font-bold text-[#003A70]">₹{total.toLocaleString('en-IN')}</span>
        </div>
        {CtaButton}
      </div>
    </div>
  );
}