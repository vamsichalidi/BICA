import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ChevronRight, Disc, Battery, Cog, Wind, Lightbulb, Droplet, ThermometerSun, Car, Radio, Wrench, Shield, Gauge, Snowflake, Sparkles, Luggage, Tag } from 'lucide-react';
import TopHeader from '@/components/navigation/TopHeader';
import SearchBar from '@/components/search/SearchBar';
import VehicleRequiredDialog from '@/components/vehicle/VehicleRequiredDialog';
import { useVehicle } from '@/components/vehicle/VehicleContext';
import { CategoryCardSkeleton } from '@/components/loading/ProductCardSkeleton';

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

export default function Categories() {
  const vehicleType = localStorage.getItem('vehicleType') || 'car';
  const { selectedVehicle } = useVehicle();
  const [showVehicleDialog, setShowVehicleDialog] = useState(false);

  const { data: categories = [], isLoading: loadingCategories } = useQuery({
    queryKey: ['allCategories', vehicleType],
    queryFn: () => base44.entities.Category.filter({ vehicle_type: vehicleType }),
  });

  // Only show top-level categories (those without a parent_id)
  const displayCategories = categories
    .filter(c => !c.parent_id)
    .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

  const handleCategoryClick = (category, e) => {
    // Special handling: Service Parts should navigate to ServiceParts page
    if (category.slug === 'service-parts-car' || category.slug === 'service-parts-bike') {
      e.preventDefault();
      if (!selectedVehicle) {
        setShowVehicleDialog(true);
        return;
      }
      window.location.href = createPageUrl('ServiceParts');
      return;
    }

    // Check if any subcategories exist for this category
    const hasSubcategories = categories.some(c => c.parent_id === category.id);

    if (hasSubcategories) {
      // Parent category - check if any subcategory requires vehicle
      const subcategories = categories.filter(c => c.parent_id === category.id);
      const hasServiceParts = subcategories.some(sub => sub.name === 'Service Parts');

      if (hasServiceParts && !selectedVehicle) {
        e.preventDefault();
        setShowVehicleDialog(true);
        return;
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title="Categories" showBack={true} />

      {/* Search */}
      <div className="bg-[#003A70] px-4 lg:px-6 pb-5 pt-2">
        <div className="max-w-2xl mx-auto">
          <SearchBar placeholder="Search categories..." />
        </div>
      </div>

      <div className="px-4 lg:px-6 py-5 max-w-7xl mx-auto">
        {/* Service Combo - Full Width Featured */}
        {displayCategories.find(c => c.slug === 'service-combo' || c.slug === 'BICA-Service-Plans') && (() => {
          const sc = displayCategories.find(c => c.slug === 'service-combo' || c.slug === 'BICA-Service-Plans');
          return (
            <Link
              to={createPageUrl('ProductListing') + `?category=${sc.id}`}
              className="bg-gradient-to-r from-[#003A70] to-[#0052a3] rounded-xl p-6 flex items-center justify-between hover:shadow-lg transition-all mb-4"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-[#FFD100] flex items-center justify-center">
                  <Wrench className="w-8 h-8 text-[#003A70]" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">{sc.name}</h3>
                  <p className="text-sm text-white/80">{sc.description || 'Complete service plans for your vehicle'}</p>
                </div>
              </div>
              <ChevronRight className="w-6 h-6 text-white" />
            </Link>
          );
        })()}

        {/* Categories Grid - Responsive */}
        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {loadingCategories
            ? [...Array(9)].map((_, i) => <CategoryCardSkeleton key={i} />)
            : displayCategories.filter(c => c.slug !== 'service-combo').map((category) => {
                const Icon = iconMap[category.icon] || Cog;
                return (
                  <Link
                    key={category.id}
                    to={(category.slug === 'service-parts-car' || category.slug === 'service-parts-bike') 
                      ? createPageUrl('ServiceParts')
                      : createPageUrl('SubCategories') + `?slug=${category.slug}`}
                    onClick={(e) => handleCategoryClick(category, e)}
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
              })
          }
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

      {/* Vehicle Required Dialog */}
      <VehicleRequiredDialog 
        open={showVehicleDialog} 
        onOpenChange={setShowVehicleDialog}
      />
    </div>
  );
}