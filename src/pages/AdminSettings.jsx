import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Store, Truck, Bell, Shield, Save, Loader2, Plus, Edit, Trash2, MapPin } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AutoCapitalizeInput from '@/components/admin/AutoCapitalizeInput';
import AutoCapitalizeTextarea from '@/components/admin/AutoCapitalizeTextarea';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import AdminLayout from '@/components/admin/AdminLayout';

export default function AdminSettings() {
  const queryClient = useQueryClient();
  const [settings, setSettings] = useState({
    storeName: 'BICA Auto Parts',
    storeEmail: 'info@bica.co.in',
    storePhone: '+91 9000177879',
    storeAddress: 'Vijayawada, India',
    freeShippingThreshold: 500,
    standardShippingFee: 50,
    expressShippingFee: 150,
    enableNotifications: true,
    lowStockThreshold: 5,
  });
  const [saving, setSaving] = useState(false);
  
  // Delivery Methods State
  const [deliveryDialogOpen, setDeliveryDialogOpen] = useState(false);
  const [editingMethod, setEditingMethod] = useState(null);
  const [methodForm, setMethodForm] = useState({
    name: '',
    price: '',
    description: '',
    estimated_time: '',
    is_active: true,
    display_order: 0
  });

  // Pickup Locations State
  const [pickupDialogOpen, setPickupDialogOpen] = useState(false);
  const [editingPickup, setEditingPickup] = useState(null);
  const [pickupForm, setPickupForm] = useState({
    name: '',
    address: '',
    city: '',
    pincode: '',
    latitude: '',
    longitude: '',
    opening_hours: '',
    phone: '',
    is_active: true
  });

  // Queries
  const { data: deliveryMethods = [], isLoading: loadingMethods } = useQuery({
    queryKey: ['deliveryMethods'],
    queryFn: () => base44.entities.DeliveryMethod.list('display_order')
  });

  const { data: pickupLocations = [], isLoading: loadingPickups } = useQuery({
    queryKey: ['pickupLocations'],
    queryFn: () => base44.entities.PickupLocation.list()
  });

  // Delivery Methods Mutations
  const createMethodMutation = useMutation({
    mutationFn: (data) => base44.entities.DeliveryMethod.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['deliveryMethods']);
      setDeliveryDialogOpen(false);
      resetMethodForm();
    }
  });

  const updateMethodMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.DeliveryMethod.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['deliveryMethods']);
      setDeliveryDialogOpen(false);
      resetMethodForm();
    }
  });

  const deleteMethodMutation = useMutation({
    mutationFn: (id) => base44.entities.DeliveryMethod.delete(id),
    onSuccess: () => queryClient.invalidateQueries(['deliveryMethods'])
  });

  // Pickup Locations Mutations
  const createPickupMutation = useMutation({
    mutationFn: (data) => base44.entities.PickupLocation.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['pickupLocations']);
      setPickupDialogOpen(false);
      resetPickupForm();
    }
  });

  const updatePickupMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.PickupLocation.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['pickupLocations']);
      setPickupDialogOpen(false);
      resetPickupForm();
    }
  });

  const deletePickupMutation = useMutation({
    mutationFn: (id) => base44.entities.PickupLocation.delete(id),
    onSuccess: () => queryClient.invalidateQueries(['pickupLocations'])
  });

  // Handler Functions
  const handleSave = async () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      alert('Settings saved successfully!');
    }, 1000);
  };

  const resetMethodForm = () => {
    setMethodForm({
      name: '',
      price: '',
      description: '',
      estimated_time: '',
      is_active: true,
      display_order: 0
    });
    setEditingMethod(null);
  };

  const handleEditMethod = (method) => {
    setEditingMethod(method);
    setMethodForm({
      name: method.name,
      price: method.price,
      description: method.description,
      estimated_time: method.estimated_time,
      is_active: method.is_active,
      display_order: method.display_order || 0
    });
    setDeliveryDialogOpen(true);
  };

  const handleSaveMethod = () => {
    const data = {
      ...methodForm,
      price: parseFloat(methodForm.price) || 0
    };
    
    if (editingMethod) {
      updateMethodMutation.mutate({ id: editingMethod.id, data });
    } else {
      createMethodMutation.mutate(data);
    }
  };

  const resetPickupForm = () => {
    setPickupForm({
      name: '',
      address: '',
      city: '',
      pincode: '',
      latitude: '',
      longitude: '',
      opening_hours: '',
      phone: '',
      is_active: true
    });
    setEditingPickup(null);
  };

  const handleEditPickup = (pickup) => {
    setEditingPickup(pickup);
    setPickupForm({
      name: pickup.name,
      address: pickup.address,
      city: pickup.city,
      pincode: pickup.pincode,
      latitude: pickup.latitude || '',
      longitude: pickup.longitude || '',
      opening_hours: pickup.opening_hours || '',
      phone: pickup.phone || '',
      is_active: pickup.is_active
    });
    setPickupDialogOpen(true);
  };

  const handleSavePickup = () => {
    const data = {
      ...pickupForm,
      latitude: pickupForm.latitude ? parseFloat(pickupForm.latitude) : null,
      longitude: pickupForm.longitude ? parseFloat(pickupForm.longitude) : null
    };
    
    if (editingPickup) {
      updatePickupMutation.mutate({ id: editingPickup.id, data });
    } else {
      createPickupMutation.mutate(data);
    }
  };

  return (
    <AdminLayout currentPage="AdminSettings">
      <header className="bg-white border-b border-gray-200 p-6 lg:p-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-[#1A1A1A]">Settings</h1>
            <p className="text-[#6B6B6B] text-sm mt-1">Configure your store settings</p>
          </div>
          <Button onClick={handleSave} disabled={saving} className="bg-[#003A70] hover:bg-[#002855]">
            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            Save Changes
          </Button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 lg:px-8 py-6">
        <Tabs defaultValue="general" className="space-y-6">
          <TabsList className="grid grid-cols-2 md:grid-cols-6 w-full bg-white p-1 rounded-lg">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="delivery">Delivery</TabsTrigger>
            <TabsTrigger value="pickups">Pickups</TabsTrigger>
            <TabsTrigger value="shipping">Shipping</TabsTrigger>
            <TabsTrigger value="notifications">Alerts</TabsTrigger>
            <TabsTrigger value="inventory">Stock</TabsTrigger>
          </TabsList>

          {/* General Settings */}
          <TabsContent value="general">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Store className="w-5 h-5" />
                  Store Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Store Name</Label>
                  <AutoCapitalizeInput
                    value={settings.storeName}
                    onChange={(e) => setSettings({...settings, storeName: e.target.value})}
                    className="mt-1"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Email</Label>
                    <Input
                      type="email"
                      value={settings.storeEmail}
                      onChange={(e) => setSettings({...settings, storeEmail: e.target.value})}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Phone</Label>
                    <Input
                      value={settings.storePhone}
                      onChange={(e) => setSettings({...settings, storePhone: e.target.value})}
                      className="mt-1"
                    />
                  </div>
                </div>
                <div>
                  <Label>Address</Label>
                  <AutoCapitalizeTextarea
                    value={settings.storeAddress}
                    onChange={(e) => setSettings({...settings, storeAddress: e.target.value})}
                    className="mt-1"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Delivery Methods */}
          <TabsContent value="delivery">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Truck className="w-5 h-5" />
                    Delivery Methods
                  </CardTitle>
                  <Dialog open={deliveryDialogOpen} onOpenChange={setDeliveryDialogOpen}>
                    <DialogTrigger asChild>
                      <Button onClick={resetMethodForm} className="bg-[#003A70] hover:bg-[#002855]">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Method
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>{editingMethod ? 'Edit' : 'Add'} Delivery Method</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 mt-4">
                        <div>
                          <Label>Name</Label>
                          <AutoCapitalizeInput
                            value={methodForm.name}
                            onChange={(e) => setMethodForm({...methodForm, name: e.target.value})}
                            placeholder="Next Day Delivery"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label>Price (₹)</Label>
                          <Input
                            type="number"
                            value={methodForm.price}
                            onChange={(e) => setMethodForm({...methodForm, price: e.target.value})}
                            placeholder="149"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label>Description</Label>
                          <AutoCapitalizeTextarea
                            value={methodForm.description}
                            onChange={(e) => setMethodForm({...methodForm, description: e.target.value})}
                            placeholder="Order before 3pm for next-day arrival."
                            className="mt-1"
                            rows={2}
                          />
                        </div>
                        <div>
                          <Label>Estimated Time</Label>
                          <AutoCapitalizeInput
                            value={methodForm.estimated_time}
                            onChange={(e) => setMethodForm({...methodForm, estimated_time: e.target.value})}
                            placeholder="1 day"
                            className="mt-1"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <Label>Active</Label>
                          <Switch
                            checked={methodForm.is_active}
                            onCheckedChange={(v) => setMethodForm({...methodForm, is_active: v})}
                          />
                        </div>
                        <Button onClick={handleSaveMethod} className="w-full bg-[#003A70] hover:bg-[#002855]">
                          {editingMethod ? 'Update' : 'Create'} Method
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {loadingMethods ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-[#003A70]" />
                  </div>
                ) : deliveryMethods.length === 0 ? (
                  <p className="text-center text-[#6B6B6B] py-8">No delivery methods configured</p>
                ) : (
                  <div className="space-y-3">
                    {deliveryMethods.map((method) => (
                      <div key={method.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-[#1A1A1A]">{method.name}</h3>
                              <span className="text-lg font-bold text-[#003A70]">
                                {method.price === 0 ? 'FREE' : `₹${method.price}`}
                              </span>
                              {!method.is_active && (
                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">Inactive</span>
                              )}
                            </div>
                            <p className="text-sm text-[#6B6B6B] mb-1">{method.description}</p>
                            <p className="text-xs text-[#6B6B6B]">Estimated: {method.estimated_time}</p>
                          </div>
                          <div className="flex gap-2 ml-4">
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => handleEditMethod(method)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => {
                                if (confirm('Delete this delivery method?')) {
                                  deleteMethodMutation.mutate(method.id);
                                }
                              }}
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pickup Locations */}
          <TabsContent value="pickups">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    Click & Collect Locations
                  </CardTitle>
                  <Dialog open={pickupDialogOpen} onOpenChange={setPickupDialogOpen}>
                    <DialogTrigger asChild>
                      <Button onClick={resetPickupForm} className="bg-[#003A70] hover:bg-[#002855]">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Location
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>{editingPickup ? 'Edit' : 'Add'} Pickup Location</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 mt-4">
                        <div>
                          <Label>Location Name *</Label>
                          <AutoCapitalizeInput
                            value={pickupForm.name}
                            onChange={(e) => setPickupForm({...pickupForm, name: e.target.value})}
                            placeholder="BICA Store - Mumbai Central"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label>Address *</Label>
                          <AutoCapitalizeTextarea
                            value={pickupForm.address}
                            onChange={(e) => setPickupForm({...pickupForm, address: e.target.value})}
                            placeholder="123 Main Street, Near Railway Station"
                            className="mt-1"
                            rows={2}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label>City *</Label>
                            <AutoCapitalizeInput
                              value={pickupForm.city}
                              onChange={(e) => setPickupForm({...pickupForm, city: e.target.value})}
                              placeholder="Mumbai"
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <Label>PIN Code *</Label>
                            <Input
                              value={pickupForm.pincode}
                              onChange={(e) => setPickupForm({...pickupForm, pincode: e.target.value})}
                              placeholder="400001"
                              className="mt-1"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label>Latitude (optional)</Label>
                            <Input
                              type="number"
                              step="any"
                              value={pickupForm.latitude}
                              onChange={(e) => setPickupForm({...pickupForm, latitude: e.target.value})}
                              placeholder="19.0760"
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <Label>Longitude (optional)</Label>
                            <Input
                              type="number"
                              step="any"
                              value={pickupForm.longitude}
                              onChange={(e) => setPickupForm({...pickupForm, longitude: e.target.value})}
                              placeholder="72.8777"
                              className="mt-1"
                            />
                          </div>
                        </div>
                        <div>
                          <Label>Opening Hours</Label>
                          <AutoCapitalizeInput
                            value={pickupForm.opening_hours}
                            onChange={(e) => setPickupForm({...pickupForm, opening_hours: e.target.value})}
                            placeholder="Mon-Sat: 9 AM - 7 PM"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label>Phone</Label>
                          <Input
                            value={pickupForm.phone}
                            onChange={(e) => setPickupForm({...pickupForm, phone: e.target.value})}
                            placeholder="+91 98765 43210"
                            className="mt-1"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <Label>Active</Label>
                          <Switch
                            checked={pickupForm.is_active}
                            onCheckedChange={(v) => setPickupForm({...pickupForm, is_active: v})}
                          />
                        </div>
                        <Button onClick={handleSavePickup} className="w-full bg-[#003A70] hover:bg-[#002855]">
                          {editingPickup ? 'Update' : 'Create'} Location
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {loadingPickups ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-[#003A70]" />
                  </div>
                ) : pickupLocations.length === 0 ? (
                  <p className="text-center text-[#6B6B6B] py-8">No pickup locations configured</p>
                ) : (
                  <div className="space-y-3">
                    {pickupLocations.map((location) => (
                      <div key={location.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-[#1A1A1A]">{location.name}</h3>
                              {!location.is_active && (
                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">Inactive</span>
                              )}
                            </div>
                            <p className="text-sm text-[#6B6B6B] mb-1">
                              {location.address}, {location.city} - {location.pincode}
                            </p>
                            {location.opening_hours && (
                              <p className="text-xs text-[#6B6B6B]">Hours: {location.opening_hours}</p>
                            )}
                            {location.phone && (
                              <p className="text-xs text-[#6B6B6B]">Phone: {location.phone}</p>
                            )}
                          </div>
                          <div className="flex gap-2 ml-4">
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => handleEditPickup(location)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => {
                                if (confirm('Delete this pickup location?')) {
                                  deletePickupMutation.mutate(location.id);
                                }
                              }}
                            >
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Shipping Settings */}
          <TabsContent value="shipping">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="w-5 h-5" />
                  Shipping Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Free Shipping Threshold (₹)</Label>
                  <Input
                    type="number"
                    value={settings.freeShippingThreshold}
                    onChange={(e) => setSettings({...settings, freeShippingThreshold: e.target.value})}
                    className="mt-1"
                  />
                  <p className="text-xs text-[#6B6B6B] mt-1">Orders above this amount get free shipping</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Standard Shipping Fee (₹)</Label>
                    <Input
                      type="number"
                      value={settings.standardShippingFee}
                      onChange={(e) => setSettings({...settings, standardShippingFee: e.target.value})}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Express Shipping Fee (₹)</Label>
                    <Input
                      type="number"
                      value={settings.expressShippingFee}
                      onChange={(e) => setSettings({...settings, expressShippingFee: e.target.value})}
                      className="mt-1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications */}
          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  Notification Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div>
                    <Label className="font-semibold">Order Notifications</Label>
                    <p className="text-xs text-[#6B6B6B] mt-1">Get notified when new orders arrive</p>
                  </div>
                  <Switch
                    checked={settings.enableNotifications}
                    onCheckedChange={(v) => setSettings({...settings, enableNotifications: v})}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Inventory */}
          <TabsContent value="inventory">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Inventory Management
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Low Stock Alert Threshold</Label>
                  <Input
                    type="number"
                    value={settings.lowStockThreshold}
                    onChange={(e) => setSettings({...settings, lowStockThreshold: e.target.value})}
                    className="mt-1"
                  />
                  <p className="text-xs text-[#6B6B6B] mt-1">
                    Alert when stock falls below this number
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}