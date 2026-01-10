import React, { useState } from 'react';
import { Save, Upload, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export default function AdminSettings() {
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    storeName: 'BICA',
    tagline: 'Your One-Stop Auto Parts Shop',
    primaryColor: '#003A70',
    secondaryColor: '#FFD100',
    freeDeliveryThreshold: 500,
    standardDeliveryFee: 49,
    expressDeliveryFee: 99,
    enableExpressDelivery: true,
    enableClickCollect: true,
    enableCOD: true,
    enableCard: true,
    enableUPI: true,
  });

  const handleSave = async () => {
    setSaving(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    setSaving(false);
    toast.success('Settings saved');
  };

  const update = (key, value) => setSettings(prev => ({ ...prev, [key]: value }));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-[#1A1A1A]">Settings</h1>
        <Button onClick={handleSave} className="bg-[#003A70] hover:bg-[#002855]" disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Save className="w-4 h-4 mr-1" />}
          Save
        </Button>
      </div>

      {/* Branding */}
      <Card className="bg-white">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Branding</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-sm">Store Name</Label>
              <Input value={settings.storeName} onChange={(e) => update('storeName', e.target.value)} className="h-9 mt-1" />
            </div>
            <div>
              <Label className="text-sm">Tagline</Label>
              <Input value={settings.tagline} onChange={(e) => update('tagline', e.target.value)} className="h-9 mt-1" />
            </div>
          </div>
          <div>
            <Label className="text-sm">Logo</Label>
            <div className="mt-1 flex items-center gap-3">
              <div className="w-12 h-12 bg-[#003A70] rounded flex items-center justify-center">
                <span className="text-lg font-black text-white">BICA</span>
              </div>
              <Button variant="outline" size="sm">
                <Upload className="w-4 h-4 mr-1" />
                Upload
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-sm">Primary Color</Label>
              <div className="flex gap-2 mt-1">
                <input type="color" value={settings.primaryColor} onChange={(e) => update('primaryColor', e.target.value)} className="w-9 h-9 rounded border cursor-pointer" />
                <Input value={settings.primaryColor} onChange={(e) => update('primaryColor', e.target.value)} className="h-9 flex-1" />
              </div>
            </div>
            <div>
              <Label className="text-sm">Secondary Color</Label>
              <div className="flex gap-2 mt-1">
                <input type="color" value={settings.secondaryColor} onChange={(e) => update('secondaryColor', e.target.value)} className="w-9 h-9 rounded border cursor-pointer" />
                <Input value={settings.secondaryColor} onChange={(e) => update('secondaryColor', e.target.value)} className="h-9 flex-1" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Delivery */}
      <Card className="bg-white">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Delivery</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label className="text-sm">Free Delivery (₹)</Label>
              <Input type="number" value={settings.freeDeliveryThreshold} onChange={(e) => update('freeDeliveryThreshold', parseInt(e.target.value))} className="h-9 mt-1" />
            </div>
            <div>
              <Label className="text-sm">Standard Fee (₹)</Label>
              <Input type="number" value={settings.standardDeliveryFee} onChange={(e) => update('standardDeliveryFee', parseInt(e.target.value))} className="h-9 mt-1" />
            </div>
            <div>
              <Label className="text-sm">Express Fee (₹)</Label>
              <Input type="number" value={settings.expressDeliveryFee} onChange={(e) => update('expressDeliveryFee', parseInt(e.target.value))} className="h-9 mt-1" />
            </div>
          </div>
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-sm">Express Delivery</span>
              <Switch checked={settings.enableExpressDelivery} onCheckedChange={(v) => update('enableExpressDelivery', v)} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Click & Collect</span>
              <Switch checked={settings.enableClickCollect} onCheckedChange={(v) => update('enableClickCollect', v)} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment */}
      <Card className="bg-white">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Payment Methods</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
            <span className="text-sm">Cash on Delivery</span>
            <Switch checked={settings.enableCOD} onCheckedChange={(v) => update('enableCOD', v)} />
          </div>
          <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
            <span className="text-sm">Credit/Debit Cards</span>
            <Switch checked={settings.enableCard} onCheckedChange={(v) => update('enableCard', v)} />
          </div>
          <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
            <span className="text-sm">UPI</span>
            <Switch checked={settings.enableUPI} onCheckedChange={(v) => update('enableUPI', v)} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}