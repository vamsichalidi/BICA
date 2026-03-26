import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, Search, Pencil, Car, Bike, Eye, MapPin } from 'lucide-react';
import { useAdminOrderRefresh } from '@/components/admin/useAdminOrderRefresh.jsx';

function Section({ title, children }) {
  return (
    <div>
      <p className="text-xs font-bold text-[#6B6B6B] uppercase tracking-wide mb-2">{title}</p>
      <div className="bg-[#F4F4F4] rounded-xl px-4 py-3 space-y-2">{children}</div>
    </div>
  );
}

function Row2({ label, value }) {
  return (
    <div className="flex justify-between gap-4 text-sm">
      <span className="text-[#6B6B6B] shrink-0">{label}</span>
      <span className="font-medium text-[#1A1A1A] text-right">{value}</span>
    </div>
  );
}

const STATUS_OPTIONS = [
  { value: 'pending',    label: 'Pending Confirmation', cls: 'bg-amber-100 text-amber-700' },
  { value: 'confirmed',  label: 'Confirmed',            cls: 'bg-blue-100 text-blue-700' },
  { value: 'in_progress',label: 'In Progress',          cls: 'bg-purple-100 text-purple-700' },
  { value: 'completed',  label: 'Completed',            cls: 'bg-green-100 text-green-700' },
  { value: 'cancelled',  label: 'Cancelled',            cls: 'bg-red-100 text-red-700' },
];

function statusCls(status) {
  return STATUS_OPTIONS.find(s => s.value === status)?.cls || 'bg-gray-100 text-gray-600';
}
function statusLabel(status) {
  return STATUS_OPTIONS.find(s => s.value === status)?.label || status;
}

const TABS = [
  { key: 'all',       label: 'All Bookings' },
  { key: 'website',   label: 'Website Bookings' },
  { key: 'whatsapp',  label: 'WhatsApp Bookings' },
];

