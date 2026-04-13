import React, { useState } from 'react';
import { Shield, CheckCircle2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import ComboPricingCards from '@/components/service/ComboPricingCards';
import AddOnsSection from '@/components/service/AddOnsSection';
import BookSlotModal from '@/components/service/BookSlotModal';
import VehiclePriceModal from '@/components/service/VehiclePriceModal';
import { getTier, useServiceData } from '@/pages/CarServiceCombos';
import { useVehicle } from '@/components/vehicle/VehicleContext';

// Bike tier lookup
function getBikeTier(tiers, engineCC) {
  if (!engineCC || !tiers.length) return null;
  const cc = parseInt(engineCC);
  return tiers.find(t => cc >= t.minCC && (t.maxCC == null || cc <= t.maxCC)) || null;
}

/**
 * Unified service combos UI for BOTH car and bike.
 * Reads vehicle_type from VehicleContext to switch data/pricing.
 */
export default function CarServiceCombosContent({ vehicle: vehicleProp, onVehicleFound }) {
  const [selectedCombo, setSelectedCombo]   = useState(null);
  const [isHomeService, setIsHomeService]   = useState(true);
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [showModal, setShowModal]           = useState(false);
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [pendingCombo, setPendingCombo]     = useState(null);

  const { selectedVehicle, selectVehicle } = useVehicle();

  // Determine vehicle type
  const raw = selectedVehicle || vehicleProp;
  const vehicleType = raw?.vehicle_type || localStorage.getItem('vehicleType') || 'car';
  const isBike = vehicleType === 'bike';

  // ── Car pricing data ──
  const { tierPricing, addons, homeServiceFee } = useServiceData();

  // ── Bike pricing data ──
  const { data: bikeTiers = [] } = useQuery({
    queryKey: ['bikeEngineCCTiers'],
    queryFn: () => base44.entities.BikeEngineCCTier.list('minCC'),
    enabled: isBike,
  });
  const { data: bikePrices = [] } = useQuery({
    queryKey: ['bikeComboTierPrices'],
    queryFn: () => base44.entities.BikeComboTierPrice.list(),
    enabled: isBike,
  });
  const { data: settings = [] } = useQuery({
    queryKey: ['serviceSettings'],
    queryFn: () => base44.entities.ServiceSettings.list(),
    enabled: isBike,
  });
  const bikeHomeServiceFee = settings[0]?.bikeHomeServiceFee ?? 99;

  // ── Normalise vehicle ──
  const rawCC = Number(raw?.engineCC || raw?.engine_cc);
  const normalisedVehicle = raw ? {
    make:      raw.make,
    model:     raw.model,
    fuel:      raw.fuel || raw.fuel_type,
    engineCC:  rawCC > 0 ? rawCC : null,
    regNumber: raw.regNumber || raw.reg_number || raw.reg,
  } : null;

  // ── Tier computation ──
  const carTier = !isBike && normalisedVehicle?.engineCC ? getTier(normalisedVehicle.engineCC) : null;
  const bikeTierObj = isBike ? getBikeTier(bikeTiers, normalisedVehicle?.engineCC) : null;
  const tier = isBike ? (bikeTierObj?.tierName || null) : carTier;

  // ── Price getter ──
  const GARAGE_ONLY_COMBOS = ['pro'];
  const getComboPrice = (key) => {
    if (!normalisedVehicle?.engineCC) return null;
    if (isBike) {
      if (!bikeTierObj) return null;
      const row = bikePrices.find(p => p.comboId === key && p.tierId === bikeTierObj.id);
      if (!row) return null;
      return row.garagePrice + (isHomeService ? bikeHomeServiceFee : 0);
    } else {
      if (!carTier) return null;
      const base = tierPricing[key]?.[carTier];
      if (!base) return null;
      if (GARAGE_ONLY_COMBOS.includes(key)) return base;
      return base + (isHomeService ? homeServiceFee : 0);
    }
  };

  // ── Modal handlers ──
  const handleNeedVehicle = (comboName) => {
    setPendingCombo(comboName);
    setShowPriceModal(true);
  };

  const handleVehicleFound = (v) => {
    selectVehicle({
      make: v.make,
      model: v.model,
      fuel: v.fuel,
      engine_cc: v.engineCC,
      reg_number: v.regNumber || v.reg,
      vehicle_type: vehicleType,
    });
    setShowPriceModal(false);
    setSelectedCombo(null);
    setSelectedAddOns([]);
    if (onVehicleFound) onVehicleFound(v);
  };

  // ── Totals ──
  const selectedAddOnItems = isBike ? [] : addons.filter(a => selectedAddOns.includes(a.id));
  const addOnsTotal = selectedAddOnItems.reduce((s, a) => s + a.price, 0);
  const comboPrice  = selectedCombo ? getComboPrice(selectedCombo) : 0;
  const totalPrice  = comboPrice + addOnsTotal;

  const toggleAddOn = (id) =>
    setSelectedAddOns(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  return (
    <div className="mt-4 space-y-6">

      <ComboPricingCards
        tier={tier}
        vehicleType={vehicleType}
        isHomeService={isHomeService}
        setIsHomeService={setIsHomeService}
        selectedCombo={selectedCombo}
        setSelectedCombo={setSelectedCombo}
        getComboPrice={getComboPrice}
        homeServiceFee={isBike ? bikeHomeServiceFee : homeServiceFee}
        onNeedVehicle={handleNeedVehicle}
      />

      {/* Genuine Oil Promise */}
      <div className="bg-white border border-[#003A70]/20 rounded-2xl p-5">
        <h3 className="font-bold text-[#003A70] mb-3 flex items-center gap-2 text-sm">
          <Shield className="w-5 h-5 text-[#FFD100]" />
          Our Genuine Oil Promise
        </h3>
        <div className="space-y-2">
          {[
            'OEM-spec fully synthetic oil used for all services',
            'Oil quantity + batch number recorded on invoice',
            'Oil label photo + service checklist shared on WhatsApp',
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-[#1A1A1A]">
              <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      {selectedCombo && (
        <>
          {!isBike && (
            <AddOnsSection
              addOns={addons}
              selectedAddOns={selectedAddOns}
              onToggle={toggleAddOn}
              isHomeService={isHomeService}
              selectedCombo={selectedCombo}
            />
          )}

          <div className="bg-[#003A70] text-white rounded-2xl p-6 shadow-2xl">
            <h3 className="font-bold text-lg mb-5 text-[#FFD100]">Price Summary</h3>
            <div className="flex items-start gap-3 mb-4 pb-4 border-b border-white/20">
              <div>
                <p className="text-xs text-white/50 mb-0.5">Vehicle</p>
                <p className="font-semibold text-sm">{normalisedVehicle?.make} {normalisedVehicle?.model}</p>
                <p className="text-xs text-white/60">{normalisedVehicle?.fuel} · {normalisedVehicle?.engineCC} cc</p>
              </div>
            </div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-white/70">{selectedCombo}</span>
              <span className="font-semibold">₹{comboPrice?.toLocaleString('en-IN')}</span>
            </div>
            {selectedAddOnItems.length > 0 && (
              <div className="border-t border-white/20 pt-3 mb-3 space-y-1.5">
                {selectedAddOnItems.map(a => (
                  <div key={a.id} className="flex justify-between text-sm">
                    <span className="text-white/70">{a.label}</span>
                    <span className="font-medium">₹{a.price.toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="border-t border-white/20 pt-4 flex justify-between items-center mb-6">
              <span className="font-bold text-base">Total</span>
              <span className="text-2xl font-bold text-[#FFD100]">₹{totalPrice?.toLocaleString('en-IN')}</span>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="w-full bg-[#FFD100] text-[#003A70] hover:bg-[#e6bc00] font-bold h-12 text-base rounded-lg transition-colors"
            >
              Book Service Slot
            </button>
            <p className="text-xs text-white/40 text-center mt-4">*Final price confirmed after inspection.</p>
            <button
              onClick={() => { setSelectedCombo(null); setSelectedAddOns([]); }}
              className="w-full text-xs text-white/50 hover:text-white/80 mt-2 py-1 transition-colors"
            >
              Cancel Selection
            </button>
          </div>
        </>
      )}

      {showModal && (
        <BookSlotModal
          vehicle={normalisedVehicle}
          selectedCombo={selectedCombo}
          isHomeService={isHomeService}
          selectedAddOnItems={selectedAddOnItems}
          totalPrice={totalPrice}
          isBike={isBike}
          onClose={() => setShowModal(false)}
        />
      )}

      <VehiclePriceModal
        isOpen={showPriceModal}
        onClose={() => setShowPriceModal(false)}
        onVehicleFound={handleVehicleFound}
        pendingCombo={pendingCombo}
      />
    </div>
  );
}