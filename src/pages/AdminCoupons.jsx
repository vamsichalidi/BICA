import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, Tag } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

const EMPTY_FORM = {
  code: '',
  type: 'flat',
  value: '',
  min_amount: '',
  max_discount: '',
  expiry_date: '',
  usage_limit: '',
  per_user_limit: '1',
  is_active: true,
  description: '',
};

export default function AdminCoupons() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const { data: coupons = [], isLoading } = useQuery({
    queryKey: ['admin-coupons'],
    queryFn: () => base44.entities.Coupon.list('-created_date', 100),
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin-coupons'] });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      const payload = {
        code: data.code.trim().toUpperCase(),
        type: data.type,
        value: Number(data.value),
        min_amount: data.min_amount ? Number(data.min_amount) : 0,
        max_discount: data.max_discount ? Number(data.max_discount) : null,
        expiry_date: data.expiry_date || null,
        usage_limit: data.usage_limit ? Number(data.usage_limit) : 0,
        per_user_limit: data.per_user_limit !== '' ? Number(data.per_user_limit) : 1,
        is_active: data.is_active,
        description: data.description || '',
      };
      if (editing) {
        return base44.entities.Coupon.update(editing.id, payload);
      }
      return base44.entities.Coupon.create({ ...payload, used_count: 0 });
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
      max_discount: c.max_discount ?? '',
      expiry_date: c.expiry_date || '',
      usage_limit: c.usage_limit ?? '',
      per_user_limit: c.per_user_limit ?? '1',
      is_active: c.is_active !== false,
      description: c.description || '',
    });
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.code || !form.value) return toast.error('Code and value are required');
    saveMutation.mutate(form);
  };

  return (
    <AdminLayout currentPage="AdminCoupons">
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Tag className="w-6 h-6 text-[#003A70]" />
            <h1 className="text-2xl font-bold text-[#1A1A1A]">Coupons</h1>
          </div>
          <Button
            onClick={() => { setEditing(null); setForm(EMPTY_FORM); setShowForm(true); }}
            className="bg-[#003A70] hover:bg-[#002855] text-white"
          >
            <Plus className="w-4 h-4 mr-2" /> Create Coupon
          </Button>
        </div>

        {/* Form */}
        {showForm && (
          <div className="bg-white rounded-2xl shadow-sm p-6 mb-6 border border-gray-100">
            <h2 className="font-bold text-lg text-[#1A1A1A] mb-4">{editing ? 'Edit Coupon' : 'New Coupon'}</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Code *</label>
                <input
                  value={form.code}
                  onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                  placeholder="e.g. BICA100"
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
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">
                  Value * {form.type === 'percentage' ? '(%)' : '(₹)'}
                </label>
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
                  placeholder="e.g. 1000"
                  min="0"
                  className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#003A70]"
                />
              </div>

              {form.type === 'percentage' && (
                <div>
                  <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Max Discount (₹)</label>
                  <input
                    type="number"
                    value={form.max_discount}
                    onChange={e => setForm(f => ({ ...f, max_discount: e.target.value }))}
                    placeholder="e.g. 500"
                    min="0"
                    className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#003A70]"
                  />
                </div>
              )}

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
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Total Usage Limit (0 = unlimited)</label>
                <input
                  type="number"
                  value={form.usage_limit}
                  onChange={e => setForm(f => ({ ...f, usage_limit: e.target.value }))}
                  placeholder="100"
                  min="0"
                  className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#003A70]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Per User Limit (0 = unlimited)</label>
                <input
                  type="number"
                  value={form.per_user_limit}
                  onChange={e => setForm(f => ({ ...f, per_user_limit: e.target.value }))}
                  placeholder="1"
                  min="0"
                  className="w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#003A70]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Internal Notes</label>
                <input
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Optional notes..."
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
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditing(null); }}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saveMutation.isPending} className="bg-[#003A70] hover:bg-[#002855] text-white">
                  {saveMutation.isPending ? 'Saving…' : editing ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-10 text-center text-[#6B6B6B]">Loading coupons…</div>
          ) : coupons.length === 0 ? (
            <div className="p-10 text-center">
              <Tag className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-[#6B6B6B]">No coupons yet. Create your first one!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold text-[#6B6B6B] text-xs uppercase">Code</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#6B6B6B] text-xs uppercase">Type</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#6B6B6B] text-xs uppercase">Value</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#6B6B6B] text-xs uppercase">Min Order</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#6B6B6B] text-xs uppercase">Expiry</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#6B6B6B] text-xs uppercase">Usage</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#6B6B6B] text-xs uppercase">Status</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {coupons.map(c => (
                    <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-[#003A70]">{c.code}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${c.type === 'flat' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                          {c.type === 'flat' ? 'Flat' : '%'}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        {c.type === 'flat' ? `₹${c.value}` : `${c.value}%`}
                        {c.type === 'percentage' && c.max_discount ? <span className="text-xs text-[#6B6B6B] ml-1">(max ₹{c.max_discount})</span> : null}
                      </td>
                      <td className="px-4 py-3 text-[#6B6B6B]">{c.min_amount ? `₹${c.min_amount}` : '—'}</td>
                      <td className="px-4 py-3 text-[#6B6B6B]">
                        {c.expiry_date ? format(new Date(c.expiry_date), 'dd MMM yyyy') : '—'}
                      </td>
                      <td className="px-4 py-3 text-[#6B6B6B]">
                        {c.used_count || 0}{c.usage_limit ? `/${c.usage_limit}` : ''}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => toggleMutation.mutate({ id: c.id, is_active: !c.is_active })}
                          className="flex items-center gap-1"
                        >
                          {c.is_active
                            ? <ToggleRight className="w-5 h-5 text-green-500" />
                            : <ToggleLeft className="w-5 h-5 text-gray-400" />
                          }
                          <span className={`text-xs font-semibold ${c.is_active ? 'text-green-600' : 'text-gray-400'}`}>
                            {c.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 justify-end">
                          <button onClick={() => openEdit(c)} className="p-1.5 hover:bg-gray-100 rounded-lg text-[#6B6B6B] hover:text-[#003A70] transition-colors">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => { if (window.confirm(`Delete coupon ${c.code}?`)) deleteMutation.mutate(c.id); }}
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