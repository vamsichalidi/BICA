import React, { useState, useEffect } from 'react';
import { usePullToRefresh } from '@/components/app/usePullToRefresh';
import PullToRefreshIndicator from '@/components/app/PullToRefreshIndicator';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Car, Bike, Wrench, Clock, MapPin, Plus, CalendarCheck,
  Loader2, ChevronRight, Trash2,
} from 'lucide-react';
import AppHeader from '@/components/app/AppHeader';

const MAX_VEHICLES = 5;

const STATUS_CONFIG = {
  pending:     { label: 'Upcoming',    color: '#D97706', bg: '#FEF3C7' },
  confirmed:   { label: 'Upcoming',    color: '#2563EB', bg: '#DBEAFE' },
  in_progress: { label: 'In Progress', color: '#7C3AED', bg: '#EDE9FE' },
  completed:   { label: 'Completed',   color: '#059669', bg: '#D1FAE5' },
  cancelled:   { label: 'Cancelled',   color: '#DC2626', bg: '#FEE2E2' },
};

const UPCOMING = ['pending', 'confirmed', 'in_progress'];
const PAST     = ['completed', 'cancelled'];

// ── Delete Confirmation Popup ────────────────────────────────
function DeleteConfirmModal({ vehicle, onConfirm, onCancel, deleting }) {
  return (
    <div className="fixed inset-0 bg-black/40 z-40 flex items-end pointer-events-none">
      <div className="w-full bg-white rounded-t-3xl flex flex-col pointer-events-auto" style={{ 
        bottom: 'calc(80px + 15px + env(safe-area-inset-bottom))',
        maxHeight: '75vh',
        overflowY: 'auto',
        marginBottom: '15px',
        paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))'
      }}>
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 pt-6 pb-4">
          <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
          <p className="font-extrabold text-[#1A1A1A] text-base text-center mb-1">Delete Vehicle?</p>
          <p className="text-gray-500 text-sm text-center leading-relaxed">
            Are you sure you want to remove{' '}
            <span className="font-bold text-[#1A1A1A]">{vehicle.make} {vehicle.model}</span>?
          </p>
        </div>

        {/* Footer with Buttons */}
         <div className="border-t border-gray-100 bg-white rounded-b-3xl px-6 py-4 shrink-0 sticky bottom-0" style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={onCancel}
              disabled={deleting}
              className="py-3.5 rounded-2xl bg-[#F4F4F4] text-[#1A1A1A] font-bold text-sm active:scale-95 transition-transform disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={deleting}
              className="py-3.5 rounded-2xl bg-[#E53935] text-white font-extrabold text-sm active:scale-95 transition-transform flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {deleting ? <Loader2 size={16} className="animate-spin" /> : null}
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Vehicle Card ─────────────────────────────────────────────
function VehicleCard({ vehicle, onDeleteTap, deleteTargetId }) {
  const isBike = vehicle.vehicleType === 'bike'
    || (vehicle.engine_cc && vehicle.engine_cc < 500 && !vehicle.fuel);
  const isDeleteTarget = deleteTargetId === vehicle.id;

  return (
    <div className="bg-white rounded-2xl px-4 py-3.5 shadow-sm flex items-center gap-3">
      {/* Icon */}
      <div className="w-10 h-10 rounded-xl bg-[#003A70]/8 flex items-center justify-center shrink-0">
        {isBike
          ? <Bike size={20} color="#003A70" strokeWidth={1.8} />
          : <Car  size={20} color="#003A70" strokeWidth={1.8} />}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="font-extrabold text-[#1A1A1A] text-sm truncate">
          {vehicle.make} {vehicle.model}
        </p>
        <p className="text-[11px] text-gray-400 mt-0.5">
          {isBike ? 'Bike' : 'Car'}
          {vehicle.reg_number ? ` · ${vehicle.reg_number.toUpperCase()}` : ''}
          {vehicle.year ? ` · ${vehicle.year}` : ''}
        </p>
      </div>

      {/* Active badge */}
      {vehicle.is_selected && (
        <span className="text-[10px] font-extrabold bg-[#003A70] text-white px-2 py-0.5 rounded-full shrink-0">
          Active
        </span>
      )}

      {/* Delete button */}
      <button
        onClick={() => onDeleteTap(vehicle)}
        className="shrink-0 w-8 h-8 rounded-[10px] flex items-center justify-center transition-colors"
        style={{
          background: isDeleteTarget ? '#FFEBEE' : '#F4F4F4',
        }}
      >
        <Trash2
          size={15}
          strokeWidth={1.8}
          color={isDeleteTarget ? '#E53935' : '#6B6B6B'}
        />
      </button>
    </div>
  );
}

