import React from 'react';
import { Plus, Check, Building2, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AddOnsSection({ addOns, selectedAddOns, onToggle, isHomeService, selectedCombo }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-200">
      <h2 className="text-lg font-bold text-[#1A1A1A] mb-1">Optional Add-ons</h2>
      <p className="text-xs text-[#6B6B6B] mb-5">Add to your selected combo. Prices update in real time below.</p>

      <div className="space-y-3">
        {addOns.map(addon => {
          const isSelected = selectedAddOns.includes(addon.id);
          const isGarageOnlyAndHome = addon.garageOnly && isHomeService && selectedCombo !== 'pro';

          return (
            <div
              key={addon.id}
              className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                isSelected ? 'border-[#003A70] bg-[#003A70]/5' : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-[#1A1A1A] text-sm">{addon.label}</span>
                  {isGarageOnlyAndHome && (
                    <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                      <Building2 className="w-3 h-3" /> Available at Garage
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-[#003A70] mt-0.5">
                  {addon.startingFrom ? 'Starting ' : ''}₹{addon.price.toLocaleString('en-IN')}
                </p>
                {addon.note && (
                  <p className="text-xs text-[#6B6B6B] mt-1 flex items-start gap-1">
                    <Info className="w-3 h-3 mt-0.5 shrink-0" />
                    {addon.note}
                  </p>
                )}
              </div>

              <Button
                onClick={() => onToggle(addon.id)}
                size="sm"
                className={`shrink-0 h-9 px-4 font-medium ${
                  isSelected
                    ? 'bg-[#003A70] text-white hover:bg-[#002855]'
                    : 'bg-white border border-gray-300 text-[#1A1A1A] hover:bg-gray-50'
                }`}
              >
                {isSelected ? (
                  <><Check className="w-3.5 h-3.5 mr-1" /> Added</>
                ) : (
                  <><Plus className="w-3.5 h-3.5 mr-1" /> Add</>
                )}
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}