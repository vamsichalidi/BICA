import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, X, Save } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminServiceSettings() {
  const qc = useQueryClient();
  const [form, setForm]     = useState({});
  const [settingsId, setId] = useState(null);
  const [newSlot, setNewSlot] = useState('');

  const { data: settings = [], isLoading } = useQuery({
    queryKey: ['serviceSettings'],
    queryFn: () => base44.entities.ServiceSettings.list(),
  });

  useEffect(() => {
    if (settings.length > 0) {
      setForm(settings[0]);
      setId(settings[0].id);
    } else {
      setForm({ enableGeolocation: true, maxGarageSearchRadius: 20, homeServiceFee: 299, defaultTimeSlots: [], bookingConfirmationMessage: "Thank you for booking with BICA! We'll confirm your slot shortly." });
    }
  }, [settings]);

  const save = useMutation({
    mutationFn: (d) => settingsId
      ? base44.entities.ServiceSettings.update(settingsId, d)
      : base44.entities.ServiceSettings.create(d),
    onSuccess: (res) => {
      if (!settingsId) setId(res.id);
      qc.invalidateQueries(['serviceSettings']);
      toast.success('Settings saved');
    },
  });

  const addSlot = () => {
    if (!newSlot.trim()) return;
    setForm(f => ({ ...f, defaultTimeSlots: [...(f.defaultTimeSlots||[]), newSlot.trim()] }));
    setNewSlot('');
  };
  const removeSlot = (i) => setForm(f => ({ ...f, defaultTimeSlots: f.defaultTimeSlots.filter((_,j) => j !== i) }));

  if (isLoading) return <AdminLayout currentPage="AdminServiceSettings"><div className="p-6 text-[#6B6B6B]">Loading…</div></AdminLayout>;

  return (
    <AdminLayout currentPage="AdminServiceSettings">
      <div className="p-6 max-w-2xl">
        <h1 className="text-2xl font-bold text-[#1A1A1A] mb-6">Service Settings</h1>

        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-6">
          {/* Toggles */}
          <div>
            <h2 className="font-semibold text-[#1A1A1A] mb-4 text-sm">General</h2>
            <label className="flex items-center justify-between cursor-pointer py-3 border-b">
              <div>
                <p className="font-medium text-sm">Enable Geolocation</p>
                <p className="text-xs text-[#6B6B6B]">Allow RC lookup and garage search using browser location</p>
              </div>
              <div onClick={() => setForm(f=>({...f,enableGeolocation:!f.enableGeolocation}))} className={`w-11 h-6 rounded-full transition-colors flex items-center px-1 ${form.enableGeolocation ? 'bg-[#003A70]' : 'bg-gray-300'}`}>
                <div className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${form.enableGeolocation ? 'translate-x-5' : ''}`} />
              </div>
            </label>
          </div>

          {/* Numeric settings */}
          <div className="space-y-4">
            <div>
              <Label className="text-xs text-[#6B6B6B]">Max Garage Search Radius (km)</Label>
              <Input type="number" value={form.maxGarageSearchRadius||20} onChange={e => setForm(f=>({...f,maxGarageSearchRadius:parseFloat(e.target.value)||20}))} className="mt-1 h-9 w-32" />
            </div>
            <div>
              <Label className="text-xs text-[#6B6B6B]">Home Service Fee (₹)</Label>
              <Input type="number" value={form.homeServiceFee||299} onChange={e => setForm(f=>({...f,homeServiceFee:parseInt(e.target.value)||299}))} className="mt-1 h-9 w-32" />
            </div>
          </div>

          {/* Time slots */}
          <div>
            <h2 className="font-semibold text-[#1A1A1A] mb-3 text-sm">Default Time Slots</h2>
            <div className="flex flex-wrap gap-2 mb-3">
              {(form.defaultTimeSlots||[]).map((slot, i) => (
                <div key={i} className="flex items-center gap-1 bg-[#F4F4F4] px-3 py-1.5 rounded-full text-sm">
                  <span>{slot}</span>
                  <button onClick={() => removeSlot(i)}><X className="w-3.5 h-3.5 text-gray-400" /></button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input value={newSlot} onChange={e => setNewSlot(e.target.value)} placeholder="e.g. 09:00 AM" className="h-9 w-40" onKeyDown={e => e.key==='Enter' && addSlot()} />
              <Button variant="outline" size="sm" onClick={addSlot}><Plus className="w-4 h-4" /></Button>
            </div>
          </div>

          {/* Confirmation message */}
          <div>
            <Label className="text-xs text-[#6B6B6B]">Booking Confirmation Message</Label>
            <textarea
              value={form.bookingConfirmationMessage||''}
              onChange={e => setForm(f=>({...f,bookingConfirmationMessage:e.target.value}))}
              className="mt-1 w-full border border-input rounded-md px-3 py-2 text-sm min-h-[80px] focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>

          <Button onClick={() => save.mutate(form)} className="bg-[#003A70] hover:bg-[#002855] h-11 px-6">
            <Save className="w-4 h-4 mr-2" />Save Settings
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
}