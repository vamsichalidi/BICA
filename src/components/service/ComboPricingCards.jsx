import React from 'react';
import { Check, Home, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

const COMBOS = [
  {
    key: 'basic',
    name: 'Basic',
    sub: 'Essential Engine Service',
    badge: null,
    homeToggle: true,
    garageOnly: false,
    homeIncluded: false,
    includes: [
      'Fully Synthetic Engine Oil (OEM-spec)',
      'Oil Filter Replacement',
      'Drain Washer',
      '20-point Inspection',
      'Top-ups (coolant / washer fluid)',
      'Tyre Pressure Check',
    ],
  },
  {
    key: 'smart',
    name: 'Smart',
    sub: 'Best Value — Complete Service',
    badge: { label: 'Most Popular', cls: 'bg-[#FFD100] text-[#003A70]' },
    homeToggle: true,
    garageOnly: false,
    homeIncluded: false,
    includes: [
      'Everything in Basic, plus:',
      'Air Filter Replacement',
      'Cabin (AC) Filter Replacement',
      'OBD Diagnostic Scan',
      'Front Brake Cleaning',
      '30-point Inspection + Digital Report',
    ],
  },
  {
    key: 'proLite',
    name: 'Pro Lite',
    sub: 'Premium Home Service',
    badge: { label: 'Premium Home', cls: 'bg-purple-100 text-purple-700' },
    homeToggle: false,
    garageOnly: false,
    homeIncluded: true,
    includes: [
      'Everything in Smart, plus:',
      'Interior Vacuum',
      'Dashboard Deep Clean',
      'AC Disinfection Treatment',
      'Engine Bay Surface Cleaning',
      'Tyre Polish',
      '35-point Premium Inspection',
      'Digital Service Report',
      '7-day Service Warranty',
    ],
  },
  {
    key: 'pro',
    name: 'Pro',
    sub: 'Full Premium — Garage Only',
    badge: { label: 'Garage Pro', cls: 'bg-[#003A70] text-white' },
    homeToggle: false,
    garageOnly: true,
    homeIncluded: false,
    includes: [
      'Everything in Pro Lite, plus:',
      'Complete Brake Service (deep clean + checks)',
      'Fuel System / Injector Cleaning',
      'Full Underbody Inspection (on lift)',
      'Suspension + Steering Check',
      'Wheel Alignment Check',
      'Foam Wash / Exterior Wash',
      '40-point Inspection Report',
      '15-day Service Warranty',
    ],
  },
];

export default function ComboPricingCards({
  tier, isHomeService, setIsHomeService, selectedCombo, setSelectedCombo, getComboPrice,
}) {
  return (
    <div>
      {/* Header row */}
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#1A1A1A]">Choose Your Service</h2>
          <p className="text-xs text-[#6B6B6B] mt-0.5">
            Pricing Tier <span className="font-bold text-[#003A70]">{tier}</span> · auto-calculated from your engine CC
          </p>
        </div>

        {/* Home / Garage toggle (applies to Basic & Smart) */}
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
        {COMBOS.map((combo) => {
          const price = getComboPrice(combo.key);
          const isSelected = selectedCombo === combo.key;
          const isSmart = combo.key === 'smart';

          return (
            <div
              key={combo.key}
              onClick={() => setSelectedCombo(combo.key)}
              className={`bg-white rounded-2xl border-2 transition-all cursor-pointer relative overflow-hidden flex flex-col ${
                isSelected
                  ? 'border-[#003A70] shadow-xl'
                  : isSmart
                  ? 'border-[#FFD100] hover:shadow-md'
                  : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
              }`}
            >
              {/* Top accent bar for selected */}
              {isSelected && (
                <div className="absolute top-0 left-0 right-0 h-1 bg-[#003A70]" />
              )}

              {/* Badge */}
              {combo.badge && (
                <div className={`absolute top-4 right-4 text-xs font-bold px-2.5 py-1 rounded-full ${combo.badge.cls}`}>
                  {combo.badge.label}
                </div>
              )}

              <div className="p-6 flex flex-col flex-1">
                {/* Title */}
                <div className="mb-4">
                  <h3 className="text-xl font-bold text-[#1A1A1A] pr-24">{combo.name}</h3>
                  <p className="text-xs text-[#6B6B6B] mt-0.5">{combo.sub}</p>
                </div>

                {/* Price */}
                <div className="mb-5">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-[#003A70]">
                      ₹{price?.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p className="text-xs mt-1 font-medium">
                    {combo.garageOnly ? (
                      <span className="flex items-center gap-1 text-[#003A70]">
                        <Building2 className="w-3 h-3" /> Garage Service Only
                      </span>
                    ) : combo.homeIncluded ? (
                      <span className="text-green-600">Home service included</span>
                    ) : isHomeService ? (
                      <span className="text-[#6B6B6B]">Incl. home service (+₹299)</span>
                    ) : (
                      <span className="text-[#6B6B6B]">Garage / drop-in price</span>
                    )}
                  </p>
                </div>

                {/* Inclusions */}
                <ul className="space-y-2 mb-6 flex-1">
                  {combo.includes.map((item, i) => (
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
                  onClick={e => { e.stopPropagation(); setSelectedCombo(combo.key); }}
                  className={`w-full h-11 font-semibold mt-auto ${
                    isSelected
                      ? 'bg-[#003A70] text-white hover:bg-[#002855]'
                      : 'bg-[#003A70]/10 text-[#003A70] hover:bg-[#003A70]/20'
                  }`}
                >
                  {isSelected ? '✓ Selected' : 'Select'}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}