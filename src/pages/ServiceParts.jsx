import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ChevronRight, Car } from 'lucide-react';
import TopHeader from '@/components/navigation/TopHeader';
import { useVehicle } from '@/components/vehicle/VehicleContext';
import { Button } from '@/components/ui/button';

export default function ServiceParts() {
  const navigate = useNavigate();
  const { selectedVehicle } = useVehicle();
  const vehicleType = localStorage.getItem('vehicleType') || 'car';

  const { data: servicePartsCategory } = useQuery({
    queryKey: ['servicePartsCategory', vehicleType],
    queryFn: async () => {
      const categories = await base44.entities.Category.filter({ 
        slug: `service-parts-${vehicleType}`,
        vehicle_type: vehicleType 
      });
      return categories?.[0] || null;
    }
  });

  const { data: subCategories = [] } = useQuery({
    queryKey: ['servicePartsSubcategories', servicePartsCategory?.id],
    queryFn: async () => {
      if (!servicePartsCategory?.id) return [];
      const subs = await base44.entities.Category.filter({ 
        parent_id: servicePartsCategory.id 
      });
      return subs.sort((a, b) => (a.display_order || 0) - (b.display_order || 0));
    },
    enabled: !!servicePartsCategory?.id
  });

  // Define images for each subcategory
  const categoryImages = {
    'brake-discs': 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=400&h=400&fit=crop',
    'brake-pads': 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop',
    'air-filters': 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=400&h=400&fit=crop',
    'fuel-filters': 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop',
    'oil-filters': 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=400&h=400&fit=crop',
    'pollen-filters': 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=400&h=400&fit=crop',
    'spark-plugs': 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop',
    'glow-plugs': 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop',
    'brake-discs-service': 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=400&h=400&fit=crop',
    'brake-pads-service': 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop',
    'air-filters-service': 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=400&h=400&fit=crop',
    'fuel-filters-service': 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop',
    'oil-filters-service': 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=400&h=400&fit=crop',
    'pollen-filters-service': 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=400&h=400&fit=crop',
    'spark-plugs-service': 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop',
    'glow-plugs-service': 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop',
  };

  if (!selectedVehicle) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="Service Parts" showBack={true} />
        <div className="flex items-center justify-center min-h-[70vh] px-4">
          <div className="bg-white rounded-xl p-8 text-center max-w-md mx-auto shadow-lg">
            <div className="w-16 h-16 bg-[#FFD100] rounded-full flex items-center justify-center mx-auto mb-4">
              <Car className="w-8 h-8 text-[#003A70]" />
            </div>
            <h2 className="text-xl font-bold text-[#1A1A1A] mb-2">
              Enter your car registration number to see compatible parts
            </h2>
            <p className="text-sm text-[#6B6B6B] mb-6">
              We'll show you parts that fit your specific vehicle
            </p>
            <Button
              onClick={() => navigate(createPageUrl('VehicleSelection'))}
              className="w-full bg-[#003A70] hover:bg-[#002855] text-white h-12"
            >
              Enter Registration Number
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title="Service Parts" showBack={true} />

      <div className="px-4 py-5 space-y-3">
        {/* Vehicle Banner */}
        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#003A70] flex items-center justify-center">
              <Car className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-[#6B6B6B]">Selected Vehicle</p>
              <p className="text-sm font-semibold text-[#1A1A1A]">
                {selectedVehicle.make} {selectedVehicle.model} ({selectedVehicle.year})
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(createPageUrl('VehicleSelection'))}
              className="text-xs"
            >
              Change
            </Button>
          </div>
        </div>

        {/* Service Parts Categories */}
        <div className="space-y-3 mt-5">
          {subCategories.map((category) => {
            const imageUrl = categoryImages[category.slug] || 'https://via.placeholder.com/400x400/003A70/FFD100?text=BICA';
            
            return (
              <Link
                key={category.id}
                to={createPageUrl('ProductListing') + `?category=${category.slug}`}
                className="bg-white rounded-xl p-4 flex items-center justify-between hover:shadow-md transition-all border border-gray-100 hover:border-[#003A70]"
              >
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-lg bg-[#F4F4F4] flex items-center justify-center overflow-hidden flex-shrink-0">
                    <img 
                      src={imageUrl}
                      alt={category.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="text-base font-semibold text-[#1A1A1A]">
                    {category.name}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-full bg-[#003A70] flex items-center justify-center flex-shrink-0">
                  <ChevronRight className="w-5 h-5 text-white" />
                </div>
              </Link>
            );
          })}
        </div>

        {subCategories.length === 0 && (
          <div className="bg-white rounded-xl p-8 text-center">
            <p className="text-[#6B6B6B]">No service parts categories available</p>
          </div>
        )}
      </div>
    </div>
  );
}