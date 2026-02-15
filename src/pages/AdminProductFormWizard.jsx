import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ChevronLeft, ChevronRight, Upload, X, Loader2, Plus, Trash2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AutoCapitalizeInput from '@/components/admin/AutoCapitalizeInput';
import AutoCapitalizeTextarea from '@/components/admin/AutoCapitalizeTextarea';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import ProductFormSteps from '@/components/admin/ProductFormSteps';
import { CAR_BRANDS_MODELS, ENGINE_SIZES_CC } from '@/components/admin/CarFitmentData';
import AdminLayout from '@/components/admin/AdminLayout';

export default function AdminProductFormWizard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    product_code: '',
    description: '',
    price: '',
    original_price: '',
    brand: '',
    vehicle_type: '',
    category_id: '',
    subcategory_id: '',
    image_url: '',
    images: [],
    stock_quantity: '',
    is_active: true,
    is_featured: false,
    delivery_options: ['home_delivery'],
    compatible_vehicles: [],
    specifications: [],
  });

  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => base44.entities.Category.list(),
  });

  const { data: existingProduct } = useQuery({
    queryKey: ['product', productId],
    queryFn: () => base44.entities.Product.filter({ id: productId }).then(r => r[0]),
    enabled: !!productId,
  });

  useEffect(() => {
    if (existingProduct) {
      // Extract only editable fields, excluding system fields
      const { id, created_date, updated_date, created_by, created_by_id, entity_name, app_id, is_sample, is_deleted, deleted_date, environment, ...editableData } = existingProduct;
      setFormData(editableData);
    }
  }, [existingProduct]);

  const saveProductMutation = useMutation({
    mutationFn: async (data) => {
      console.log('Saving product with data:', data);
      if (productId) {
        console.log('Updating product ID:', productId);
        return base44.entities.Product.update(productId, data);
      }
      console.log('Creating new product');
      return base44.entities.Product.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['featuredProducts'] });
      queryClient.invalidateQueries({ queryKey: ['directProducts'] });
    },
    onError: (error) => {
      console.error('Product mutation error:', error);
    },
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const handleImageUpload = async (e, isGallery = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      if (isGallery) {
        handleInputChange('images', [...(formData.images || []), file_url]);
      } else {
        handleInputChange('image_url', file_url);
      }
    } catch (error) {
      alert('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const removeGalleryImage = (index) => {
    const newImages = [...formData.images];
    newImages.splice(index, 1);
    handleInputChange('images', newImages);
  };

  const addCompatibleVehicle = () => {
    handleInputChange('compatible_vehicles', [
      ...(formData.compatible_vehicles || []),
      { make: '', model: '', year_from: '', year_to: '', engine: '', fuel_type: '' }
    ]);
  };

  const removeCompatibleVehicle = (index) => {
    const newVehicles = [...formData.compatible_vehicles];
    newVehicles.splice(index, 1);
    handleInputChange('compatible_vehicles', newVehicles);
  };

  const updateCompatibleVehicle = (index, field, value) => {
    const newVehicles = [...formData.compatible_vehicles];
    newVehicles[index][field] = value;
    handleInputChange('compatible_vehicles', newVehicles);
  };

  const addSpecification = () => {
    handleInputChange('specifications', [
      ...(formData.specifications || []),
      { label: '', value: '' }
    ]);
  };

  const removeSpecification = (index) => {
    const newSpecs = [...formData.specifications];
    newSpecs.splice(index, 1);
    handleInputChange('specifications', newSpecs);
  };

  const updateSpecification = (index, field, value) => {
    const newSpecs = [...formData.specifications];
    newSpecs[index][field] = value;
    handleInputChange('specifications', newSpecs);
  };

  const toggleDeliveryOption = (option) => {
    const current = formData.delivery_options || [];
    if (current.includes(option)) {
      handleInputChange('delivery_options', current.filter(o => o !== option));
    } else {
      handleInputChange('delivery_options', [...current, option]);
    }
  };

  const validateStep = (step) => {
    const newErrors = {};
    
    if (step === 1) {
      if (!formData.vehicle_type) newErrors.vehicle_type = 'Vehicle type is required';
      if (!formData.category_id) newErrors.category_id = 'Category is required';
    }
    
    if (step === 2) {
      if (!formData.name) newErrors.name = 'Product name is required';
      if (!formData.product_code) newErrors.product_code = 'Product code/SKU is required';
    }
    
    if (step === 3) {
      // Fitment details are now optional
    }
    
    if (step === 4) {
      if (!formData.price) newErrors.price = 'Price is required';
      if (!formData.stock_quantity && formData.stock_quantity !== 0) {
        newErrors.stock_quantity = 'Stock quantity is required';
      }
    }
    
    if (step === 5) {
      // Image is optional
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 7));
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async (saveAndAddAnother = false) => {
    if (!validateStep(currentStep)) return;

    const finalCategoryId = formData.subcategory_id && formData.subcategory_id !== ''
      ? formData.subcategory_id 
      : formData.category_id;

    // Clean payload: exclude system fields and undefined/empty values
    const { id, created_date, updated_date, created_by, created_by_id, entity_name, app_id, is_sample, is_deleted, deleted_date, environment, subcategory_id, ...cleanData } = formData;
    
    // Parse compatible_vehicles year fields to numbers
    const cleanedVehicles = (cleanData.compatible_vehicles || []).map(v => ({
      ...v,
      year_from: v.year_from ? parseInt(v.year_from) : undefined,
      year_to: v.year_to ? parseInt(v.year_to) : undefined,
    }));
    
    const dataToSave = {
      ...cleanData,
      category_id: finalCategoryId,
      price: parseFloat(formData.price),
      original_price: formData.original_price ? parseFloat(formData.original_price) : undefined,
      stock_quantity: parseInt(formData.stock_quantity),
      compatible_vehicles: cleanedVehicles,
    };

    try {
      await saveProductMutation.mutateAsync(dataToSave);
      if (saveAndAddAnother) {
        setFormData({
          name: '',
          product_code: '',
          description: '',
          price: '',
          original_price: '',
          brand: '',
          vehicle_type: formData.vehicle_type,
          category_id: formData.category_id,
          subcategory_id: formData.subcategory_id,
          image_url: '',
          images: [],
          stock_quantity: '',
          is_active: true,
          is_featured: false,
          delivery_options: ['home_delivery'],
          compatible_vehicles: [],
          specifications: [],
        });
        setCurrentStep(2);
      } else {
        navigate(createPageUrl('AdminProducts'));
      }
    } catch (error) {
      console.error('Product save error:', error);
      alert(`Failed to save product: ${error?.message || JSON.stringify(error)}`);
    }
  };

  const filteredCategories = categories.filter(c => 
    !formData.vehicle_type || c.vehicle_type === formData.vehicle_type
  );

  return (
    <AdminLayout currentPage="AdminProducts">
      <header className="bg-white border-b border-gray-200 p-6 lg:p-8">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(createPageUrl('AdminProducts'))} className="p-2 -ml-2 hover:bg-gray-100 rounded-lg">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-[#1A1A1A]">
              {productId ? 'Edit Product' : 'Add New Product'}
            </h1>
            <p className="text-[#6B6B6B] text-sm mt-1">Step {currentStep} of 7</p>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 lg:px-8 py-6">
        <ProductFormSteps currentStep={currentStep} />

        {/* Step 1: Category Selection */}
        {currentStep === 1 && (
          <div className="bg-white rounded-xl p-6">
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-4">Category Selection</h2>
            <div className="space-y-4">
              <div>
                <Label htmlFor="vehicle_type">Vehicle Type *</Label>
                <Select 
                  value={formData.vehicle_type} 
                  onValueChange={(v) => {
                    handleInputChange('vehicle_type', v);
                    handleInputChange('category_id', '');
                    handleInputChange('subcategory_id', '');
                  }}
                >
                  <SelectTrigger className={`mt-1 h-11 ${errors.vehicle_type ? 'border-red-500' : ''}`}>
                    <SelectValue placeholder="Select vehicle type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="car">Car</SelectItem>
                    <SelectItem value="bike">Bike</SelectItem>
                  </SelectContent>
                </Select>
                {errors.vehicle_type && <p className="text-xs text-red-500 mt-1">{errors.vehicle_type}</p>}
              </div>

              <div>
                <Label htmlFor="category_id">Category *</Label>
                <Select 
                  value={formData.category_id} 
                  onValueChange={(v) => {
                    handleInputChange('category_id', v);
                    handleInputChange('subcategory_id', '');
                  }}
                  disabled={!formData.vehicle_type}
                >
                  <SelectTrigger className={`mt-1 h-11 ${errors.category_id ? 'border-red-500' : ''}`}>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredCategories.filter(c => !c.parent_id).map(cat => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.category_id && <p className="text-xs text-red-500 mt-1">{errors.category_id}</p>}
              </div>

              {formData.category_id && categories.filter(c => c.parent_id === formData.category_id).length > 0 && (
                <div>
                  <Label htmlFor="subcategory_id">Subcategory (Optional)</Label>
                  <Select 
                    value={formData.subcategory_id} 
                    onValueChange={(v) => handleInputChange('subcategory_id', v)}
                  >
                    <SelectTrigger className="mt-1 h-11">
                      <SelectValue placeholder="Select subcategory (or leave empty for main category)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={null}>None - Add to main category</SelectItem>
                      {categories.filter(c => c.parent_id === formData.category_id).map(subcat => (
                        <SelectItem key={subcat.id} value={subcat.id}>{subcat.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 2: Product Details */}
        {currentStep === 2 && (
          <div className="bg-white rounded-xl p-6">
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-4">Product Details</h2>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Product Name *</Label>
                <AutoCapitalizeInput
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className={`mt-1 h-11 ${errors.name ? 'border-red-500' : ''}`}
                />
                {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
              </div>

              <div>
                <Label htmlFor="product_code">Product Code/SKU *</Label>
                <Input
                  id="product_code"
                  value={formData.product_code}
                  onChange={(e) => handleInputChange('product_code', e.target.value)}
                  className={`mt-1 h-11 ${errors.product_code ? 'border-red-500' : ''}`}
                  placeholder="Unique identifier for internal use and inventory tracking"
                />
                {errors.product_code && <p className="text-xs text-red-500 mt-1">{errors.product_code}</p>}
              </div>

              <div>
                <Label htmlFor="brand">Brand</Label>
                <AutoCapitalizeInput
                  id="brand"
                  value={formData.brand}
                  onChange={(e) => handleInputChange('brand', e.target.value)}
                  className="mt-1 h-11"
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <AutoCapitalizeTextarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  className="mt-1"
                  rows={5}
                  placeholder="Enter detailed product description..."
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Technical Specifications</Label>
                  <Button type="button" onClick={addSpecification} variant="outline" size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Spec
                  </Button>
                </div>
                <div className="space-y-2">
                  {(formData.specifications || []).map((spec, idx) => (
                    <div key={idx} className="grid grid-cols-2 gap-2">
                      <AutoCapitalizeInput
                        placeholder="Label (e.g., Size)"
                        value={spec.label}
                        onChange={(e) => updateSpecification(idx, 'label', e.target.value)}
                        className="h-9"
                      />
                      <div className="flex gap-2">
                        <AutoCapitalizeInput
                          placeholder="Value (e.g., 15mm)"
                          value={spec.value}
                          onChange={(e) => updateSpecification(idx, 'value', e.target.value)}
                          className="h-9"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => removeSpecification(idx)}
                          className="h-9 px-2 border-red-200 text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Fitment Details */}
        {currentStep === 3 && (
          <div className="bg-white rounded-xl p-6">
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-[#1A1A1A]">Fitment Details (Optional)</h2>
              <p className="text-xs text-[#6B6B6B] mt-1">
                {formData.vehicle_type === 'car' ? 'Select compatible car models from dropdown' : 'Enter bike fitment details'}
              </p>
            </div>
            <div className="space-y-3">
              {(formData.compatible_vehicles || []).map((vehicle, idx) => (
                <div key={idx} className="p-4 bg-[#F4F4F4] rounded-lg space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* Make Field - Dropdown for Cars, Text Input for Bikes */}
                    <div>
                      <Label className="text-xs">Make *</Label>
                      {formData.vehicle_type === 'car' ? (
                        <Select
                          value={vehicle.make}
                          onValueChange={(v) => {
                            updateCompatibleVehicle(idx, 'make', v);
                            updateCompatibleVehicle(idx, 'model', ''); // Reset model when make changes
                          }}
                        >
                          <SelectTrigger className="h-9 mt-1">
                            <SelectValue placeholder="Select make" />
                          </SelectTrigger>
                          <SelectContent className="max-h-64">
                            {Object.keys(CAR_BRANDS_MODELS).sort().map(brand => (
                              <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <AutoCapitalizeInput
                          placeholder="e.g., Honda"
                          value={vehicle.make}
                          onChange={(e) => updateCompatibleVehicle(idx, 'make', e.target.value)}
                          className="h-9 mt-1"
                        />
                      )}
                    </div>

                    {/* Model Field - Dynamic Dropdown for Cars, Text Input for Bikes */}
                    <div>
                      <Label className="text-xs">Model *</Label>
                      {formData.vehicle_type === 'car' && vehicle.make ? (
                        <Select
                          value={vehicle.model}
                          onValueChange={(v) => updateCompatibleVehicle(idx, 'model', v)}
                        >
                          <SelectTrigger className="h-9 mt-1">
                            <SelectValue placeholder="Select model" />
                          </SelectTrigger>
                          <SelectContent className="max-h-64">
                            {(CAR_BRANDS_MODELS[vehicle.make] || []).sort().map(model => (
                              <SelectItem key={model} value={model}>{model}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <AutoCapitalizeInput
                          placeholder={formData.vehicle_type === 'car' ? 'Select make first' : 'e.g., Civic'}
                          value={vehicle.model}
                          onChange={(e) => updateCompatibleVehicle(idx, 'model', e.target.value)}
                          className="h-9 mt-1"
                          disabled={formData.vehicle_type === 'car' && !vehicle.make}
                        />
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div>
                      <Label className="text-xs">Year From</Label>
                      <Input
                        placeholder="2015"
                        type="number"
                        value={vehicle.year_from}
                        onChange={(e) => updateCompatibleVehicle(idx, 'year_from', e.target.value)}
                        className="h-9 mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Year To</Label>
                      <Input
                        placeholder="2020"
                        type="number"
                        value={vehicle.year_to}
                        onChange={(e) => updateCompatibleVehicle(idx, 'year_to', e.target.value)}
                        className="h-9 mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Engine Size (cc)</Label>
                      <Input
                        placeholder="e.g., 1498 or Hybrid"
                        value={vehicle.engine || ''}
                        onChange={(e) => {
                          updateCompatibleVehicle(idx, 'engine', e.target.value);
                        }}
                        onBlur={(e) => {
                          const value = e.target.value.trim();
                          if (!value) return;
                          
                          // Already has 'cc', don't double-append
                          if (value.includes('cc')) {
                            updateCompatibleVehicle(idx, 'engine', value);
                            return;
                          }
                          
                          // Purely numeric - append 'cc'
                          if (/^\d+$/.test(value)) {
                            updateCompatibleVehicle(idx, 'engine', value + 'cc');
                          }
                          // Contains numbers - append 'cc' after first number
                          else if (/\d/.test(value)) {
                            const match = value.match(/^(\d+)\s*(.*)$/);
                            if (match) {
                              const rest = match[2] ? ' ' + match[2] : '';
                              updateCompatibleVehicle(idx, 'engine', match[1] + 'cc' + rest);
                            }
                          }
                          // Purely alphabetic - leave as is
                          else {
                            updateCompatibleVehicle(idx, 'engine', value);
                          }
                        }}
                        className="h-9 mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Fuel Type</Label>
                      <Select
                        value={vehicle.fuel_type || ''}
                        onValueChange={(v) => updateCompatibleVehicle(idx, 'fuel_type', v)}
                      >
                        <SelectTrigger className="h-9 mt-1">
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={null}>None</SelectItem>
                          <SelectItem value="petrol">Petrol</SelectItem>
                          <SelectItem value="diesel">Diesel</SelectItem>
                          <SelectItem value="hybrid">Hybrid</SelectItem>
                          <SelectItem value="electric">Electric</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => removeCompatibleVehicle(idx)}
                      className="flex-1 h-9 border-red-200 text-red-600"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Remove
                    </Button>
                    <Button
                      type="button"
                      onClick={addCompatibleVehicle}
                      variant="outline"
                      className="flex-1 h-9"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Another
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            
            {(formData.compatible_vehicles || []).length === 0 && (
              <Button
                type="button"
                onClick={addCompatibleVehicle}
                variant="outline"
                className="w-full h-11 mt-4"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Fitment Details
              </Button>
            )}
          </div>
        )}

        {/* Step 4: Pricing & Stock */}
        {currentStep === 4 && (
          <div className="bg-white rounded-xl p-6">
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-4">Pricing & Stock</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Price (₹) *</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => handleInputChange('price', e.target.value)}
                    className={`mt-1 h-11 ${errors.price ? 'border-red-500' : ''}`}
                    placeholder="0.00"
                  />
                  {errors.price && <p className="text-xs text-red-500 mt-1">{errors.price}</p>}
                </div>

                <div>
                  <Label htmlFor="original_price">Original Price (₹)</Label>
                  <Input
                    id="original_price"
                    type="number"
                    step="0.01"
                    value={formData.original_price}
                    onChange={(e) => handleInputChange('original_price', e.target.value)}
                    className="mt-1 h-11"
                    placeholder="0.00"
                  />
                  <p className="text-xs text-[#6B6B6B] mt-1">For showing discounts</p>
                </div>
              </div>

              <div>
                <Label htmlFor="stock_quantity">Stock Quantity *</Label>
                <Input
                  id="stock_quantity"
                  type="number"
                  value={formData.stock_quantity}
                  onChange={(e) => handleInputChange('stock_quantity', e.target.value)}
                  className={`mt-1 h-11 ${errors.stock_quantity ? 'border-red-500' : ''}`}
                  placeholder="0"
                />
                {errors.stock_quantity && <p className="text-xs text-red-500 mt-1">{errors.stock_quantity}</p>}
                <p className="text-xs text-[#6B6B6B] mt-1">Products show "low stock" alert when below 5 units</p>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Images */}
        {currentStep === 5 && (
          <div className="bg-white rounded-xl p-6">
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-4">Product Images</h2>
            
            <div className="mb-6">
              <Label>Main Image</Label>
              <p className="text-xs text-[#6B6B6B] mb-3">This image will be displayed on product cards (optional)</p>
              <div className="mt-2">
                {formData.image_url ? (
                  <div className="relative inline-block">
                    <img src={formData.image_url} alt="Main" className="w-40 h-40 object-cover rounded-lg border-2 border-[#003A70]" />
                    <button
                      type="button"
                      onClick={() => handleInputChange('image_url', '')}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <div className="absolute bottom-2 left-2 bg-[#003A70] text-white text-xs px-2 py-1 rounded">
                      Primary
                    </div>
                  </div>
                ) : (
                  <label className={`flex flex-col items-center justify-center w-40 h-40 border-2 border-dashed rounded-lg cursor-pointer hover:bg-[#F4F4F4] transition-colors ${errors.image_url ? 'border-red-500' : 'border-gray-300'}`}>
                    <Upload className="w-8 h-8 text-[#6B6B6B] mb-2" />
                    <span className="text-xs text-[#6B6B6B]">Upload Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, false)}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                )}
              </div>
              {errors.image_url && <p className="text-xs text-red-500 mt-1">{errors.image_url}</p>}
            </div>

            <div>
              <Label>Gallery Images</Label>
              <p className="text-xs text-[#6B6B6B] mb-3">Add additional product images (optional)</p>
              <div className="mt-2 flex flex-wrap gap-3">
                {(formData.images || []).map((img, idx) => (
                  <div key={idx} className="relative">
                    <img src={img} alt={`Gallery ${idx + 1}`} className="w-28 h-28 object-cover rounded-lg" />
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(idx)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                <label className="flex flex-col items-center justify-center w-28 h-28 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-[#F4F4F4] transition-colors">
                  <Upload className="w-6 h-6 text-[#6B6B6B] mb-1" />
                  <span className="text-xs text-[#6B6B6B]">Add</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, true)}
                    className="hidden"
                    disabled={uploading}
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Step 6: Delivery Options */}
        {currentStep === 6 && (
          <div className="bg-white rounded-xl p-6">
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-4">Delivery Options</h2>
            <p className="text-sm text-[#6B6B6B] mb-4">Select available delivery methods for this product</p>
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg hover:border-[#003A70] transition-colors">
                <Checkbox
                  id="home_delivery"
                  checked={(formData.delivery_options || []).includes('home_delivery')}
                  onCheckedChange={() => toggleDeliveryOption('home_delivery')}
                  className="mt-1"
                />
                <div className="flex-1">
                  <Label htmlFor="home_delivery" className="cursor-pointer font-semibold">Home Delivery</Label>
                  <p className="text-xs text-[#6B6B6B] mt-1">Delivered to customer's address</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg hover:border-[#003A70] transition-colors">
                <Checkbox
                  id="click_collect"
                  checked={(formData.delivery_options || []).includes('click_collect')}
                  onCheckedChange={() => toggleDeliveryOption('click_collect')}
                  className="mt-1"
                />
                <div className="flex-1">
                  <Label htmlFor="click_collect" className="cursor-pointer font-semibold">Click & Collect</Label>
                  <p className="text-xs text-[#6B6B6B] mt-1">Customer picks up from nearest collection point</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg hover:border-[#003A70] transition-colors">
                <Checkbox
                  id="garage_service"
                  checked={(formData.delivery_options || []).includes('garage_service')}
                  onCheckedChange={() => toggleDeliveryOption('garage_service')}
                  className="mt-1"
                />
                <div className="flex-1">
                  <Label htmlFor="garage_service" className="cursor-pointer font-semibold">Garage Service</Label>
                  <p className="text-xs text-[#6B6B6B] mt-1">Installed at nearest partner garage</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 7: Review & Save */}
        {currentStep === 7 && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6">
              <h2 className="text-lg font-semibold text-[#1A1A1A] mb-4">Review Product</h2>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-[#6B6B6B]">Vehicle Type</p>
                    <p className="font-semibold capitalize">{formData.vehicle_type}</p>
                  </div>
                  <div>
                    <p className="text-[#6B6B6B]">Category</p>
                    <p className="font-semibold">
                      {categories.find(c => c.id === formData.category_id)?.name || '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#6B6B6B]">Product Name</p>
                    <p className="font-semibold">{formData.name}</p>
                  </div>
                  <div>
                    <p className="text-[#6B6B6B]">Product Code/SKU</p>
                    <p className="font-semibold">{formData.product_code}</p>
                  </div>
                  <div>
                    <p className="text-[#6B6B6B]">Price</p>
                    <p className="font-semibold">₹{formData.price}</p>
                  </div>
                  <div>
                    <p className="text-[#6B6B6B]">Stock</p>
                    <p className="font-semibold">{formData.stock_quantity} units</p>
                  </div>
                  <div>
                    <p className="text-[#6B6B6B]">Fitments</p>
                    <p className="font-semibold">{formData.compatible_vehicles?.length || 0} added</p>
                  </div>
                  <div>
                    <p className="text-[#6B6B6B]">Images</p>
                    <p className="font-semibold">{1 + (formData.images?.length || 0)} uploaded</p>
                  </div>
                </div>

                {formData.image_url && (
                  <div>
                    <p className="text-[#6B6B6B] text-sm mb-2">Main Image</p>
                    <img src={formData.image_url} alt="Preview" className="w-32 h-32 object-cover rounded-lg" />
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl p-6">
              <h2 className="text-lg font-semibold text-[#1A1A1A] mb-4">Visibility Settings</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div>
                    <Label htmlFor="is_active" className="font-semibold">Publish Product</Label>
                    <p className="text-xs text-[#6B6B6B] mt-1">
                      {formData.is_active ? 'Product is visible to customers' : 'Product is hidden (draft)'}
                    </p>
                  </div>
                  <Switch
                    id="is_active"
                    checked={formData.is_active}
                    onCheckedChange={(v) => handleInputChange('is_active', v)}
                  />
                </div>

                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div>
                    <Label htmlFor="is_featured" className="font-semibold">Featured Product</Label>
                    <p className="text-xs text-[#6B6B6B] mt-1">Show on homepage</p>
                  </div>
                  <Switch
                    id="is_featured"
                    checked={formData.is_featured}
                    onCheckedChange={(v) => handleInputChange('is_featured', v)}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex gap-3 mt-6">
          {currentStep > 1 && (
            <Button
              type="button"
              variant="outline"
              onClick={handlePrevious}
              className="h-12 px-6"
            >
              <ChevronLeft className="w-5 h-5 mr-2" />
              Previous
            </Button>
          )}

          <div className="flex-1" />

          {currentStep < 7 ? (
            <Button
              type="button"
              onClick={handleNext}
              className="h-12 px-8 bg-[#003A70] hover:bg-[#002855]"
            >
              Next
              <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleSubmit(true)}
                disabled={saveProductMutation.isPending || uploading}
                className="h-12 px-6"
              >
                {saveProductMutation.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                ) : (
                  <Plus className="w-5 h-5 mr-2" />
                )}
                Save & Add Another
              </Button>
              <Button
                type="button"
                onClick={() => handleSubmit(false)}
                disabled={saveProductMutation.isPending || uploading}
                className="h-12 px-8 bg-[#003A70] hover:bg-[#002855]"
              >
                {saveProductMutation.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                ) : (
                  <Check className="w-5 h-5 mr-2" />
                )}
                Save & Exit
              </Button>
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}