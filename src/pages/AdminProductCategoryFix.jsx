import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import AdminLayout from '../components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, AlertCircle, Loader2, Database } from 'lucide-react';

export default function AdminProductCategoryFix() {
  const [fixing, setFixing] = useState(false);
  const [result, setResult] = useState(null);

  const fixProductCategories = async () => {
    setFixing(true);
    try {
      // Step 1: Get all categories
      const categories = await base44.entities.Category.list();
      
      const carParts = categories.find(c => c.name === 'Car Parts' && !c.parent_id);
      if (!carParts) {
        throw new Error('Car Parts parent category not found. Run Category Setup first.');
      }

      const serviceParts = categories.find(
        c => c.name === 'Service Parts' && c.parent_id === carParts.id
      );
      if (!serviceParts) {
        throw new Error('Service Parts subcategory not found. Run Category Setup first.');
      }

      // Step 2: Get all products
      const allProducts = await base44.entities.Product.list();
      
      let fixed = 0;
      let alreadyCorrect = 0;
      let errors = [];

      // Step 3: Fix products linked to parent category
      for (const product of allProducts) {
        try {
          // Check if product is linked to Car Parts (parent) instead of subcategory
          if (product.category_id === carParts.id) {
            // Update to Service Parts subcategory
            await base44.entities.Product.update(product.id, {
              category_id: serviceParts.id
            });
            fixed++;
          } else if (product.category_id === serviceParts.id) {
            alreadyCorrect++;
          } else {
            // Product is linked to some other category
            const productCategory = categories.find(c => c.id === product.category_id);
            if (productCategory?.parent_id === carParts.id) {
              // Already linked to a subcategory of Car Parts
              alreadyCorrect++;
            }
          }
        } catch (error) {
          errors.push({ 
            sku: product.product_code, 
            name: product.name,
            error: error.message 
          });
        }
      }

      setResult({
        success: true,
        carPartsId: carParts.id,
        servicePartsId: serviceParts.id,
        totalProducts: allProducts.length,
        fixed,
        alreadyCorrect,
        errors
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
    <AdminLayout currentPage="AdminProductCategoryFix">
      <div className="p-6 max-w-4xl mx-auto">
        <div className="text-sm text-[#6B6B6B] mb-2">
          Admin &gt; Products &gt; Fix Category Links
        </div>

        <h1 className="text-2xl font-bold text-[#1A1A1A] mb-6">Fix Product Categories</h1>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Database className="w-5 h-5" />
              Migrate Products to Subcategories
            </CardTitle>
            <CardDescription>
              Fix product category assignments to use subcategories instead of parent categories.
              <ul className="list-disc ml-5 mt-2 space-y-1">
                <li>Find all products linked to "Car Parts" (parent)</li>
                <li>Re-link them to "Service Parts" (subcategory)</li>
                <li>Verify correct hierarchical structure</li>
              </ul>
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!result && (
              <div className="space-y-4">
                <Alert className="border-yellow-200 bg-yellow-50">
                  <AlertDescription className="text-yellow-800 text-sm">
                    <strong>Prerequisites:</strong>
                    <ol className="list-decimal ml-5 mt-2">
                      <li>Run "Category Setup" first to ensure hierarchical structure exists</li>
                      <li>Ensure "Car Parts" parent and "Service Parts" subcategory exist</li>
                    </ol>
                  </AlertDescription>
                </Alert>

                <Button 
                  onClick={fixProductCategories} 
                  disabled={fixing}
                  className="bg-[#003A70] hover:bg-[#002855]"
                >
                  {fixing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Fixing...
                    </>
                  ) : (
                    'Fix Product Categories'
                  )}
                </Button>
              </div>
            )}

            {result && result.success && (
              <div className="space-y-4">
                <Alert className="bg-green-50 border-green-200">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    <strong>Category fix completed!</strong>
                    <div className="mt-2 space-y-1">
                      <p>✓ Car Parts ID: {result.carPartsId}</p>
                      <p>✓ Service Parts ID: {result.servicePartsId}</p>
                      <p>✓ Total products: {result.totalProducts}</p>
                      <p>✓ Products fixed: {result.fixed}</p>
                      <p>✓ Already correct: {result.alreadyCorrect}</p>
                      {result.errors.length > 0 && (
                        <details className="mt-2">
                          <summary className="cursor-pointer text-sm font-semibold">
                            View {result.errors.length} errors
                          </summary>
                          <div className="mt-2 max-h-48 overflow-y-auto">
                            {result.errors.map((err, idx) => (
                              <p key={idx} className="text-xs">
                                {err.sku} ({err.name}): {err.error}
                              </p>
                            ))}
                          </div>
                        </details>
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

        <Alert className="border-blue-200 bg-blue-50">
          <AlertDescription className="text-blue-800 text-sm">
            <strong>How it works:</strong> Products must link to subcategories (Service Parts), not parent categories (Car Parts). This ensures proper product visibility on category pages.
          </AlertDescription>
        </Alert>
      </div>
    </AdminLayout>
  );
}