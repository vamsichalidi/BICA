import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import AdminLayout from '../components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, AlertCircle, Loader2, Wrench } from 'lucide-react';

export default function AdminFixServiceParts() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const moveOilFiltersToServiceParts = async () => {
    setLoading(true);
    setResult(null);

    try {
      // Step 1: Find Service Parts category
      const categories = await base44.entities.Category.filter({ 
        slug: 'service-parts-car' 
      });

      if (categories.length === 0) {
        setResult({
          success: false,
          message: 'Service Parts category (slug: service-parts-car) not found!'
        });
        setLoading(false);
        return;
      }

      const servicePartsCategory = categories[0];
      console.log('Found Service Parts category:', servicePartsCategory);

      // Step 2: Find all products with "Oil Filter" in name
      const allProducts = await base44.entities.Product.list();
      const oilFilterProducts = allProducts.filter(p => 
        p.name && p.name.toLowerCase().includes('oil filter')
      );

      console.log(`Found ${oilFilterProducts.length} oil filter products`);

      // Step 3: Update each product
      let updated = 0;
      let skipped = 0;
      const errors = [];

      for (const product of oilFilterProducts) {
        try {
          const updates = {
            category_id: servicePartsCategory.id,
            fitment_mode: 'manual_confirmation'
          };

          // Set default price if missing or 0
          if (!product.price || product.price === 0) {
            updates.price = 100;
          }

          // Set default image if missing
          if (!product.image_url || product.image_url.trim() === '') {
            updates.image_url = 'https://via.placeholder.com/400x400/003A70/FFD100?text=BICA';
          }

          await base44.entities.Product.update(product.id, updates);
          updated++;
          console.log(`Updated product: ${product.name} (${product.id})`);
        } catch (err) {
          console.error(`Error updating product ${product.id}:`, err);
          errors.push({ productId: product.id, error: err.message });
          skipped++;
        }
      }

      setResult({
        success: true,
        message: `Successfully moved ${updated} oil filter products to Service Parts category`,
        details: {
          totalFound: oilFilterProducts.length,
          updated,
          skipped,
          categoryId: servicePartsCategory.id,
          categoryName: servicePartsCategory.name,
          errors: errors.length > 0 ? errors : null
        }
      });

    } catch (error) {
      console.error('Operation failed:', error);
      setResult({
        success: false,
        message: 'Operation failed: ' + error.message
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout currentPage="AdminFixServiceParts">
      <div className="p-6">
        <div className="text-sm text-[#6B6B6B] mb-2">
          Admin &gt; Data Fix &gt; Service Parts
        </div>

        <h1 className="text-2xl font-bold text-[#1A1A1A] mb-6">Fix Service Parts Category</h1>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Wrench className="w-5 h-5 text-[#003A70]" />
              Move Oil Filters to Service Parts
            </CardTitle>
            <CardDescription>
              This utility will:
              <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
                <li>Find all products with "Oil Filter" in their name</li>
                <li>Move them to the Service Parts category (slug: service-parts-car)</li>
                <li>Set fitment_mode to "manual_confirmation"</li>
                <li>Set default price (₹100) if missing</li>
                <li>Set default BICA logo image if missing</li>
              </ul>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={moveOilFiltersToServiceParts}
              disabled={loading}
              className="bg-[#003A70] hover:bg-[#002855]"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Wrench className="w-4 h-4 mr-2" />
                  Move All Oil Filters
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Results */}
        {result && (
          <Card className={result.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
            <CardHeader>
              <CardTitle className={`text-lg flex items-center gap-2 ${result.success ? 'text-green-800' : 'text-red-800'}`}>
                {result.success ? (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    Success
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-5 h-5" />
                    Failed
                  </>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Alert className={result.success ? 'bg-green-100 border-green-300' : 'bg-red-100 border-red-300'}>
                <AlertDescription className={result.success ? 'text-green-900' : 'text-red-900'}>
                  <p className="font-semibold mb-2">{result.message}</p>
                  
                  {result.details && (
                    <div className="mt-3 space-y-1 text-sm">
                      <p>Total Found: <strong>{result.details.totalFound}</strong></p>
                      <p>Updated: <strong>{result.details.updated}</strong></p>
                      {result.details.skipped > 0 && (
                        <p className="text-amber-700">Skipped: <strong>{result.details.skipped}</strong></p>
                      )}
                      <p className="mt-2 pt-2 border-t border-green-300">
                        Target Category: <strong>{result.details.categoryName}</strong> (ID: {result.details.categoryId})
                      </p>
                      
                      {result.details.errors && result.details.errors.length > 0 && (
                        <div className="mt-3 bg-red-50 p-3 rounded border border-red-200">
                          <p className="font-semibold text-red-800 mb-2">Errors:</p>
                          <ul className="list-disc list-inside text-xs text-red-700 space-y-1">
                            {result.details.errors.map((err, idx) => (
                              <li key={idx}>Product {err.productId}: {err.error}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}