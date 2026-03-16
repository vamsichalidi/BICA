import React from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Wrench, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const PARTS_LIST = [
  'Oil Filters',
  'Air Filters',
  'Engine Oils',
  'Brake Pads',
  'Batteries',
  'Wiper Blades',
  'Bike Service Parts',
];

export default function LaunchingSoonPlaceholder({ categoryName }) {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-center px-4 py-4">
      <div className="bg-white rounded-2xl shadow-lg p-5 max-w-sm w-full text-center border border-gray-100">
        {/* Icon + Title row */}
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-full bg-[#FFD100] flex items-center justify-center flex-shrink-0">
            <Wrench className="w-6 h-6 text-[#003A70]" />
          </div>
          <div className="text-left">
            <h2 className="text-lg font-bold text-[#003A70] leading-tight">BICA Parts Store</h2>
            <div className="inline-block bg-[#FFD100] text-[#003A70] font-bold text-xs px-3 py-0.5 rounded-full mt-1">
              Launching Soon
            </div>
          </div>
        </div>

        <p className="text-[#6B6B6B] text-xs leading-relaxed mb-3">
          We are preparing genuine OEM-grade parts for both cars and bikes.
        </p>

        {/* Parts list - 2 columns to save vertical space */}
        <div className="bg-[#F4F4F4] rounded-xl p-3 text-left mb-3">
          <p className="text-xs font-semibold text-[#003A70] uppercase tracking-wide mb-2">
            Soon available parts include:
          </p>
          <div className="grid grid-cols-2 gap-x-2 gap-y-1">
            {PARTS_LIST.map((part) => (
              <div key={part} className="flex items-center gap-1.5 text-xs text-[#1A1A1A]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FFD100] flex-shrink-0" />
                {part}
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-[#6B6B6B] mb-4">
          For now you can book professional doorstep service with BICA mechanics.
        </p>

        {/* Buttons */}
        <div className="flex gap-2">
          <Button
            onClick={() => navigate(createPageUrl('CarServiceCombos'))}
            className="flex-1 bg-[#003A70] hover:bg-[#002855] text-white h-10 text-sm font-semibold"
          >
            <Wrench className="w-3.5 h-3.5 mr-1.5" />
            Book Service
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate(createPageUrl('Categories'))}
            className="flex-1 h-10 border-[#003A70] text-[#003A70] hover:bg-[#003A70]/5 text-sm"
          >
            Categories
            <ChevronRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}