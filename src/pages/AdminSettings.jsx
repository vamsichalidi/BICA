import React, { useState } from 'react';
import { Save, Upload, Palette, Truck, CreditCard, MapPin, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import AdminLayout from '@/components/admin/AdminLayout';

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    storeName: 'BICA',
    tagline: 'Quality Auto Parts',
    email: 'support@bica.com',
    phone: '1800 123 4567',
    primaryColor: '#003A70',
    accentColor: '#FFD100',
    logoUrl: '',
    enableCOD: true,
    enableUPI: true,
    enableCards: true,
    enableWallets: false,
    freeShippingThreshold: 500,
    standardShipping: 49,
    expressShipping: 99,
    enableGPS: true,
    enableNotifications: true,
    lowStockAlert: 10,
  });

  const handleSave = () => {
    toast.success('Settings saved successfully');
  };

  const updateSetting = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <AdminLayout currentPage="AdminSettings">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#1A1A1A]">Settings</h2>
            <p className="text-sm text-[#6B6B6B]">Manage store configuration</p>
          </div>
          <Button onClick={handleSave} className="bg-[#003A70] hover:bg-[#002855]">
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </Button>
        </div>

        <Tabs defaultValue="branding" className="w-full">
          <TabsList className="w-full justify-start overflow-x-auto flex-nowrap">
            <TabsTrigger value="branding">Branding</TabsTrigger>
            <TabsTrigger value="payment">Payment</TabsTrigger>
            <TabsTrigger value="delivery">Delivery</TabsTrigger>
            <TabsTrigger value="location">Location</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
          </TabsList>

          {/* Branding Tab */}
          <TabsContent value="branding" className="space-y-4 mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Palette className="w-5 h-5" />
                  Brand Identity
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label>Store Name</Label>
                    <Input
                      value={settings.storeName}
                      onChange={(e) => updateSetting('storeName', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Tagline</Label>
                    <Input
                      value={settings.tagline}
                      onChange={(e) => updateSetting('tagline', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label>Support Email</Label>
                    <Input
                      type="email"
                      value={settings.email}
                      onChange={(e) => updateSetting('email', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Support Phone</Label>
                    <Input
                      value={settings.phone}
                      onChange={(e) => updateSetting('phone', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label>Primary Color</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="color"
                        value={settings.primaryColor}
                        onChange={(e) => updateSetting('primaryColor', e.target.value)}
                        className="w-10 h-10 rounded cursor-pointer"
                      />
                      <Input
                        value={settings.primaryColor}
                        onChange={(e) => updateSetting('primaryColor', e.target.value)}
                        className="flex-1"
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Accent Color</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="color"
                        value={settings.accentColor}
                        onChange={(e) => updateSetting('accentColor', e.target.value)}
                        className="w-10 h-10 rounded cursor-pointer"
                      />
                      <Input
                        value={settings.accentColor}
                        onChange={(e) => updateSetting('accentColor', e.target.value)}
                        className="flex-1"
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <Label>Logo URL</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <Input
                      value={settings.logoUrl}
                      onChange={(e) => updateSetting('logoUrl', e.target.value)}
                      placeholder="https://..."
                      className="flex-1"
                    />
                    <Button variant="outline">
                      <Upload className="w-4 h-4 mr-2" />
                      Upload
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payment Tab */}
          <TabsContent value="payment" className="space-y-4 mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Payment Methods
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-[#F4F4F4] rounded-lg">
                  <div>
                    <p className="font-medium">Cash on Delivery (COD)</p>
                    <p className="text-sm text-[#6B6B6B]">Accept cash payment on delivery</p>
                  </div>
                  <Switch
                    checked={settings.enableCOD}
                    onCheckedChange={(v) => updateSetting('enableCOD', v)}
                  />
                </div>
                <div className="flex items-center justify-between p-3 bg-[#F4F4F4] rounded-lg">
                  <div>
                    <p className="font-medium">UPI Payments</p>
                    <p className="text-sm text-[#6B6B6B]">Google Pay, PhonePe, Paytm</p>
                  </div>
                  <Switch
                    checked={settings.enableUPI}
                    onCheckedChange={(v) => updateSetting('enableUPI', v)}
                  />
                </div>
                <div className="flex items-center justify-between p-3 bg-[#F4F4F4] rounded-lg">
                  <div>
                    <p className="font-medium">Credit/Debit Cards</p>
                    <p className="text-sm text-[#6B6B6B]">Visa, Mastercard, RuPay</p>
                  </div>
                  <Switch
                    checked={settings.enableCards}
                    onCheckedChange={(v) => updateSetting('enableCards', v)}
                  />
                </div>
                <div className="flex items-center justify-between p-3 bg-[#F4F4F4] rounded-lg">
                  <div>
                    <p className="font-medium">Wallet Payments</p>
                    <p className="text-sm text-[#6B6B6B]">Amazon Pay, Mobikwik</p>
                  </div>
                  <Switch
                    checked={settings.enableWallets}
                    onCheckedChange={(v) => updateSetting('enableWallets', v)}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Delivery Tab */}
          <TabsContent value="delivery" className="space-y-4 mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Truck className="w-5 h-5" />
                  Delivery Options
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Free Shipping Threshold (₹)</Label>
                  <Input
                    type="number"
                    value={settings.freeShippingThreshold}
                    onChange={(e) => updateSetting('freeShippingThreshold', parseInt(e.target.value))}
                    className="mt-1"
                  />
                  <p className="text-xs text-[#6B6B6B] mt-1">Orders above this amount get free shipping</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label>Standard Shipping (₹)</Label>
                    <Input
                      type="number"
                      value={settings.standardShipping}
                      onChange={(e) => updateSetting('standardShipping', parseInt(e.target.value))}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Express Shipping (₹)</Label>
                    <Input
                      type="number"
                      value={settings.expressShipping}
                      onChange={(e) => updateSetting('expressShipping', parseInt(e.target.value))}
                      className="mt-1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Location Tab */}
          <TabsContent value="location" className="space-y-4 mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  GPS & Location Services
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-[#F4F4F4] rounded-lg">
                  <div>
                    <p className="font-medium">Enable GPS Location</p>
                    <p className="text-sm text-[#6B6B6B]">Allow "Use Current Location" for address</p>
                  </div>
                  <Switch
                    checked={settings.enableGPS}
                    onCheckedChange={(v) => updateSetting('enableGPS', v)}
                  />
                </div>
                <p className="text-sm text-[#6B6B6B]">
                  When enabled, customers can use their current GPS location to auto-fill delivery address during checkout.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-4 mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  Notification Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-[#F4F4F4] rounded-lg">
                  <div>
                    <p className="font-medium">Enable Notifications</p>
                    <p className="text-sm text-[#6B6B6B]">Receive alerts for orders and inventory</p>
                  </div>
                  <Switch
                    checked={settings.enableNotifications}
                    onCheckedChange={(v) => updateSetting('enableNotifications', v)}
                  />
                </div>
                <div>
                  <Label>Low Stock Alert Threshold</Label>
                  <Input
                    type="number"
                    value={settings.lowStockAlert}
                    onChange={(e) => updateSetting('lowStockAlert', parseInt(e.target.value))}
                    className="mt-1"
                  />
                  <p className="text-xs text-[#6B6B6B] mt-1">Get notified when stock falls below this level</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}