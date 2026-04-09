import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus, Trash2, Car, Bike, Search, ToggleLeft, ToggleRight } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { clearVehicleCache } from '@/lib/vehicleData';

export default function AdminVehicleMakes() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [newBrand, setNewBrand] = useState('');
  const [newModel, setNewModel] = useState('');
  const [newType, setNewType] = useState('car');

  const { data: makes = [], isLoading } = useQuery({
    queryKey: ['vehicleMakes-admin'],
    queryFn: () => base44.entities.VehicleMake.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.VehicleMake.create(data),
    onSuccess: () => {
      clearVehicleCache();
      qc.invalidateQueries({ queryKey: ['vehicleMakes-admin'] });
      setNewBrand(''); setNewModel('');
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }) => base44.entities.VehicleMake.update(id, { isActive }),
    onSuccess: () => {
      clearVehicleCache();
      qc.invalidateQueries({ queryKey: ['vehicleMakes-admin'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.VehicleMake.delete(id),
    onSuccess: () => {
      clearVehicleCache();
      qc.invalidateQueries({ queryKey: ['vehicleMakes-admin'] });
    },
  });

  const filtered = makes.filter(m => {
    const matchType = filterType === 'all' || m.vehicleType === filterType;
    const matchSearch = !search ||
      m.brand.toLowerCase().includes(search.toLowerCase()) ||
      m.model.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  // Group by brand for display
  const grouped = {};
  filtered.forEach(m => {
    const key = `${m.vehicleType}__${m.brand}`;
    if (!grouped[key]) grouped[key] = { brand: m.brand, vehicleType: m.vehicleType, models: [] };
    grouped[key].models.push(m);
  });

  const handleAdd = () => {
    if (!newBrand.trim() || !newModel.trim()) return;
    createMutation.mutate({ brand: newBrand.trim(), model: newModel.trim(), vehicleType: newType, isActive: true });
  };

  return (
    <AdminLayout currentPageName="AdminVehicleMakes">
      <div className="p-6 max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Vehicle Makes & Models</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage the brand/model list shown in the app and website booking flow.
          </p>
        </div>

        {/* Add new */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
          <h2 className="text-sm font-bold text-gray-700 mb-3">Add New Brand / Model</h2>
          <div className="flex flex-wrap gap-3">
            <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
              {[{ key: 'car', label: 'Car', Icon: Car }, { key: 'bike', label: 'Bike', Icon: Bike }].map(({ key, label, Icon }) => (
                <button
                  key={key}
                  onClick={() => setNewType(key)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all"
                  style={{ background: newType === key ? '#003A70' : 'transparent', color: newType === key ? 'white' : '#6B7280' }}
                >
                  <Icon size={14} /> {label}
                </button>
              ))}
            </div>
            <input
              placeholder="Brand (e.g. Maruti Suzuki)"
              value={newBrand}
              onChange={e => setNewBrand(e.target.value)}
              className="flex-1 min-w-36 border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#003A70]"
            />
            <input
              placeholder="Model (e.g. Swift)"
              value={newModel}
              onChange={e => setNewModel(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAdd()}
              className="flex-1 min-w-36 border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#003A70]"
            />
            <button
              onClick={handleAdd}
              disabled={!newBrand.trim() || !newModel.trim() || createMutation.isPending}
              className="flex items-center gap-2 bg-[#003A70] text-white px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-40"
            >
              <Plus size={15} /> Add
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="relative flex-1 min-w-48">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              placeholder="Search brand or model…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full border border-gray-200 rounded-xl pl-8 pr-3 py-2 text-sm outline-none focus:border-[#003A70]"
            />
          </div>
          <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
            {[{ key: 'all', label: 'All' }, { key: 'car', label: 'Cars' }, { key: 'bike', label: 'Bikes' }].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilterType(key)}
                className="px-3 py-1.5 rounded-lg text-sm font-semibold transition-all"
                style={{ background: filterType === key ? '#003A70' : 'transparent', color: filterType === key ? 'white' : '#6B7280' }}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="text-xs text-gray-400">{filtered.length} entries</span>
        </div>

        {/* List */}
        {isLoading ? (
          <div className="text-center py-12 text-gray-400 text-sm">Loading…</div>
        ) : Object.values(grouped).length === 0 ? (
          <div className="text-center py-12 text-gray-400 text-sm">No results</div>
        ) : (
          <div className="space-y-4">
            {Object.values(grouped)
              .sort((a, b) => a.brand.localeCompare(b.brand))
              .map(group => (
                <div key={`${group.vehicleType}__${group.brand}`} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                  <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 border-b border-gray-100">
                    {group.vehicleType === 'bike'
                      ? <Bike size={14} className="text-[#003A70]" />
                      : <Car size={14} className="text-[#003A70]" />
                    }
                    <span className="font-bold text-sm text-[#003A70]">{group.brand}</span>
                    <span className="text-xs text-gray-400 ml-1">({group.vehicleType})</span>
                    <span className="ml-auto text-xs text-gray-400">{group.models.length} model{group.models.length !== 1 ? 's' : ''}</span>
                  </div>
                  <div className="divide-y divide-gray-50">
                    {group.models.sort((a, b) => a.model.localeCompare(b.model)).map(m => (
                      <div key={m.id} className="flex items-center gap-3 px-4 py-2.5">
                        <span className={`flex-1 text-sm ${m.isActive ? 'text-gray-800' : 'text-gray-400 line-through'}`}>
                          {m.model}
                        </span>
                        <button
                          onClick={() => toggleMutation.mutate({ id: m.id, isActive: !m.isActive })}
                          className="text-gray-400 hover:text-[#003A70] transition-colors"
                          title={m.isActive ? 'Deactivate' : 'Activate'}
                        >
                          {m.isActive
                            ? <ToggleRight size={20} className="text-green-500" />
                            : <ToggleLeft size={20} className="text-gray-300" />
                          }
                        </button>
                        <button
                          onClick={() => { if (window.confirm(`Delete ${m.brand} ${m.model}?`)) deleteMutation.mutate(m.id); }}
                          className="text-gray-300 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            }
          </div>
        )}
      </div>
    </AdminLayout>
  );
}