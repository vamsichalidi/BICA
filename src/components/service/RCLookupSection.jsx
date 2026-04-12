import React, { useState, useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';
import { base44 } from '@/api/base44Client';
import { Search, Loader2, AlertCircle, Info, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const CAR_MAKES = [
  'Maruti Suzuki','Hyundai','Tata','Mahindra','Honda','Toyota','Kia',
  'Volkswagen','Skoda','Renault','Nissan','MG','Jeep','Citroen','Ford',
  'Datsun','Isuzu','Mercedes-Benz','BMW','Audi',
];
const BIKE_MAKES = [
  'Hero','Honda','Bajaj','TVS','Royal Enfield','Yamaha','Suzuki','KTM','Jawa','Triumph',
];
const FUEL_TYPES = ['Petrol','Diesel','CNG','Electric','Hybrid'];

// Regex: Indian vehicle number e.g. AP09AB1234, MH12DE1433, KA01AB123
const INDIAN_REG_REGEX = /^[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{1,4}$/;

// In-memory cache to avoid duplicate API calls within the same session
const lookupCache = {};

function normalizeReg(reg) {
  if (!reg) return '';
  return String(reg).toUpperCase().replace(/[\s\-\.]/g, '');
}

function safeStr(val) {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val.CurrentTextValue != null) return String(val.CurrentTextValue);
  return String(val);
}

function isValidIndianReg(reg) {
  return INDIAN_REG_REGEX.test(reg);
}

async function fetchWithTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('TIMEOUT')), ms);
  });
  try {
    const result = await Promise.race([promise, timeout]);
    clearTimeout(timer);
    return result;
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}

