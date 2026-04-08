import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { MapPin, Phone, Clock, Navigation, CheckCircle2 } from 'lucide-react';
import AppHeader from '@/components/app/AppHeader';

export default function AppLocation() {
  const { data: garages = [] } = useQuery({
    queryKey: ['app-garages'],
    queryFn: () => base44.entities.Garage.filter({ status: 'active' }),
  });

  return (
    <div className="min-h-screen bg-[#F5F6FA]">
      <AppHeader title="Find Us" />

      <div className="px-4 py-5 space-y-5">
        {/* Home service banner */}
        <div className="bg-[#0B3D91] rounded-2xl p-5 text-white">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
              <Navigation size={20} color="white" />
            </div>
            <div>
              <h2 className="font-extrabold text-base mb-1">We come to you!</h2>
              <p className="text-white/80 text-sm">Book home service and our certified technician visits your doorstep.</p>
            </div>
          </div>
          <a
            href="tel:+919999999999"
            className="mt-4 flex items-center justify-center gap-2 bg-[#FFD100] text-[#0B3D91] font-extrabold py-3 rounded-xl active:scale-95 transition-transform"
          >
            <Phone size={16} /> Call to Book Home Service
          </a>
        </div>

        {/* Garage locations */}
        <div>
          <h2 className="font-bold text-[#1A1A1A] text-base mb-3">Our Garage Locations</h2>

          {garages.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-center">
              <MapPin size={32} color="#CBD5E1" className="mx-auto mb-2" />
              <p className="text-gray-500 text-sm">Loading locations...</p>
            </div>
          ) : (
            <div className="space-y-3">
              {garages.map(garage => (
                <div key={garage.id} className="bg-white rounded-2xl p-4 shadow-sm">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-bold text-[#1A1A1A]">{garage.name}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">{garage.area}, {garage.city}</p>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-green-600 font-semibold bg-green-50 px-2 py-1 rounded-full">
                      <CheckCircle2 size={11} />
                      Open
                    </div>
                  </div>

                  {garage.address && (
                    <p className="text-xs text-gray-600 mb-3">{garage.address}</p>
                  )}

                  <div className="flex gap-2">
                    {garage.phone && (
                      <a
                        href={`tel:${garage.phone}`}
                        className="flex-1 flex items-center justify-center gap-2 bg-[#EEF2FF] text-[#0B3D91] text-sm font-bold py-2.5 rounded-xl active:scale-95 transition-transform"
                      >
                        <Phone size={14} /> Call
                      </a>
                    )}
                    {garage.googleMapsUrl && (
                      <a
                        href={garage.googleMapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 flex items-center justify-center gap-2 bg-[#0B3D91] text-white text-sm font-bold py-2.5 rounded-xl active:scale-95 transition-transform"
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

        {/* Hours */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Clock size={16} color="#0B3D91" />
            <h3 className="font-bold text-[#1A1A1A] text-sm">Working Hours</h3>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Mon – Fri</span>
              <span className="font-semibold text-[#1A1A1A]">9:00 AM – 8:00 PM</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Saturday</span>
              <span className="font-semibold text-[#1A1A1A]">9:00 AM – 6:00 PM</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Sunday</span>
              <span className="font-semibold text-red-500">Closed</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}