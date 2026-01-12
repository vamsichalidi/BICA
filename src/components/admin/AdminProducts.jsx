import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus, Pencil, Trash2, Search, Loader2, Car, Bike, Wrench, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import FitmentEditor from './FitmentEditor';
import ImageUploader from './ImageUploader';

const CATEGORIES = {
  car: [
    { id: 'car-parts', name: 'Car Parts' },
    { id: 'batteries', name: 'Batteries' },
    { id: 'oils', name: 'Oils' },
    { id: 'wiper-blades', name: 'Wiper Blades' },
    { id: 'bulbs', name: 'Bulbs' },
    { id: 'winter', name: 'Winter' },
    { id: 'accessories-care', name: 'Car Accessories & Car Care' },
    { id: 'tools', name: 'Tools' },
    { id: 'travel-touring', name: 'Travel & Touring' },
    { id: 'performance', name: 'Performance' },
    { id: 'clearance', name: 'Clearance' },
  ],
  bike: [
    { id: 'bike-parts', name: 'Bike Parts' },
    { id: 'batteries', name: 'Batteries' },
    { id: 'oils', name: 'Oils' },
    { id: 'bulbs', name: 'Bulbs' },
    { id: 'accessories', name: 'Bike Accessories' },
    { id: 'tools', name: 'Tools' },
    { id: 'performance', name: 'Performance' },
    { id: 'clearance', name: 'Clearance' },
  ],
};

const DELIVERY_OPTIONS = [
  { id: 'home_delivery', name: 'Home Delivery' },
  { id: 'click_collect', name: 'Click & Collect' },
  { id: 'garage_service', name: 'Garage Service' },
];

const emptyForm = {
  name: '', description: '', price: '', original_price: '',
  sku: '', brand: '', category_id: '', image_url: '', images: [], stock_quantity: '',
  is_featured: false, is_active: true, delivery_days: '3', vehicle_type: '', compatible_vehicles: [],
  delivery_options: ['home_delivery', 'click_collect', 'garage_service']
};

