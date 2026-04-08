import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Settings, Car, Bike, Zap, Lightbulb, Wrench, Droplets, Wind, Package, Grid } from 'lucide-react';
import AppHeader from '@/components/app/AppHeader';

// Map icon names stored in DB to Lucide components
const ICON_MAP = {
  Settings, Car, Bike, Zap, Lightbulb, Wrench, Droplets, Wind, Package, Grid,
};

const DEFAULT_ICON = Grid;

// Fallback static categories if DB has none
const STATIC_CATEGORIES = [
  { id: 'service-parts',      name: 'Service Parts',      icon: 'Settings', slug: 'service-parts' },
  { id: 'car-service-plans',  name: 'Car Service Plans',  icon: 'Car',      slug: 'car-service-plans' },
  { id: 'bike-service-plans', name: 'Bike Service Plans', icon: 'Bike',     slug: 'bike-service-plans' },
  { id: 'batteries',          name: 'Batteries',          icon: 'Zap',      slug: 'batteries' },
  { id: 'bulbs',              name: 'Bulbs',               icon: 'Lightbulb', slug: 'bulbs' },
  { id: 'tools',              name: 'Tools',               icon: 'Wrench',   slug: 'tools' },
  { id: 'oils',               name: 'Oils & Fluids',       icon: 'Droplets', slug: 'oils' },
  { id: 'bike-parts',         name: 'Bike Parts',          icon: 'Wind',     slug: 'bike-parts' },
  { id: 'tyres',              name: 'Tyres',               icon: 'Package',  slug: 'tyres' },
];

export default function AppCategories() {
  const navigate = useNavigate();

  // Load top-level categories (no parent) from DB
  const { data: dbCategories = [], isLoading } = useQuery({
    queryKey: ['app-categories'],
    queryFn: () => base44.entities.Category.list('-display_order', 50),
  });

  // Use DB categories if available, otherwise static fallback
  const topLevel = dbCategories.filter(c => !c.parent_id);
  const categories = topLevel.length > 0 ? topLevel : STATIC_CATEGORIES;

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <AppHeader title="Categories" showBack showSearch />

      <div className="px-4 pt-5 pb-10">
        <h2 className="text-[#1A1A1A] font-extrabold text-base mb-4">Shop by Category</h2>

        {isLoading ? (
          <div className="grid grid-cols-3 gap-3">
            {[...Array(9)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-4 flex flex-col items-center gap-2.5 animate-pulse">
                <div className="w-12 h-12 rounded-xl bg-gray-200" />
                <div className="h-3 bg-gray-200 rounded w-3/4" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {categories.map((cat) => {
              const Icon = ICON_MAP[cat.icon] || DEFAULT_ICON;
              const slug = cat.slug || cat.id;
              return (
                <button
                  key={cat.id || cat.slug}
                  onClick={() => navigate(`/app/products/${slug}`, { state: { categoryId: cat.id, categoryName: cat.name } })}
                  className="bg-white rounded-2xl p-4 flex flex-col items-center gap-2.5 shadow-sm active:scale-[0.97] transition-transform"
                >
                  {cat.image_url ? (
                    <img src={cat.image_url} alt={cat.name} className="w-12 h-12 rounded-xl object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-[#003A70]/8 flex items-center justify-center">
                      <Icon size={20} color="#003A70" strokeWidth={1.8} />
                    </div>
                  )}
                  <span className="text-[11px] font-semibold text-[#1A1A1A] text-center leading-tight">{cat.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}