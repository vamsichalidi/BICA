import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useLocation } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useVehicle } from '@/components/vehicle/VehicleContext';
import { ArrowLeft, Shield, CheckCircle2 } from 'lucide-react';
import VehicleLoader from '@/components/loading/VehicleLoader';
import RCLookupSection from '@/components/service/RCLookupSection';
import ComboPricingCards from '@/components/service/ComboPricingCards';
import VehiclePriceModal from '@/components/service/VehiclePriceModal';
import AddOnsSection from '@/components/service/AddOnsSection';
import ServicePriceSummary from '@/components/service/ServicePriceSummary';
import BikeServiceCombosContent from '@/components/service/BikeServiceCombosContent';

export const getTier = (cc) => {
  const n = parseInt(cc);
  if (!n || n <= 0) return null;
  if (n <= 1200) return 'A';
  if (n <= 1500) return 'B';
  if (n <= 2000) return 'C';
  return 'D';
};

export const TIER_PRICING = {
  basic:   { A: 2199, B: 2399, C: 2699, D: 3099 },
  smart:   { A: 3199, B: 3599, C: 3799, D: 4199 },
  proLite: { A: 3899, B: 4299, C: 4599, D: 4999 },
  pro:     { A: 5499, B: 5999, C: 6299, D: 6999 },
};

export const ADDONS = [
  { id: 'brake-pads',   label: 'Front Brake Pad Replacement', price: 2499, startingFrom: true,  note: 'Price depends on model. Replacement only after inspection & customer approval.', garageOnly: false },
  { id: 'engine-flush', label: 'Engine Flush',                price: 699,  startingFrom: false, note: null, garageOnly: false },
  { id: 'ac-disinfect', label: 'AC Deep Disinfect Upgrade',   price: 599,  startingFrom: false, note: null, garageOnly: false },
  { id: 'wipers',       label: 'Wiper Blades',                price: 499,  startingFrom: true,  note: null, garageOnly: false },
  { id: 'alignment',    label: 'Wheel Alignment',             price: 699,  startingFrom: true,  note: null, garageOnly: true },
];

export function useServiceData() {
  const { data: pricingRules = [], isLoading: loadingPricing } = useQuery({
    queryKey: ['pricingRules'],
    queryFn: () => base44.entities.PricingRule.list(),
  });
  const { data: addOnConfigs = [] } = useQuery({
    queryKey: ['addOnConfigs'],
    queryFn: () => base44.entities.AddOnConfig.list(),
  });
  const { data: settings = [] } = useQuery({
    queryKey: ['serviceSettings'],
    queryFn: () => base44.entities.ServiceSettings.list(),
  });

  const tierPricing = { ...TIER_PRICING };
  if (pricingRules.length > 0) {
    pricingRules.forEach(r => {
      if (!tierPricing[r.comboId]) tierPricing[r.comboId] = {};
      tierPricing[r.comboId][r.tierName] = r.price;
    });
  }

  const addons = addOnConfigs.length > 0
    ? addOnConfigs.filter(a => a.status === 'active').map(a => ({
        id: a.id,
        label: a.name,
        price: a.price,
        startingFrom: a.priceType === 'startingFrom',
        note: a.description || null,
        garageOnly: a.garageOnly || false,
      }))
    : ADDONS;

  const homeServiceFee = settings[0]?.homeServiceFee ?? 299;

  return { tierPricing, addons, homeServiceFee, isLoading: loadingPricing };
}

