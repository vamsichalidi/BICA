import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings, Car, Bike, Zap, Lightbulb, Wrench, Droplets, Wind, Package } from 'lucide-react';
import AppHeader from '@/components/app/AppHeader';

const CATEGORIES = [
  { label: 'Service Parts',   Icon: Settings,  slug: 'service-parts' },
  { label: 'Car Service Plans', Icon: Car,     slug: 'car-service-plans' },
  { label: 'Bike Service Plans', Icon: Bike,   slug: 'bike-service-plans' },
  { label: 'Batteries',        Icon: Zap,      slug: 'batteries' },
  { label: 'Bulbs',            Icon: Lightbulb, slug: 'bulbs' },
  { label: 'Tools',            Icon: Wrench,   slug: 'tools' },
  { label: 'Oils & Fluids',    Icon: Droplets, slug: 'oils' },
  { label: 'Bike Parts',       Icon: Wind,     slug: 'bike-parts' },
  { label: 'Tyres',            Icon: Package,  slug: 'tyres' },
];

export default function AppCategories() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <AppHeader title="Categories" showBack showSearch />

      <div className="px-4 pt-5 pb-10">
        <h2 className="text-[#1A1A1A] font-extrabold text-base mb-4">Shop by Category</h2>
        <div className="grid grid-cols-3 gap-3">
          {CATEGORIES.map(({ label, Icon, slug }) => (
            <button
              key={slug}
              onClick={() => navigate(`/app/products/${slug}`)}
              className="bg-white rounded-2xl p-4 flex flex-col items-center gap-2.5 shadow-sm active:scale-[0.97] transition-transform"
            >
              <div className="w-12 h-12 rounded-xl bg-[#003A70]/8 flex items-center justify-center">
                <Icon size={20} color="#003A70" strokeWidth={1.8} />
              </div>
              <span className="text-[11px] font-semibold text-[#1A1A1A] text-center leading-tight">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}