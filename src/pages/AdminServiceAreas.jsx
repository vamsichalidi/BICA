import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Plus, Pencil, Trash2, Search, MapPin, CheckCircle2, XCircle, ToggleLeft, ToggleRight } from 'lucide-react';

const EMPTY_AREA = {
  areaName: '', city: '', pincode: '',
  homeServiceAvailable: true, garageServiceAvailable: true,
  carServiceAvailable: true, bikeServiceAvailable: true,
  status: 'active',
};

export default function AdminServiceAreas() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [pincodeSearch, setPincodeSearch] = useState('');
  const [modal, setModal] = useState(null); // null | { mode: 'add'|'edit', data }
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const { data: areas = [], isLoading } = useQuery({
    queryKey: ['serviceAreas'],
    queryFn: () => base44.entities.ServiceArea.list('-created_date'),
  });

  const filtered = areas.filter(a => {
    const s = search.toLowerCase();
    const p = pincodeSearch.trim();
    const matchName = !s || a.areaName?.toLowerCase().includes(s) || a.city?.toLowerCase().includes(s);
    const matchPin = !p || a.pincode?.includes(p);
    return matchName && matchPin;
  });

  const save = async () => {
    setSaving(true);
    const d = modal.data;
    if (modal.mode === 'add') {
      await base44.entities.ServiceArea.create(d);
    } else {
      await base44.entities.ServiceArea.update(d.id, d);
    }
    qc.invalidateQueries({ queryKey: ['serviceAreas'] });
    setSaving(false);
    setModal(null);
  };

  const toggleStatus = async (area) => {
    await base44.entities.ServiceArea.update(area.id, {
      status: area.status === 'active' ? 'inactive' : 'active',
    });
    qc.invalidateQueries({ queryKey: ['serviceAreas'] });
  };

  const deleteArea = async (id) => {
    await base44.entities.ServiceArea.delete(id);
    qc.invalidateQueries({ queryKey: ['serviceAreas'] });
    setDeleteId(null);
  };

  const set = (field, val) => setModal(m => ({ ...m, data: { ...m.data, [field]: val } }));
  const toggleBool = (field) => set(field, !modal.data[field]);

  return (
    <AdminLayout currentPage="AdminServiceAreas">
      <div className="p-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#1A1A1A]">Service Areas</h1>
            <p className="text-sm text-[#6B6B6B] mt-1">Manage BICA's service coverage by area and pincode</p>
          </div>
          <Button
            onClick={() => setModal({ mode: 'add', data: { ...EMPTY_AREA } })}
            className="bg-[#003A70] hover:bg-[#002855]"
          >
            <Plus className="w-4 h-4 mr-2" /> Add Service Area
          </Button>
        </div>

        {/* Search */}
        <div className="flex gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by area or city…"
              className="w-full pl-9 pr-3 h-10 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#003A70]"
            />
          </div>
          <div className="relative w-44">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={pincodeSearch}
              onChange={e => setPincodeSearch(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Search pincode"
              className="w-full pl-9 pr-3 h-10 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-[#003A70]"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Total Areas', value: areas.length, color: 'text-[#003A70]' },
            { label: 'Active', value: areas.filter(a => a.status === 'active').length, color: 'text-green-600' },
            { label: 'Inactive', value: areas.filter(a => a.status === 'inactive').length, color: 'text-red-500' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl p-4 border border-gray-100">
              <p className="text-xs text-[#6B6B6B]">{s.label}</p>
              <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#F4F4F4] border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[#6B6B6B]">AREA / CITY</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-[#6B6B6B]">PINCODE</th>
                <th className="text-center px-3 py-3 text-xs font-semibold text-[#6B6B6B]">HOME</th>
                <th className="text-center px-3 py-3 text-xs font-semibold text-[#6B6B6B]">GARAGE</th>
                <th className="text-center px-3 py-3 text-xs font-semibold text-[#6B6B6B]">CAR</th>
                <th className="text-center px-3 py-3 text-xs font-semibold text-[#6B6B6B]">BIKE</th>
                <th className="text-center px-3 py-3 text-xs font-semibold text-[#6B6B6B]">STATUS</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-[#6B6B6B]">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={8} className="text-center py-12 text-[#6B6B6B]">Loading…</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-[#6B6B6B]">No service areas found. Add your first area.</td></tr>
              ) : filtered.map(area => (
                <tr key={area.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#1A1A1A]">{area.areaName}</p>
                    <p className="text-xs text-[#6B6B6B]">{area.city}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-[#003A70] font-semibold">{area.pincode}</td>
                  <td className="px-3 py-3 text-center">{area.homeServiceAvailable ? <CheckCircle2 className="w-4 h-4 text-green-500 mx-auto" /> : <XCircle className="w-4 h-4 text-gray-300 mx-auto" />}</td>
                  <td className="px-3 py-3 text-center">{area.garageServiceAvailable ? <CheckCircle2 className="w-4 h-4 text-green-500 mx-auto" /> : <XCircle className="w-4 h-4 text-gray-300 mx-auto" />}</td>
                  <td className="px-3 py-3 text-center">{area.carServiceAvailable ? <CheckCircle2 className="w-4 h-4 text-green-500 mx-auto" /> : <XCircle className="w-4 h-4 text-gray-300 mx-auto" />}</td>
                  <td className="px-3 py-3 text-center">{area.bikeServiceAvailable ? <CheckCircle2 className="w-4 h-4 text-green-500 mx-auto" /> : <XCircle className="w-4 h-4 text-gray-300 mx-auto" />}</td>
                  <td className="px-3 py-3 text-center">
                    <button
                      onClick={() => toggleStatus(area)}
                      className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full transition-colors ${
                        area.status === 'active'
                          ? 'bg-green-100 text-green-700 hover:bg-green-200'
                          : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                      }`}
                    >
                      {area.status === 'active'
                        ? <><ToggleRight className="w-3.5 h-3.5" /> Active</>
                        : <><ToggleLeft className="w-3.5 h-3.5" /> Inactive</>
                      }
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => setModal({ mode: 'edit', data: { ...area } })} className="p-1.5 hover:bg-gray-100 rounded-lg text-[#6B6B6B]">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => setDeleteId(area.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-red-400 hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
            <div className="p-5 border-b font-bold text-[#1A1A1A]">
              {modal.mode === 'add' ? 'Add Service Area' : 'Edit Service Area'}
            </div>
            <div className="p-5 space-y-4">
              <FormField label="Area / Locality *" value={modal.data.areaName} onChange={v => set('areaName', v)} placeholder="e.g. Auto Nagar" />
              <div className="grid grid-cols-2 gap-3">
                <FormField label="City *" value={modal.data.city} onChange={v => set('city', v)} placeholder="e.g. Vijayawada" />
                <FormField label="Pincode *" value={modal.data.pincode} onChange={v => set('pincode', v.replace(/\D/g,'').slice(0,6))} placeholder="520010" />
              </div>

              <div>
                <p className="text-xs font-semibold text-[#6B6B6B] mb-2 uppercase tracking-wide">Service Options</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { field: 'homeServiceAvailable', label: '🏠 Home Service' },
                    { field: 'garageServiceAvailable', label: '🔧 Garage Service' },
                    { field: 'carServiceAvailable', label: '🚗 Car Service' },
                    { field: 'bikeServiceAvailable', label: '🏍️ Bike Service' },
                  ].map(opt => (
                    <button
                      key={opt.field}
                      onClick={() => toggleBool(opt.field)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-lg border-2 text-sm font-medium transition-all ${
                        modal.data[opt.field]
                          ? 'border-green-500 bg-green-50 text-green-700'
                          : 'border-gray-200 text-gray-400'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {modal.data[opt.field] ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#6B6B6B] mb-2">Status</p>
                <div className="flex gap-2">
                  {['active','inactive'].map(s => (
                    <button
                      key={s}
                      onClick={() => set('status', s)}
                      className={`flex-1 py-2 rounded-lg text-sm font-semibold border-2 transition-all capitalize ${
                        modal.data.status === s
                          ? s === 'active' ? 'border-green-500 bg-green-50 text-green-700' : 'border-red-400 bg-red-50 text-red-600'
                          : 'border-gray-200 text-gray-400'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="p-5 border-t flex gap-3">
              <Button variant="outline" onClick={() => setModal(null)} className="flex-1">Cancel</Button>
              <Button
                onClick={save}
                disabled={saving || !modal.data.areaName || !modal.data.city || !/^\d{6}$/.test(modal.data.pincode)}
                className="flex-1 bg-[#003A70] hover:bg-[#002855]"
              >
                {saving ? 'Saving…' : modal.mode === 'add' ? 'Add Area' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl text-center">
            <Trash2 className="w-10 h-10 text-red-500 mx-auto mb-3" />
            <p className="font-bold text-[#1A1A1A] mb-1">Delete this area?</p>
            <p className="text-sm text-[#6B6B6B] mb-5">This cannot be undone.</p>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setDeleteId(null)} className="flex-1">Cancel</Button>
              <Button onClick={() => deleteArea(deleteId)} className="flex-1 bg-red-600 hover:bg-red-700 text-white">Delete</Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

function FormField({ label, value, onChange, placeholder }) {
  return (
    <div>
      <label className="text-xs text-[#6B6B6B] mb-1 block">{label}</label>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-10 border border-gray-200 rounded-lg px-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#003A70]"
      />
    </div>
  );
}