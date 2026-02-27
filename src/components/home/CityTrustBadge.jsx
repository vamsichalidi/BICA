import React from 'react';
import { MapPin } from 'lucide-react';

export default function CityTrustBadge() {
  return (
    <div className="bg-[#EAF2FF] border-y border-[#d0e4fb] py-4 px-4">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 text-center sm:text-left">
        <MapPin className="w-5 h-5 text-[#1E5EFF] shrink-0" />
        <p className="text-sm text-[#0F2D4D] font-semibold">
          Serving Vijayawada, Andhra Pradesh.
          <span className="font-normal text-[#555] ml-1">More cities coming soon.</span>
        </p>
      </div>
    </div>
  );
}