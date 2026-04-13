import React, { useState } from 'react';
import VehiclePriceModal from '@/components/service/VehiclePriceModal';
import { useVehicle } from '@/components/vehicle/VehicleContext';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Check, Home, Building2, Shield, CheckCircle2, Lock, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BookSlotModal from '@/components/service/BookSlotModal';
import VehicleLoader from '@/components/loading/VehicleLoader';

function useBikeServiceData() {
  const { data: combos = [], isLoading: loadingCombos } = useQuery({
    queryKey: ['bikeServiceCombos'],
    queryFn: () => base44.entities.BikeServiceCombo.filter({ status: 'active' }, 'sortOrder'),
  });
  const { data: tiers = [] } = useQuery({
    queryKey: ['bikeEngineCCTiers'],
    queryFn: () => base44.entities.BikeEngineCCTier.list('minCC'),
  });
  const { data: prices = [] } = useQuery({
    queryKey: ['bikeComboTierPrices'],
    queryFn: () => base44.entities.BikeComboTierPrice.list(),
  });
  const { data: settings = [] } = useQuery({
    queryKey: ['serviceSettings'],
    queryFn: () => base44.entities.ServiceSettings.list(),
  });
  const bikeHomeServiceFee = settings[0]?.bikeHomeServiceFee ?? 99;
  return { combos, tiers, prices, bikeHomeServiceFee, isLoading: loadingCombos };
}

const BIKE_STARTING_PRICES = {
  basic: 799,
  smart: 1299,
  pro: 1999,
};

function getBikeTierId(tiers, engineCC) {
  if (!engineCC || !tiers.length) return null;
  const cc = parseInt(engineCC);
  const tier = tiers.find(t => cc >= t.minCC && (t.maxCC == null || cc <= t.maxCC));
  return tier?.id || null;
}

