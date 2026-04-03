import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { X, MapPin, Loader2, AlertCircle, Navigation, Droplets, ShoppingCart, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { getOrCreateCart } from '@/components/cart/useCart';
import { useBookingSchedule } from '@/lib/useBookingSchedule';

// Fallback oil options in case OilConfig is not yet populated
const FALLBACK_CAR_OILS = [
  { id: 'oem',      label: 'OEM-Spec Fully Synthetic',     note: 'Included in service plan', upgradePrice: 0, isDefault: true },
  { id: 'idemitsu', label: 'Upgrade to Idemitsu Synthetic', note: 'Enhanced engine protection', upgradePrice: 300, isDefault: false },
  { id: 'castrol',  label: 'Upgrade to Castrol Premium',    note: 'Premium performance formula', upgradePrice: 500, isDefault: false },
];
const FALLBACK_BIKE_OILS = [
  { id: 'oem',     label: 'OEM-Spec Fully Synthetic',          note: 'Included in service plan',            upgradePrice: 0,   isDefault: true },
  { id: 'premium', label: 'Upgrade to Premium Performance Oil', note: 'Enhanced protection for your bike', upgradePrice: 200, isDefault: false },
];

const ADDON_GROUPS = [
  { group: 'Engine Care',    keys: ['engine-flush', 'engineflush', 'engine flush'] },
  { group: 'Brake & Safety', keys: ['brake', 'brakepad', 'brake pad'] },
  { group: 'Comfort',        keys: ['ac', 'air condition', 'wiper'] },
  { group: 'Garage Only',    keys: ['wheel', 'alignment', 'tyre', 'tire'] },
];

// Slots are now computed dynamically from ScheduleSettings via useBookingSchedule hook

const COMBO_NAMES = { basic: 'Basic', smart: 'Smart', proLite: 'Pro Lite', pro: 'Pro' };

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371, dLat = (lat2 - lat1) * Math.PI / 180, dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

function getTier(cc) {
  const n = parseInt(cc);
  if (n <= 1200) return 'A';
  if (n <= 1500) return 'B';
  if (n <= 2000) return 'C';
  return 'D';
}

export default function BookSlotModal({ vehicle, selectedCombo, isHomeService, selectedAddOnItems, totalPrice, isBike, onClose }) {
  const navigate = useNavigate();
  const isGarage = selectedCombo === 'pro' || !isHomeService;
  const serviceMode = isGarage ? 'garage' : 'home';
  const vehicleType = isBike ? 'bike' : 'car';
  const { getAvailableDates, getSlotsForDate, getNextAvailableInfo } = useBookingSchedule();

  // Load service areas for availability check
  const { data: serviceAreas = [] } = useQuery({
    queryKey: ['serviceAreas'],
    queryFn: () => base44.entities.ServiceArea.filter({ status: 'active' }),
  });

  // Check if the entered area/pincode is serviceable
  const [areaAvailError, setAreaAvailError] = useState('');
  const [areaAvailSuccess, setAreaAvailSuccess] = useState('');

  const checkAreaAvailability = (currentPincode) => {
    if (serviceMode !== 'home') return true; // garage mode — no restriction
    if (!currentPincode || currentPincode.length < 6) {
      setAreaAvailError('');
      setAreaAvailSuccess('');
      return true; // let Field validation handle format
    }
    const match = serviceAreas.find(a => a.pincode === currentPincode);
    if (!match) {
      setAreaAvailError('Service not available in your area yet. We\'re expanding soon!');
      setAreaAvailSuccess('');
      return false;
    }
    if (!isBike && !match.carServiceAvailable) {
      setAreaAvailError('Car service is not available in this area yet.');
      setAreaAvailSuccess('');
      return false;
    }
    if (isBike && !match.bikeServiceAvailable) {
      setAreaAvailError('Bike service is not available in this area yet.');
      setAreaAvailSuccess('');
      return false;
    }
    if (!match.homeServiceAvailable) {
      setAreaAvailError('Home service is not available in this area. Please choose garage service.');
      setAreaAvailSuccess('');
      return false;
    }
    setAreaAvailError('');
    setAreaAvailSuccess(`Service available in ${match.areaName}, ${match.city} ✓`);
    return true;
  };



  // Load oil options from OilConfig entity
  const { data: allOilConfigs = [] } = useQuery({
    queryKey: ['oilConfigs', vehicleType],
    queryFn: () => base44.entities.OilConfig.list('sortOrder'),
  });

  const dbOilOptions = allOilConfigs
    .filter(o => o.vehicleType === vehicleType && o.enabled !== false)
    .map(o => ({ id: o.id, label: o.name, note: o.note || '', upgradePrice: o.upgradePrice || 0, isDefault: o.isDefault || false }));

  // Use DB options if available, otherwise fallback
  const activeOilOptions = dbOilOptions.length > 0
    ? dbOilOptions
    : (isBike ? FALLBACK_BIKE_OILS : FALLBACK_CAR_OILS);

  const defaultOil = activeOilOptions.find(o => o.isDefault) || activeOilOptions[0];

  const [step, setStep] = useState(1); // 1=address/garage, 2=datetime, 3=oil, 4=confirm
  const [selectedOil, setSelectedOil] = useState(null); // null = not yet set, will use defaultOil
  const [locLoading, setLocLoading] = useState(false);
  const [locError, setLocError] = useState('');
  const [locSuccess, setLocSuccess] = useState('');
  const [userCoords, setUserCoords] = useState(null);

  // Home address fields
  const [flatNo, setFlatNo]     = useState('');
  const [street, setStreet]     = useState('');
  const [city, setCity]         = useState('');
  const [pincode, setPincode]   = useState('');
  const [landmark, setLandmark] = useState('');
  const [name, setName]         = useState('');
  const [mobile, setMobile]     = useState('');
  const [whatsapp, setWhatsapp] = useState(true);
  const [errors, setErrors]     = useState({});

  // Auto-fill from logged-in user profile
  useEffect(() => {
    base44.auth.me().then(user => {
      if (!user) return;
      if (user.full_name) setName(user.full_name);
      if (user.phone)     setMobile(user.phone.replace(/\D/g,'').slice(0,10));
    }).catch(() => {});
  }, []);

  // Garage
  const [garageSearchPincode, setGarageSearchPincode] = useState('');
  const [garages, setGarages]       = useState([]);
  const [garagesLoading, setGaragesLoading] = useState(false);
  const [selectedGarage, setSelectedGarage] = useState(null);
  const [noGarages, setNoGarages]   = useState(false);

  // DateTime
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');

  // Real-time pincode validation
  useEffect(() => {
    if (serviceMode === 'home' && serviceAreas.length > 0) {
      checkAreaAvailability(pincode);
    }
  }, [pincode, serviceAreas]);

  // Cart submit
  const [submitting, setSubmitting] = useState(false);

  const reverseGeocode = async (lat, lng) => {
    // Use Google Geocoding API (no key needed for basic reverse geocoding via Nominatim as fallback)
    // Primary: Google Maps Geocoding API
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=AIzaSyD-9tSrke72PouQMnMX-a7eZSW0jkFMBWY`
      );
      const data = await res.json();
      if (data.status === 'OK' && data.results.length > 0) {
        const components = data.results[0].address_components;
        const get = (type) => components.find(c => c.types.includes(type))?.long_name || '';
        const streetNum  = get('street_number');
        const route      = get('route');
        const sublocal   = get('sublocality_level_1') || get('sublocality') || get('neighborhood');
        const cityVal    = get('locality') || get('administrative_area_level_2');
        const pincodeVal = get('postal_code');
        return {
          street: [route, sublocal].filter(Boolean).join(', '),
          city: cityVal,
          pincode: pincodeVal,
        };
      }
    } catch (_) { /* fall through to Nominatim */ }

    // Fallback: OpenStreetMap Nominatim (free, no key)
    const nomRes = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
      { headers: { 'Accept-Language': 'en' } }
    );
    const nom = await nomRes.json();
    if (nom?.address) {
      const a = nom.address;
      return {
        street: [a.road, a.suburb || a.neighbourhood || a.residential].filter(Boolean).join(', '),
        city: a.city || a.town || a.village || a.county || '',
        pincode: a.postcode || '',
      };
    }
    return null;
  };

  const requestGeolocation = (onSuccess) => {
    setLocLoading(true);
    setLocError('');
    setLocSuccess('');
    if (!navigator.geolocation) {
      setLocError('Geolocation is not supported by your browser.');
      setLocLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setUserCoords({ lat, lng });
        await onSuccess(lat, lng);
        setLocLoading(false);
      },
      (err) => {
        if (err.code === 1) {
          setLocError('Location permission denied. Please enter address manually.');
        } else {
          setLocError('Could not get location. Please enter address manually.');
        }
        setLocLoading(false);
      },
      { timeout: 10000, maximumAge: 60000 }
    );
  };

  // Reverse geocode for home address
  const handleUseLocationHome = () => {
    requestGeolocation(async (lat, lng) => {
      const addr = await reverseGeocode(lat, lng);
      if (addr) {
        if (addr.street)  setStreet(addr.street);
        if (addr.city)    setCity(addr.city);
        if (addr.pincode) {
          setPincode(addr.pincode);
          // checkAreaAvailability will be triggered by the pincode useEffect
        }
        setLocSuccess('Location detected. Please verify and add your flat/house number.');
      } else {
        setLocError('Could not detect full address. Please fill in manually.');
      }
    });
  };

  // Fetch garages for garage mode
  const fetchGarages = async (lat, lng) => {
    setGaragesLoading(true);
    setNoGarages(false);
    const all = await base44.entities.Garage.filter({ active: true });
    const withDist = all
      .filter(g => g.latitude && g.longitude)
      .map(g => ({ ...g, distKm: haversineKm(lat, lng, g.latitude, g.longitude) }))
      .filter(g => g.distKm <= 20)
      .sort((a,b) => a.distKm - b.distKm);
    setGarages(withDist);
    setNoGarages(withDist.length === 0);
    setGaragesLoading(false);
  };

  const handleUseLocationGarage = () => {
    requestGeolocation(async (lat, lng) => {
      await fetchGarages(lat, lng);
    });
  };

  const handlePincodeSearch = async () => {
    if (garageSearchPincode.length < 6) return;
    setGaragesLoading(true);
    // Use LLM to get pincode centroid
    const r = await base44.integrations.Core.InvokeLLM({
      prompt: `What are the approximate latitude and longitude coordinates of the center of pincode ${garageSearchPincode} in India?`,
      add_context_from_internet: true,
      response_json_schema: { type:'object', properties: { lat: {type:'number'}, lng: {type:'number'} } }
    });
    setGaragesLoading(false);
    if (r?.lat && r?.lng) {
      setUserCoords({ lat: r.lat, lng: r.lng });
      await fetchGarages(r.lat, r.lng);
    }
  };

  const validateStep1 = () => {
    const e = {};
    if (serviceMode === 'home') {
      if (!flatNo.trim()) e.flatNo = 'Required';
      if (!street.trim()) e.street = 'Required';
      if (!city.trim())   e.city   = 'Required';
      if (!/^\d{6}$/.test(pincode)) e.pincode = 'Must be 6 digits';
      if (!name.trim())   e.name   = 'Required';
      if (!/^\d{10}$/.test(mobile)) e.mobile = 'Must be 10 digits';
    } else {
      if (!selectedGarage) e.garage = 'Please select a garage';
      if (!name.trim())    e.name   = 'Required';
      if (!/^\d{10}$/.test(mobile)) e.mobile = 'Must be 10 digits';
    }
    setErrors(e);
    if (Object.keys(e).length > 0) return false;
    // Service area availability check (home only)
    return checkAreaAvailability(pincode);
  };

  const selectedOilId = selectedOil ?? defaultOil?.id;
  const oilOption = activeOilOptions.find(o => o.id === selectedOilId) || activeOilOptions[0];
  const oilUpgradePrice = oilOption?.upgradePrice || 0;
  const finalTotalPrice = totalPrice + oilUpgradePrice;

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      // Get or create customer
      let cid = localStorage.getItem('bica_customer_id');
      if (!cid) {
        const customer = await base44.entities.Customer.create({ fullName: name, phone: mobile, email: '' });
        cid = customer.id;
        localStorage.setItem('bica_customer_id', cid);
        window.dispatchEvent(new Event('bica_customer_changed'));
      }
      const cart = await getOrCreateCart(cid);

      const allAddOns = [
        ...selectedAddOnItems.map(a => ({ id: a.id, label: a.label, price: a.price })),
        ...(oilUpgradePrice > 0 ? [{ id: selectedOil, label: oilOption.label, price: oilUpgradePrice }] : []),
      ];

      const title = `${COMBO_NAMES[selectedCombo]} — ${vehicle.make} ${vehicle.model}`;

      // Build cart item data mirroring CartItem schema
      const cartItemData = {
        cartId: cart.id,
        itemType: 'service_combo',
        title,
        unitPrice: finalTotalPrice,
        qty: 1,
        lineTotal: finalTotalPrice,
        serviceMode,
        homeFee: serviceMode === 'home' ? (isBike ? 99 : 299) : 0,
        serviceDate: selectedDate,
        serviceSlot: selectedTime,
        garagePincode: garageSearchPincode || '',
        garageLat: serviceMode === 'garage' ? (userCoords?.lat || null) : null,
        garageLng: serviceMode === 'garage' ? (userCoords?.lng || null) : null,
        homeAddressLine1: serviceMode === 'home' ? `${flatNo}, ${street}` : '',
        homeLandmark: landmark || '',
        homePincode: serviceMode === 'home' ? pincode : '',
        homeCity: serviceMode === 'home' ? city : '',
        contactPhone: mobile,
        selectedAddons: allAddOns.map(a => ({
          addonId: a.id || '',
          title: a.label || '',
          unitPrice: a.price || 0,
          qty: 1,
          lineTotal: a.price || 0,
        })),
      };

      // Remove duplicates
      const existing = await base44.entities.CartItem.filter({ cartId: cart.id, itemType: 'service_combo', serviceDate: selectedDate });
      if (existing.length > 0) {
        await base44.entities.CartItem.update(existing[0].id, cartItemData);
      } else {
        await base44.entities.CartItem.create(cartItemData);
      }
      // Build Google Maps URL
      let googleMapsUrl = '';
      if (serviceMode === 'home') {
        if (userCoords?.lat && userCoords?.lng) {
          // Precise coordinate link — preferred for navigation accuracy
          googleMapsUrl = `https://www.google.com/maps?q=${userCoords.lat},${userCoords.lng}`;
        } else {
          const addr = encodeURIComponent([flatNo, street, city, pincode, 'India'].filter(Boolean).join(', '));
          googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${addr}`;
        }
      } else if (serviceMode === 'garage' && selectedGarage) {
        if (selectedGarage.latitude && selectedGarage.longitude) {
          googleMapsUrl = `https://www.google.com/maps?q=${selectedGarage.latitude},${selectedGarage.longitude}`;
        } else {
          const addr = encodeURIComponent(`${selectedGarage.name} ${selectedGarage.address} India`);
          googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${addr}`;
        }
      }

      const bookingPayload = {
        vehicleMake: vehicle?.make || '',
        vehicleModel: vehicle?.model || '',
        fuel: vehicle?.fuel || '',
        engineCC: vehicle?.engineCC || vehicle?.engine_cc || 0,
        vehicleType: isBike ? 'bike' : 'car',

        comboId: selectedCombo || '',
        comboName: COMBO_NAMES[selectedCombo] || '',
        serviceMode,

        // Home address fields (only populated for home service)
        homeAddressLine1: serviceMode === 'home' ? `${flatNo || ''} ${street || ''}`.trim() : '',
        homeLandmark: serviceMode === 'home' ? (landmark || '') : '',
        homeCity: serviceMode === 'home' ? city : '',
        homePincode: serviceMode === 'home' ? pincode : '',

        // User coordinates (home service)
        userLat: serviceMode === 'home' ? (userCoords?.lat || null) : null,
        userLng: serviceMode === 'home' ? (userCoords?.lng || null) : null,

        // Garage fields (only populated for garage service)
        selectedGarageId: serviceMode === 'garage' ? (selectedGarage?.id || '') : '',
        selectedGarageName: serviceMode === 'garage' ? (selectedGarage?.name || '') : '',
        garageAddress: serviceMode === 'garage' ? (selectedGarage?.address || '') : '',
        garageArea: serviceMode === 'garage' ? (selectedGarage?.area || '') : '',
        garageLat: serviceMode === 'garage' ? (selectedGarage?.latitude || null) : null,
        garageLng: serviceMode === 'garage' ? (selectedGarage?.longitude || null) : null,

        // Google Maps navigation URL
        googleMapsUrl,

        selectedDate: selectedDate || '',
        selectedTime: selectedTime || '',
        totalPrice: finalTotalPrice || 0,

        name: name || '',
        mobileNumber: mobile || '',

        source: 'website',
        status: 'pending',
        bookingRef: `WEB-${mobile}-${Date.now()}`,
      };

      console.log('[BookSlotModal] Booking payload:', JSON.stringify(bookingPayload, null, 2));
      await base44.entities.Booking.create(bookingPayload);




      navigate(createPageUrl('UnifiedCart'));
      onClose();
    } catch (err) {
      alert(err.message || 'Failed to add to cart');
    } finally {
      setSubmitting(false);
    }
  };

  // Dynamic dates from schedule settings
  const dates = getAvailableDates(21);

  return (
    <ModalShell onClose={onClose} title="Book Service Slot" step={step} totalSteps={4}>
      {/* STEP 1 */}
      {step === 1 && (
        <div className="space-y-5">
          {serviceMode === 'home' ? (
            <>
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="font-semibold text-[#1A1A1A]">Service Address</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleUseLocationHome}
                    disabled={locLoading}
                    className="text-[#003A70] border-[#003A70] text-xs h-8"
                  >
                    {locLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : <Navigation className="w-3.5 h-3.5 mr-1" />}
                    Use Current Location
                  </Button>
                </div>
                {locLoading && (
                  <div className="flex items-center gap-2 text-xs text-[#003A70] mb-3 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                    <span>Getting your location…</span>
                  </div>
                )}
                {locSuccess && !locLoading && (
                  <div className="flex items-center gap-2 text-xs text-green-700 mb-3 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>{locSuccess}</span>
                  </div>
                )}
                {locError && !locLoading && <p className="text-xs text-red-600 mb-3 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" />{locError}</p>}
                {areaAvailError && (
                  <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5 mb-2">
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-red-700 font-medium">{areaAvailError}</p>
                  </div>
                )}
                {areaAvailSuccess && !areaAvailError && (
                  <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-lg px-3 py-2.5 mb-2">
                    <MapPin className="w-4 h-4 text-green-600 shrink-0" />
                    <p className="text-sm text-green-700 font-medium">{areaAvailSuccess}</p>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3">
                  <Field label="Flat / House No *" value={flatNo} onChange={setFlatNo} error={errors.flatNo} placeholder="e.g. Flat 4B, Plot 12" />
                  <Field label="Street / Area *"   value={street} onChange={setStreet} error={errors.street} placeholder="e.g. MG Road, Kondapur" />
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="City *"    value={city}    onChange={setCity}    error={errors.city}    placeholder="Hyderabad" />
                    <Field label="Pincode *" value={pincode} onChange={v => setPincode(v.replace(/\D/g,'').slice(0,6))} error={errors.pincode} placeholder="500081" maxLength={6} />
                  </div>
                  <Field label="Landmark (optional)" value={landmark} onChange={setLandmark} placeholder="Near metro station" />
                </div>
              </div>

              <div>
                <p className="font-semibold text-[#1A1A1A] mb-3">Your Details</p>
                <div className="grid grid-cols-1 gap-3">
                  <Field label="Full Name *"      value={name}   onChange={setName}   error={errors.name}   placeholder="Enter your full name" />
                  <div>
                    <Field label="Mobile Number *"  value={mobile} onChange={v => setMobile(v.replace(/\D/g,'').slice(0,10))} error={errors.mobile} placeholder="Enter mobile number" />
                    {!errors.mobile && <p className="text-xs text-[#6B6B6B] mt-1">We'll send booking updates on this number</p>}
                  </div>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <div
                      onClick={() => setWhatsapp(w => !w)}
                      className={`w-10 h-6 rounded-full transition-colors flex items-center px-1 ${whatsapp ? 'bg-green-500' : 'bg-gray-300'}`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${whatsapp ? 'translate-x-4' : 'translate-x-0'}`} />
                    </div>
                    <span className="text-sm text-[#1A1A1A]">Receive WhatsApp updates</span>
                  </label>
                </div>
              </div>
            </>
          ) : (
            <>
              <p className="font-semibold text-[#1A1A1A]">Find Nearest Garage</p>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={handleUseLocationGarage}
                  disabled={locLoading}
                  className="flex-1 text-[#003A70] border-[#003A70] h-10"
                >
                  {locLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Navigation className="w-4 h-4 mr-2" />}
                  Use My Location
                </Button>
                <div className="flex gap-2 flex-1">
                  <input
                    placeholder="Enter Pincode"
                    value={garageSearchPincode}
                    onChange={e => setGarageSearchPincode(e.target.value.replace(/\D/g,'').slice(0,6))}
                    maxLength={6}
                    className="h-10 w-full rounded-md border border-input px-3 text-sm text-gray-900 bg-white placeholder:text-gray-400 caret-gray-900 focus:outline-none focus:ring-1 focus:ring-[#003A70]"
                  />
                  <Button onClick={handlePincodeSearch} disabled={garageSearchPincode.length < 6 || garagesLoading} className="h-10 bg-[#003A70] hover:bg-[#002855] shrink-0">Go</Button>
                </div>
              </div>

              {locError && <p className="text-xs text-red-600 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" />{locError}</p>}
              {errors.garage && <p className="text-xs text-red-600">{errors.garage}</p>}

              {garagesLoading && (
                <div className="text-center py-6">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#003A70]" />
                  <p className="text-sm text-[#6B6B6B] mt-2">Finding nearby garages…</p>
                </div>
              )}

              {noGarages && !garagesLoading && (
                <div className="text-center py-6 text-[#6B6B6B]">
                  <MapPin className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">No nearby garages found. Try another location.</p>
                </div>
              )}

              {garages.length > 0 && !garagesLoading && (
                <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                  {garages.map(g => (
                    <div
                      key={g.id}
                      onClick={() => setSelectedGarage(g)}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedGarage?.id === g.id ? 'border-[#003A70] bg-[#003A70]/5' : 'border-gray-200 hover:border-gray-300'}`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <p className="font-semibold text-[#1A1A1A] text-sm">{g.name}</p>
                          <p className="text-xs text-[#6B6B6B] mt-0.5">{g.area} · {g.address}</p>
                          {g.openingHours && <p className="text-xs text-[#6B6B6B] mt-0.5">⏰ {g.openingHours}</p>}
                        </div>
                        <div className="text-right shrink-0 ml-3">
                          <span className="text-xs font-bold text-[#003A70] bg-[#003A70]/10 px-2 py-1 rounded-full">{g.distKm.toFixed(1)} km</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Customer details */}
              <div className="border-t pt-4 space-y-3">
                <p className="font-semibold text-[#1A1A1A] text-sm">Your Details</p>
                <Field label="Full Name *"     value={name}   onChange={setName}   error={errors.name}   placeholder="Enter your full name" />
                <div>
                  <Field label="Mobile Number *" value={mobile} onChange={v => setMobile(v.replace(/\D/g,'').slice(0,10))} error={errors.mobile} placeholder="Enter mobile number" />
                  {!errors.mobile && <p className="text-xs text-[#6B6B6B] mt-1">We'll send booking updates on this number</p>}
                </div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <div onClick={() => setWhatsapp(w => !w)} className={`w-10 h-6 rounded-full transition-colors flex items-center px-1 ${whatsapp ? 'bg-green-500' : 'bg-gray-300'}`}>
                    <div className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${whatsapp ? 'translate-x-4' : 'translate-x-0'}`} />
                  </div>
                  <span className="text-sm text-[#1A1A1A]">Receive WhatsApp updates</span>
                </label>
              </div>
            </>
          )}

          <Button
            onClick={() => { if (validateStep1()) setStep(2); }}
            className="w-full h-12 bg-[#003A70] hover:bg-[#002855] font-bold"
          >
            Continue →
          </Button>
        </div>
      )}

      {/* STEP 2 — Date & Time */}
      {step === 2 && (
        <div className="space-y-5">
          <div>
            <p className="font-semibold text-[#1A1A1A] mb-3">Select Date</p>
            <CalendarPicker selected={selectedDate} onSelect={(d) => { setSelectedDate(d); setSelectedTime(''); }} dates={dates} />
          </div>
          <div>
            <p className="font-semibold text-[#1A1A1A] mb-2">Select Time</p>
            {!selectedDate ? (
              <p className="text-xs text-[#6B6B6B] italic">Select a date to see available time slots.</p>
            ) : (() => {
              const { slots, reason } = getSlotsForDate(selectedDate);
              const nextInfo = getNextAvailableInfo();
              if (slots.length === 0) {
                return (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                    <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div className="text-sm">
                      {reason === 'no_same_day' && <p className="font-semibold text-amber-800">Same-day bookings are not available.</p>}
                      {reason === 'no_slots_today' && <p className="font-semibold text-amber-800">No more slots available today.</p>}
                      {reason === 'closed_day' && <p className="font-semibold text-amber-800">We are closed on this day.</p>}
                      {reason === 'holiday' && <p className="font-semibold text-amber-800">This is a holiday / closed date.</p>}
                      {nextInfo && (
                        <p className="text-amber-700 mt-1">
                          Earliest available: <span className="font-semibold">{nextInfo.date} at {nextInfo.firstSlot}</span>
                        </p>
                      )}
                    </div>
                  </div>
                );
              }
              return (
                <div className="grid grid-cols-3 gap-2">
                  {slots.map(t => (
                    <button
                      key={t}
                      onClick={() => setSelectedTime(t)}
                      className={`py-2.5 rounded-lg border text-xs font-medium transition-all ${selectedTime === t ? 'bg-[#003A70] text-white border-[#003A70]' : 'border-gray-200 text-[#1A1A1A] hover:border-[#003A70]'}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              );
            })()}
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setStep(1)} className="flex-1 h-12">← Back</Button>
            <Button
              onClick={() => { if (selectedDate && selectedTime) setStep(3); }}
              disabled={!selectedDate || !selectedTime}
              className="flex-1 h-12 bg-[#003A70] hover:bg-[#002855] font-bold"
            >
              Oil Selection →
            </Button>
          </div>
        </div>
      )}

      {/* STEP 3 — Oil Selection */}
      {step === 3 && (
        <div className="space-y-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Droplets className="w-4 h-4 text-[#003A70]" />
              <p className="font-semibold text-[#1A1A1A]">Oil Selection</p>
            </div>
            <p className="text-xs text-[#6B6B6B] mb-4">Upgrade for enhanced engine protection and performance.</p>
            <div className="space-y-3">
              {activeOilOptions.map(oil => (
                <button
                  key={oil.id}
                  onClick={() => setSelectedOil(oil.id)}
                  className={`w-full flex items-start gap-3 p-4 rounded-xl border-2 transition-all text-left ${
                    selectedOilId === oil.id
                      ? 'border-[#003A70] bg-[#003A70]/5'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    selectedOilId === oil.id ? 'border-[#003A70]' : 'border-gray-400'
                  }`}>
                    {selectedOilId === oil.id && <div className="w-2 h-2 rounded-full bg-[#003A70]" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-sm text-[#1A1A1A]">{oil.label}</span>
                      {oil.upgradePrice > 0 ? (
                        <span className="text-sm font-bold text-[#003A70]">+₹{oil.upgradePrice}</span>
                      ) : (
                        <span className="text-xs text-green-600 font-semibold bg-green-50 px-2 py-0.5 rounded-full">Included</span>
                      )}
                    </div>
                    <p className="text-xs text-[#6B6B6B] mt-0.5">{oil.note}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {oilUpgradePrice > 0 && (
            <div className="bg-[#003A70]/5 rounded-xl px-4 py-3 flex justify-between text-sm">
              <span className="text-[#6B6B6B]">Updated Total</span>
              <span className="font-bold text-[#003A70]">₹{finalTotalPrice.toLocaleString('en-IN')}</span>
            </div>
          )}

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setStep(2)} className="flex-1 h-12">← Back</Button>
            <Button
              onClick={() => setStep(4)}
              className="flex-1 h-12 bg-[#003A70] hover:bg-[#002855] font-bold"
            >
              Review →
            </Button>
          </div>
        </div>
      )}

      {/* STEP 4 — Confirm */}
      {step === 4 && (
        <div className="space-y-4">
          <p className="font-semibold text-[#1A1A1A]">Booking Summary</p>
          <div className="bg-[#F4F4F4] rounded-xl p-4 space-y-2 text-sm">
            <Row label="Vehicle"  value={`${vehicle.make} ${vehicle.model} (${vehicle.fuel || vehicle.fuel_type}, ${vehicle.engineCC || vehicle.engine_cc}cc)`} />
            <Row label="Combo"    value={COMBO_NAMES[selectedCombo]} />
            <Row label="Mode"     value={serviceMode === 'home' ? 'Home Service' : `Garage: ${selectedGarage?.name}`} />
            <Row label="Date"     value={`${selectedDate} at ${selectedTime}`} />
            {serviceMode === 'home' && <Row label="Address" value={`${flatNo}, ${street}, ${city} - ${pincode}`} />}
            <Row label="Name"     value={name} />
            <Row label="Mobile"   value={mobile} />
            <Row label="Oil"      value={oilOption.label + (oilUpgradePrice > 0 ? ` (+₹${oilUpgradePrice})` : ' (Included)')} />
            {selectedAddOnItems.length > 0 && <Row label="Add-ons" value={selectedAddOnItems.map(a => a.label).join(', ')} />}
            <div className="border-t pt-2 flex justify-between font-bold">
              <span>Total</span>
              <span className="text-[#003A70]">₹{finalTotalPrice?.toLocaleString('en-IN')}</span>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setStep(3)} className="flex-1 h-12">← Back</Button>
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 h-12 bg-[#FFD100] hover:bg-[#e6bc00] text-[#003A70] font-bold"
            >
              {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><ShoppingCart className="w-4 h-4 mr-1.5" />Confirm &amp; Add to Cart</>}
            </Button>
          </div>
        </div>
      )}
    </ModalShell>
  );
}

function ModalShell({ children, onClose, title, step, totalSteps }) {
  React.useEffect(() => {
    // Lock scroll using scroll position trick (avoids layout shift)
    const scrollY = window.scrollY;
    const appScroll = document.getElementById('app-scroll');
    const prevAppScrollY = appScroll ? appScroll.scrollTop : 0;

    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';

    return () => {
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      window.scrollTo(0, scrollY);
      if (appScroll) appScroll.scrollTop = prevAppScrollY;
    };
  }, []);

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-end md:items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white w-full max-w-lg md:rounded-2xl rounded-t-2xl max-h-[92vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between p-5 border-b shrink-0">
          <div>
            <h2 className="font-bold text-[#1A1A1A] text-base">{title}</h2>
            {step && <p className="text-xs text-[#6B6B6B] mt-0.5">Step {step} of {totalSteps}</p>}
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5 text-[#6B6B6B]" />
          </button>
        </div>
        <div className="overflow-y-auto p-5 flex-1">{children}</div>
      </div>
    </div>,
    document.body
  );
}

function Field({ label, value, onChange, error, placeholder, maxLength }) {
  return (
    <div>
      <Label className="text-xs mb-1 text-[#6B6B6B]">{label}</Label>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        className={`h-10 w-full rounded-md border px-3 text-sm text-gray-900 bg-white placeholder:text-gray-400 caret-gray-900 focus:outline-none focus:ring-1 focus:ring-[#003A70] ${error ? 'border-red-500' : 'border-input'}`}
      />
      {error && <p className="text-xs text-red-600 mt-0.5">{error}</p>}
    </div>
  );
}

function CalendarPicker({ selected, onSelect, dates }) {
  const weeks = [];
  if (dates.length === 0) return null;

  // Build a calendar grid for the range
  const firstDate = new Date(dates[0]);
  const lastDate  = new Date(dates[dates.length - 1]);
  const dateSet   = new Set(dates);

  // Find Monday of the week containing firstDate
  const startDay = new Date(firstDate);
  const dow = startDay.getDay(); // 0=Sun
  startDay.setDate(startDay.getDate() - ((dow + 6) % 7)); // shift to Monday

  const DAY_LABELS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  let cur = new Date(startDay);
  while (cur <= lastDate) {
    const week = [];
    for (let i = 0; i < 7; i++) {
      week.push(new Date(cur));
      cur.setDate(cur.getDate() + 1);
    }
    weeks.push(week);
  }

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      {/* Month header */}
      <div className="bg-[#F4F4F4] px-3 py-2 text-xs font-bold text-[#003A70]">
        {firstDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
        {firstDate.getMonth() !== lastDate.getMonth() && ` – ${lastDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}`}
      </div>
      {/* Day labels */}
      <div className="grid grid-cols-7 border-b">
        {DAY_LABELS.map(d => (
          <div key={d} className="text-center text-xs text-[#6B6B6B] font-semibold py-2">{d}</div>
        ))}
      </div>
      {/* Weeks */}
      {weeks.map((week, wi) => (
        <div key={wi} className="grid grid-cols-7">
          {week.map((d, di) => {
            const iso = d.toISOString().split('T')[0];
            const inRange = dateSet.has(iso);
            const isSelected = selected === iso;
            return (
              <button
                key={di}
                disabled={!inRange}
                onClick={() => inRange && onSelect(iso)}
                className={`py-2 text-xs font-medium transition-all border-t border-gray-100
                  ${isSelected ? 'bg-[#003A70] text-white' : ''}
                  ${inRange && !isSelected ? 'text-[#1A1A1A] hover:bg-[#003A70]/10' : ''}
                  ${!inRange ? 'text-gray-300 cursor-default' : 'cursor-pointer'}
                `}
              >
                {d.getDate()}
              </button>
            );
          })}
        </div>
      ))}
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