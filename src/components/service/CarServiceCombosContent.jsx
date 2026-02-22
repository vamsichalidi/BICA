import React, { useState } from 'react';
import { Shield, CheckCircle2 } from 'lucide-react';
import ComboPricingCards from '@/components/service/ComboPricingCards';
import AddOnsSection from '@/components/service/AddOnsSection';
import ServicePriceSummary from '@/components/service/ServicePriceSummary';
import BookSlotModal from '@/components/service/BookSlotModal';
import { getTier, useServiceData } from '@/pages/CarServiceCombos';

/**
 * Embeddable service combos UI — no RC lookup, driven by a passed-in vehicle prop.
 * vehicle: { make, model, fuel/fuel_type, engineCC/engine_cc }
 */
export default function CarServiceCombosContent({ vehicle }) {
  const [selectedCombo, setSelectedCombo]   = useState(null);
  const [isHomeService, setIsHomeService]   = useState(true);
  const [selectedAddOns, setSelectedAddOns] = useState([]);
  const [showModal, setShowModal]           = useState(false);

  const { tierPricing, addons, homeServiceFee } = useServiceData();

  // Normalise field names from Home vehicle vs CarServiceCombos vehicle
  const normalisedVehicle = vehicle ? {
    make:     vehicle.make,
    model:    vehicle.model,
    fuel:     vehicle.fuel || vehicle.fuel_type,
    engineCC: vehicle.engineCC || vehicle.engine_cc,
  } : null;

  const tier = normalisedVehicle ? getTier(normalisedVehicle.engineCC) : null;

  const getComboPrice = (key) => {
    if (!tier) return null;
    const base = tierPricing[key]?.[tier];
    if (!base) return null;
    if (key === 'pro')     return base;
    if (key === 'proLite') return base;
    return base + (isHomeService ? homeServiceFee : 0);
  };

  const selectedAddOnItems = addons.filter(a => selectedAddOns.includes(a.id));
  const addOnsTotal  = selectedAddOnItems.reduce((s, a) => s + a.price, 0);
  const comboPrice   = selectedCombo ? getComboPrice(selectedCombo) : 0;
  const totalPrice   = comboPrice + addOnsTotal;

  const toggleAddOn = (id) =>
    setSelectedAddOns(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  if (!normalisedVehicle || !normalisedVehicle.engineCC) {
    return (
      <div className="mt-4 p-4 bg-[#003A70]/5 rounded-xl border border-[#003A70]/10 text-center">
        <p className="text-sm text-[#6B6B6B]">
          Select your vehicle above to see service combo prices.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-6">
      <ComboPricingCards
        tier={tier}
        isHomeService={isHomeService}
        setIsHomeService={setIsHomeService}
        selectedCombo={selectedCombo}
        setSelectedCombo={setSelectedCombo}
        getComboPrice={getComboPrice}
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

          <ServicePriceSummary
            vehicle={normalisedVehicle}
            selectedCombo={selectedCombo}
            isHomeService={isHomeService}
            selectedAddOnItems={selectedAddOnItems}
            comboPrice={comboPrice}
            totalPrice={totalPrice}
          />
        </>
      )}
    </div>
  );
}