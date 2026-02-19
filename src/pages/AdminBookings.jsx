import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Eye, Search } from 'lucide-react';

const STATUS_COLORS = {
  pending:   'bg-amber-100 text-amber-700',
  confirmed: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function AdminBookings() {
  const qc = useQueryClient();
  const [filterStatus, setFilterStatus] = useState('all');
  const [search, setSearch]             = useState('');
  const [detail, setDetail]             = useState(null);

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['bookings'],
    queryFn: () => base44.entities.Booking.list('-created_date', 100),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }) => base44.entities.Booking.update(id, { status }),
    onSuccess: () => qc.invalidateQueries(['bookings']),
  });

  const filtered = bookings.filter(b => {
    const matchStatus = filterStatus === 'all' || b.status === filterStatus;
    const q = search.toLowerCase();
    const matchSearch = !q || [b.name, b.vehicleMake, b.vehicleModel, b.bookingRef, b.mobileNumber].some(v => v?.toLowerCase().includes(q));
    return matchStatus && matchSearch;
  });

  return (
    <AdminLayout currentPage="AdminBookings">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-[#1A1A1A] mb-6">Bookings</h1>

        {/* Filters */}
        <div className="flex gap-3 mb-6 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, vehicle, ref…" className="pl-9 h-9" />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40 h-9"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? <p className="text-[#6B6B6B]">Loading…</p> : (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[700px]">
                <thead className="bg-[#F4F4F4] border-b">
                  <tr>
                    {['Ref','Date','Customer','Vehicle','Combo','Mode','Total','Status',''].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-[#6B6B6B]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={9} className="px-4 py-8 text-center text-[#6B6B6B]">No bookings found</td></tr>
                  ) : filtered.map(b => (
                    <tr key={b.id} className="border-t border-gray-100 hover:bg-[#F4F4F4]/50">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-[#003A70]">{b.bookingRef || b.id.slice(-6)}</td>
                      <td className="px-4 py-3 text-xs text-[#6B6B6B]">
                        {b.selectedDate || new Date(b.created_date).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{b.name}</p>
                        <p className="text-xs text-[#6B6B6B]">{b.mobileNumber}</p>
                      </td>
                      <td className="px-4 py-3 text-xs">{b.vehicleMake} {b.vehicleModel} · {b.engineCC}cc</td>
                      <td className="px-4 py-3 font-medium capitalize">{b.comboName || b.comboId}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${b.serviceMode === 'home' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>{b.serviceMode}</span>
                      </td>
                      <td className="px-4 py-3 font-bold text-[#003A70]">₹{b.totalPrice?.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3">
                        <select
                          value={b.status}
                          onChange={e => updateStatus.mutate({ id: b.id, status: e.target.value })}
                          className={`text-xs px-2 py-1 rounded-full font-medium border-0 cursor-pointer ${STATUS_COLORS[b.status]}`}
                        >
                          {['pending','confirmed','completed','cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDetail(b)}>
                          <Eye className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center p-5 border-b">
              <h2 className="font-bold">Booking #{detail.bookingRef || detail.id.slice(-6)}</h2>
              <button onClick={() => setDetail(null)}><X className="w-5 h-5 text-[#6B6B6B]" /></button>
            </div>
            <div className="p-5 space-y-3 text-sm">
              {[
                ['Customer', `${detail.name} · ${detail.mobileNumber}`],
                ['Vehicle',  `${detail.vehicleMake} ${detail.vehicleModel} (${detail.fuel}, ${detail.engineCC}cc, Tier ${detail.engineTier})`],
                ['Combo',    detail.comboName || detail.comboId],
                ['Mode',     detail.serviceMode],
                detail.serviceMode === 'garage' && ['Garage', detail.selectedGarageName],
                detail.serviceMode === 'home'   && ['Address', `${detail.flatNo}, ${detail.street}, ${detail.city} - ${detail.pincode}${detail.landmark ? `, near ${detail.landmark}` : ''}`],
                ['Date/Time',`${detail.selectedDate} at ${detail.selectedTime}`],
                detail.addOns?.length > 0 && ['Add-ons', detail.addOns.map(a => `${a.label} (₹${a.price})`).join(', ')],
                ['Total',    `₹${detail.totalPrice?.toLocaleString('en-IN')}`],
                ['Status',   detail.status],
                ['WhatsApp', detail.whatsappUpdates ? 'Yes' : 'No'],
              ].filter(Boolean).map(([label, value]) => (
                <div key={label} className="flex gap-4">
                  <span className="text-[#6B6B6B] w-24 shrink-0">{label}</span>
                  <span className="font-medium flex-1">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}