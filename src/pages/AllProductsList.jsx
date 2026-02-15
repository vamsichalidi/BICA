import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import TopHeader from '@/components/navigation/TopHeader';
import { Loader2 } from 'lucide-react';

export default function AllProductsList() {
  const { data: products = [], isLoading } = useQuery({
    queryKey: ['allProductsList'],
    queryFn: async () => {
      // Query Product table with NO filters
      const result = await base44.entities.Product.list();
      return result;
    }
  });

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title="All Products" showBack={false} showLogo={true} showVehicleSwitch={false} />

      <div className="px-4 lg:px-6 py-6 max-w-7xl mx-auto">
        {/* Count Summary */}
        <div className="bg-white rounded-xl p-6 shadow-sm mb-6 border-l-4 border-[#003A70]">
          <p className="text-lg font-bold text-[#003A70]">
            Total products found: <span className="text-3xl">{products.length}</span>
          </p>
        </div>

        {/* Products List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12 bg-white rounded-xl">
            <Loader2 className="w-8 h-8 animate-spin text-[#003A70] mr-2" />
            <span className="text-[#6B6B6B]">Loading...</span>
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center">
            <p className="text-[#6B6B6B] font-semibold">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((product) => (
              <div key={product.id} className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                <h3 className="font-semibold text-[#1A1A1A] mb-2 line-clamp-2">{product.name}</h3>
                <div className="space-y-1 text-sm text-[#6B6B6B]">
                  <p><span className="font-medium">Code:</span> {product.product_code}</p>
                  <p><span className="font-medium">Price:</span> {product.price ? `₹${product.price.toFixed(0)}` : 'NA'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}