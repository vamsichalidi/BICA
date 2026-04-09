import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Search, Loader2, CheckCircle2, ChevronLeft, Car, Bike, Phone, CalendarCheck, MapPin, AlertCircle, Navigation } from 'lucide-react';
import { useAppVehicle } from '@/lib/useAppVehicle';

// Tier pricing (mirrors CarServiceCombos export so we don't create a circular dep)
const TIER_PRICING = {
  basic:   { A: 2199, B: 2399, C: 2699, D: 3099 },
  smart:   { A: 3199, B: 3599, C: 3799, D: 4199 },
  proLite: { A: 3899, B: 4299, C: 4599, D: 4999 },
  pro:     { A: 5499, B: 5999, C: 6299, D: 6999 },
};
const getTier = (cc) => {
  const n = parseInt(cc);
  if (!n || n <= 0) return null;
  if (n <= 1200) return 'A';
  if (n <= 1500) return 'B';
  if (n <= 2000) return 'C';
  return 'D';
};

function normalizeReg(r) { return String(r || '').toUpperCase().replace(/[\s\-.]/g, ''); }
const REG_REGEX = /^[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{1,4}$/;
const lookupCache = {};

const BLUE = '#003A70';
const YELLOW = '#FFD100';

const STEPS = ['Vehicle', 'Plan', 'Address', 'Slot', 'Confirm'];

const TIME_SLOTS = ['9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM'];

function FieldInput({ placeholder, value, onChange, type = 'text', disabled }) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      disabled={disabled}
      className="w-full h-13 rounded-2xl border-2 border-gray-200 focus:border-[#003A70] px-4 py-3.5 outline-none bg-white text-[#1A1A1A] placeholder-gray-400 transition-colors"
      style={{ fontSize: 16 }}
    />
  );
}

function StepBar({ step, total }) {
  return (
    <div className="flex gap-1.5 px-5 py-3 bg-white border-b border-gray-100">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className="flex-1 h-1 rounded-full transition-all"
          style={{ background: i <= step ? BLUE : '#E5E7EB' }}
        />
      ))}
    </div>
  );
}

