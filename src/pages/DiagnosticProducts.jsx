import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import TopHeader from '@/components/navigation/TopHeader';
import { Loader2 } from 'lucide-react';

export default function DiagnosticProducts() {
  const { data: products = [], isLoading } = useQuery({
    queryKey: ['diagnosticAllProducts'],
    queryFn: async () => {
      console.clear();
      console.log('═══════════════════════════════════════════════════════');
      console.log('🔍 DIAGNOSTIC: Full Product Table Query');
      console.log('═══════════════════════════════════════════════════════');
      
      console.log('Executing: SELECT * FROM Product');
      console.log('Filters: NONE (all filters removed)');
      
      const result = await base44.entities.Product.list();
      
      console.log('═══════════════════════════════════════════════════════');
      console.log('✅ Query Complete');
      console.log('Total Count:', result.length);
      console.log('═══════════════════════════════════════════════════════');
      
      if (result.length > 0) {
        console.log('Sample products returned:');
        result.slice(0, 3).forEach((p, idx) => {
          console.log(`  ${idx + 1}. ${p.name} [${p.product_code}]`);
        });
      } else {
        console.warn('⚠️ NO PRODUCTS RETURNED - Check if table is empty or database connection issue');
      }
      
      return result;
    }
  });

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title="Product Diagnostic" showBack={true} />

      <div className="px-4 lg:px-6 py-6 max-w-7xl mx-auto">
        <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
          <h2 className="text-xl font-bold text-[#003A70] mb-4">Diagnostic: Full Product Table Query</h2>
          
          <div className="bg-[#F4F4F4] rounded-lg p-4 mb-4 font-mono text-sm text-[#1A1A1A]">
            <p className="text-[#003A70] font-bold mb-2">Query:</p>
            <p>SELECT * FROM Product</p>
            <p className="text-[#6B6B6B] text-xs mt-1">(All filters removed: no category, vehicle, price, status, or stock filters)</p>
          </div>

          <div className="space-y-2 mb-6">
            <p className="text-[#6B6B6B]">
              <strong>Total Count:</strong> <span className="text-2xl font-bold text-[#003A70]">{products.length}</span>
            </p>
            <p className="text-sm text-[#6B6B6B]">
              {products.length > 0 
                ? '✅ Products are in database and queryable' 
                : '❌ No products found - check database connection'}
            </p>
          </div>

          <p className="text-xs text-[#6B6B6B] mb-4">
            📋 Check browser console (F12) for detailed diagnostic logs
          </p>
        </div>

        {/* Products List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12 bg-white rounded-xl">
            <Loader2 className="w-8 h-8 animate-spin text-[#003A70] mr-2" />
            <span className="text-[#6B6B6B]">Querying database...</span>
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center border-2 border-red-300">
            <p className="text-red-600 font-bold text-lg">⚠️ No Products Found</p>
            <p className="text-[#6B6B6B] mt-2">
              If the database has products, this indicates a query or database connection issue.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#003A70] text-white">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold">#</th>
                    <th className="px-4 py-3 text-left font-semibold">Name</th>
                    <th className="px-4 py-3 text-left font-semibold">Product Code</th>
                    <th className="px-4 py-3 text-left font-semibold">Price</th>
                    <th className="px-4 py-3 text-left font-semibold">Image</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product, idx) => (
                    <tr key={product.id} className="border-b border-gray-200 hover:bg-[#F4F4F4]">
                      <td className="px-4 py-3 text-[#6B6B6B] font-mono text-xs">{idx + 1}</td>
                      <td className="px-4 py-3 font-semibold text-[#1A1A1A]">{product.name}</td>
                      <td className="px-4 py-3 text-[#6B6B6B] font-mono text-xs">{product.product_code}</td>
                      <td className="px-4 py-3 text-[#1A1A1A] font-semibold">
                        ₹{product.price?.toFixed(0) || 'N/A'}
                      </td>
                      <td className="px-4 py-3">
                        {product.image_url ? (
                          <span className="text-green-600 text-xs font-bold">✓</span>
                        ) : (
                          <span className="text-red-600 text-xs font-bold">✗</span>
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