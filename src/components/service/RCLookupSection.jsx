import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Search, Loader2, Car, AlertCircle, Info, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const CAR_MAKES = [
  'Maruti Suzuki','Hyundai','Tata','Mahindra','Honda','Toyota','Kia',
  'Volkswagen','Skoda','Renault','Nissan','MG','Jeep','Citroen','Ford',
  'Datsun','Isuzu','Mercedes-Benz','BMW','Audi',
];
const FUEL_TYPES = ['Petrol','Diesel','CNG','Electric','Hybrid'];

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

export default function RCLookupSection({ vehicle, onVehicleFound }) {
  const [regNumber, setRegNumber]           = useState('');
  const [loading, setLoading]               = useState(false);
  const [error, setError]                   = useState(null);
  const [showManual, setShowManual]         = useState(false);
  const [ccMissing, setCCMissing]           = useState(false);
  const [partialVehicle, setPartialVehicle] = useState(null);
  const [manualCC, setManualCC]             = useState('');
  const [manual, setManual]                 = useState({ make: '', model: '', fuel: 'Petrol', engineCC: '' });

  const handleChange = () => {
    onVehicleFound(null);
    setRegNumber('');
    setError(null);
    setShowManual(false);
    setCCMissing(false);
    setPartialVehicle(null);
    setManualCC('');
  };

  const fetchVehicle = async () => {
    const clean = normalizeReg(regNumber);
    if (!clean || clean.length < 4) {
      setError('Please enter a valid registration number.');
      return;
    }

    setLoading(true);
    setError(null);
    setCCMissing(false);
    setShowManual(false);
    setPartialVehicle(null);

    // ── STEP 1: Check SavedVehicle table ──
    try {
      const saved = await base44.entities.SavedVehicle.list();
      const match = saved.find(v => normalizeReg(v.reg_number || '') === clean);
      if (match && match.engine_cc) {
        setLoading(false);
        onVehicleFound({
          make: safeStr(match.make),
          model: safeStr(match.model),
          fuel: safeStr(match.fuel),
          engineCC: match.engine_cc,
          regNumber: clean,
        });
        return;
      }
    } catch (_) {}

    // ── STEP 2: Check VehicleLookup cache ──
    try {
      const lookups = await base44.entities.VehicleLookup.list();
      const cacheMatch = lookups.find(r => normalizeReg(r.registration_normalized || r.registration_raw || '') === clean);
      if (cacheMatch && cacheMatch.engine_cc) {
        setLoading(false);
        onVehicleFound({
          make: safeStr(cacheMatch.make),
          model: safeStr(cacheMatch.model),
          fuel: safeStr(cacheMatch.fuel_type),
          engineCC: cacheMatch.engine_cc,
          regNumber: clean,
        });
        return;
      }
    } catch (_) {}

    // ── STEP 3: LLM fallback with internet context ──
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Look up the Indian vehicle registration number: ${clean}.
Return ONLY the vehicle specifications — manufacturer/make, model name, fuel type (Petrol/Diesel/CNG/Electric/Hybrid), and engine cubic capacity in cc.
Do NOT include any owner name, address, or personal information whatsoever.
If the registration format is clearly invalid or unrecognisable, set found=false.
If engine CC cannot be determined, set engineCC to 0.`,
        add_context_from_internet: true,
        response_json_schema: {
          type: 'object',
          properties: {
            found:    { type: 'boolean' },
            make:     { type: 'string' },
            model:    { type: 'string' },
            fuel:     { type: 'string' },
            engineCC: { type: 'number' },
          },
        },
      });

      setLoading(false);

      if (!result.found) {
        setError("We couldn't fetch your vehicle details. Please re-check the registration number or enter details manually.");
        setShowManual(true);
      } else if (!result.engineCC || result.engineCC === 0) {
        setPartialVehicle(result);
        setCCMissing(true);
      } else {
        onVehicleFound({ ...result, regNumber: clean });
      }
    } catch (_) {
      setLoading(false);
      setError("We couldn't fetch your vehicle details. Please re-check the registration number or enter details manually.");
      setShowManual(true);
    }
  };

  const handleCCConfirm = () => {
    if (!manualCC) return;
    onVehicleFound({ ...partialVehicle, engineCC: parseInt(manualCC), regNumber: normalizeReg(regNumber) });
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
    <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm space-y-4">
      <div>
        <h2 className="text-xl font-bold text-[#003A70] mb-1">
          Enter your registration number to see service plans
        </h2>
        <p className="text-xs text-[#6B6B6B] flex items-center gap-1">
          <Info className="w-3.5 h-3.5 shrink-0" />
          We use your vehicle specs for accurate pricing. No personal data is displayed.
        </p>
      </div>

      <div className="flex gap-3">
        <Input
          value={regNumber}
          onChange={e => {
            setRegNumber(e.target.value.replace(/\s+/g, '').toUpperCase());
            setError(null);
          }}
          placeholder="AP16AB1234"
          onKeyDown={e => e.key === 'Enter' && fetchVehicle()}
          className="h-12 text-lg font-bold tracking-widest flex-1"
          maxLength={11}
        />
        <Button
          onClick={fetchVehicle}
          disabled={loading || !regNumber.trim()}
          className="h-12 bg-[#003A70] hover:bg-[#002855] px-4 sm:px-5 shrink-0"
        >
          {loading
            ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Fetching…</>
            : <><Search className="w-4 h-4 mr-2" /><span className="hidden sm:inline">Fetch Details</span><span className="sm:hidden">Fetch</span></>}
        </Button>
      </div>

      {loading && (
        <div className="text-center py-2 text-[#003A70]">
          <p className="text-sm font-medium flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> Fetching vehicle details…
          </p>
        </div>
      )}

      {error && !loading && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-4 text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* CC missing — partial vehicle found */}
      {ccMissing && partialVehicle && (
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
      {showManual && (
        <div className="border border-gray-200 rounded-xl p-5 space-y-4">
          <p className="font-semibold text-[#1A1A1A]">Enter Vehicle Details Manually</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Make</Label>
              <Select value={manual.make} onValueChange={v => setManual(p => ({ ...p, make: v }))}>
                <SelectTrigger className="mt-1 h-10"><SelectValue placeholder="Select make" /></SelectTrigger>
                <SelectContent>
                  {CAR_MAKES.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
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
}