export default function AdminBookings() {
  const qc = useQueryClient();
  const [tab, setTab]             = useState('all');
  const [vehicleFilter, setVehicleFilter] = useState('all'); // all | car | bike
  const [search, setSearch]       = useState('');
  const [editModal, setEditModal] = useState(null); // booking being edited
  const [viewModal, setViewModal] = useState(null);
  const [editForm, setEditForm]   = useState({});

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['bookings'],
    queryFn: () => base44.entities.Booking.list('-created_date', 200),
  });

  // Auto-refresh every 60 seconds and detect new bookings
  const { newOrderIds, unreadCount } = useAdminOrderRefresh(['bookings'], 'Booking');

  const updateBooking = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Booking.update(id, data),
    onSuccess: () => { qc.invalidateQueries(['bookings']); setEditModal(null); },
  });

  const openEdit = (b) => { setEditModal(b); setEditForm({ status: b.status, totalPrice: b.totalPrice || '', engineCC: b.engineCC || '', internalNotes: b.internalNotes || '' }); };

  const filtered = bookings.filter(b => {
    if (tab === 'website'  && b.source !== 'website')  return false;
    if (tab === 'whatsapp' && b.source !== 'whatsapp') return false;
    if (vehicleFilter === 'car'  && b.vehicleType !== 'car')  return false;
    if (vehicleFilter === 'bike' && b.vehicleType !== 'bike') return false;
    const q = search.toLowerCase();
    if (q && ![ b.name, b.vehicleMake, b.vehicleModel, b.bookingRef, b.mobileNumber ].some(v => v?.toLowerCase().includes(q))) return false;
    return true;
  });

  return (
    <AdminLayout currentPage="AdminBookings">
      <div className="p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-[#1A1A1A]">Bookings</h1>
          {unreadCount > 0 && (
            <div className="bg-green-100 border-2 border-green-300 text-green-700 px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2">
              <span className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></span>
              {unreadCount} new {unreadCount === 1 ? 'booking' : 'bookings'}
            </div>
          )}
        </div>

        {/* Source Tabs */}
        <div className="flex gap-1 border-b border-gray-200">
          {TABS.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-colors ${
                tab === t.key
                  ? 'bg-white border border-b-white border-gray-200 text-[#003A70] -mb-px'
                  : 'text-[#6B6B6B] hover:text-[#1A1A1A]'
              }`}
            >
              {t.label}
              <span className="ml-2 text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full">
                {bookings.filter(b =>
                  (t.key === 'all' || b.source === t.key)
                ).length}
              </span>
            </button>
          ))}
        </div>

        {/* Filters row */}
        <div className="flex flex-wrap gap-3 items-center">
          {/* Search */}
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, ref, phone…" className="pl-9 h-9" />
          </div>

          {/* Vehicle type filter */}
          <div className="flex gap-1 bg-[#F4F4F4] rounded-lg p-1">
            {[
              { key: 'all',  label: 'All' },
              { key: 'car',  label: 'Car',  Icon: Car },
              { key: 'bike', label: 'Bike', Icon: Bike },
            ].map(({ key, label, Icon }) => (
              <button
                key={key}
                onClick={() => setVehicleFilter(key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  vehicleFilter === key ? 'bg-[#003A70] text-white shadow' : 'text-[#6B6B6B] hover:text-[#1A1A1A]'
                }`}
              >
                {Icon && <Icon className="w-3.5 h-3.5" />}{label}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        {isLoading ? (
          <p className="text-[#6B6B6B] py-8 text-center">Loading…</p>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[1000px]">
                <thead className="bg-[#F4F4F4] border-b">
                  <tr>
                    {['Booking ID','Source','Type','Customer','Phone','Service','Slot','Price','Status','Created','View','Edit'].map(h => (
                      <th key={h} className="text-left px-3 py-3 text-xs font-semibold text-[#6B6B6B] whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={12} className="px-4 py-10 text-center text-[#6B6B6B]">No bookings found</td></tr>
                  ) : filtered.map(b => (
                    <tr key={b.id} className={`border-t border-gray-100 transition-all ${
                      newOrderIds.has(b.id)
                        ? 'bg-yellow-50 hover:bg-yellow-100 shadow-sm'
                        : 'hover:bg-[#F4F4F4]/40'
                    }`}>
                      <td className="px-3 py-3 font-mono text-xs font-bold text-[#003A70]">{b.bookingRef || b.id.slice(-8)}</td>
                      <td className="px-3 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${b.source === 'whatsapp' ? 'bg-green-100 text-green-700' : 'bg-blue-50 text-blue-700'}`}>
                          {b.source === 'whatsapp' ? '💬 WhatsApp' : '🌐 Website'}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        {b.vehicleType === 'bike'
                          ? <span className="flex items-center gap-1 text-xs font-medium text-orange-700"><Bike className="w-3.5 h-3.5" />Bike</span>
                          : <span className="flex items-center gap-1 text-xs font-medium text-[#003A70]"><Car className="w-3.5 h-3.5" />Car</span>}
                      </td>
                      <td className="px-3 py-3 font-medium">{b.name}</td>
                      <td className="px-3 py-3 text-xs text-[#6B6B6B]">{b.mobileNumber}</td>
                      <td className="px-3 py-3">
                        <p className="text-xs font-semibold">{b.comboName || b.comboId}</p>
                        <span className={`text-xs px-1.5 py-0.5 rounded-full ${b.serviceMode === 'home' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'}`}>{b.serviceMode}</span>
                      </td>
                      <td className="px-3 py-3 text-xs text-[#6B6B6B] whitespace-nowrap">
                        {b.selectedDate && <p>{b.selectedDate}</p>}
                        {b.selectedTime && <p>{b.selectedTime}</p>}
                      </td>
                      <td className="px-3 py-3 font-bold text-[#003A70] whitespace-nowrap">
                        {b.totalPrice ? `₹${b.totalPrice.toLocaleString('en-IN')}` : <span className="text-amber-600 text-xs">TBC</span>}
                      </td>
                      <td className="px-3 py-3">
                        <select
                          value={b.status}
                          onChange={e => updateBooking.mutate({ id: b.id, data: { status: e.target.value } })}
                          className={`text-xs px-2 py-1 rounded-full font-semibold border-0 cursor-pointer appearance-none ${statusCls(b.status)}`}
                        >
                          {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                        </select>
                      </td>
                      <td className="px-3 py-3 text-xs text-[#6B6B6B] whitespace-nowrap">
                        {new Date(b.created_date).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'2-digit' })}
                      </td>
                      <td className="px-3 py-3">
  <Button
    variant="ghost"
    size="icon"
    className="h-7 w-7"
    onClick={() => setViewModal(b)}
  >
    <Eye className="w-3.5 h-3.5" />
  </Button>
</td>

<td className="px-3 py-3">
  <Button
    variant="ghost"
    size="icon"
    className="h-7 w-7"
    onClick={() => openEdit(b)}
  >
    <Pencil className="w-3.5 h-3.5" />
  </Button>
</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-2 border-t bg-[#F4F4F4] text-xs text-[#6B6B6B]">
              Showing {filtered.length} of {bookings.length} bookings
            </div>
          </div>
        )}
      </div>

{/* View Modal */}
{viewModal && ReactDOM.createPortal(
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="flex justify-between items-center px-6 py-4 border-b bg-[#003A70]">
        <div>
          <h2 className="text-base font-bold text-white">Booking Details</h2>
          <p className="text-xs text-white/70 mt-0.5">{viewModal.bookingRef || viewModal.id?.slice(-8)}</p>
        </div>
        <button onClick={() => setViewModal(null)} className="p-1.5 hover:bg-white/20 rounded-lg">
          <X className="w-5 h-5 text-white" />
        </button>
      </div>

      <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
        {/* Customer */}
        <Section title="Customer">
          <Row2 label="Name"   value={viewModal.name} />
          <Row2 label="Phone"  value={viewModal.mobileNumber} />
        </Section>

        {/* Vehicle & Service */}
        <Section title="Vehicle & Service">
          <Row2 label="Type"    value={viewModal.vehicleType === 'bike' ? '🏍 Bike' : '🚗 Car'} />
          <Row2 label="Vehicle" value={[viewModal.vehicleMake, viewModal.vehicleModel].filter(Boolean).join(' ') || '—'} />
          <Row2 label="Combo"   value={viewModal.comboName || viewModal.comboId || '—'} />
          <Row2 label="Date"    value={viewModal.selectedDate || '—'} />
          <Row2 label="Time"    value={viewModal.selectedTime || '—'} />
          <Row2 label="Mode"    value={
            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${viewModal.serviceMode === 'home' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
              {viewModal.serviceMode === 'home' ? '🏠 Home Service' : '🔧 Garage Drop-in'}
            </span>
          } />
        </Section>

        {/* Location */}
        {viewModal.serviceMode === 'home' ? (
          <Section title="Home Service Address">
            {viewModal.homeAddressLine1 ? (
              <>
                <Row2 label="Address"  value={viewModal.homeAddressLine1} />
                {viewModal.homeLandmark && <Row2 label="Landmark" value={viewModal.homeLandmark} />}
                {viewModal.homeCity    && <Row2 label="City"     value={viewModal.homeCity} />}
                {viewModal.homePincode && <Row2 label="Pincode"  value={viewModal.homePincode} />}
                {viewModal.userLat && viewModal.userLng && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-[#6B6B6B] shrink-0">Coordinates</span>
                    <span className="font-mono text-xs text-[#003A70] font-semibold bg-blue-50 px-2 py-0.5 rounded cursor-pointer select-all"
                      title="Click to copy"
                      onClick={() => navigator.clipboard?.writeText(`${viewModal.userLat},${viewModal.userLng}`)}
                    >
                      📍 {Number(viewModal.userLat).toFixed(5)}, {Number(viewModal.userLng).toFixed(5)}
                    </span>
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs text-amber-600">⚠ Address not captured in this booking.</p>
            )}
            {/* Maps button — prefer lat/lng for precision, fallback to address search */}
            <a
              href={
                viewModal.userLat && viewModal.userLng
                  ? `https://www.google.com/maps?q=${viewModal.userLat},${viewModal.userLng}`
                  : viewModal.googleMapsUrl
                  || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([viewModal.homeAddressLine1, viewModal.homeCity, viewModal.homePincode, 'India'].filter(Boolean).join(', '))}`
              }
              target="_blank"
              rel="noreferrer"
              className="mt-3 flex items-center gap-2 w-full justify-center bg-[#003A70] hover:bg-[#002855] text-white text-sm font-semibold py-2.5 rounded-lg transition-colors"
            >
              <MapPin className="w-4 h-4" />
              {viewModal.userLat && viewModal.userLng ? 'Open Exact Location in Maps' : 'Search Address in Maps'}
            </a>
          </Section>
        ) : (
          <Section title="Garage Details">
            {viewModal.selectedGarageName ? (
              <>
                <Row2 label="Garage"  value={viewModal.selectedGarageName} />
                {viewModal.garageAddress && <Row2 label="Address" value={viewModal.garageAddress} />}
                {viewModal.garageArea   && <Row2 label="Area"    value={viewModal.garageArea} />}
              </>
            ) : (
              <p className="text-xs text-amber-600">⚠ Garage not captured in this booking.</p>
            )}
            {(viewModal.googleMapsUrl || viewModal.garageLat) && (
              <a
                href={viewModal.googleMapsUrl || `https://www.google.com/maps?q=${viewModal.garageLat},${viewModal.garageLng}`}
                target="_blank"
                rel="noreferrer"
                className="mt-3 flex items-center gap-2 w-full justify-center bg-[#003A70] hover:bg-[#002855] text-white text-sm font-semibold py-2.5 rounded-lg transition-colors"
              >
                <MapPin className="w-4 h-4" /> Open Garage in Google Maps
              </a>
            )}
          </Section>
        )}

        {/* Price */}
        <Section title="Pricing">
          <Row2 label="Total" value={viewModal.totalPrice ? `₹${Number(viewModal.totalPrice).toLocaleString('en-IN')}` : 'TBC'} />
        </Section>
      </div>

      <div className="px-6 py-4 border-t bg-[#F4F4F4]">
        <Button onClick={() => setViewModal(null)} className="w-full h-10 bg-[#003A70] hover:bg-[#002855]">Close</Button>
      </div>
    </div>
  </div>,
  document.body
)}

      {/* Edit Modal */}
      {editModal && ReactDOM.createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center p-5 border-b">
              <div>
                <h2 className="font-bold text-[#1A1A1A]">Edit Booking</h2>
                <p className="text-xs text-[#6B6B6B] mt-0.5">{editModal.bookingRef} · {editModal.name}</p>
              </div>
              <button onClick={() => setEditModal(null)} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5 text-[#6B6B6B]" /></button>
            </div>

            {/* Booking details (read-only) */}
            <div className="px-5 pt-4 pb-2 bg-[#F4F4F4] text-xs space-y-1.5 text-[#6B6B6B]">
              <p><span className="font-semibold text-[#1A1A1A]">Vehicle:</span> {editModal.vehicleMake} {editModal.vehicleModel} {editModal.vehicleType === 'bike' ? '(Bike)' : '(Car)'}</p>
              <p><span className="font-semibold text-[#1A1A1A]">Combo:</span> {editModal.comboName || editModal.comboId} · {editModal.serviceMode}</p>
              <p><span className="font-semibold text-[#1A1A1A]">Slot:</span> {editModal.selectedDate} {editModal.selectedTime}</p>
              {editModal.selectedGarageName && <p><span className="font-semibold text-[#1A1A1A]">Garage:</span> {editModal.selectedGarageName}</p>}
            </div>

            <div className="p-5 space-y-4">
              {/* Status */}
              <div>
                <Label className="text-xs text-[#6B6B6B] mb-1 block">Status</Label>
                <select
                  value={editForm.status}
                  onChange={e => setEditForm(f => ({ ...f, status: e.target.value }))}
                  className="h-10 w-full rounded-md border border-input px-3 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-[#003A70]"
                >
                  {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>

              {/* Final Price */}
              <div>
                <Label className="text-xs text-[#6B6B6B] mb-1 block">Final Price (₹)</Label>
                <Input
                  type="number"
                  value={editForm.totalPrice}
                  onChange={e => setEditForm(f => ({ ...f, totalPrice: parseFloat(e.target.value) || '' }))}
                  placeholder="e.g. 2999"
                  className="h-10"
                />
              </div>

              {/* Engine CC */}
              <div>
                <Label className="text-xs text-[#6B6B6B] mb-1 block">Engine CC</Label>
                <Input
                  type="number"
                  value={editForm.engineCC}
                  onChange={e => setEditForm(f => ({ ...f, engineCC: parseInt(e.target.value) || '' }))}
                  placeholder="e.g. 1197"
                  className="h-10"
                />
              </div>

              {/* Internal Notes */}
              <div>
                <Label className="text-xs text-[#6B6B6B] mb-1 block">Internal Notes</Label>
                <textarea
                  value={editForm.internalNotes}
                  onChange={e => setEditForm(f => ({ ...f, internalNotes: e.target.value }))}
                  placeholder="Admin notes (not visible to customer)"
                  rows={3}
                  className="w-full rounded-md border border-input px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-[#003A70] resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <Button variant="outline" onClick={() => setEditModal(null)} className="flex-1 h-10">Cancel</Button>
                <Button
                  onClick={() => updateBooking.mutate({ id: editModal.id, data: editForm })}
                  disabled={updateBooking.isPending}
                  className="flex-1 h-10 bg-[#003A70] hover:bg-[#002855] font-semibold"
                >
                  {updateBooking.isPending ? 'Saving…' : 'Save Changes'}
                </Button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </AdminLayout>
  );
}