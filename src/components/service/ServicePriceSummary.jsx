import React, { useState } from 'react';
import { Car, Home, Building2, ShoppingCart, Loader2, MapPin, Calendar, Phone, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCartContext } from '@/components/cart/CartContext';
import { getOrCreateCart } from '@/components/cart/useCart';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const COMBO_NAMES = {
  basic:   'Basic – Essential Engine',
  smart:   'Smart – Most Popular',
  proLite: 'Pro Lite – Premium Home',
  pro:     'Pro – Garage Only',
};

const TIME_SLOTS = ['9–11 AM', '11–1 PM', '1–3 PM', '3–5 PM', '5–7 PM'];

async function getOrCreateCustomerId() {
  const existing = localStorage.getItem('bica_customer_id');
  if (existing) return existing;
  const customer = await base44.entities.Customer.create({ fullName: 'Guest', phone: '', email: '' });
  localStorage.setItem('bica_customer_id', customer.id);
  window.dispatchEvent(new Event('bica_customer_changed'));
  return customer.id;
}

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

function Field({ label, required, children }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-white/60">
        {label}{required && <span className="text-[#FFD100]"> *</span>}
      </label>
      {children}
    </div>
  );
}

const inputCls = "w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:border-[#FFD100]";

// Step indicator
function StepDots({ step, total }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-4">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`rounded-full transition-all ${i + 1 === step ? 'w-6 h-2 bg-[#FFD100]' : i + 1 < step ? 'w-2 h-2 bg-[#FFD100]/60' : 'w-2 h-2 bg-white/20'}`}
        />
      ))}
    </div>
  );
}

