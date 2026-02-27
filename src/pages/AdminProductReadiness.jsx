import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AdminLayout from '@/components/admin/AdminLayout';
import { isUsingPlaceholder } from '@/components/products/productImageUtils';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, ImageOff, EyeOff, CheckCircle2 } from 'lucide-react';

export default function AdminProductReadiness() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [filterImage, setFilterImage] = useState('all');
  const [filterActive, setFilterActive] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products_readiness'],
    queryFn: () => base44.entities.Product.list('-updated_date', 500),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories_all'],
    queryFn: () => base44.entities.Category.list(),
  });

  const categoryMap = Object.fromEntries(categories.map(c => [c.id, c.name]));

  const filtered = products.filter(p => {
    const matchSearch = !search || p.name?.toLowerCase().includes(search.toLowerCase()) || p.product_code?.toLowerCase().includes(search.toLowerCase());
    const matchImage = filterImage === 'all' || (filterImage === 'missing' && isUsingPlaceholder(p)) || (filterImage === 'uploaded' && !isUsingPlaceholder(p));
    const matchActive = filterActive === 'all' || (filterActive === 'active' && p.is_active !== false) || (filterActive === 'inactive' && p.is_active === false);
    const matchCat = filterCategory === 'all' || p.category_id === filterCategory;
    return matchSearch && matchImage && matchActive && matchCat;
  });

  const missingImageCount = products.filter(p => isUsingPlaceholder(p)).length;
  const inactiveCount = products.filter(p => p.is_active === false).length;
  const readyCount = products.filter(p => p.price > 0 && !isUsingPlaceholder(p) && p.is_active !== false).length;

  return (
    <AdminLayout currentPageName="AdminProductReadiness">
      <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#003A70] flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#1A1A1A]">Product Readiness</h1>
            <p className="text-sm text-[#6B6B6B]">Identify products that need images or are inactive</p>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Products', value: products.length, color: 'text-[#003A70]', bg: 'bg-blue-50' },
            { label: 'Ready', value: readyCount, color: 'text-green-700', bg: 'bg-green-50' },
            { label: 'Missing Image', value: missingImageCount, color: 'text-amber-700', bg: 'bg-amber-50' },
            { label: 'Inactive', value: inactiveCount, color: 'text-red-600', bg: 'bg-red-50' },
          ].map(c => (
            <div key={c.label} className={`${c.bg} rounded-xl p-4 text-center`}>
              <div className={`text-2xl font-bold ${c.color}`}>{c.value}</div>
              <div className="text-xs text-[#6B6B6B] mt-1">{c.label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl p-4 flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B6B6B]" />
            <Input
              className="pl-9"
              placeholder="Search by name or code..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <Select value={filterImage} onValueChange={setFilterImage}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Image Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Images</SelectItem>
              <SelectItem value="uploaded">Has Image</SelectItem>
              <SelectItem value="missing">Missing Image</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterActive} onValueChange={setFilterActive}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#003A70]/5 text-[#003A70] text-xs font-semibold uppercase tracking-wide">
                  <th className="px-4 py-3 text-left">Product</th>
                  <th className="px-4 py-3 text-left">Category</th>
                  <th className="px-4 py-3 text-right">Price</th>
                  <th className="px-4 py-3 text-center">Image</th>
                  <th className="px-4 py-3 text-center">Active</th>
                  <th className="px-4 py-3 text-left">Last Updated</th>
                  <th className="px-4 py-3 text-left">Badges</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {isLoading ? (
                  <tr><td colSpan={7} className="py-10 text-center text-[#6B6B6B]">Loading...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={7} className="py-10 text-center text-[#6B6B6B]">No products match filters.</td></tr>
                ) : filtered.map(p => {
                  const placeholder = isUsingPlaceholder(p);
                  const inactive = p.is_active === false;
                  const ready = p.price > 0 && !placeholder && !inactive;
                  return (
                    <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#1A1A1A] truncate max-w-[200px]">{p.name}</p>
                        {p.product_code && <p className="text-xs text-[#6B6B6B]">{p.product_code}</p>}
                      </td>
                      <td className="px-4 py-3 text-[#6B6B6B] text-xs">{categoryMap[p.category_id] || '—'}</td>
                      <td className="px-4 py-3 text-right font-semibold text-[#003A70]">
                        {p.price > 0 ? `₹${p.price.toFixed(0)}` : <span className="text-red-500">₹0</span>}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {placeholder
                          ? <span className="inline-flex items-center gap-1 text-xs text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full"><ImageOff className="w-3 h-3" /> Placeholder</span>
                          : <span className="inline-flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded-full"><CheckCircle2 className="w-3 h-3" /> Uploaded</span>}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {inactive
                          ? <span className="text-xs text-red-600 bg-red-50 px-2 py-0.5 rounded-full">No</span>
                          : <span className="text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded-full">Yes</span>}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#6B6B6B]">
                        {p.updated_date ? new Date(p.updated_date).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {ready && <Badge className="bg-green-100 text-green-800 border-0 text-xs">READY</Badge>}
                          {placeholder && <Badge className="bg-amber-100 text-amber-800 border-0 text-xs">NEEDS IMAGE</Badge>}
                          {inactive && <Badge className="bg-red-100 text-red-800 border-0 text-xs">INACTIVE</Badge>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filtered.length > 0 && (
            <div className="px-4 py-3 border-t border-gray-100 text-xs text-[#6B6B6B]">
              Showing {filtered.length} of {products.length} products
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}