export default function CarServiceCombos() {
  const navigate = useNavigate();
  const location = useLocation();
  const { selectedVehicle } = useVehicle();
  const { tierPricing, addons, homeServiceFee, isLoading } = useServiceData();

  const [vehicle, setVehicle]               = useState(null);
  const [detectedType, setDetectedType]     = useState('car');
  const [selectedCombo, setSelectedCombo]   = useState(null);
  const [isHomeService, setIsHomeService]   = useState(true);
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [modalOpen, setModalOpen]           = useState(false);
  const [pendingComboName, setPendingComboName] = useState(null);

  // Refs declared before any callbacks that use them
  const rcRef = useRef(null);

  const nudgeVehicle = (regOrVehicle) => {
    if (!regOrVehicle) {
      rcRef.current?.nudge();
      return;
    }
    // If it's a vehicle object (from modal direct lookup), set it directly
    if (typeof regOrVehicle === 'object' && regOrVehicle.make) {
      handleVehicleFound(regOrVehicle);
      return;
    }
    // If it's a reg string, trigger lookup in RCLookupSection
    setVehicle(null);
    setSelectedCombo(null);
    setSelectedAddOns([]);
    rcRef.current?.lookupNow(regOrVehicle);
  };

  // Accept prefilled vehicle from navigation state
  useEffect(() => {
    if (location.state?.prefilledVehicle) {
      const v = location.state.prefilledVehicle;
      setVehicle(v);
      setDetectedType(v.vehicleType || 'car');
      setSelectedCombo(null);
      setSelectedAddOns([]);
    }
  }, []); // eslint-disable-line

  // Pre-populate from saved vehicle context
  useEffect(() => {
    const cc = Number(selectedVehicle?.engine_cc);
    if (selectedVehicle && cc > 0 && !vehicle) {
      setVehicle({ engineCC: cc, make: selectedVehicle.make, model: selectedVehicle.model, reg: selectedVehicle.reg_number, fuel: selectedVehicle.fuel });
    }
  }, [selectedVehicle]); // eslint-disable-line

  const tier = useMemo(
    () => (vehicle && detectedType === 'car' ? getTier(vehicle.engineCC) : null),
    [vehicle, detectedType]
  );

  const GARAGE_ONLY_COMBOS = ['pro'];
  const getComboPrice = useCallback((key) => {
    if (!tier) return null;
    const base = tierPricing[key]?.[tier];
    if (base == null) return null;
    if (GARAGE_ONLY_COMBOS.includes(key)) return base;
    return base + (isHomeService ? homeServiceFee : 0);
  }, [tier, tierPricing, isHomeService, homeServiceFee]);

  const selectedAddOnItems = addons.filter(a => selectedAddOns.includes(a.id));
  const addOnsTotal = selectedAddOnItems.reduce((s, a) => s + a.price, 0);
  const comboPrice  = selectedCombo ? getComboPrice(selectedCombo) : 0;
  const totalPrice  = comboPrice + addOnsTotal;

  const toggleAddOn = (id) =>
    setSelectedAddOns(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const handleVehicleFound = useCallback((v) => {
    setVehicle(v);
    setDetectedType(v.vehicleType || 'car');
    setSelectedCombo(null);
    setSelectedAddOns([]);
    setModalOpen(false);
  }, []);

  const handleNeedVehicle = useCallback((comboName) => {
    setPendingComboName(comboName || null);
    setModalOpen(true);
  }, []);

  const handleSwitchType = (newType, newVehicle) => {
    setVehicle(newVehicle);
    setDetectedType(newType);
    setSelectedCombo(null);
    setSelectedAddOns([]);
  };

  if (isLoading) {
    return <VehicleLoader vehicleType="car" message="Loading service plans..." fullScreen={true} />;
  }

  if (detectedType === 'bike' && vehicle) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <div className="bg-[#003A70] text-white px-4 pt-4 pb-8">
          <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-white/70 hover:text-white text-sm font-medium mb-4 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <div className="text-center">
            <h1 className="text-2xl md:text-4xl font-bold mb-2">🏍️ Bike Service Plans</h1>
            <p className="text-[#FFD100] text-sm md:text-base font-medium">Transparent pricing · Genuine synthetic oils · Certified technicians</p>
          </div>
        </div>
        <div className="max-w-4xl mx-auto px-4 py-8 pb-24">
          <RCLookupSection ref={rcRef} vehicle={vehicle} onVehicleFound={handleVehicleFound} currentType="bike" onSwitchType={handleSwitchType} />
          <BikeServiceCombosContent key={vehicle.engineCC} vehicle={vehicle} onNeedVehicle={nudgeVehicle} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <div className="bg-[#003A70] text-white px-4 pt-4 pb-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-white/70 hover:text-white text-sm font-medium mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <div className="text-center">
          <h1 className="text-2xl md:text-4xl font-bold mb-2">🚗 Car Service Plans</h1>
          <p className="text-[#FFD100] text-sm md:text-base font-medium">
            Transparent pricing · Genuine synthetic oils · Certified technicians
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 pb-24 lg:flex lg:gap-8 lg:items-start">
        <div className="flex-1 space-y-8">
          <RCLookupSection ref={rcRef} vehicle={vehicle} onVehicleFound={handleVehicleFound} currentType="car" onSwitchType={handleSwitchType} />

          {vehicle && (
            <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-2xl px-4 py-3">
              <div className="w-9 h-9 bg-green-100 rounded-xl flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-green-600 mb-0.5">Selected Vehicle</p>
                <p className="text-sm font-bold text-[#1A1A1A] truncate">
                  {[vehicle.make, vehicle.model].filter(Boolean).join(' ')}
                  {vehicle.engineCC ? ` · ${vehicle.engineCC}cc` : ''}
                </p>
                {(vehicle.regNumber || vehicle.reg) && (
                  <span className="inline-block mt-1 bg-[#003A70] text-white text-[10px] font-bold px-2 py-0.5 rounded tracking-widest">
                    {vehicle.regNumber || vehicle.reg}
                  </span>
                )}
              </div>
              <button
                onClick={() => { setVehicle(null); setSelectedCombo(null); setSelectedAddOns([]); }}
                className="text-xs font-semibold text-red-500 hover:text-red-700 shrink-0"
              >
                ✕ Clear
              </button>
            </div>
          )}

          <VehiclePriceModal
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            onVehicleFound={handleVehicleFound}
            pendingCombo={pendingComboName}
          />

          <ComboPricingCards
            key={`${tier}-${isHomeService}`}
            tier={tier}
            isHomeService={isHomeService}
            setIsHomeService={setIsHomeService}
            selectedCombo={selectedCombo}
            setSelectedCombo={setSelectedCombo}
            getComboPrice={getComboPrice}
            homeServiceFee={homeServiceFee}
            onNeedVehicle={handleNeedVehicle}
          />
          {vehicle && tier && (
            <>
              <div className="bg-white border border-[#003A70]/20 rounded-2xl p-6">
                <h3 className="font-bold text-[#003A70] mb-4 flex items-center gap-2 text-sm">
                  <Shield className="w-5 h-5 text-[#FFD100]" />
                  Our Genuine Oil Promise
                </h3>
                <div className="grid md:grid-cols-3 gap-4">
                  {[
                    'OEM-spec fully synthetic oil (API SP / ILSAC GF-6 as applicable)',
                    'Oil quantity + batch number recorded on invoice',
                    'Oil label photo + service checklist shared on WhatsApp',
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-[#1A1A1A]">
                      <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              {selectedCombo && (
                <AddOnsSection
                  addOns={addons}
                  selectedAddOns={selectedAddOns}
                  onToggle={toggleAddOn}
                  isHomeService={isHomeService}
                  selectedCombo={selectedCombo}
                />
              )}
            </>
          )}
        </div>

        {selectedCombo && vehicle && (
          <div className="lg:w-80 mt-8 lg:mt-0 shrink-0">
            <div className="lg:sticky lg:top-20">
              <ServicePriceSummary
                vehicle={vehicle}
                selectedCombo={selectedCombo}
                isHomeService={isHomeService}
                selectedAddOnItems={selectedAddOnItems}
                comboPrice={comboPrice}
                totalPrice={totalPrice}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}