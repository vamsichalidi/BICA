import React from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Car, Bike } from 'lucide-react';
import { useVehicle } from '@/components/vehicle/VehicleContext';
import PageContainer from '@/components/layout/PageContainer';

function safeStr(val) {
  if (!val) return '';
  if (typeof val === 'object' && val.CurrentTextValue != null) return String(val.CurrentTextValue);
  return String(val);
}

export default function SelectedVehicleHeader() {
  const navigate = useNavigate();
  const { selectedVehicle, clearVehicle } = useVehicle();

  if (!selectedVehicle) return null;

  const make      = safeStr(selectedVehicle.make).toUpperCase();
  const model     = safeStr(selectedVehicle.model).toUpperCase();
  const fuel      = safeStr(selectedVehicle.fuel || selectedVehicle.fuel_type).toUpperCase();
  const engineCC  = selectedVehicle.engine_cc || selectedVehicle.engineCC;
  const year      = selectedVehicle.year;
  const reg       = safeStr(selectedVehicle.regNumber || selectedVehicle.reg_number || selectedVehicle.registration);
  const isBike    = selectedVehicle.vehicle_type === 'bike';

  // Build title: MAKE MODEL FUEL (CC) (YEAR)
  const titleParts = [make, model, fuel].filter(Boolean);
  const suffix = [engineCC ? `(${engineCC}CC)` : null, year ? `(${year})` : null].filter(Boolean).join(' ');
  const title = [titleParts.join(' '), suffix].filter(Boolean).join(' ');

  return (
    <div className="bg-green-50 border-b border-green-200 py-3">
      <PageContainer>
        <div className="flex items-start justify-between gap-3">
          {/* Left: icon + details */}
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center shrink-0 mt-0.5">
              {isBike
                ? <Bike className="w-4 h-4 text-white" />
                : <Car className="w-4 h-4 text-white" />}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-green-700 mb-0.5">
                Selected Vehicle
              </p>
              <p className="text-sm font-bold text-[#1A1A1A] leading-snug break-words">
                {title}
              </p>
              {reg && (
                <span className="inline-block mt-1.5 bg-black text-white text-xs font-bold px-3 py-1 rounded-md tracking-widest">
                  {reg}
                </span>
              )}
            </div>
          </div>

          {/* Right: Change + Clear */}
          <div className="flex items-center gap-3 shrink-0 mt-1">
            <button
              onClick={() => navigate(createPageUrl('VehicleSelection'))}
              className="text-sm text-green-700 font-semibold hover:text-green-900 underline"
            >
              Change
            </button>
            <button
              onClick={() => clearVehicle()}
              className="text-sm text-red-500 hover:text-red-700 font-bold leading-none"
              title="Remove vehicle"
            >
              ✕
            </button>
          </div>
        </div>
      </PageContainer>
    </div>
  );
}