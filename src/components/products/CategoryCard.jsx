import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Disc, Car, Battery, Gauge, Lightbulb, Wrench, Cog, Wind, Droplet, ThermometerSun, Radio, Shield, Box, Link as LinkIcon, Circle } from 'lucide-react';

const iconMap = {
  'Disc': Disc,
  'Car': Car,
  'Battery': Battery,
  'Gauge': Gauge,
  'Lightbulb': Lightbulb,
  'Wrench': Wrench,
  'Cog': Cog,
  'Wind': Wind,
  'Droplet': Droplet,
  'ThermometerSun': ThermometerSun,
  'Radio': Radio,
  'Shield': Shield,
  'Box': Box,
  'Link': LinkIcon,
  'Circle': Circle,
};

export default function CategoryCard({ category, size = 'default' }) {
  const Icon = iconMap[category.icon] || Box;
  const isServiceCombo = category.isServiceCombo;
  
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
      to={createPageUrl('SubCategories') + `?category=${category.id}`}
      className={`flex flex-col items-center justify-center rounded-xl border hover:shadow-md transition-all group ${
        isServiceCombo 
          ? 'bg-[#FFD100] border-[#FFD100] hover:border-[#003A70]' 
          : 'bg-white border-gray-100 hover:border-[#003A70]'
      }`}
    >
      <div className={`flex flex-col items-center justify-center ${sizeClasses[size]} w-full`}>
        <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-2 transition-colors ${
          isServiceCombo 
            ? 'bg-[#003A70]' 
            : 'bg-[#F4F4F4] group-hover:bg-[#003A70]/10'
        }`}>
          <Icon className={`${iconSizes[size]} ${isServiceCombo ? 'text-white' : 'text-[#003A70]'}`} />
        </div>
        <span className={`text-xs font-medium text-center leading-tight line-clamp-2 ${
          isServiceCombo ? 'text-[#003A70] font-semibold' : 'text-[#1A1A1A]'
        }`}>
          {category.name}
        </span>
      </div>
    </Link>
  );
}