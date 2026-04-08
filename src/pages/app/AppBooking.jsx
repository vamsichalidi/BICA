import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Search, Loader2, CheckCircle2, ChevronLeft, Car } from 'lucide-react';
import AppHeader from '@/components/app/AppHeader';
import { TIER_PRICING, getTier } from '@/pages/CarServiceCombos';

// Normalise registration
function normalizeReg(r) { return String(r || '').toUpperCase().replace(/[\s\-.]/g, ''); }
const REG_REGEX = /^[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{1,4}$/;
const lookupCache = {};

const STEPS = ['Vehicle', 'Plan', 'Address', 'Confirm'];

export default function AppBooking() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [vehicle, setVehicle] = useState(null);
  const [reg, setReg] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [selectedCombo, setSelectedCombo] = useState(null);
  const [isHome, setIsHome] = useState(true);
  const [address, setAddress] = useState({ line1: '', city: '', pincode: '', phone: '' });
  const [submitting, setSubmitting] = useState(false);
  const [bookingRef, setBookingRef] = useState('');
  const debounceRef = useRef(null);

  const { data: combos = [] } = useQuery({
    queryKey: ['serviceComboConfigs-active'],
    queryFn: () => base44.entities.ServiceComboConfig.filter({ status: 'active' }),
  });
  const { data: pricingRules = [] } = useQuery({
    queryKey: ['pricingRules'],
    queryFn: () => base44.entities.PricingRule.list(),
  });

  const tier = vehicle ? getTier(vehicle.engineCC) : null;

  // Build pricing
  const tierPricing = { ...TIER_PRICING };
  pricingRules.forEach(r => {
    if (!tierPricing[r.comboId]) tierPricing[r.comboId] = {};
    tierPricing[r.comboId][r.tierName] = r.price;
  });

  const getPrice = (comboId) => {
    if (!tier) return null;
    const base = tierPricing[comboId]?.[tier];
    if (!base) return null;
    return base + (isHome && comboId !== 'pro' ? 299 : 0);
  };

  const sortedCombos = [...combos].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));

  // Vehicle lookup
  const fetchVehicle = async (override) => {
    const raw = override || reg;
    const clean = normalizeReg(raw);
    if (!REG_REGEX.test(clean)) { setLookupError('Enter a valid reg number (e.g. AP09AB1234)'); return; }

    setLookupLoading(true); setLookupError('');

    if (lookupCache[clean]) {
      setVehicle(lookupCache[clean]);
      setLookupLoading(false);
      setStep(1);
      return;
    }
    try {
      const saved = await base44.entities.SavedVehicle.list();
      const match = saved.find(v => normalizeReg(v.reg_number || '') === clean);
      if (match?.engine_cc) {
        const r = { make: match.make, model: match.model, fuel: match.fuel, engineCC: match.engine_cc, regNumber: clean };
        lookupCache[clean] = r; setVehicle(r); setLookupLoading(false); setStep(1); return;
      }
    } catch (_) {}

    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `Vehicle registration lookup: ${clean}. Return vehicleType (car/bike), make, model, fuel, engineCC (number). If not found set found=false.`,
        add_context_from_internet: true,
        response_json_schema: { type: 'object', properties: { found: { type: 'boolean' }, make: { type: 'string' }, model: { type: 'string' }, fuel: { type: 'string' }, engineCC: { type: 'number' } } },
      });
      if (res?.found && res.engineCC) {
        const r = { make: res.make, model: res.model, fuel: res.fuel, engineCC: res.engineCC, regNumber: clean };
        lookupCache[clean] = r; setVehicle(r); setLookupLoading(false); setStep(1);
      } else {
        setLookupError("Couldn't find vehicle. Try entering details manually.");
        setLookupLoading(false);
      }
    } catch (_) {
      setLookupError("Lookup failed. Please try again.");
      setLookupLoading(false);
    }
  };

  const handleRegChange = (e) => {
    const v = e.target.value.replace(/\s/g, '').toUpperCase();
    setReg(v); setLookupError('');
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (REG_REGEX.test(normalizeReg(v))) debounceRef.current = setTimeout(() => fetchVehicle(v), 600);
  };

  useEffect(() => () => { if (debounceRef.current) clearTimeout(debounceRef.current); }, []);

  const handleSubmit = async () => {
    setSubmitting(true);
    const ref = 'BICA-' + Date.now().toString().slice(-6);
    await base44.entities.Booking.create({
      vehicleMake: vehicle.make,
      vehicleModel: vehicle.model,
      fuel: vehicle.fuel,
      engineCC: vehicle.engineCC,
      engineTier: tier,
      vehicleType: 'car',
      comboId: selectedCombo.comboId,
      comboName: selectedCombo.name,
      serviceMode: isHome ? 'home' : 'garage',
      homeAddressLine1: address.line1,
      homeCity: address.city,
      homePincode: address.pincode,
      mobileNumber: address.phone,
      name: address.name || 'App User',
      totalPrice: getPrice(selectedCombo.comboId) ?? 0,
      status: 'pending',
      source: 'website',
      bookingRef: ref,
    });
    setBookingRef(ref);
    setSubmitting(false);
    setStep(4);
  };

  // Success screen
  if (step === 4) {
    return (
      <div className="min-h-screen bg-[#F5F6FA] flex flex-col items-center justify-center px-6 text-center">
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-5">
          <CheckCircle2 size={40} color="#10B981" />
        </div>
        <h1 className="text-2xl font-extrabold text-[#1A1A1A] mb-2">Booking Confirmed!</h1>
        <p className="text-gray-500 text-sm mb-1">Ref: <span className="font-bold text-[#0B3D91]">{bookingRef}</span></p>
        <p className="text-gray-500 text-sm mb-8">We'll send you a confirmation on WhatsApp.</p>
        <button
          onClick={() => navigate('/app/home')}
          className="bg-[#0B3D91] text-white font-extrabold px-8 py-4 rounded-2xl active:scale-95 transition-transform w-full max-w-xs"
        >
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F6FA]">
      <AppHeader
        title="Book Service"
        showBack
        right={
          <span className="text-xs text-gray-400 font-medium">
            Step {step + 1} of {STEPS.length}
          </span>
        }
      />

      {/* Progress bar */}
      <div className="flex gap-1 px-4 pt-3">
        {STEPS.map((s, i) => (
          <div
            key={s}
            className="flex-1 h-1.5 rounded-full"
            style={{ background: i <= step ? '#0B3D91' : '#E5E7EB' }}
          />
        ))}
      </div>

      <div className="px-4 py-6 pb-10">
        {/* ── Step 0: Vehicle lookup ── */}
        {step === 0 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-extrabold text-[#1A1A1A] mb-1">Enter Vehicle Number</h2>
              <p className="text-sm text-gray-500">We'll auto-detect your car details</p>
            </div>
            <div className="relative">
              <input
                value={reg}
                onChange={handleRegChange}
                placeholder="AP09AB1234"
                maxLength={11}
                disabled={lookupLoading}
                className="w-full h-14 rounded-2xl border-2 border-gray-200 focus:border-[#0B3D91] px-4 text-lg font-bold tracking-widest outline-none bg-white transition-colors"
              />
              {lookupLoading && (
                <Loader2 size={20} className="absolute right-4 top-1/2 -translate-y-1/2 animate-spin text-[#0B3D91]" />
              )}
            </div>
            {lookupError && <p className="text-red-500 text-sm">{lookupError}</p>}
            <button
              onClick={() => fetchVehicle()}
              disabled={lookupLoading || !reg.trim()}
              className="w-full bg-[#0B3D91] text-white font-extrabold py-4 rounded-2xl flex items-center justify-center gap-2 disabled:opacity-50 active:scale-95 transition-transform"
            >
              {lookupLoading ? <Loader2 size={18} className="animate-spin" /> : <><Search size={18} /> Find My Vehicle</>}
            </button>
          </div>
        )}

        {/* ── Step 1: Select plan ── */}
        {step === 1 && vehicle && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-extrabold text-[#1A1A1A] mb-1">Choose a Plan</h2>
              <div className="flex items-center gap-2 bg-blue-50 rounded-xl px-3 py-2 text-sm text-[#0B3D91] font-medium">
                <Car size={14} /> {vehicle.make} {vehicle.model} · {vehicle.engineCC}cc
              </div>
            </div>

            {/* Service mode toggle */}
            <div className="flex bg-gray-100 rounded-2xl p-1">
              {[{ label: '🏠 Home Service', val: true }, { label: '🔧 Garage Drop-off', val: false }].map(({ label, val }) => (
                <button
                  key={String(val)}
                  onClick={() => setIsHome(val)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${isHome === val ? 'bg-white shadow text-[#0B3D91]' : 'text-gray-500'}`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {sortedCombos.map(combo => {
                const price = getPrice(combo.comboId);
                const active = selectedCombo?.id === combo.id;
                if (!price) return null;
                return (
                  <button
                    key={combo.id}
                    onClick={() => setSelectedCombo(combo)}
                    className={`w-full rounded-2xl p-4 text-left transition-all active:scale-95 border-2 ${active ? 'border-[#0B3D91] bg-[#EEF2FF]' : 'border-transparent bg-white shadow-sm'}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-[#1A1A1A]">{combo.name}</span>
                        {combo.badge && <span className="text-[10px] bg-[#FFD100] text-[#0B3D91] font-bold px-2 py-0.5 rounded-full">{combo.badge}</span>}
                      </div>
                      <span className="font-extrabold text-[#0B3D91] text-lg">₹{price.toLocaleString('en-IN')}</span>
                    </div>
                    {combo.inclusions?.slice(0, 3).map((inc, i) => (
                      <div key={i} className="flex items-center gap-1.5 text-xs text-gray-600 mt-1">
                        <CheckCircle2 size={11} color="#10B981" /><span>{inc}</span>
                      </div>
                    ))}
                    {active && <div className="mt-2 flex items-center gap-1 text-xs text-[#0B3D91] font-bold"><CheckCircle2 size={13} />Selected</div>}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={() => setStep(0)} className="flex items-center gap-1 text-gray-500 font-medium text-sm py-2 px-4 rounded-xl border border-gray-200 bg-white">
                <ChevronLeft size={16} /> Back
              </button>
              <button
                onClick={() => setStep(2)}
                disabled={!selectedCombo}
                className="flex-1 bg-[#0B3D91] text-white font-extrabold py-4 rounded-2xl disabled:opacity-40 active:scale-95 transition-transform"
              >
                Continue →
              </button>
            </div>
          </div>
        )}

        {/* ── Step 2: Address ── */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-extrabold text-[#1A1A1A] mb-1">
                {isHome ? 'Your Address' : 'Contact Details'}
              </h2>
              <p className="text-sm text-gray-500">{isHome ? 'Where should we come?' : "We\u2019ll confirm your garage slot"}</p>
            </div>
            <div className="space-y-3">
              {isHome && (
                <>
                  <input
                    placeholder="Address Line 1 *"
                    value={address.line1}
                    onChange={e => setAddress(p => ({ ...p, line1: e.target.value }))}
                    className="w-full h-12 rounded-2xl border-2 border-gray-200 focus:border-[#0B3D91] px-4 outline-none bg-white"
                  />
                  <div className="flex gap-3">
                    <input
                      placeholder="City *"
                      value={address.city}
                      onChange={e => setAddress(p => ({ ...p, city: e.target.value }))}
                      className="flex-1 h-12 rounded-2xl border-2 border-gray-200 focus:border-[#0B3D91] px-4 outline-none bg-white"
                    />
                    <input
                      placeholder="Pincode *"
                      value={address.pincode}
                      onChange={e => setAddress(p => ({ ...p, pincode: e.target.value }))}
                      className="w-28 h-12 rounded-2xl border-2 border-gray-200 focus:border-[#0B3D91] px-4 outline-none bg-white"
                    />
                  </div>
                </>
              )}
              <input
                placeholder="Your Name *"
                value={address.name || ''}
                onChange={e => setAddress(p => ({ ...p, name: e.target.value }))}
                className="w-full h-12 rounded-2xl border-2 border-gray-200 focus:border-[#0B3D91] px-4 outline-none bg-white"
              />
              <input
                placeholder="Mobile Number *"
                type="tel"
                value={address.phone}
                onChange={e => setAddress(p => ({ ...p, phone: e.target.value }))}
                className="w-full h-12 rounded-2xl border-2 border-gray-200 focus:border-[#0B3D91] px-4 outline-none bg-white"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setStep(1)} className="flex items-center gap-1 text-gray-500 font-medium text-sm py-2 px-4 rounded-xl border border-gray-200 bg-white">
                <ChevronLeft size={16} /> Back
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={isHome ? (!address.line1 || !address.city || !address.pincode || !address.phone) : !address.phone}
                className="flex-1 bg-[#0B3D91] text-white font-extrabold py-4 rounded-2xl disabled:opacity-40 active:scale-95 transition-transform"
              >
                Continue →
              </button>
            </div>
          </div>
        )}

        {/* ── Step 3: Confirm ── */}
        {step === 3 && (
          <div className="space-y-5">
            <h2 className="text-xl font-extrabold text-[#1A1A1A]">Confirm Booking</h2>
            <div className="bg-white rounded-2xl p-5 shadow-sm space-y-4">
              {[
                { label: 'Vehicle',  value: `${vehicle?.make} ${vehicle?.model}` },
                { label: 'Reg No.',  value: vehicle?.regNumber },
                { label: 'Service',  value: selectedCombo?.name },
                { label: 'Mode',     value: isHome ? 'Home Service' : 'Garage Drop-off' },
                { label: 'Phone',    value: address.phone },
                ...(isHome ? [{ label: 'Address', value: `${address.line1}, ${address.city} - ${address.pincode}` }] : []),
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between items-start">
                  <span className="text-sm text-gray-500">{label}</span>
                  <span className="text-sm font-semibold text-[#1A1A1A] text-right max-w-[55%]">{value}</span>
                </div>
              ))}
              <div className="border-t border-gray-100 pt-3 flex justify-between items-center">
                <span className="font-bold text-[#1A1A1A]">Total</span>
                <span className="text-xl font-extrabold text-[#0B3D91]">
                  ₹{(getPrice(selectedCombo?.comboId) ?? 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="flex items-center gap-1 text-gray-500 font-medium text-sm py-2 px-4 rounded-xl border border-gray-200 bg-white">
                <ChevronLeft size={16} /> Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex-1 bg-[#0B3D91] text-white font-extrabold py-4 rounded-2xl disabled:opacity-50 active:scale-95 transition-transform flex items-center justify-center gap-2"
              >
                {submitting ? <Loader2 size={18} className="animate-spin" /> : 'Confirm Booking ✓'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}