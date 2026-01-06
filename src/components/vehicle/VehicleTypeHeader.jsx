import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Car, Bike, ChevronDown } from 'lucide-react';

export default function VehicleTypeHeader() {
  const vehicleType = localStorage.getItem('selectedVehicleType') || 'car';
  
  return (
    <Link 
      to={createPageUrl('Landing')}
      className="flex items-center gap-1.5 bg-white/10 rounded-full px-3 py-1.5 text-white text-sm"
    >
      {vehicleType === 'car' ? (
        <Car className="w-4 h-4" />
      ) : (
        <Bike className="w-4 h-4" />
      )}
      <span className="capitalize">{vehicleType}</span>
      <ChevronDown className="w-3 h-3" />
    </Link>
  );
}