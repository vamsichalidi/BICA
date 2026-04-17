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

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={reg}
          onChange={(e) => setReg(e.target.value.toUpperCase())}
          placeholder={currentType === 'bike' ? 'e.g. KA01AB1234' : 'e.g. AP28CJ5678'}
          disabled={loading}
          maxLength={11}
          className="flex-1 h-11 border-2 border-gray-200 rounded-xl px-4 text-center text-base font-bold tracking-widest text-[#003A70] uppercase placeholder:text-gray-300 placeholder:font-normal placeholder:tracking-normal focus:outline-none focus:border-[#003A70] transition-colors disabled:opacity-50 disabled:bg-gray-50"
        />
        <button
          type="submit"
          disabled={reg.trim().length < 4 || loading}
          className="h-11 px-4 bg-[#003A70] hover:bg-[#002855] text-white font-bold rounded-xl flex items-center gap-2 disabled:opacity-40 transition-colors"
        >
          {loading
            ? <Loader2 className="w-4 h-4 animate-spin" />
            : <Search className="w-4 h-4" />}
          {loading ? 'Looking up…' : 'Find'}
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