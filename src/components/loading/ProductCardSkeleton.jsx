import React from 'react';

export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-xl p-4 flex gap-4 animate-pulse">
      {/* Image */}
      <div className="w-24 h-24 rounded-lg bg-gray-200 shrink-0" />
      {/* Content */}
      <div className="flex-1 space-y-2.5 py-1">
        <div className="h-3 bg-gray-200 rounded w-1/4" />
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-200 rounded w-1/2" />
        <div className="flex gap-2 pt-1">
          <div className="h-6 bg-gray-200 rounded w-16" />
          <div className="h-6 bg-gray-200 rounded w-10" />
        </div>
      </div>
      {/* Button */}
      <div className="shrink-0 self-center w-20 h-9 bg-gray-200 rounded-lg" />
    </div>
  );
}

export function ServiceCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl p-5 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="h-5 bg-gray-200 rounded w-24" />
        <div className="h-6 bg-gray-200 rounded-full w-16" />
      </div>
      <div className="h-7 bg-gray-200 rounded w-20 mb-4" />
      <div className="space-y-2">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="h-3 bg-gray-200 rounded w-full" />
        ))}
      </div>
      <div className="mt-5 h-10 bg-gray-200 rounded-xl w-full" />
    </div>
  );
}

export function CategoryCardSkeleton() {
  return (
    <div className="bg-white rounded-xl p-3 animate-pulse flex flex-col items-center gap-2">
      <div className="w-12 h-12 rounded-full bg-gray-200" />
      <div className="h-3 bg-gray-200 rounded w-16" />
    </div>
  );
}

export default ProductCardSkeleton;