import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, Tag, Zap, X, Globe, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

const EMPTY_FORM = {
  code: '',
  coupon_type: 'private',
  discount_type: 'flat',
  discount_value: '',
  max_discount: '',
  min_order_value: '',
  usage_limit: '',
  per_user_limit: '1',
  assigned_user_id: '',
  company_name: '',
  expiry_date: '',
  is_active: true,
  description: '',
};

const EMPTY_BULK = {
  prefix: 'BICA-EMP',
  count: '10',
  discount_value: '100',
  discount_type: 'flat',
  company_name: '',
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
  const [filterUsage, setFilterUsage] = useState('all');   // all | used | unused
  const [filterType, setFilterType] = useState('all');     // all | public | private
  const [filterCompany, setFilterCompany] = useState('all');

  const { data: coupons = [], isLoading } = useQuery({
    queryKey: ['admin-coupons'],
    queryFn: () => base44.entities.Coupon.list('-created_date', 500),
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin-coupons'] });

  // Unique company names for filter
  const companies = useMemo(() => {
    const set = new Set(coupons.map(c => c.company_name).filter(Boolean));
    return Array.from(set).sort();
  }, [coupons]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      const isPrivate = data.coupon_type === 'private';
      const payload = {
        code: data.code.trim().toUpperCase(),
        coupon_type: data.coupon_type,
        discount_type: data.discount_type,
        discount_value: Number(data.discount_value),
        max_discount: data.max_discount ? Number(data.max_discount) : null,
        min_order_value: data.min_order_value ? Number(data.min_order_value) : 0,
        usage_limit: isPrivate ? 1 : (data.usage_limit ? Number(data.usage_limit) : 0),
        per_user_limit: isPrivate ? 1 : (data.per_user_limit ? Number(data.per_user_limit) : 1),
        assigned_user_id: data.assigned_user_id || null,
        company_name: data.company_name || '',
        expiry_date: data.expiry_date || null,
        is_active: data.is_active,
        description: data.description || '',
      };
      if (editing) return base44.entities.Coupon.update(editing.id, payload);
      return base44.entities.Coupon.create({ ...payload, is_used: false, used_count: 0 });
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
      coupon_type: c.coupon_type || 'private',
      discount_type: c.discount_type || 'flat',
      discount_value: c.discount_value ?? '',
      max_discount: c.max_discount ?? '',
      min_order_value: c.min_order_value ?? '',
      usage_limit: c.usage_limit ?? '',
      per_user_limit: c.per_user_limit ?? '1',
      assigned_user_id: c.assigned_user_id || '',
      company_name: c.company_name || '',
      expiry_date: c.expiry_date || '',
      is_active: c.is_active !== false,
      description: c.description || '',
    });
    setShowForm(true);
    setShowBulk(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.code || !form.discount_value) return toast.error('Code and discount value are required');
    saveMutation.mutate(form);
  };

  const handleBulkGenerate = async () => {
    const count = parseInt(bulk.count);
    if (!bulk.prefix || !count || count < 1 || count > 500) return toast.error('Enter a valid prefix and count (1–500)');
    if (!bulk.discount_value || isNaN(Number(bulk.discount_value))) return toast.error('Enter a valid discount value');
    setBulkGenerating(true);
    try {
      const existing = new Set(coupons.map(c => c.code));
      const toCreate = [];
      for (let i = 1; i <= count; i++) {
        const code = `${bulk.prefix.trim().toUpperCase()}-${String(i).padStart(3, '0')}`;
        if (!existing.has(code)) {
          toCreate.push({
            code,
            coupon_type: 'private',
            discount_type: bulk.discount_type,
            discount_value: Number(bulk.discount_value),
            company_name: bulk.company_name || '',
            expiry_date: bulk.expiry_date || null,
            is_active: true,
            is_used: false,
            used_count: 0,
            usage_limit: 1,
            per_user_limit: 1,
            description: bulk.company_name ? `${bulk.company_name} employee` : 'Employee coupon',
          });
        }
      }
      if (toCreate.length === 0) return toast.error('All codes in this range already exist');
      await base44.entities.Coupon.bulkCreate(toCreate);
      invalidate();
      setShowBulk(false);
      setBulk(EMPTY_BULK);
      toast.success(`${toCreate.length} employee coupon${toCreate.length !== 1 ? 's' : ''} generated`);
    } catch (e) {
      toast.error(e.message || 'Bulk generation failed');
    } finally {
      setBulkGenerating(false);
    }
  };

  const isExpired = (c) => {
    if (!c.expiry_date) return false;
    const exp = new Date(c.expiry_date);
    exp.setHours(23, 59, 59, 999);
    return new Date() > exp;
  };

  const filtered = coupons.filter(c => {
    if (filterType !== 'all' && c.coupon_type !== filterType) return false;
    if (filterCompany !== 'all' && c.company_name !== filterCompany) return false;
    if (filterUsage === 'used') return c.coupon_type === 'private' ? c.is_used : (c.used_count || 0) > 0;
    if (filterUsage === 'unused') return c.coupon_type === 'private' ? !c.is_used : (c.used_count || 0) === 0;
    return true;
  });

  const usedCount = coupons.filter(c => c.coupon_type === 'private' ? c.is_used : (c.used_count || 0) > 0).length;
  const unusedCount = coupons.length - usedCount;

  const inputCls = "w-full h-10 px-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#003A70]";

  return (
    <AdminLayout currentPage="AdminCoupons">
      <div className="p-6 max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <Tag className="w-6 h-6 text-[#003A70]" />
            <h1 className="text-2xl font-bold text-[#1A1A1A]">Coupon Management</h1>
            <span className="text-sm text-[#6B6B6B]">
              ({coupons.length} total · {unusedCount} unused)
            </span>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="border-[#003A70] text-[#003A70]"
              onClick={() => { setShowBulk(b => !b); setShowForm(false); setEditing(null); }}>
              <Zap className="w-4 h-4 mr-2" /> Bulk Generate
            </Button>
            <Button className="bg-[#003A70] hover:bg-[#002855] text-white"
              onClick={() => { setEditing(null); setForm(EMPTY_FORM); setShowForm(f => !f); setShowBulk(false); }}>
              <Plus className="w-4 h-4 mr-2" /> New Coupon
            </Button>
          </div>
        </div>

        {/* Bulk Generate */}
        {showBulk && (
          <div className="bg-white rounded-2xl shadow-sm p-6 mb-6 border border-[#003A70]/20">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg text-[#1A1A1A] flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#003A70]" /> Bulk Generate Private (Employee) Coupons
              </h2>
              <button onClick={() => setShowBulk(false)}><X className="w-5 h-5 text-[#6B6B6B]" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Prefix</label>
                <input value={bulk.prefix} onChange={e => setBulk(b => ({ ...b, prefix: e.target.value.toUpperCase() }))}
                  placeholder="e.g. BICA-EMP" className={inputCls + ' uppercase'} />
                <p className="text-xs text-[#6B6B6B] mt-1">→ {bulk.prefix || 'PREFIX'}-001, -002…</p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Count (max 500)</label>
                <input type="number" value={bulk.count} onChange={e => setBulk(b => ({ ...b, count: e.target.value }))}
                  placeholder="10" min="1" max="500" className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Discount Type</label>
                <select value={bulk.discount_type} onChange={e => setBulk(b => ({ ...b, discount_type: e.target.value }))} className={inputCls}>
                  <option value="flat">Flat (₹)</option>
                  <option value="percentage">Percentage (%)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">
                  Discount Value {bulk.discount_type === 'percentage' ? '(%)' : '(₹)'}
                </label>
                <input type="number" value={bulk.discount_value} onChange={e => setBulk(b => ({ ...b, discount_value: e.target.value }))}
                  placeholder="100" min="0" className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Company Name (optional)</label>
                <input value={bulk.company_name} onChange={e => setBulk(b => ({ ...b, company_name: e.target.value }))}
                  placeholder="e.g. Acme Corp" className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Expiry Date (optional)</label>
                <input type="date" value={bulk.expiry_date} onChange={e => setBulk(b => ({ ...b, expiry_date: e.target.value }))} className={inputCls} />
              </div>
            </div>
            <Button onClick={handleBulkGenerate} disabled={bulkGenerating} className="bg-[#003A70] hover:bg-[#002855] text-white">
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

              {/* Coupon Type */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-2">Coupon Type *</label>
                <div className="flex gap-3">
                  {[{ v: 'public', label: 'Public', icon: Globe, desc: 'All users, shown in dropdown, reusable' },
                    { v: 'private', label: 'Private / Employee', icon: Lock, desc: 'One-time use, unique code, optional user assignment' }
                  ].map(({ v, label, icon: Icon, desc }) => (
                    <button key={v} type="button"
                      onClick={() => setForm(f => ({ ...f, coupon_type: v }))}
                      className={`flex-1 p-3 rounded-xl border-2 text-left transition-all ${form.coupon_type === v ? 'border-[#003A70] bg-[#003A70]/5' : 'border-gray-200 hover:border-gray-300'}`}>
                      <div className="flex items-center gap-2 mb-1">
                        <Icon className={`w-4 h-4 ${form.coupon_type === v ? 'text-[#003A70]' : 'text-[#6B6B6B]'}`} />
                        <span className={`text-sm font-semibold ${form.coupon_type === v ? 'text-[#003A70]' : 'text-[#1A1A1A]'}`}>{label}</span>
                      </div>
                      <p className="text-xs text-[#6B6B6B]">{desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Code *</label>
                <input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                  placeholder={form.coupon_type === 'public' ? 'e.g. BICA100' : 'e.g. BICA-EMP-001'}
                  className={inputCls + ' uppercase'} required />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Discount Type *</label>
                <select value={form.discount_type} onChange={e => setForm(f => ({ ...f, discount_type: e.target.value }))} className={inputCls}>
                  <option value="flat">Flat (₹)</option>
                  <option value="percentage">Percentage (%)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">
                  Discount Value * {form.discount_type === 'percentage' ? '(%)' : '(₹)'}
                </label>
                <input type="number" value={form.discount_value}
                  onChange={e => setForm(f => ({ ...f, discount_value: e.target.value }))}
                  placeholder={form.discount_type === 'percentage' ? '10' : '100'} min="0"
                  className={inputCls} required />
              </div>

              {form.discount_type === 'percentage' && (
                <div>
                  <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Max Discount Cap (₹)</label>
                  <input type="number" value={form.max_discount}
                    onChange={e => setForm(f => ({ ...f, max_discount: e.target.value }))}
                    placeholder="e.g. 500" min="0" className={inputCls} />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Min Order Value (₹)</label>
                <input type="number" value={form.min_order_value}
                  onChange={e => setForm(f => ({ ...f, min_order_value: e.target.value }))}
                  placeholder="0" min="0" className={inputCls} />
              </div>

              {form.coupon_type === 'public' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Total Usage Limit (0 = unlimited)</label>
                    <input type="number" value={form.usage_limit}
                      onChange={e => setForm(f => ({ ...f, usage_limit: e.target.value }))}
                      placeholder="0" min="0" className={inputCls} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Per User Limit</label>
                    <input type="number" value={form.per_user_limit}
                      onChange={e => setForm(f => ({ ...f, per_user_limit: e.target.value }))}
                      placeholder="1" min="1" className={inputCls} />
                  </div>
                </>
              )}

              {form.coupon_type === 'private' && (
                <div>
                  <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Assigned User ID (optional)</label>
                  <input value={form.assigned_user_id}
                    onChange={e => setForm(f => ({ ...f, assigned_user_id: e.target.value }))}
                    placeholder="customerId to restrict to" className={inputCls} />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Company Name</label>
                <input value={form.company_name} onChange={e => setForm(f => ({ ...f, company_name: e.target.value }))}
                  placeholder="e.g. Acme Corp" className={inputCls} />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Expiry Date</label>
                <input type="date" value={form.expiry_date}
                  onChange={e => setForm(f => ({ ...f, expiry_date: e.target.value }))} className={inputCls} />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B6B6B] mb-1">Internal Notes</label>
                <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Optional notes" className={inputCls} />
              </div>

              <div className="sm:col-span-2 flex items-center gap-4 justify-end">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={form.is_active}
                    onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} className="rounded" />
                  Active
                </label>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditing(null); }}>Cancel</Button>
                <Button type="submit" disabled={saveMutation.isPending} className="bg-[#003A70] hover:bg-[#002855] text-white">
                  {saveMutation.isPending ? 'Saving…' : editing ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-4">
          {/* Type filter */}
          {['all', 'public', 'private'].map(f => (
            <button key={f} onClick={() => setFilterType(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${filterType === f ? 'bg-[#003A70] text-white' : 'bg-white text-[#6B6B6B] border border-gray-200 hover:border-[#003A70]'}`}>
              {f === 'all' ? 'All Types' : f === 'public' ? '🌐 Public' : '🔒 Private'}
            </button>
          ))}
          <div className="w-px bg-gray-200 mx-1 self-stretch" />
          {/* Usage filter */}
          {[
            { v: 'all', label: `All (${coupons.length})` },
            { v: 'unused', label: `Unused (${unusedCount})` },
            { v: 'used', label: `Used (${usedCount})` },
          ].map(({ v, label }) => (
            <button key={v} onClick={() => setFilterUsage(v)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${filterUsage === v ? 'bg-[#003A70] text-white' : 'bg-white text-[#6B6B6B] border border-gray-200 hover:border-[#003A70]'}`}>
              {label}
            </button>
          ))}
          {/* Company filter */}
          {companies.length > 0 && (
            <>
              <div className="w-px bg-gray-200 mx-1 self-stretch" />
              <select value={filterCompany} onChange={e => setFilterCompany(e.target.value)}
                className="h-8 px-2 border border-gray-200 rounded-full text-xs focus:outline-none focus:ring-1 focus:ring-[#003A70]">
                <option value="all">All Companies</option>
                {companies.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </>
          )}
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-10 text-center text-[#6B6B6B]">Loading coupons…</div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center">
              <Tag className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-[#6B6B6B]">No coupons found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold text-[#6B6B6B] text-xs uppercase">Code</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#6B6B6B] text-xs uppercase">Type</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#6B6B6B] text-xs uppercase">Discount</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#6B6B6B] text-xs uppercase">Company</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#6B6B6B] text-xs uppercase">Expiry</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#6B6B6B] text-xs uppercase">Usage</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#6B6B6B] text-xs uppercase">Status</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(c => {
                    const expired = isExpired(c);
                    const isUsed = c.coupon_type === 'private' ? c.is_used : false;
                    return (
                      <tr key={c.id} className={`hover:bg-gray-50 transition-colors ${(isUsed || expired) ? 'opacity-60' : ''}`}>
                        <td className="px-4 py-3 font-mono font-bold text-[#003A70]">{c.code}</td>
                        <td className="px-4 py-3">
                          {c.coupon_type === 'public'
                            ? <span className="flex items-center gap-1 text-xs font-semibold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full w-fit"><Globe className="w-3 h-3" /> Public</span>
                            : <span className="flex items-center gap-1 text-xs font-semibold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full w-fit"><Lock className="w-3 h-3" /> Private</span>
                          }
                        </td>
                        <td className="px-4 py-3 font-semibold">
                          {c.discount_type === 'flat' ? `₹${c.discount_value}` : `${c.discount_value}%`}
                          {c.max_discount ? <span className="text-xs text-[#6B6B6B] ml-1">(max ₹{c.max_discount})</span> : null}
                        </td>
                        <td className="px-4 py-3 text-[#6B6B6B] text-xs">{c.company_name || '—'}</td>
                        <td className="px-4 py-3">
                          {c.expiry_date ? (
                            <span className={expired ? 'text-red-500 text-xs font-semibold' : 'text-[#6B6B6B] text-xs'}>
                              {format(new Date(c.expiry_date), 'dd MMM yyyy')}{expired ? ' (Expired)' : ''}
                            </span>
                          ) : <span className="text-[#6B6B6B] text-xs">—</span>}
                        </td>
                        <td className="px-4 py-3">
                          {c.coupon_type === 'private' ? (
                            c.is_used
                              ? <div>
                                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">Used</span>
                                  {c.used_at && <p className="text-xs text-[#6B6B6B] mt-0.5">{format(new Date(c.used_at), 'dd MMM yy')}</p>}
                                </div>
                              : <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">Available</span>
                          ) : (
                            <span className="text-xs text-[#6B6B6B]">
                              {c.used_count || 0}{c.usage_limit ? `/${c.usage_limit}` : ''} uses
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <button onClick={() => toggleMutation.mutate({ id: c.id, is_active: !c.is_active })} className="flex items-center gap-1">
                            {c.is_active
                              ? <ToggleRight className="w-5 h-5 text-green-500" />
                              : <ToggleLeft className="w-5 h-5 text-gray-400" />}
                            <span className={`text-xs font-semibold ${c.is_active ? 'text-green-600' : 'text-gray-400'}`}>
                              {c.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2 justify-end">
                            <button onClick={() => openEdit(c)} className="p-1.5 hover:bg-gray-100 rounded-lg text-[#6B6B6B] hover:text-[#003A70]">
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button onClick={() => { if (window.confirm(`Delete ${c.code}?`)) deleteMutation.mutate(c.id); }}
                              className="p-1.5 hover:bg-red-50 rounded-lg text-[#6B6B6B] hover:text-red-500">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}