import React from 'react';
import { Bike } from 'lucide-react';
import CarServiceCombosContent from '@/components/service/CarServiceCombosContent';
import BikeServiceCombosContent from '@/components/service/BikeServiceCombosContent';

export default function ServiceComboPanel({ vehicle }) {
  const vehicleType = localStorage.getItem('vehicleType') || 'car';

  return (
    <div className="bg-[#F4F4F4] rounded-b-xl px-2 pb-4">
      {vehicleType === 'car' && <CarServiceCombosContent vehicle={vehicle} />}
      {vehicleType === 'bike' && <BikeServiceCombosContent vehicle={vehicle} />}
    </div>
  );
}