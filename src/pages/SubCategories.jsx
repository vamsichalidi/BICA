import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ChevronRight } from 'lucide-react';
import TopHeader from '@/components/navigation/TopHeader';
import Breadcrumb from '@/components/ui/Breadcrumb';

const MOCK_SUBCATEGORIES = {
  '1': [
    { id: 's1', name: 'Brake Pads', slug: 'brake-pads' },
    { id: 's2', name: 'Brake Discs', slug: 'brake-discs' },
    { id: 's3', name: 'Brake Calipers', slug: 'brake-calipers' },
    { id: 's4', name: 'Brake Drums', slug: 'brake-drums' },
    { id: 's5', name: 'Brake Hoses', slug: 'brake-hoses' },
    { id: 's6', name: 'Brake Shoes', slug: 'brake-shoes' },
  ],
  '2': [
    { id: 's7', name: 'Car Batteries', slug: 'car-batteries' },
    { id: 's8', name: 'Battery Chargers', slug: 'battery-chargers' },
    { id: 's9', name: 'Jump Starters', slug: 'jump-starters' },
  ],
  '3': [
    { id: 's10', name: 'Timing Belts', slug: 'timing-belts' },
    { id: 's11', name: 'Gaskets', slug: 'gaskets' },
    { id: 's12', name: 'Engine Sensors', slug: 'engine-sensors' },
    { id: 's13', name: 'Spark Plugs', slug: 'spark-plugs' },
    { id: 's14', name: 'Engine Mounts', slug: 'engine-mounts' },
  ],
};

const CATEGORY_NAMES = {
  '1': 'Brakes',
  '2': 'Batteries',
  '3': 'Engine Parts',
  '4': 'Filters',
  '5': 'Lighting',
  '6': 'Oils & Fluids',
  '7': 'Cooling System',
  '8': 'Suspension',
  '9': 'Electrical',
};

export default function SubCategories() {
  const urlParams = new URLSearchParams(window.location.search);
  const categoryId = urlParams.get('category') || '1';

  const { data: category } = useQuery({
    queryKey: ['category', categoryId],
    queryFn: async () => {
      const categories = await base44.entities.Category.filter({ id: categoryId });
      return categories[0] || { id: categoryId, name: CATEGORY_NAMES[categoryId] || 'Category' };
    },
  });

  const { data: subCategories = MOCK_SUBCATEGORIES[categoryId] || [] } = useQuery({
    queryKey: ['subCategories', categoryId],
    queryFn: () => base44.entities.Category.filter({ parent_id: categoryId }),
    initialData: MOCK_SUBCATEGORIES[categoryId] || [],
  });

  const categoryName = category?.name || CATEGORY_NAMES[categoryId] || 'Category';
  const displaySubCategories = subCategories.length > 0 ? subCategories : MOCK_SUBCATEGORIES[categoryId] || [];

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
        <div className="bg-white rounded-xl overflow-hidden">
          {displaySubCategories.map((subCategory, index) => (
            <Link
              key={subCategory.id}
              to={createPageUrl('ProductListing') + `?category=${categoryId}&subcategory=${subCategory.id}`}
              className={`flex items-center justify-between p-4 hover:bg-[#F4F4F4] transition-colors ${
                index !== displaySubCategories.length - 1 ? 'border-b border-gray-100' : ''
              }`}
            >
              <span className="text-[#1A1A1A] font-medium">{subCategory.name}</span>
              <ChevronRight className="w-5 h-5 text-[#6B6B6B]" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}