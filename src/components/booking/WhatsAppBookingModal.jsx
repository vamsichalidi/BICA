import React, { useState } from 'react';
import { X, Car, Bike, Home, Building2, Navigation, Loader2, AlertCircle, MapPin, Check, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';

// ── Helper functions (same as VehicleRegLookup) ──
function safeStr(val) {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val.CurrentTextValue != null) return String(val.CurrentTextValue);
  return String(val);
}

function normalizeReg(reg) {
  if (!reg) return '';
  return String(reg).toUpperCase().replace(/[\s\-\.]/g, '');
}

// ── CONFIG ──────────────────────────────────────────────────────────────────
const BOOKING_NUMBER = '919876543210';
const CAR_HOME_FEE = 299;
const BIKE_HOME_FEE = 99;
const TIME_SLOTS = ['08:00 AM','09:00 AM','10:00 AM','11:00 AM','12:00 PM','01:00 PM','02:00 PM','03:00 PM','04:00 PM','05:00 PM','06:00 PM'];
const CAR_MAKES = ['Maruti Suzuki','Hyundai','Tata','Mahindra','Honda','Toyota','Kia','MG','Skoda','Volkswagen','Ford','Renault','Nissan','Other'];
const BIKE_MAKES = ['Hero','Honda','Bajaj','TVS','Royal Enfield','Yamaha','Suzuki','KTM','Jawa','Ather','Ola','Other'];
const FUEL_TYPES = ['Petrol','Diesel','CNG','Electric','Hybrid'];
// ─────────────────────────────────────────────────────────────────────────────

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371, dLat = (lat2 - lat1) * Math.PI / 180, dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

function getTier(cc) {
  const n = parseInt(cc);
  if (!n) return null;
  if (n <= 1200) return 'A';
  if (n <= 1500) return 'B';
  if (n <= 2000) return 'C';
  return 'D';
}

function getBikeTier(tiers, cc) {
  if (!cc || !tiers.length) return null;
  const n = parseInt(cc);
  return tiers.find(t => n >= t.minCC && (t.maxCC == null || n <= t.maxCC)) || null;
}

function genBookingRef() {
  return 'BICA-' + Date.now().toString(36).toUpperCase().slice(-6);
}

const MOCK_VEHICLE = (reg) => ({
  make: 'Mahindra', model: 'Thar', year: 2022, fuel: 'Diesel', engineCC: 1997, reg
});

