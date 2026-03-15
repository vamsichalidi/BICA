import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Pencil, X, Save } from 'lucide-react';
import { toast } from 'sonner';

const CAR_TIERS = [
  { name: 'A', label: 'Tier A', range: '≤ 1200cc' },
  { name: 'B', label: 'Tier B', range: '1201–1500cc' },
  { name: 'C', label: 'Tier C', range: '1501–2000cc' },
  { name: 'D', label: 'Tier D', range: '2001cc+' },
];
const CAR_COMBOS = ['basic', 'smart', 'proLite', 'pro'];
const BIKE_COMBOS = ['basic', 'smart', 'pro'];

export default function AdminPricingRules() {
  const qc = useQueryClient();
  const vehicleMode = localStorage.getItem('vehicleMode') || 'car';
  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState('');

  // Car pricing
  const { data: carRules = [], isLoading: carLoading } = useQuery({
    queryKey: ['pricingRules', 'car'],
    queryFn: () => base44.entities.PricingRule.list(),
    enabled: vehicleMode === 'car',
  });

  // Bike pricing — need both prices AND tiers to join them
  const { data: bikePrices = [], isLoading: bikePricesLoading } = useQuery({
    queryKey: ['pricingRules', 'bike', 'prices'],
    queryFn: () => base44.entities.BikeComboTierPrice.list(),
    enabled: vehicleMode === 'bike',
  });

  const { data: bikeTiers = [], isLoading: bikeTiersLoading } = useQuery({
    queryKey: ['pricingRules', 'bike', 'tiers'],
    queryFn: () => base44.entities.BikeEngineCCTier.list(),
    enabled: vehicleMode === 'bike',
  });

  const isLoading = vehicleMode === 'car' ? carLoading : (bikePricesLoading || bikeTiersLoading);

  // Sort bike tiers by minCC so they display in order
  const sortedBikeTiers = [...bikeTiers].sort((a, b) => a.minCC - b.minCC);

  const updateCar = useMutation({
    mutationFn: ({ id, price }) => base44.entities.PricingRule.update(id, { price: parseInt(price) }),
    onSuccess: () => { qc.invalidateQueries(['pricingRules', 'car']); setEditingId(null); toast.success('Price updated'); },
  });

  const updateBike = useMutation({
    mutationFn: ({ id, price }) => base44.entities.BikeComboTierPrice.update(id, { garagePrice: parseInt(price) }),
    onSuccess: () => { qc.invalidateQueries(['pricingRules', 'bike', 'prices']); setEditingId(null); toast.success('Price updated'); },
  });

  const handleUpdate = (id, price) => {
    if (vehicleMode === 'bike') updateBike.mutate({ id, price });
    else updateCar.mutate({ id, price });
  };

  // Car: find rule by comboId + tierName
  const getCarRule = (comboId, tierName) => carRules.find(r => r.comboId === comboId && r.tierName === tierName);

  // Bike: find price by comboId + tierId
  const getBikePrice = (comboId, tierId) => bikePrices.find(r => r.comboId === comboId && r.tierId === tierId);

  return (
    <AdminLayout currentPage="AdminPricingRules">
      <div className="p-6 max-w-4xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1A1A1A]">
            {vehicleMode === 'bike' ? 'Bike Pricing Rules' : 'Car Pricing Rules'}
          </h1>
          <p className="text-sm text-[#6B6B6B] mt-1">
            {vehicleMode === 'bike'
              ? 'Click any price cell to edit garage price. Home addon fee (+₹100) is added on top.'
              : 'Click any price cell to edit. Home service fee (+₹299) is added on top for Basic & Smart.'}
          </p>
        </div>

        <div className="bg-[#FFD100]/20 border border-[#FFD100] rounded-xl p-4 mb-6 text-sm">
          {vehicleMode === 'bike' ? (
            <>
              <p className="font-semibold text-[#003A70]">Home Add-on Fee: +₹100</p>
              <p className="text-[#6B6B6B] text-xs mt-0.5">Applied for home service bookings. Prices shown are garage prices.</p>
            </>
          ) : (
            <>
              <p className="font-semibold text-[#003A70]">Home Service Fee: +₹299</p>
              <p className="text-[#6B6B6B] text-xs mt-0.5">Applied automatically for Basic & Smart in Home mode. Manage in Service Settings.</p>
            </>
          )}
        </div>

        {isLoading ? <p className="text-[#6B6B6B]">Loading…</p> : (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-[#F4F4F4] border-b">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-[#6B6B6B]">Combo</th>
                  {vehicleMode === 'bike'
                    ? sortedBikeTiers.map(t => (
                        <th key={t.id} className="text-center px-4 py-3 text-xs font-semibold text-[#6B6B6B]">
                          <div>{t.tierName}</div>
                          <div className="font-normal text-[10px] text-gray-400">{t.minCC}–{t.maxCC}cc</div>
                        </th>
                      ))
                    : CAR_TIERS.map(t => (
                        <th key={t.name} className="text-center px-4 py-3 text-xs font-semibold text-[#6B6B6B]">
                          <div>{t.label}</div>
                          <div className="font-normal text-[10px] text-gray-400">{t.range}</div>
                        </th>
                      ))
                  }
                </tr>
              </thead>
              <tbody>
                {(vehicleMode === 'bike' ? BIKE_COMBOS : CAR_COMBOS).map((comboId) => (
                  <tr key={comboId} className="border-t border-gray-100">
                    <td className="px-4 py-3 font-semibold capitalize text-[#1A1A1A]">{comboId}</td>
                    {vehicleMode === 'bike'
                      ? sortedBikeTiers.map(t => {
                          const rule = getBikePrice(comboId, t.id);
                          const isEditing = editingId === rule?.id;
                          return (
                            <td key={t.id} className="px-4 py-3 text-center">
                              {!rule ? (
                                <span className="text-gray-300 text-xs">–</span>
                              ) : isEditing ? (
                                <div className="flex items-center gap-1 justify-center">
                                  <span className="text-xs text-gray-500">₹</span>
                                  <input
                                    type="number"
                                    value={editPrice}
                                    onChange={e => setEditPrice(e.target.value)}
                                    className="w-20 border rounded px-2 py-1 text-sm text-gray-900 bg-white text-center focus:outline-none focus:ring-1 focus:ring-[#003A70]"
                                    autoFocus
                                  />
                                  <button onClick={() => handleUpdate(rule.id, editPrice)} className="text-green-600 hover:text-green-700">
                                    <Save className="w-4 h-4" />
                                  </button>
                                  <button onClick={() => setEditingId(null)} className="text-gray-400 hover:text-gray-600">
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => { setEditingId(rule.id); setEditPrice(rule.garagePrice); }}
                                  className="font-bold text-[#003A70] hover:bg-[#003A70]/10 px-2 py-1 rounded transition-colors group"
                                >
                                  ₹{rule.garagePrice?.toLocaleString('en-IN')}
                                  <Pencil className="w-3 h-3 inline ml-1 opacity-0 group-hover:opacity-100" />
                                </button>
                              )}
                            </td>
                          );
                        })
                      : CAR_TIERS.map(t => {
                          const rule = getCarRule(comboId, t.name);
                          const isEditing = editingId === rule?.id;
                          return (
                            <td key={t.name} className="px-4 py-3 text-center">
                              {!rule ? (
                                <span className="text-gray-300 text-xs">–</span>
                              ) : isEditing ? (
                                <div className="flex items-center gap-1 justify-center">
                                  <span className="text-xs text-gray-500">₹</span>
                                  <input
                                    type="number"
                                    value={editPrice}
                                    onChange={e => setEditPrice(e.target.value)}
                                    className="w-20 border rounded px-2 py-1 text-sm text-gray-900 bg-white text-center focus:outline-none focus:ring-1 focus:ring-[#003A70]"
                                    autoFocus
                                  />
                                  <button onClick={() => handleUpdate(rule.id, editPrice)} className="text-green-600 hover:text-green-700">
                                    <Save className="w-4 h-4" />
                                  </button>
                                  <button onClick={() => setEditingId(null)} className="text-gray-400 hover:text-gray-600">
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => { setEditingId(rule.id); setEditPrice(rule.price); }}
                                  className="font-bold text-[#003A70] hover:bg-[#003A70]/10 px-2 py-1 rounded transition-colors group"
                                >
                                  ₹{rule.price?.toLocaleString('en-IN')}
                                  <Pencil className="w-3 h-3 inline ml-1 opacity-0 group-hover:opacity-100" />
                                </button>
                              )}
                            </td>
                          );
                        })
                    }
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}