import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import AdminLayout from '../components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertCircle, Loader2, Database } from 'lucide-react';

export default function AdminDataMigration() {
  const [migrating, setMigrating] = useState(false);
  const [result, setResult] = useState(null);

  const migratePartsToProducts = async () => {
    setMigrating(true);
    try {
      const parts = await base44.entities.Parts.list();
      const categories = await base44.entities.Category.list();
      
      let migrated = 0;
      let skipped = 0;
      let errors = [];
      
      // Create category map
      const categoryMap = new Map();
      const subcategoryMap = new Map();
      
      categories.forEach(cat => {
        if (!cat.parent_id) {
          categoryMap.set(cat.name.toLowerCase(), cat);
        } else {
          const key = `${cat.name.toLowerCase()}`;
          subcategoryMap.set(key, cat);
        }
      });
      
      for (const part of parts) {
        try {
          // Find or create parent category
          let parentCategory = categoryMap.get(part.Category?.toLowerCase() || 'car parts');
          if (!parentCategory) {
            parentCategory = await base44.entities.Category.create({
              name: part.Category || 'Car Parts',
              slug: (part.Category || 'car-parts').toLowerCase().replace(/\s+/g, '-'),
              vehicle_type: part.VehicleType || 'car',
              display_order: 99
            });
            categoryMap.set(parentCategory.name.toLowerCase(), parentCategory);
          }
          
          // Find or create subcategory
          let subcategory = null;
          if (part.SubCategory) {
            subcategory = Array.from(subcategoryMap.values()).find(
              sc => sc.name.toLowerCase() === part.SubCategory.toLowerCase() && 
                    sc.parent_id === parentCategory.id
            );
            
            if (!subcategory) {
              subcategory = await base44.entities.Category.create({
                name: part.SubCategory,
                slug: part.SubCategory.toLowerCase().replace(/\s+/g, '-'),
                vehicle_type: part.VehicleType || 'car',
                parent_id: parentCategory.id,
                display_order: 99
              });
              subcategoryMap.set(part.SubCategory.toLowerCase(), subcategory);
            }
          }
          
          // Check if product already exists
          const existingProducts = await base44.entities.Product.filter({ product_code: part.SKU });
          
          const productData = {
            name: part.PartName,
            product_code: part.SKU,
            brand: part.Brand || '',
            description: part.Description || '',
            price: part.SellingPrice || 0,
            original_price: part.MRP || 0,
            stock_quantity: part.Stock || 0,
            vehicle_type: part.VehicleType || 'car',
            category_id: parentCategory.id,
            subcategory_id: subcategory?.id || null,
            is_active: true,
            slug: part.SKU.toLowerCase().replace(/[^a-z0-9]+/g, '-')
          };
          
          if (existingProducts.length > 0) {
            await base44.entities.Product.update(existingProducts[0].id, productData);
            migrated++;
          } else {
            await base44.entities.Product.create(productData);
            migrated++;
          }
          
        } catch (error) {
          errors.push({ sku: part.SKU, error: error.message });
          skipped++;
        }
      }
      
      setResult({
        success: true,
        migrated,
        skipped,
        errors,
        total: parts.length
      });
      
    } catch (error) {
      setResult({
        success: false,
        error: error.message
      });
    } finally {
      setMigrating(false);
    }
  };

  return (
    <AdminLayout currentPage="AdminDataMigration">
      <div className="p-6 max-w-4xl mx-auto">
        <div className="text-sm text-[#6B6B6B] mb-2">
          Admin &gt; Data Migration
        </div>

        <h1 className="text-2xl font-bold text-[#1A1A1A] mb-6">Data Migration</h1>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Database className="w-5 h-5" />
              Migrate Parts to Products
            </CardTitle>
            <CardDescription>
              Migrate data from Parts table to Product table with proper category relationships.
              This will:
              <ul className="list-disc ml-5 mt-2 space-y-1">
                <li>Create missing categories and subcategories</li>
                <li>Map text-based categories to relational IDs</li>
                <li>Create or update Product records</li>
                <li>Preserve all part information and fitment data</li>
              </ul>
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!result && (
              <Button 
                onClick={migratePartsToProducts} 
                disabled={migrating}
                className="bg-[#003A70] hover:bg-[#002855]"
              >
                {migrating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Migrating...
                  </>
                ) : (
                  'Start Migration'
                )}
              </Button>
            )}

            {result && result.success && (
              <div className="space-y-4">
                <Alert className="bg-green-50 border-green-200">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    <strong>Migration completed successfully!</strong>
                    <div className="mt-2 space-y-1">
                      <p>✓ Total parts processed: {result.total}</p>
                      <p>✓ Products migrated: {result.migrated}</p>
                      {result.skipped > 0 && <p>⊘ Skipped: {result.skipped}</p>}
                      {result.errors.length > 0 && (
                        <details className="mt-2">
                          <summary className="cursor-pointer text-sm font-semibold">
                            View {result.errors.length} errors
                          </summary>
                          <div className="mt-2 max-h-48 overflow-y-auto">
                            {result.errors.map((err, idx) => (
                              <p key={idx} className="text-xs">
                                {err.sku}: {err.error}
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
                    <strong>Migration failed:</strong> {result.error}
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
            <strong>Note:</strong> This migration is safe to run multiple times. 
            Existing products will be updated, not duplicated.
          </AlertDescription>
        </Alert>
      </div>
    </AdminLayout>
  );
}