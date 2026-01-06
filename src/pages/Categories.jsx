import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ChevronRight, Disc, Battery, Cog, Wind, Lightbulb, Droplet, ThermometerSun, Car, Radio, Wrench, Shield, Gauge, Link as LinkIcon, Circle } from 'lucide-react';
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
  'Link': LinkIcon,
  'Circle': Circle,
};

const CAR_CATEGORIES = [
  { id: 'service-combo-car', name: 'Service Combo', icon: 'Wrench', slug: 'service-combo', description: 'Complete service packages', isServiceCombo: true },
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
];

const BIKE_CATEGORIES = [
  { id: 'service-combo-bike', name: 'Service Combo', icon: 'Wrench', slug: 'service-combo', description: 'Complete service packages', isServiceCombo: true },
  { id: 'b1', name: 'Brakes', icon: 'Disc', slug: 'brakes', description: 'Pads, discs, calipers & more' },
  { id: 'b2', name: 'Batteries', icon: 'Battery', slug: 'batteries', description: 'Bike batteries & accessories' },
  { id: 'b3', name: 'Engine Parts', icon: 'Cog', slug: 'engine', description: 'Belts, gaskets, sensors' },
  { id: 'b4', name: 'Chains & Sprockets', icon: 'Link', slug: 'chains', description: 'Drive chains, sprockets' },
  { id: 'b5', name: 'Tyres', icon: 'Circle', slug: 'tyres', description: 'Bike tyres & tubes' },
  { id: 'b6', name: 'Oils & Fluids', icon: 'Droplet', slug: 'oils-fluids', description: 'Engine oil, coolant, brake fluid' },
  { id: 'b7', name: 'Lighting', icon: 'Lightbulb', slug: 'lighting', description: 'Headlights, bulbs, indicators' },
  { id: 'b8', name: 'Electrical', icon: 'Radio', slug: 'electrical', description: 'Starters, CDI, wiring' },
  { id: 'b9', name: 'Filters', icon: 'Wind', slug: 'filters', description: 'Air & oil filters' },
  { id: 'b10', name: 'Body Parts', icon: 'Shield', slug: 'body', description: 'Fairings, mirrors, panels' },
  { id: 'b11', name: 'Exhaust', icon: 'Gauge', slug: 'exhaust', description: 'Silencers, pipes' },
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
                {/* Service Combo - Featured Category */}
                <Link
                  to={createPageUrl('SubCategories') + `?category=service-combo-${vehicleType}`}
                  className="block bg-[#FFD100] rounded-xl p-4 mb-5 hover:shadow-lg transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-[#003A70] flex items-center justify-center">
                      <Wrench className="w-8 h-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-[#003A70]">Service Combo</h3>
                      <p className="text-sm text-[#003A70]/70">
                        Complete service packages for your {vehicleType === 'bike' ? 'bike' : 'car'}
                      </p>
                    </div>
                    <ChevronRight className="w-6 h-6 text-[#003A70]" />
                  </div>
                </Link>

                {/* Categories Grid - 3 columns */}
                <div className="grid grid-cols-3 gap-3">
                  {displayCategories.filter(c => !c.isServiceCombo).map((category) => {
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