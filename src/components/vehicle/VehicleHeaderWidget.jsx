import React from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useVehicle } from './VehicleContext';
import { Car, Bike, X } from 'lucide-react';

function safeStr(val) {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val.CurrentTextValue != null) return String(val.CurrentTextValue);
  return String(val);
}

export default function VehicleHeaderWidget() {
  const navigate = useNavigate();
  const { selectedVehicle, clearVehicle } = useVehicle();

  if (!selectedVehicle) {
    return null;
  }

  const VehicleIcon = selectedVehicle.vehicle_type === 'bike' ? Bike : Car;
  const fuelText = selectedVehicle.fuel_type ? selectedVehicle.fuel_type.charAt(0).toUpperCase() + selectedVehicle.fuel_type.slice(1) : '';
  const engineText = selectedVehicle.engine_cc ? `${selectedVehicle.engine_cc}cc` : '';

  return (
    <div className="bg-[#FFD100] px-4 py-2.5 flex items-center justify-between">
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <VehicleIcon className="w-5 h-5 text-[#003A70] shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-[#003A70] truncate">
              {selectedVehicle.make} {selectedVehicle.model} {selectedVehicle.year}
            </span>
            {fuelText && (
              <span className="text-xs text-[#003A70] opacity-75 shrink-0">
                {fuelText}
              </span>
            )}
            {engineText && (
              <span className="text-xs text-[#003A70] opacity-75 shrink-0">
                {engineText}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 ml-2">
        <button
          onClick={() => {
            clearVehicle();
            navigate(createPageUrl('VehicleSelection'));
          }}
          className="text-xs font-semibold text-[#003A70] hover:text-[#002855] underline"
        >
          Change
        </button>
        <button
          onClick={clearVehicle}
          className="p-1 text-[#003A70] hover:bg-white/30 rounded"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}