// ── Booking Card ─────────────────────────────────────────────
function BookingCard({ booking }) {
  const sc = STATUS_CONFIG[booking.status] || STATUS_CONFIG.pending;
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm">
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="font-extrabold text-[#1A1A1A] text-sm">
            {booking.vehicleMake} {booking.vehicleModel}
          </p>
          {booking.bookingRef && (
            <p className="text-[11px] text-gray-400 mt-0.5">#{booking.bookingRef}</p>
          )}
        </div>
        <span
          className="text-[11px] font-extrabold px-3 py-1 rounded-full shrink-0"
          style={{ background: sc.bg, color: sc.color }}
        >
          {sc.label}
        </span>
      </div>
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Wrench size={12} />
          <span>{booking.comboName || 'Service'}</span>
        </div>
        {booking.selectedDate && (
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Clock size={12} />
            <span>{booking.selectedDate}{booking.selectedTime ? ` · ${booking.selectedTime}` : ''}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <MapPin size={12} />
          <span>{booking.serviceMode === 'home' ? 'Home Service' : 'Garage Drop-off'}</span>
        </div>
      </div>
      {booking.totalPrice > 0 && (
        <div className="mt-3 pt-2 border-t border-gray-100 flex justify-between items-center">
          <span className="text-xs text-gray-400">Total</span>
          <span className="font-extrabold text-[#003A70] text-sm">
            ₹{booking.totalPrice.toLocaleString('en-IN')}
          </span>
        </div>
      )}
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────
export default function AppMyGarage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isAuth, setIsAuth] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null); // vehicle to delete
  const [deleting, setDeleting] = useState(false);
  const [highlightId, setHighlightId] = useState(null); // tapped delete icon

  useEffect(() => {
    base44.auth.isAuthenticated().then(auth => {
      setIsAuth(auth);
      setCheckingAuth(false);
    });
  }, []);

  const { data: vehicles = [], isLoading: loadingVehicles } = useQuery({
    queryKey: ['my-garage-vehicles'],
    queryFn: () => base44.entities.SavedVehicle.list('-created_date'),
    enabled: isAuth,
  });

  const { data: bookings = [], isLoading: loadingBookings } = useQuery({
    queryKey: ['my-garage-bookings'],
    queryFn: () => base44.entities.Booking.list('-created_date', 50),
    enabled: isAuth,
  });

  // Real-time subscription — reflect admin status updates instantly
  useEffect(() => {
    if (!isAuth) return;
    const unsub = base44.entities.Booking.subscribe(() => {
      queryClient.invalidateQueries({ queryKey: ['my-garage-bookings'] });
    });
    return unsub;
  }, [isAuth, queryClient]);

  const upcoming = bookings.filter(b => UPCOMING.includes(b.status));
  const history  = bookings.filter(b => PAST.includes(b.status));
  const atLimit  = vehicles.length >= MAX_VEHICLES;

  const handleDeleteTap = (vehicle) => {
    setHighlightId(vehicle.id);
    setDeleteTarget(vehicle);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    await base44.entities.SavedVehicle.delete(deleteTarget.id);
    queryClient.invalidateQueries({ queryKey: ['my-garage-vehicles'] });
    setDeleting(false);
    setDeleteTarget(null);
    setHighlightId(null);
  };

  const handleDeleteCancel = () => {
    setDeleteTarget(null);
    setHighlightId(null);
  };

  const handleRefresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['my-garage-vehicles'] }),
      queryClient.invalidateQueries({ queryKey: ['my-garage-bookings'] }),
    ]);
  };

  const { containerRef, handlers, pullDistance, isRefreshing } = usePullToRefresh(handleRefresh);

  // ── Loading ──────────────────────────────────────────────
  if (checkingAuth || loadingVehicles || loadingBookings) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <AppHeader title="My Garage" />
        <div className="flex items-center justify-center py-24">
          <Loader2 size={30} className="animate-spin text-[#003A70]" />
        </div>
      </div>
    );
  }

  // ── Not signed in ─────────────────────────────────────────
  if (!isAuth) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <AppHeader title="My Garage" />
        <div className="flex flex-col items-center justify-center py-24 px-8 text-center">
          <div className="w-20 h-20 rounded-full bg-[#003A70]/8 flex items-center justify-center mb-5">
            <Car size={36} color="#003A70" />
          </div>
          <h2 className="font-extrabold text-[#1A1A1A] text-xl mb-2">Sign in to view your garage</h2>
          <p className="text-gray-500 text-sm mb-7 leading-relaxed">
            Manage your vehicles and track service history in one place
          </p>
          <button
            onClick={() => base44.auth.redirectToLogin('/app/my-garage')}
            className="w-full bg-[#003A70] text-white font-extrabold py-4 rounded-2xl active:scale-95 transition-transform"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  // ── Main content ──────────────────────────────────────────
  return (
    <div ref={containerRef} {...handlers} className="min-h-screen bg-[#F4F4F4]" style={{ position: 'relative' }}>
      <PullToRefreshIndicator pullDistance={pullDistance} isRefreshing={isRefreshing} />
      <AppHeader title="My Garage" />

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <DeleteConfirmModal
          vehicle={deleteTarget}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
          deleting={deleting}
        />
      )}

      {/* Hero strip */}
      <div className="bg-[#003A70] px-4 pt-4 pb-5">
        <p className="text-white font-extrabold text-lg leading-tight">My Garage</p>
        <p className="text-white/60 text-xs mt-0.5">Manage your vehicles & service history</p>
      </div>

      <div className="px-4 py-5 space-y-6">

        {/* ── Section 1: My Vehicles ── */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-extrabold text-[#1A1A1A] text-sm">
              My Vehicles
              <span className="ml-1.5 text-gray-400 font-normal text-xs">
                ({vehicles.length}/{MAX_VEHICLES})
              </span>
            </h2>
            {!atLimit && (
              <button
                onClick={() => navigate('/app/booking')}
                className="flex items-center gap-1 text-[#003A70] text-xs font-bold"
              >
                <Plus size={13} /> Add Vehicle
              </button>
            )}
          </div>

          {/* Limit warning */}
          {atLimit && (
            <div className="bg-[#FEF3C7] rounded-xl px-4 py-2.5 mb-3">
              <p className="text-[#D97706] text-xs font-semibold">
                Maximum {MAX_VEHICLES} vehicles allowed. Delete one to add a new vehicle.
              </p>
            </div>
          )}

          {vehicles.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 flex flex-col items-center text-center shadow-sm">
              <div className="w-14 h-14 rounded-2xl bg-[#003A70]/8 flex items-center justify-center mb-3">
                <Car size={28} color="#003A70" strokeWidth={1.5} />
              </div>
              <p className="font-extrabold text-[#1A1A1A] text-sm mb-1">No vehicles added yet</p>
              <p className="text-gray-500 text-xs mb-4">Add a vehicle to track your service history</p>
              <button
                onClick={() => navigate('/app/booking')}
                className="bg-[#003A70] text-white text-xs font-extrabold px-5 py-2.5 rounded-xl active:scale-95 transition-transform"
              >
                Add Your First Vehicle
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {vehicles.map(v => (
                <VehicleCard
                  key={v.id}
                  vehicle={v}
                  onDeleteTap={handleDeleteTap}
                  deleteTargetId={highlightId}
                />
              ))}
            </div>
          )}
        </section>

        {/* ── Section 2: Quick Actions ── */}
        <section>
          <h2 className="font-extrabold text-[#1A1A1A] text-sm mb-3">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => navigate('/app/booking')}
              className="bg-[#FFD100] rounded-2xl p-4 flex flex-col items-center gap-2 shadow-sm active:scale-95 transition-transform"
            >
              <div className="w-10 h-10 rounded-xl bg-[#003A70]/20 flex items-center justify-center">
                <Wrench size={20} color="#003A70" strokeWidth={2} />
              </div>
              <span className="text-xs font-extrabold text-[#003A70]">Book Service</span>
            </button>
            <button
              onClick={() => navigate('/app/my-bookings')}
              className="bg-white rounded-2xl p-4 flex flex-col items-center gap-2 shadow-sm active:scale-95 transition-transform"
            >
              <div className="w-10 h-10 rounded-xl bg-[#003A70]/8 flex items-center justify-center">
                <CalendarCheck size={20} color="#003A70" strokeWidth={2} />
              </div>
              <span className="text-xs font-extrabold text-[#1A1A1A]">My Bookings</span>
            </button>
          </div>
        </section>

        {/* ── Section 3: Upcoming Services ── */}
        {upcoming.length > 0 && (
          <section>
            <h2 className="font-extrabold text-[#1A1A1A] text-sm mb-3">Upcoming Services</h2>
            <div className="space-y-2">
              {upcoming.map(b => <BookingCard key={b.id} booking={b} />)}
            </div>
          </section>
        )}

        {/* ── Section 4: Service History ── */}
        <section>
          <h2 className="font-extrabold text-[#1A1A1A] text-sm mb-3">Service History</h2>
          {history.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 flex flex-col items-center text-center shadow-sm">
              <CalendarCheck size={28} color="#9CA3AF" strokeWidth={1.5} className="mb-2" />
              <p className="text-sm text-gray-400">No service history yet</p>
              <button
                onClick={() => navigate('/app/services')}
                className="mt-3 text-[#003A70] text-xs font-bold underline flex items-center gap-1"
              >
                Book a Service <ChevronRight size={12} />
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {history.map(b => <BookingCard key={b.id} booking={b} />)}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}