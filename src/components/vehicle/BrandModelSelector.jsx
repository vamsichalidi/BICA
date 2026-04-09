/**
 * Searchable brand + model dropdown selector.
 * Fetches vehicle data live from the VehicleMake entity (admin-managed).
 * Used in both AppBooking and VehicleLookupCard manual entry.
 */
import React, { useState, useRef, useEffect } from 'react';
import { Car, Bike, ChevronDown, Search, X, Loader2 } from 'lucide-react';
import { fetchVehicleData, getBrandsFromData, getModelsFromData } from '@/lib/vehicleData';

const BLUE = '#003A70';

function SearchableDropdown({ options, value, onChange, placeholder, disabled, loading }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const filtered = options.filter(o => o.toLowerCase().includes(query.toLowerCase()));

  const select = (opt) => {
    onChange(opt);
    setOpen(false);
    setQuery('');
  };

  return (
    <div ref={ref} className="relative w-full">
      <button
        type="button"
        onClick={() => { if (!disabled && !loading) setOpen(v => !v); }}
        disabled={disabled || loading}
        className="w-full h-12 rounded-2xl border-2 border-gray-200 px-4 outline-none bg-white text-[#1A1A1A] flex items-center justify-between transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        style={{ fontSize: 16, borderColor: open ? BLUE : undefined }}
      >
        <span className={value ? 'text-[#1A1A1A] font-semibold' : 'text-gray-400'}>
          {value || placeholder}
        </span>
        {loading
          ? <Loader2 size={16} className="text-gray-400 animate-spin shrink-0" />
          : <ChevronDown size={16} className={`text-gray-400 transition-transform shrink-0 ${open ? 'rotate-180' : ''}`} />
        }
      </button>

      {open && (
        <div className="absolute z-50 w-full mt-1 bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden">
          <div className="p-2 border-b border-gray-100">
            <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2">
              <Search size={14} className="text-gray-400 shrink-0" />
              <input
                autoFocus
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search…"
                className="flex-1 bg-transparent outline-none text-sm text-[#1A1A1A]"
                style={{ fontSize: 15 }}
              />
              {query && (
                <button onClick={() => setQuery('')} className="text-gray-400">
                  <X size={13} />
                </button>
              )}
            </div>
          </div>
          <div className="max-h-48 overflow-y-auto">
            {filtered.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-4">No results</p>
            ) : filtered.map(opt => (
              <button
                key={opt}
                type="button"
                onClick={() => select(opt)}
                className={`w-full text-left px-4 py-2.5 text-sm transition-colors hover:bg-[#EBF2FF] ${
                  value === opt ? 'bg-[#EBF2FF] text-[#003A70] font-bold' : 'text-[#1A1A1A]'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function BrandModelSelector({
  vehicleType, onVehicleTypeChange,
  brand, onBrandChange,
  model, onModelChange,
  fuel, onFuelChange,
  engineCC, onEngineCCChange,
  showVehicleTypeToggle = true,
}) {
  const [vehicleData, setVehicleData] = useState(null);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    setLoadingData(true);
    fetchVehicleData()
      .then(setVehicleData)
      .finally(() => setLoadingData(false));
  }, []);

  const brands = vehicleData ? getBrandsFromData(vehicleData, vehicleType) : [];
  const models = (vehicleData && brand) ? getModelsFromData(vehicleData, vehicleType, brand) : [];

  const handleBrandChange = (b) => {
    onBrandChange(b);
    onModelChange('');
  };

  const handleVehicleTypeChange = (t) => {
    onVehicleTypeChange(t);
    onBrandChange('');
    onModelChange('');
  };

  return (
    <div className="space-y-3">
      {/* Vehicle type toggle */}
      {showVehicleTypeToggle && (
        <div className="grid grid-cols-2 gap-3">
          {[{ t: 'car', label: 'Car', Icon: Car }, { t: 'bike', label: 'Bike', Icon: Bike }].map(({ t, label, Icon }) => (
            <button
              key={t}
              type="button"
              onClick={() => handleVehicleTypeChange(t)}
              className="flex flex-col items-center gap-2 py-4 rounded-xl border-2 transition-all"
              style={{
                borderColor: vehicleType === t ? BLUE : '#E5E7EB',
                background: vehicleType === t ? '#EBF2FF' : 'white',
              }}
            >
              <Icon size={26} color={vehicleType === t ? BLUE : '#9CA3AF'} />
              <span className="text-sm font-extrabold" style={{ color: vehicleType === t ? BLUE : '#6B6B6B' }}>{label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Brand dropdown */}
      <SearchableDropdown
        options={brands}
        value={brand}
        onChange={handleBrandChange}
        placeholder={loadingData ? 'Loading brands…' : 'Select Brand'}
        loading={loadingData}
      />

      {/* Model dropdown */}
      <SearchableDropdown
        options={models}
        value={model}
        onChange={onModelChange}
        placeholder={brand ? 'Select Model' : 'Select brand first'}
        disabled={!brand || loadingData}
      />

      {/* Manual model entry fallback */}
      {brand && !loadingData && models.length > 0 && (
        <p className="text-xs text-center text-gray-400">
          Not listed?{' '}
          <button
            type="button"
            className="text-[#003A70] font-semibold underline"
            onClick={() => onModelChange('Other')}
          >
            Enter manually
          </button>
        </p>
      )}

      {/* Fuel + Engine CC */}
      <div className="grid grid-cols-2 gap-3">
        <select
          value={fuel}
          onChange={e => onFuelChange(e.target.value)}
          className="h-12 rounded-2xl border-2 border-gray-200 focus:border-[#003A70] px-4 outline-none bg-white text-[#1A1A1A]"
          style={{ fontSize: 16 }}
        >
          {['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid'].map(f => <option key={f}>{f}</option>)}
        </select>
        <input
          placeholder="Engine CC (optional)"
          value={engineCC}
          onChange={e => onEngineCCChange(e.target.value)}
          type="number"
          className="h-12 rounded-2xl border-2 border-gray-200 focus:border-[#003A70] px-4 outline-none bg-white text-[#1A1A1A] placeholder-gray-400"
          style={{ fontSize: 16 }}
        />
      </div>
    </div>
  );
}