import React from 'react';
import { useVehicle } from '@/components/vehicle/VehicleContext';
import { Bike } from 'lucide-react';
import CarServiceCombosContent from '@/components/service/CarServiceCombosContent';
import BikeServiceCombosContent from '@/components/service/BikeServiceCombosContent';

export default function ServiceComboPanel({ vehicle }) {
  const { selectedVehicle } = useVehicle();
  // Derive vehicleType reactively from context, fall back to localStorage
  const vehicleType = (selectedVehicle?.vehicle_type) || localStorage.getItem('vehicleType') || 'car';

  return (
    <div className="bg-[#F4F4F4] rounded-b-xl px-2 pb-4">
      {vehicleType === 'car' && <CarServiceCombosContent vehicle={vehicle} />}
      {vehicleType === 'bike' && <BikeServiceCombosContent vehicle={vehicle} />}
    </div>
  );
}