export default function WhatsAppBookingModal({ onClose }) {
  // Step state: 1=vehicleType, 2=serviceType, 3=vehicleId, 4=combo, 5=slot, 6=confirm, 7=done
  const [step, setStep] = useState(1);

  // Step 1
  const [vehicleType, setVehicleType] = useState(null); // 'car' | 'bike'

  // Step 2
  const [serviceType, setServiceType] = useState(null); // 'home' | 'garage'
  const [locLoading, setLocLoading] = useState(false);
  const [locError, setLocError] = useState('');
  const [userCoords, setUserCoords] = useState(null);
  const [garages, setGarages] = useState([]);
  const [garagesLoading, setGaragesLoading] = useState(false);
  const [garageSearchPincode, setGarageSearchPincode] = useState('');
  const [noGarages, setNoGarages] = useState(false);
  const [selectedGarage, setSelectedGarage] = useState(null);

  // Step 3 - vehicle ID
  const [regInput, setRegInput] = useState('');
  const [regLoading, setRegLoading] = useState(false);
  const [fetchedVehicle, setFetchedVehicle] = useState(null);
  const [showConfirmVehicle, setShowConfirmVehicle] = useState(false);
  const [manualEntry, setManualEntry] = useState(false);
  const [vehicle, setVehicle] = useState({ make: '', model: '', year: '', fuel: '', engineCC: '' });

  // Step 4 - combo
  const [selectedCombo, setSelectedCombo] = useState(null);

  // Step 5 - slot
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');

  // Step 6/7 - confirm
  const [submitting, setSubmitting] = useState(false);
  const [bookingRef, setBookingRef] = useState('');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [errors, setErrors] = useState({});

  // Data queries
  const { data: carCombos = [] } = useQuery({
    queryKey: ['serviceComboConfigs'],
    queryFn: () => base44.entities.ServiceComboConfig.filter({ status: 'active' }, 'sortOrder'),
    enabled: vehicleType === 'car',
  });
  const { data: bikeCombos = [] } = useQuery({
    queryKey: ['bikeServiceCombos'],
    queryFn: () => base44.entities.BikeServiceCombo.filter({ status: 'active' }, 'sortOrder'),
    enabled: vehicleType === 'bike',
  });
  const { data: pricingRules = [] } = useQuery({
    queryKey: ['pricingRules'],
    queryFn: () => base44.entities.PricingRule.list(),
    enabled: vehicleType === 'car',
  });
  const { data: bikeComboTierPrices = [] } = useQuery({
    queryKey: ['bikeComboTierPrices'],
    queryFn: () => base44.entities.BikeComboTierPrice.list(),
    enabled: vehicleType === 'bike',
  });
  const { data: bikeTiers = [] } = useQuery({
    queryKey: ['bikeEngineCCTiers'],
    queryFn: () => base44.entities.BikeEngineCCTier.list('minCC'),
    enabled: vehicleType === 'bike',
  });
  const { data: settingsList = [] } = useQuery({
    queryKey: ['serviceSettings'],
    queryFn: () => base44.entities.ServiceSettings.list(),
  });
  const settings = settingsList[0] || {};
  const carHomeFee = settings.homeServiceFee ?? CAR_HOME_FEE;
  const bikeHomeFee = settings.bikeHomeServiceFee ?? BIKE_HOME_FEE;
  const homeFee = vehicleType === 'bike' ? bikeHomeFee : carHomeFee;

  const cc = parseInt(vehicle.engineCC) || null;
  const carTier = vehicleType === 'car' ? getTier(cc) : null;
  const bikeTierObj = vehicleType === 'bike' ? getBikeTier(bikeTiers, cc) : null;

  const getCarPrice = (comboId) => {
    if (!carTier) return null;
    const rule = pricingRules.find(r => r.comboId === comboId && r.tierName === carTier);
    if (!rule) return null;
    const garageOnly = carCombos.find(c => c.comboId === comboId)?.serviceModeAllowed === 'garage';
    return rule.price + (serviceType === 'home' && !garageOnly ? carHomeFee : 0);
  };

  const getBikePrice = (comboId) => {
    if (!bikeTierObj) return null;
    const row = bikeComboTierPrices.find(p => p.comboId === comboId && p.tierId === bikeTierObj.id);
    if (!row) return null;
    return row.garagePrice + (serviceType === 'home' ? bikeHomeFee : 0);
  };

  const getPrice = (comboId) => vehicleType === 'car' ? getCarPrice(comboId) : getBikePrice(comboId);
  const combos = vehicleType === 'car' ? carCombos : bikeCombos;

  // Next 14 days
  const today = new Date();
  const dates = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(today); d.setDate(today.getDate() + i + 1);
    return d.toISOString().split('T')[0];
  });

  // Geo helpers
  const fetchGarages = async (lat, lng) => {
    setGaragesLoading(true); setNoGarages(false);
    const all = await base44.entities.Garage.filter({ active: true });
    const near = all.filter(g => g.latitude && g.longitude)
      .map(g => ({ ...g, distKm: haversineKm(lat, lng, g.latitude, g.longitude) }))
      .filter(g => g.distKm <= 20)
      .sort((a, b) => a.distKm - b.distKm);
    setGarages(near); setNoGarages(near.length === 0); setGaragesLoading(false);
  };

  const requestGeo = (cb) => {
    setLocLoading(true); setLocError('');
    if (!navigator.geolocation) { setLocError('Geolocation not supported.'); setLocLoading(false); return; }
    navigator.geolocation.getCurrentPosition(
      async (pos) => { await cb(pos.coords.latitude, pos.coords.longitude); setLocLoading(false); },
      () => { setLocError('Location access denied. Try entering a pincode.'); setLocLoading(false); }
    );
  };

  const handleUseLocationGarage = () => requestGeo(async (lat, lng) => { setUserCoords({ lat, lng }); await fetchGarages(lat, lng); });

  const handlePincodeSearch = async () => {
    if (garageSearchPincode.length < 6) return;
    setGaragesLoading(true);
    const r = await base44.integrations.Core.InvokeLLM({
      prompt: `Approximate latitude and longitude of pincode ${garageSearchPincode} in India.`,
      add_context_from_internet: true,
      response_json_schema: { type: 'object', properties: { lat: { type: 'number' }, lng: { type: 'number' } } }
    });
    setGaragesLoading(false);
    if (r?.lat && r?.lng) { setUserCoords({ lat: r.lat, lng: r.lng }); await fetchGarages(r.lat, r.lng); }
  };

  // Reg lookup — same logic as VehicleRegLookup component
  const handleRegLookup = async () => {
    const trimmedReg = regInput.trim();
    if (!trimmedReg) return;

    const cleanedReg = normalizeReg(trimmedReg);
    console.log('[WhatsAppBooking] Reg lookup for:', cleanedReg);

    setRegLoading(true);
    setErrors({});

    try {
      // STEP 1: Check SavedVehicle
      let allSaved = [];
      try {
        allSaved = await base44.entities.SavedVehicle.list();
      } catch (err) {
        console.warn('[WhatsAppBooking] Could not load saved vehicles:', err);
      }

      const localMatch = allSaved.find(v => {
        const storedNorm = normalizeReg(v.reg_number || v.registration || '');
        return storedNorm.length > 0 && storedNorm === cleanedReg;
      });

      if (localMatch) {
        console.log('[WhatsAppBooking] ✅ SavedVehicle match');
        setFetchedVehicle({
          registration: localMatch.reg_number || localMatch.registration || cleanedReg,
          make: safeStr(localMatch.make),
          model: safeStr(localMatch.model),
          year: localMatch.year,
          fuel: safeStr(localMatch.fuel || localMatch.fuel_type),
          engineCC: localMatch.engine_cc,
        });
        setShowConfirmVehicle(true);
        setRegLoading(false);
        return;
      }

      // STEP 2: Check VehicleLookup cache
      let allLookups = [];
      try {
        allLookups = await base44.entities.VehicleLookup.list();
      } catch (err) {
        console.warn('[WhatsAppBooking] Could not load VehicleLookup cache:', err);
      }

      const lookupCacheMatch = allLookups.find(row => {
        const storedNorm = normalizeReg(row.registration_normalized || row.registration_raw || '');
        return storedNorm.length > 0 && storedNorm === cleanedReg;
      });

      if (lookupCacheMatch) {
        console.log('[WhatsAppBooking] ✅ VehicleLookup cache match');
        setFetchedVehicle({
          registration: cleanedReg,
          make: safeStr(lookupCacheMatch.make),
          model: safeStr(lookupCacheMatch.model),
          year: lookupCacheMatch.registration_year,
          fuel: safeStr(lookupCacheMatch.fuel_type),
          engineCC: lookupCacheMatch.engine_cc,
        });
        setShowConfirmVehicle(true);
        setRegLoading(false);
        return;
      }

      // STEP 3: Fall back to API
      console.log('[WhatsAppBooking] Calling vehicleLookup API for:', cleanedReg);
      const response = await base44.functions.invoke('vehicleLookup', { reg: cleanedReg });
      const data = response.data;

      if (!data || data.ok === false || data.error) {
        console.log('[WhatsAppBooking] API lookup failed');
        setErrors({ regInput: 'Vehicle not found. Please enter manually.' });
        setRegLoading(false);
        return;
      }

      console.log('[WhatsAppBooking] ✅ API lookup succeeded');
      setFetchedVehicle({
        registration: safeStr(data.registration) || cleanedReg,
        make: safeStr(data.make),
        model: safeStr(data.model),
        year: data.year,
        fuel: safeStr(data.fuel_type),
        engineCC: data.engine_cc,
      });
      setShowConfirmVehicle(true);
      setRegLoading(false);
    } catch (err) {
      console.log('[WhatsAppBooking] API error:', err?.message);
      setErrors({ regInput: 'Vehicle not found. Please enter manually.' });
      setRegLoading(false);
    }
  };

  const confirmVehicle = () => {
    setVehicle({ make: fetchedVehicle.make, model: fetchedVehicle.model, year: String(fetchedVehicle.year), fuel: fetchedVehicle.fuel || '', engineCC: String(fetchedVehicle.engineCC || '') });
    setShowConfirmVehicle(false);
    setStep(4);
  };

  const openManualEntry = () => { setShowConfirmVehicle(false); setManualEntry(true); };

  const submitManual = () => {
    const e = {};
    if (!vehicle.make) e.make = 'Required';
    if (!vehicle.model) e.model = 'Required';
    if (!vehicle.year) e.year = 'Required';
    setErrors(e);
    if (Object.keys(e).length === 0) { setManualEntry(false); setStep(4); }
  };

  const validateConfirm = () => {
    const e = {};
    if (!name.trim()) e.name = 'Required';
    if (!/^\d{10}$/.test(mobile)) e.mobile = 'Must be 10 digits';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleConfirmBooking = async () => {
    if (!validateConfirm()) return;
    setSubmitting(true);
    const ref = genBookingRef();
    const selectedComboObj = combos.find(c => c.comboId === selectedCombo);
    const price = getPrice(selectedCombo);
    const noCC = !cc;

    // Save booking to DB
    await base44.entities.Booking.create({
      vehicleMake: vehicle.make,
      vehicleModel: vehicle.model,
      fuel: vehicle.fuel || '',
      engineCC: cc || 0,
      comboId: selectedCombo,
      comboName: selectedComboObj?.name || selectedCombo,
      serviceMode: serviceType,
      selectedGarageId: selectedGarage?.id || '',
      selectedGarageName: selectedGarage?.name || '',
      userLat: userCoords?.lat || 0,
      userLng: userCoords?.lng || 0,
      selectedDate,
      selectedTime,
      totalPrice: price || 0,
      name,
      mobileNumber: mobile,
      vehicleType,
      source: 'whatsapp',
      status: 'pending',
      bookingRef: ref,
    });

    setBookingRef(ref);
    setSubmitting(false);
    setStep(7);

    // WhatsApp message
    const msg = [
      `Hi BICA! Booking confirmed ✅`,
      `Ref: ${ref}`,
      `Vehicle: ${vehicle.make} ${vehicle.model} ${vehicle.year}${cc ? ` (${cc}cc)` : ''}`,
      `Service: ${selectedComboObj?.name || selectedCombo}`,
      `Mode: ${serviceType === 'home' ? 'Home Service' : `Garage - ${selectedGarage?.name || ''}`}`,
      `Slot: ${selectedDate} at ${selectedTime}`,
      noCC ? `Price: Base price (to be confirmed on call)` : `Total: ₹${price?.toLocaleString('en-IN')}`,
    ].join('\n');
    window.open(`https://wa.me/${BOOKING_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const totalSteps = 6;
  const stepLabels = ['Vehicle Type', 'Service Type', 'Your Vehicle', 'Service Plan', 'Date & Time', 'Confirm'];

  return (
    <div className="fixed inset-0 z-[10000] flex items-end md:items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white w-full max-w-lg md:rounded-2xl rounded-t-2xl max-h-[92vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b shrink-0">
          <div>
            <h2 className="font-bold text-[#1A1A1A] text-base">Book a Service</h2>
            {step <= 6 && (
              <p className="text-xs text-[#6B6B6B] mt-0.5">Step {step} of {totalSteps} — {stepLabels[step-1]}</p>
            )}
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5 text-[#6B6B6B]" /></button>
        </div>

        {/* Progress bar */}
        {step <= 6 && (
          <div className="h-1 bg-gray-100 shrink-0">
            <div className="h-1 bg-[#003A70] transition-all" style={{ width: `${(step / totalSteps) * 100}%` }} />
          </div>
        )}

        <div className="overflow-y-auto p-5 flex-1 space-y-4">

          {/* ── STEP 1: Vehicle Type ── */}
          {step === 1 && (
            <div className="space-y-4">
              <p className="text-sm text-[#6B6B6B]">What type of vehicle do you have?</p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { key: 'car', label: 'Car', Icon: Car, sub: 'Hatchback, Sedan, SUV' },
                  { key: 'bike', label: 'Bike', Icon: Bike, sub: 'Two-wheeler, Scooter' },
                ].map(({ key, label, Icon, sub }) => (
                  <button
                    key={key}
                    onClick={() => { setVehicleType(key); setStep(2); }}
                    className="flex flex-col items-center gap-3 p-6 rounded-2xl border-2 border-gray-200 hover:border-[#003A70] hover:bg-[#003A70]/5 transition-all"
                  >
                    <div className="w-14 h-14 rounded-full bg-[#003A70]/10 flex items-center justify-center">
                      <Icon className="w-7 h-7 text-[#003A70]" />
                    </div>
                    <div>
                      <p className="font-bold text-[#1A1A1A]">{label}</p>
                      <p className="text-xs text-[#6B6B6B]">{sub}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── STEP 2: Service Type ── */}
          {step === 2 && (
            <div className="space-y-4">
              <p className="text-sm text-[#6B6B6B]">How would you like the service?</p>
              <div className="grid grid-cols-1 gap-4">
                <button
                  onClick={() => { setServiceType('home'); setStep(3); }}
                  className="flex items-center gap-4 p-5 rounded-2xl border-2 border-gray-200 hover:border-[#003A70] hover:bg-[#003A70]/5 transition-all text-left"
                >
                  <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center shrink-0">
                    <Home className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-[#1A1A1A]">Home Service</p>
                    <p className="text-xs text-[#6B6B6B]">Technician comes to your doorstep</p>
                    <p className="text-xs text-[#003A70] font-semibold mt-1">+₹{vehicleType === 'bike' ? bikeHomeFee : carHomeFee} home service fee</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400 shrink-0" />
                </button>

                <button
                  onClick={() => { setServiceType('garage'); }}
                  className={`flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left ${serviceType === 'garage' ? 'border-[#003A70] bg-[#003A70]/5' : 'border-gray-200 hover:border-[#003A70] hover:bg-[#003A70]/5'}`}
                >
                  <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                    <Building2 className="w-6 h-6 text-[#003A70]" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-[#1A1A1A]">Garage Drop-in</p>
                    <p className="text-xs text-[#6B6B6B]">Drop your vehicle at a BICA garage</p>
                    <p className="text-xs text-green-600 font-semibold mt-1">No extra fee</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400 shrink-0" />
                </button>
              </div>

              {/* Garage finder (shown inline when garage selected) */}
              {serviceType === 'garage' && (
                <div className="space-y-3 pt-2 border-t">
                  <p className="font-semibold text-sm text-[#1A1A1A]">Find Nearest Garage</p>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={handleUseLocationGarage} disabled={locLoading} className="flex-1 text-[#003A70] border-[#003A70] h-10 text-xs">
                      {locLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : <Navigation className="w-3.5 h-3.5 mr-1" />}
                      Use My Location
                    </Button>
                    <input
                      placeholder="Pincode"
                      value={garageSearchPincode}
                      onChange={e => setGarageSearchPincode(e.target.value.replace(/\D/g,'').slice(0,6))}
                      className="h-10 w-24 rounded-md border border-input px-3 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-[#003A70]"
                    />
                    <Button onClick={handlePincodeSearch} disabled={garageSearchPincode.length < 6 || garagesLoading} className="h-10 bg-[#003A70] hover:bg-[#002855] px-3 text-sm">Go</Button>
                  </div>

                  {locError && <p className="text-xs text-red-600 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" />{locError}</p>}
                  {garagesLoading && <div className="text-center py-4"><Loader2 className="w-5 h-5 animate-spin mx-auto text-[#003A70]" /><p className="text-xs text-[#6B6B6B] mt-1">Finding garages…</p></div>}
                  {noGarages && !garagesLoading && <div className="text-center py-4 text-[#6B6B6B]"><MapPin className="w-6 h-6 mx-auto mb-1 opacity-30" /><p className="text-xs">No nearby garages. Try another location.</p></div>}

                  {garages.length > 0 && !garagesLoading && (
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {garages.map(g => (
                        <div key={g.id} onClick={() => setSelectedGarage(g)}
                          className={`p-3 rounded-xl border-2 cursor-pointer transition-all ${selectedGarage?.id === g.id ? 'border-[#003A70] bg-[#003A70]/5' : 'border-gray-200 hover:border-gray-300'}`}>
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-semibold text-sm text-[#1A1A1A]">{g.name}</p>
                              <p className="text-xs text-[#6B6B6B]">{g.area} · {g.address}</p>
                            </div>
                            <span className="text-xs font-bold text-[#003A70] bg-[#003A70]/10 px-2 py-0.5 rounded-full shrink-0 ml-2">{g.distKm.toFixed(1)} km</span>
                          </div>
                          {selectedGarage?.id === g.id && <div className="flex items-center gap-1 mt-1.5 text-xs text-[#003A70] font-semibold"><Check className="w-3 h-3" />Selected</div>}
                        </div>
                      ))}
                    </div>
                  )}

                  {selectedGarage && (
                    <Button onClick={() => setStep(3)} className="w-full h-11 bg-[#003A70] hover:bg-[#002855] font-bold">
                      Continue with {selectedGarage.name} →
                    </Button>
                  )}
                </div>
              )}

              <Button variant="outline" onClick={() => setStep(1)} className="w-full h-10 text-sm">← Back</Button>
            </div>
          )}

          {/* ── STEP 3: Vehicle Identification ── */}
          {step === 3 && !manualEntry && !showConfirmVehicle && (
            <div className="space-y-4">
              <p className="text-sm text-[#6B6B6B]">Let's identify your {vehicleType === 'bike' ? 'bike' : 'car'}.</p>

              <div className="space-y-2">
                <p className="font-semibold text-sm text-[#1A1A1A]">Option 1: Enter Registration Number</p>
                <div className="flex gap-2">
                  <input
                    value={regInput}
                    onChange={e => { setRegInput(e.target.value.toUpperCase()); setErrors({}); }}
                    placeholder={vehicleType === 'bike' ? 'e.g. MH12AB1234' : 'e.g. TS09EA1234'}
                    className={`h-11 flex-1 rounded-md border px-3 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-[#003A70] uppercase ${errors.regInput ? 'border-red-500' : 'border-input'}`}
                  />
                  <Button onClick={handleRegLookup} disabled={!regInput.trim() || regLoading} className="h-11 bg-[#003A70] hover:bg-[#002855] px-4">
                    {regLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Fetch'}
                  </Button>
                </div>
                {errors.regInput && <p className="text-xs text-red-600">{errors.regInput}</p>}
              </div>

              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="text-xs text-[#6B6B6B]">or</span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>

              <div className="space-y-2">
                <p className="font-semibold text-sm text-[#1A1A1A]">Option 2: Enter Manually</p>
                <Button variant="outline" onClick={() => setManualEntry(true)} className="w-full h-11 border-[#003A70] text-[#003A70]">
                  Enter {vehicleType === 'bike' ? 'Bike' : 'Car'} Details Manually
                </Button>
              </div>

              <Button variant="outline" onClick={() => setStep(2)} className="w-full h-10 text-sm">← Back</Button>
            </div>
          )}

          {/* Vehicle confirm popup (inline) */}
          {step === 3 && showConfirmVehicle && fetchedVehicle && (
            <div className="space-y-4">
              <div className="bg-[#F4F4F4] rounded-xl p-4 space-y-2 text-sm">
                <p className="font-bold text-[#1A1A1A] mb-2">Please confirm your vehicle details</p>
                <Row label="Registration" value={fetchedVehicle.registration} />
                <Row label="Make" value={fetchedVehicle.make} />
                <Row label="Model" value={fetchedVehicle.model} />
                <Row label="Year" value={fetchedVehicle.year || 'N/A'} />
                <Row label="Fuel" value={fetchedVehicle.fuel || 'N/A'} />
                <Row label="Engine CC" value={fetchedVehicle.engineCC ? `${fetchedVehicle.engineCC} cc` : 'Not available'} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" onClick={openManualEntry} className="h-11 border-red-400 text-red-600 hover:bg-red-50">Details Wrong</Button>
                <Button onClick={confirmVehicle} className="h-11 bg-[#003A70] hover:bg-[#002855] font-bold">✓ Confirm</Button>
              </div>
            </div>
          )}

          {/* Manual Entry Form */}
          {step === 3 && manualEntry && (
            <div className="space-y-4">
              <p className="font-semibold text-sm text-[#1A1A1A]">Enter {vehicleType === 'bike' ? 'Bike' : 'Car'} Details</p>

              <div className="space-y-3">
                <div>
                  <Label className="text-xs text-[#6B6B6B] mb-1 block">Make *</Label>
                  <select value={vehicle.make} onChange={e => setVehicle(v => ({ ...v, make: e.target.value }))}
                    className={`h-10 w-full rounded-md border px-3 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-[#003A70] ${errors.make ? 'border-red-500' : 'border-input'}`}>
                    <option value="">Select Make</option>
                    {(vehicleType === 'bike' ? BIKE_MAKES : CAR_MAKES).map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                  {errors.make && <p className="text-xs text-red-600 mt-0.5">{errors.make}</p>}
                </div>

                <BookingField label="Model *" value={vehicle.model} onChange={v => setVehicle(p => ({ ...p, model: v }))} placeholder="e.g. Swift" error={errors.model} />
                <BookingField label="Year *" value={vehicle.year} onChange={v => setVehicle(p => ({ ...p, year: v }))} placeholder="e.g. 2021" type="number" error={errors.year} />

                {vehicleType === 'car' && (
                  <div>
                    <Label className="text-xs text-[#6B6B6B] mb-1 block">Fuel Type (Optional)</Label>
                    <select value={vehicle.fuel} onChange={e => setVehicle(v => ({ ...v, fuel: e.target.value }))}
                      className="h-10 w-full rounded-md border border-input px-3 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-[#003A70]">
                      <option value="">Select Fuel Type</option>
                      {FUEL_TYPES.map(f => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </div>
                )}

                <BookingField label="Engine CC (Optional)" value={vehicle.engineCC} onChange={v => setVehicle(p => ({ ...p, engineCC: v }))} placeholder="e.g. 1197" type="number" />
                {!vehicle.engineCC && (
                  <p className="text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-2">
                    ℹ️ Without engine CC, we'll show base pricing. Final price will be confirmed after a verification call.
                  </p>
                )}
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setManualEntry(false)} className="flex-1 h-11">← Back</Button>
                <Button onClick={submitManual} className="flex-1 h-11 bg-[#003A70] hover:bg-[#002855] font-bold">Continue →</Button>
              </div>
            </div>
          )}

          {/* ── STEP 4: Combo Selection ── */}
          {step === 4 && (
            <div className="space-y-4">
              <div>
                <p className="font-semibold text-sm text-[#1A1A1A]">
                  {vehicle.make} {vehicle.model} {vehicle.year}
                  {cc ? <span className="text-[#003A70] ml-1">· {cc} cc</span> : <span className="text-amber-600 ml-1 text-xs">(CC not provided)</span>}
                </p>
                {!cc && <p className="text-xs text-amber-600 mt-1">Showing base price. Final price confirmed after verification call.</p>}
              </div>

              <div className="space-y-3">
                {combos.map(combo => {
                  const price = getPrice(combo.comboId);
                  const isSelected = selectedCombo === combo.comboId;
                  return (
                    <div key={combo.comboId} onClick={() => setSelectedCombo(combo.comboId)}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${isSelected ? 'border-[#003A70] bg-[#003A70]/5' : 'border-gray-200 hover:border-gray-300'}`}>
                      <div className="flex justify-between items-start">
                        <div className="flex-1 pr-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-[#1A1A1A] text-sm">{combo.name}</span>
                            {combo.badge && <span className="text-xs bg-[#FFD100] text-[#003A70] px-2 py-0.5 rounded-full font-semibold">{combo.badge}</span>}
                          </div>
                          <p className="text-xs text-[#6B6B6B] mt-0.5">{combo.description}</p>
                          {(combo.inclusions || []).slice(0, 3).map((inc, i) => (
                            <p key={i} className="text-xs text-[#1A1A1A] mt-1 flex items-center gap-1"><Check className="w-3 h-3 text-green-500 shrink-0" />{inc}</p>
                          ))}
                          {(combo.inclusions || []).length > 3 && <p className="text-xs text-[#6B6B6B] mt-1">+{combo.inclusions.length - 3} more</p>}
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-bold text-lg text-[#003A70]">
                            {price != null ? `₹${price.toLocaleString('en-IN')}` : 'Base price'}
                          </p>
                          {serviceType === 'home' && !cc && <p className="text-xs text-[#6B6B6B]">+₹{homeFee} home fee</p>}
                          {isSelected && <div className="mt-1 text-xs text-[#003A70] font-semibold flex items-center justify-end gap-1"><Check className="w-3 h-3" />Selected</div>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(3)} className="flex-1 h-11">← Back</Button>
                <Button onClick={() => { if (selectedCombo) setStep(5); }} disabled={!selectedCombo} className="flex-1 h-11 bg-[#003A70] hover:bg-[#002855] font-bold">
                  Continue →
                </Button>
              </div>
            </div>
          )}

          {/* ── STEP 5: Date & Time ── */}
          {step === 5 && (
            <div className="space-y-4">
              <div>
                <p className="font-semibold text-sm text-[#1A1A1A] mb-2">Select Date</p>
                <CalendarPicker selected={selectedDate} onSelect={d => { setSelectedDate(d); setSelectedTime(''); }} dates={dates} />
              </div>
              <div>
                <p className="font-semibold text-sm text-[#1A1A1A] mb-2">Select Time Slot</p>
                {!selectedDate
                  ? <p className="text-xs text-[#6B6B6B] italic">Pick a date first.</p>
                  : <div className="grid grid-cols-3 gap-2">
                    {TIME_SLOTS.map(t => (
                      <button key={t} onClick={() => setSelectedTime(t)}
                        className={`py-2.5 rounded-lg border text-xs font-medium transition-all ${selectedTime === t ? 'bg-[#003A70] text-white border-[#003A70]' : 'border-gray-200 text-[#1A1A1A] hover:border-[#003A70]'}`}>
                        {t}
                      </button>
                    ))}
                  </div>
                }
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(4)} className="flex-1 h-11">← Back</Button>
                <Button onClick={() => { if (selectedDate && selectedTime) setStep(6); }} disabled={!selectedDate || !selectedTime} className="flex-1 h-11 bg-[#003A70] hover:bg-[#002855] font-bold">
                  Review →
                </Button>
              </div>
            </div>
          )}

          {/* ── STEP 6: Final Confirmation ── */}
          {step === 6 && (
            <div className="space-y-4">
              <p className="font-semibold text-[#1A1A1A]">Booking Summary</p>
              {(() => {
                const comboObj = combos.find(c => c.comboId === selectedCombo);
                const price = getPrice(selectedCombo);
                const noCC = !cc;
                return (
                  <div className="bg-[#F4F4F4] rounded-xl p-4 space-y-2 text-sm">
                    <Row label="Vehicle Type" value={vehicleType === 'bike' ? '🏍️ Bike' : '🚗 Car'} />
                    <Row label="Vehicle" value={`${vehicle.make} ${vehicle.model} ${vehicle.year}`} />
                    {cc && <Row label="Engine CC" value={`${cc} cc (Tier ${carTier || bikeTierObj?.tierName || '—'})`} />}
                    {vehicle.fuel && vehicleType === 'car' && <Row label="Fuel" value={vehicle.fuel} />}
                    <Row label="Service Mode" value={serviceType === 'home' ? '🏠 Home Service' : '🏭 Garage Drop-in'} />
                    {serviceType === 'garage' && selectedGarage && <Row label="Garage" value={selectedGarage.name} />}
                    <Row label="Service Plan" value={comboObj?.name || selectedCombo} />
                    <Row label="Date & Time" value={`${selectedDate} at ${selectedTime}`} />
                    {serviceType === 'home' && <Row label="Home Service Fee" value={`₹${homeFee}`} />}
                    {noCC
                      ? <div className="border-t pt-2"><p className="text-xs text-amber-600">⚠️ Engine CC not provided. Base price shown. Final price confirmed after verification call.</p></div>
                      : <div className="border-t pt-2 flex justify-between font-bold"><span>Total</span><span className="text-[#003A70]">{price != null ? `₹${price.toLocaleString('en-IN')}` : 'To be confirmed'}</span></div>
                    }
                  </div>
                );
              })()}

              <div className="space-y-3 border-t pt-3">
                <p className="font-semibold text-sm text-[#1A1A1A]">Your Details</p>
                <BookingField label="Full Name *" value={name} onChange={setName} placeholder="Enter your full name" error={errors.name} />
                <BookingField label="Mobile Number *" value={mobile} onChange={v => setMobile(v.replace(/\D/g,'').slice(0,10))} placeholder="Enter mobile number" error={errors.mobile} />
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(5)} className="flex-1 h-11">← Edit</Button>
                <Button onClick={handleConfirmBooking} disabled={submitting} className="flex-1 h-11 bg-[#FFD100] hover:bg-[#e6bc00] text-[#003A70] font-bold">
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Booking ✓'}
                </Button>
              </div>
            </div>
          )}

          {/* ── STEP 7: Done ── */}
          {step === 7 && (
            <div className="text-center space-y-5 py-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                <Check className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <p className="text-lg font-bold text-[#1A1A1A]">Booking Confirmed!</p>
                <p className="text-2xl font-bold text-[#003A70] mt-1">{bookingRef}</p>
                <p className="text-xs text-[#6B6B6B] mt-2">Save this reference number</p>
              </div>
              <div className="bg-[#F4F4F4] rounded-xl p-4 text-sm text-[#6B6B6B] text-left space-y-1.5">
                <p>✅ Booking request received</p>
                <p>📞 Our team will call you shortly to confirm details</p>
                {!cc && <p>💬 Final price will be confirmed over the call</p>}
                <p>💚 WhatsApp summary has been opened for you</p>
              </div>
              <Button onClick={onClose} className="w-full h-11 bg-[#003A70] hover:bg-[#002855] font-bold">Done</Button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

function BookingField({ label, value, onChange, placeholder, error, type = 'text' }) {
  return (
    <div>
      <Label className="text-xs text-[#6B6B6B] mb-1 block">{label}</Label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className={`h-10 w-full rounded-md border px-3 text-sm bg-white placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-[#003A70] ${error ? 'border-red-500' : 'border-input'}`} />
      {error && <p className="text-xs text-red-600 mt-0.5">{error}</p>}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-[#6B6B6B] shrink-0">{label}</span>
      <span className="font-medium text-right text-[#1A1A1A]">{value}</span>
    </div>
  );
}

function CalendarPicker({ selected, onSelect, dates }) {
  if (!dates.length) return null;
  const firstDate = new Date(dates[0]);
  const lastDate = new Date(dates[dates.length - 1]);
  const dateSet = new Set(dates);
  const startDay = new Date(firstDate);
  const dow = startDay.getDay();
  startDay.setDate(startDay.getDate() - ((dow + 6) % 7));
  const DAY_LABELS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const weeks = [];
  let cur = new Date(startDay);
  while (cur <= lastDate) {
    const week = [];
    for (let i = 0; i < 7; i++) { week.push(new Date(cur)); cur.setDate(cur.getDate() + 1); }
    weeks.push(week);
  }
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <div className="bg-[#F4F4F4] px-3 py-2 text-xs font-bold text-[#003A70]">
        {firstDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
        {firstDate.getMonth() !== lastDate.getMonth() && ` – ${lastDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}`}
      </div>
      <div className="grid grid-cols-7 border-b">
        {DAY_LABELS.map(d => <div key={d} className="text-center text-xs text-[#6B6B6B] font-semibold py-2">{d}</div>)}
      </div>
      {weeks.map((week, wi) => (
        <div key={wi} className="grid grid-cols-7">
          {week.map((d, di) => {
            const iso = d.toISOString().split('T')[0];
            const inRange = dateSet.has(iso);
            const isSel = selected === iso;
            return (
              <button key={di} disabled={!inRange} onClick={() => inRange && onSelect(iso)}
                className={`py-2 text-xs font-medium border-t border-gray-100 ${isSel ? 'bg-[#003A70] text-white' : ''} ${inRange && !isSel ? 'text-[#1A1A1A] hover:bg-[#003A70]/10' : ''} ${!inRange ? 'text-gray-300 cursor-default' : 'cursor-pointer'}`}>
                {d.getDate()}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}