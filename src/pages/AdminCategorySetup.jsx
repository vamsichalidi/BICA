import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import AdminLayout from '../components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, AlertCircle, Loader2, FolderTree } from 'lucide-react';

export default function AdminCategorySetup() {
  const [setting, setSetting] = useState(false);
  const [result, setResult] = useState(null);

  const setupCategories = async () => {
    setSetting(true);
    try {
      const categories = await base44.entities.Category.list();
      
      // Find or create Car Parts parent category
      let carParts = categories.find(c => c.name === 'Car Parts' && !c.parent_id);
      if (!carParts) {
        carParts = await base44.entities.Category.create({
          name: 'Car Parts',
          slug: 'car-parts',
          vehicle_type: 'car',
          display_order: 1
        });
      }

      const subcategoryNames = [
        { name: 'Service Parts', icon: 'Wrench' },
        { name: 'Brake Discs', icon: 'Disc' },
        { name: 'Brake Pads', icon: 'Shield' },
        { name: 'Air Filters', icon: 'Wind' },
        { name: 'Fuel Filters', icon: 'Droplet' },
        { name: 'Oil Filters', icon: 'Cog' }
      ];

      let created = 0;
      let updated = 0;

      for (const subcat of subcategoryNames) {
        const existing = categories.find(
          c => c.name === subcat.name && c.parent_id === carParts.id
        );

        if (existing) {
          await base44.entities.Category.update(existing.id, {
            parent_id: carParts.id,
            vehicle_type: 'car',
            icon: subcat.icon
          });
          updated++;
        } else {
          // Check if it exists without parent_id
          const orphan = categories.find(c => c.name === subcat.name && !c.parent_id);
          if (orphan) {
            await base44.entities.Category.update(orphan.id, {
              parent_id: carParts.id,
              vehicle_type: 'car',
              icon: subcat.icon
            });
            updated++;
          } else {
            await base44.entities.Category.create({
              name: subcat.name,
              slug: subcat.name.toLowerCase().replace(/\s+/g, '-'),
              vehicle_type: 'car',
              parent_id: carParts.id,
              icon: subcat.icon,
              display_order: created + 1
            });
            created++;
          }
        }
      }

      setResult({
        success: true,
        carPartsId: carParts.id,
        created,
        updated
      });

    } catch (error) {
      setResult({
        success: false,
        error: error.message
      });
    } finally {
      setSetting(false);
    }
  };

  return (
    <AdminLayout currentPage="AdminCategorySetup">
      <div className="p-6 max-w-4xl mx-auto">
        <div className="text-sm text-[#6B6B6B] mb-2">
          Admin &gt; Category Setup
        </div>

        <h1 className="text-2xl font-bold text-[#1A1A1A] mb-6">Category Setup</h1>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FolderTree className="w-5 h-5" />
              Setup Hierarchical Categories
            </CardTitle>
            <CardDescription>
              Create and organize category structure:
              <ul className="list-disc ml-5 mt-2 space-y-1">
                <li>Create "Car Parts" parent category</li>
                <li>Create/update subcategories (Service Parts, Brake Discs, etc.)</li>
                <li>Link subcategories to parent using parent_id</li>
              </ul>
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!result && (
              <Button 
                onClick={setupCategories} 
                disabled={setting}
                className="bg-[#003A70] hover:bg-[#002855]"
              >
                {setting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Setting up...
                  </>
                ) : (
                  'Setup Categories'
                )}
              </Button>
            )}

            {result && result.success && (
              <div className="space-y-4">
                <Alert className="bg-green-50 border-green-200">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    <strong>Category setup completed!</strong>
                    <div className="mt-2 space-y-1">
                      <p>✓ Car Parts category ID: {result.carPartsId}</p>
                      <p>✓ Subcategories created: {result.created}</p>
                      <p>✓ Subcategories updated: {result.updated}</p>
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
                    <strong>Setup failed:</strong> {result.error}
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
            <strong>Note:</strong> Safe to run multiple times. Existing categories will be updated.
          </AlertDescription>
        </Alert>
      </div>
    </AdminLayout>
  );
}