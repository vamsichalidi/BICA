import React from 'react';
import { Car, Bike } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function VehicleDisplay2D({ vehicle }) {
  if (!vehicle) return null;

  const isBike = vehicle.vehicle_type === 'bike';

  return (
    <div className="bg-white rounded-xl p-5 shadow-sm flex flex-col h-full">
      {/* 2D Vehicle Render */}
      <div className="bg-gradient-to-br from-[#003A70]/5 to-[#FFD100]/10 rounded-lg mb-4 flex items-center justify-center overflow-hidden min-h-[180px]">
        {isBike ? (
          <img 
            src="https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=400&h=250&fit=crop&q=80" 
            alt={`${vehicle.make} ${vehicle.model}`}
            className="w-full h-full object-contain"
          />
        ) : (
          <img 
            src="https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&h=250&fit=crop&q=80" 
            alt={`${vehicle.make} ${vehicle.model}`}
            className="w-full h-full object-contain"
          />
        )}
      </div>
      
      {/* Vehicle Details */}
      <div className="space-y-3 border-t pt-4 flex-1">
        <div className="grid grid-cols-3 gap-3">
          <div>
            <p className="text-[#6B6B6B] text-xs mb-1">Make</p>
            <p className="font-bold text-[#003A70] text-sm">{vehicle.make}</p>
          </div>
          <div>
            <p className="text-[#6B6B6B] text-xs mb-1">Model</p>
            <p className="font-bold text-[#003A70] text-sm">{vehicle.model}</p>
          </div>
          <div>
            <p className="text-[#6B6B6B] text-xs mb-1">Year</p>
            <p className="font-semibold text-[#1A1A1A] text-sm">{vehicle.year}</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-[#6B6B6B] text-xs mb-1">Fuel Type</p>
            <p className="font-semibold text-[#1A1A1A] text-sm capitalize">{vehicle.fuel_type}</p>
          </div>
          <div>
            <p className="text-[#6B6B6B] text-xs mb-1">Engine Size</p>
            <Badge className="bg-[#FFD100] text-[#003A70] text-xs font-bold px-2 py-1">
              {vehicle.engine} cc
            </Badge>
          </div>
        </div>
      </div>
    </div>
  );
}