import React, { useState } from 'react';
import { Search, Loader2, AlertCircle } from 'lucide-react';
import { useVehicle } from '@/components/vehicle/VehicleContext';

/**
 * Simple registration lookup input.
 * Calls onVehicleFound(vehicle) with a normalised vehicle object on success.
 */
export default function VehicleRegLookup({ onVehicleFound, placeholder = 'e.g. MH12AB1234' }) {
  const { lookupVehicle } = useVehicle();
  const [reg, setReg] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clean = reg.trim().toUpperCase().replace(/[\s\-]/g, '');
    if (!clean) return;
    setLoading(true);
    setError(null);
    try {
      const vehicle = await lookupVehicle(clean);
      onVehicleFound(vehicle);
      setError(null);
    } catch {
      setError('Vehicle not found. Please check the registration number and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Number plate style input row */}
      <form onSubmit={handleSubmit} className="flex items-stretch gap-2">
        {/* Plate wrapper */}
        <div className="flex flex-1 rounded-xl border-[3px] border-black overflow-hidden shadow-sm">
          {/* IND strip */}
          <div className="flex flex-col items-center justify-center bg-[#003A70] px-2.5 shrink-0 gap-0.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#FFD100]" />
            <span className="text-white text-[10px] font-extrabold tracking-widest leading-none">IND</span>
          </div>
          {/* Input */}
          <input
            type="text"
            value={reg}
            onChange={(e) => setReg(e.target.value.toUpperCase())}
            placeholder={placeholder}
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
}