import React, { useState } from 'react';
import { Save, Upload, Palette, Truck, CreditCard, MapPin, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

export default function AdminSettings() {
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    // Branding
    storeName: 'BICA',
    tagline: 'Your One-Stop Auto Parts Shop',
    primaryColor: '#003A70',
    secondaryColor: '#FFD100',
    
    // Delivery
    freeDeliveryThreshold: 500,
    standardDeliveryFee: 49,
    expressDeliveryFee: 99,
    enableExpressDelivery: true,
    enableClickCollect: true,
    
    // Payment
    enableCOD: true,
    enableCard: true,
    enableUPI: true,
    enableWallet: false,
    
    // GPS
    enableGPS: true,
    defaultCity: 'Mumbai',
  });

  const handleSave = async () => {
    setSaving(true);
    // Simulate save
    await new Promise(resolve => setTimeout(resolve, 1000));
    setSaving(false);
    toast.success('Settings saved successfully');
  };

  const updateSetting = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A1A]">Settings</h1>
          <p className="text-[#6B6B6B]">Manage store settings and configurations</p>
        </div>
        <Button onClick={handleSave} className="bg-[#003A70] hover:bg-[#002855]" disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Save Changes
        </Button>
      </div>

      <Tabs defaultValue="branding">
        <TabsList className="bg-white border">
          <TabsTrigger value="branding">Branding</TabsTrigger>
          <TabsTrigger value="delivery">Delivery</TabsTrigger>
          <TabsTrigger value="payment">Payment</TabsTrigger>
          <TabsTrigger value="gps">GPS & Location</TabsTrigger>
        </TabsList>

        <TabsContent value="branding" className="mt-6 space-y-6">
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="w-5 h-5" />
                Store Branding
              </CardTitle>
              <CardDescription>Customize your store's appearance</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

              <div>
                <Label>Store Logo</Label>
                <div className="mt-2 flex items-center gap-4">
                  <div className="w-20 h-20 bg-[#003A70] rounded-lg flex items-center justify-center">
                    <span className="text-2xl font-black text-white">BICA</span>
                  </div>
                  <Button variant="outline">
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Logo
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label>Primary Color</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="color"
                      value={settings.primaryColor}
                      onChange={(e) => updateSetting('primaryColor', e.target.value)}
                      className="w-10 h-10 rounded border cursor-pointer"
                    />
                    <Input
                      value={settings.primaryColor}
                      onChange={(e) => updateSetting('primaryColor', e.target.value)}
                      className="flex-1"
                    />
                  </div>
                </div>
                <div>
                  <Label>Secondary Color</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="color"
                      value={settings.secondaryColor}
                      onChange={(e) => updateSetting('secondaryColor', e.target.value)}
                      className="w-10 h-10 rounded border cursor-pointer"
                    />
                    <Input
                      value={settings.secondaryColor}
                      onChange={(e) => updateSetting('secondaryColor', e.target.value)}
                      className="flex-1"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="delivery" className="mt-6 space-y-6">
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="w-5 h-5" />
                Delivery Options
              </CardTitle>
              <CardDescription>Configure delivery methods and pricing</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <Label>Free Delivery Threshold (₹)</Label>
                  <Input
                    type="number"
                    value={settings.freeDeliveryThreshold}
                    onChange={(e) => updateSetting('freeDeliveryThreshold', parseInt(e.target.value))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Standard Delivery Fee (₹)</Label>
                  <Input
                    type="number"
                    value={settings.standardDeliveryFee}
                    onChange={(e) => updateSetting('standardDeliveryFee', parseInt(e.target.value))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Express Delivery Fee (₹)</Label>
                  <Input
                    type="number"
                    value={settings.expressDeliveryFee}
                    onChange={(e) => updateSetting('expressDeliveryFee', parseInt(e.target.value))}
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Express Delivery</p>
                    <p className="text-sm text-[#6B6B6B]">Enable next-day delivery option</p>
                  </div>
                  <Switch
                    checked={settings.enableExpressDelivery}
                    onCheckedChange={(v) => updateSetting('enableExpressDelivery', v)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Click & Collect</p>
                    <p className="text-sm text-[#6B6B6B]">Allow customers to pick up from store</p>
                  </div>
                  <Switch
                    checked={settings.enableClickCollect}
                    onCheckedChange={(v) => updateSetting('enableClickCollect', v)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payment" className="mt-6 space-y-6">
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Payment Methods
              </CardTitle>
              <CardDescription>Configure accepted payment methods</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">Cash on Delivery</p>
                  <p className="text-sm text-[#6B6B6B]">Accept cash payment on delivery</p>
                </div>
                <Switch
                  checked={settings.enableCOD}
                  onCheckedChange={(v) => updateSetting('enableCOD', v)}
                />
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">Credit/Debit Cards</p>
                  <p className="text-sm text-[#6B6B6B]">Accept Visa, Mastercard, RuPay</p>
                </div>
                <Switch
                  checked={settings.enableCard}
                  onCheckedChange={(v) => updateSetting('enableCard', v)}
                />
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">UPI</p>
                  <p className="text-sm text-[#6B6B6B]">Accept Google Pay, PhonePe, Paytm</p>
                </div>
                <Switch
                  checked={settings.enableUPI}
                  onCheckedChange={(v) => updateSetting('enableUPI', v)}
                />
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">Digital Wallets</p>
                  <p className="text-sm text-[#6B6B6B]">Accept wallet payments</p>
                </div>
                <Switch
                  checked={settings.enableWallet}
                  onCheckedChange={(v) => updateSetting('enableWallet', v)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="gps" className="mt-6 space-y-6">
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                GPS & Location Settings
              </CardTitle>
              <CardDescription>Configure location-based features</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">Use Current Location</p>
                  <p className="text-sm text-[#6B6B6B]">Allow customers to auto-detect location for address</p>
                </div>
                <Switch
                  checked={settings.enableGPS}
                  onCheckedChange={(v) => updateSetting('enableGPS', v)}
                />
              </div>
              <div>
                <Label>Default City</Label>
                <Input
                  value={settings.defaultCity}
                  onChange={(e) => updateSetting('defaultCity', e.target.value)}
                  className="mt-1"
                  placeholder="Enter default city"
                />
                <p className="text-xs text-[#6B6B6B] mt-1">Used when GPS is not available</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}