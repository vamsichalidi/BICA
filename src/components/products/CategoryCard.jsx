import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Cog, Car, Battery, Gauge, Lightbulb, Wrench, Droplet, Snowflake, Sparkles, Plane, Tag, Bike, Box } from 'lucide-react';

const iconMap = {
  'Cog': Cog,
  'Car': Car,
  'Battery': Battery,
  'Gauge': Gauge,
  'Lightbulb': Lightbulb,
  'Wrench': Wrench,
  'Droplet': Droplet,
  'Snowflake': Snowflake,
  'Sparkles': Sparkles,
  'Plane': Plane,
  'Tag': Tag,
  'Bike': Bike,
  'Box': Box,
};

export default function CategoryCard({ category, size = 'default', vehicleType = 'car' }) {
  const Icon = iconMap[category.icon] || Box;
  
  const sizeClasses = {
    small: 'p-3',
    default: 'p-4',
    large: 'p-6'
  };

  const iconSizes = {
    small: 'w-6 h-6',
    default: 'w-8 h-8',
    large: 'w-10 h-10'
  };

  return (
    <Link
      to={createPageUrl('ProductListing') + `?category=${category.id}&type=${vehicleType}`}
      className="flex flex-col items-center justify-center rounded-xl border hover:shadow-md transition-all group bg-white border-gray-100 hover:border-[#003A70]"
    >
      <div className={`flex flex-col items-center justify-center ${sizeClasses[size]} w-full`}>
        <div className="w-14 h-14 rounded-full flex items-center justify-center mb-2 transition-colors bg-[#F4F4F4] group-hover:bg-[#003A70]/10">
          <Icon className={`${iconSizes[size]} text-[#003A70]`} />
        </div>
        <span className="text-xs font-medium text-center leading-tight line-clamp-2 text-[#1A1A1A]">
          {category.name}
        </span>
      </div>
    </Link>
  );
}