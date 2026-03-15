import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminAddOns() {
  const qc = useQueryClient();
  const vehicleMode = localStorage.getItem('vehicleMode') || 'car';
  const [modal, setModal] = useState(null);
  const [form, setForm]   = useState({});

  const { data: allAddons = [], isLoading } = useQuery({
    queryKey: ['addOnConfigs', vehicleMode],
    queryFn: () => base44.entities.AddOnConfig.list(),
  });

  // Filter by vehicleType; records without vehicleType fall to 'car'
  const addons = allAddons.filter(a => (a.vehicleType || 'car') === vehicleMode);

  const save = useMutation({
    mutationFn: (d) => {
      const data = { ...d, vehicleType: vehicleMode };
      return modal?.id
        ? base44.entities.AddOnConfig.update(modal.id, data)
        : base44.entities.AddOnConfig.create(data);
    },
    onSuccess: () => { qc.invalidateQueries(['addOnConfigs', vehicleMode]); setModal(null); toast.success('Saved'); },
  });

  const del = useMutation({
    mutationFn: (id) => base44.entities.AddOnConfig.delete(id),
    onSuccess: () => { qc.invalidateQueries(['addOnConfigs', vehicleMode]); toast.success('Deleted'); },
  });

  const openAdd  = () => { setForm({ priceType:'fixed', status:'active', garageOnly:false, homeAllowed:true, requiresApproval:false }); setModal({ mode:'add' }); };
  const openEdit = (d) => { setForm({...d}); setModal({ mode:'edit', id: d.id }); };

  return (
    <AdminLayout currentPage="AdminAddOns">
      <div className="p-6 max-w-4xl">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-[#1A1A1A]">
            {vehicleMode === 'bike' ? 'Bike Add-Ons' : 'Car Add-Ons'}
          </h1>
          <Button onClick={openAdd} className="bg-[#003A70] hover:bg-[#002855]"><Plus className="w-4 h-4 mr-2" />Add Add-on</Button>
        </div>

        {isLoading ? <p className="text-[#6B6B6B]">Loading…</p> : addons.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-10 text-center text-[#6B6B6B]">
            No {vehicleMode} add-ons yet. Click "Add Add-on" to create one.
          </div>
        ) : (
          <div className="space-y-3">
            {addons.map(a => (
              <div key={a.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-[#1A1A1A] text-sm">{a.name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${a.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{a.status}</span>
                    {a.garageOnly && <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">Garage Only</span>}
                    {a.requiresApproval && <span className="text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">Needs Approval</span>}
                  </div>
                  <p className="text-sm font-bold text-[#003A70] mt-1">{a.priceType === 'startingFrom' ? 'From ' : ''}₹{a.price?.toLocaleString('en-IN')}</p>
                  {a.description && <p className="text-xs text-[#6B6B6B] mt-0.5">{a.description}</p>}
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(a)}><Pencil className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => del.mutate(a.id)} className="text-red-500"><Trash2 className="w-4 h-4" /></Button>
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
              <h2 className="font-bold">{modal.mode === 'add' ? 'Add Add-on' : 'Edit Add-on'}</h2>
              <button onClick={() => setModal(null)}><X className="w-5 h-5 text-[#6B6B6B]" /></button>
            </div>
            <div className="p-5 space-y-4">
              {[
                ['Name *', 'name', 'text'],
                ['Description', 'description', 'text'],
                ['Price (₹) *', 'price', 'number'],
              ].map(([label, key, type]) => (
                <div key={key}>
                  <Label className="text-xs text-[#6B6B6B]">{label}</Label>
                  <Input type={type} value={form[key]||''} onChange={e => setForm(f=>({...f,[key]:type==='number'?parseFloat(e.target.value)||0:e.target.value}))} className="mt-1 h-9" />
                </div>
              ))}
              <div>
                <Label className="text-xs text-[#6B6B6B]">Price Type</Label>
                <Select value={form.priceType||'fixed'} onValueChange={v => setForm(f=>({...f,priceType:v}))}>
                  <SelectTrigger className="mt-1 h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fixed">Fixed</SelectItem>
                    <SelectItem value="startingFrom">Starting From</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs text-[#6B6B6B]">Status</Label>
                <Select value={form.status||'active'} onValueChange={v => setForm(f=>({...f,status:v}))}>
                  <SelectTrigger className="mt-1 h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {[
                ['Garage Only', 'garageOnly'],
                ['Home Allowed', 'homeAllowed'],
                ['Requires Approval', 'requiresApproval'],
              ].map(([label, key]) => (
                <label key={key} className="flex items-center gap-3 cursor-pointer">
                  <div onClick={() => setForm(f=>({...f,[key]:!f[key]}))} className={`w-10 h-6 rounded-full transition-colors flex items-center px-1 ${form[key] ? 'bg-[#003A70]' : 'bg-gray-300'}`}>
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