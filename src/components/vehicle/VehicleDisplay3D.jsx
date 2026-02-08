import React from 'react';
import { Car, Bike } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function VehicleDisplay3D({ vehicle }) {
  if (!vehicle) return null;

  // Static placeholder images - will be replaced with API-driven images
  const getVehicleImage = () => {
    if (vehicle.vehicle_type === 'bike') {
      return 'https://images.unsplash.com/photo-1558981359-219d6364c9c8?w=400&h=300&fit=crop';
    }
    return 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=400&h=300&fit=crop';
  };

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm flex flex-col h-full w-[340px]">
      {/* Vehicle Image */}
      <div className="relative rounded-lg overflow-hidden mb-3 bg-gradient-to-br from-[#003A70]/5 to-[#FFD100]/10">
        <img 
          src={getVehicleImage()} 
          alt={`${vehicle.make} ${vehicle.model}`}
          className="w-full h-[140px] object-contain"
        />
      </div>
      
      {/* Vehicle Details */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-[#6B6B6B] text-xs mb-0.5">Make</p>
            <p className="font-bold text-[#003A70] text-sm">{vehicle.make}</p>
          </div>
          <div>
            <p className="text-[#6B6B6B] text-xs mb-0.5">Model</p>
            <p className="font-bold text-[#003A70] text-sm">{vehicle.model}</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-[#6B6B6B] text-xs mb-0.5">Year</p>
            <p className="font-semibold text-[#1A1A1A] text-sm">{vehicle.year}</p>
          </div>
          <div>
            <p className="text-[#6B6B6B] text-xs mb-0.5">Fuel Type</p>
            <p className="font-semibold text-[#1A1A1A] text-sm capitalize">{vehicle.fuel_type}</p>
          </div>
        </div>
        
        <div>
          <p className="text-[#6B6B6B] text-xs mb-1">Engine Size</p>
          <Badge className="bg-[#FFD100] text-[#003A70] text-xs font-bold px-2.5 py-1">
            {vehicle.engine} cc
          </Badge>
        </div>
      </div>
    </div>
  );
}