export default function AppBooking() {
  const navigate = useNavigate();
  const { vehicle: savedVehicle, setVehicle: persistVehicle } = useAppVehicle();

  // Support pre-selected plan from URL: /app/booking?planId=xxx&planType=car|bike
  const urlParams = new URLSearchParams(window.location.search);
  const preselectedPlanId   = urlParams.get('planId');
  const preselectedPlanType = urlParams.get('planType') || null;

  // If a vehicle is pre-selected from the Services tab, skip Step 0
  const [step, setStep] = useState(savedVehicle ? 1 : 0);

  // vehicle state — pre-fill from saved vehicle
  const [reg, setReg] = useState(savedVehicle?.regNumber || '');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [vehicle, setVehicle] = useState(savedVehicle || null);
  const [showManual, setShowManual] = useState(false);
  const [manualVehicleType, setManualVehicleType] = useState(null);
  const [manualForm, setManualForm] = useState({ make: '', model: '', fuel: 'Petrol', engineCC: '' });

  // plan state
  const [selectedCombo, setSelectedCombo] = useState(null);
  const [isHome, setIsHome] = useState(true);
  // inferred vehicle type from manual selection or saved vehicle or URL param
  const [bookingVehicleType, setBookingVehicleType] = useState(
    savedVehicle?.vehicleType || preselectedPlanType || 'car'
  );

  // address state
  const [address, setAddress] = useState({ name: '', phone: '', flat: '', street: '', city: 'Vijayawada', pincode: '', landmark: '' });

  // slot state
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');

  // location + serviceability
  const [geoLoading, setGeoLoading]     = useState(false);
  const [geoError, setGeoError]         = useState('');
  const [geoSuccess, setGeoSuccess]     = useState('');
  const [areaError, setAreaError]       = useState('');
  const [areaSuccess, setAreaSuccess]   = useState('');

  // submit
  const [submitting, setSubmitting] = useState(false);
  const [bookingRef, setBookingRef] = useState('');

  const debounceRef = useRef(null);

  const { data: carCombos = [] } = useQuery({
    queryKey: ['serviceComboConfigs-active'],
    queryFn: () => base44.entities.ServiceComboConfig.filter({ status: 'active' }),
  });
  const { data: bikeCombos = [] } = useQuery({
    queryKey: ['bikeServiceCombos-active'],
    queryFn: () => base44.entities.BikeServiceCombo.filter({ status: 'active' }),
  });
  const { data: pricingRules = [] } = useQuery({
    queryKey: ['pricingRules'],
    queryFn: () => base44.entities.PricingRule.list(),
  });
  const { data: serviceAreas = [] } = useQuery({
    queryKey: ['serviceAreas'],
    queryFn: () => base44.entities.ServiceArea.filter({ status: 'active' }),
  });

  const tier = vehicle ? getTier(vehicle.engineCC) : null;
  const isBikeBooking = bookingVehicleType === 'bike';

  const tierPricing = { ...TIER_PRICING };
  pricingRules.forEach(r => {
    if (!tierPricing[r.comboId]) tierPricing[r.comboId] = {};
    tierPricing[r.comboId][r.tierName] = r.price;
  });

  const getPrice = (comboId) => {
    if (isBikeBooking) return null; // bike pricing is fetched separately — show TBD
    if (!tier) return null;
    const base = tierPricing[comboId]?.[tier];
    if (!base) return null;
    return base + (isHome && comboId !== 'pro' ? 299 : 0);
  };

  // Use the correct combos based on vehicle type
  const combos = isBikeBooking ? bikeCombos : carCombos;
  const sortedCombos = [...combos].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));

  // Auto-select preselected plan from URL after combos load
  React.useEffect(() => {
    if (preselectedPlanId && combos.length > 0 && !selectedCombo) {
      const found = combos.find(c => c.id === preselectedPlanId);
      if (found) setSelectedCombo(found);
    }
  }, [combos, preselectedPlanId]);

  // Generate next 14 days
  const dateOptions = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i + 1);
    return {
      value: d.toISOString().split('T')[0],
      label: d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }),
    };
  });

  const fetchVehicle = async (override) => {
    const raw = override || reg;
    const clean = normalizeReg(raw);
    if (!REG_REGEX.test(clean)) { setLookupError('Enter a valid reg number (e.g. AP09AB1234)'); return; }
    setLookupLoading(true); setLookupError('');

    // In-memory session cache
    if (lookupCache[clean]) {
      console.log('[VehicleLookup] Cache hit:', clean, lookupCache[clean]);
      setVehicle(lookupCache[clean]); setLookupLoading(false); setStep(1); return;
    }

    try {
      console.log('[VehicleLookup] Calling backend API for:', clean);
      const response = await base44.functions.invoke('vehicleLookup', { reg: clean });
      const res = response.data;
      console.log('[VehicleLookup] API response:', res);

      if (res?.ok && res.make) {
        // Infer vehicle type from engine CC (bikes typically ≤500cc) if not provided
        const engineCC = res.engine_cc || 0;
        const vehicleType = engineCC > 0 && engineCC <= 500 ? 'bike' : 'car';
        const r = {
          make: res.make,
          model: res.model || '',
          fuel: res.fuel_type || 'Petrol',
          engineCC,
          regNumber: clean,
          vehicleType,
        };
        lookupCache[clean] = r;
        setVehicle(r);
        persistVehicle(r);
        setBookingVehicleType(vehicleType);
        setLookupLoading(false);
        setStep(1);
      } else {
        console.warn('[VehicleLookup] Vehicle not found:', res?.reason);
        setLookupError('Vehicle not found. Please select manually.');
        setShowManual(true);
        setLookupLoading(false);
      }
    } catch (err) {
      console.error('[VehicleLookup] API error:', err);
      setLookupError('Unable to fetch vehicle details. Please try again.');
      setLookupLoading(false);
    }
  };

  const handleRegChange = (e) => {
    const v = e.target.value.replace(/\s/g, '').toUpperCase();
    setReg(v); setLookupError(''); setShowManual(false);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (REG_REGEX.test(normalizeReg(v))) debounceRef.current = setTimeout(() => fetchVehicle(v), 800);
  };

  const applyManualVehicle = () => {
    const cc = Number(manualForm.engineCC) || (manualVehicleType === 'bike' ? 150 : 1200);
    const v = { make: manualForm.make || 'Manual', model: manualForm.model || 'Vehicle', fuel: manualForm.fuel, engineCC: cc, vehicleType: manualVehicleType };
    setVehicle(v);
    persistVehicle(v);
    setBookingVehicleType(manualVehicleType);
    setStep(1);
  };

  useEffect(() => () => { if (debounceRef.current) clearTimeout(debounceRef.current); }, []);

  // Check pincode against ServiceArea — same logic as BookSlotModal
  const checkAreaAvailability = (pin) => {
    if (!pin || pin.length < 6) { setAreaError(''); setAreaSuccess(''); return; }
    const match = serviceAreas.find(a => a.pincode === pin);
    if (!match) {
      setAreaError("Service not available in your area yet. We're expanding soon!");
      setAreaSuccess('');
    } else if (!match.homeServiceAvailable) {
      setAreaError('Home service is not available in this area. Please choose garage service.');
      setAreaSuccess('');
    } else {
      setAreaError('');
      setAreaSuccess(`Service available in ${match.areaName}, ${match.city} ✓`);
    }
  };

  // Re-check whenever pincode changes
  useEffect(() => {
    if (isHome && serviceAreas.length > 0) checkAreaAvailability(address.pincode);
  }, [address.pincode, serviceAreas]);

  const reverseGeocode = async (lat, lng) => {
    // Primary: Google Maps Geocoding (same key as website)
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=AIzaSyD-9tSrke72PouQMnMX-a7eZSW0jkFMBWY`
      );
      const data = await res.json();
      if (data.status === 'OK' && data.results.length > 0) {
        const components = data.results[0].address_components;
        const get = (type) => components.find(c => c.types.includes(type))?.long_name || '';
        const route    = get('route');
        const sublocal = get('sublocality_level_1') || get('sublocality') || get('neighborhood');
        return {
          street:  [route, sublocal].filter(Boolean).join(', '),
          city:    get('locality') || get('administrative_area_level_2'),
          pincode: get('postal_code'),
        };
      }
    } catch (_) {}
    // Fallback: Nominatim
    try {
      const nom = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
        { headers: { 'Accept-Language': 'en' } }
      );
      const data = await nom.json();
      if (data?.address) {
        const a = data.address;
        return {
          street:  [a.road, a.suburb || a.neighbourhood || a.residential].filter(Boolean).join(', '),
          city:    a.city || a.town || a.village || a.county || '',
          pincode: a.postcode || '',
        };
      }
    } catch (_) {}
    return null;
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }
    setGeoLoading(true);
    setGeoError('');
    setGeoSuccess('');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        console.log('[GPS] Coords:', lat, lng);
        const addr = await reverseGeocode(lat, lng);
        if (addr) {
          setAddress(p => ({
            ...p,
            street:  addr.street  || p.street,
            city:    addr.city    || p.city,
            pincode: addr.pincode || p.pincode,
          }));
          setGeoSuccess('Location detected. Please verify and add your flat/house number.');
          // checkAreaAvailability is triggered by the pincode useEffect
        } else {
          setGeoError('Could not detect full address. Please fill in manually.');
        }
        setGeoLoading(false);
      },
      (err) => {
        setGeoError(
          err.code === 1
            ? 'Location permission denied. Please enter address manually.'
            : 'Could not get location. Please enter address manually.'
        );
        setGeoLoading(false);
      },
      { timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const ref = 'BICA-' + Date.now().toString().slice(-6);
    await base44.entities.Booking.create({
      vehicleMake: vehicle.make,
      vehicleModel: vehicle.model,
      fuel: vehicle.fuel,
      engineCC: vehicle.engineCC,
      engineTier: tier,
      vehicleType: bookingVehicleType || vehicle.vehicleType || 'car',
      comboId: selectedCombo.comboId,
      comboName: selectedCombo.name,
      serviceMode: isHome ? 'home' : 'garage',
      homeAddressLine1: `${address.flat}, ${address.street}`,
      homeLandmark: address.landmark,
      homeCity: address.city,
      homePincode: address.pincode,
      mobileNumber: address.phone,
      name: address.name || 'App User',
      selectedDate,
      selectedTime,
      totalPrice: getPrice(selectedCombo.comboId) ?? 0,
      status: 'pending',
      source: 'website',
      bookingRef: ref,
    });
    setBookingRef(ref);
    setSubmitting(false);
    setStep(5);
  };

  // ── Success screen ──
  if (step === 5) {
    return (
      <div className="min-h-screen bg-[#F4F4F4] flex flex-col">
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center py-16">
          <div className="w-24 h-24 rounded-full bg-[#003A70]/8 flex items-center justify-center mb-6">
            <CheckCircle2 size={44} color={BLUE} />
          </div>
          <h1 className="text-2xl font-extrabold text-[#1A1A1A] mb-2">Booking Confirmed!</h1>
          <p className="text-[#6B6B6B] text-sm mb-1">
            Reference: <span className="font-extrabold text-[#003A70]">{bookingRef}</span>
          </p>
          <p className="text-[#6B6B6B] text-sm mb-4">{vehicle?.make} {vehicle?.model} · {selectedCombo?.name}</p>
          {selectedDate && (
            <p className="text-[#6B6B6B] text-sm mb-8">{selectedDate} {selectedTime && `at ${selectedTime}`}</p>
          )}
          <div className="w-full space-y-3">
            <button
              onClick={() => navigate('/app/my-garage')}
              className="w-full flex items-center justify-center gap-2 bg-[#003A70] text-white font-extrabold py-4 rounded-2xl active:scale-95 transition-transform"
            >
              <CalendarCheck size={16} /> View My Garage & Bookings
            </button>
            <a
              href="tel:+918008008008"
              className="w-full flex items-center justify-center gap-2 bg-white border-2 border-[#003A70] text-[#003A70] font-extrabold py-4 rounded-2xl active:scale-95 transition-transform"
            >
              <Phone size={16} /> Call Support
            </a>
            <button
              onClick={() => navigate('/app/home')}
              className="w-full text-[#6B6B6B] font-semibold py-3 text-sm"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#003A70] shadow-sm">
        <div className="flex items-center h-14 px-4 gap-3">
          <button
            onClick={() => step > 0 ? setStep(s => s - 1) : navigate(-1)}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-white/20 active:bg-white/30 transition-colors"
          >
            <ChevronLeft size={20} color="white" strokeWidth={2.5} />
          </button>
          <span className="flex-1 font-extrabold text-white text-base">Book a Service</span>
          <span className="text-white/60 text-xs font-medium">
            {step + 1} / {STEPS.length}
          </span>
        </div>
        <StepBar step={step} total={STEPS.length} />
      </header>

      <div className="px-5 py-6 pb-10">

        {/* ── STEP 0: Vehicle Entry ── */}
        {step === 0 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-extrabold text-[#1A1A1A] mb-1">Enter Your Vehicle</h2>
              <p className="text-sm text-[#6B6B6B]">We use your vehicle number to show exact pricing</p>
            </div>

            <div className="relative">
              <input
                value={reg}
                onChange={handleRegChange}
                placeholder="e.g. AP16AB1234 or BH22AB1234"
                maxLength={11}
                disabled={lookupLoading}
                className="w-full h-14 rounded-2xl border-2 border-gray-200 focus:border-[#003A70] px-4 text-lg font-extrabold tracking-widest outline-none bg-white transition-colors pr-12"
                style={{ fontSize: 16 }}
              />
              {lookupLoading && (
                <Loader2 size={20} className="absolute right-4 top-1/2 -translate-y-1/2 animate-spin text-[#003A70]" />
              )}
            </div>

            {lookupError && (
              <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-red-600 text-sm">
                {lookupError}
              </div>
            )}

            <button
              onClick={() => fetchVehicle()}
              disabled={lookupLoading || !reg.trim()}
              className="w-full bg-[#003A70] text-white font-extrabold py-4 rounded-2xl flex items-center justify-center gap-2 disabled:opacity-40 active:scale-[0.97] transition-transform"
            >
              {lookupLoading
                ? <><Loader2 size={18} className="animate-spin" /> Fetching details…</>
                : <><Search size={18} /> Continue</>
              }
            </button>

            <div className="relative flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-[#6B6B6B] text-xs">or</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            <button
              onClick={() => setShowManual(v => !v)}
              className="w-full border-2 border-gray-200 bg-white text-[#003A70] font-extrabold py-3.5 rounded-2xl active:scale-[0.97] transition-transform text-sm"
            >
              Select vehicle manually
            </button>

            {/* Manual vehicle selector */}
            {showManual && (
              <div className="bg-white rounded-2xl p-5 shadow-sm space-y-4">
                <p className="font-extrabold text-[#1A1A1A] text-sm">Select Vehicle Type</p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { type: 'car',  label: 'Car',  Icon: Car },
                    { type: 'bike', label: 'Bike', Icon: Bike },
                  ].map(({ type, label, Icon }) => (
                    <button
                      key={type}
                      onClick={() => setManualVehicleType(type)}
                      className="flex flex-col items-center gap-2 py-4 rounded-xl border-2 transition-all"
                      style={{
                        borderColor: manualVehicleType === type ? BLUE : '#E5E7EB',
                        background: manualVehicleType === type ? '#EBF2FF' : 'white',
                      }}
                    >
                      <Icon size={28} color={manualVehicleType === type ? BLUE : '#9CA3AF'} />
                      <span className="text-sm font-extrabold" style={{ color: manualVehicleType === type ? BLUE : '#6B6B6B' }}>{label}</span>
                    </button>
                  ))}
                </div>

                {manualVehicleType && (
                  <div className="space-y-3 pt-2">
                    <FieldInput placeholder="Brand (e.g. Maruti, Honda)" value={manualForm.make} onChange={e => setManualForm(p => ({ ...p, make: e.target.value }))} />
                    <FieldInput placeholder="Model (e.g. Swift, Activa)" value={manualForm.model} onChange={e => setManualForm(p => ({ ...p, model: e.target.value }))} />
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        value={manualForm.fuel}
                        onChange={e => setManualForm(p => ({ ...p, fuel: e.target.value }))}
                        className="h-13 rounded-2xl border-2 border-gray-200 focus:border-[#003A70] px-4 outline-none bg-white text-[#1A1A1A]"
                        style={{ fontSize: 16 }}
                      >
                        {['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid'].map(f => <option key={f}>{f}</option>)}
                      </select>
                      <FieldInput placeholder="Engine CC" value={manualForm.engineCC} onChange={e => setManualForm(p => ({ ...p, engineCC: e.target.value }))} type="number" />
                    </div>
                    <button
                      onClick={applyManualVehicle}
                      disabled={!manualForm.make || !manualForm.model}
                      className="w-full bg-[#003A70] text-white font-extrabold py-4 rounded-2xl disabled:opacity-40 active:scale-[0.97] transition-transform"
                    >
                      Continue with this vehicle
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── STEP 1: Plan Selection ── */}
        {step === 1 && vehicle && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-extrabold text-[#1A1A1A] mb-2">Choose a Plan</h2>
              <div className="flex items-center gap-2 bg-[#003A70]/6 rounded-xl px-4 py-2.5">
                {isBikeBooking ? <Bike size={15} color={BLUE} /> : <Car size={15} color={BLUE} />}
                <span className="text-sm font-semibold text-[#003A70]">
                  {vehicle.make} {vehicle.model}
                  {vehicle.engineCC ? ` · ${vehicle.engineCC}cc` : ''}
                  {' · '}{isBikeBooking ? 'Bike' : 'Car'}
                </span>
              </div>
            </div>

            {/* Vehicle type toggle — let user switch if incorrectly detected */}
            <div className="flex bg-[#F4F4F4] rounded-2xl p-1">
              {[
                { key: 'car',  label: '🚗  Car Plans',  },
                { key: 'bike', label: '🏍  Bike Plans', },
              ].map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setBookingVehicleType(key)}
                  className="flex-1 py-2.5 rounded-xl text-sm font-bold transition-all"
                  style={{
                    background: bookingVehicleType === key ? '#003A70' : 'transparent',
                    color:      bookingVehicleType === key ? 'white'   : '#6B7280',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Service mode toggle */}
            <div className="flex bg-[#F4F4F4] rounded-2xl p-1">
              {[
                { label: '🏠  Home Service', val: true },
                { label: '🔧  Garage Drop-off', val: false },
              ].map(({ label, val }) => (
                <button
                  key={String(val)}
                  onClick={() => setIsHome(val)}
                  className="flex-1 py-3 rounded-xl text-sm font-extrabold transition-all"
                  style={{
                    background: isHome === val ? '#003A70' : 'transparent',
                    color: isHome === val ? 'white' : '#6B6B6B',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {sortedCombos.length === 0 && (
                <div className="bg-white rounded-2xl p-6 text-center">
                  <Loader2 size={22} className="animate-spin text-[#003A70] mx-auto mb-2" />
                  <p className="text-sm text-gray-400">Loading plans…</p>
                </div>
              )}
              {sortedCombos.map(combo => {
                const price = isBikeBooking ? null : getPrice(combo.comboId);
                const active = selectedCombo?.id === combo.id;
                // For car combos, skip if no price available for this tier
                if (!isBikeBooking && price === null) return null;
                return (
                  <button
                    key={combo.id}
                    onClick={() => setSelectedCombo(combo)}
                    className="w-full rounded-2xl p-4 text-left transition-all active:scale-[0.98] border-2"
                    style={{
                      borderColor: active ? BLUE : 'transparent',
                      background: active ? '#EBF2FF' : 'white',
                    }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-[#1A1A1A] text-sm">{combo.name}</span>
                        {combo.badge && (
                          <span className="text-[10px] bg-[#FFD100] text-[#003A70] font-extrabold px-2 py-0.5 rounded-full">
                            {combo.badge}
                          </span>
                        )}
                      </div>
                      <span className="font-extrabold text-[#003A70] text-base ml-3 shrink-0">
                        {price !== null ? `₹${price.toLocaleString('en-IN')}` : 'Get Quote'}
                      </span>
                    </div>
                    {combo.description && (
                      <p className="text-xs text-[#6B6B6B] mb-2">{combo.description}</p>
                    )}
                    <div className="space-y-1">
                      {(combo.inclusions || []).slice(0, 3).map((inc, i) => (
                        <div key={i} className="flex items-center gap-1.5 text-xs text-[#6B6B6B]">
                          <CheckCircle2 size={11} color="#10B981" />
                          <span>{inc}</span>
                        </div>
                      ))}
                    </div>
                    {active && (
                      <div className="mt-2.5 flex items-center gap-1 text-xs text-[#003A70] font-extrabold">
                        <CheckCircle2 size={12} color={BLUE} /> Selected
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setStep(2)}
              disabled={!selectedCombo}
              className="w-full bg-[#FFD100] text-[#003A70] font-extrabold py-4 rounded-2xl disabled:opacity-40 active:scale-[0.97] transition-transform"
            >
              Continue →
            </button>
          </div>
        )}

        {/* ── STEP 2: Address ── */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#1A1A1A] mb-1">
                {isHome ? 'Your Address' : 'Your Contact'}
              </h2>
              <p className="text-sm text-[#6B6B6B]">
                {isHome ? 'Where should we come to service your vehicle?' : 'We will confirm your garage slot'}
              </p>
            </div>

            <FieldInput
              placeholder="Your Name *"
              value={address.name}
              onChange={e => setAddress(p => ({ ...p, name: e.target.value }))}
            />
            <FieldInput
              placeholder="Mobile Number *"
              value={address.phone}
              onChange={e => setAddress(p => ({ ...p, phone: e.target.value }))}
              type="tel"
            />

            {isHome && (
              <>
                {/* Use Current Location button — matches website style */}
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-[#1A1A1A]">Service Address</p>
                  <button
                    type="button"
                    onClick={useCurrentLocation}
                    disabled={geoLoading}
                    className="flex items-center gap-1.5 text-[#003A70] border border-[#003A70] text-xs font-semibold px-3 py-1.5 rounded-xl active:scale-95 transition-transform disabled:opacity-50"
                  >
                    {geoLoading
                      ? <><Loader2 size={13} className="animate-spin" /> Detecting…</>
                      : <><Navigation size={13} /> Use Current Location</>
                    }
                  </button>
                </div>

                {/* Geo loading banner */}
                {geoLoading && (
                  <div className="flex items-center gap-2 text-xs text-[#003A70] bg-blue-50 border border-blue-200 rounded-xl px-3 py-2.5">
                    <Loader2 size={13} className="animate-spin shrink-0" />
                    <span>Getting your location…</span>
                  </div>
                )}

                {/* Geo success */}
                {geoSuccess && !geoLoading && (
                  <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 border border-green-200 rounded-xl px-3 py-2.5">
                    <MapPin size={13} className="shrink-0" />
                    <span>{geoSuccess}</span>
                  </div>
                )}

                {/* Geo error */}
                {geoError && !geoLoading && (
                  <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5">
                    <AlertCircle size={13} className="shrink-0" />
                    <span>{geoError}</span>
                  </div>
                )}

                {/* Area not serviceable */}
                {areaError && (
                  <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5">
                    <AlertCircle size={14} className="text-red-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-red-700 font-medium">{areaError}</p>
                  </div>
                )}

                {/* Area serviceable */}
                {areaSuccess && !areaError && (
                  <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-3 py-2.5">
                    <MapPin size={14} className="text-green-600 shrink-0" />
                    <p className="text-sm text-green-700 font-medium">{areaSuccess}</p>
                  </div>
                )}

                <FieldInput
                  placeholder="Flat / House No. *"
                  value={address.flat}
                  onChange={e => setAddress(p => ({ ...p, flat: e.target.value }))}
                />
                <FieldInput
                  placeholder="Street / Area / Colony *"
                  value={address.street}
                  onChange={e => setAddress(p => ({ ...p, street: e.target.value }))}
                />
                <div className="flex gap-3">
                  <input
                    placeholder="City *"
                    value={address.city}
                    onChange={e => setAddress(p => ({ ...p, city: e.target.value }))}
                    className="flex-1 h-13 rounded-2xl border-2 border-gray-200 focus:border-[#003A70] px-4 py-3.5 outline-none bg-white text-[#1A1A1A]"
                    style={{ fontSize: 16 }}
                  />
                  <input
                    placeholder="Pincode *"
                    value={address.pincode}
                    maxLength={6}
                    onChange={e => setAddress(p => ({ ...p, pincode: e.target.value.replace(/\D/g, '') }))}
                    className="w-28 h-13 rounded-2xl border-2 border-gray-200 focus:border-[#003A70] px-4 py-3.5 outline-none bg-white text-[#1A1A1A]"
                    style={{ fontSize: 16 }}
                    type="tel"
                  />
                </div>
                <FieldInput
                  placeholder="Landmark (optional)"
                  value={address.landmark}
                  onChange={e => setAddress(p => ({ ...p, landmark: e.target.value }))}
                />
              </>
            )}

            <button
              onClick={() => setStep(3)}
              disabled={
                !address.name || !address.phone ||
                (isHome && (!address.flat || !address.street || !address.city || address.pincode.length < 6 || !!areaError))
              }
              className="w-full bg-[#FFD100] text-[#003A70] font-extrabold py-4 rounded-2xl disabled:opacity-40 active:scale-[0.97] transition-transform mt-2"
            >
              Continue →
            </button>
          </div>
        )}

        {/* ── STEP 3: Date & Time Slot ── */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-extrabold text-[#1A1A1A] mb-1">Pick a Slot</h2>
              <p className="text-sm text-[#6B6B6B]">Choose your preferred date and time</p>
            </div>

            {/* Date picker */}
            <div>
              <p className="text-sm font-extrabold text-[#1A1A1A] mb-2">Select Date</p>
              <div className="flex gap-2 overflow-x-auto pb-1 -mx-5 px-5 scrollbar-hide">
                {dateOptions.map(({ value, label }) => (
                  <button
                    key={value}
                    onClick={() => setSelectedDate(value)}
                    className="flex-shrink-0 flex flex-col items-center px-3.5 py-3 rounded-2xl border-2 transition-all"
                    style={{
                      borderColor: selectedDate === value ? BLUE : 'transparent',
                      background: selectedDate === value ? '#EBF2FF' : 'white',
                    }}
                  >
                    <span className="text-[10px] font-bold" style={{ color: selectedDate === value ? BLUE : '#6B6B6B' }}>
                      {label.split(' ')[0]}
                    </span>
                    <span className="text-lg font-extrabold" style={{ color: selectedDate === value ? BLUE : '#1A1A1A' }}>
                      {label.split(' ')[1]}
                    </span>
                    <span className="text-[10px]" style={{ color: selectedDate === value ? BLUE : '#6B6B6B' }}>
                      {label.split(' ')[2]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Time slots */}
            <div>
              <p className="text-sm font-extrabold text-[#1A1A1A] mb-2">Select Time</p>
              <div className="grid grid-cols-3 gap-2">
                {TIME_SLOTS.map(slot => (
                  <button
                    key={slot}
                    onClick={() => setSelectedTime(slot)}
                    className="py-3 rounded-xl text-sm font-semibold border-2 transition-all"
                    style={{
                      borderColor: selectedTime === slot ? BLUE : 'transparent',
                      background: selectedTime === slot ? '#EBF2FF' : 'white',
                      color: selectedTime === slot ? BLUE : '#1A1A1A',
                    }}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setStep(4)}
              disabled={!selectedDate || !selectedTime}
              className="w-full bg-[#FFD100] text-[#003A70] font-extrabold py-4 rounded-2xl disabled:opacity-40 active:scale-[0.97] transition-transform"
            >
              Continue →
            </button>
          </div>
        )}

        {/* ── STEP 4: Confirm ── */}
        {step === 4 && (
          <div className="space-y-5">
            <h2 className="text-xl font-extrabold text-[#1A1A1A]">Confirm Booking</h2>

            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <p className="text-xs font-extrabold text-[#6B6B6B] uppercase tracking-widest mb-4">Booking Summary</p>
              {[
                { label: 'Vehicle',  value: `${vehicle?.make} ${vehicle?.model}` },
                { label: 'Reg No.',  value: vehicle?.regNumber || 'Manual entry' },
                { label: 'Service',  value: selectedCombo?.name },
                { label: 'Mode',     value: isHome ? 'Home Service' : 'Garage Drop-off' },
                { label: 'Date',     value: selectedDate },
                { label: 'Time',     value: selectedTime },
                { label: 'Name',     value: address.name },
                { label: 'Phone',    value: address.phone },
                ...(isHome ? [{ label: 'Address', value: `${address.flat}, ${address.street}, ${address.city} - ${address.pincode}` }] : []),
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between items-start py-2 border-b border-gray-50 last:border-0">
                  <span className="text-sm text-[#6B6B6B] shrink-0 mr-4">{label}</span>
                  <span className="text-sm font-semibold text-[#1A1A1A] text-right">{value}</span>
                </div>
              ))}
              <div className="mt-4 pt-3 border-t-2 border-[#003A70]/10 flex justify-between items-center">
                <span className="font-extrabold text-[#1A1A1A]">Total</span>
                <span className="text-2xl font-extrabold text-[#003A70]">
                  {isBikeBooking
                    ? <span className="text-base">Confirmed after inspection</span>
                    : `₹${(getPrice(selectedCombo?.comboId) ?? 0).toLocaleString('en-IN')}`
                  }
                </span>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="w-full bg-[#003A70] text-white font-extrabold py-4 rounded-2xl disabled:opacity-50 active:scale-[0.97] transition-transform flex items-center justify-center gap-2"
            >
              {submitting
                ? <><Loader2 size={18} className="animate-spin" /> Confirming…</>
                : 'Confirm Booking ✓'
              }
            </button>
          </div>
        )}

      </div>
    </div>
  );
}