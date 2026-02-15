import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import AdminLayout from '../components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, AlertCircle, Loader2, Wrench } from 'lucide-react';

export default function AdminFixServiceParts() {
  const [fixing, setFixing] = useState(false);
  const [result, setResult] = useState(null);

  const fixServiceParts = async () => {
    setFixing(true);
    try {
      // Step A: Find Service Parts subcategory by slug or name
      const categories = await base44.entities.Category.list();
      let serviceParts = categories.find(c => c.slug === 'service-parts-car');
      
      if (!serviceParts) {
        serviceParts = categories.find(c => c.name === 'Service Parts' && c.vehicle_type === 'car' && c.parent_id);
      }
      
      if (!serviceParts) {
        throw new Error('Service Parts subcategory not found (tried slug=service-parts-car and name=Service Parts)');
      }

      // Step B: Get all products and force-assign oil filters to Service Parts
      const allProducts = await base44.entities.Product.list();

      // Find products to update (Oil Filters or specific product codes)
      const productsToUpdate = allProducts.filter(p => 
        (p.product_code && p.product_code.startsWith('BICA-OF-')) ||
        (p.name && p.name.toLowerCase().includes('oil filter'))
      );

      let updated = 0;
      let skipped = 0;

      // Force-update ALL oil filter products to Service Parts
      for (const product of productsToUpdate) {
        if (product.category_id !== serviceParts.id) {
          await base44.entities.Product.update(product.id, {
            category_id: serviceParts.id
          });
          updated++;
        } else {
          skipped++;
        }
      }

      // Step C: Verify the data by querying Service Parts products
      const verifyProducts = await base44.entities.Product.filter({ 
        category_id: serviceParts.id,
        is_active: true
      });

      setResult({
        success: true,
        servicePartsId: serviceParts.id,
        oilFiltersFound: productsToUpdate.length,
        totalUpdated: updated,
        alreadyAssigned: skipped,
        totalInServiceParts: verifyProducts.length
      });

    } catch (error) {
      setResult({
        success: false,
        error: error.message
      });
    } finally {
      setFixing(false);
    }
  };

  return (
    <AdminLayout currentPage="AdminFixServiceParts">
      <div className="p-6 max-w-4xl mx-auto">
        <div className="text-sm text-[#6B6B6B] mb-2">
          Admin &gt; Products &gt; Fix Service Parts
        </div>

        <h1 className="text-2xl font-bold text-[#1A1A1A] mb-6">Fix Service Parts Products</h1>

        <Card className="mb-6">
          <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Wrench className="w-5 h-5" />
            Move Products to Service Parts Subcategory
          </CardTitle>
          <CardDescription>
            Reassign oil filter products to Service Parts (service-parts-car).
            <ul className="list-disc ml-5 mt-2 space-y-1">
              <li>Find products with code starting with "BICA-OF-"</li>
              <li>Find products with "Oil Filter" in name</li>
              <li>Assign all to "Service Parts" subcategory</li>
            </ul>
          </CardDescription>
          </CardHeader>
          <CardContent>
            {!result && (
              <div className="space-y-4">
                <Alert className="border-blue-200 bg-blue-50">
                  <AlertDescription className="text-blue-800 text-sm">
                    This will automatically move products to the correct subcategory.
                  </AlertDescription>
                </Alert>

                <Button 
                  onClick={fixServiceParts} 
                  disabled={fixing}
                  className="bg-[#003A70] hover:bg-[#002855]"
                >
                  {fixing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Fixing...
                    </>
                  ) : (
                    'Fix Service Parts'
                  )}
                </Button>
              </div>
            )}

            {result && result.success && (
              <div className="space-y-4">
                <Alert className="bg-green-50 border-green-200">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    <strong>Service Parts fixed successfully!</strong>
                    <div className="mt-2 space-y-1 font-mono text-sm">
                      <p>✓ Service Parts ID: <strong>{result.servicePartsId}</strong></p>
                      <p>✓ Oil filter products found: <strong>{result.oilFiltersFound}</strong></p>
                      <p>✓ Products updated: <strong>{result.totalUpdated}</strong></p>
                      <p>✓ Already assigned: <strong>{result.alreadyAssigned}</strong></p>
                      <p>✓ Total in Service Parts: <strong>{result.totalInServiceParts}</strong></p>
                    </div>
                  </AlertDescription>
                </Alert>
                <Button
                  variant="outline"
                  onClick={() => setResult(null)}
                >
                  Run Again
                </Button>
              </div>
            )}

            {result && !result.success && (
              <div className="space-y-4">
                <Alert className="bg-red-50 border-red-200">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">
                    <strong>Fix failed:</strong> {result.error}
                  </AlertDescription>
                </Alert>
                <Button
                  variant="outline"
                  onClick={() => setResult(null)}
                >
                  Try Again
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}