import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Car, Bike } from 'lucide-react';
import { useVehicle } from '@/components/vehicle/VehicleContext';

export default function VehicleTypeLanding() {
  const navigate = useNavigate();
  const { clearVehicle } = useVehicle();
  const [selectedType, setSelectedType] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const selectVehicleType = (type) => {
    setSelectedType(type);
    setIsLoading(true);

    setTimeout(async () => {
      const current = localStorage.getItem('vehicleType');
      if (current && current !== type) {
        // Clear vehicle context + localStorage when switching type
        await clearVehicle();
      }
      localStorage.setItem('vehicleType', type);
      navigate(createPageUrl('Home'));
    }, 200);
  };

  return (
    <div className="w-full overflow-x-hidden">
      {/* Hero Section — full viewport, centered */}
      <section className="min-h-screen bg-[#003A70] flex flex-col items-center justify-center p-4 sm:p-6 w-full">
        <div className="w-full max-w-5xl px-4 sm:px-6">
          {/* Logo */}
          <div className="text-center mb-16 sm:mb-20 lg:mb-24">
            <div className="inline-flex items-baseline">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white">BICA</h1>
              <span className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#FFD100]">.</span>
            </div>
            <p className="text-white/80 text-base sm:text-lg lg:text-xl mt-3">Choose Your Vehicle to Continue</p>
          </div>

          {/* Vehicle Type Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 lg:gap-8 max-w-4xl mx-auto w-full">
            {/* Car Option */}
            <button
              onClick={() => selectVehicleType('car')}
              disabled={isLoading}
              className={`bg-white rounded-2xl p-6 sm:p-8 lg:p-10 flex flex-col items-center justify-center transition-all group border-4 border-transparent min-h-[280px] sm:min-h-[320px] relative overflow-hidden ${
                selectedType === 'car'
                  ? 'shadow-2xl border-[#FFD100] scale-[0.98]'
                  : 'hover:shadow-2xl hover:border-[#FFD100]'
              } ${isLoading && selectedType === 'car' ? 'opacity-90' : ''}`}
            >
              {selectedType === 'car' && isLoading ? (
                <div className="flex flex-col items-center justify-center">
                  <CarLoader />
                  <p className="text-xs text-[#6B6B6B] mt-4 font-semibold">Loading Car Selection…</p>
                </div>
              ) : (
                <>
                  <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full bg-[#003A70] group-hover:bg-[#FFD100] flex items-center justify-center mb-4 transition-all">
                    <Car className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 text-white group-hover:text-[#003A70]" />
                  </div>
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1A1A1A] mb-2">Car</h2>
                  <p className="text-[#6B6B6B] text-center text-sm sm:text-base">Book service for your car</p>
                </>
              )}
            </button>

            {/* Bike Option */}
            <button
              onClick={() => selectVehicleType('bike')}
              disabled={isLoading}
              className={`bg-white rounded-2xl p-6 sm:p-8 lg:p-10 flex flex-col items-center justify-center transition-all group border-4 border-transparent min-h-[280px] sm:min-h-[320px] relative overflow-hidden ${
                selectedType === 'bike'
                  ? 'shadow-2xl border-[#FFD100] scale-[0.98]'
                  : 'hover:shadow-2xl hover:border-[#FFD100]'
              } ${isLoading && selectedType === 'bike' ? 'opacity-90' : ''}`}
            >
              {selectedType === 'bike' && isLoading ? (
                <div className="flex flex-col items-center justify-center">
                  <BikeLoader />
                  <p className="text-xs text-[#6B6B6B] mt-4 font-semibold">Loading Bike Selection…</p>
                </div>
              ) : (
                <>
                  <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full bg-[#003A70] group-hover:bg-[#FFD100] flex items-center justify-center mb-4 transition-all">
                    <Bike className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 text-white group-hover:text-[#003A70]" />
                  </div>
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1A1A1A] mb-2">Bike</h2>
                  <p className="text-[#6B6B6B] text-center text-sm sm:text-base">Book service for your bike</p>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* SEO Content Section — below the fold */}
      <section className="bg-white py-16 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#003A70] mb-4">India's Trusted Car &amp; Bike Service Platform</h2>
          <p className="text-[#6B6B6B] text-base sm:text-lg mb-8 leading-relaxed">
            BICA connects you with professional mechanics for car and bike servicing, repairs, and genuine spare parts — all at your doorstep or at a garage near you across India.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-12">
            <div>
              <h3 className="text-lg font-semibold text-[#003A70] mb-2">Car Servicing</h3>
              <p className="text-[#6B6B6B] text-sm leading-relaxed">
                Complete car service packages — basic, smart, pro-lite and pro — covering oil change, filter replacement, brake inspection, AC check and more.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#003A70] mb-2">Bike Servicing</h3>
              <p className="text-[#6B6B6B] text-sm leading-relaxed">
                Two-wheeler service plans for all major brands including Honda, Hero, Bajaj, TVS and Royal Enfield — with home pickup available.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#003A70] mb-2">Genuine Spare Parts</h3>
              <p className="text-[#6B6B6B] text-sm leading-relaxed">
                Order OEM and aftermarket spare parts online for cars and bikes. Fast delivery with fitment guarantee.
              </p>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-8">
            <h3 className="text-lg font-semibold text-[#003A70] mb-3">Why Choose BICA?</h3>
            <ul className="list-disc list-inside text-[#6B6B6B] text-sm space-y-2">
              <li>Transparent pricing — no hidden charges</li>
              <li>Certified mechanics with warranty on service</li>
              <li>Home service &amp; garage drop-off options</li>
              <li>Genuine parts with fitment confirmation</li>
              <li>Serving customers across major Indian cities</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

// Branded Car Loader
function CarLoader() {
  return (
    <div className="flex flex-col items-center gap-4">
      <style>{`
        @keyframes carMove {
          0% { transform: translateX(-20px); }
          50% { transform: translateX(20px); }
          100% { transform: translateX(-20px); }
        }
        .car-animate { animation: carMove 1.5s ease-in-out infinite; }
      `}</style>
      <svg className="car-animate" width="64" height="40" viewBox="0 0 64 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="8" y="18" width="48" height="12" rx="2" fill="#003A70" />
        <circle cx="16" cy="32" r="4" fill="#FFD100" />
        <circle cx="48" cy="32" r="4" fill="#FFD100" />
        <rect x="20" y="8" width="24" height="10" rx="2" fill="#003A70" opacity="0.7" />
      </svg>
      <div className="flex gap-1">
        <div className="w-2 h-2 rounded-full bg-[#003A70] animate-pulse" style={{ animationDelay: '0s' }} />
        <div className="w-2 h-2 rounded-full bg-[#003A70] animate-pulse" style={{ animationDelay: '0.2s' }} />
        <div className="w-2 h-2 rounded-full bg-[#003A70] animate-pulse" style={{ animationDelay: '0.4s' }} />
      </div>
    </div>
  );
}

// Branded Bike Loader
function BikeLoader() {
  return (
    <div className="flex flex-col items-center gap-4">
      <style>{`
        @keyframes bikeMove {
          0% { transform: translateX(-15px); }
          50% { transform: translateX(15px); }
          100% { transform: translateX(-15px); }
        }
        .bike-animate { animation: bikeMove 1.5s ease-in-out infinite; }
        @keyframes wheelSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .wheel-spin { animation: wheelSpin 1s linear infinite; }
      `}</style>
      <svg className="bike-animate" width="64" height="40" viewBox="0 0 64 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Rear wheel */}
        <circle cx="16" cy="30" r="8" fill="none" stroke="#003A70" strokeWidth="2" className="wheel-spin" />
        <circle cx="16" cy="30" r="4" fill="#FFD100" />
        {/* Frame */}
        <rect x="20" y="12" width="20" height="18" rx="1" fill="#003A70" opacity="0.8" />
        {/* Front wheel */}
        <circle cx="48" cy="30" r="8" fill="none" stroke="#003A70" strokeWidth="2" className="wheel-spin" style={{ animationDirection: 'reverse' }} />
        <circle cx="48" cy="30" r="4" fill="#FFD100" />
      </svg>
      <div className="flex gap-1">
        <div className="w-2 h-2 rounded-full bg-[#003A70] animate-pulse" style={{ animationDelay: '0s' }} />
        <div className="w-2 h-2 rounded-full bg-[#003A70] animate-pulse" style={{ animationDelay: '0.2s' }} />
        <div className="w-2 h-2 rounded-full bg-[#003A70] animate-pulse" style={{ animationDelay: '0.4s' }} />
      </div>
    </div>
  );
}