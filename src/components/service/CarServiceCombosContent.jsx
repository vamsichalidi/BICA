import React, { useState } from 'react';
import { Shield, CheckCircle2 } from 'lucide-react';
import ComboPricingCards from '@/components/service/ComboPricingCards';
import AddOnsSection from '@/components/service/AddOnsSection';
import ServicePriceSummary from '@/components/service/ServicePriceSummary';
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

  const vehicle = localVehicle || vehicleProp;

  const { tierPricing, addons, homeServiceFee } = useServiceData();

  const handleNeedVehicle = (comboName) => {
    setPendingCombo(comboName);
    setShowPriceModal(true);
  };

  const handleVehicleFound = (v) => {
    setLocalVehicle(v);
    setShowPriceModal(false);
    if (onVehicleFound) onVehicleFound(v);
  };

  // Normalise field names from Home vehicle vs CarServiceCombos vehicle
  const rawCC = Number(vehicle?.engineCC || vehicle?.engine_cc);
  const normalisedVehicle = vehicle ? {
    make:     vehicle.make,
    model:    vehicle.model,
    fuel:     vehicle.fuel || vehicle.fuel_type,
    engineCC: rawCC > 0 ? rawCC : null,
  } : null;

  const tier = normalisedVehicle?.engineCC ? getTier(normalisedVehicle.engineCC) : null;

  // Pro is garage-only. Basic, Smart, ProLite include home fee when home service selected.
  const GARAGE_ONLY_COMBOS = ['pro'];
  const getComboPrice = (key) => {
    if (!tier) return null;
    const base = tierPricing[key]?.[tier];
    if (!base) return null;
    if (GARAGE_ONLY_COMBOS.includes(key)) return base;
    return base + (isHomeService ? homeServiceFee : 0);
  };

  const selectedAddOnItems = addons.filter(a => selectedAddOns.includes(a.id));
  const addOnsTotal  = selectedAddOnItems.reduce((s, a) => s + a.price, 0);
  const comboPrice   = selectedCombo ? getComboPrice(selectedCombo) : 0;
  const totalPrice   = comboPrice + addOnsTotal;

  const toggleAddOn = (id) =>
    setSelectedAddOns(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  return (
    <div className="mt-4 space-y-6">
      {/* Selected Vehicle Banner */}
      {normalisedVehicle && (
        <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-xl px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-green-600 rounded-full flex items-center justify-center shrink-0">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            </div>
            <div>
              <p className="text-xs font-bold text-green-700 uppercase tracking-wide mb-0.5">Selected Vehicle</p>
              <p className="text-sm font-bold text-[#1A1A1A] leading-tight">
                {normalisedVehicle.make} {normalisedVehicle.model}
                {normalisedVehicle.engineCC ? ` (${normalisedVehicle.engineCC}cc)` : ''}
              </p>
              <div className="flex items-center gap-2 mt-1">
                {normalisedVehicle.fuel && (
                  <span className="text-xs text-[#6B6B6B]">{normalisedVehicle.fuel}</span>
                )}
                {normalisedVehicle.engineCC && (
                  <span className="text-xs text-[#6B6B6B]">· {normalisedVehicle.engineCC} cc</span>
                )}
                {tier && (
                  <span className="text-xs bg-[#003A70] text-white px-2 py-0.5 rounded-full font-semibold">Tier {tier}</span>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={() => { setLocalVehicle(null); setSelectedCombo(null); setSelectedAddOns([]); }}
            className="text-xs text-red-500 hover:text-red-700 font-semibold flex items-center gap-1 shrink-0 ml-3"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            Change
          </button>
        </div>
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

          {/* Price Summary card with Book Slot button */}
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