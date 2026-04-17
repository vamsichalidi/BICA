import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Shield, CheckCircle2, Car, Bike } from 'lucide-react';
import RCLookupSection from '@/components/service/RCLookupSection';
import BikeServiceCombosContent from '@/components/service/BikeServiceCombosContent';
import { useVehicle } from '@/components/vehicle/VehicleContext';
import { getTier, useServiceData, ADDONS } from './CarServiceCombos';
import ComboPricingCards from '@/components/service/ComboPricingCards';
import AddOnsSection from '@/components/service/AddOnsSection';
import ServicePriceSummary from '@/components/service/ServicePriceSummary';

export default function BikeServiceCombos() {
  const navigate = useNavigate();
  const location = useLocation();
  const { selectedVehicle } = useVehicle();
  const { tierPricing, addons, homeServiceFee, isLoading } = useServiceData();

  const [vehicle, setVehicle]               = useState(null);
  const [detectedType, setDetectedType]     = useState('bike'); // 'car' | 'bike'
  const [selectedCombo, setSelectedCombo]   = useState(null);
  const [isHomeService, setIsHomeService]   = useState(true);
  const [selectedAddOns, setSelectedAddOns] = useState([]);

  // Accept prefilled vehicle from navigation state
  useEffect(() => {
    if (location.state?.prefilledVehicle) {
      const v = location.state.prefilledVehicle;
      setVehicle(v);
      setDetectedType(v.vehicleType || 'bike');
      setSelectedCombo(null);
      setSelectedAddOns([]);
    }
  }, []); // only on mount

  // Pre-populate from saved vehicle context
  useEffect(() => {
    if (selectedVehicle && selectedVehicle.engine_cc && !vehicle) {
      setVehicle({ engineCC: selectedVehicle.engine_cc, make: selectedVehicle.make, model: selectedVehicle.model, reg: selectedVehicle.reg_number, fuel: selectedVehicle.fuel });
    }
  }, [selectedVehicle]);

  const handleVehicleFound = (v) => {
    setVehicle(v);
    setDetectedType(v.vehicleType || 'bike');
    setSelectedCombo(null);
    setSelectedAddOns([]);
  };

  const handleSwitchType = (newType, newVehicle) => {
    setVehicle(newVehicle);
    setDetectedType(newType);
    setSelectedCombo(null);
    setSelectedAddOns([]);
  };

  // Car plan helpers (used if car is detected on this page)
  const tier = vehicle && detectedType === 'car' ? getTier(vehicle.engineCC) : null;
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

  // If vehicle detected as car, render car plans inline
  if (detectedType === 'car' && vehicle) {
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
            <RCLookupSection vehicle={vehicle} onVehicleFound={handleVehicleFound} currentType="car" onSwitchType={handleSwitchType} />
            {vehicle && tier ? (
              <>
                <ComboPricingCards tier={tier} isHomeService={isHomeService} setIsHomeService={setIsHomeService} selectedCombo={selectedCombo} setSelectedCombo={setSelectedCombo} getComboPrice={getComboPrice} homeServiceFee={homeServiceFee} />
                <div className="bg-white border border-[#003A70]/20 rounded-2xl p-6">
                  <h3 className="font-bold text-[#003A70] mb-4 flex items-center gap-2 text-sm"><Shield className="w-5 h-5 text-[#FFD100]" />Our Genuine Oil Promise</h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    {['OEM-spec fully synthetic oil (API SP / ILSAC GF-6 as applicable)', 'Oil quantity + batch number recorded on invoice', 'Oil label photo + service checklist shared on WhatsApp'].map((item, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm text-[#1A1A1A]"><CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 shrink-0" /><span>{item}</span></div>
                    ))}
                  </div>
                </div>
                {selectedCombo && <AddOnsSection addOns={addons} selectedAddOns={selectedAddOns} onToggle={toggleAddOn} isHomeService={isHomeService} selectedCombo={selectedCombo} />}
              </>
            ) : null}
          </div>
          {selectedCombo && vehicle && (
            <div className="lg:w-80 mt-8 lg:mt-0 shrink-0"><div className="lg:sticky lg:top-20">
              <ServicePriceSummary vehicle={vehicle} selectedCombo={selectedCombo} isHomeService={isHomeService} selectedAddOnItems={selectedAddOnItems} comboPrice={comboPrice} totalPrice={totalPrice} />
            </div></div>
          )}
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
          <h1 className="text-2xl md:text-4xl font-bold mb-2">🏍️ Bike Service Plans</h1>
          <p className="text-[#FFD100] text-sm md:text-base font-medium">
            Transparent pricing · Genuine synthetic oils · Certified technicians
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 pb-24">
        <RCLookupSection vehicle={vehicle} onVehicleFound={handleVehicleFound} currentType="bike" onSwitchType={handleSwitchType} />

        {!vehicle ? (
          <div className="mt-6 bg-white rounded-2xl p-10 text-center border border-gray-200 space-y-3">
            <p className="text-lg font-semibold text-[#003A70]">Enter your vehicle number to see service plans</p>
            <p className="text-sm text-[#6B6B6B]">Service plans depend on your vehicle type and engine CC</p>
          </div>
        ) : (
          <BikeServiceCombosContent key={vehicle.engineCC} vehicle={vehicle} />
        )}
      </div>
    </div>
  );
}