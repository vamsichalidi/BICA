import React from 'react';
import { Car, Package, CheckCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const getRecommendedParts = (vehicle, serviceType) => {
  // Default parts based on vehicle type
  const baseParts = [];
  
  // Engine Oil recommendation based on engine size
  if (vehicle.engine) {
    const engineCC = parseInt(vehicle.engine);
    let oilSpec = '5W-30';
    let oilQuantity = 3.5;
    
    if (engineCC <= 1200) {
      oilSpec = '5W-30 or 10W-40';
      oilQuantity = 3.0;
    } else if (engineCC <= 1600) {
      oilSpec = '5W-30 or 10W-40';
      oilQuantity = 3.5;
    } else if (engineCC <= 2000) {
      oilSpec = '5W-40 or 10W-40';
      oilQuantity = 4.0;
    } else {
      oilSpec = '5W-40';
      oilQuantity = 5.0;
    }
    
    baseParts.push({
      part_name: 'Engine Oil',
      part_code: `OIL-${vehicle.make?.substring(0, 3).toUpperCase()}-${engineCC}`,
      specification: `${oilSpec} Synthetic/Semi-Synthetic - ${oilQuantity}L`,
      quantity: 1
    });
  }
  
  // Oil Filter
  baseParts.push({
    part_name: 'Oil Filter',
    part_code: `OF-${vehicle.make?.substring(0, 3).toUpperCase()}-${vehicle.model?.substring(0, 3).toUpperCase()}`,
    specification: `OEM/Compatible for ${vehicle.make} ${vehicle.model}`,
    quantity: 1
  });
  
  // Air Filter (for basic/full service)
  if (serviceType?.toLowerCase().includes('basic') || serviceType?.toLowerCase().includes('full')) {
    baseParts.push({
      part_name: 'Air Filter',
      part_code: `AF-${vehicle.make?.substring(0, 3).toUpperCase()}-${vehicle.model?.substring(0, 3).toUpperCase()}`,
      specification: `OEM/Compatible for ${vehicle.make} ${vehicle.model}`,
      quantity: 1
    });
  }
  
  // Fuel Filter (for full service)
  if (serviceType?.toLowerCase().includes('full')) {
    baseParts.push({
      part_name: 'Fuel Filter',
      part_code: `FF-${vehicle.make?.substring(0, 3).toUpperCase()}-${vehicle.model?.substring(0, 3).toUpperCase()}`,
      specification: vehicle.fuel_type === 'diesel' ? 'Diesel Filter' : 'Petrol Filter',
      quantity: 1
    });
  }
  
  // Cabin Filter
  baseParts.push({
    part_name: 'Cabin Air Filter',
    part_code: `CF-${vehicle.make?.substring(0, 3).toUpperCase()}-${vehicle.model?.substring(0, 3).toUpperCase()}`,
    specification: `Cabin filter for ${vehicle.make} ${vehicle.model}`,
    quantity: 1
  });
  
  return baseParts;
};

export default function VehiclePartsDisplay({ vehicle, serviceComboName }) {
  const recommendedParts = getRecommendedParts(vehicle, serviceComboName);
  
  return (
    <div className="space-y-4">
      {/* Vehicle Details Card */}
      <div className="bg-white rounded-xl p-4 border-2 border-[#003A70]">
        <div className="flex items-center gap-2 mb-3">
          <Car className="w-5 h-5 text-[#003A70]" />
          <h3 className="font-semibold text-[#1A1A1A]">Your Vehicle</h3>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#6B6B6B]">Make & Model</span>
            <span className="text-sm font-semibold text-[#1A1A1A]">
              {vehicle.make} {vehicle.model}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#6B6B6B]">Year</span>
            <span className="text-sm font-semibold text-[#1A1A1A]">{vehicle.year}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#6B6B6B]">Engine</span>
            <span className="text-sm font-semibold text-[#1A1A1A]">
              {vehicle.engine} {vehicle.fuel_type}
            </span>
          </div>
          {vehicle.registration && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#6B6B6B]">Registration</span>
              <Badge className="bg-[#FFD100] text-[#003A70] font-bold">
                {vehicle.registration}
              </Badge>
            </div>
          )}
        </div>
      </div>

      {/* Recommended Parts Card */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
        <div className="flex items-center gap-2 mb-3">
          <Package className="w-5 h-5 text-green-700" />
          <h3 className="font-semibold text-green-900">Recommended Parts</h3>
        </div>
        <p className="text-xs text-green-700 mb-3">
          Parts selected based on your vehicle specifications
        </p>
        <div className="space-y-3">
          {recommendedParts.map((part, index) => (
            <div 
              key={index}
              className="bg-white rounded-lg p-3 border border-green-200"
            >
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h4 className="font-semibold text-sm text-[#1A1A1A]">{part.part_name}</h4>
                    <Badge variant="outline" className="text-xs font-medium text-[#6B6B6B] border-gray-300">
                      Qty: {part.quantity}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#6B6B6B] mb-1">{part.specification}</p>
                  <p className="text-xs text-[#003A70] font-medium">Code: {part.part_code}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 p-3 bg-green-100 rounded-lg">
          <p className="text-xs text-green-800 font-medium text-center">
            ✓ All parts will be prepared for your service
          </p>
        </div>
      </div>
    </div>
  );
}