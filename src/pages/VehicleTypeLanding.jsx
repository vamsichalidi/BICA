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
    <div className="min-h-screen bg-[#003A70] flex flex-col items-center justify-center p-6">
      <div className="max-w-lg w-full">
        {/* Logo */}
        <div className="text-center mb-12">
          <div className="inline-flex items-baseline">
            <h1 className="text-5xl font-bold text-white">BICA</h1>
            <span className="text-5xl font-bold text-[#FFD100]">.</span>
          </div>
          <p className="text-white/80 text-lg mt-2">Choose Your Vehicle Type</p>
        </div>

        {/* Vehicle Type Options */}
        <div className="grid grid-cols-1 gap-6">
          {/* Car Option */}
          <button
            onClick={() => selectVehicleType('car')}
            className="bg-white rounded-2xl p-8 flex flex-col items-center justify-center hover:shadow-2xl transition-all group border-4 border-transparent hover:border-[#FFD100]"
          >
            <div className="w-24 h-24 rounded-full bg-[#003A70] group-hover:bg-[#FFD100] flex items-center justify-center mb-4 transition-all">
              <Car className="w-12 h-12 text-white group-hover:text-[#003A70]" />
            </div>
            <h2 className="text-3xl font-bold text-[#1A1A1A] mb-2">Car</h2>
            <p className="text-[#6B6B6B] text-center">Browse parts & accessories for cars</p>
          </button>

          {/* Bike Option */}
          <button
            onClick={() => selectVehicleType('bike')}
            className="bg-white rounded-2xl p-8 flex flex-col items-center justify-center hover:shadow-2xl transition-all group border-4 border-transparent hover:border-[#FFD100]"
          >
            <div className="w-24 h-24 rounded-full bg-[#003A70] group-hover:bg-[#FFD100] flex items-center justify-center mb-4 transition-all">
              <Bike className="w-12 h-12 text-white group-hover:text-[#003A70]" />
            </div>
            <h2 className="text-3xl font-bold text-[#1A1A1A] mb-2">Bike</h2>
            <p className="text-[#6B6B6B] text-center">Browse parts & accessories for bikes</p>
          </button>
        </div>
      </div>
    </div>
  );
}