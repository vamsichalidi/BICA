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

  const { data: categories = [], isLoading: isLoadingCategories_q } = useQuery({
    queryKey: ['categories'],
    queryFn: () => base44.entities.Category.list(),
  });

  const { data: existingProduct, isLoading: isLoadingProduct } = useQuery({
    queryKey: ['product', productId],
    queryFn: async () => {
      console.log('[EditProduct] Fetching product by id:', productId);
      // Fetch all and find by id - filter() doesn't support system field 'id'
      const all = await base44.entities.Product.list('-updated_date', 1000);
      const found = all.find(p => p.id === productId) || null;
      console.log('[EditProduct] Total products fetched:', all.length, '| Found:', found?.name);
      return found;
    },
    enabled: !!productId,
  });

  const [formDataInitialized, setFormDataInitialized] = useState(!productId); // true if creating new

  useEffect(() => {
    // Need both product and categories before we can prefill
    if (!existingProduct || isLoadingCategories_q) return;
    // Only initialize once
    if (formDataInitialized) return;

    console.log('[EditProduct] Initializing form. Product:', existingProduct, 'Categories loaded:', categories.length);

    // Derive vehicle_type from category if not stored on product
    let vehicleType = (existingProduct.vehicle_type || '').toLowerCase();
    if (!vehicleType && existingProduct.category_id) {
      const matchedCat = categories.find(c => c.id === existingProduct.category_id);
      vehicleType = matchedCat?.vehicle_type || '';
      console.log('[EditProduct] Derived vehicle_type from category:', vehicleType, '| category name:', matchedCat?.name);
    }

    const prefilled = {
      name: existingProduct.name || '',
      product_code: existingProduct.product_code || '',
      description: existingProduct.description || '',
      brand: existingProduct.brand || '',
      vehicle_type: vehicleType,
      category_id: existingProduct.category_id || '',
      image_url: existingProduct.image_url || '',
      images: existingProduct.images || [],
      stock_quantity: existingProduct.stock_quantity != null ? String(existingProduct.stock_quantity) : '',
      price: existingProduct.price != null ? String(existingProduct.price) : '',
      original_price: existingProduct.original_price != null ? String(existingProduct.original_price) : '',
      is_active: existingProduct.is_active ?? true,
      is_featured: existingProduct.is_featured ?? false,
      delivery_options: existingProduct.delivery_options || ['home_delivery'],
      compatible_vehicles: existingProduct.compatible_vehicles || [],
      specifications: existingProduct.specifications || [],
      slug: existingProduct.slug || '',
      rating: existingProduct.rating,
      review_count: existingProduct.review_count,
      delivery_days: existingProduct.delivery_days,
      fitment_mode: existingProduct.fitment_mode || 'manual_confirmation',
    };

    console.log('[EditProduct] Step 1 → vehicle_type:', prefilled.vehicle_type, '| category_id:', prefilled.category_id);
    console.log('[EditProduct] Step 2 → name:', prefilled.name, '| SKU:', prefilled.product_code, '| brand:', prefilled.brand);
    console.log('[EditProduct] Step 4 → price:', prefilled.price, '| stock:', prefilled.stock_quantity);
    console.log('[EditProduct] Full prefilled formData:', prefilled);

    setFormData(prefilled);
    setFormDataInitialized(true);
    // In edit mode, skip the Category step - jump straight to Details
    setCurrentStep(2);
  }, [existingProduct, categories, isLoadingCategories_q, formDataInitialized]);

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
      // Category is optional now - only validate vehicle type if needed for form flow
    }
    
    if (step === 2) {
      if (!formData.name) newErrors.name = 'Product name is required';
      if (!formData.product_code) newErrors.product_code = 'Product code/SKU is required';
    }
    
    // All other steps are optional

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
      price: formData.price ? parseFloat(formData.price) : undefined,
      original_price: formData.original_price ? parseFloat(formData.original_price) : undefined,
      stock_quantity: formData.stock_quantity ? parseInt(formData.stock_quantity) : 10,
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
           category_id: '',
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

  // Shared section renderers (used in both wizard steps and flat edit mode)
  const renderCategorySection = () => (
    <div className="bg-white rounded-xl p-6">
      <h2 className="text-lg font-semibold text-[#1A1A1A] mb-4">Category</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label>Vehicle Type</Label>
          <Select value={formData.vehicle_type} onValueChange={(v) => { handleInputChange('vehicle_type', v); handleInputChange('category_id', ''); }}>
            <SelectTrigger className="mt-1 h-11"><SelectValue placeholder="Select vehicle type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="car">Car</SelectItem>
              <SelectItem value="bike">Bike</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Subcategory</Label>
          <Select value={formData.category_id} onValueChange={(v) => handleInputChange('category_id', v)} disabled={!formData.vehicle_type}>
            <SelectTrigger className="mt-1 h-11"><SelectValue placeholder="Select subcategory" /></SelectTrigger>
            <SelectContent>
              {filteredCategories.filter(c => c.parent_id).map(cat => (
                <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );

  const renderDetailsSection = () => (
    <div className="bg-white rounded-xl p-6">
      <h2 className="text-lg font-semibold text-[#1A1A1A] mb-4">Product Details</h2>
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>Product Name *</Label>
            <AutoCapitalizeInput value={formData.name} onChange={(e) => handleInputChange('name', e.target.value)} className={`mt-1 h-11 ${errors.name ? 'border-red-500' : ''}`} />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>
          <div>
            <Label>Product Code/SKU *</Label>
            <Input value={formData.product_code} onChange={(e) => handleInputChange('product_code', e.target.value)} className={`mt-1 h-11 ${errors.product_code ? 'border-red-500' : ''}`} placeholder="Unique SKU" />
            {errors.product_code && <p className="text-xs text-red-500 mt-1">{errors.product_code}</p>}
          </div>
        </div>
        <div>
          <Label>Brand</Label>
          <AutoCapitalizeInput value={formData.brand} onChange={(e) => handleInputChange('brand', e.target.value)} className="mt-1 h-11" />
        </div>
        <div>
          <Label>Description</Label>
          <AutoCapitalizeTextarea value={formData.description} onChange={(e) => handleInputChange('description', e.target.value)} className="mt-1" rows={4} placeholder="Enter detailed product description..." />
        </div>
        <div>
          <div className="flex items-center justify-between mb-2">
            <Label>Technical Specifications</Label>
            <Button type="button" onClick={addSpecification} variant="outline" size="sm"><Plus className="w-4 h-4 mr-1" />Add Spec</Button>
          </div>
          <div className="space-y-2">
            {(formData.specifications || []).map((spec, idx) => (
              <div key={idx} className="grid grid-cols-2 gap-2">
                <AutoCapitalizeInput placeholder="Label (e.g., Size)" value={spec.label} onChange={(e) => updateSpecification(idx, 'label', e.target.value)} className="h-9" />
                <div className="flex gap-2">
                  <AutoCapitalizeInput placeholder="Value (e.g., 15mm)" value={spec.value} onChange={(e) => updateSpecification(idx, 'value', e.target.value)} className="h-9" />
                  <Button type="button" variant="outline" onClick={() => removeSpecification(idx)} className="h-9 px-2 border-red-200 text-red-600"><Trash2 className="w-4 h-4" /></Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderFitmentSection = () => (
    <div className="bg-white rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-[#1A1A1A]">Fitment Details</h2>
          <p className="text-xs text-[#6B6B6B] mt-1">{formData.vehicle_type === 'car' ? 'Select compatible car models' : 'Enter bike fitment details'}</p>
        </div>
        {(formData.compatible_vehicles || []).length > 0 && (
          <Button type="button" onClick={addCompatibleVehicle} variant="outline" size="sm"><Plus className="w-4 h-4 mr-1" />Add</Button>
        )}
      </div>
      <div className="space-y-3">
        {(formData.compatible_vehicles || []).map((vehicle, idx) => (
          <div key={idx} className="p-4 bg-[#F4F4F4] rounded-lg space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Make *</Label>
                {formData.vehicle_type === 'car' ? (
                  <Select value={vehicle.make} onValueChange={(v) => { updateCompatibleVehicle(idx, 'make', v); updateCompatibleVehicle(idx, 'model', ''); }}>
                    <SelectTrigger className="h-9 mt-1"><SelectValue placeholder="Select make" /></SelectTrigger>
                    <SelectContent className="max-h-64">{Object.keys(CAR_BRANDS_MODELS).sort().map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                  </Select>
                ) : (
                  <AutoCapitalizeInput placeholder="e.g., Honda" value={vehicle.make} onChange={(e) => updateCompatibleVehicle(idx, 'make', e.target.value)} className="h-9 mt-1" />
                )}
              </div>
              <div>
                <Label className="text-xs">Model *</Label>
                {formData.vehicle_type === 'car' && vehicle.make ? (
                  <Select value={vehicle.model} onValueChange={(v) => updateCompatibleVehicle(idx, 'model', v)}>
                    <SelectTrigger className="h-9 mt-1"><SelectValue placeholder="Select model" /></SelectTrigger>
                    <SelectContent className="max-h-64">{(CAR_BRANDS_MODELS[vehicle.make] || []).sort().map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                  </Select>
                ) : (
                  <AutoCapitalizeInput placeholder={formData.vehicle_type === 'car' ? 'Select make first' : 'e.g., Civic'} value={vehicle.model} onChange={(e) => updateCompatibleVehicle(idx, 'model', e.target.value)} className="h-9 mt-1" disabled={formData.vehicle_type === 'car' && !vehicle.make} />
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <Label className="text-xs">Year From</Label>
                <Input placeholder="2015" type="number" value={vehicle.year_from} onChange={(e) => updateCompatibleVehicle(idx, 'year_from', e.target.value)} className="h-9 mt-1" />
              </div>
              <div>
                <Label className="text-xs">Year To</Label>
                <Input placeholder="2020" type="number" value={vehicle.year_to} onChange={(e) => updateCompatibleVehicle(idx, 'year_to', e.target.value)} className="h-9 mt-1" />
              </div>
              <div>
                <Label className="text-xs">Engine (cc)</Label>
                <Input placeholder="e.g., 1498" value={vehicle.engine || ''} onChange={(e) => updateCompatibleVehicle(idx, 'engine', e.target.value)} onBlur={(e) => { const v = e.target.value.trim(); if (v && !v.includes('cc') && /^\d+$/.test(v)) updateCompatibleVehicle(idx, 'engine', v + 'cc'); }} className="h-9 mt-1" />
              </div>
              <div>
                <Label className="text-xs">Fuel Type</Label>
                <Select value={vehicle.fuel_type || ''} onValueChange={(v) => updateCompatibleVehicle(idx, 'fuel_type', v)}>
                  <SelectTrigger className="h-9 mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="petrol">Petrol</SelectItem>
                    <SelectItem value="diesel">Diesel</SelectItem>
                    <SelectItem value="hybrid">Hybrid</SelectItem>
                    <SelectItem value="electric">Electric</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button type="button" variant="outline" onClick={() => removeCompatibleVehicle(idx)} className="h-8 px-3 border-red-200 text-red-600 text-xs"><Trash2 className="w-3 h-3 mr-1" />Remove</Button>
          </div>
        ))}
      </div>
      {(formData.compatible_vehicles || []).length === 0 && (
        <Button type="button" onClick={addCompatibleVehicle} variant="outline" className="w-full h-11 mt-2"><Plus className="w-4 h-4 mr-2" />Add Fitment Details</Button>
      )}
    </div>
  );

  const renderPricingSection = () => (
    <div className="bg-white rounded-xl p-6">
      <h2 className="text-lg font-semibold text-[#1A1A1A] mb-4">Pricing & Stock</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Label>Price (₹)</Label>
          <Input type="number" step="0.01" value={formData.price} onChange={(e) => handleInputChange('price', e.target.value)} className="mt-1 h-11" placeholder="0.00" />
        </div>
        <div>
          <Label>Original Price (₹)</Label>
          <Input type="number" step="0.01" value={formData.original_price} onChange={(e) => handleInputChange('original_price', e.target.value)} className="mt-1 h-11" placeholder="0.00" />
          <p className="text-xs text-[#6B6B6B] mt-1">For showing discounts</p>
        </div>
        <div>
          <Label>Stock Quantity</Label>
          <Input type="number" value={formData.stock_quantity} onChange={(e) => handleInputChange('stock_quantity', e.target.value)} className="mt-1 h-11" placeholder="0" />
        </div>
      </div>
    </div>
  );

  const renderImagesSection = () => (
    <div className="bg-white rounded-xl p-6">
      <h2 className="text-lg font-semibold text-[#1A1A1A] mb-4">Product Images</h2>
      <div className="mb-4">
        <Label>Main Image</Label>
        <div className="mt-2">
          {formData.image_url ? (
            <div className="relative inline-block">
              <img src={formData.image_url} alt="Main" className="w-36 h-36 object-cover rounded-lg border-2 border-[#003A70]" />
              <button type="button" onClick={() => handleInputChange('image_url', '')} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"><X className="w-3 h-3" /></button>
              <div className="absolute bottom-1 left-1 bg-[#003A70] text-white text-xs px-1.5 py-0.5 rounded">Primary</div>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center w-36 h-36 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-[#F4F4F4]">
              <Upload className="w-7 h-7 text-[#6B6B6B] mb-1" /><span className="text-xs text-[#6B6B6B]">Upload</span>
              <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, false)} className="hidden" disabled={uploading} />
            </label>
          )}
        </div>
      </div>
      <div>
        <Label>Gallery Images</Label>
        <div className="mt-2 flex flex-wrap gap-2">
          {(formData.images || []).map((img, idx) => (
            <div key={idx} className="relative">
              <img src={img} alt={`Gallery ${idx + 1}`} className="w-24 h-24 object-cover rounded-lg" />
              <button type="button" onClick={() => removeGalleryImage(idx)} className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600"><X className="w-3 h-3" /></button>
            </div>
          ))}
          <label className="flex flex-col items-center justify-center w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-[#F4F4F4]">
            <Upload className="w-5 h-5 text-[#6B6B6B] mb-1" /><span className="text-xs text-[#6B6B6B]">Add</span>
            <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, true)} className="hidden" disabled={uploading} />
          </label>
        </div>
      </div>
    </div>
  );

  const renderDeliverySection = () => (
    <div className="bg-white rounded-xl p-6">
      <h2 className="text-lg font-semibold text-[#1A1A1A] mb-4">Delivery Options</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          { id: 'home_delivery', label: 'Home Delivery', desc: "Delivered to customer's address" },
          { id: 'click_collect', label: 'Click & Collect', desc: 'Customer picks up from collection point' },
          { id: 'garage_service', label: 'Garage Service', desc: 'Installed at partner garage' },
        ].map(opt => (
          <div key={opt.id} className={`flex items-start gap-3 p-4 border rounded-lg cursor-pointer transition-colors ${(formData.delivery_options || []).includes(opt.id) ? 'border-[#003A70] bg-blue-50' : 'border-gray-200'}`} onClick={() => toggleDeliveryOption(opt.id)}>
            <Checkbox id={opt.id} checked={(formData.delivery_options || []).includes(opt.id)} onCheckedChange={() => toggleDeliveryOption(opt.id)} className="mt-0.5" />
            <div>
              <Label htmlFor={opt.id} className="cursor-pointer font-semibold text-sm">{opt.label}</Label>
              <p className="text-xs text-[#6B6B6B] mt-0.5">{opt.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderVisibilitySection = () => (
    <div className="bg-white rounded-xl p-6">
      <h2 className="text-lg font-semibold text-[#1A1A1A] mb-4">Visibility Settings</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
          <div>
            <Label className="font-semibold">Publish Product</Label>
            <p className="text-xs text-[#6B6B6B] mt-1">{formData.is_active ? 'Visible to customers' : 'Hidden (draft)'}</p>
          </div>
          <Switch checked={formData.is_active} onCheckedChange={(v) => handleInputChange('is_active', v)} />
        </div>
        <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
          <div>
            <Label className="font-semibold">Featured Product</Label>
            <p className="text-xs text-[#6B6B6B] mt-1">Show on homepage</p>
          </div>
          <Switch checked={formData.is_featured} onCheckedChange={(v) => handleInputChange('is_featured', v)} />
        </div>
      </div>
    </div>
  );

  // In edit mode: show spinner until product fetched, categories loaded, and form prefilled
  if (productId && (isLoadingProduct || isLoadingCategories_q || !formDataInitialized)) {
    return (
      <AdminLayout currentPage="AdminProducts">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="flex flex-col items-center gap-3 text-[#6B6B6B]">
            <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
            <p className="text-sm">Loading product data…</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  // ── EDIT MODE: all sections visible at once ──────────────────────────────
  if (productId) {
    const handleEditSubmit = async () => {
      if (!formData.name || !formData.product_code) {
        setErrors({ name: !formData.name ? 'Required' : undefined, product_code: !formData.product_code ? 'Required' : undefined });
        return;
      }
      const { id, created_date, updated_date, created_by, created_by_id, entity_name, app_id, is_sample, is_deleted, deleted_date, environment, subcategory_id, ...cleanData } = formData;
      const cleanedVehicles = (cleanData.compatible_vehicles || []).map(v => ({ ...v, year_from: v.year_from ? parseInt(v.year_from) : undefined, year_to: v.year_to ? parseInt(v.year_to) : undefined }));
      const dataToSave = { ...cleanData, price: formData.price ? parseFloat(formData.price) : undefined, original_price: formData.original_price ? parseFloat(formData.original_price) : undefined, stock_quantity: formData.stock_quantity ? parseInt(formData.stock_quantity) : 10, compatible_vehicles: cleanedVehicles };
      await saveProductMutation.mutateAsync(dataToSave);
      navigate(createPageUrl('AdminProducts'));
    };

    return (
      <AdminLayout currentPage="AdminProducts">
        <header className="bg-white border-b border-gray-200 p-6 lg:p-8">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(createPageUrl('AdminProducts'))} className="p-2 -ml-2 hover:bg-gray-100 rounded-lg"><ChevronLeft className="w-6 h-6" /></button>
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-[#1A1A1A]">Edit Product</h1>
              <p className="text-[#6B6B6B] text-sm mt-1">{existingProduct?.name}</p>
            </div>
          </div>
        </header>
        <div className="max-w-5xl mx-auto px-4 lg:px-8 py-6 space-y-6">
          {renderCategorySection()}
          {renderDetailsSection()}
          {renderFitmentSection()}
          {renderPricingSection()}
          {renderImagesSection()}
          {renderDeliverySection()}
          {renderVisibilitySection()}
          <div className="flex justify-end gap-3 pb-8">
            <Button type="button" variant="outline" onClick={() => navigate(createPageUrl('AdminProducts'))} className="h-12 px-6">Cancel</Button>
            <Button type="button" onClick={handleEditSubmit} disabled={saveProductMutation.isPending || uploading} className="h-12 px-8 bg-[#003A70] hover:bg-[#002855]">
              {saveProductMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Check className="w-5 h-5 mr-2" />}
              Save Changes
            </Button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  // ── CREATE MODE: step-by-step wizard ─────────────────────────────────────
  return (
    <AdminLayout currentPage="AdminProducts">
      <header className="bg-white border-b border-gray-200 p-6 lg:p-8">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(createPageUrl('AdminProducts'))} className="p-2 -ml-2 hover:bg-gray-100 rounded-lg">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-[#1A1A1A]">Add New Product</h1>
            <p className="text-[#6B6B6B] text-sm mt-1">Step {currentStep} of 7</p>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 lg:px-8 py-6">
        <ProductFormSteps currentStep={currentStep} />

        {currentStep === 1 && (
          <div className="bg-white rounded-xl p-6">
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-4">Category Selection</h2>
            <div className="space-y-4">
              <div>
                <Label htmlFor="vehicle_type">Vehicle Type *</Label>
                <Select value={formData.vehicle_type} onValueChange={(v) => { handleInputChange('vehicle_type', v); handleInputChange('category_id', ''); handleInputChange('subcategory_id', ''); }}>
                  <SelectTrigger className={`mt-1 h-11 ${errors.vehicle_type ? 'border-red-500' : ''}`}><SelectValue placeholder="Select vehicle type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="car">Car</SelectItem>
                    <SelectItem value="bike">Bike</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="category_id">Subcategory *</Label>
                <Select value={formData.category_id} onValueChange={(v) => handleInputChange('category_id', v)} disabled={!formData.vehicle_type}>
                  <SelectTrigger className={`mt-1 h-11 ${errors.category_id ? 'border-red-500' : ''}`}><SelectValue placeholder="Select subcategory" /></SelectTrigger>
                  <SelectContent>
                    {filteredCategories.filter(c => c.parent_id).map(cat => (
                      <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}
        {currentStep === 2 && renderDetailsSection()}
        {currentStep === 3 && renderFitmentSection()}
        {currentStep === 4 && renderPricingSection()}
        {currentStep === 5 && renderImagesSection()}
        {currentStep === 6 && renderDeliverySection()}
        {currentStep === 7 && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6">
              <h2 className="text-lg font-semibold text-[#1A1A1A] mb-4">Review Product</h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><p className="text-[#6B6B6B]">Vehicle Type</p><p className="font-semibold capitalize">{formData.vehicle_type}</p></div>
                <div><p className="text-[#6B6B6B]">Category</p><p className="font-semibold">{categories.find(c => c.id === formData.category_id)?.name || '-'}</p></div>
                <div><p className="text-[#6B6B6B]">Product Name</p><p className="font-semibold">{formData.name}</p></div>
                <div><p className="text-[#6B6B6B]">SKU</p><p className="font-semibold">{formData.product_code}</p></div>
                <div><p className="text-[#6B6B6B]">Price</p><p className="font-semibold">{formData.price ? `₹${formData.price}` : 'Not set'}</p></div>
                <div><p className="text-[#6B6B6B]">Stock</p><p className="font-semibold">{formData.stock_quantity || 10} units</p></div>
                <div><p className="text-[#6B6B6B]">Fitments</p><p className="font-semibold">{formData.compatible_vehicles?.length || 0} added</p></div>
                <div><p className="text-[#6B6B6B]">Images</p><p className="font-semibold">{(formData.image_url ? 1 : 0) + (formData.images?.length || 0)} uploaded</p></div>
              </div>
              {formData.image_url && <div className="mt-4"><p className="text-[#6B6B6B] text-sm mb-2">Main Image</p><img src={formData.image_url} alt="Preview" className="w-32 h-32 object-cover rounded-lg" /></div>}
            </div>
            {renderVisibilitySection()}
          </div>
        )}

        <div className="flex gap-3 mt-6">
          {currentStep > 1 && (
            <Button type="button" variant="outline" onClick={() => setCurrentStep(p => Math.max(p - 1, 1))} className="h-12 px-6">
              <ChevronLeft className="w-5 h-5 mr-2" />Previous
            </Button>
          )}
          <div className="flex-1" />
          {currentStep < 7 ? (
            <Button type="button" onClick={handleNext} className="h-12 px-8 bg-[#003A70] hover:bg-[#002855]">
              Next<ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          ) : (
            <>
              <Button type="button" variant="outline" onClick={() => handleSubmit(true)} disabled={saveProductMutation.isPending || uploading} className="h-12 px-6">
                {saveProductMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Plus className="w-5 h-5 mr-2" />}Save & Add Another
              </Button>
              <Button type="button" onClick={() => handleSubmit(false)} disabled={saveProductMutation.isPending || uploading} className="h-12 px-8 bg-[#003A70] hover:bg-[#002855]">
                {saveProductMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Check className="w-5 h-5 mr-2" />}Save & Exit
              </Button>
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}