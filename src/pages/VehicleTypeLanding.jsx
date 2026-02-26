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
    <div className="min-h-screen bg-[#003A70] flex flex-col items-center justify-center p-4 sm:p-6 w-full overflow-x-hidden">
      <div className="w-full max-w-5xl px-4 sm:px-6">
        {/* Logo */}
        <div className="text-center mb-16 sm:mb-20 lg:mb-24">
          <div className="inline-flex items-baseline">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white">BICA</h1>
            <span className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#FFD100]">.</span>
          </div>
          <p className="text-white/80 text-base sm:text-lg lg:text-xl mt-3">Choose Your Vehicle Type</p>
        </div>

        {/* Vehicle Type Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 lg:gap-8 max-w-4xl mx-auto w-full">
          {/* Car Option */}
          <button
            onClick={() => selectVehicleType('car')}
            className="bg-white rounded-2xl p-6 sm:p-8 lg:p-10 flex flex-col items-center justify-center hover:shadow-2xl transition-all group border-4 border-transparent hover:border-[#FFD100] min-h-[280px] sm:min-h-[320px]"
          >
            <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full bg-[#003A70] group-hover:bg-[#FFD100] flex items-center justify-center mb-4 transition-all">
              <Car className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 text-white group-hover:text-[#003A70]" />
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1A1A1A] mb-2">Car</h2>
            <p className="text-[#6B6B6B] text-center text-sm sm:text-base">Browse parts & accessories for cars</p>
          </button>

          {/* Bike Option */}
          <button
            onClick={() => selectVehicleType('bike')}
            className="bg-white rounded-2xl p-6 sm:p-8 lg:p-10 flex flex-col items-center justify-center hover:shadow-2xl transition-all group border-4 border-transparent hover:border-[#FFD100] min-h-[280px] sm:min-h-[320px]"
          >
            <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full bg-[#003A70] group-hover:bg-[#FFD100] flex items-center justify-center mb-4 transition-all">
              <Bike className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 text-white group-hover:text-[#003A70]" />
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1A1A1A] mb-2">Bike</h2>
            <p className="text-[#6B6B6B] text-center text-sm sm:text-base">Browse parts & accessories for bikes</p>
          </button>
        </div>
      </div>
    </div>
  );
}