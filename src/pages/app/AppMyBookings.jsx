import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarCheck, Clock, MapPin, Car, Loader2, Wrench, Phone } from 'lucide-react';
import AppHeader from '@/components/app/AppHeader';

const STATUS_CONFIG = {
  pending:     { label: 'Pending',     color: '#D97706', bg: '#FEF3C7' },
  confirmed:   { label: 'Confirmed',   color: '#2563EB', bg: '#DBEAFE' },
  in_progress: { label: 'In Progress', color: '#7C3AED', bg: '#EDE9FE' },
  completed:   { label: 'Completed',   color: '#059669', bg: '#D1FAE5' },
  cancelled:   { label: 'Cancelled',   color: '#DC2626', bg: '#FEE2E2' },
};

export default function AppMyBookings() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isAuth, setIsAuth] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    base44.auth.isAuthenticated().then(auth => {
      setIsAuth(auth);
      setCheckingAuth(false);
    });
  }, []);

  // Real-time subscription — reflect admin status updates instantly
  useEffect(() => {
    if (!isAuth) return;
    const unsub = base44.entities.Booking.subscribe(() => {
      queryClient.invalidateQueries({ queryKey: ['app-all-bookings'] });
    });
    return unsub;
  }, [isAuth, queryClient]);

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['app-all-bookings'],
    queryFn: () => base44.entities.Booking.list('-created_date'),
    enabled: isAuth,
  });

  if (checkingAuth || isLoading) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <AppHeader title="My Bookings" showSearch />
        <div className="flex items-center justify-center py-24">
          <Loader2 size={30} className="animate-spin text-[#003A70]" />
        </div>
      </div>
    );
  }

  if (!isAuth) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <AppHeader title="My Bookings" showSearch />
        <div className="flex flex-col items-center justify-center py-24 px-8 text-center">
          <div className="w-20 h-20 rounded-full bg-[#003A70]/8 flex items-center justify-center mb-5">
            <CalendarCheck size={36} color="#003A70" />
          </div>
          <h2 className="font-extrabold text-[#1A1A1A] text-xl mb-2">Sign in to view bookings</h2>
          <p className="text-gray-500 text-sm mb-7 leading-relaxed">Track all your service appointments in one place</p>
          <button
            onClick={() => base44.auth.redirectToLogin('/app/my-bookings')}
            className="w-full bg-[#003A70] text-white font-extrabold py-4 rounded-2xl active:scale-95 transition-transform"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <AppHeader title="My Bookings" showSearch />

      <div className="px-4 py-5">
        {bookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 rounded-full bg-[#003A70]/8 flex items-center justify-center mb-5">
              <Wrench size={34} color="#003A70" />
            </div>
            <h2 className="font-extrabold text-[#1A1A1A] text-xl mb-2">No bookings yet</h2>
            <p className="text-gray-500 text-sm mb-7">Book your first service and it will appear here</p>
            <button
              onClick={() => navigate('/app/booking')}
              className="w-full bg-[#003A70] text-white font-extrabold py-4 rounded-2xl active:scale-95 transition-transform"
            >
              Book a Service
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map(b => {
              const sc = STATUS_CONFIG[b.status] || STATUS_CONFIG.pending;
              return (
                <div key={b.id} className="bg-white rounded-2xl p-4 shadow-sm">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-extrabold text-[#1A1A1A] text-sm">{b.vehicleMake} {b.vehicleModel}</p>
                      {b.bookingRef && (
                        <p className="text-[11px] text-gray-400 mt-0.5 font-medium">#{b.bookingRef}</p>
                      )}
                    </div>
                    <span
                      className="text-[11px] font-extrabold px-3 py-1 rounded-full"
                      style={{ background: sc.bg, color: sc.color }}
                    >
                      {sc.label}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Car size={13} color="#6B7280" />
                      <span className="font-medium">{b.comboName}</span>
                    </div>
                    {b.selectedDate && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock size={13} color="#6B7280" />
                        <span>{b.selectedDate}{b.selectedTime ? ` · ${b.selectedTime}` : ''}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin size={13} color="#6B7280" />
                      <span>{b.serviceMode === 'home' ? 'Home Service' : 'Garage Drop-off'}</span>
                    </div>
                  </div>

                  {b.totalPrice > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-sm text-gray-500">Total</span>
                      <span className="font-extrabold text-[#003A70] text-base">
                        ₹{b.totalPrice.toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                  {(b.status === 'pending' || b.status === 'confirmed') && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <a
                        href="tel:+918008008008"
                        className="w-full flex items-center justify-center gap-1.5 text-[#003A70] text-xs font-semibold py-2.5 bg-[#003A70]/6 rounded-xl active:scale-95 transition-transform"
                      >
                        <Phone size={12} /> Call for updates
                      </a>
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