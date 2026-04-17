import React, { useState, useImperativeHandle, forwardRef } from 'react';
import { Search, Loader2, AlertCircle, Car, Bike } from 'lucide-react';
import { useVehicle } from '@/components/vehicle/VehicleContext';

/**
 * RC lookup input section used on CarServiceCombos / BikeServiceCombos pages.
 * Exposes nudge() and lookupNow(reg) via ref.
 */
const RCLookupSection = forwardRef(function RCLookupSection(
  { vehicle, onVehicleFound, currentType = 'car', onSwitchType },
  ref
) {
  const { lookupVehicle } = useVehicle();
  const [reg, setReg] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [shake, setShake] = useState(false);

  const doLookup = async (regValue) => {
    const clean = String(regValue || '').trim().toUpperCase().replace(/[\s\-]/g, '');
    if (!clean) return;
    setLoading(true);
    setError(null);
    try {
      const vehicle = await lookupVehicle(clean);
      // Normalise for downstream consumers
      const v = {
        regNumber: vehicle.regNumber || clean,
        make: vehicle.make,
        model: vehicle.model,
        year: vehicle.year,
        fuel: vehicle.fuel,
        engineCC: vehicle.engine_cc || vehicle.engineCC,
        engine_cc: vehicle.engine_cc || vehicle.engineCC,
        vehicleType: vehicle.vehicle_type || currentType,
        vehicle_type: vehicle.vehicle_type || currentType,
      };
      // If type switched, notify parent
      if (onSwitchType && v.vehicleType !== currentType) {
        onSwitchType(v.vehicleType, v);
      } else {
        onVehicleFound(v);
      }
    } catch (err) {
      setError('Vehicle not found. Please check the registration number and try again.');
    } finally {
      setLoading(false);
    }
  };

  useImperativeHandle(ref, () => ({
    nudge() {
      setShake(true);
      setTimeout(() => setShake(false), 600);
    },
    lookupNow(regValue) {
      setReg(String(regValue || '').toUpperCase());
      doLookup(regValue);
    },
  }));

  const handleSubmit = (e) => {
    e.preventDefault();
    doLookup(reg);
  };

  const icon = currentType === 'bike'
    ? <Bike className="w-5 h-5 text-[#003A70]" />
    : <Car className="w-5 h-5 text-[#003A70]" />;

  return (
    <div className={`bg-white rounded-2xl p-5 shadow-sm border border-gray-100 ${shake ? 'animate-bounce' : ''}`}>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-[#003A70]/10 flex items-center justify-center shrink-0">
          {icon}
        </div>
        <div>
          <p className="font-bold text-[#1A1A1A] text-sm">Enter Registration Number</p>
          <p className="text-xs text-[#6B6B6B]">We'll detect your vehicle and show exact pricing</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex items-stretch gap-2">
        {/* Number plate style input */}
        <div className="flex flex-1 rounded-xl border-[3px] border-black overflow-hidden shadow-sm">
          {/* IND strip */}
          <div className="flex flex-col items-center justify-center bg-[#003A70] px-2.5 shrink-0 gap-0.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#FFD100]" />
            <span className="text-white text-[10px] font-extrabold tracking-widest leading-none">IND</span>
          </div>
          <input
            type="text"
            value={reg}
            onChange={(e) => setReg(e.target.value.toUpperCase())}
            placeholder={currentType === 'bike' ? 'KA01AB1234' : 'AP28CJ5678'}
            disabled={loading}
            maxLength={11}
            className="flex-1 h-12 bg-white px-4 text-center text-lg font-extrabold tracking-[0.25em] text-[#1A1A1A] uppercase placeholder:text-gray-300 placeholder:font-normal placeholder:tracking-normal focus:outline-none disabled:opacity-50 disabled:bg-gray-50"
          />
        </div>
        {/* Arrow submit button */}
        <button
          type="submit"
          disabled={reg.trim().length < 4 || loading}
          className="h-[50px] w-12 bg-[#7B8FA1] hover:bg-[#003A70] text-white font-bold rounded-xl flex items-center justify-center disabled:opacity-40 transition-colors shrink-0"
        >
          {loading
            ? <Loader2 className="w-5 h-5 animate-spin" />
            : <span className="text-xl font-bold">→</span>}
        </button>
      </form>

      {error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2 mt-3">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}
    </div>
  );
});

export default RCLookupSection;