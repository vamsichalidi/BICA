import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { MapPin, Phone, Clock, Navigation, Home, CheckCircle2, Wrench } from 'lucide-react';
import AppHeader from '@/components/app/AppHeader';
import { useNavigate } from 'react-router-dom';

export default function AppLocation() {
  const navigate = useNavigate();
  const { data: garages = [], isLoading: loadingGarages } = useQuery({
    queryKey: ['app-garages'],
    queryFn: () => base44.entities.Garage.filter({ status: 'active' }),
  });

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <AppHeader title="Find Us" showSearch />

      <div className="px-4 py-5 space-y-5">

        {/* Home service hero */}
        <div className="bg-[#003A70] rounded-2xl overflow-hidden">
          <div className="px-5 py-5">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-11 h-11 bg-[#FFD100] rounded-xl flex items-center justify-center shrink-0">
                <Home size={20} color="#003A70" />
              </div>
              <div>
                <h2 className="font-extrabold text-white text-base">We come to you!</h2>
                <p className="text-white/70 text-sm mt-0.5 leading-relaxed">
                  Book home service and our certified technician visits your doorstep.
                </p>
              </div>
            </div>
            <a
              href="tel:+919999999999"
              className="flex items-center justify-center gap-2 bg-[#FFD100] text-[#003A70] font-extrabold py-3.5 rounded-xl active:scale-95 transition-transform text-sm"
            >
              <Phone size={16} /> Call to Book Home Service
            </a>
          </div>
        </div>

        {/* Quick book CTA */}
        <button
          onClick={() => navigate('/app/booking')}
          className="w-full bg-[#FFD100] text-[#003A70] font-extrabold py-4 rounded-2xl active:scale-[0.97] transition-transform flex items-center justify-center gap-2 text-sm"
        >
          <Wrench size={16} /> Book a Service Now →
        </button>

        {/* Garage locations */}
        <div>
          <h2 className="font-extrabold text-[#1A1A1A] text-base mb-3">Our Garage Locations</h2>

          {loadingGarages ? (
            <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
              <MapPin size={36} color="#CBD5E1" className="mx-auto mb-3" />
              <p className="text-gray-400 text-sm">Loading locations…</p>
            </div>
          ) : garages.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
              <MapPin size={36} color="#CBD5E1" className="mx-auto mb-3" />
              <p className="text-[#1A1A1A] font-semibold text-sm mb-1">Vijayawada, Andhra Pradesh</p>
              <p className="text-gray-500 text-xs">Contact us for exact directions</p>
              <a href="tel:+919999999999" className="mt-3 inline-flex items-center gap-1.5 text-[#003A70] font-semibold text-sm underline">
                <Phone size={13} /> Call for directions
              </a>
            </div>
          ) : (
            <div className="space-y-3">

              {garages.map(garage => (
                <div key={garage.id} className="bg-white rounded-2xl p-4 shadow-sm">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1 pr-2">
                      <h3 className="font-extrabold text-[#1A1A1A] text-sm">{garage.name}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">{garage.area}, {garage.city}</p>
                    </div>
                    <span className="flex items-center gap-1 text-[11px] text-green-700 font-bold bg-green-50 px-2.5 py-1 rounded-full shrink-0">
                      <CheckCircle2 size={10} />Open
                    </span>
                  </div>

                  {garage.address && (
                    <p className="text-xs text-gray-500 mb-3 leading-relaxed">{garage.address}</p>
                  )}

                  <div className="flex gap-2">
                    {garage.phone && (
                      <a
                        href={`tel:${garage.phone}`}
                        className="flex-1 flex items-center justify-center gap-1.5 bg-[#003A70]/8 text-[#003A70] text-sm font-extrabold py-2.5 rounded-xl active:scale-95 transition-transform"
                      >
                        <Phone size={14} /> Call
                      </a>
                    )}
                    {garage.googleMapsUrl && (
                      <a
                        href={garage.googleMapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 flex items-center justify-center gap-1.5 bg-[#003A70] text-white text-sm font-extrabold py-2.5 rounded-xl active:scale-95 transition-transform"
                      >
                        <Navigation size={14} /> Directions
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Working hours */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-[#003A70]/8 flex items-center justify-center">
              <Clock size={15} color="#003A70" />
            </div>
            <h3 className="font-extrabold text-[#1A1A1A] text-sm">Working Hours</h3>
          </div>
          <div className="space-y-2.5 text-sm">
            {[
              { day: 'Mon – Fri', hours: '9:00 AM – 8:00 PM', open: true },
              { day: 'Saturday',  hours: '9:00 AM – 6:00 PM', open: true },
              { day: 'Sunday',    hours: 'Closed',            open: false },
            ].map(({ day, hours, open }) => (
              <div key={day} className="flex justify-between items-center">
                <span className="text-gray-500">{day}</span>
                <span className={`font-semibold ${open ? 'text-[#1A1A1A]' : 'text-red-500'}`}>{hours}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}