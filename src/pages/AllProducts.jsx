import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import TopHeader from '@/components/navigation/TopHeader';
import { Package, Loader2 } from 'lucide-react';

export default function AllProducts() {
  const urlParams = new URLSearchParams(window.location.search);
  const debug = urlParams.get('debug') === '1';

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['allProducts'],
    queryFn: async () => {
      console.log('🔍 DIAGNOSTIC: AllProducts Page');
      const result = await base44.entities.Product.list('-updated_date');
      console.log('Query: SELECT * FROM Product (with all filters removed)');
      console.log('Total results:', result.length);
      return result;
    }
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['allCategories'],
    queryFn: () => base44.entities.Category.list()
  });

  const getCategoryName = (categoryId) => {
    return categories.find(c => c.id === categoryId)?.name || '-';
  };

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title="All Products" showBack={true} />

      <div className="px-4 lg:px-6 py-6 max-w-7xl mx-auto">
        {/* Debug Info */}
        {debug && (
          <div className="mb-6 bg-yellow-50 border border-yellow-300 rounded-lg p-4">
            <p className="text-xs font-semibold text-yellow-900">🐛 DEBUG MODE</p>
            <p className="text-sm text-yellow-800 mt-1">
              Total Products in Database: <strong>{products.length}</strong>
            </p>
          </div>
        )}

        {/* Summary Card */}
        <div className="mb-6 bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#1A1A1A] mb-2">Product Database Summary</h2>
          <p className="text-[#6B6B6B]">Total products: <strong>{products.length}</strong></p>
          <p className="text-sm text-[#6B6B6B] mt-2">This page lists all products from the Product table, regardless of price, images, or stock status.</p>
        </div>

        {/* Products Table */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12 bg-white rounded-xl">
            <Loader2 className="w-8 h-8 animate-spin text-[#003A70] mr-2" />
            <span className="text-[#6B6B6B]">Loading products...</span>
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center">
            <Package className="w-12 h-12 text-[#6B6B6B] mx-auto mb-3" />
            <p className="text-[#6B6B6B]">No products found in database</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F4F4F4] border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-[#1A1A1A]">ID</th>
                    <th className="px-4 py-3 text-left font-semibold text-[#1A1A1A]">Name</th>
                    <th className="px-4 py-3 text-left font-semibold text-[#1A1A1A]">Product Code</th>
                    <th className="px-4 py-3 text-left font-semibold text-[#1A1A1A]">Category</th>
                    <th className="px-4 py-3 text-left font-semibold text-[#1A1A1A]">Price</th>
                    <th className="px-4 py-3 text-left font-semibold text-[#1A1A1A]">Stock</th>
                    <th className="px-4 py-3 text-left font-semibold text-[#1A1A1A]">Image</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product, idx) => (
                    <tr key={product.id} className="border-b border-gray-100 hover:bg-[#F4F4F4] transition-colors">
                      <td className="px-4 py-3 text-[#6B6B6B] font-mono text-xs">{idx + 1}</td>
                      <td className="px-4 py-3 font-semibold text-[#1A1A1A]">{product.name}</td>
                      <td className="px-4 py-3 text-[#6B6B6B] font-mono text-xs">{product.product_code}</td>
                      <td className="px-4 py-3 text-[#6B6B6B]">{getCategoryName(product.category_id)}</td>
                      <td className="px-4 py-3 text-[#1A1A1A] font-semibold">
                        {product.price ? `₹${product.price.toFixed(0)}` : <span className="text-[#FF6B6B]">Not set</span>}
                      </td>
                      <td className="px-4 py-3 text-[#6B6B6B]">
                        {product.stock_quantity !== undefined ? product.stock_quantity : '-'}
                      </td>
                      <td className="px-4 py-3">
                        {product.image_url ? (
                          <span className="text-green-600 text-xs font-semibold">✓ Yes</span>
                        ) : (
                          <span className="text-[#FF6B6B] text-xs font-semibold">✗ No</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}