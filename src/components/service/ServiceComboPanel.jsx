import React from 'react';
import CarServiceCombosContent from '@/components/service/CarServiceCombosContent';

export default function ServiceComboPanel({ vehicle }) {
  return (
    <div className="bg-[#F4F4F4] rounded-b-xl px-2 pb-4">
      <CarServiceCombosContent vehicle={vehicle} />
    </div>
  );
}