import React from 'react';
import { Bike } from 'lucide-react';
import CarServiceCombosContent from '@/components/service/CarServiceCombosContent';

export default function ServiceComboPanel({ vehicle }) {
  const vehicleType = localStorage.getItem('vehicleType') || 'car';

  return (
    <div className="bg-[#F4F4F4] rounded-b-xl px-2 pb-4">
      {vehicleType === 'car' && <CarServiceCombosContent vehicle={vehicle} />}

      {vehicleType === 'bike' && (
        <div className="mt-4 p-10 bg-white rounded-2xl border border-gray-200 text-center">
          <Bike className="w-12 h-12 text-[#003A70]/20 mx-auto mb-3" />
          <p className="font-semibold text-[#1A1A1A] text-base">Bike Service Plans Coming Soon</p>
          <p className="text-xs text-[#6B6B6B] mt-1">We're working on exciting plans for bikes. Stay tuned!</p>
        </div>
      )}
    </div>
  );
}