import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { CalendarCheck, Clock, MapPin, Car, Loader2 } from 'lucide-react';
import AppHeader from '@/components/app/AppHeader';

const STATUS_CONFIG = {
  pending:     { label: 'Pending',     color: '#F59E0B', bg: '#FEF3C7' },
  confirmed:   { label: 'Confirmed',   color: '#3B82F6', bg: '#DBEAFE' },
  in_progress: { label: 'In Progress', color: '#8B5CF6', bg: '#EDE9FE' },
  completed:   { label: 'Completed',   color: '#10B981', bg: '#D1FAE5' },
  cancelled:   { label: 'Cancelled',   color: '#EF4444', bg: '#FEE2E2' },
};

export default function AppMyBookings() {
  const navigate = useNavigate();
  const [isAuth, setIsAuth] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    base44.auth.isAuthenticated().then(auth => {
      setIsAuth(auth);
      setCheckingAuth(false);
    });
  }, []);

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['app-all-bookings'],
    queryFn: () => base44.entities.Booking.list('-created_date'),
    enabled: isAuth,
  });

  if (checkingAuth || isLoading) {
    return (
      <div className="min-h-screen bg-[#F5F6FA]">
        <AppHeader title="My Bookings" />
        <div className="flex items-center justify-center py-20">
          <Loader2 size={32} className="animate-spin text-[#0B3D91]" />
        </div>
      </div>
    );
  }

  if (!isAuth) {
    return (
      <div className="min-h-screen bg-[#F5F6FA]">
        <AppHeader title="My Bookings" />
        <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
          <CalendarCheck size={48} color="#CBD5E1" className="mb-4" />
          <h2 className="font-bold text-[#1A1A1A] text-lg mb-2">Sign in to view bookings</h2>
          <p className="text-gray-500 text-sm mb-6">Track your service appointments here</p>
          <button
            onClick={() => base44.auth.redirectToLogin('/app/my-bookings')}
            className="bg-[#0B3D91] text-white font-bold px-8 py-3 rounded-2xl active:scale-95 transition-transform"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F6FA]">
      <AppHeader title="My Bookings" />

      <div className="px-4 py-5">
        {bookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <CalendarCheck size={48} color="#CBD5E1" className="mb-4" />
            <h2 className="font-bold text-[#1A1A1A] text-lg mb-2">No bookings yet</h2>
            <p className="text-gray-500 text-sm mb-6">Book your first service now</p>
            <button
              onClick={() => navigate('/app/booking')}
              className="bg-[#0B3D91] text-white font-bold px-8 py-3 rounded-2xl active:scale-95 transition-transform"
            >
              Book Now
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map(b => {
              const sc = STATUS_CONFIG[b.status] || STATUS_CONFIG.pending;
              return (
                <div key={b.id} className="bg-white rounded-2xl p-4 shadow-sm">
                  {/* Header row */}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-bold text-[#1A1A1A]">{b.vehicleMake} {b.vehicleModel}</p>
                      {b.bookingRef && <p className="text-xs text-gray-400 mt-0.5">Ref: {b.bookingRef}</p>}
                    </div>
                    <span
                      className="text-xs font-bold px-3 py-1 rounded-full"
                      style={{ background: sc.bg, color: sc.color }}
                    >
                      {sc.label}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Car size={14} color="#6B7280" />
                      <span>{b.comboName}</span>
                    </div>
                    {b.selectedDate && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock size={14} color="#6B7280" />
                        <span>{b.selectedDate}{b.selectedTime ? ` · ${b.selectedTime}` : ''}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin size={14} color="#6B7280" />
                      <span className="capitalize">{b.serviceMode === 'home' ? 'Home Service' : 'Garage Drop-off'}</span>
                    </div>
                  </div>

                  {/* Price */}
                  {b.totalPrice && (
                    <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-sm text-gray-500">Total</span>
                      <span className="font-extrabold text-[#0B3D91]">₹{b.totalPrice.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}