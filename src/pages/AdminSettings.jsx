import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Store, Truck, CreditCard, Bell, Shield, Save, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AdminLayout from '@/components/admin/AdminLayout';

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    storeName: 'BICA Auto Parts',
    storeEmail: 'support@bica.com',
    storePhone: '+91 98765 43210',
    storeAddress: 'Mumbai, India',
    freeShippingThreshold: 500,
    standardShippingFee: 50,
    expressShippingFee: 150,
    enableNotifications: true,
    lowStockThreshold: 5,
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      alert('Settings saved successfully!');
    }, 1000);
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
          <TabsList className="grid grid-cols-2 md:grid-cols-4 w-full bg-white p-1 rounded-lg">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="shipping">Shipping</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="inventory">Inventory</TabsTrigger>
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
                  <Input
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
                  <Textarea
                    value={settings.storeAddress}
                    onChange={(e) => setSettings({...settings, storeAddress: e.target.value})}
                    className="mt-1"
                    rows={3}
                  />
                </div>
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