import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useVehicle } from '@/components/vehicle/VehicleContext';
import PageContainer from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import {
  CheckCircle2, Car, Bike, Home, Building2,
  CalendarDays, MapPin, Tag, Banknote, CreditCard, Loader2
} from 'lucide-react';

const COMBO_NAMES = { basic: 'Basic', smart: 'Smart', proLite: 'Pro Lite', pro: 'Pro' };

function Row({ label, value, icon: Icon }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-2 py-2.5 border-b border-gray-50 last:border-0">
      {Icon && <Icon className="w-4 h-4 text-[#6B6B6B] shrink-0 mt-0.5" />}
      <span className="text-[#6B6B6B] text-sm shrink-0 min-w-[110px]">{label}</span>
      <span className="font-medium text-sm text-[#1A1A1A] flex-1 text-right">{value}</span>
    </div>
  );
}

export default function CheckoutSuccess() {
  const navigate = useNavigate();
  const { selectedVehicle } = useVehicle();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  const params = new URLSearchParams(window.location.search);
  const bookingId = params.get('bookingId');
  const method = params.get('method') || 'cash';
  const paymentId = params.get('paymentId');

  useEffect(() => {
    const load = async () => {
      if (bookingId) {
        try {
          const bookings = await base44.entities.Booking.filter({ id: bookingId });
          if (bookings.length > 0) setBooking(bookings[0]);
        } catch (_) {}
      }
      setLoading(false);
    };
    load();
  }, [bookingId]);

  const isBike = selectedVehicle?.vehicle_type === 'bike' || booking?.vehicleType === 'bike';
  const VehicleIcon = isBike ? Bike : Car;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F4F4] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F4F4] pb-16">
      <div className="bg-[#003A70] pt-12 pb-16 text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/10 mb-4">
          <CheckCircle2 className="w-10 h-10 text-[#FFD100]" />
        </div>
        <h1 className="text-2xl font-bold text-white">Booking Confirmed!</h1>
        <p className="text-white/70 mt-1 text-sm">
          {method === 'cash' ? 'Pay after service completion.' : 'Payment received successfully.'}
        </p>
        {booking?.bookingRef && (
          <div className="mt-3 inline-block bg-white/10 px-4 py-1.5 rounded-full">
            <span className="text-white/60 text-xs">Ref: </span>
            <span className="text-white text-sm font-mono font-bold">{booking.bookingRef}</span>
          </div>
        )}
      </div>

      <PageContainer className="-mt-8 pb-10">
        <div className="max-w-lg mx-auto space-y-4">

          {/* Vehicle + Service */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h2 className="font-bold text-[#1A1A1A] text-base flex items-center gap-2">
                <VehicleIcon className="w-5 h-5 text-[#003A70]" />
                Booking Details
              </h2>
            </div>
            <div className="px-5 py-2">
              {booking ? (
                <>
                  <Row label="Vehicle" icon={VehicleIcon}
                    value={`${booking.vehicleMake} ${booking.vehicleModel}${booking.engineCC ? ` · ${booking.engineCC}cc` : ''}`} />
                  <Row label="Service Plan" icon={Tag}
                    value={booking.comboName || COMBO_NAMES[booking.comboId] || booking.comboId} />
                  <Row
                    label="Service Type"
                    icon={booking.serviceMode === 'home' ? Home : Building2}
                    value={booking.serviceMode === 'home' ? 'Home Service' : 'Garage Drop-in'}
                  />
                  {(booking.selectedDate || booking.selectedTime) && (
                    <Row label="Date & Time" icon={CalendarDays}
                      value={[booking.selectedDate, booking.selectedTime].filter(Boolean).join(' · ')} />
                  )}
                  {booking.serviceMode === 'home' && booking.homeAddressLine1 && (
                    <Row label="Address" icon={MapPin}
                      value={[booking.homeAddressLine1, booking.homeCity, booking.homePincode].filter(Boolean).join(', ')} />
                  )}
                  {booking.serviceMode === 'garage' && booking.selectedGarageName && (
                    <Row label="Garage" icon={MapPin} value={booking.selectedGarageName} />
                  )}
                  <Row label="Name" value={booking.name} />
                  <Row label="Mobile" value={booking.mobileNumber} />
                </>
              ) : (
                <>
                  {selectedVehicle && (
                    <Row label="Vehicle" icon={VehicleIcon}
                      value={`${selectedVehicle.make} ${selectedVehicle.model}${selectedVehicle.engine_cc ? ` · ${selectedVehicle.engine_cc}cc` : ''}`} />
                  )}
                  <p className="text-sm text-[#6B6B6B] py-3 text-center">Booking details not available.</p>
                </>
              )}
            </div>
          </div>

          {/* Payment info */}
          <div className="bg-white rounded-2xl shadow-sm px-5 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {method === 'cash'
                  ? <Banknote className="w-5 h-5 text-[#003A70]" />
                  : <CreditCard className="w-5 h-5 text-[#003A70]" />}
                <div>
                  <p className="font-semibold text-sm text-[#1A1A1A]">
                    {method === 'cash' ? 'Pay After Service' : 'Online Payment'}
                  </p>
                  {paymentId && (
                    <p className="text-xs text-[#6B6B6B] font-mono mt-0.5">{paymentId}</p>
                  )}
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#6B6B6B]">Amount</p>
                <p className="font-bold text-[#003A70]">
                  ₹{(booking?.totalPrice || 0).toLocaleString('en-IN')}
                </p>
              </div>
            </div>
            {method === 'cash' && (
              <div className="mt-3 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-xs text-amber-800">
                💡 Payment will be collected by the technician after service completion.
              </div>
            )}
          </div>

          {/* WhatsApp note */}
          <div className="bg-green-50 border border-green-200 rounded-2xl px-5 py-4 flex items-start gap-3">
            <span className="text-2xl">📱</span>
            <div>
              <p className="font-semibold text-green-800 text-sm">Updates via WhatsApp</p>
              <p className="text-xs text-green-700 mt-0.5">
                You'll receive booking confirmation and technician details on your registered mobile number.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-3 pt-2">
            <Button
              onClick={() => navigate('/')}
              className="w-full h-12 bg-[#003A70] hover:bg-[#002855] text-white font-bold rounded-xl"
            >
              Back to Home
            </Button>
            <Button
              onClick={() => navigate('/UnifiedCart')}
              variant="outline"
              className="w-full h-12 border-2 border-[#003A70] text-[#003A70] font-semibold rounded-xl"
            >
              View Cart
            </Button>
          </div>
        </div>
      </PageContainer>
    </div>
  );
}