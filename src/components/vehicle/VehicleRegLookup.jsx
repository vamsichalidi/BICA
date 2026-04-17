import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowRight, Loader2, Car, Bike } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { useVehicle } from './VehicleContext';
import NumberPlate from './NumberPlate';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';

function safeStr(val) {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val.CurrentTextValue != null) return String(val.CurrentTextValue);
  return String(val);
}

// Normalize a registration number: uppercase, strip ALL spaces, hyphens, dots
function normalizeReg(reg) {
  if (!reg) return '';
  return String(reg).toUpperCase().replace(/[\s\-\.]/g, '');
}

export default function VehicleRegLookup({ onVehicleFound, compact = false }) {
  const { selectVehicle } = useVehicle();
  const [registration, setRegistration] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showMobileConfirm, setShowMobileConfirm] = useState(false);
  const [pendingVehicle, setPendingVehicle] = useState(null);
  const [proceeding, setProceeding] = useState(false);
  // Track whether the pending/resolved vehicle came from VehicleLookup cache (needs saving)
  const [pendingVehicleSource, setPendingVehicleSource] = useState(null); // 'cache' | 'api' | 'saved'
  const navigate = useNavigate();

  // Upsert vehicle into SavedVehicle for the current user (duplicate-safe)
  const saveToSavedVehicle = async (vehicle) => {
    try {
      const normReg = normalizeReg(vehicle.registration || vehicle.reg_number || '');
      if (!normReg) return;

      // Fetch current user's saved vehicles fresh
      const existing = await base44.entities.SavedVehicle.list();
      const duplicate = existing.find(v => normalizeReg(v.reg_number || '') === normReg);

      const payload = {
        reg_number: normReg,
        make: safeStr(vehicle.make),
        model: safeStr(vehicle.model),
        year: vehicle.year || null,
        fuel: safeStr(vehicle.fuel || vehicle.fuel_type),
        engine_cc: vehicle.engine_cc || null,
        is_selected: true,
      };

      if (duplicate) {
        // Update existing record with latest data
        await base44.entities.SavedVehicle.update(duplicate.id, payload);
        console.log('[VehicleRegLookup] SavedVehicle updated (existing record):', duplicate.id);
      } else {
        await base44.entities.SavedVehicle.create(payload);
        console.log('[VehicleRegLookup] SavedVehicle created for:', normReg);
      }
    } catch (err) {
      // Non-blocking — don't disrupt the user flow
      console.warn('[VehicleRegLookup] Could not save to SavedVehicle:', err);
    }
  };

  // Fetch saved vehicles for local DB lookup
  const { data: savedVehicles = [] } = useQuery({
    queryKey: ['savedVehicles'],
    queryFn: () => base44.entities.SavedVehicle.list(),
  });

  const validateRegistration = (reg) => {
    // Normalize first: uppercase, strip spaces and hyphens
    const cleaned = normalizeReg(reg);
    
    if (cleaned.length < 4 || cleaned.length > 12) {
      return 'Please enter a valid registration number.';
    }
    if (!/^[A-Z0-9]+$/.test(cleaned)) {
      return 'Please enter a valid registration number (letters and numbers only).';
    }
    return null;
  };

  const detectVehicleType = (reg) => {
    const cleaned = reg.replace(/\s/g, '');
    
    // Simple heuristic: Bikes typically have shorter registration numbers in India
    // or specific patterns. This is a mock - production would use an API
    if (cleaned.length <= 8) {
      return 'bike';
    }
    return 'car';
  };

  const resolveVehicle = (vehicle, source = 'saved') => {
    setLoading(false);
    toast.success('Vehicle details loaded!', { id: 'vehicle-lookup' });
    console.log('[VehicleRegLookup] Resolving vehicle (source=' + source + '):', vehicle);
    const isMobile = window.innerWidth < 1024;
    if (isMobile) {
      setPendingVehicle(vehicle);
      setPendingVehicleSource(source);
      setShowMobileConfirm(true);
    } else {
      // On desktop, user "confirms" immediately — save to SavedVehicle if from cache/api
      if (source === 'cache' || source === 'api') {
        saveToSavedVehicle(vehicle);
      }
      selectVehicle(vehicle);
      if (onVehicleFound) onVehicleFound(vehicle);
      else navigate(createPageUrl('ProductListing') + `?reg=${vehicle.registration}`);
    }
  };

  const handleLookup = async (e) => {
    e.preventDefault();

    const trimmedReg = registration.trim();
    if (!trimmedReg) {
      setError('Registration number is required.');
      return;
    }

    // Normalize FIRST, then validate on the normalized value
    const cleanedReg = normalizeReg(trimmedReg);
    console.log('[VehicleRegLookup] enteredRegistration:', trimmedReg);
    console.log('[VehicleRegLookup] normalizedRegistration:', cleanedReg);

    const validationError = validateRegistration(trimmedReg);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError('');
    toast.loading('Fetching vehicle details…', { id: 'vehicle-lookup' });

    // ── STEP 1: Fetch saved vehicles FRESH from DB (not stale cache) ──
    let allSaved = [];
    try {
      allSaved = await base44.entities.SavedVehicle.list();
      console.log('[VehicleRegLookup] savedVehicles returned:', allSaved.length, allSaved.map(v => ({
        id: v.id,
        reg_stored: v.reg_number || v.registration,
        reg_normalized: normalizeReg(v.reg_number || v.registration || ''),
        make: v.make,
        model: v.model,
      })));
    } catch (err) {
      console.warn('[VehicleRegLookup] Could not load saved vehicles:', err);
    }

    // ── STEP 2: Match against saved vehicles using normalized comparison ──
    const localMatch = allSaved.find(v => {
      const storedRaw = v.reg_number || v.registration || '';
      const storedNorm = normalizeReg(storedRaw);
      console.log(`[VehicleRegLookup] Comparing stored="${storedNorm}" vs searched="${cleanedReg}" → ${storedNorm === cleanedReg ? '✅ MATCH' : '❌'}`);
      return storedNorm.length > 0 && storedNorm === cleanedReg;
    });

    if (localMatch) {
      const savedFuel = safeStr(localMatch.fuel || localMatch.fuel_type);
      const hasBadFuel = !savedFuel || savedFuel.toLowerCase() === 'not available' || savedFuel === '';
      if (!hasBadFuel) {
        console.log('[VehicleRegLookup] matchedVehicle id:', localMatch.id, localMatch);
        const vehicle = {
          ...localMatch,
          registration: localMatch.reg_number || localMatch.registration || cleanedReg,
          reg_number: localMatch.reg_number || localMatch.registration || cleanedReg,
          fuel: savedFuel,
          fuel_type: savedFuel,
        };
        console.log('[VehicleRegLookup] selectedVehicle set to:', vehicle);
        console.log('[VehicleRegLookup] API called: NO (local match used)');
        resolveVehicle(vehicle, 'saved');
        return;
      }
      console.log('[VehicleRegLookup] Saved vehicle has bad fuel, skipping to API:', savedFuel);
    }

    console.log('[VehicleRegLookup] SavedVehicle: no match — checking VehicleLookup cache for:', cleanedReg);

    // ── STEP 3: Check VehicleLookup cache table ──
    let lookupCacheMatch = null;
    try {
      const allLookups = await base44.entities.VehicleLookup.list();
      console.log('[VehicleRegLookup] VehicleLookup cache count:', allLookups.length);
      lookupCacheMatch = allLookups.find(row => {
        // Fields are flat on the frontend SDK (registration_normalized is top-level, not row.data.*)
        const storedNorm = normalizeReg(row.registration_normalized || row.registration_raw || '');
        console.log(`[VehicleRegLookup] VehicleLookup compare stored="${storedNorm}" vs "${cleanedReg}" → ${storedNorm === cleanedReg ? '✅ MATCH' : '❌'}`);
        return storedNorm.length > 0 && storedNorm === cleanedReg;
      });
    } catch (err) {
      console.warn('[VehicleRegLookup] Could not load VehicleLookup cache:', err);
    }

    if (lookupCacheMatch) {
      const cacheFuel = safeStr(lookupCacheMatch.fuel_type) || safeStr(lookupCacheMatch.fuel);
      const hasBadCacheFuel = !cacheFuel || cacheFuel.toLowerCase() === 'not available' || cacheFuel === '';
      if (!hasBadCacheFuel) {
        console.log('[VehicleRegLookup] ✅ VehicleLookup cache match! id:', lookupCacheMatch.id, lookupCacheMatch);
        const vehicle = {
          registration: cleanedReg,
          reg_number: cleanedReg,
          make: safeStr(lookupCacheMatch.make),
          model: safeStr(lookupCacheMatch.model),
          year: lookupCacheMatch.registration_year,
          engine_cc: lookupCacheMatch.engine_cc,
          fuel: cacheFuel,
          fuel_type: cacheFuel,
        };
        console.log('[VehicleRegLookup] selectedVehicle set from cache:', vehicle);
        resolveVehicle(vehicle, 'cache');
        return;
      }
      console.log('[VehicleRegLookup] VehicleLookup cache has bad fuel, falling through to API:', cacheFuel);
    }

    console.log('[VehicleRegLookup] VehicleLookup cache: no match — trying backend API for:', cleanedReg);

    // ── STEP 4: Fall back to API lookup ──
    try {
      const response = await base44.functions.invoke('vehicleLookup', { reg: cleanedReg });
      const data = response.data;
      console.log('[VehicleRegLookup] API response:', data);

      if (!data || data.ok === false || data.error) {
        setLoading(false);
        toast.error('Vehicle not found. Redirecting to manual selection…', { id: 'vehicle-lookup' });
        console.log('[VehicleRegLookup] API no result → showing manual select error');
        setError('Vehicle not found. Please select your vehicle manually.');
        navigate(createPageUrl('VehicleSelection') + '?tab=manual');
        return;
      }

      const vehicle = {
        registration: safeStr(data.registration) || cleanedReg,
        reg_number: safeStr(data.registration) || cleanedReg,
        make: safeStr(data.make),
        model: safeStr(data.model),
        year: data.year,
        engine_cc: data.engine_cc,
        fuel: safeStr(data.fuel) || safeStr(data.fuel_type) || 'Not available',
        fuel_type: safeStr(data.fuel) || safeStr(data.fuel_type) || 'Not available',
      };

      console.log('[VehicleRegLookup] API lookup succeeded. FINAL VEHICLE:', vehicle);
      console.log('FINAL FUEL:', vehicle.fuel);
      resolveVehicle(vehicle, 'api');
    } catch (err) {
      console.log('[VehicleRegLookup] API error (backend may be unavailable):', err?.message);
      setLoading(false);
      toast.dismiss('vehicle-lookup');
      setError('Vehicle not found. Please select your vehicle manually.');
      navigate(createPageUrl('VehicleSelection') + '?tab=manual');
    }
  };

  const handleProceed = async () => {
    setProceeding(true);
    if (pendingVehicleSource === 'cache' || pendingVehicleSource === 'api') {
      await saveToSavedVehicle(pendingVehicle);
    }
    await selectVehicle(pendingVehicle);
    setShowMobileConfirm(false);
    setProceeding(false);
    if (onVehicleFound) {
      onVehicleFound(pendingVehicle);
    } else {
      navigate(createPageUrl('ProductListing') + `?reg=${pendingVehicle.registration}&vehicle_type=${pendingVehicle.vehicle_type}`);
    }
  };

  const handleDecline = () => {
    setShowMobileConfirm(false);
    setPendingVehicle(null);
    setRegistration('');
  };

  return (
    <form onSubmit={handleLookup} className={compact ? "" : "space-y-3"}>
      {/* Mobile Layout - Input + Arrow Button side by side */}
      <div className="flex gap-2 sm:hidden">
        <div className="relative flex-1">
          <div className="absolute left-0 top-0 bottom-0 w-10 flex flex-col items-center justify-center shrink-0" style={{ background: '#003580', borderRight: '2px solid #111111', borderRadius: '4px 0 0 4px' }}>
            <span style={{ width: '8px', height: '8px', background: '#FFD700', borderRadius: '50%', display: 'block', marginBottom: '2px' }} />
            <span className="text-white font-black text-[8px] tracking-wide leading-none" style={{ fontFamily: 'Arial Black, Arial, sans-serif' }}>IND</span>
          </div>
          <Input
            type="text"
            value={registration}
            onChange={(e) => {
              const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
              setRegistration(value);
              setError('');
            }}
            placeholder="AP16AB1234"
            className="h-12 pl-12 pr-4 bg-white text-black uppercase text-center placeholder:text-gray-400"
            style={{
              border: '3.5px solid #111111',
              borderRadius: '5px',
              fontWeight: '900',
              fontSize: '16px',
              letterSpacing: '0.08em',
              fontFamily: '"Arial Black", "Franklin Gothic Heavy", Impact, Arial, sans-serif',
              boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.08)',
            }}
            maxLength={11}
            required
          />
        </div>
        <Button
          type="submit"
          disabled={loading || !registration.trim()}
          className="h-12 w-12 bg-[#003A70] hover:bg-[#002855] text-white rounded-lg flex items-center justify-center shrink-0"
        >
          {loading ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <ArrowRight className="w-6 h-6" />
          )}
        </Button>
      </div>

      {/* Tablet/Desktop Layout - Standard button below or beside */}
      <div className={`hidden sm:flex gap-2 ${compact ? "" : "flex-col sm:flex-row"}`}>
        <div className="relative flex-1">
          <div className="absolute left-0 top-0 bottom-0 w-10 flex flex-col items-center justify-center shrink-0" style={{ background: '#003580', borderRight: '2px solid #111111', borderRadius: '4px 0 0 4px' }}>
            <span style={{ width: '8px', height: '8px', background: '#FFD700', borderRadius: '50%', display: 'block', marginBottom: '2px' }} />
            <span className="text-white font-black text-[8px] tracking-wide leading-none" style={{ fontFamily: 'Arial Black, Arial, sans-serif' }}>IND</span>
          </div>
          <Input
            type="text"
            value={registration}
            onChange={(e) => {
              const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
              setRegistration(value);
              setError('');
            }}
            placeholder="AP16AB1234"
            className="h-12 pl-12 pr-4 bg-white text-black uppercase text-center placeholder:text-gray-400"
            style={{
              border: '3.5px solid #111111',
              borderRadius: '5px',
              fontWeight: '900',
              fontSize: '16px',
              letterSpacing: '0.08em',
              fontFamily: '"Arial Black", "Franklin Gothic Heavy", Impact, Arial, sans-serif',
              boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.08)',
            }}
            maxLength={11}
            required
          />
        </div>
        <Button
          type="submit"
          disabled={loading || !registration.trim()}
          className="h-12 px-5 bg-[#003A70] hover:bg-[#002855] text-white font-semibold rounded-lg"
        >
          {loading ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <ArrowRight className="w-6 h-6" />
          )}
        </Button>
      </div>

      {loading && (
        <p className="text-sm text-[#003A70] font-medium flex items-center gap-2">
          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Fetching vehicle details…
        </p>
      )}
      {error && !loading && (
        <p className="text-red-500 text-sm">{error}</p>
      )}

      {/* Mobile Confirmation Dialog */}
      <Dialog open={showMobileConfirm} onOpenChange={setShowMobileConfirm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">Confirm Vehicle</DialogTitle>
            <DialogDescription className="text-center">
              Please verify your vehicle details
            </DialogDescription>
          </DialogHeader>
          
          {pendingVehicle && (
            <div className="py-4">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 rounded-full bg-[#003A70]/10 flex items-center justify-center">
                  {pendingVehicle.vehicle_type === 'bike' ? (
                    <Bike className="w-8 h-8 text-[#003A70]" />
                  ) : (
                    <Car className="w-8 h-8 text-[#003A70]" />
                  )}
                </div>
              </div>
              
              <div className="space-y-4 text-center">
                {pendingVehicle.registration && (
                  <div>
                    <p className="text-xs text-[#6B6B6B] mb-1">Registration</p>
                    <NumberPlate registration={pendingVehicle.registration} className="text-base" />
                  </div>
                )}
                
                <div>
                  <p className="text-xs text-[#6B6B6B] mb-1">Vehicle</p>
                  <p className="text-lg font-bold text-[#1A1A1A]">
                    {safeStr(pendingVehicle.make)} {safeStr(pendingVehicle.model)}
                  </p>
                </div>

                {pendingVehicle.year && (
                  <div>
                    <p className="text-xs text-[#6B6B6B] mb-1">Year</p>
                    <p className="text-base font-semibold text-[#1A1A1A]">
                      {String(pendingVehicle.year)}
                    </p>
                  </div>
                )}
              </div>
              
              <div className="flex flex-col gap-3 mt-6">
                <Button
                  onClick={handleProceed}
                  disabled={proceeding}
                  className="h-12 bg-[#003A70] hover:bg-[#002855] text-white font-semibold text-base"
                >
                  {proceeding ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Confirming…</> : 'Confirm Vehicle'}
                </Button>
                <Button
                  onClick={handleDecline}
                  variant="outline"
                  className="h-12 border-[#003A70] text-[#003A70] font-semibold text-base"
                >
                  Decline
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </form>
  );
}