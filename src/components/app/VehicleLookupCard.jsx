/**
 * Self-contained vehicle lookup card for the Services tab.
 * Calls the vehicleLookup backend function, persists result via useAppVehicle,
 * and calls onVehicleFound(vehicle) when done.
 */
import React, { useState, useRef, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Search, Loader2, Car, Bike, Edit2, CheckCircle2, ChevronRight } from 'lucide-react';
import { useAppVehicle } from '@/lib/useAppVehicle';
import BrandModelSelector from '@/components/vehicle/BrandModelSelector';

const BLUE   = '#003A70';
const YELLOW = '#FFD100';

function normalizeReg(r) { return String(r || '').toUpperCase().replace(/[\s\-.]/g, ''); }
const REG_REGEX = /^[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{1,4}$/;
const lookupCache = {};

export default function VehicleLookupCard({ vehicleType = 'car', onVehicleFound }) {
  const { vehicle, setVehicle, clearVehicle } = useAppVehicle();
  const [reg, setReg]                 = useState('');
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');
  const [showManual, setShowManual]   = useState(false);
  const [manualVType, setManualVType] = useState(vehicleType);
  const [manualBrand, setManualBrand] = useState('');
  const [manualModel, setManualModel] = useState('');
  const [manualFuel, setManualFuel]   = useState('Petrol');
  const [manualCC, setManualCC]       = useState('');
  const debounceRef = useRef(null);

  // Reset error when tab changes
  useEffect(() => { setError(''); setShowManual(false); }, [vehicleType]);

  // If there's already a saved vehicle for THIS type, show it
  const savedForType = vehicle?.vehicleType === vehicleType ? vehicle : null;

  const doLookup = async (raw) => {
    const clean = normalizeReg(raw || reg);
    if (!REG_REGEX.test(clean)) { setError('Enter a valid reg number (e.g. AP09AB1234)'); return; }
    setLoading(true); setError('');

    if (lookupCache[clean]) {
      const cached = lookupCache[clean];
      setVehicle(cached);
      setLoading(false);
      onVehicleFound?.(cached);
      return;
    }

    try {
      const response = await base44.functions.invoke('vehicleLookup', { reg: clean });
      const res = response.data;
      if (res?.ok && res.make) {
        const engineCC = res.engine_cc || 0;
        const inferredType = engineCC > 0 && engineCC <= 500 ? 'bike' : 'car';
        const v = {
          make: res.make,
          model: res.model || '',
          fuel: res.fuel_type || 'Petrol',
          engineCC,
          regNumber: clean,
          vehicleType: inferredType,
        };
        lookupCache[clean] = v;
        setVehicle(v);
        setLoading(false);
        onVehicleFound?.(v);
      } else {
        setError('Vehicle not found. Please select manually.');
        setShowManual(true);
        setLoading(false);
      }
    } catch {
      setError('Unable to fetch details. Please try manually.');
      setShowManual(true);
      setLoading(false);
    }
  };

  const handleRegChange = (e) => {
    const v = e.target.value.replace(/\s/g, '').toUpperCase();
    setReg(v); setError('');
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (REG_REGEX.test(normalizeReg(v))) debounceRef.current = setTimeout(() => doLookup(v), 800);
  };

  useEffect(() => () => { if (debounceRef.current) clearTimeout(debounceRef.current); }, []);

  const applyManual = () => {
    const cc = Number(manualCC) || (manualVType === 'bike' ? 150 : 1200);
    const v = { make: manualBrand || 'Manual', model: manualModel || 'Vehicle', fuel: manualFuel, engineCC: cc, vehicleType: manualVType };
    setVehicle(v);
    onVehicleFound?.(v);
  };

  // ── Saved vehicle chip ──
  if (savedForType) {
    return (
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#003A70]/8 flex items-center justify-center shrink-0">
            {savedForType.vehicleType === 'bike' ? <Bike size={18} color={BLUE} /> : <Car size={18} color={BLUE} />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-[#6B6B6B] font-medium">Your Vehicle</p>
            <p className="font-extrabold text-[#1A1A1A] text-sm truncate">
              {savedForType.make} {savedForType.model}
              {savedForType.regNumber ? ` · ${savedForType.regNumber}` : ''}
            </p>
          </div>
          <button
            onClick={() => { clearVehicle(); setReg(''); setError(''); setShowManual(false); }}
            className="flex items-center gap-1 text-xs text-[#003A70] font-semibold border border-[#003A70]/30 rounded-xl px-3 py-1.5 active:scale-95 transition-transform"
          >
            <Edit2 size={11} /> Change
          </button>
        </div>
        <button
          onClick={() => onVehicleFound?.(savedForType)}
          className="w-full mt-3 bg-[#FFD100] text-[#003A70] font-extrabold py-3.5 rounded-xl flex items-center justify-center gap-1.5 active:scale-[0.97] transition-transform"
        >
          Continue to Plans <ChevronRight size={16} />
        </button>
      </div>
    );
  }

  // ── Lookup form ──
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 space-y-4" style={{ width: '100%', padding: '16px' }}>
      <div>
        <p className="font-extrabold text-[#1A1A1A] text-sm">Enter Your Vehicle</p>
        <p className="text-xs text-[#6B6B6B] mt-0.5">We use your vehicle number to show exact pricing</p>
      </div>

      <div className="flex items-center gap-3 mb-3">
         <input
           value={reg}
           onChange={handleRegChange}
           placeholder="e.g. AP16AB1234"
           maxLength={11}
           disabled={loading}
           className="flex-1 rounded-2xl border-2 border-gray-200 focus:border-[#003A70] px-4 text-base font-extrabold tracking-widest outline-none bg-white transition-colors"
           style={{ fontSize: 16, height: 52, boxSizing: 'border-box' }}
         />
         <button
           onClick={() => doLookup()}
           disabled={loading || !reg.trim()}
           className="shrink-0 rounded-2xl bg-[#003A70] text-white font-extrabold flex items-center justify-center disabled:opacity-40 active:scale-[0.92] transition-transform"
           style={{ width: 52, height: 52, boxShadow: '0 2px 8px rgba(0,58,112,0.25)' }}
         >
           {loading
             ? <Loader2 size={20} className="animate-spin" />
             : <span style={{ fontSize: 24, lineHeight: 1 }}>→</span>
           }
         </button>
       </div>

      {error && (
        <div className="text-red-600 text-xs bg-red-50 border border-red-100 rounded-xl px-3 py-2.5">{error}</div>
      )}

      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-gray-200" />
        <span className="text-[#6B6B6B] text-xs">or</span>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      <button
        onClick={() => setShowManual(v => !v)}
        className="w-full border-2 border-gray-200 bg-white text-[#003A70] font-extrabold py-3 rounded-2xl active:scale-[0.97] transition-transform text-sm"
      >
        Select vehicle manually
      </button>

      {showManual && (
        <div className="space-y-3 pt-1">
          <BrandModelSelector
            vehicleType={manualVType}
            onVehicleTypeChange={(t) => { setManualVType(t); setManualBrand(''); setManualModel(''); }}
            brand={manualBrand}
            onBrandChange={setManualBrand}
            model={manualModel}
            onModelChange={setManualModel}
            fuel={manualFuel}
            onFuelChange={setManualFuel}
            engineCC={manualCC}
            onEngineCCChange={setManualCC}
          />
          <button
            onClick={applyManual}
            disabled={!manualBrand || !manualModel}
            className="w-full bg-[#003A70] text-white font-extrabold py-3.5 rounded-2xl disabled:opacity-40 active:scale-[0.97] transition-transform"
          >
            Continue with this vehicle
          </button>
        </div>
      )}
    </div>
  );
}