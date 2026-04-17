import React from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Car, Bike, X } from 'lucide-react';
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
    <div className="bg-green-50 border-b border-green-200 py-2.5">
      <PageContainer>
        <div className="flex items-center justify-between gap-3">
          {/* Left: icon + details */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center shrink-0">
              {isBike
                ? <Bike className="w-4 h-4 text-white" />
                : <Car className="w-4 h-4 text-white" />}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-green-700 leading-none mb-0.5">
                Selected Vehicle
              </p>
              {/* Name + engine on one line */}
              <p className="text-sm font-bold text-[#1A1A1A] leading-snug">
                {title}{engineCC ? <span className="font-normal text-[#6B6B6B]"> • {engineCC}cc</span> : null}
              </p>
              {/* Number plate */}
              {reg && (
                <div className="inline-flex mt-1 rounded border-[2px] border-black overflow-hidden">
                  <div className="flex flex-col items-center justify-center bg-[#003A70] px-1.5 gap-[2px]">
                    <div className="w-2 h-2 rounded-full bg-[#FFD100]" />
                    <span className="text-white text-[7px] font-extrabold tracking-widest leading-none">IND</span>
                  </div>
                  <div className="bg-white px-2.5 py-0.5 flex items-center">
                    <span className="text-[11px] font-extrabold tracking-[0.2em] text-[#1A1A1A] uppercase">{reg}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Change + Clear */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => navigate(createPageUrl('VehicleSelection'))}
              className="text-sm text-green-700 font-semibold hover:text-green-900 underline"
            >
              Change
            </button>
            <button
              onClick={() => clearVehicle()}
              className="text-red-500 hover:text-red-700"
              title="Remove vehicle"
            >
              <X className="w-4 h-4" strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </PageContainer>
    </div>
  );
}