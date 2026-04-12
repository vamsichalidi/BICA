import React, { useState } from 'react';
import { Check, Home, Building2, Info } from 'lucide-react';
import VehiclePriceModal from './VehiclePriceModal';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

function ComboCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border-2 border-gray-100 p-6 animate-pulse">
      <div className="h-5 bg-gray-200 rounded w-2/3 mb-2" />
      <div className="h-3 bg-gray-100 rounded w-1/2 mb-5" />
      <div className="h-8 bg-gray-200 rounded w-1/3 mb-4" />
      <div className="space-y-2 mb-6">
        {[1,2,3,4].map(i => <div key={i} className="h-3 bg-gray-100 rounded w-full" />)}
      </div>
      <div className="h-10 bg-gray-200 rounded-xl w-full" />
    </div>
  );
}

const STARTING_PRICES = {
  basic: 2199,
  smart: 3199,
  proLite: 3899,
  pro: 5499,
};

export default function ComboPricingCards({
  tier, isHomeService, setIsHomeService, selectedCombo, setSelectedCombo,
  getComboPrice, homeServiceFee = 299, onNeedVehicle, onVehicleConfirmed,
  modalOpen: modalOpenProp, setModalOpen: setModalOpenProp,
}) {
  // Allow parent to control modal, or fall back to local state
  const [modalOpenLocal, setModalOpenLocal] = useState(false);
  const modalOpen = modalOpenProp !== undefined ? modalOpenProp : modalOpenLocal;
  const setModalOpen = setModalOpenProp || setModalOpenLocal;

  const [pendingComboName, setPendingComboName] = useState(null);
  const { data: combos = [], isLoading } = useQuery({
    queryKey: ['serviceComboConfigs'],
    queryFn: () => base44.entities.ServiceComboConfig.filter({ status: 'active' }, 'sortOrder'),
  });

  const locked = !tier;

  const handleCardClick = (combo, isSelected) => {
    if (locked) {
      setPendingComboName(combo.name);
      setModalOpen(true);
      return;
    }
    setSelectedCombo(isSelected ? null : combo.comboId);
  };

  return (
    <div>
      <VehiclePriceModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onVehicleFound={(vehicle) => {
          setModalOpen(false);
          if (onVehicleConfirmed) {
            onVehicleConfirmed(vehicle);
          } else {
            onNeedVehicle?.(vehicle);
          }
        }}
        pendingCombo={pendingComboName}
      />

      {/* Top guidance banner */}
      {locked && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-5">
          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800 font-medium leading-snug">
            Enter your vehicle number to see exact pricing
          </p>
        </div>
      )}

      {/* Header row */}
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#1A1A1A]">Choose Your Service</h2>
          {tier && (
            <p className="text-xs text-[#6B6B6B] mt-0.5">
              Pricing Tier <span className="font-bold text-[#003A70]">{tier}</span> · calculated from your engine CC
            </p>
          )}
        </div>

        {/* Home / Garage toggle */}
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {isLoading
          ? [1,2,3,4].map(i => <ComboCardSkeleton key={i} />)
          : combos.map((combo) => {
          const price = getComboPrice(combo.comboId);
          const isSelected = selectedCombo === combo.comboId;
          const garageOnly = combo.serviceModeAllowed === 'garage';
          const badgeCls = combo.badge?.toLowerCase().includes('popular')
            ? 'bg-[#FFD100] text-[#003A70]'
            : 'bg-[#003A70] text-white';

          return (
            <div
              key={combo.comboId}
              onClick={() => handleCardClick(combo, isSelected)}
              className={`bg-white rounded-2xl border-2 transition-all relative overflow-hidden flex flex-col cursor-pointer ${
                isSelected
                  ? 'border-[#003A70] shadow-xl'
                  : combo.badge?.toLowerCase().includes('popular')
                  ? 'border-[#FFD100] hover:shadow-md'
                  : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
              }`}
            >
              {isSelected && <div className="absolute top-0 left-0 right-0 h-1 bg-[#003A70]" />}

              {combo.badge && (
                <div className={`absolute top-4 right-4 text-xs font-bold px-2.5 py-1 rounded-full ${badgeCls}`}>
                  {combo.badge}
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
                      <p className="text-xs mt-0.5 text-[#6B6B6B]">*Price may vary based on vehicle</p>
                      <p className="text-xs mt-1 font-medium">
                        {garageOnly ? (
                          <span className="flex items-center gap-1 text-[#003A70]">
                            <Building2 className="w-3 h-3" /> Garage Service Only
                          </span>
                        ) : isHomeService ? (
                          <span className="flex items-center gap-1 text-green-600">
                            <Home className="w-3 h-3" /> Home service included
                          </span>
                        ) : (
                          <span className="text-[#6B6B6B]">Garage / drop-in price</span>
                        )}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs text-[#6B6B6B] font-medium mb-0.5">Starting from</p>
                      <span className="text-3xl font-bold text-[#003A70]">₹{(STARTING_PRICES[combo.comboId] || 0).toLocaleString('en-IN')}</span>
                      <p className="text-xs text-[#6B6B6B] mt-0.5">*Price may vary based on vehicle</p>
                    </div>
                  )}
                </div>

                <ul className="space-y-2 mb-6 flex-1">
                  {(combo.inclusions || []).map((item, i) => (
                    <li
                      key={i}
                      className={`flex items-start gap-2 text-sm ${
                        item.startsWith('Everything') ? 'font-semibold text-[#003A70]' : 'text-[#1A1A1A]'
                      }`}
                    >
                      {!item.startsWith('Everything') && (
                        <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                      )}
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={e => {
                    e.stopPropagation();
                    handleCardClick(combo, isSelected);
                  }}
                  className={`w-full h-11 font-semibold mt-auto transition-all duration-300 ${
                    isSelected
                      ? 'bg-[#003A70] text-white hover:bg-[#002855]'
                      : locked
                      ? 'bg-[#FFD100] text-[#003A70] hover:bg-[#FFD100]/90'
                      : 'bg-[#003A70]/10 text-[#003A70] hover:bg-[#003A70]/20'
                  }`}
                >
                  {isSelected ? '✓ Selected' : locked ? 'Check Price' : 'Book Now'}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}