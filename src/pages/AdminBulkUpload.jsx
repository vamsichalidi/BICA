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
  const [validationData, setValidationData] = useState(null);
  const [previewData, setPreviewData] = useState(null);
  const [importSummary, setImportSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('upload'); // upload, validation, preview, summary
  const [skuCounter, setSkuCounter] = useState(1);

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
      
      // Fetch existing parts to check for SKU conflicts
      const existingParts = await base44.entities.Parts.list();
      const existingSKUs = new Set(existingParts.map(p => p.SKU));
      
      // Check for duplicate SKUs within CSV
      const skuCount = {};
      rows.forEach(row => {
        if (row.SKU) {
          skuCount[row.SKU] = (skuCount[row.SKU] || 0) + 1;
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
        
        // Duplicate SKU check (within CSV)
        if (row.SKU && skuCount[row.SKU] > 1) {
          errors.push('Duplicate SKU in CSV');
        }
        
        // SKU exists check (will update product and add fitment)
        if (row.SKU && existingSKUs.has(row.SKU)) {
          warnings.push('SKU exists - will update product and add fitment');
        }
        
        // Validation rules
        if (row.YearFrom && row.YearTo && parseInt(row.YearFrom) > parseInt(row.YearTo)) {
          errors.push('Year From must be <= Year To');
        }
        
        if (row.MRP && isNaN(parseFloat(row.MRP))) {
          errors.push('MRP must be numeric');
        }
        
        if (row.SellingPrice && isNaN(parseFloat(row.SellingPrice))) {
          errors.push('Selling Price must be numeric');
        }
        
        if (row.Stock && isNaN(parseInt(row.Stock))) {
          errors.push('Stock must be numeric');
        }
        
        // Warnings for missing optional fields
        if (!row.Brand) warnings.push('Brand missing');
        if (!row.Description) warnings.push('Description missing');
        if (!row.SubCategory) warnings.push('SubCategory missing');
        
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
      let imagesCount = 0;
      const errors = [];
      
      // Fetch existing parts
      const existingParts = await base44.entities.Parts.list();
      const existingSKUMap = new Map(existingParts.map(p => [p.SKU, p]));
      
      for (const row of previewData) {
        try {
          const vehicleType = row.Category.toLowerCase().includes('bike') ? 'bike' : 'car';
          const yearFrom = parseInt(row.YearFrom);
          const yearTo = parseInt(row.YearTo);
          
          // Prepare part data
          const partData = {
            PartName: row.PartName,
            SKU: row.SKU,
            Brand: row.Brand || '',
            Category: row.Category,
            SubCategory: row.SubCategory || '',
            Description: row.Description || '',
            OE_Number: row.OE_Number || '',
            MRP: parseFloat(row.MRP) || 0,
            SellingPrice: parseFloat(row.SellingPrice) || 0,
            Stock: parseInt(row.Stock) || 0,
            VehicleType: vehicleType
          };
          
          // Check if part exists
          let partId;
          if (existingSKUMap.has(row.SKU)) {
            // Update existing part
            const existingPart = existingSKUMap.get(row.SKU);
            await base44.entities.Parts.update(existingPart.id, partData);
            partId = existingPart.id;
            partsUpdated++;
          } else {
            // Create new part
            const newPart = await base44.entities.Parts.create(partData);
            partId = newPart.id;
            partsCreated++;
          }
          
          // Create fitment entry (year range, not per year)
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
          fitmentCount++;
          
          // Handle images (Image1-Image4)
          const imageFields = ['Image1', 'Image2', 'Image3', 'Image4'];
          for (let i = 0; i < imageFields.length; i++) {
            const imageField = imageFields[i];
            if (row[imageField]) {
              const imageData = {
                SKU: row.SKU,
                ImageURL: row[imageField],
                SortOrder: i + 1
              };
              await base44.entities.PartImages.create(imageData);
              imagesCount++;
            }
          }
          
        } catch (error) {
          errors.push({ sku: row.SKU, error: error.message });
        }
      }
      
      setImportSummary({
        partsCreated,
        partsUpdated,
        fitments: fitmentCount,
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

            {/* Step 2: Upload Files */}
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
              {validationData.some(row => row.status === 'error') && (
                <Alert className="mb-4 border-red-200 bg-red-50">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">
                    Some rows need attention. Fix errors before proceeding.
                  </AlertDescription>
                </Alert>
              )}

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
                    {validationData.map((row, idx) => (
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
                            {row.existsInDB && (
                              <Badge className="bg-blue-100 text-blue-800 text-xs">
                                Will Update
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
                    ))}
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