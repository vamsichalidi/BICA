import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import AdminLayout from '../components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Download, Upload, CheckCircle, AlertCircle, Loader2, FileText } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function AdminBulkUpload() {
  const [csvFile, setCsvFile] = useState(null);
  const [imagesZip, setImagesZip] = useState(null);
  const [supplierFile, setSupplierFile] = useState(null);
  const [validationData, setValidationData] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [importSummary, setImportSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('upload'); // upload, validation, preview, summary
  const [skuCounter, setSkuCounter] = useState(1);
  const [uploadMode, setUploadMode] = useState('standard'); // standard or supplier

  // Download CSV Template
  const downloadTemplate = () => {
    const headers = [
      'PartName', 'SKU', 'Brand', 'Category', 'SubCategory', 'Description', 'OE_Number',
      'Make', 'Model', 'YearFrom', 'YearTo', 'Engine', 'FuelType', 'BodyType', 'FitmentNotes',
      'MRP', 'SellingPrice', 'Stock', 'Image1', 'Image2', 'Image3', 'Image4'
    ];
    
    const sampleRow = [
      'Air Filter', 'AF-001', 'Bosch', 'Filters', 'Air Filters', 'High quality air filter', '12345',
      'Maruti Suzuki', 'Swift', '2015', '2020', '1197cc', 'Petrol', 'Hatchback', 'Fits all variants',
      '1500', '1200', '100', 'AF-001-1.jpg', 'AF-001-2.jpg', '', ''
    ];
    
    const csvContent = [
      headers.join(','),
      sampleRow.join(',')
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bulk_upload_template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Parse CSV
  const parseCSV = (text) => {
    const lines = text.split('\n').filter(line => line.trim());
    const headers = lines[0].split(',').map(h => h.trim());
    const rows = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      const row = {};
      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });
      rows.push(row);
    }
    
    return rows;
  };

  // Auto-map supplier columns to internal format
  const autoMapColumns = (headers) => {
    const mapping = {};
    
    const mappingRules = {
      'SKU': ['SKU', 'sku', 'Part No', 'PartNo', 'Part Number', 'Product Code'],
      'OE_Number': ['OE_Number', 'OEM', 'OE Number', 'OE', 'Part No', 'Original Part'],
      'Brand': ['Brand', 'brand', 'Manufacturer', 'Make'],
      'Make': ['Make', 'make', 'Vehicle Make', 'Car Make'],
      'Model': ['Model', 'model', 'Vehicle Model', 'Car Model'],
      'YearFrom': ['YearFrom', 'Year From', 'Year', 'Start Year', 'From Year'],
      'YearTo': ['YearTo', 'Year To', 'End Year', 'To Year'],
      'Engine': ['Engine', 'engine', 'Engine Type', 'Engine CC'],
      'FuelType': ['FuelType', 'Fuel', 'Fuel Type', 'fuel'],
      'SellingPrice': ['SellingPrice', 'Price', 'MRP', 'Selling Price', 'Unit Price'],
      'Stock': ['Stock', 'stock', 'Quantity', 'Qty', 'Available'],
      'PartName': ['PartName', 'Part Name', 'Product Name', 'Name', 'Description'],
      'Category': ['Category', 'category', 'Product Category', 'Type'],
      'SubCategory': ['SubCategory', 'Sub Category', 'Subcategory'],
      'Description': ['Description', 'description', 'Details', 'Product Details'],
      'MRP': ['MRP', 'Maximum Retail Price', 'Original Price'],
      'BodyType': ['BodyType', 'Body Type', 'Body', 'Vehicle Type'],
      'Variant': ['Variant', 'variant', 'Model Variant'],
      'FitmentNotes': ['FitmentNotes', 'Notes', 'Fitment Notes', 'Remarks']
    };
    
    headers.forEach(header => {
      for (const [internalField, patterns] of Object.entries(mappingRules)) {
        if (patterns.some(pattern => header.toLowerCase().includes(pattern.toLowerCase()))) {
          mapping[header] = internalField;
          break;
        }
      }
    });
    
    return mapping;
  };

  // Clean and standardize data
  const cleanData = (rows) => {
    const cleaned = [];
    const seenRows = new Set();
    
    rows.forEach(row => {
      // Trim all values
      const trimmedRow = {};
      Object.keys(row).forEach(key => {
        trimmedRow[key] = typeof row[key] === 'string' ? row[key].trim() : row[key];
      });
      
      // Create unique key for deduplication
      const rowKey = JSON.stringify(trimmedRow);
      if (seenRows.has(rowKey)) return;
      seenRows.add(rowKey);
      
      // Type conversions
      if (trimmedRow.YearFrom) {
        trimmedRow.YearFrom = parseInt(trimmedRow.YearFrom) || '';
      }
      if (trimmedRow.YearTo) {
        trimmedRow.YearTo = parseInt(trimmedRow.YearTo) || '';
      }
      if (trimmedRow.SellingPrice) {
        trimmedRow.SellingPrice = parseFloat(trimmedRow.SellingPrice.toString().replace(/[^\d.]/g, '')) || 0;
      }
      if (trimmedRow.MRP) {
        trimmedRow.MRP = parseFloat(trimmedRow.MRP.toString().replace(/[^\d.]/g, '')) || 0;
      }
      if (trimmedRow.Stock) {
        trimmedRow.Stock = parseInt(trimmedRow.Stock) || 0;
      }
      
      // Standardize FuelType
      if (trimmedRow.FuelType) {
        const fuelLower = trimmedRow.FuelType.toLowerCase();
        if (fuelLower.includes('petrol') || fuelLower.includes('gasoline')) {
          trimmedRow.FuelType = 'Petrol';
        } else if (fuelLower.includes('diesel')) {
          trimmedRow.FuelType = 'Diesel';
        } else if (fuelLower.includes('electric') || fuelLower.includes('ev')) {
          trimmedRow.FuelType = 'Electric';
        } else if (fuelLower.includes('hybrid')) {
          trimmedRow.FuelType = 'Hybrid';
        } else if (fuelLower.includes('cng')) {
          trimmedRow.FuelType = 'CNG';
        }
      }
      
      // Capitalize Make and Model
      if (trimmedRow.Make) {
        trimmedRow.Make = trimmedRow.Make.split(' ').map(w => 
          w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
        ).join(' ');
      }
      if (trimmedRow.Model) {
        trimmedRow.Model = trimmedRow.Model.split(' ').map(w => 
          w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
        ).join(' ');
      }
      
      cleaned.push(trimmedRow);
    });
    
    return cleaned;
  };

  // Convert supplier file to internal format
  const convertSupplierFile = async () => {
    if (!supplierFile) {
      alert('Please upload a supplier file');
      return;
    }

    setLoading(true);
    try {
      const text = await supplierFile.text();
      const rawRows = parseCSV(text);
      
      if (rawRows.length === 0) {
        alert('No data found in file');
        setLoading(false);
        return;
      }
      
      // Auto-map columns
      const headers = Object.keys(rawRows[0]);
      const columnMapping = autoMapColumns(headers);
      
      // Map to internal format
      const mappedRows = rawRows.map(row => {
        const mapped = {};
        Object.keys(row).forEach(key => {
          const internalField = columnMapping[key] || key;
          mapped[internalField] = row[key];
        });
        return mapped;
      });
      
      // Clean data
      const cleanedRows = cleanData(mappedRows);
      
      // Set as CSV file for validation
      const convertedCSV = [
        ['PartName', 'SKU', 'Brand', 'Category', 'SubCategory', 'Description', 'OE_Number',
         'Make', 'Model', 'YearFrom', 'YearTo', 'Engine', 'FuelType', 'BodyType', 'FitmentNotes',
         'MRP', 'SellingPrice', 'Stock', 'Image1', 'Image2', 'Image3', 'Image4'].join(',')
      ];
      
      cleanedRows.forEach(row => {
        const csvRow = [
          row.PartName || '',
          row.SKU || '',
          row.Brand || '',
          row.Category || '',
          row.SubCategory || '',
          row.Description || '',
          row.OE_Number || '',
          row.Make || '',
          row.Model || '',
          row.YearFrom || '',
          row.YearTo || '',
          row.Engine || '',
          row.FuelType || '',
          row.BodyType || '',
          row.FitmentNotes || '',
          row.MRP || '',
          row.SellingPrice || '',
          row.Stock || '',
          '', '', '', ''
        ].join(',');
        convertedCSV.push(csvRow);
      });
      
      // Create blob and validate
      const blob = new Blob([convertedCSV.join('\n')], { type: 'text/csv' });
      const file = new File([blob], 'converted.csv', { type: 'text/csv' });
      setCsvFile(file);
      setUploadMode('standard');
      
      // Trigger validation
      setTimeout(() => {
        validateData();
      }, 500);
      
    } catch (error) {
      alert('Error converting supplier file: ' + error.message);
      setLoading(false);
    }
  };

  // Validate Data
  const validateData = async () => {
    if (!csvFile) {
      alert('Please upload a CSV file');
      return;
    }

    setLoading(true);
    try {
      const text = await csvFile.text();
      const rows = parseCSV(text);
      
      // Fetch existing products to check for SKU conflicts
      const existingProducts = await base44.entities.Product.list();
      const existingSKUs = new Set(existingProducts.map(p => p.product_code).filter(Boolean));
      
      // Track SKU occurrences with fitment details
      const skuFitments = {};
      rows.forEach((row, idx) => {
        if (row.SKU) {
          if (!skuFitments[row.SKU]) {
            skuFitments[row.SKU] = [];
          }
          skuFitments[row.SKU].push({
            index: idx,
            make: row.Make,
            model: row.Model,
            yearFrom: row.YearFrom,
            yearTo: row.YearTo,
            engine: row.Engine,
            fuelType: row.FuelType
          });
        }
      });
      
      let counter = 1;
      const validated = rows.map((row, index) => {
        const errors = [];
        const warnings = [];
        
        // Track if SKU was auto-generated
        const originalSKU = row.SKU;
        let isGeneratedSKU = false;
        
        // Auto-generate SKU if missing
        if (!row.SKU && row.Category && row.Model && row.YearFrom) {
          const categoryCode = row.Category.substring(0, 3).toUpperCase();
          const modelCode = row.Model.replace(/\s+/g, '').substring(0, 4).toUpperCase();
          const year = row.YearFrom.toString().slice(-2); // Last 2 digits
          const uniqueId = String(counter).padStart(3, '0');
          row.SKU = `${categoryCode}-${modelCode}-${year}-${uniqueId}`;
          isGeneratedSKU = true;
          counter++;
        }
        
        // Required fields
        if (!row.PartName) errors.push('Part Name required');
        if (!row.SKU) errors.push('SKU required');
        if (!row.Category) errors.push('Category required');
        if (!row.Make) errors.push('Make required');
        if (!row.Model) errors.push('Model required');
        if (!row.YearFrom) errors.push('Year From required');
        if (!row.YearTo) errors.push('Year To required');
        
        // Check for exact duplicate fitment in CSV (informational only - won't block)
        if (row.SKU && skuFitments[row.SKU]) {
          const duplicates = skuFitments[row.SKU].filter((fit, fitIdx) => 
            fit.make === row.Make && 
            fit.model === row.Model && 
            fit.yearFrom === row.YearFrom && 
            fit.yearTo === row.YearTo &&
            fit.engine === row.Engine &&
            fit.fuelType === row.FuelType &&
            fit.index !== index
          );
          if (duplicates.length > 0) {
            warnings.push('Duplicate fitment in CSV - will skip');
          }
        }
        
        // SKU exists check (will update part and add fitment)
        if (row.SKU && existingSKUs.has(row.SKU)) {
          warnings.push('SKU exists - will update part');
        }
        
        // Validation rules
        if (row.YearFrom && row.YearTo && parseInt(row.YearFrom) > parseInt(row.YearTo)) {
          errors.push('Year From must be <= Year To');
        }
        
        if (row.MRP && row.MRP !== '' && isNaN(parseFloat(row.MRP))) {
          errors.push('MRP must be numeric');
        }
        
        if (row.SellingPrice && row.SellingPrice !== '' && isNaN(parseFloat(row.SellingPrice))) {
          errors.push('Selling Price must be numeric');
        }
        
        if (row.Stock && row.Stock !== '' && isNaN(parseInt(row.Stock))) {
          errors.push('Stock must be numeric');
        }
        
        // Warnings for missing optional fields
        if (!row.Brand) warnings.push('Brand missing');
        if (!row.Description) warnings.push('Description missing');
        if (!row.SubCategory) warnings.push('SubCategory missing');
        if (!row.Image1 && !row.Image2 && !row.Image3 && !row.Image4) {
          warnings.push('No images provided');
        }
        
        const status = errors.length > 0 ? 'error' : warnings.length > 0 ? 'warning' : 'ok';
        
        return {
          ...row,
          rowIndex: index + 2,
          status,
          errors,
          warnings,
          isGeneratedSKU,
          originalSKU,
          existsInDB: existingSKUs.has(row.SKU)
        };
      });
      
      setSkuCounter(counter);
      
      setValidationData(validated);
      setStep('validation');
    } catch (error) {
      alert('Error parsing CSV: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Generate Preview
  const generatePreview = () => {
    const validRows = validationData.filter(row => row.status !== 'error');
    if (validRows.length === 0) {
      alert('Fix all errors before proceeding');
      return;
    }
    setPreviewData(validRows);
    setStep('preview');
  };

  // Import Data
  const importData = async () => {
    setLoading(true);
    try {
      let partsCreated = 0;
      let partsUpdated = 0;
      let fitmentCount = 0;
      let fitmentSkipped = 0;
      let imagesCount = 0;
      const errors = [];
      
      // Fetch existing products
      const existingProducts = await base44.entities.Product.list();
      const existingSKUMap = new Map(existingProducts.map(p => [p.product_code, p]));
      
      // Group rows by SKU
      const groupedBySKU = {};
      previewData.forEach(row => {
        if (!groupedBySKU[row.SKU]) {
          groupedBySKU[row.SKU] = [];
        }
        groupedBySKU[row.SKU].push(row);
      });
      
      // Track processed fitments in this import session (to avoid CSV duplicates)
      const processedFitments = new Set();
      
      // Find or create categories - proper slug mapping
      const categories = await base44.entities.Category.list();

      let carPartsCategory = categories.find(c => 
        c.name === 'Car Parts' && 
        c.vehicle_type === 'car' && 
        !c.parent_id
      );

      if (!carPartsCategory) {
        carPartsCategory = await base44.entities.Category.create({
          name: 'Car Parts',
          slug: 'car-parts',
          vehicle_type: 'car',
          display_order: 1
        });
      }

      // Find Service Parts by slug (service-parts-car) - this is the correct subcategory
      let servicePartsSubcategory = categories.find(c => 
        c.slug === 'service-parts-car'
      );

      // Fallback: try by name and parent_id
      if (!servicePartsSubcategory) {
        servicePartsSubcategory = categories.find(c => 
          c.name === 'Service Parts' && 
          c.parent_id === carPartsCategory.id
        );
      }

      if (!servicePartsSubcategory) {
        servicePartsSubcategory = await base44.entities.Category.create({
          name: 'Service Parts',
          slug: 'service-parts-car',
          vehicle_type: 'car',
          parent_id: carPartsCategory.id,
          icon: 'Wrench',
          display_order: 1
        });
      }

      // Process each SKU group
      for (const [sku, rows] of Object.entries(groupedBySKU)) {
        try {
          const firstRow = rows[0];
          const vehicleType = firstRow.Category?.toLowerCase().includes('bike') ? 'bike' : 'car';
          
          // Prepare product data (from first row)
          const productData = {
            name: firstRow.PartName,
            product_code: firstRow.SKU,
            brand: firstRow.Brand || '',
            description: firstRow.Description || '',
            price: firstRow.SellingPrice ? parseFloat(firstRow.SellingPrice) : 100,
            original_price: parseFloat(firstRow.MRP) || 0,
            stock_quantity: firstRow.Stock ? parseInt(firstRow.Stock) : 10,
            vehicle_type: vehicleType,
            category_id: servicePartsSubcategory.id,
            is_active: true,
            fitment_mode: 'manual_confirmation',
            slug: firstRow.SKU.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            image_url: firstRow.Image1 || 'https://via.placeholder.com/400x400/003A70/FFD100?text=BICA'
          };

          // Ensure all Service Parts imports have manual_confirmation and defaults
          if (!productData.price || productData.price === 0) {
            productData.price = 100;
          }
          
          // Create or update product ONCE per SKU
          if (existingSKUMap.has(sku)) {
            const existingProduct = existingSKUMap.get(sku);
            await base44.entities.Product.update(existingProduct.id, productData);
            partsUpdated++;
          } else {
            await base44.entities.Product.create(productData);
            existingSKUMap.set(sku, productData);
            partsCreated++;
          }
          
          // Fetch existing fitments for this product_code to avoid exact duplicates
          const existingFitments = await base44.entities.Fitment.filter({ SKU: sku });
          
          // Create fitment for EVERY row (skip only if exact duplicate exists in DB)
          for (const row of rows) {
            const yearFrom = parseInt(row.YearFrom);
            const yearTo = parseInt(row.YearTo);
            
            // Create unique key for this fitment
            const fitmentKey = `${row.SKU}|${row.Make}|${row.Model}|${yearFrom}|${yearTo}|${row.Engine || ''}|${row.FuelType || ''}`;
            
            // Check if exact fitment already exists in database OR already processed in this import
            const existsInDB = existingFitments.some(fit => 
              fit.Make === row.Make &&
              fit.Model === row.Model &&
              fit.YearFrom === yearFrom &&
              fit.YearTo === yearTo &&
              (fit.Engine || '') === (row.Engine || '') &&
              (fit.FuelType || '') === (row.FuelType || '')
            );
            
            const alreadyProcessed = processedFitments.has(fitmentKey);
            
            if (!existsInDB && !alreadyProcessed) {
              const fitmentData = {
                SKU: row.SKU,
                Make: row.Make,
                Model: row.Model,
                Variant: row.Variant || '',
                Engine: row.Engine || '',
                FuelType: row.FuelType || '',
                BodyType: row.BodyType || '',
                YearFrom: yearFrom,
                YearTo: yearTo,
                FitmentNotes: row.FitmentNotes || ''
              };
              
              await base44.entities.Fitment.create(fitmentData);
              processedFitments.add(fitmentKey);
              fitmentCount++;
            } else {
              fitmentSkipped++;
            }
          }
          
          // Handle images from first row only
          if (firstRow.Image1) {
            const existingProduct = existingSKUMap.get(sku);
            if (existingProduct?.id) {
              await base44.entities.Product.update(existingProduct.id, {
                image_url: firstRow.Image1
              });
              imagesCount++;
            }
          }
          
        } catch (error) {
          errors.push({ sku: sku, error: error.message });
        }
      }
      
      setImportSummary({
        partsCreated,
        partsUpdated,
        fitments: fitmentCount,
        fitmentSkipped,
        images: imagesCount,
        errors
      });
      setStep('summary');
    } catch (error) {
      alert('Import failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Download Error Report
  const downloadErrorReport = () => {
    const errors = importSummary.errors.map(e => `${e.sku},${e.error}`);
    const csvContent = ['SKU,Error', ...errors].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'import_errors.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <AdminLayout currentPage="AdminBulkUpload">
      <div className="p-6">
        {/* Breadcrumb */}
        <div className="text-sm text-[#6B6B6B] mb-2">
          Admin &gt; Products &gt; Bulk Upload
        </div>

        {/* Page Title */}
        <h1 className="text-2xl font-bold text-[#1A1A1A] mb-6">Bulk Upload Parts</h1>

        {/* Step 1: Download Template */}
        {step === 'upload' && (
          <>
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg">CSV Template</CardTitle>
                <CardDescription>
                  Download the standard CSV format for uploading parts in bulk.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={downloadTemplate} className="bg-[#003A70] hover:bg-[#002855]">
                  <Download className="w-4 h-4 mr-2" />
                  Download CSV Template
                </Button>
              </CardContent>
            </Card>

            {/* Upload Mode Toggle */}
            <div className="mb-6 flex gap-2 border-b pb-3">
              <Button
                variant={uploadMode === 'standard' ? 'default' : 'outline'}
                onClick={() => setUploadMode('standard')}
                className={uploadMode === 'standard' ? 'bg-[#003A70]' : ''}
              >
                Standard Upload
              </Button>
              <Button
                variant={uploadMode === 'supplier' ? 'default' : 'outline'}
                onClick={() => setUploadMode('supplier')}
                className={uploadMode === 'supplier' ? 'bg-[#003A70]' : ''}
              >
                Supplier File Upload
              </Button>
            </div>

            {/* Standard Upload */}
            {uploadMode === 'standard' && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="text-lg">Upload Files</CardTitle>
                  <CardDescription>
                    Upload your CSV file and optionally a ZIP file containing product images.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Upload CSV File *</Label>
                    <Input
                      type="file"
                      accept=".csv,.xlsx"
                      onChange={(e) => setCsvFile(e.target.files[0])}
                      className="mt-1"
                    />
                    {csvFile && (
                      <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        {csvFile.name} selected
                      </p>
                    )}
                  </div>

                  <div>
                    <Label className="text-sm font-medium">Upload Images ZIP (Optional)</Label>
                    <Input
                      type="file"
                      accept=".zip"
                      onChange={(e) => setImagesZip(e.target.files[0])}
                      className="mt-1"
                    />
                    {imagesZip && (
                      <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        {imagesZip.name} selected
                      </p>
                    )}
                  </div>

                  <Button 
                    onClick={validateData} 
                    disabled={loading || !csvFile}
                    className="w-full bg-[#003A70] hover:bg-[#002855]"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Validating...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Validate & Preview
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Supplier Upload */}
            {uploadMode === 'supplier' && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="text-lg">Upload Supplier File</CardTitle>
                  <CardDescription>
                    Upload any supplier Excel/CSV file. System will auto-map columns and clean data.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Alert className="bg-blue-50 border-blue-200">
                    <AlertDescription className="text-blue-800 text-sm">
                      <strong>Auto-mapping:</strong> System detects columns like SKU, Make, Model, Year, Price, etc. 
                      Data is cleaned, deduplicated, and standardized automatically.
                    </AlertDescription>
                  </Alert>

                  <div>
                    <Label className="text-sm font-medium">Upload Supplier File (Excel/CSV) *</Label>
                    <Input
                      type="file"
                      accept=".csv,.xlsx"
                      onChange={(e) => setSupplierFile(e.target.files[0])}
                      className="mt-1"
                    />
                    {supplierFile && (
                      <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        {supplierFile.name} selected
                      </p>
                    )}
                  </div>

                  <Button 
                    onClick={convertSupplierFile} 
                    disabled={loading || !supplierFile}
                    className="w-full bg-[#003A70] hover:bg-[#002855]"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Converting...
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4 mr-2" />
                        Convert & Prepare Import
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            )}
          </>
        )}

        {/* Step 3: Validation Screen */}
        {step === 'validation' && validationData && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Validation Results</CardTitle>
              <CardDescription>
                Review and fix any errors before importing.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Alert className="mb-4 border-blue-200 bg-blue-50">
                <AlertDescription className="text-blue-800 text-sm">
                  <strong>SKU repeats allowed:</strong> Multiple CSV rows can share the same SKU if they represent different fitments (Make/Model/Year/Engine/Fuel). Each row creates a separate fitment entry.
                </AlertDescription>
              </Alert>

              {validationData.some(row => row.status === 'warning') && !validationData.some(row => row.status === 'error') && (
                <Alert className="mb-4 border-yellow-200 bg-yellow-50">
                  <AlertDescription className="text-yellow-800 text-sm">
                    <strong>Warnings detected:</strong> These won't block import. Rows with warnings will be imported successfully.
                  </AlertDescription>
                </Alert>
              )}

              {validationData.some(row => row.status === 'error') && (
                <Alert className="mb-4 border-red-200 bg-red-50">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">
                    <strong>Errors found:</strong> Rows with errors must be fixed before import. Rows with warnings can proceed.
                  </AlertDescription>
                </Alert>
              )}

              {/* Summary Stats */}
              {(() => {
                const validRows = validationData.filter(row => row.status !== 'error');
                const uniqueSKUs = new Set(validRows.map(row => row.SKU));
                const existingSKUs = new Set(validRows.filter(row => row.existsInDB).map(row => row.SKU));
                const newSKUs = [...uniqueSKUs].filter(sku => !existingSKUs.has(sku));
                
                // Count duplicate fitments in CSV
                const fitmentKeys = new Set();
                let duplicateFitments = 0;
                validRows.forEach(row => {
                  const key = `${row.SKU}|${row.Make}|${row.Model}|${row.YearFrom}|${row.YearTo}|${row.Engine || ''}|${row.FuelType || ''}`;
                  if (fitmentKeys.has(key)) {
                    duplicateFitments++;
                  } else {
                    fitmentKeys.add(key);
                  }
                });
                
                return (
                  <div className="mb-4 p-4 bg-gray-50 rounded-lg border">
                    <h3 className="font-semibold text-sm mb-2">Import Summary Preview</h3>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>Parts to create: <strong>{newSKUs.length}</strong></div>
                      <div>Parts to update: <strong>{existingSKUs.size}</strong></div>
                      <div>Fitment rows to add: <strong>{validRows.length - duplicateFitments}</strong></div>
                      <div>Duplicate fitments skipped: <strong>{duplicateFitments}</strong></div>
                    </div>
                  </div>
                );
              })()}

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b">
                    <tr className="text-left">
                      <th className="pb-2 font-medium">Row</th>
                      <th className="pb-2 font-medium">Part Name</th>
                      <th className="pb-2 font-medium">SKU</th>
                      <th className="pb-2 font-medium">Fitment</th>
                      <th className="pb-2 font-medium">Category</th>
                      <th className="pb-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      const seenSKUs = new Set();
                      return validationData.map((row, idx) => {
                        const isFirstOccurrence = !seenSKUs.has(row.SKU);
                        seenSKUs.add(row.SKU);

                        return (
                          <tr key={idx} className="border-b">
                            <td className="py-2">{row.rowIndex}</td>
                            <td className="py-2">{row.PartName}</td>
                            <td className="py-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono text-xs">{row.SKU}</span>
                                {row.isGeneratedSKU && (
                                  <Badge className="bg-green-100 text-green-800 text-xs">
                                    Auto-generated
                                  </Badge>
                                )}
                                {isFirstOccurrence && row.existsInDB && (
                                  <Badge className="bg-blue-100 text-blue-800 text-xs">
                                    Will Update
                                  </Badge>
                                )}
                                {isFirstOccurrence && !row.existsInDB && (
                                  <Badge className="bg-green-100 text-green-800 text-xs">
                                    Will Create
                                  </Badge>
                                )}
                                {!isFirstOccurrence && (
                                  <Badge className="bg-purple-100 text-purple-800 text-xs">
                                    Fitment Only
                                  </Badge>
                                )}
                              </div>
                            </td>
                            <td className="py-2 text-xs">
                              {row.Make} {row.Model} ({row.YearFrom}-{row.YearTo})
                            </td>
                            <td className="py-2">{row.Category}</td>
                            <td className="py-2">
                              {row.status === 'ok' && (
                                <Badge className="bg-green-100 text-green-800">OK</Badge>
                              )}
                              {row.status === 'warning' && (
                                <Badge className="bg-yellow-100 text-yellow-800">Warning</Badge>
                              )}
                              {row.status === 'error' && (
                                <Badge className="bg-red-100 text-red-800">Error</Badge>
                              )}
                              {row.errors.length > 0 && (
                                <p className="text-xs text-red-600 mt-1">{row.errors.join(', ')}</p>
                              )}
                            </td>
                          </tr>
                        );
                      });
                    })()}
                  </tbody>
                </table>
              </div>

              <div className="flex gap-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => {
                    setStep('upload');
                    setValidationData(null);
                  }}
                >
                  Re-upload CSV
                </Button>
                <Button
                  onClick={generatePreview}
                  disabled={validationData.every(row => row.status === 'error')}
                  className="bg-[#003A70] hover:bg-[#002855]"
                >
                  Continue to Preview
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Preview Screen */}
        {step === 'preview' && previewData && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Preview Import</CardTitle>
              <CardDescription>
                Review {previewData.length} products before importing. Auto-generated SKUs will be used for products without SKU.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b">
                    <tr className="text-left">
                      <th className="pb-2 font-medium">SKU</th>
                      <th className="pb-2 font-medium">Part Name</th>
                      <th className="pb-2 font-medium">Brand</th>
                      <th className="pb-2 font-medium">Fitment</th>
                      <th className="pb-2 font-medium">Price</th>
                      <th className="pb-2 font-medium">Stock</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.slice(0, 50).map((row, idx) => (
                      <tr key={idx} className="border-b">
                        <td className="py-2">{row.SKU}</td>
                        <td className="py-2">{row.PartName}</td>
                        <td className="py-2">{row.Brand}</td>
                        <td className="py-2 text-xs">
                          {row.Make} {row.Model}<br />
                          {row.YearFrom}-{row.YearTo}
                        </td>
                        <td className="py-2">₹{row.SellingPrice}</td>
                        <td className="py-2">{row.Stock}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {previewData.length > 50 && (
                  <p className="text-xs text-[#6B6B6B] mt-2">
                    Showing first 50 of {previewData.length} products
                  </p>
                )}
              </div>

              <div className="flex gap-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setStep('validation')}
                >
                  Back to Validation
                </Button>
                <Button
                  onClick={importData}
                  disabled={loading}
                  className="bg-[#003A70] hover:bg-[#002855]"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Importing...
                    </>
                  ) : (
                    'Confirm Import'
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 5: Import Summary */}
        {step === 'summary' && importSummary && (
          <>
            <Card className="mb-6 border-green-200 bg-green-50">
              <CardHeader>
                <CardTitle className="text-lg text-green-800 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  Import Completed
                </CardTitle>
              </CardHeader>
              <CardContent className="text-green-800">
                <div className="space-y-2">
                  <p>✓ {importSummary.partsCreated} new parts created</p>
                  <p>✓ {importSummary.partsUpdated} parts updated</p>
                  <p>✓ {importSummary.fitments} fitment entries created</p>
                  {importSummary.fitmentSkipped > 0 && (
                    <p>⊘ {importSummary.fitmentSkipped} duplicate fitments skipped</p>
                  )}
                  <p>✓ {importSummary.images} images attached</p>
                </div>
              </CardContent>
            </Card>

            {importSummary.errors.length > 0 && (
              <Card className="mb-6 border-red-200 bg-red-50">
                <CardHeader>
                  <CardTitle className="text-lg text-red-800">
                    {importSummary.errors.length} Errors
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={downloadErrorReport}
                    variant="outline"
                    className="border-red-200"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download Error Report
                  </Button>
                </CardContent>
              </Card>
            )}

            <Button
              onClick={() => {
                setStep('upload');
                setCsvFile(null);
                setImagesZip(null);
                setValidationData(null);
                setPreviewData(null);
                setImportSummary(null);
              }}
              className="bg-[#003A70] hover:bg-[#002855]"
            >
              Upload Another Batch
            </Button>
          </>
        )}
      </div>
    </AdminLayout>
  );
}