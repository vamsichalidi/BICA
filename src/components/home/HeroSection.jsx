import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Wrench, ShoppingBag } from 'lucide-react';

export default function HeroSection() {
  return (
    <div className="bg-gradient-to-br from-[#003A70] via-[#004d96] to-[#0061b8] px-4 py-12 sm:py-16 lg:py-20">
      <div className="max-w-3xl mx-auto text-center space-y-6">
        <div className="inline-block bg-[#FFD100]/20 border border-[#FFD100]/40 text-[#FFD100] text-xs font-semibold px-3 py-1 rounded-full tracking-wide uppercase">
          Vijayawada's Trusted Auto Platform
        </div>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white leading-tight">
          Car & Bike Service +<br className="hidden sm:block" /> Genuine Auto Parts in Vijayawada
        </h1>

        <p className="text-base sm:text-lg text-white/80 leading-relaxed max-w-xl mx-auto">
          Doorstep service, garage service, and selected genuine parts — all in one place.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link to={createPageUrl('CarServiceCombos')}>
            <button className="flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3.5 bg-[#FFD100] text-[#003A70] font-bold rounded-xl text-sm hover:bg-yellow-300 transition-colors shadow-lg">
              <Wrench className="w-4 h-4" />
              Book Service
            </button>
          </Link>
          <Link to={createPageUrl('AllProducts')}>
            <button className="flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3.5 bg-white/10 border border-white/30 text-white font-semibold rounded-xl text-sm hover:bg-white/20 transition-colors">
              <ShoppingBag className="w-4 h-4" />
              Browse Products
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}