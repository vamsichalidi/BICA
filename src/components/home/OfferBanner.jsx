import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function OfferBanner({ 
  title = "Summer Sale",
  subtitle = "Up to 40% off brake pads",
  bgColor = "bg-gradient-to-r from-[#003A70] to-[#005299]",
  ctaText = "Shop Now",
  ctaLink = "ProductListing?sale=true"
}) {
  return (
    <Link
      to={createPageUrl(ctaLink)}
      className={`block rounded-xl overflow-hidden ${bgColor} p-5 relative`}
    >
      <div className="relative z-10">
        <span className="text-[#FFD100] text-xs font-bold uppercase tracking-wider">
          Limited Time
        </span>
        <h3 className="text-white text-xl font-bold mt-1">
          {title}
        </h3>
        <p className="text-white/80 text-sm mt-1">
          {subtitle}
        </p>
        <div className="flex items-center gap-1 mt-3 text-[#FFD100] font-semibold text-sm">
          {ctaText}
          <ChevronRight className="w-4 h-4" />
        </div>
      </div>
      
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 right-8 w-20 h-20 bg-white/5 rounded-full translate-y-1/2" />
    </Link>
  );
}