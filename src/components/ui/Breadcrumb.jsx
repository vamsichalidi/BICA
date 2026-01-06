import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ChevronRight, Home } from 'lucide-react';

export default function Breadcrumb({ items }) {
  return (
    <nav className="flex items-center gap-1 text-sm overflow-x-auto py-3">
      <Link 
        to={createPageUrl('Home')} 
        className="flex items-center gap-1 text-[#6B6B6B] hover:text-[#003A70] shrink-0"
      >
        <Home className="w-4 h-4" />
      </Link>
      
      {items.map((item, index) => (
        <React.Fragment key={index}>
          <ChevronRight className="w-4 h-4 text-[#6B6B6B] shrink-0" />
          {item.href ? (
            <Link
              to={item.href}
              className="text-[#6B6B6B] hover:text-[#003A70] whitespace-nowrap"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-[#1A1A1A] font-medium whitespace-nowrap">
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}