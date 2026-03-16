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
    <div className="flex items-center justify-center min-h-[60vh] px-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center border border-gray-100">
        {/* Icon */}
        <div className="w-20 h-20 rounded-full bg-[#FFD100] flex items-center justify-center mx-auto mb-6">
          <Wrench className="w-10 h-10 text-[#003A70]" />
        </div>

        {/* Title */}
        <h2 className="text-2xl font-bold text-[#003A70] mb-2">
          BICA Parts Store
        </h2>
        <div className="inline-block bg-[#FFD100] text-[#003A70] font-bold text-sm px-4 py-1 rounded-full mb-5">
          Launching Soon
        </div>

        {/* Message */}
        <p className="text-[#6B6B6B] text-sm leading-relaxed mb-4">
          We are preparing genuine OEM-grade parts for both cars and bikes.
        </p>

        {/* Parts list */}
        <div className="bg-[#F4F4F4] rounded-xl p-4 text-left mb-6">
          <p className="text-xs font-semibold text-[#003A70] uppercase tracking-wide mb-3">
            Soon available parts include:
          </p>
          <ul className="space-y-1.5">
            {PARTS_LIST.map((part) => (
              <li key={part} className="flex items-center gap-2 text-sm text-[#1A1A1A]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FFD100] flex-shrink-0" />
                {part}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-[#6B6B6B] mb-6">
          For now you can book professional doorstep service with BICA mechanics.
        </p>

        {/* Buttons */}
        <div className="flex flex-col gap-3">
          <Button
            onClick={() => navigate(createPageUrl('CarServiceCombos'))}
            className="w-full bg-[#003A70] hover:bg-[#002855] text-white h-12 text-base font-semibold"
          >
            <Wrench className="w-4 h-4 mr-2" />
            Book Service
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate(createPageUrl('Categories'))}
            className="w-full h-12 border-[#003A70] text-[#003A70] hover:bg-[#003A70]/5 font-medium"
          >
            Browse Other Categories
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}