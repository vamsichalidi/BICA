import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Pencil, Trash2, X, MapPin } from 'lucide-react';
import { toast } from 'sonner';

const FIELDS = [
  ['Name *',          'name',         'text'],
  ['Address *',       'address',      'text'],
  ['Area',            'area',         'text'],
  ['City *',          'city',         'text'],
  ['Pincode *',       'pincode',      'text'],
  ['Phone',           'phone',        'text'],
  ['Opening Hours',   'openingHours', 'text'],
  ['Latitude',        'latitude',     'number'],
  ['Longitude',       'longitude',    'number'],
];

export default function AdminGarages() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [form, setForm]   = useState({});

  const { data: garages = [], isLoading } = useQuery({
    queryKey: ['garages'],
    queryFn: () => base44.entities.Garage.list(),
  });

  const save = useMutation({
    mutationFn: (d) => modal?.id
      ? base44.entities.Garage.update(modal.id, d)
      : base44.entities.Garage.create(d),
    onSuccess: () => { qc.invalidateQueries(['garages']); setModal(null); toast.success('Saved'); },
  });

  const del = useMutation({
    mutationFn: (id) => base44.entities.Garage.delete(id),
    onSuccess: () => { qc.invalidateQueries(['garages']); toast.success('Deleted'); },
  });

  const openAdd  = () => { setForm({ active: true }); setModal({ mode:'add' }); };
  const openEdit = (d) => { setForm({...d}); setModal({ mode:'edit', id: d.id }); };

  return (
    <AdminLayout currentPage="AdminGarages">
      <div className="p-6 max-w-4xl">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-[#1A1A1A]">Garages</h1>
          <Button onClick={openAdd} className="bg-[#003A70] hover:bg-[#002855]"><Plus className="w-4 h-4 mr-2" />Add Garage</Button>
        </div>

        {isLoading ? <p className="text-[#6B6B6B]">Loading…</p> : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {garages.map(g => (
              <div key={g.id} className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <MapPin className="w-4 h-4 text-[#003A70] shrink-0" />
                      <span className="font-bold text-[#1A1A1A]">{g.name}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${g.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{g.active ? 'Active' : 'Inactive'}</span>
                    </div>
                    <p className="text-xs text-[#6B6B6B]">{g.area && `${g.area}, `}{g.address}</p>
                    <p className="text-xs text-[#6B6B6B]">{g.city} - {g.pincode}</p>
                    {g.openingHours && <p className="text-xs text-[#6B6B6B] mt-1">⏰ {g.openingHours}</p>}
                    {g.latitude && <p className="text-xs text-[#6B6B6B] mt-1">📍 {g.latitude}, {g.longitude}</p>}
                  </div>
                  <div className="flex gap-1 shrink-0 ml-2">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(g)}><Pencil className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500" onClick={() => del.mutate(g.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="font-bold">{modal.mode === 'add' ? 'Add Garage' : 'Edit Garage'}</h2>
              <button onClick={() => setModal(null)}><X className="w-5 h-5 text-[#6B6B6B]" /></button>
            </div>
            <div className="p-5 space-y-4">
              {FIELDS.map(([label, key, type]) => (
                <div key={key}>
                  <Label className="text-xs text-[#6B6B6B]">{label}</Label>
                  <Input type={type} value={form[key]||''} onChange={e => setForm(f=>({...f,[key]:type==='number'?parseFloat(e.target.value)||null:e.target.value}))} className="mt-1 h-9 text-sm" />
                </div>
              ))}
              <label className="flex items-center gap-3 cursor-pointer">
                <div onClick={() => setForm(f=>({...f,active:!f.active}))} className={`w-10 h-6 rounded-full transition-colors flex items-center px-1 ${form.active ? 'bg-[#003A70]' : 'bg-gray-300'}`}>
                  <div className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${form.active ? 'translate-x-4' : ''}`} />
                </div>
                <span className="text-sm">Active</span>
              </label>
              <Button onClick={() => save.mutate(form)} className="w-full bg-[#003A70] hover:bg-[#002855] h-11">Save Garage</Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}