export default function BikeServiceCombosContent({ vehicle: vehicleProp, onNeedVehicle }) {
  const [selectedCombo, setSelectedCombo] = useState(null);
  const [isHomeService, setIsHomeService] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [pendingCombo, setPendingCombo] = useState(null);

  // Global vehicle context — single source of truth for pricing
  const { selectedVehicle, selectVehicle } = useVehicle();

  const { combos, tiers, prices, bikeHomeServiceFee, isLoading } = useBikeServiceData();

  if (isLoading) {
    return <VehicleLoader vehicleType="bike" message="Loading service plans..." fullScreen={false} />;
  }

  // Use context vehicle first, fall back to prop
  const raw = selectedVehicle || vehicleProp;
  const normalisedVehicle = raw ? {
    make:     raw.make,
    model:    raw.model,
    fuel:     raw.fuel || raw.fuel_type,
    engineCC: raw.engineCC || raw.engine_cc,
  } : null;

  const handleNeedVehicle = (comboId) => {
    setPendingCombo(comboId);
    setShowPriceModal(true);
  };

  const handleVehicleFound = (v) => {
    selectVehicle({
      make: v.make,
      model: v.model,
      fuel: v.fuel,
      engine_cc: v.engineCC,
      reg_number: v.regNumber || v.reg,
      vehicle_type: 'bike',
    });
    setShowPriceModal(false);
    setSelectedCombo(null);
    if (onNeedVehicle) onNeedVehicle(null); // signal parent if needed
  };

  const tierId = normalisedVehicle ? getBikeTierId(tiers, normalisedVehicle.engineCC) : null;
  const tierName = tierId ? tiers.find(t => t.id === tierId)?.tierName : null;

  const getComboPrice = (comboId) => {
    if (!tierId) return null;
    const row = prices.find(p => p.comboId === comboId && p.tierId === tierId);
    if (!row) return null;
    return row.garagePrice + (isHomeService ? bikeHomeServiceFee : 0);
  };

  const selectedComboObj = combos.find(c => c.comboId === selectedCombo);
  const comboPrice = selectedCombo ? getComboPrice(selectedCombo) : 0;

  const locked = !tierId;

  return (
    <div className="mt-4 space-y-6">
      {/* Locked helper banner */}
      {locked && (
        <div className="flex items-start gap-3 bg-[#003A70]/5 border border-[#003A70]/15 rounded-xl px-4 py-3">
          <Info className="w-4 h-4 text-[#003A70] shrink-0 mt-0.5" />
          <p className="text-sm text-[#003A70] font-medium leading-snug">
            Enter your vehicle number above to see exact pricing and enable booking
          </p>
        </div>
      )}

      {/* Header row - same style as car */}
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#1A1A1A]">Choose Your Service</h2>
          <p className="text-xs text-[#6B6B6B] mt-0.5">
            {tierName
              ? <><span className="font-bold text-[#003A70]">{tierName}</span> · based on your engine CC</>
              : 'Enter your vehicle registration to unlock exact pricing'}
          </p>
        </div>
        {/* Home / Garage toggle - same as car */}
        <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
          <button
            onClick={() => setIsHomeService(true)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              isHomeService ? 'bg-[#003A70] text-white shadow-sm' : 'text-[#6B6B6B] hover:bg-gray-50'
            }`}
          >
            <Home className="w-3.5 h-3.5" /> Home Service
          </button>
          <button
            onClick={() => setIsHomeService(false)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
              !isHomeService ? 'bg-[#003A70] text-white shadow-sm' : 'text-[#6B6B6B] hover:bg-gray-50'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" /> Garage Drop-in
          </button>
        </div>
      </div>

      {/* Combo cards - same card UI as car */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {combos.map((combo) => {
          const price = getComboPrice(combo.comboId);
          const isSelected = selectedCombo === combo.comboId;
          const isSmart = combo.comboId === 'smart';
          const badgeLabel = combo.badge;
          const badgeCls = isSmart ? 'bg-[#FFD100] text-[#003A70]' : 'bg-[#003A70] text-white';
          const isProHome = combo.comboId === 'pro' && isHomeService;

          return (
            <div
              key={combo.comboId}
              onClick={() => {
                if (locked) { handleNeedVehicle(combo.comboId); return; }
                setSelectedCombo(isSelected ? null : combo.comboId);
              }}
              className={`bg-white rounded-2xl border-2 transition-all relative overflow-hidden flex flex-col ${
                locked
                  ? 'border-gray-200 cursor-not-allowed'
                  : isSelected
                  ? 'border-[#003A70] shadow-xl cursor-pointer'
                  : isSmart
                  ? 'border-[#FFD100] hover:shadow-md cursor-pointer'
                  : 'border-gray-200 hover:border-gray-300 hover:shadow-md cursor-pointer'
              }`}
            >
              {isSelected && <div className="absolute top-0 left-0 right-0 h-1 bg-[#003A70]" />}

              {badgeLabel && (
                <div className={`absolute top-4 right-4 text-xs font-bold px-2.5 py-1 rounded-full ${badgeCls}`}>
                  {badgeLabel}
                </div>
              )}

              <div className="p-6 flex flex-col flex-1">
                <div className="mb-4">
                  <h3 className="text-xl font-bold text-[#1A1A1A] pr-24">{combo.name}</h3>
                  <p className="text-xs text-[#6B6B6B] mt-0.5">{combo.description}</p>
                </div>

                <div className="mb-5">
                  {price != null ? (
                    <div>
                      <span className="text-3xl font-bold text-[#003A70]">₹{price.toLocaleString('en-IN')}</span>
                      <p className="text-xs mt-1 font-medium">
                        {isHomeService
                          ? <span className="text-[#6B6B6B]">Incl. home service (+₹{bikeHomeServiceFee})</span>
                          : <span className="text-[#6B6B6B]">Garage / drop-in price</span>}
                      </p>
                      {isProHome && (
                        <p className="text-xs text-amber-600 mt-1">Some services may be limited at home.</p>
                      )}
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs text-[#6B6B6B] font-medium mb-0.5">Starting from</p>
                      <span className="text-3xl font-bold text-[#003A70]">₹{(BIKE_STARTING_PRICES[combo.comboId] || 0).toLocaleString('en-IN')}</span>
                      <p className="text-xs text-[#6B6B6B] mt-1">Enter reg. number for exact price</p>
                    </div>
                  )}
                </div>

                <ul className="space-y-2 mb-6 flex-1">
                  {(combo.inclusions || []).map((item, i) => (
                    <li key={i} className={`flex items-start gap-2 text-sm ${item.startsWith('Everything') ? 'font-semibold text-[#003A70]' : 'text-[#1A1A1A]'}`}>
                      {!item.startsWith('Everything') && <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />}
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {/* Lock overlay when no vehicle */}
                {locked && (
                  <div
                    className="absolute inset-0 rounded-2xl bg-white/60 flex flex-col items-center justify-center gap-1 z-10"
                    onClick={e => { e.stopPropagation(); handleNeedVehicle(combo.comboId); }}
                  >
                    <Lock className="w-5 h-5 text-[#003A70]/40" />
                    <span className="text-xs text-[#003A70]/50 font-medium px-4 text-center">Enter vehicle number to unlock</span>
                  </div>
                )}

                <Button
                  disabled={locked}
                  onClick={e => {
                    e.stopPropagation();
                    if (locked) { handleNeedVehicle(combo.comboId); return; }
                    setSelectedCombo(isSelected ? null : combo.comboId);
                  }}
                  className={`w-full h-11 font-semibold mt-auto transition-all duration-300 ${
                    locked
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed opacity-60'
                      : isSelected
                      ? 'bg-[#003A70] text-white hover:bg-[#002855]'
                      : 'bg-[#003A70]/10 text-[#003A70] hover:bg-[#003A70]/20'
                  }`}
                >
                  {locked ? <><Lock className="w-3.5 h-3.5 mr-1" />Unlock</> : isSelected ? '✓ Selected' : 'Select'}
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Genuine Oil Promise - same as car */}
      <div className="bg-white border border-[#003A70]/20 rounded-2xl p-5">
        <h3 className="font-bold text-[#003A70] mb-3 flex items-center gap-2 text-sm">
          <Shield className="w-5 h-5 text-[#FFD100]" />
          Our Genuine Oil Promise
        </h3>
        <div className="space-y-2">
          {[
            'OEM-spec fully synthetic oil used for all bike services',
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

      {/* Price Summary + Book Button */}
      {selectedCombo && selectedComboObj && (
        <div className="bg-[#003A70] text-white rounded-2xl p-6 shadow-2xl">
          <h3 className="font-bold text-lg mb-5 text-[#FFD100]">Price Summary</h3>
          <div className="flex items-start gap-3 mb-4 pb-4 border-b border-white/20">
            <div>
              <p className="text-xs text-white/50 mb-0.5">Vehicle</p>
              <p className="font-semibold text-sm">{normalisedVehicle.make} {normalisedVehicle.model}</p>
              <p className="text-xs text-white/60">{normalisedVehicle.fuel} · {normalisedVehicle.engineCC} cc</p>
            </div>
          </div>
          <div className="flex justify-between items-start text-sm mb-2">
            <span className="text-white/70 flex-1 pr-2">{selectedComboObj.name} – {selectedComboObj.description}</span>
            <span className="font-semibold shrink-0">₹{comboPrice?.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex items-center gap-1.5 mb-4 text-xs text-white/50">
            {isHomeService ? <Home className="w-3 h-3" /> : <Building2 className="w-3 h-3" />}
            {isHomeService ? `Home Service (+₹${bikeHomeServiceFee})` : 'Garage / Drop-in'}
          </div>
          <div className="border-t border-white/20 pt-4 flex justify-between items-center mb-6">
            <span className="font-bold text-base">Total</span>
            <span className="text-2xl font-bold text-[#FFD100]">₹{comboPrice?.toLocaleString('en-IN')}</span>
          </div>
          <Button
            onClick={() => setShowModal(true)}
            className="w-full bg-[#FFD100] text-[#003A70] hover:bg-[#e6bc00] font-bold h-12 text-base"
          >
            Book Slot
          </Button>
          <p className="text-xs text-white/40 text-center mt-4">
            *Final price confirmed after inspection.
          </p>
          <button
            onClick={() => setSelectedCombo(null)}
            className="w-full text-xs text-white/50 hover:text-white/80 mt-2 py-1 transition-colors"
          >
            Cancel Selection
          </button>
        </div>
      )}

      {showModal && (
        <BookSlotModal
          vehicle={normalisedVehicle}
          selectedCombo={selectedCombo}
          isHomeService={isHomeService}
          selectedAddOnItems={[]}
          totalPrice={comboPrice}
          isBike={true}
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