export default function AdminProducts() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [formData, setFormData] = useState(emptyForm);
  const [activeTab, setActiveTab] = useState('details');

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['adminProducts'],
    queryFn: () => base44.entities.Product.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Product.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      toast.success('Product created');
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Product.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      toast.success('Product updated');
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Product.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      toast.success('Product deleted');
    },
  });

  const resetForm = () => {
    setFormData(emptyForm);
    setEditingProduct(null);
    setShowForm(false);
    setActiveTab('details');
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || '',
      description: product.description || '',
      price: product.price?.toString() || '',
      original_price: product.original_price?.toString() || '',
      sku: product.sku || '',
      brand: product.brand || '',
      category_id: product.category_id || '',
      image_url: product.image_url || '',
      images: product.images || [],
      stock_quantity: product.stock_quantity?.toString() || '',
      is_featured: product.is_featured || false,
      is_active: product.is_active !== false,
      delivery_days: product.delivery_days?.toString() || '3',
      vehicle_type: product.vehicle_type || (product.category_id?.includes('bike') ? 'bike' : 'car'),
      compatible_vehicles: product.compatible_vehicles || [],
      delivery_options: product.delivery_options || ['home_delivery', 'click_collect', 'garage_service']
    });
    setShowForm(true);
  };

  // Validation for all products
  const productValidation = {
    hasVehicleType: !!formData.vehicle_type,
    hasCategory: !!formData.category_id,
    hasFitment: formData.compatible_vehicles?.length > 0,
    hasImage: !!formData.image_url,
    hasPrice: !!formData.price && parseFloat(formData.price) > 0,
    hasStock: !!formData.stock_quantity && parseInt(formData.stock_quantity) >= 0,
  };
  const isProductValid = Object.values(productValidation).every(v => v);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate vehicle type and category are selected
    if (!formData.vehicle_type) {
      toast.error('Please select a vehicle type (Car, Bike, or Service)');
      return;
    }
    if (!formData.category_id) {
      toast.error('Please select a category');
      return;
    }
    
    // Validate all required fields
    if (!isProductValid) {
      const missing = [];
      if (!productValidation.hasVehicleType) missing.push('Vehicle type');
      if (!productValidation.hasCategory) missing.push('Category');
      if (!productValidation.hasFitment) missing.push('Fitment details');
      if (!productValidation.hasImage) missing.push('Main image');
      if (!productValidation.hasPrice) missing.push('Price');
      if (!productValidation.hasStock) missing.push('Stock quantity');
      toast.error(`Missing required fields: ${missing.join(', ')}`);
      return;
    }

    const data = {
      name: formData.name,
      slug: formData.name.toLowerCase().replace(/\s+/g, '-'),
      description: formData.description,
      price: parseFloat(formData.price),
      original_price: formData.original_price ? parseFloat(formData.original_price) : null,
      sku: formData.sku,
      brand: formData.brand,
      category_id: formData.category_id,
      vehicle_type: formData.vehicle_type,
      image_url: formData.image_url,
      images: formData.images,
      stock_quantity: parseInt(formData.stock_quantity) || 0,
      is_featured: formData.is_featured,
      is_active: formData.is_active,
      delivery_days: parseInt(formData.delivery_days) || 3,
      compatible_vehicles: formData.compatible_vehicles,
      delivery_options: formData.delivery_options,
    };

    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct.id, data });
    } else {
      createMutation.mutate(data);
    }
  };



  const getCategories = () => {
    if (formData.vehicle_type === 'bike') return CATEGORIES.bike;
    return CATEGORIES.car;
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         p.sku?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || p.vehicle_type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-[#1A1A1A]">Products</h1>
        <Button onClick={() => setShowForm(true)} className="bg-[#003A70] hover:bg-[#002855]">
          <Plus className="w-4 h-4 mr-2" />
          Add Product
        </Button>
      </div>

      {/* Filters */}
      <Card className="bg-white">
        <CardContent className="p-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B6B6B]" />
              <Input
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-full sm:w-40 h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="car">Car</SelectItem>
                <SelectItem value="bike">Bike</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Products Table */}
      <Card className="bg-white">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left py-2 px-3 text-xs font-medium text-[#6B6B6B]">Product</th>
                  <th className="text-left py-2 px-3 text-xs font-medium text-[#6B6B6B] hidden sm:table-cell">Category</th>
                  <th className="text-right py-2 px-3 text-xs font-medium text-[#6B6B6B]">Price</th>
                  <th className="text-right py-2 px-3 text-xs font-medium text-[#6B6B6B]">Stock</th>
                  <th className="text-right py-2 px-3 text-xs font-medium text-[#6B6B6B]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center">
                      <Loader2 className="w-5 h-5 animate-spin mx-auto text-[#003A70]" />
                    </td>
                  </tr>
                ) : filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#6B6B6B] text-sm">No products found</td>
                  </tr>
                ) : filteredProducts.map((product) => (
                  <tr key={product.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 bg-gray-100 rounded overflow-hidden shrink-0">
                          {product.image_url && <img src={product.image_url} alt="" className="w-full h-full object-contain" />}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#1A1A1A] truncate">{product.name}</p>
                          <p className="text-xs text-[#6B6B6B]">{product.brand || product.sku || '-'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-2 px-3 text-sm text-[#6B6B6B] hidden sm:table-cell">
                      {product.category_id || '-'}
                    </td>
                    <td className="py-2 px-3 text-right text-sm font-medium">₹{product.price?.toLocaleString()}</td>
                    <td className="py-2 px-3 text-right">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        (product.stock_quantity || 0) === 0 ? 'bg-red-100 text-red-800' :
                        (product.stock_quantity || 0) < 10 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {product.stock_quantity || 0}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(product)}>
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-7 w-7 text-red-500"
                          onClick={() => deleteMutation.mutate(product.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Product Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto p-0">
          <DialogHeader className="p-4 pb-0">
            <DialogTitle>{editingProduct ? 'Edit Product' : 'Add Product'}</DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit}>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="w-full rounded-none border-b bg-transparent h-auto p-0">
                <TabsTrigger value="details" className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-[#003A70] data-[state=active]:bg-transparent py-2">
                  Details
                </TabsTrigger>
                <TabsTrigger value="fitment" className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-[#003A70] data-[state=active]:bg-transparent py-2">
                  Fitment
                </TabsTrigger>
              </TabsList>

              <div className="p-4 space-y-4">
                <TabsContent value="details" className="mt-0 space-y-4">
                  {/* Vehicle Type */}
                  <div>
                    <Label className="text-sm">Vehicle Type *</Label>
                    <Select 
                      value={formData.vehicle_type} 
                      onValueChange={(v) => setFormData(prev => ({ ...prev, vehicle_type: v, category_id: '' }))}
                    >
                      <SelectTrigger className={`h-9 mt-1 ${!formData.vehicle_type ? 'border-red-300' : ''}`}>
                        <SelectValue placeholder="Select vehicle type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="car">
                          <span className="flex items-center gap-2"><Car className="w-4 h-4" /> Car</span>
                        </SelectItem>
                        <SelectItem value="bike">
                          <span className="flex items-center gap-2"><Bike className="w-4 h-4" /> Bike</span>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    {!formData.vehicle_type && (
                      <p className="text-xs text-red-500 mt-1">Required</p>
                    )}
                  </div>

                  {/* Name & SKU */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-sm">Name *</Label>
                      <Input
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        className="h-9 mt-1"
                        required
                      />
                    </div>
                    <div>
                      <Label className="text-sm">SKU</Label>
                      <Input
                        value={formData.sku}
                        onChange={(e) => setFormData(prev => ({ ...prev, sku: e.target.value }))}
                        className="h-9 mt-1"
                      />
                    </div>
                  </div>

                  {/* Category & Brand */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-sm">Category *</Label>
                      <Select 
                        value={formData.category_id} 
                        onValueChange={(v) => setFormData(prev => ({ ...prev, category_id: v }))}
                        disabled={!formData.vehicle_type}
                      >
                        <SelectTrigger className={`h-9 mt-1 ${!formData.category_id && formData.vehicle_type ? 'border-red-300' : ''}`}>
                          <SelectValue placeholder={formData.vehicle_type ? "Select category" : "Select type first"} />
                        </SelectTrigger>
                        <SelectContent>
                          {getCategories().map(cat => (
                            <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {!formData.category_id && formData.vehicle_type && (
                        <p className="text-xs text-red-500 mt-1">Required</p>
                      )}
                    </div>
                    <div>
                      <Label className="text-sm">Brand</Label>
                      <Input
                        value={formData.brand}
                        onChange={(e) => setFormData(prev => ({ ...prev, brand: e.target.value }))}
                        className="h-9 mt-1"
                      />
                    </div>
                  </div>

                  {/* Price & Stock */}
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <Label className="text-sm">Price (₹) *</Label>
                      <Input
                        type="number"
                        value={formData.price}
                        onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                        className="h-9 mt-1"
                        required
                      />
                    </div>
                    <div>
                      <Label className="text-sm">MRP (₹)</Label>
                      <Input
                        type="number"
                        value={formData.original_price}
                        onChange={(e) => setFormData(prev => ({ ...prev, original_price: e.target.value }))}
                        className="h-9 mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-sm">Stock *</Label>
                      <Input
                        type="number"
                        value={formData.stock_quantity}
                        onChange={(e) => setFormData(prev => ({ ...prev, stock_quantity: e.target.value }))}
                        className="h-9 mt-1"
                      />
                    </div>
                  </div>

                  {/* Delivery Options */}
                  <div>
                    <Label className="text-sm">Delivery Options</Label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {DELIVERY_OPTIONS.map(opt => (
                        <label key={opt.id} className="flex items-center gap-1.5 text-sm cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.delivery_options?.includes(opt.id)}
                            onChange={(e) => {
                              const opts = formData.delivery_options || [];
                              if (e.target.checked) {
                                setFormData(prev => ({ ...prev, delivery_options: [...opts, opt.id] }));
                              } else {
                                setFormData(prev => ({ ...prev, delivery_options: opts.filter(o => o !== opt.id) }));
                              }
                            }}
                            className="rounded border-gray-300"
                          />
                          {opt.name}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <Label className="text-sm">Description</Label>
                    <Textarea
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      rows={2}
                      className="mt-1"
                    />
                  </div>

                  {/* Images */}
                  <div>
                    <Label className="text-sm">Product Images *</Label>
                    <div className="mt-1">
                      <ImageUploader
                        mainImage={formData.image_url}
                        additionalImages={formData.images}
                        onMainImageChange={(url) => setFormData(prev => ({ ...prev, image_url: url }))}
                        onImagesChange={(imgs) => setFormData(prev => ({ ...prev, images: imgs }))}
                      />
                    </div>
                  </div>

                  {/* Featured & Active */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between py-2">
                      <Label className="text-sm">Featured Product</Label>
                      <Switch
                        checked={formData.is_featured}
                        onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_featured: checked }))}
                      />
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <div>
                        <Label className="text-sm">Publish / Active</Label>
                        <p className="text-xs text-[#6B6B6B]">Product visible to customers</p>
                      </div>
                      <Switch
                        checked={formData.is_active}
                        onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
                      />
                    </div>
                  </div>

                  {/* Validation Checklist */}
                  <div className="bg-gray-50 rounded-lg p-3 space-y-2">
                    <p className="text-xs font-medium text-[#6B6B6B] flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      Required before saving:
                    </p>
                    <div className="grid grid-cols-2 gap-1 text-xs">
                      {[
                        { key: 'hasVehicleType', label: 'Vehicle type' },
                        { key: 'hasCategory', label: 'Category' },
                        { key: 'hasFitment', label: 'Fitment added' },
                        { key: 'hasImage', label: 'Main image' },
                        { key: 'hasPrice', label: 'Price set' },
                        { key: 'hasStock', label: 'Stock quantity' },
                      ].map(({ key, label }) => (
                        <div key={key} className={`flex items-center gap-1 ${productValidation[key] ? 'text-green-600' : 'text-red-500'}`}>
                          {productValidation[key] ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                          {label}
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="fitment" className="mt-0">
                  <FitmentEditor
                    fitments={formData.compatible_vehicles}
                    onChange={(vehicles) => setFormData(prev => ({ ...prev, compatible_vehicles: vehicles }))}
                    vehicleType={formData.vehicle_type === 'service' ? 'car' : formData.vehicle_type}
                  />
                </TabsContent>
              </div>
            </Tabs>

            <div className="flex justify-end gap-2 p-4 border-t bg-gray-50">
              <Button type="button" variant="outline" size="sm" onClick={resetForm}>Cancel</Button>
              <Button 
                type="submit" 
                size="sm"
                className="bg-[#003A70] hover:bg-[#002855]"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {(createMutation.isPending || updateMutation.isPending) && (
                  <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                )}
                {editingProduct ? 'Update' : 'Create'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}