// currentType: 'car' | 'bike' — which page the user is on
const RCLookupSection = forwardRef(function RCLookupSection({ vehicle, onVehicleFound, currentType = 'car', onSwitchType, autoFetchReg, onAutoFetchConsumed }, ref) {
  const [regNumber, setRegNumber]           = useState('');
  const [loading, setLoading]               = useState(false);
  const [loadingMsg, setLoadingMsg]         = useState('Fetching vehicle details…');
  const [error, setError]                   = useState(null);
  const [showManual, setShowManual]         = useState(false);
  const [ccMissing, setCCMissing]           = useState(false);
  const [partialVehicle, setPartialVehicle] = useState(null);
  const [manualCC, setManualCC]             = useState('');
  const [manual, setManual]                 = useState({ vehicleType: 'car', make: '', model: '', fuel: 'Petrol', engineCC: '' });
  const [nudgeError, setNudgeError]         = useState(false);
  const [shake, setShake]                   = useState(false);
  const inputRef = useRef(null);
  const sectionRef = useRef(null);
  const debounceRef = useRef(null);
  const fetchVehicleRef = useRef(null);

  useImperativeHandle(ref, () => ({
    nudge() {
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => inputRef.current?.focus(), 400);
      setNudgeError(true);
      setShake(true);
      setTimeout(() => setShake(false), 600);
    },
    prefillAndFetch(reg) {
      const val = String(reg).toUpperCase().replace(/[\s\-]/g, '');
      setRegNumber(val);
      setError(null);
      setNudgeError(false);
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => fetchVehicleRef.current?.(val), 300);
    },
    lookupNow(reg) {
      const val = String(reg).toUpperCase().replace(/[\s\-]/g, '');
      setRegNumber(val);
      setError(null);
      setNudgeError(false);
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Call immediately — no setTimeout
      fetchVehicleRef.current?.(val);
    }
  }));

  const handleChange = () => {
    onVehicleFound(null);
    setRegNumber('');
    setError(null);
    setShowManual(false);
    setCCMissing(false);
    setPartialVehicle(null);
    setManualCC('');
  };

  const callLLM = async (clean) => {
    return fetchWithTimeout(
      base44.integrations.Core.InvokeLLM({
        prompt: `Look up the Indian vehicle registration number: ${clean}.
Return ONLY the vehicle specifications — vehicleType (car or bike), manufacturer/make, model name, fuel type (Petrol/Diesel/CNG/Electric/Hybrid), and engine cubic capacity in cc.
Do NOT include any owner name, address, or personal information whatsoever.
If the registration format is clearly invalid or unrecognisable, set found=false.
If engine CC cannot be determined, set engineCC to 0.
For vehicleType: use "bike" for motorcycles/scooters, "car" for all four-wheelers.`,
        add_context_from_internet: true,
        response_json_schema: {
          type: 'object',
          properties: {
            found:       { type: 'boolean' },
            vehicleType: { type: 'string' },
            make:        { type: 'string' },
            model:       { type: 'string' },
            fuel:        { type: 'string' },
            engineCC:    { type: 'number' },
          },
        },
      }),
      4000 // 4 second timeout
    );
  };

  const fetchVehicle = async (regOverride) => {
    const raw = regOverride || regNumber;
    const clean = normalizeReg(raw);

    // Format validation
    if (!clean || !isValidIndianReg(clean)) {
      setError('Please enter a valid vehicle number (e.g. AP09AB1234)');
      return;
    }

    setLoading(true);
    setLoadingMsg('Fetching vehicle details…');
    setError(null);
    setCCMissing(false);
    setShowManual(false);
    setPartialVehicle(null);

    // Helper: handle a found result (checks type mismatch)
    const handleFound = (result) => {
      const detectedType = (result.vehicleType || 'car').toLowerCase() === 'bike' ? 'bike' : 'car';
      const found = { ...result, vehicleType: detectedType };
      if (onSwitchType && detectedType !== currentType) {
        onSwitchType(detectedType, found);
      } else {
        onVehicleFound(found);
      }
    };

    // ── STEP 1: In-memory session cache ──
    if (lookupCache[clean]) {
      const cached = lookupCache[clean];
      setLoading(false);
      if (cached.engineCC) {
        handleFound(cached);
      } else {
        setPartialVehicle(cached);
        setCCMissing(true);
      }
      return;
    }

    // ── STEP 2: Check SavedVehicle table ──
    try {
      const saved = await base44.entities.SavedVehicle.list();
      const match = saved.find(v => normalizeReg(v.reg_number || '') === clean);
      if (match && match.engine_cc) {
        const result = {
          make: safeStr(match.make),
          model: safeStr(match.model),
          fuel: safeStr(match.fuel),
          engineCC: match.engine_cc,
          regNumber: clean,
        };
        lookupCache[clean] = result;
        setLoading(false);
        handleFound(result);
        return;
      }
    } catch (_) {}

    // ── STEP 3: Check VehicleLookup cache ──
    try {
      const lookups = await base44.entities.VehicleLookup.list();
      const cacheMatch = lookups.find(r => normalizeReg(r.registration_normalized || r.registration_raw || '') === clean);
      if (cacheMatch && cacheMatch.engine_cc) {
        const result = {
          make: safeStr(cacheMatch.make),
          model: safeStr(cacheMatch.model),
          fuel: safeStr(cacheMatch.fuel_type),
          engineCC: cacheMatch.engine_cc,
          regNumber: clean,
        };
        lookupCache[clean] = result;
        setLoading(false);
        handleFound(result);
        return;
      }
    } catch (_) {}

    // ── STEP 4: LLM with retry ──
    let result = null;
    let lastErr = null;
    const minLoadStart = Date.now();

    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        if (attempt === 2) setLoadingMsg('Retrying…');
        const res = await callLLM(clean);
        // Treat null/empty/missing `found` field as a soft failure → retry
        if (!res || res.found === undefined || res.found === null) {
          throw new Error('EMPTY_RESPONSE');
        }
        result = res;
        lastErr = null;
        break;
      } catch (err) {
        lastErr = err;
        if (attempt === 1) {
          await new Promise(r => setTimeout(r, 1000));
        }
      }
    }

    // Enforce minimum 1.5s loading time to prevent flicker
    const elapsed = Date.now() - minLoadStart;
    if (elapsed < 1500) await new Promise(r => setTimeout(r, 1500 - elapsed));

    setLoading(false);

    if (lastErr) {
      const isTimeout = lastErr.message === 'TIMEOUT';
      setError(
        isTimeout
          ? "Request timed out. Couldn't fetch vehicle details. Please enter manually."
          : "Couldn't fetch vehicle details. Please enter manually."
      );
      setShowManual(true);
      return;
    }

    if (!result || !result.found) {
      setError("Couldn't fetch vehicle details. Please enter manually.");
      setShowManual(true);
    } else if (!result.engineCC || result.engineCC === 0) {
      const partial = { ...result, regNumber: clean };
      lookupCache[clean] = partial;
      setPartialVehicle(partial);
      setCCMissing(true);
    } else {
      const detectedType = (result.vehicleType || 'car').toLowerCase() === 'bike' ? 'bike' : 'car';
      const found = { ...result, vehicleType: detectedType, regNumber: clean };
      lookupCache[clean] = found;
      // Save to VehicleLookup DB cache for future sessions
      base44.entities.VehicleLookup.create({
        registration_raw: regNumber,
        registration_normalized: clean,
        make: found.make,
        model: found.model,
        fuel_type: found.fuel,
        engine_cc: found.engineCC,
      }).catch(() => {});

      // Type mismatch → auto-redirect immediately, no banner needed
      if (onSwitchType && detectedType !== currentType) {
        onSwitchType(detectedType, found);
      } else {
        onVehicleFound(found);
      }
    }
  };

  // Always keep ref pointing to latest fetchVehicle
  fetchVehicleRef.current = fetchVehicle;

  // Debounce: auto-trigger once input looks complete (10+ chars) — optional, but avoids needing button press
  const handleInputChange = (e) => {
    const val = e.target.value.replace(/\s+/g, '').toUpperCase();
    setRegNumber(val);
    setError(null);
    setNudgeError(false);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    const clean = normalizeReg(val);
    if (isValidIndianReg(clean)) {
      debounceRef.current = setTimeout(() => fetchVehicle(val), 500);
    }
  };

  useEffect(() => () => { if (debounceRef.current) clearTimeout(debounceRef.current); }, []);

  // When parent passes autoFetchReg (from modal), pre-fill input and run lookup
  useEffect(() => {
    if (!autoFetchReg) return;
    const val = String(autoFetchReg).toUpperCase().replace(/[\s\-]/g, '');
    setRegNumber(val);
    setError(null);
    setNudgeError(false);
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    console.log('Vehicle lookup triggered from modal:', val);
    fetchVehicleRef.current?.(val);
    onAutoFetchConsumed?.();
  }, [autoFetchReg]); // eslint-disable-line

  const handleCCConfirm = () => {
    if (!manualCC) return;
    const result = { ...partialVehicle, engineCC: parseInt(manualCC) };
    lookupCache[partialVehicle.regNumber] = result;
    onVehicleFound(result);
    setCCMissing(false);
  };

  const handleManualSubmit = () => {
    if (!manual.make || !manual.model || !manual.engineCC) return;
    onVehicleFound({
      make: manual.make,
      model: manual.model,
      fuel: manual.fuel,
      engineCC: parseInt(manual.engineCC),
      regNumber: normalizeReg(regNumber) || 'Manual Entry',
    });
    setShowManual(false);
  };

  const makeOptions = manual.vehicleType === 'bike' ? BIKE_MAKES : CAR_MAKES;

  // ── Vehicle already found — show summary card ──
  if (vehicle) {
    return (
      <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-[#003A70] flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-500" /> Your Vehicle
          </h2>
          <button
            onClick={handleChange}
            className="text-sm text-[#003A70] underline font-medium hover:text-[#002855]"
          >
            Change Vehicle
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Make',      value: vehicle.make },
            { label: 'Model',     value: vehicle.model },
            { label: 'Fuel',      value: vehicle.fuel },
            { label: 'Engine CC', value: `${vehicle.engineCC} cc` },
          ].map(({ label, value }) => (
            <div key={label} className="bg-[#F4F4F4] rounded-xl p-3">
              <p className="text-xs text-[#6B6B6B] mb-1">{label}</p>
              <p className="font-semibold text-[#1A1A1A] text-sm">{value || '—'}</p>
            </div>
          ))}
        </div>
        {vehicle.regNumber && vehicle.regNumber !== 'Manual Entry' && (
          <p className="text-xs text-[#6B6B6B] mt-3">Reg: {vehicle.regNumber}</p>
        )}
      </div>
    );
  }

  // ── Lookup form ──
  return (
    <div ref={sectionRef} className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm space-y-4">
      <style>{`
        @keyframes shake {
          0%,100% { transform: translateX(0); }
          20% { transform: translateX(-6px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
        .shake-anim { animation: shake 0.5s ease-in-out; }
      `}</style>
      <div>
        <h2 className="text-xl font-bold text-[#003A70] mb-1">
          Enter your registration number to see service plans
        </h2>
        <p className="text-xs text-[#6B6B6B] flex items-center gap-1">
          <Info className="w-3.5 h-3.5 shrink-0" />
          We use your vehicle specs for accurate pricing. No personal data is displayed.
        </p>
      </div>

      <div className={`flex gap-3 ${shake ? 'shake-anim' : ''}`}>
        <Input
          ref={inputRef}
          value={regNumber}
          onChange={handleInputChange}
          placeholder="AP09AB1234"
          onKeyDown={e => e.key === 'Enter' && fetchVehicle()}
          className={`h-12 text-lg font-bold tracking-widest flex-1 transition-colors ${nudgeError ? 'border-red-500 ring-2 ring-red-200 focus-visible:ring-red-300' : ''}`}
          maxLength={11}
          disabled={loading}
        />
        <Button
          onClick={() => fetchVehicle()}
          disabled={loading || !regNumber.trim()}
          className="h-12 bg-[#003A70] hover:bg-[#002855] px-4 sm:px-5 shrink-0"
        >
          {loading
            ? <Loader2 className="w-4 h-4 animate-spin" />
            : <><Search className="w-4 h-4 mr-2" /><span className="hidden sm:inline">Fetch Details</span><span className="sm:hidden">Fetch</span></>}
        </Button>
      </div>

      {nudgeError && !regNumber && (
        <p className="text-sm text-red-600 flex items-center gap-1 -mt-2">
          ⚠ Please enter your vehicle number to continue
        </p>
      )}

      {/* Loading state */}
      {loading && (
        <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-[#003A70]">
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          <p className="text-sm font-medium">{loadingMsg}</p>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-4 text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* CC missing — partial vehicle found */}
      {ccMissing && partialVehicle && !loading && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-3">
          <p className="text-sm font-semibold text-amber-800">
            Found your vehicle but couldn't determine engine CC. Please enter it:
          </p>
          <div className="bg-white rounded-lg px-3 py-2 text-sm font-medium text-[#1A1A1A]">
            {partialVehicle.make} {partialVehicle.model} · {partialVehicle.fuel}
          </div>
          <div className="flex gap-3">
            <Input
              type="number"
              placeholder="e.g. 1197"
              value={manualCC}
              onChange={e => setManualCC(e.target.value)}
              className="h-10 flex-1"
            />
            <Button onClick={handleCCConfirm} disabled={!manualCC} className="bg-[#003A70] hover:bg-[#002855]">
              Continue
            </Button>
          </div>
        </div>
      )}

      {/* Manual entry form */}
      {showManual && !loading && (
        <div className="border border-gray-200 rounded-xl p-5 space-y-4">
          <p className="font-semibold text-[#1A1A1A]">Enter Vehicle Details Manually</p>

          {/* Vehicle type toggle */}
          <div className="flex gap-2">
            {['car', 'bike'].map(type => (
              <button
                key={type}
                onClick={() => setManual(p => ({ ...p, vehicleType: type, make: '' }))}
                className={`flex-1 py-2 rounded-lg border-2 text-sm font-semibold capitalize transition-all ${
                  manual.vehicleType === type
                    ? 'border-[#003A70] bg-[#003A70]/5 text-[#003A70]'
                    : 'border-gray-200 text-[#6B6B6B] hover:border-gray-300'
                }`}
              >
                {type === 'car' ? '🚗' : '🏍️'} {type === 'car' ? 'Car' : 'Bike'}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Brand / Make</Label>
              <Select value={manual.make} onValueChange={v => setManual(p => ({ ...p, make: v }))}>
                <SelectTrigger className="mt-1 h-10"><SelectValue placeholder="Select brand" /></SelectTrigger>
                <SelectContent>
                  {makeOptions.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Model</Label>
              <Input value={manual.model} onChange={e => setManual(p => ({ ...p, model: e.target.value }))} className="mt-1 h-10" placeholder="e.g. Swift, Creta" />
            </div>
            <div>
              <Label>Fuel Type</Label>
              <Select value={manual.fuel} onValueChange={v => setManual(p => ({ ...p, fuel: v }))}>
                <SelectTrigger className="mt-1 h-10"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {FUEL_TYPES.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Engine CC</Label>
              <Input type="number" value={manual.engineCC} onChange={e => setManual(p => ({ ...p, engineCC: e.target.value }))} className="mt-1 h-10" placeholder="e.g. 1197" />
            </div>
          </div>
          <Button
            onClick={handleManualSubmit}
            disabled={!manual.make || !manual.model || !manual.engineCC}
            className="w-full bg-[#003A70] hover:bg-[#002855] h-11 font-semibold"
          >
            See Service Prices →
          </Button>
        </div>
      )}

      {!showManual && !ccMissing && !loading && (
        <button onClick={() => setShowManual(true)} className="text-sm text-[#003A70] underline font-medium">
          Enter vehicle details manually instead
        </button>
      )}
    </div>
  );
});

export default RCLookupSection;