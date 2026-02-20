import React, { useState } from 'react';
import { Car, Bike } from 'lucide-react';
import CarServiceCombosContent from '@/components/service/CarServiceCombosContent';

export default function ServiceComboPanel({ vehicle }) {
  const vehicleType = localStorage.getItem('vehicleType') || 'car';
  const [tab, setTab] = useState(vehicleType === 'bike' ? 'bike' : 'car');

  return (
    <div className="bg-[#F4F4F4] rounded-b-xl px-2 pb-4">
      {/* Tab Toggle */}
      <div className="flex gap-2 pt-4 pb-2">
        <button
          onClick={() => setTab('car')}
          className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold transition-all border ${
            tab === 'car'
              ? 'bg-[#003A70] text-white border-[#003A70]'
              : 'bg-white text-[#003A70] border-[#003A70]/30 hover:border-[#003A70]'
          }`}
        >
          <Car className="w-4 h-4" />
          Car Service
        </button>
        <button
          onClick={() => setTab('bike')}
          className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-semibold transition-all border ${
            tab === 'bike'
              ? 'bg-[#003A70] text-white border-[#003A70]'
              : 'bg-white text-[#003A70] border-[#003A70]/30 hover:border-[#003A70]'
          }`}
        >
          <Bike className="w-4 h-4" />
          Bike Service
        </button>
      </div>

      {/* Content */}
      {tab === 'car' && <CarServiceCombosContent vehicle={vehicle} />}

      {tab === 'bike' && (
        <div className="mt-4 p-8 bg-white rounded-2xl border border-gray-200 text-center">
          <Bike className="w-12 h-12 text-[#003A70]/20 mx-auto mb-3" />
          <p className="font-semibold text-[#1A1A1A] text-base">Bike Service Plans Coming Soon</p>
          <p className="text-xs text-[#6B6B6B] mt-1">We're working on exciting plans for bikes. Stay tuned!</p>
        </div>
      )}
    </div>
  );
}