import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { CheckCircle, AlertTriangle, Loader2 } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';

export default function AdminDataFix() {
  const queryClient = useQueryClient();
  const [result, setResult] = useState(null);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => base44.entities.Category.list()
  });

  const { data: products = [] } = useQuery({
    queryKey: ['products'],
    queryFn: () => base44.entities.Product.list()
  });

  const setAllServicePartsManualMutation = useMutation({
    mutationFn: async () => {
      // Find Service Parts parent category
      const vehicleType = localStorage.getItem('vehicleType') || 'car';
      const servicePartsSlug = `service-parts-${vehicleType}`;
      
      const categories = await base44.entities.Category.filter({ slug: servicePartsSlug });
      if (!categories || categories.length === 0) {
        throw new Error('Service Parts category not found');
      }
      const servicePartsCategory = categories[0];

      // Get all subcategories under Service Parts
      const subcategories = await base44.entities.Category.filter({ parent_id: servicePartsCategory.id }) || [];
      const subcategoryIds = [servicePartsCategory.id, ...subcategories.map(s => s.id)];

      // Get all products in Service Parts (parent and all subcategories)
      const allProducts = await base44.entities.Product.list() || [];
      const servicePartsProducts = allProducts.filter(p => subcategoryIds.includes(p.category_id));

      // Update all to manual_confirmation
      let updatedCount = 0;
      for (const product of servicePartsProducts) {
        if (product.fitment_mode !== 'manual_confirmation') {
          await base44.entities.Product.update(product.id, {
            fitment_mode: 'manual_confirmation'
          });
          updatedCount++;
        }
      }

      return {
        totalFound: servicePartsProducts.length,
        updatedCount
      };
    },
    onSuccess: (data) => {
      setResult({
        success: true,
        message: `Successfully set ${data.updatedCount} of ${data.totalFound} Service Parts products to manual_confirmation mode`,
        details: data
      });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error) => {
      setResult({
        success: false,
        message: `Error: ${error.message}`,
        details: null
      });
    }
  });

  const fixOilFiltersMutation = useMutation({
    mutationFn: async () => {
      // Find Service Parts category
      const servicePartsCategory = categories.find(c => c.slug === 'service-parts-car');
      if (!servicePartsCategory) {
        throw new Error('Service Parts (car) category not found');
      }

      // Find Oil Filters subcategory
      const oilFiltersSubcategory = categories.find(
        c => c.parent_id === servicePartsCategory.id && c.name.toLowerCase().includes('oil filter')
      );
      
      if (!oilFiltersSubcategory) {
        throw new Error('Oil Filters subcategory not found under Service Parts');
      }

      // Find products that match Oil Filter criteria
      const oilFilterProducts = products.filter(p => 
        p.name?.toLowerCase().includes('oil filter') || 
        p.product_code?.startsWith('BICA-OF-')
      );

      // Update each product - also set default price, image, and fitment_mode if missing
      let movedCount = 0;
      let priceFixCount = 0;
      let imageFixCount = 0;
      let fitmentModeFixCount = 0;
      
      for (const product of oilFilterProducts) {
        const updates = {};
        
        if (product.category_id !== oilFiltersSubcategory.id) {
          updates.category_id = oilFiltersSubcategory.id;
          movedCount++;
        }
        
        // Fix price for BICA-OF products
        if (product.product_code?.startsWith('BICA-OF-') && (!product.price || product.price === 0)) {
          updates.price = 100;
          priceFixCount++;
        }
        
        // Fix image if missing
        if (!product.image_url || product.image_url === 'https://via.placeholder.com/400x400/003A70/FFD100?text=BICA') {
          updates.image_url = 'https://via.placeholder.com/400x400/003A70/FFD100?text=BICA';
          imageFixCount++;
        }
        
        // Set fitment_mode to manual_confirmation if not set
        if (!product.fitment_mode || product.fitment_mode !== 'manual_confirmation') {
          updates.fitment_mode = 'manual_confirmation';
          fitmentModeFixCount++;
        }
        
        if (Object.keys(updates).length > 0) {
          await base44.entities.Product.update(product.id, updates);
        }
      }

      return {
        totalFound: oilFilterProducts.length,
        movedCount,
        priceFixCount,
        imageFixCount,
        fitmentModeFixCount,
        targetCategory: `${servicePartsCategory.name} > ${oilFiltersSubcategory.name}`
      };
    },
    onSuccess: (data) => {
      setResult({
        success: true,
        message: `Successfully processed ${data.totalFound} Oil Filter products: ${data.movedCount} moved to ${data.targetCategory}, ${data.priceFixCount} prices fixed, ${data.imageFixCount} images fixed, ${data.fitmentModeFixCount} fitment modes set to manual_confirmation`,
        details: data
      });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error) => {
      setResult({
        success: false,
        message: error.message || 'Failed to move products',
        details: null
      });
    }
  });

  const createTestFitmentMutation = useMutation({
    mutationFn: async () => {
      // Find an Oil Filter product
      const oilFilterProduct = products.find(p => 
        p.product_code?.startsWith('BICA-OF') || p.name?.toLowerCase().includes('oil filter')
      );

      if (!oilFilterProduct) {
        throw new Error('No Oil Filter product found to create fitment for');
      }

      // Check if fitment already exists
      const existingFitments = await base44.entities.Fitment.filter({
        product_id: oilFilterProduct.id,
        make: 'Mahindra',
        model: 'Thar'
      });

      if (existingFitments.length > 0) {
        return {
          created: false,
          message: 'Fitment already exists for Mahindra Thar',
          productName: oilFilterProduct.name
        };
      }

      // Create fitment
      await base44.entities.Fitment.create({
        product_id: oilFilterProduct.id,
        make: 'Mahindra',
        model: 'Thar',
        year_from: 2024,
        year_to: 2026,
        fuel: 'Diesel',
        engine_cc: 2184
      });

      return {
        created: true,
        message: 'Created test fitment for Mahindra Thar 2025',
        productName: oilFilterProduct.name,
        productCode: oilFilterProduct.product_code
      };
    },
    onSuccess: (data) => {
      setResult({
        success: true,
        message: data.message,
        details: data
      });
      queryClient.invalidateQueries({ queryKey: ['fitments'] });
    },
    onError: (error) => {
      setResult({
        success: false,
        message: error.message || 'Failed to create test fitment',
        details: null
      });
    }
  });

  return (
    <AdminLayout>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A1A]">Data Fix Utilities</h1>
          <p className="text-sm text-[#6B6B6B] mt-1">
            Tools to fix data issues and maintain consistency
          </p>
        </div>

        {/* Fix Oil Filters Category */}
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <h2 className="text-lg font-semibold text-[#1A1A1A] mb-2">
            Set All Service Parts to Manual Confirmation Mode
          </h2>
          <p className="text-sm text-[#6B6B6B] mb-4">
            Sets fitment_mode = "manual_confirmation" for ALL products in Service Parts category and subcategories.
            This enables universal compatibility mode where all parts are shown with "Compatibility will be confirmed before dispatch" badge.
          </p>
          <Button 
            onClick={() => setAllServicePartsManualMutation.mutate()}
            disabled={setAllServicePartsManualMutation.isPending}
            className="bg-[#003A70] hover:bg-[#002855] text-white"
          >
            {setAllServicePartsManualMutation.isPending ? 'Processing...' : 'Set All to Manual Confirmation'}
          </Button>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <h2 className="text-lg font-semibold text-[#1A1A1A] mb-2">
            Fix Oil Filter Products (Complete Setup)
          </h2>
          <p className="text-sm text-[#6B6B6B] mb-4">
            Finds products with "Oil Filter" in name or product codes starting with "BICA-OF-",
            moves them to Service Parts &gt; Oil Filters subcategory,
            sets price to ₹100 if missing, adds default BICA logo if image missing,
            and sets fitment_mode to "manual_confirmation" for Phase 1.
          </p>
          <Button
            onClick={() => fixOilFiltersMutation.mutate()}
            disabled={fixOilFiltersMutation.isPending}
            className="bg-[#003A70] hover:bg-[#002855]"
          >
            {fixOilFiltersMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              'Run Fix'
            )}
          </Button>
        </div>

        {/* Create Test Fitment */}
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <h2 className="text-lg font-semibold text-[#1A1A1A] mb-2">
            Create Test Fitment for Mahindra Thar
          </h2>
          <p className="text-sm text-[#6B6B6B] mb-4">
            Creates a fitment record linking one Oil Filter product to Mahindra Thar 2025 (AP07VS7777).
          </p>
          <Button
            onClick={() => createTestFitmentMutation.mutate()}
            disabled={createTestFitmentMutation.isPending}
            className="bg-green-600 hover:bg-green-700"
          >
            {createTestFitmentMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              'Create Test Fitment'
            )}
          </Button>
        </div>

        {/* Result Display */}
        {result && (
          <div className={`rounded-xl p-6 border ${result.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
            <div className="flex items-start gap-3">
              {result.success ? (
                <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <p className={`font-semibold ${result.success ? 'text-green-900' : 'text-red-900'}`}>
                  {result.message}
                </p>
                {result.details && (
                  <div className="mt-3 text-sm text-gray-700">
                    <pre className="bg-white rounded p-3 overflow-auto">
                      {JSON.stringify(result.details, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}