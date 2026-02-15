import React from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Car, Bike } from 'lucide-react';

export default function VehicleTypeLanding() {
  const navigate = useNavigate();

  const selectVehicleType = (type) => {
    localStorage.setItem('vehicleType', type);
    navigate(createPageUrl('Home'));
  };

  return (
    <div className="min-h-screen bg-[#003A70] flex flex-col items-center justify-center lg:justify-start p-4 sm:p-6 lg:pt-12">
      <div className="w-full max-w-6xl">
        {/* Logo */}
        <div className="text-center mb-12 sm:mb-16 lg:mb-20">
          <div className="inline-flex items-baseline">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white">BICA</h1>
            <span className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#FFD100]">.</span>
          </div>
          <p className="text-white/80 text-base sm:text-lg lg:text-xl mt-2">Choose Your Vehicle Type</p>
        </div>

        {/* Vehicle Type Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
          {/* Car Option */}
          <button
            onClick={() => selectVehicleType('car')}
            className="bg-white rounded-2xl p-5 sm:p-6 lg:p-7 flex flex-col items-center justify-center hover:shadow-2xl transition-all group border-4 border-transparent hover:border-[#FFD100] min-h-[220px] sm:min-h-[240px]"
          >
            <div className="w-16 h-16 sm:w-18 sm:h-18 lg:w-20 lg:h-20 rounded-full bg-[#003A70] group-hover:bg-[#FFD100] flex items-center justify-center mb-3 transition-all">
              <Car className="w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 text-white group-hover:text-[#003A70]" />
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-[#1A1A1A] mb-2">Car</h2>
            <p className="text-[#6B6B6B] text-center text-xs sm:text-sm">Browse parts & accessories for cars</p>
          </button>

          {/* Bike Option */}
          <button
            onClick={() => selectVehicleType('bike')}
            className="bg-white rounded-2xl p-5 sm:p-6 lg:p-7 flex flex-col items-center justify-center hover:shadow-2xl transition-all group border-4 border-transparent hover:border-[#FFD100] min-h-[220px] sm:min-h-[240px]"
          >
            <div className="w-16 h-16 sm:w-18 sm:h-18 lg:w-20 lg:h-20 rounded-full bg-[#003A70] group-hover:bg-[#FFD100] flex items-center justify-center mb-3 transition-all">
              <Bike className="w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 text-white group-hover:text-[#003A70]" />
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-[#1A1A1A] mb-2">Bike</h2>
            <p className="text-[#6B6B6B] text-center text-xs sm:text-sm">Browse parts & accessories for bikes</p>
          </button>
        </div>
      </div>
    </div>
  );
}