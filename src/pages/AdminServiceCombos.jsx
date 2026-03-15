import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Pencil, Trash2, X, GripVertical } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminServiceCombos() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null); // null | { mode: 'add'|'edit', data }
  const [form, setForm]   = useState({});
  const [newInclusion, setNewInclusion] = useState('');


  const vehicle = localStorage.getItem('vehicleMode') || 'car';
  const BIKE_COMBO_IDS = ['basic', 'smart', 'pro'];

const { data: combos = [], isLoading } = useQuery({
  queryKey: ['serviceComboConfigs', vehicle],
  queryFn: () => {
    if (vehicle === 'bike') {
      return base44.entities.BikeServiceCombo.list('sortOrder');
    }
    return base44.entities.ServiceComboConfig.list('sortOrder');
  }
});

// Bike mode: only show basic/smart/pro (no proLite)
const visibleCombos = vehicle === 'bike'
  ? combos.filter(c => BIKE_COMBO_IDS.includes(c.comboId))
  : combos;

  const save = useMutation({
  mutationFn: (d) => {
    if (vehicle === 'bike') {
      return modal?.data?.id
        ? base44.entities.BikeServiceCombo.update(modal.data.id, d)
        : base44.entities.BikeServiceCombo.create(d);
    }

    return modal?.data?.id
      ? base44.entities.ServiceComboConfig.update(modal.data.id, d)
      : base44.entities.ServiceComboConfig.create(d);
  },
  onSuccess: () => {
    qc.invalidateQueries(['serviceComboConfigs', vehicle]);
    setModal(null);
    toast.success('Saved');
  },
});

  const del = useMutation({
  mutationFn: (id) => {
    if (vehicle === 'bike') {
      return base44.entities.BikeServiceCombo.delete(id);
    }
    return base44.entities.ServiceComboConfig.delete(id);
  },
  onSuccess: () => {
    qc.invalidateQueries(['serviceComboConfigs', vehicle]);
    toast.success('Deleted');
  },
});

  const openAdd  = () => { setForm({ status: 'active', serviceModeAllowed: 'both', inclusions: [] }); setModal({ mode: 'add' }); };
  const openEdit = (d) => { setForm({ ...d }); setModal({ mode: 'edit', data: d }); };

  const addInclusion = () => {
    if (!newInclusion.trim()) return;
    setForm(f => ({ ...f, inclusions: [...(f.inclusions||[]), newInclusion.trim()] }));
    setNewInclusion('');
  };
  const removeInclusion = (i) => setForm(f => ({ ...f, inclusions: f.inclusions.filter((_,j) => j !== i) }));

  return (
    <AdminLayout currentPage="AdminServiceCombos">
      <div className="p-6 max-w-4xl">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-[#1A1A1A]">
            {vehicle === 'bike' ? 'Bike Service Combos' : 'Car Service Combos'}
          </h1>
          <Button onClick={openAdd} className="bg-[#003A70] hover:bg-[#002855]"><Plus className="w-4 h-4 mr-2" />Add Combo</Button>
        </div>

        {isLoading ? <p className="text-[#6B6B6B]">Loading…</p> : (
          <div className="space-y-3">
            {visibleCombos.map(c => (
              <div key={c.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-start gap-4">
                <GripVertical className="w-5 h-5 text-gray-300 mt-1 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-[#1A1A1A]">{c.name}</span>
                    {c.badge && <span className="text-xs bg-[#FFD100] text-[#003A70] px-2 py-0.5 rounded-full font-semibold">{c.badge}</span>}
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${c.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{c.status}</span>
                    <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{c.serviceModeAllowed}</span>
                  </div>
                  <p className="text-xs text-[#6B6B6B] mt-1">{c.description}</p>
                  {c.inclusions?.length > 0 && (
                    <p className="text-xs text-[#6B6B6B] mt-1">{c.inclusions.length} inclusions · {c.warrantyDays}d warranty</p>
                  )}
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(c)}><Pencil className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => del.mutate(c.id)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="font-bold text-lg">{modal.mode === 'add' ? 'Add Combo' : 'Edit Combo'}</h2>
              <button onClick={() => setModal(null)}><X className="w-5 h-5 text-[#6B6B6B]" /></button>
            </div>
            <div className="p-5 space-y-4">
              <F label="Combo ID (e.g. basic)"   value={form.comboId||''}      onChange={v => setForm(f=>({...f,comboId:v}))} />
              <F label="Name"                    value={form.name||''}         onChange={v => setForm(f=>({...f,name:v}))} />
              <F label="Badge label"             value={form.badge||''}        onChange={v => setForm(f=>({...f,badge:v}))} />
              <F label="Description"             value={form.description||''}  onChange={v => setForm(f=>({...f,description:v}))} />
              <F label="Warranty Days"           value={form.warrantyDays||''} onChange={v => setForm(f=>({...f,warrantyDays:parseInt(v)||0}))} type="number" />
              <F label="Sort Order"              value={form.sortOrder||''}    onChange={v => setForm(f=>({...f,sortOrder:parseInt(v)||0}))} type="number" />
              <div>
                <Label className="text-xs text-[#6B6B6B]">Service Mode Allowed</Label>
                <Select value={form.serviceModeAllowed||'both'} onValueChange={v => setForm(f=>({...f,serviceModeAllowed:v}))}>
                  <SelectTrigger className="mt-1 h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="home">Home Only</SelectItem>
                    <SelectItem value="garage">Garage Only</SelectItem>
                    <SelectItem value="both">Both</SelectItem>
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
              <div>
                <Label className="text-xs text-[#6B6B6B] mb-2 block">Inclusions</Label>
                <div className="space-y-2 mb-2">
                  {(form.inclusions||[]).map((inc,i) => (
                    <div key={i} className="flex items-center gap-2 bg-[#F4F4F4] px-3 py-2 rounded-lg text-sm">
                      <span className="flex-1">{inc}</span>
                      <button onClick={() => removeInclusion(i)}><X className="w-4 h-4 text-gray-400" /></button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input value={newInclusion} onChange={e => setNewInclusion(e.target.value)} placeholder="Add inclusion…" className="h-9 text-sm" onKeyDown={e => e.key==='Enter' && addInclusion()} />
                  <Button variant="outline" size="sm" onClick={addInclusion}><Plus className="w-4 h-4" /></Button>
                </div>
              </div>
              <Button onClick={() => save.mutate(form)} className="w-full bg-[#003A70] hover:bg-[#002855] h-11">Save Combo</Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

function F({ label, value, onChange, type='text' }) {
  return (
    <div>
      <Label className="text-xs text-[#6B6B6B] mb-1 block">{label}</Label>
      <Input type={type} value={value} onChange={e => onChange(e.target.value)} className="h-9 text-sm" />
    </div>
  );
}