export default function ServicePriceSummary({
  vehicle, selectedCombo, isHomeService,
  selectedAddOnItems, comboPrice, totalPrice,
  serviceComboId, vehicleId,
  getComboPrice, tierPricing, tier,
}) {
  const [step, setStep] = useState(1); // 1 = date/time, 2 = location
  const [adding, setAdding] = useState(false);
  const navigate = useNavigate();
  const { setCustomerId, refreshCart } = useCartContext();

  // Step 1
  const [serviceDate, setServiceDate] = useState('');
  const [serviceSlot, setServiceSlot] = useState('');

  // Step 2 — garage
  const [garagePincode, setGaragePincode] = useState('');
  const [garageLat, setGarageLat] = useState(null);
  const [garageLng, setGarageLng] = useState(null);
  const [locFetching, setLocFetching] = useState(false);

  // Step 2 — home
  const [homeAddressLine1, setHomeAddressLine1] = useState('');
  const [homeLandmark, setHomeLandmark] = useState('');
  const [homePincode, setHomePincode] = useState('');
  const [homeCity, setHomeCity] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  const isGarageOnly = selectedCombo === 'pro';
  const homeIncluded = selectedCombo === 'proLite';
  const mode = isGarageOnly ? 'garage' : (isHomeService || homeIncluded) ? 'home' : 'garage';

  const addonsTotal = (selectedAddOnItems || []).reduce((s, a) => s + (a.price || 0), 0);
  // comboPrice already includes home fee when applicable — computed from DB via getComboPrice
  const computedTotal = comboPrice != null ? comboPrice + addonsTotal : null;

  // Extract home fee from DB rule for display label
  const homeRule = tier && tierPricing && selectedCombo ? tierPricing[selectedCombo]?.[tier] : null;
  const homeFeeDisplay = homeRule?.homeServiceFee != null ? `+₹${homeRule.homeServiceFee}` : '';

  const serviceModeLabel = isGarageOnly
    ? 'Garage Service'
    : homeIncluded
    ? 'Home Service (included)'
    : isHomeService
    ? `Home Service (${homeFeeDisplay})`
    : 'Garage / Drop-in';

  const handleUseLocation = () => {
    if (!navigator.geolocation) { toast.error('Geolocation not supported.'); return; }
    setLocFetching(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGarageLat(pos.coords.latitude);
        setGarageLng(pos.coords.longitude);
        setLocFetching(false);
        toast.success('Location captured!');
      },
      () => {
        setLocFetching(false);
        toast.error('Location permission denied. Please enter pincode.');
      }
    );
  };

  const step1Valid = serviceDate !== '' && serviceSlot !== '';

  const step2Valid = () => {
    if (mode === 'garage') return garagePincode.trim() !== '' || (garageLat !== null && garageLng !== null);
    if (mode === 'home') return homeAddressLine1.trim() !== '' && homePincode.trim() !== '';
    return true;
  };

  const handleAddToCart = async () => {
    setAdding(true);
    try {
      const cid = await getOrCreateCustomerId();
      setCustomerId(cid);
      const cart = await getOrCreateCart(cid);
      const unitPrice = comboPrice || 0;
      const lineTotal = unitPrice + homeFee + addonsTotal;
      const comboRef = serviceComboId || selectedCombo;
      const vId = vehicleId || '';

      const cartItemData = {
        itemType: 'service_combo',
        title: `${COMBO_NAMES[selectedCombo]} — ${vehicle.make} ${vehicle.model}`,
        unitPrice, qty: 1, lineTotal,
        serviceComboId: comboRef, vehicleId: vId, serviceMode: mode, homeFee,
        serviceDate, serviceSlot,
        garagePincode: garagePincode || '',
        garageLat: garageLat || null,
        garageLng: garageLng || null,
        homeAddressLine1: homeAddressLine1 || '',
        homeLandmark: homeLandmark || '',
        homePincode: homePincode || '',
        homeCity: homeCity || '',
        contactPhone: contactPhone || '',
        selectedAddons: (selectedAddOnItems || []).map(a => ({
          addonId: a.id || '',
          title: a.label || a.name || '',
          unitPrice: a.price || 0,
          qty: 1,
          lineTotal: a.price || 0,
        })),
      };

      const existing = await base44.entities.CartItem.filter({ cartId: cart.id, itemType: 'service_combo', serviceComboId: comboRef, vehicleId: vId });
      if (existing.length > 0) {
        await base44.entities.CartItem.update(existing[0].id, cartItemData);
      } else {
        await base44.entities.CartItem.create({ cartId: cart.id, ...cartItemData });
      }

      refreshCart();
      toast.success('Added to cart!');
      navigate(createPageUrl('UnifiedCart'));
    } catch (err) {
      toast.error(err.message || 'Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="bg-[#003A70] text-white rounded-2xl p-6 shadow-2xl space-y-4">
      <h3 className="font-bold text-lg text-[#FFD100]">Price Summary</h3>

      {/* Vehicle */}
      <div className="flex items-start gap-3 pb-4 border-b border-white/20">
        <Car className="w-4 h-4 mt-0.5 shrink-0 text-[#FFD100]" />
        <div>
          <p className="text-xs text-white/50 mb-0.5">Vehicle</p>
          <p className="font-semibold text-sm">{vehicle.make} {vehicle.model}</p>
          <p className="text-xs text-white/60">{vehicle.fuel} · {vehicle.engineCC} cc</p>
        </div>
      </div>

      {/* Combo + mode */}
      <div>
        <div className="flex justify-between items-start text-sm mb-1">
          <span className="text-white/70 flex-1 pr-2">{COMBO_NAMES[selectedCombo]}</span>
          {comboPrice != null
            ? <span className="font-semibold shrink-0">₹{comboPrice.toLocaleString('en-IN')}</span>
            : <span className="text-xs text-white/50 italic shrink-0">Price unavailable</span>
          }
        </div>
        <div className="flex items-center gap-1.5 text-xs text-white/50">
          {mode === 'home' ? <Home className="w-3 h-3" /> : <Building2 className="w-3 h-3" />}
          {serviceModeLabel}
        </div>
      </div>

      {/* Add-ons */}
      {selectedAddOnItems?.length > 0 && (
        <div className="border-t border-white/20 pt-3 space-y-2">
          <p className="text-xs text-white/50">Add-ons</p>
          {selectedAddOnItems.map(addon => (
            <div key={addon.id} className="flex justify-between text-sm">
              <span className="text-white/70 flex-1 pr-2 truncate">{addon.label}</span>
              <span className="font-medium shrink-0">₹{addon.price.toLocaleString('en-IN')}</span>
            </div>
          ))}
        </div>
      )}

      {/* Total */}
      <div className="border-t border-white/20 pt-3 flex justify-between items-center">
        <span className="font-bold text-base">Total</span>
        {computedTotal != null
          ? <span className="text-2xl font-bold text-[#FFD100]">₹{computedTotal.toLocaleString('en-IN')}</span>
          : <span className="text-sm font-semibold text-white/50 italic">Price unavailable</span>
        }
      </div>

      {/* ── MULTI-STEP FORM ── */}
      <div className="border-t border-white/20 pt-4">
        <StepDots step={step} total={2} />

        {/* STEP 1: Date & Time */}
        {step === 1 && (
          <div className="space-y-4">
            <p className="text-xs font-semibold text-[#FFD100] uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> Step 1: Appointment Date &amp; Time
            </p>

            <Field label="Service Date" required>
              <input
                type="date"
                min={todayStr()}
                value={serviceDate}
                onChange={e => setServiceDate(e.target.value)}
                className={inputCls}
              />
            </Field>

            <Field label="Time Slot" required>
              <div className="grid grid-cols-2 gap-2 mt-1">
                {TIME_SLOTS.map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setServiceSlot(s)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
                      serviceSlot === s
                        ? 'bg-[#FFD100] text-[#003A70] border-[#FFD100]'
                        : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                    }`}
                  >
                    {serviceSlot === s && <Check className="w-3 h-3 inline mr-1" />}
                    {s}
                  </button>
                ))}
              </div>
            </Field>

            <Button
              onClick={() => setStep(2)}
              disabled={!step1Valid}
              className="w-full bg-[#FFD100] text-[#003A70] hover:bg-[#e6bc00] font-bold h-11 text-sm disabled:opacity-50"
            >
              Next: Location <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        )}

        {/* STEP 2: Location */}
        {step === 2 && (
          <div className="space-y-4">
            <p className="text-xs font-semibold text-[#FFD100] uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> Step 2: {mode === 'home' ? 'Home Address' : 'Garage Location'}
            </p>

            {/* Summary of step 1 */}
            <div className="bg-white/10 rounded-lg px-3 py-2 text-xs text-white/70 flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-[#FFD100] shrink-0" />
              {serviceDate} · {serviceSlot}
              <button onClick={() => setStep(1)} className="ml-auto text-[#FFD100] hover:underline text-xs">Edit</button>
            </div>

            {mode === 'garage' ? (
              <>
                <Field label="Pincode">
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="e.g. 400001"
                    value={garagePincode}
                    onChange={e => setGaragePincode(e.target.value)}
                    className={inputCls}
                  />
                </Field>
                <Button
                  type="button"
                  onClick={handleUseLocation}
                  disabled={locFetching}
                  variant="outline"
                  className="w-full border-white/30 text-white hover:bg-white/10 h-9 text-sm"
                >
                  {locFetching ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <MapPin className="w-4 h-4 mr-2" />}
                  Use Current Location
                </Button>
                {garageLat && garageLng && (
                  <p className="text-xs text-green-300">✓ Using current location</p>
                )}
              </>
            ) : (
              <>
                <Field label="Address Line 1" required>
                  <input
                    type="text"
                    placeholder="Flat / House no., Street"
                    value={homeAddressLine1}
                    onChange={e => setHomeAddressLine1(e.target.value)}
                    className={inputCls}
                  />
                </Field>
                <Field label="Landmark">
                  <input
                    type="text"
                    placeholder="Nearby landmark (optional)"
                    value={homeLandmark}
                    onChange={e => setHomeLandmark(e.target.value)}
                    className={inputCls}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Pincode" required>
                    <input
                      type="text"
                      maxLength={6}
                      placeholder="400001"
                      value={homePincode}
                      onChange={e => setHomePincode(e.target.value)}
                      className={inputCls}
                    />
                  </Field>
                  <Field label="City">
                    <input
                      type="text"
                      placeholder="Mumbai"
                      value={homeCity}
                      onChange={e => setHomeCity(e.target.value)}
                      className={inputCls}
                    />
                  </Field>
                </div>
              </>
            )}

            <Field label="Contact Phone" required={mode === 'home'}>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-white/40 shrink-0" />
                <input
                  type="tel"
                  maxLength={10}
                  placeholder="10-digit mobile"
                  value={contactPhone}
                  onChange={e => setContactPhone(e.target.value)}
                  className={inputCls}
                />
              </div>
            </Field>

            <div className="flex gap-2">
              <Button
                onClick={() => setStep(1)}
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10 h-11 px-4"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                onClick={handleAddToCart}
                disabled={adding || !step2Valid()}
                className="flex-1 bg-[#FFD100] text-[#003A70] hover:bg-[#e6bc00] font-bold h-11 text-sm disabled:opacity-50"
              >
                {adding
                  ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Adding…</>
                  : <><ShoppingCart className="w-4 h-4 mr-2" />Add to Cart</>}
              </Button>
            </div>
          </div>
        )}
      </div>

      <p className="text-xs text-white/40 text-center">
        *Final price confirmed after inspection. Add-ons marked "starting" depend on model.
      </p>
    </div>
  );
}