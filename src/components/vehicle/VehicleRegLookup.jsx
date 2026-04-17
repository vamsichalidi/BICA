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
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={reg}
          onChange={(e) => setReg(e.target.value.toUpperCase())}
          placeholder={placeholder}
          disabled={loading}
          maxLength={11}
          className="flex-1 h-11 border-2 border-gray-200 rounded-xl px-4 text-center text-base font-bold tracking-widest text-[#003A70] uppercase placeholder:text-gray-300 placeholder:font-normal placeholder:tracking-normal focus:outline-none focus:border-[#003A70] transition-colors disabled:opacity-50 disabled:bg-gray-50"
        />
        <button
          type="submit"
          disabled={reg.trim().length < 4 || loading}
          className="h-11 px-4 bg-[#003A70] hover:bg-[#002855] text-white font-bold rounded-xl flex items-center gap-2 disabled:opacity-40 transition-colors"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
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
}