import React, { useState, useRef } from 'react';
import { Shield, CheckCircle2, Car } from 'lucide-react';
import ComboPricingCards from '@/components/service/ComboPricingCards';
import AddOnsSection from '@/components/service/AddOnsSection';
import BookSlotModal from '@/components/service/BookSlotModal';
import VehiclePriceModal from '@/components/service/VehiclePriceModal';
import { getTier, useServiceData } from '@/pages/CarServiceCombos';

/**
 * Embeddable service combos UI — no RC lookup, driven by a passed-in vehicle prop.
 * vehicle: { make, model, fuel/fuel_type, engineCC/engine_cc }
 */
export default function CarServiceCombosContent({ vehicle: vehicleProp, onVehicleFound }) {
  const [selectedCombo, setSelectedCombo]   = useState(null);
  const [isHomeService, setIsHomeService]   = useState(true);
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [showModal, setShowModal]           = useState(false);
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [pendingCombo, setPendingCombo]     = useState(null);
  const [localVehicle, setLocalVehicle]     = useState(null);
  const [bannerKey, setBannerKey]           = useState(0);
  const vehicleBannerRef = useRef(null);

  const vehicle = localVehicle || vehicleProp;

  const { tierPricing, addons, homeServiceFee } = useServiceData();

  const handleNeedVehicle = (comboName) => {
    setPendingCombo(comboName);
    setShowPriceModal(true);
  };

  const handleVehicleFound = (v) => {
    setLocalVehicle(v);
    setShowPriceModal(false);
    setBannerKey(k => k + 1);
    if (onVehicleFound) onVehicleFound(v);
    setTimeout(() => {
      vehicleBannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 300);
  };

  // Normalise field names from Home vehicle vs CarServiceCombos vehicle
  const rawCC = Number(vehicle?.engineCC || vehicle?.engine_cc);
  const normalisedVehicle = vehicle ? {
    make:      vehicle.make,
    model:     vehicle.model,
    fuel:      vehicle.fuel || vehicle.fuel_type,
    engineCC:  rawCC > 0 ? rawCC : null,
    regNumber: vehicle.regNumber || vehicle.reg,
  } : null;

  const tier = normalisedVehicle?.engineCC ? getTier(normalisedVehicle.engineCC) : null;

  const GARAGE_ONLY_COMBOS = ['pro'];
  const getComboPrice = (key) => {
    if (!tier) return null;
    const base = tierPricing[key]?.[tier];
    if (!base) return null;
    if (GARAGE_ONLY_COMBOS.includes(key)) return base;
    return base + (isHomeService ? homeServiceFee : 0);
  };

  const selectedAddOnItems = addons.filter(a => selectedAddOns.includes(a.id));
  const addOnsTotal = selectedAddOnItems.reduce((s, a) => s + a.price, 0);
  const comboPrice  = selectedCombo ? getComboPrice(selectedCombo) : 0;
  const totalPrice  = comboPrice + addOnsTotal;

  const toggleAddOn = (id) =>
    setSelectedAddOns(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  return (
    <div className="mt-4 space-y-6">
      <style>{`
        @keyframes highlightFade {
          0%   { background: #d4f5dd; box-shadow: 0 0 0 3px #86efac; }
          100% { background: #f0fdf4; box-shadow: none; }
        }
        .vehicle-banner-highlight {
          animation: highlightFade 1.8s ease forwards;
        }
      `}</style>

      {/* Selected Vehicle Banner */}
      {normalisedVehicle && (
        <>
          <p className="text-xs text-[#6B6B6B] font-medium -mb-2">Showing prices for your selected vehicle</p>
          <div
            ref={vehicleBannerRef}
            key={bannerKey}
            className="vehicle-banner-highlight flex items-center justify-between gap-3 border border-green-200 rounded-xl px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-green-100 rounded-xl flex items-center justify-center shrink-0">
                <Car className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-green-600 mb-0.5">Selected Vehicle</p>
                <p className="text-sm font-bold text-[#1A1A1A]">
                  {[normalisedVehicle.make, normalisedVehicle.model].filter(Boolean).join(' ')}
                  {normalisedVehicle.engineCC ? ` · ${normalisedVehicle.engineCC}cc` : ''}
                </p>
                {normalisedVehicle.regNumber && (
                  <span className="inline-block mt-1 bg-[#003A70] text-white text-[10px] font-bold px-2 py-0.5 rounded tracking-widest">
                    {normalisedVehicle.regNumber}
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={() => { setLocalVehicle(null); setSelectedCombo(null); setSelectedAddOns([]); }}
              className="text-xs font-semibold text-red-500 hover:text-red-700 shrink-0"
            >
              ✕ Change
            </button>
          </div>
        </>
      )}

      <ComboPricingCards
        tier={tier}
        isHomeService={isHomeService}
        setIsHomeService={setIsHomeService}
        selectedCombo={selectedCombo}
        setSelectedCombo={setSelectedCombo}
        getComboPrice={getComboPrice}
        homeServiceFee={homeServiceFee}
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
            'OEM-spec fully synthetic oil (API SP / ILSAC GF-6 as applicable)',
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
          <AddOnsSection
            addOns={addons}
            selectedAddOns={selectedAddOns}
            onToggle={toggleAddOn}
            isHomeService={isHomeService}
            selectedCombo={selectedCombo}
          />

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
          isBike={false}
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