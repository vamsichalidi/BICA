import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Wrench, Package, MapPin, Phone, ChevronRight, Car, Bike } from 'lucide-react';
import AppHeader from '@/components/app/AppHeader';

export default function AppHome() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.isAuthenticated().then(auth => {
      if (auth) base44.auth.me().then(setUser);
    });
  }, []);

  const { data: bookings = [] } = useQuery({
    queryKey: ['app-recent-bookings'],
    queryFn: () => base44.entities.Booking.list('-created_date', 3),
  });

  const quickActions = [
    { label: 'Car Service',  icon: Car,     color: '#0B3D91', bg: '#EEF2FF', path: '/CarServiceCombos' },
    { label: 'Bike Service', icon: Bike,    color: '#0B3D91', bg: '#EEF2FF', path: '/BikeServiceCombos' },
    { label: 'My Bookings',  icon: Wrench,  color: '#059669', bg: '#ECFDF5', path: '/app/my-bookings' },
    { label: 'Find Us',      icon: MapPin,  color: '#DC2626', bg: '#FEF2F2', path: '/app/location' },
  ];

  const statusColor = { pending: '#F59E0B', confirmed: '#3B82F6', in_progress: '#8B5CF6', completed: '#10B981', cancelled: '#EF4444' };
  const statusLabel = { pending: 'Pending', confirmed: 'Confirmed', in_progress: 'In Progress', completed: 'Completed', cancelled: 'Cancelled' };

  return (
    <div className="min-h-screen bg-[#F5F6FA]">
      <AppHeader />

      {/* Hero */}
      <div className="bg-[#0B3D91] px-5 pt-5 pb-8">
        <p className="text-white/70 text-sm mb-1">
          {user ? `Hello, ${user.full_name?.split(' ')[0]} 👋` : 'Welcome 👋'}
        </p>
        <h1 className="text-white text-2xl font-extrabold leading-tight">
          Your car deserves<br />the best care.
        </h1>
        <button
          onClick={() => navigate('/app/booking')}
          className="mt-5 w-full bg-[#FFD100] text-[#0B3D91] font-extrabold text-base rounded-2xl h-13 py-3.5 active:scale-95 transition-transform shadow-lg"
        >
          Book a Service
        </button>
      </div>

      <div className="px-4 -mt-3 space-y-5 pb-6">
        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          {quickActions.map(({ label, icon: Icon, color, bg, path }) => (
            <button
              key={label}
              onClick={() => navigate(path)}
              className="bg-white rounded-2xl p-4 flex items-center gap-3 shadow-sm active:scale-95 transition-transform"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: bg }}>
                <Icon size={20} color={color} />
              </div>
              <span className="font-semibold text-[#1A1A1A] text-sm">{label}</span>
            </button>
          ))}
        </div>

        {/* Recent Bookings */}
        {bookings.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-[#1A1A1A] text-base">Recent Bookings</h2>
              <button onClick={() => navigate('/app/my-bookings')} className="text-[#0B3D91] text-sm font-medium flex items-center gap-1">
                View all <ChevronRight size={14} />
              </button>
            </div>
            <div className="space-y-2">
              {bookings.map(b => (
                <div key={b.id} className="bg-white rounded-2xl p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-[#1A1A1A] text-sm">{b.vehicleMake} {b.vehicleModel}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{b.comboName} · {b.selectedDate}</p>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: statusColor[b.status] + '20', color: statusColor[b.status] }}>
                      {statusLabel[b.status] || b.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Contact strip */}
        <div className="bg-white rounded-2xl p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="font-semibold text-[#1A1A1A] text-sm">Need help?</p>
            <p className="text-xs text-gray-500">We're here Mon–Sat 9am–8pm</p>
          </div>
          <a
            href="tel:+919999999999"
            className="flex items-center gap-2 bg-[#0B3D91] text-white text-sm font-semibold px-4 py-2 rounded-xl active:scale-95 transition-transform"
          >
            <Phone size={14} /> Call Us
          </a>
        </div>
      </div>
    </div>
  );
}