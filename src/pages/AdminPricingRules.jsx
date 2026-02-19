import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';

const TIERS = [
  { name:'A', label:'Tier A (≤ 1200cc)' },
  { name:'B', label:'Tier B (1201–1500cc)' },
  { name:'C', label:'Tier C (1501–2000cc)' },
  { name:'D', label:'Tier D (2001cc+)' },
];
const COMBOS = ['basic','smart','proLite','pro'];

export default function AdminPricingRules() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  const [form, setForm]   = useState({});

  const { data: rules = [], isLoading } = useQuery({
    queryKey: ['pricingRules'],
    queryFn: () => base44.entities.PricingRule.list(),
  });

  const save = useMutation({
    mutationFn: (d) => modal?.id
      ? base44.entities.PricingRule.update(modal.id, d)
      : base44.entities.PricingRule.create(d),
    onSuccess: () => { qc.invalidateQueries(['pricingRules']); setModal(null); toast.success('Saved'); },
  });

  const del = useMutation({
    mutationFn: (id) => base44.entities.PricingRule.delete(id),
    onSuccess: () => { qc.invalidateQueries(['pricingRules']); toast.success('Deleted'); },
  });

  const openAdd  = () => { setForm({ tierName:'A', comboId:'basic' }); setModal({ mode:'add' }); };
  const openEdit = (r) => { setForm({...r}); setModal({ mode:'edit', id: r.id }); };

  // Group for display
  const grouped = TIERS.map(t => ({
    ...t,
    rules: rules.filter(r => r.tierName === t.name)
  }));

  return (
    <AdminLayout currentPage="AdminPricingRules">
      <div className="p-6 max-w-4xl">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-[#1A1A1A]">Pricing Rules</h1>
          <Button onClick={openAdd} className="bg-[#003A70] hover:bg-[#002855]"><Plus className="w-4 h-4 mr-2" />Add Rule</Button>
        </div>

        {/* Home Service Fee info */}
        <div className="bg-[#FFD100]/20 border border-[#FFD100] rounded-xl p-4 mb-6 text-sm">
          <p className="font-semibold text-[#003A70]">Home Service Fee: +₹299</p>
          <p className="text-[#6B6B6B] text-xs mt-0.5">Applied on top of base price for Basic & Smart combos when Home mode is selected. Manage in Settings.</p>
        </div>

        {isLoading ? <p className="text-[#6B6B6B]">Loading…</p> : (
          <div className="space-y-6">
            {grouped.map(t => (
              <div key={t.name}>
                <h3 className="text-sm font-bold text-[#003A70] mb-2">{t.label}</h3>
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-[#F4F4F4]">
                      <tr>
                        <th className="text-left px-4 py-2.5 text-xs text-[#6B6B6B] font-semibold">Combo</th>
                        <th className="text-left px-4 py-2.5 text-xs text-[#6B6B6B] font-semibold">Base Price</th>
                        <th className="px-4 py-2.5 w-20"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {t.rules.length === 0 ? (
                        <tr><td colSpan={3} className="px-4 py-3 text-[#6B6B6B] text-xs">No rules yet</td></tr>
                      ) : t.rules.map(r => (
                        <tr key={r.id} className="border-t border-gray-100">
                          <td className="px-4 py-3 font-medium capitalize">{r.comboId}</td>
                          <td className="px-4 py-3 font-bold text-[#003A70]">₹{r.price?.toLocaleString('en-IN')}</td>
                          <td className="px-4 py-3">
                            <div className="flex gap-1 justify-end">
                              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(r)}><Pencil className="w-3.5 h-3.5" /></Button>
                              <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500" onClick={() => del.mutate(r.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl">
            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="font-bold">{modal.mode === 'add' ? 'Add Rule' : 'Edit Rule'}</h2>
              <button onClick={() => setModal(null)}><X className="w-5 h-5 text-[#6B6B6B]" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <Label className="text-xs text-[#6B6B6B]">Tier</Label>
                <select value={form.tierName||'A'} onChange={e => setForm(f=>({...f,tierName:e.target.value}))} className="mt-1 w-full border rounded-md h-9 px-3 text-sm">
                  {TIERS.map(t => <option key={t.name} value={t.name}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <Label className="text-xs text-[#6B6B6B]">Combo</Label>
                <select value={form.comboId||'basic'} onChange={e => setForm(f=>({...f,comboId:e.target.value}))} className="mt-1 w-full border rounded-md h-9 px-3 text-sm capitalize">
                  {COMBOS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <Label className="text-xs text-[#6B6B6B]">Base Price (₹)</Label>
                <Input type="number" value={form.price||''} onChange={e => setForm(f=>({...f,price:parseInt(e.target.value)||0}))} className="mt-1 h-9" />
              </div>
              <Button onClick={() => save.mutate(form)} className="w-full bg-[#003A70] hover:bg-[#002855] h-11">Save</Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}