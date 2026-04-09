import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useLocation } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useVehicle } from '@/components/vehicle/VehicleContext';
import { ArrowLeft, Shield, CheckCircle2 } from 'lucide-react';
import VehicleLoader from '@/components/loading/VehicleLoader';
import { ServiceCardSkeleton } from '@/components/loading/ProductCardSkeleton';
import RCLookupSection from '@/components/service/RCLookupSection';
import ComboPricingCards from '@/components/service/ComboPricingCards';
import AddOnsSection from '@/components/service/AddOnsSection';
import ServicePriceSummary from '@/components/service/ServicePriceSummary';

export const getTier = (cc) => {
  const n = parseInt(cc);
  if (!n || n <= 0) return null; // no valid CC → no tier
  if (n <= 1200) return 'A';
  if (n <= 1500) return 'B';
  if (n <= 2000) return 'C';
  return 'D';
};

export function useServiceData() {
  const { data: pricingRules = [], isLoading: loadingPricing } = useQuery({
    queryKey: ['pricingRules'],
    queryFn: () => base44.entities.PricingRule.list(),
  });
  const { data: addOnConfigs = [], isLoading: loadingAddOns } = useQuery({
    queryKey: ['addOnConfigs'],
    queryFn: () => base44.entities.AddOnConfig.list(),
  });

  // Build tier pricing purely from DB — no hardcoded fallbacks
  const tierPricing = {};
  pricingRules.forEach(r => {
    if (!tierPricing[r.comboId]) tierPricing[r.comboId] = {};
    // Store full rule so homeServiceFee is per-combo/tier
    tierPricing[r.comboId][r.tierName] = { price: r.price, homeServiceFee: r.homeServiceFee };
  });

  const addons = addOnConfigs.filter(a => a.status === 'active').map(a => ({
    id: a.id,
    label: a.name,
    price: a.price,
    startingFrom: a.priceType === 'startingFrom',
    note: a.description || null,
    garageOnly: a.garageOnly || false,
  }));

  return { tierPricing, addons, isLoading: loadingPricing || loadingAddOns };
}

export default function CarServiceCombos() {
  const navigate = useNavigate();
  const location = useLocation();
  const { selectedVehicle } = useVehicle();
  const { tierPricing, addons, isLoading } = useServiceData();

  const [vehicle, setVehicle]               = useState(null);
  const [selectedCombo, setSelectedCombo]   = useState(null);
  const [isHomeService, setIsHomeService]   = useState(true);
  const [selectedAddOns, setSelectedAddOns] = useState([]);

  // Accept prefilled vehicle from navigation state (coming from RCLookupSection switch button)
  useEffect(() => {
    if (location.state?.prefilledVehicle) {
      setVehicle(location.state.prefilledVehicle);
    }
  }, []);

  // Pre-populate from saved vehicle context
  useEffect(() => {
    const cc = Number(selectedVehicle?.engine_cc);
    if (selectedVehicle && cc > 0 && !vehicle) {
      setVehicle({ engineCC: cc, make: selectedVehicle.make, model: selectedVehicle.model, reg: selectedVehicle.reg_number, fuel: selectedVehicle.fuel });
    }
  }, [selectedVehicle]);

  const tier = vehicle ? getTier(vehicle.engineCC) : null;

  // Price comes entirely from DB PricingRule — no fallback values
  // Each rule stores price + homeServiceFee per combo+tier
  const getComboPrice = (key) => {
    if (!tier) return null;
    const rule = tierPricing[key]?.[tier];
    if (!rule || rule.price == null) return null;
    const homeServiceFee = rule.homeServiceFee;
    if (isHomeService && homeServiceFee == null) return null; // fee not configured
    return rule.price + (isHomeService ? homeServiceFee : 0);
  };

  const selectedAddOnItems = addons.filter(a => selectedAddOns.includes(a.id));
  const addOnsTotal = selectedAddOnItems.reduce((s, a) => s + a.price, 0);
  const comboPrice  = selectedCombo ? getComboPrice(selectedCombo) : 0;
  const totalPrice  = comboPrice + addOnsTotal;

  const toggleAddOn = (id) =>
    setSelectedAddOns(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const handleVehicleFound = (v) => {
    setVehicle(v);
    setSelectedCombo(null);
    setSelectedAddOns([]);
  };

  if (isLoading) {
    return <VehicleLoader vehicleType="car" message="Loading service plans..." fullScreen={true} />;
  }

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <div className="bg-[#003A70] text-white px-4 pt-4 pb-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-white/70 hover:text-white text-sm font-medium mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <div className="text-center">
          <h1 className="text-2xl md:text-4xl font-bold mb-2">🚗 Car Service Plans</h1>
          <p className="text-[#FFD100] text-sm md:text-base font-medium">Transparent pricing · Genuine synthetic oils · Certified technicians</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 pb-24 lg:flex lg:gap-8 lg:items-start">
        <div className="flex-1 space-y-8">
          <RCLookupSection vehicle={vehicle} onVehicleFound={handleVehicleFound} currentType="car" />

          {vehicle && tier ? (
            <>
              <ComboPricingCards tier={tier} isHomeService={isHomeService} setIsHomeService={setIsHomeService} selectedCombo={selectedCombo} setSelectedCombo={setSelectedCombo} getComboPrice={getComboPrice} />
              <div className="bg-white border border-[#003A70]/20 rounded-2xl p-6">
                <h3 className="font-bold text-[#003A70] mb-4 flex items-center gap-2 text-sm">
                  <Shield className="w-5 h-5 text-[#FFD100]" /> Our Genuine Oil Promise
                </h3>
                <div className="grid md:grid-cols-3 gap-4">
                  {['OEM-spec fully synthetic oil (API SP / ILSAC GF-6 as applicable)', 'Oil quantity + batch number recorded on invoice', 'Oil label photo + service checklist shared on WhatsApp'].map((item, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-[#1A1A1A]">
                      <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 shrink-0" /><span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              {selectedCombo && <AddOnsSection addOns={addons} selectedAddOns={selectedAddOns} onToggle={toggleAddOn} isHomeService={isHomeService} selectedCombo={selectedCombo} />}
            </>
          ) : !vehicle ? (
            <div className="bg-white rounded-2xl p-10 text-center border border-gray-200 space-y-3">
              <p className="text-lg font-semibold text-[#003A70]">Enter your vehicle number to see service plans</p>
              <p className="text-sm text-[#6B6B6B]">Service plans depend on your vehicle type and engine CC</p>
            </div>
          ) : null}
        </div>

        {selectedCombo && vehicle && (
          <div className="lg:w-80 mt-8 lg:mt-0 shrink-0">
            <div className="lg:sticky lg:top-20">
              <ServicePriceSummary vehicle={vehicle} selectedCombo={selectedCombo} isHomeService={isHomeService} selectedAddOnItems={selectedAddOnItems} comboPrice={comboPrice} totalPrice={totalPrice} getComboPrice={getComboPrice} tierPricing={tierPricing} tier={tier} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}