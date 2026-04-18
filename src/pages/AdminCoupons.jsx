import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, Tag, Zap, X } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

const EMPTY_FORM = {
  code: '',
  type: 'flat',
  value: '',
  min_amount: '',
  expiry_date: '',
  is_active: true,
  description: '',
};

const EMPTY_BULK = {
  prefix: 'BICA-EMP',
  count: '10',
  value: '100',
  type: 'flat',
  expiry_date: '',
};

export default function AdminCoupons() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [showBulk, setShowBulk] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [bulk, setBulk] = useState(EMPTY_BULK);
  const [bulkGenerating, setBulkGenerating] = useState(false);
  const [filter, setFilter] = useState('all'); // all | used | unused

  const { data: coupons = [], isLoading } = useQuery({
    queryKey: ['admin-coupons'],
    queryFn: () => base44.entities.Coupon.list('-created_date', 500),
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin-coupons'] });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      const payload = {
        code: data.code.trim().toUpperCase(),
        type: data.type,
        value: Number(data.value),
        min_amount: data.min_amount ? Number(data.min_amount) : 0,
        expiry_date: data.expiry_date || null,
        is_active: data.is_active,
        description: data.description || '',
      };
      if (editing) return base44.entities.Coupon.update(editing.id, payload);
      return base44.entities.Coupon.create({ ...payload, is_used: false });
    },
    onSuccess: () => {
      invalidate();
      setShowForm(false);
      setEditing(null);
      setForm(EMPTY_FORM);
      toast.success(editing ? 'Coupon updated' : 'Coupon created');
    },
    onError: (e) => toast.error(e.message || 'Save failed'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Coupon.delete(id),
    onSuccess: () => { invalidate(); toast.success('Coupon deleted'); },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, is_active }) => base44.entities.Coupon.update(id, { is_active }),
    onSuccess: invalidate,
  });

  const openEdit = (c) => {
    setEditing(c);
    setForm({
      code: c.code || '',
      type: c.type || 'flat',
      value: c.value ?? '',
      min_amount: c.min_amount ?? '',
      expiry_date: c.expiry_date || '',
      is_active: c.is_active !== false,
      description: c.description || '',
    });
    setShowForm(true);
    setShowBulk(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.code || !form.value) return toast.error('Code and value are required');
    saveMutation.mutate(form);
  };

  const handleBulkGenerate = async () => {
    const count = parseInt(bulk.count);
    if (!bulk.prefix || !count || count < 1 || count > 500) {
      return toast.error('Enter a valid prefix and count (1–500)');
    }
    if (!bulk.value || isNaN(Number(bulk.value))) {
      return toast.error('Enter a valid discount value');
    }
    setBulkGenerating(true);
    try {
      // Get existing codes to avoid duplicates
      const existing = new Set(coupons.map(c => c.code));
      const toCreate = [];
      for (let i = 1; i <= count; i++) {
        const code = `${bulk.prefix.trim().toUpperCase()}-${String(i).padStart(3, '0')}`;
        if (!existing.has(code)) {
          toCreate.push({
            code,
            type: bulk.type,
            value: Number(bulk.value),
            expiry_date: bulk.expiry_date || null,
            is_active: true,
            is_used: false,
            description: 'Employee coupon',
          });
        }
      }
      if (toCreate.length === 0) {
        toast.error('All codes in this range already exist');
        return;
      }
      await base44.entities.Coupon.bulkCreate(toCreate);
      invalidate();
      setShowBulk(false);
      setBulk(EMPTY_BULK);
      toast.success(`${toCreate.length} coupon${toCreate.length !== 1 ? 's' : ''} generated`);
    } catch (e) {
      toast.error(e.message || 'Bulk generation failed');
    } finally {
      setBulkGenerating(false);
    }
  };

  const filtered = coupons.filter(c => {
    if (filter === 'used') return c.is_used;
    if (filter === 'unused') return !c.is_used;
    return true;
  });

  return (
    <AdminLayout currentPage="AdminCoupons">
      <div className="p-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <Tag className="w-6 h-6 text-[#003A70]" />
            <h1 className="text-2xl font-bold text-[#1A1A1A]">Employee Coupons</h1>
            <span className="text-sm text-[#6B6B6B]">({coupons.length} total · {coupons.filter(c => !c.is_used).length} unused)</span>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => { setShowBulk(b => !b); setShowForm(false); setEditing(null); }}
              variant="outline"
              className="border-[#003A70] text-[#003A70]"
            >
              <Zap className="w-4 h-4 mr-2" /> Bulk Generate
            </Button>
            <Button
              onClick={() => { setEditing(null); setForm(EMPTY_FORM); setShowForm(f => !f); setShowBulk(false); }}
              className="bg-[#003A70] hover:bg-[#002855] text-white"
            >
              <Plus className="w-4 h-4 mr-2" /> Single Coupon
            </Button>
          </div>
        </div>

        {/* Bulk Generate Form */}
        {showBulk && (
          <div className="bg-white rounded-2xl shadow-sm p-6 mb-6 border border-[#003A70]/20">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg text-[#1A1A1A]">Bulk Generate Employee Coupons</h2>
              <button onClick={() => setShowBulk(false)}><X className="w-5 h-5 text-[#6B6B6B]" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Prefix</label>
                <input
                  value={bulk.prefix}
                  onChange={e => setBulk(b => ({ ...b, prefix: e.target.value.toUpperCase() }))}
                  placeholder="e.g. BICA-EMP"
                  className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#003A70] uppercase"
                />
                <p className="text-xs text-[#6B6B6B] mt-1">Codes: {bulk.prefix || 'PREFIX'}-001, -002…</p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Count</label>
                <input
                  type="number"
                  value={bulk.count}
                  onChange={e => setBulk(b => ({ ...b, count: e.target.value }))}
                  placeholder="10"
                  min="1"
                  max="500"
                  className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#003A70]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Type</label>
                <select
                  value={bulk.type}
                  onChange={e => setBulk(b => ({ ...b, type: e.target.value }))}
                  className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#003A70]"
                >
                  <option value="flat">Flat (₹)</option>
                  <option value="percentage">Percentage (%)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">
                  Discount Value {bulk.type === 'percentage' ? '(%)' : '(₹)'}
                </label>
                <input
                  type="number"
                  value={bulk.value}
                  onChange={e => setBulk(b => ({ ...b, value: e.target.value }))}
                  placeholder="100"
                  min="0"
                  className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#003A70]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Expiry Date (optional)</label>
                <input
                  type="date"
                  value={bulk.expiry_date}
                  onChange={e => setBulk(b => ({ ...b, expiry_date: e.target.value }))}
                  className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#003A70]"
                />
              </div>
            </div>
            <Button
              onClick={handleBulkGenerate}
              disabled={bulkGenerating}
              className="bg-[#003A70] hover:bg-[#002855] text-white"
            >
              {bulkGenerating ? 'Generating…' : `Generate ${bulk.count || '?'} Coupons`}
            </Button>
          </div>
        )}

        {/* Single Coupon Form */}
        {showForm && (
          <div className="bg-white rounded-2xl shadow-sm p-6 mb-6 border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg text-[#1A1A1A]">{editing ? 'Edit Coupon' : 'New Coupon'}</h2>
              <button onClick={() => { setShowForm(false); setEditing(null); }}><X className="w-5 h-5 text-[#6B6B6B]" /></button>
            </div>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Code *</label>
                <input
                  value={form.code}
                  onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                  placeholder="e.g. BICA-EMP-001"
                  className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#003A70] uppercase"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Type *</label>
                <select
                  value={form.type}
                  onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                  className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#003A70]"
                >
                  <option value="flat">Flat (₹)</option>
                  <option value="percentage">Percentage (%)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Value * {form.type === 'percentage' ? '(%)' : '(₹)'}</label>
                <input
                  type="number"
                  value={form.value}
                  onChange={e => setForm(f => ({ ...f, value: e.target.value }))}
                  placeholder={form.type === 'percentage' ? '10' : '100'}
                  min="0"
                  className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#003A70]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Min Order Amount (₹)</label>
                <input
                  type="number"
                  value={form.min_amount}
                  onChange={e => setForm(f => ({ ...f, min_amount: e.target.value }))}
                  placeholder="0"
                  min="0"
                  className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#003A70]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Expiry Date</label>
                <input
                  type="date"
                  value={form.expiry_date}
                  onChange={e => setForm(f => ({ ...f, expiry_date: e.target.value }))}
                  className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#003A70]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Internal Notes</label>
                <input
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="e.g. Employee name"
                  className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#003A70]"
                />
              </div>
              <div className="sm:col-span-2 flex items-center gap-4 justify-end">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))}
                    className="rounded"
                  />
                  Active
                </label>
                <Button type="submit" disabled={saveMutation.isPending} className="bg-[#003A70] hover:bg-[#002855] text-white">
                  {saveMutation.isPending ? 'Saving…' : editing ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-4">
          {['all', 'unused', 'used'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                filter === f
                  ? 'bg-[#003A70] text-white'
                  : 'bg-white text-[#6B6B6B] border border-gray-200 hover:border-[#003A70]'
              }`}
            >
              {f === 'all' ? `All (${coupons.length})` : f === 'unused' ? `Unused (${coupons.filter(c => !c.is_used).length})` : `Used (${coupons.filter(c => c.is_used).length})`}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-10 text-center text-[#6B6B6B]">Loading coupons…</div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center">
              <Tag className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-[#6B6B6B]">No coupons found. Generate some!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold text-[#6B6B6B] text-xs uppercase">Code</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#6B6B6B] text-xs uppercase">Type</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#6B6B6B] text-xs uppercase">Value</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#6B6B6B] text-xs uppercase">Expiry</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#6B6B6B] text-xs uppercase">Usage</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#6B6B6B] text-xs uppercase">Status</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#6B6B6B] text-xs uppercase">Notes</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(c => (
                    <tr key={c.id} className={`hover:bg-gray-50 transition-colors ${c.is_used ? 'opacity-60' : ''}`}>
                      <td className="px-4 py-3 font-mono font-bold text-[#003A70]">{c.code}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${c.type === 'flat' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                          {c.type === 'flat' ? 'Flat' : '%'}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        {c.type === 'flat' ? `₹${c.value}` : `${c.value}%`}
                      </td>
                      <td className="px-4 py-3 text-[#6B6B6B]">
                        {c.expiry_date ? format(new Date(c.expiry_date), 'dd MMM yyyy') : '—'}
                      </td>
                      <td className="px-4 py-3">
                        {c.is_used ? (
                          <div>
                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">Used</span>
                            {c.used_at && <p className="text-xs text-[#6B6B6B] mt-0.5">{format(new Date(c.used_at), 'dd MMM yy')}</p>}
                          </div>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">Available</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => toggleMutation.mutate({ id: c.id, is_active: !c.is_active })} className="flex items-center gap-1">
                          {c.is_active
                            ? <ToggleRight className="w-5 h-5 text-green-500" />
                            : <ToggleLeft className="w-5 h-5 text-gray-400" />
                          }
                          <span className={`text-xs font-semibold ${c.is_active ? 'text-green-600' : 'text-gray-400'}`}>
                            {c.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </button>
                      </td>
                      <td className="px-4 py-3 text-[#6B6B6B] text-xs max-w-[120px] truncate">{c.description || '—'}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 justify-end">
                          <button onClick={() => openEdit(c)} className="p-1.5 hover:bg-gray-100 rounded-lg text-[#6B6B6B] hover:text-[#003A70] transition-colors">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => { if (window.confirm(`Delete ${c.code}?`)) deleteMutation.mutate(c.id); }}
                            className="p-1.5 hover:bg-red-50 rounded-lg text-[#6B6B6B] hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}