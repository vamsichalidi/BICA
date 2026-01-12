import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ChevronRight, Cog, Battery, Droplet, Sparkles, Lightbulb, Snowflake, Car, Wrench, Plane, Gauge, Tag, Bike, Shield, Circle } from 'lucide-react';
import TopHeader from '@/components/navigation/TopHeader';
import SearchBar from '@/components/search/SearchBar';

const iconMap = {
  'Cog': Cog,
  'Battery': Battery,
  'Droplet': Droplet,
  'Sparkles': Sparkles,
  'Lightbulb': Lightbulb,
  'Snowflake': Snowflake,
  'Car': Car,
  'Wrench': Wrench,
  'Plane': Plane,
  'Gauge': Gauge,
  'Tag': Tag,
  'Bike': Bike,
  'Shield': Shield,
  'Circle': Circle,
};

const CAR_CATEGORIES = [
  { id: 'car-parts', name: 'Car Parts', icon: 'Cog', slug: 'car-parts', description: 'Brake pads, filters & more' },
  { id: 'batteries', name: 'Batteries', icon: 'Battery', slug: 'batteries', description: 'Car batteries & accessories' },
  { id: 'oils', name: 'Oils', icon: 'Droplet', slug: 'oils', description: 'Engine oil, transmission fluid' },
  { id: 'wiper-blades', name: 'Wiper Blades', icon: 'Sparkles', slug: 'wiper-blades', description: 'Front & rear wipers' },
  { id: 'bulbs', name: 'Bulbs', icon: 'Lightbulb', slug: 'bulbs', description: 'Headlights, indicators, LEDs' },
  { id: 'winter', name: 'Winter', icon: 'Snowflake', slug: 'winter', description: 'Antifreeze, de-icers, mats' },
  { id: 'accessories-care', name: 'Accessories & Care', icon: 'Car', slug: 'accessories-care', description: 'Cleaning, polish, accessories' },
  { id: 'tools', name: 'Tools', icon: 'Wrench', slug: 'tools', description: 'Workshop & garage tools' },
  { id: 'travel-touring', name: 'Travel & Touring', icon: 'Plane', slug: 'travel-touring', description: 'Roof boxes, carriers, camping' },
  { id: 'performance', name: 'Performance', icon: 'Gauge', slug: 'performance', description: 'Upgrades & tuning parts' },
  { id: 'clearance', name: 'Clearance', icon: 'Tag', slug: 'clearance', description: 'Special offers & deals' },
];

const BIKE_CATEGORIES = [
  { id: 'bike-parts', name: 'Bike Parts', icon: 'Cog', slug: 'bike-parts', description: 'Brake pads, chains & more' },
  { id: 'batteries', name: 'Batteries', icon: 'Battery', slug: 'batteries', description: 'Bike batteries & accessories' },
  { id: 'oils', name: 'Oils', icon: 'Droplet', slug: 'oils', description: 'Engine oil, chain lube' },
  { id: 'bulbs', name: 'Bulbs', icon: 'Lightbulb', slug: 'bulbs', description: 'Headlights, indicators' },
  { id: 'accessories', name: 'Accessories', icon: 'Bike', slug: 'accessories', description: 'Helmets, gloves, gear' },
  { id: 'tools', name: 'Tools', icon: 'Wrench', slug: 'tools', description: 'Workshop & repair tools' },
  { id: 'performance', name: 'Performance', icon: 'Gauge', slug: 'performance', description: 'Upgrades & tuning' },
  { id: 'clearance', name: 'Clearance', icon: 'Tag', slug: 'clearance', description: 'Special offers & deals' },
];

export default function Categories() {
  const vehicleType = localStorage.getItem('selectedVehicleType') || 'car';
  const MOCK_CATEGORIES = vehicleType === 'bike' ? BIKE_CATEGORIES : CAR_CATEGORIES;

  const { data: categories = MOCK_CATEGORIES } = useQuery({
    queryKey: ['allCategories', vehicleType],
    queryFn: () => base44.entities.Category.filter({ parent_id: null }),
    initialData: MOCK_CATEGORIES,
  });

  const displayCategories = categories.length > 0 ? categories : MOCK_CATEGORIES;

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title="Categories" showBack={false} />
      
      {/* Search */}
      <div className="bg-[#003A70] px-4 pb-5 pt-2">
        <SearchBar placeholder="Search categories..." />
      </div>

      <div className="px-4 py-5">
                {/* Categories Grid - 3 columns */}
                <div className="grid grid-cols-3 gap-3">
                  {displayCategories.map((category) => {
                    const Icon = iconMap[category.icon] || Cog;
                    return (
                      <Link
                        key={category.id}
                        to={createPageUrl('ProductListing') + `?category=${category.id}&type=${vehicleType}`}
                        className="bg-white rounded-xl p-4 flex flex-col items-center text-center hover:shadow-md transition-all group border border-gray-100 hover:border-[#003A70]"
                      >
                        <div className="w-14 h-14 rounded-full bg-[#F4F4F4] group-hover:bg-[#003A70]/10 flex items-center justify-center mb-3 transition-colors">
                          <Icon className="w-7 h-7 text-[#003A70]" />
                        </div>
                        <h3 className="text-sm font-semibold text-[#1A1A1A] leading-tight">
                          {category.name}
                        </h3>
                      </Link>
                    );
                  })}
                </div>

        {/* All Products Link */}
        <Link
          to={createPageUrl('ProductListing')}
          className="mt-6 flex items-center justify-between bg-white rounded-xl p-4 hover:shadow-md transition-all border border-gray-100"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#FFD100] flex items-center justify-center">
              <Cog className="w-5 h-5 text-[#003A70]" />
            </div>
            <span className="font-semibold text-[#1A1A1A]">Browse All Products</span>
          </div>
          <ChevronRight className="w-5 h-5 text-[#6B6B6B]" />
        </Link>
      </div>
    </div>
  );
}