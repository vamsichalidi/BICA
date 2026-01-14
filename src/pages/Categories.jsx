import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ChevronRight, Disc, Battery, Cog, Wind, Lightbulb, Droplet, ThermometerSun, Car, Radio, Wrench, Shield, Gauge, Snowflake, Sparkles, Luggage, Tag } from 'lucide-react';
import TopHeader from '@/components/navigation/TopHeader';
import SearchBar from '@/components/search/SearchBar';

const iconMap = {
  'Disc': Disc,
  'Battery': Battery,
  'Cog': Cog,
  'Wind': Wind,
  'Lightbulb': Lightbulb,
  'Droplet': Droplet,
  'ThermometerSun': ThermometerSun,
  'Car': Car,
  'Radio': Radio,
  'Wrench': Wrench,
  'Shield': Shield,
  'Gauge': Gauge,
  'Snowflake': Snowflake,
  'Sparkles': Sparkles,
  'Luggage': Luggage,
  'Tag': Tag,
};

const MOCK_CATEGORIES = [
    { id: '0', name: 'Service Combo', icon: 'Wrench', slug: 'service-combo', description: 'Complete service packages' },
    { id: '1', name: 'Brakes', icon: 'Disc', slug: 'brakes', description: 'Pads, discs, calipers & more' },
    { id: '2', name: 'Batteries', icon: 'Battery', slug: 'batteries', description: 'Car batteries & accessories' },
    { id: '3', name: 'Engine Parts', icon: 'Cog', slug: 'engine', description: 'Belts, gaskets, sensors' },
    { id: '4', name: 'Filters', icon: 'Wind', slug: 'filters', description: 'Air, oil, fuel & cabin filters' },
    { id: '5', name: 'Lighting', icon: 'Lightbulb', slug: 'lighting', description: 'Headlights, bulbs, LEDs' },
    { id: '6', name: 'Oils & Fluids', icon: 'Droplet', slug: 'oils-fluids', description: 'Engine oil, coolant, brake fluid' },
    { id: '7', name: 'Cooling System', icon: 'ThermometerSun', slug: 'cooling', description: 'Radiators, fans, thermostats' },
    { id: '8', name: 'Suspension', icon: 'Car', slug: 'suspension', description: 'Shocks, springs, bushings' },
    { id: '9', name: 'Electrical', icon: 'Radio', slug: 'electrical', description: 'Starters, alternators, wiring' },
    { id: '10', name: 'Service Parts', icon: 'Wrench', slug: 'service', description: 'Service kits & consumables' },
    { id: '11', name: 'Body & Exterior', icon: 'Shield', slug: 'body', description: 'Mirrors, wipers, panels' },
    { id: '12', name: 'Exhaust', icon: 'Gauge', slug: 'exhaust', description: 'Catalysts, mufflers, pipes' },
  ];

export default function Categories() {
  const vehicleType = localStorage.getItem('vehicleType') || 'car';

  const { data: categories = MOCK_CATEGORIES } = useQuery({
    queryKey: ['allCategories', vehicleType],
    queryFn: () => base44.entities.Category.filter({ vehicle_type: vehicleType }),
    initialData: MOCK_CATEGORIES,
  });

  // Categories that should only appear as subcategories, not top-level
  const subcategoryOnlySlugs = [
    'service', 'brakes', 'engine', 'suspension', 'transmission',
    'cooling', 'electrical', 'lighting', 'body', 'exhaust', 'oils-fluids'
  ];

  const displayCategories = (categories.length > 0 ? categories : MOCK_CATEGORIES)
    .filter(c => !c.parent_id && !subcategoryOnlySlugs.includes(c.slug))
    .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title="Categories" showBack={false} />
      
      {/* Search */}
      <div className="bg-[#003A70] px-4 pb-5 pt-2">
        <SearchBar placeholder="Search categories..." />
      </div>

      <div className="px-4 py-5">
        {/* Service Combo - Full Width Featured */}
        {displayCategories.find(c => c.slug === 'service-combo') && (
          <Link
            to={createPageUrl('ProductListing') + `?category=${displayCategories.find(c => c.slug === 'service-combo').id}`}
            className="bg-gradient-to-r from-[#003A70] to-[#0052a3] rounded-xl p-6 flex items-center justify-between hover:shadow-lg transition-all mb-4"
          >
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-[#FFD100] flex items-center justify-center">
                <Wrench className="w-8 h-8 text-[#003A70]" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white mb-1">Service Combo</h3>
                <p className="text-sm text-white/80">Complete service packages</p>
              </div>
            </div>
            <ChevronRight className="w-6 h-6 text-white" />
          </Link>
        )}

        {/* Categories Grid - 3 columns */}
        <div className="grid grid-cols-3 gap-3">
          {displayCategories.filter(c => c.slug !== 'service-combo').map((category) => {
            const Icon = iconMap[category.icon] || Cog;
            return (
              <Link
                key={category.id}
                to={createPageUrl('SubCategories') + `?category=${category.id}`}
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