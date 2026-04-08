import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Settings, Car, Bike, Zap, Lightbulb, Wrench, Droplets, Wind, Package, Grid } from 'lucide-react';
import AppHeader from '@/components/app/AppHeader';
import { useAppVehicleType } from '@/lib/useAppVehicleType';

const ICON_MAP = { Settings, Car, Bike, Zap, Lightbulb, Wrench, Droplets, Wind, Package, Grid };
const DEFAULT_ICON = Grid;

const STATIC_CATEGORIES = [
  { id: 'service-parts',  name: 'Service Parts',  icon: 'Settings', slug: 'service-parts' },
  { id: 'batteries',      name: 'Batteries',      icon: 'Zap',      slug: 'batteries' },
  { id: 'bulbs',          name: 'Bulbs',           icon: 'Lightbulb', slug: 'bulbs' },
  { id: 'tools',          name: 'Tools',           icon: 'Wrench',   slug: 'tools' },
  { id: 'oils',           name: 'Oils & Fluids',   icon: 'Droplets', slug: 'oils' },
  { id: 'tyres',          name: 'Tyres',           icon: 'Package',  slug: 'tyres' },
  { id: 'accessories',    name: 'Accessories',     icon: 'Wind',     slug: 'accessories' },
];

function VehicleTypePicker({ onSelect }) {
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-end">
      <div className="w-full bg-white rounded-t-3xl p-6 pb-10">
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
        <p className="text-[#1A1A1A] font-extrabold text-lg text-center mb-1">Which vehicle?</p>
        <p className="text-[#6B6B6B] text-sm text-center mb-6">
          We'll show you the right products for your vehicle.
        </p>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => onSelect('car')}
            className="bg-[#003A70] rounded-2xl py-7 flex flex-col items-center gap-3 active:scale-95 transition-transform"
          >
            <Car size={36} color="white" strokeWidth={1.5} />
            <span className="text-white font-extrabold text-base">Car</span>
          </button>
          <button
            onClick={() => onSelect('bike')}
            className="bg-[#FFD100] rounded-2xl py-7 flex flex-col items-center gap-3 active:scale-95 transition-transform"
          >
            <Bike size={36} color="#003A70" strokeWidth={1.5} />
            <span className="text-[#003A70] font-extrabold text-base">Bike</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AppCategories() {
  const navigate = useNavigate();
  const { vehicleType, setVehicleType } = useAppVehicleType();
  const [showPicker, setShowPicker] = React.useState(false);

  const { data: dbCategories = [], isLoading } = useQuery({
    queryKey: ['app-categories'],
    queryFn: () => base44.entities.Category.list('-display_order', 50),
  });

  const topLevel = dbCategories.filter(c => !c.parent_id);
  const categories = topLevel.length > 0 ? topLevel : STATIC_CATEGORIES;

  const handleCategoryClick = (cat) => {
    if (!vehicleType) {
      // Store which category to open after picking vehicle type
      sessionStorage.setItem('pending_category_slug', cat.slug || cat.id);
      sessionStorage.setItem('pending_category_name', cat.name);
      sessionStorage.setItem('pending_category_id', cat.id);
      setShowPicker(true);
      return;
    }
    navigate(`/app/products/${cat.slug || cat.id}`, {
      state: { categoryId: cat.id, categoryName: cat.name },
    });
  };

  const handlePickVehicle = (type) => {
    setVehicleType(type);
    setShowPicker(false);
    // Navigate to the pending category if any
    const slug = sessionStorage.getItem('pending_category_slug');
    const name = sessionStorage.getItem('pending_category_name');
    const id = sessionStorage.getItem('pending_category_id');
    if (slug) {
      sessionStorage.removeItem('pending_category_slug');
      sessionStorage.removeItem('pending_category_name');
      sessionStorage.removeItem('pending_category_id');
      navigate(`/app/products/${slug}`, { state: { categoryId: id, categoryName: name } });
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <AppHeader title="Categories" showBack showSearch />

      {showPicker && <VehicleTypePicker onSelect={handlePickVehicle} />}

      <div className="px-4 pt-5 pb-10">

        {/* Vehicle type chip */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[#1A1A1A] font-extrabold text-base">Shop by Category</h2>
          {vehicleType ? (
            <button
              onClick={() => setShowPicker(true)}
              className="flex items-center gap-1.5 bg-[#003A70] text-white text-xs font-bold px-3 py-1.5 rounded-full"
            >
              {vehicleType === 'car' ? <Car size={12} /> : <Bike size={12} />}
              {vehicleType === 'car' ? 'Car' : 'Bike'}
              <span className="opacity-60 ml-0.5">▾</span>
            </button>
          ) : (
            <button
              onClick={() => setShowPicker(true)}
              className="text-[#003A70] text-xs font-bold border border-[#003A70]/30 px-3 py-1.5 rounded-full"
            >
              Select vehicle ▾
            </button>
          )}
        </div>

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
              return (
                <button
                  key={cat.id || cat.slug}
                  onClick={() => handleCategoryClick(cat)}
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