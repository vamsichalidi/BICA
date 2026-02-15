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
      // Step 1: Find Service Parts category (slug = "service-parts-car")
      const categories = await base44.entities.Category.list();
      const serviceParts = categories.find(c => c.slug === 'service-parts-car');
      
      if (!serviceParts) {
        throw new Error('Service Parts subcategory not found (slug: service-parts-car)');
      }

      // Step 2: Get all products
      const allProducts = await base44.entities.Product.list();

      // Step 3: Find products to update by name OR description containing "oil filter" OR "engine oil"
      const productsToUpdate = allProducts.filter(p => {
        const nameMatch = p.name && p.name.toLowerCase().includes('engine oil filter');
        const descMatch = p.description && p.description.toLowerCase().includes('oil filter');
        const codeMatch = p.product_code && p.product_code.startsWith('BICA-OF-');
        return nameMatch || descMatch || codeMatch;
      });

      let updated = 0;
      let skipped = 0;
      const updateDetails = [];

      // Step 4: Force-set category_id to Service Parts ID
      for (const product of productsToUpdate) {
        if (product.category_id !== serviceParts.id) {
          await base44.entities.Product.update(product.id, {
            category_id: serviceParts.id
          });
          updated++;
          updateDetails.push(`✓ ${product.name} (${product.product_code})`);
        } else {
          skipped++;
        }
      }

      // Step 6: Verify by querying all products linked to Service Parts
      const verifyProducts = await base44.entities.Product.filter({ 
        category_id: serviceParts.id
      });

      setResult({
        success: true,
        servicePartsId: serviceParts.id,
        servicePartsName: serviceParts.name,
        oilFiltersFound: productsToUpdate.length,
        totalUpdated: updated,
        alreadyAssigned: skipped,
        totalLinkedToServiceParts: verifyProducts.length,
        updateDetails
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
            Force-link all oil filter products to Service Parts category.
            <ul className="list-disc ml-5 mt-2 space-y-1">
              <li>Find Service Parts category (slug: service-parts-car)</li>
              <li>Find products with "Engine Oil Filter" in name OR "oil filter" in description</li>
              <li>Find products with code starting with "BICA-OF-"</li>
              <li>Set product.category_id = Service Parts ID</li>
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
                    <strong>Service Parts category linkage fixed!</strong>
                    <div className="mt-2 space-y-1 font-mono text-sm">
                      <p>✓ Category: <strong>{result.servicePartsName}</strong> (ID: {result.servicePartsId})</p>
                      <p>✓ Oil filter products found: <strong>{result.oilFiltersFound}</strong></p>
                      <p>✓ Products linked: <strong>{result.totalUpdated}</strong></p>
                      <p>✓ Already linked: <strong>{result.alreadyAssigned}</strong></p>
                      <p>✓ Total in Service Parts: <strong>{result.totalLinkedToServiceParts}</strong></p>
                      {result.updateDetails && result.updateDetails.length > 0 && (
                        <div className="mt-2 pt-2 border-t border-green-300">
                          <p className="text-green-700 font-semibold text-xs mb-1">Updated products:</p>
                          {result.updateDetails.slice(0, 5).map((detail, i) => (
                            <p key={i} className="text-xs text-green-700">{detail}</p>
                          ))}
                          {result.updateDetails.length > 5 && (
                            <p className="text-xs text-green-600 italic">+{result.updateDetails.length - 5} more...</p>
                          )}
                        </div>
                      )}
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