import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Pencil, Trash2, X, Droplets } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminOilConfig() {
  const qc = useQueryClient();
  const vehicleMode = localStorage.getItem('vehicleMode') || 'car';
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});

  const { data: allOils = [], isLoading } = useQuery({
    queryKey: ['oilConfigs', vehicleMode],
    queryFn: () => base44.entities.OilConfig.list('sortOrder'),
  });

  const oils = allOils.filter(o => o.vehicleType === vehicleMode);

  const save = useMutation({
    mutationFn: (d) => {
      const data = { ...d, vehicleType: vehicleMode };
      return modal?.id
        ? base44.entities.OilConfig.update(modal.id, data)
        : base44.entities.OilConfig.create(data);
    },
    onSuccess: () => { qc.invalidateQueries(['oilConfigs', vehicleMode]); setModal(null); toast.success('Saved'); },
  });

  const del = useMutation({
    mutationFn: (id) => base44.entities.OilConfig.delete(id),
    onSuccess: () => { qc.invalidateQueries(['oilConfigs', vehicleMode]); toast.success('Deleted'); },
  });

  const toggleEnabled = useMutation({
    mutationFn: ({ id, enabled }) => base44.entities.OilConfig.update(id, { enabled }),
    onSuccess: () => qc.invalidateQueries(['oilConfigs', vehicleMode]),
  });

  const openAdd = () => {
    setForm({ upgradePrice: 0, enabled: true, isDefault: false, sortOrder: oils.length + 1 });
    setModal({ mode: 'add' });
  };
  const openEdit = (d) => { setForm({ ...d }); setModal({ mode: 'edit', id: d.id }); };

  return (
    <AdminLayout currentPage="AdminOilConfig">
      <div className="p-6 max-w-3xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#1A1A1A] flex items-center gap-2">
              <Droplets className="w-6 h-6 text-[#003A70]" />
              {vehicleMode === 'bike' ? 'Bike Oil Options' : 'Car Oil Options'}
            </h1>
            <p className="text-sm text-[#6B6B6B] mt-1">
              Manage oil upgrade options shown to customers at booking (Step 3).
            </p>
          </div>
          <Button onClick={openAdd} className="bg-[#003A70] hover:bg-[#002855]">
            <Plus className="w-4 h-4 mr-2" />Add Oil Option
          </Button>
        </div>

        {isLoading ? <p className="text-[#6B6B6B]">Loading…</p> : oils.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-10 text-center text-[#6B6B6B]">
            No oil options configured yet. Click "Add Oil Option" to create one.
          </div>
        ) : (
          <div className="space-y-3">
            {oils.map(o => (
              <div key={o.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-[#1A1A1A] text-sm">{o.name}</span>
                    {o.isDefault && (
                      <span className="text-xs bg-[#FFD100] text-[#003A70] px-2 py-0.5 rounded-full font-semibold">Default</span>
                    )}
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${o.enabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {o.enabled ? 'Active' : 'Hidden'}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#003A70] mt-1">
                    {o.upgradePrice > 0 ? `+₹${o.upgradePrice?.toLocaleString('en-IN')}` : 'Included (Free)'}
                  </p>
                  {o.note && <p className="text-xs text-[#6B6B6B] mt-0.5">{o.note}</p>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div
                    onClick={() => toggleEnabled.mutate({ id: o.id, enabled: !o.enabled })}
                    className={`w-10 h-6 rounded-full transition-colors flex items-center px-1 cursor-pointer ${o.enabled ? 'bg-[#003A70]' : 'bg-gray-300'}`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${o.enabled ? 'translate-x-4' : ''}`} />
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => openEdit(o)}><Pencil className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => del.mutate(o.id)} className="text-red-500"><Trash2 className="w-4 h-4" /></Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="font-bold">{modal.mode === 'add' ? 'Add Oil Option' : 'Edit Oil Option'}</h2>
              <button onClick={() => setModal(null)}><X className="w-5 h-5 text-[#6B6B6B]" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <Label className="text-xs text-[#6B6B6B]">Name *</Label>
                <Input value={form.name || ''} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="mt-1 h-9" placeholder="e.g. OEM-Spec Fully Synthetic" />
              </div>
              <div>
                <Label className="text-xs text-[#6B6B6B]">Short Note</Label>
                <Input value={form.note || ''} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} className="mt-1 h-9" placeholder="e.g. Included in service plan" />
              </div>
              <div>
                <Label className="text-xs text-[#6B6B6B]">Upgrade Price (₹) — 0 = Included</Label>
                <Input type="number" value={form.upgradePrice ?? 0} onChange={e => setForm(f => ({ ...f, upgradePrice: parseFloat(e.target.value) || 0 }))} className="mt-1 h-9" />
              </div>
              <div>
                <Label className="text-xs text-[#6B6B6B]">Sort Order</Label>
                <Input type="number" value={form.sortOrder ?? 0} onChange={e => setForm(f => ({ ...f, sortOrder: parseInt(e.target.value) || 0 }))} className="mt-1 h-9" />
              </div>
              {[
                ['Default Selection', 'isDefault'],
                ['Enabled (show to customers)', 'enabled'],
              ].map(([label, key]) => (
                <label key={key} className="flex items-center gap-3 cursor-pointer">
                  <div onClick={() => setForm(f => ({ ...f, [key]: !f[key] }))} className={`w-10 h-6 rounded-full transition-colors flex items-center px-1 ${form[key] ? 'bg-[#003A70]' : 'bg-gray-300'}`}>
                    <div className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${form[key] ? 'translate-x-4' : ''}`} />
                  </div>
                  <span className="text-sm text-[#1A1A1A]">{label}</span>
                </label>
              ))}
              <Button onClick={() => save.mutate(form)} className="w-full bg-[#003A70] hover:bg-[#002855] h-11">Save</Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}