import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ChevronRight, Disc, Battery, Cog, Wind, Lightbulb, Droplet, ThermometerSun, Car, Radio, Wrench, Shield, Gauge, Snowflake, Sparkles, Luggage, Tag } from 'lucide-react';
import TopHeader from '@/components/navigation/TopHeader';
import Breadcrumb from '@/components/ui/Breadcrumb';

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

export default function SubCategories() {
  const urlParams = new URLSearchParams(window.location.search);
  const categoryId = urlParams.get('category') || '1';

  const { data: category } = useQuery({
    queryKey: ['category', categoryId],
    queryFn: async () => {
      const categories = await base44.entities.Category.filter({ id: categoryId });
      return categories[0];
    },
  });

  const { data: subCategories = [] } = useQuery({
    queryKey: ['subCategories', categoryId],
    queryFn: () => base44.entities.Category.filter({ parent_id: categoryId }),
  });

  const categoryName = category?.name || 'Category';
  const hasSubcategories = subCategories.length > 0;

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title={categoryName} showBack={true} />

      <div className="px-4">
        <Breadcrumb 
          items={[
            { label: 'Categories', href: createPageUrl('Categories') },
            { label: categoryName }
          ]}
        />
      </div>

      <div className="px-4 pb-5 space-y-3">
        {/* View All Products in Category */}
        <Link
          to={createPageUrl('ProductListing') + `?category=${categoryId}`}
          className="flex items-center justify-between bg-[#003A70] rounded-xl p-4 text-white"
        >
          <span className="font-semibold">View All {categoryName}</span>
          <ChevronRight className="w-5 h-5" />
        </Link>

        {/* Subcategories List */}
        {hasSubcategories ? (
          <div className="grid grid-cols-2 gap-3">
            {subCategories.map((subCategory) => {
              const Icon = iconMap[subCategory.icon] || Cog;
              return (
                <Link
                  key={subCategory.id}
                  to={createPageUrl('ProductListing') + `?category=${categoryId}&subcategory=${subCategory.id}`}
                  className="bg-white rounded-xl p-4 flex flex-col items-center text-center hover:shadow-md transition-all border border-gray-100 hover:border-[#003A70]"
                >
                  <div className="w-14 h-14 rounded-full bg-[#F4F4F4] hover:bg-[#003A70]/10 flex items-center justify-center mb-3 transition-colors">
                    <Icon className="w-7 h-7 text-[#003A70]" />
                  </div>
                  <h3 className="text-sm font-semibold text-[#1A1A1A] leading-tight">
                    {subCategory.name}
                  </h3>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-xl p-6 text-center">
            <p className="text-[#6B6B6B]">No subcategories available</p>
          </div>
        )}
      </div>
    </div>
  );
}