import React, { useState } from 'react';
import { MapPin, Clock, Phone, Navigation, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

const COLLECTION_POINTS = [
  {
    id: 'cp1',
    name: 'BICA Store - Andheri',
    address: 'Shop 12, Link Road, Andheri West',
    city: 'Mumbai',
    postcode: '400053',
    phone: '+91 22 2634 5678',
    hours: 'Mon-Sat: 9AM-8PM, Sun: 10AM-6PM',
    distance: '2.3 km',
    lat: 19.1197,
    lng: 72.8464,
  },
  {
    id: 'cp2',
    name: 'BICA Store - Bandra',
    address: '45, Hill Road, Bandra West',
    city: 'Mumbai',
    postcode: '400050',
    phone: '+91 22 2640 1234',
    hours: 'Mon-Sat: 9AM-9PM, Sun: 10AM-7PM',
    distance: '4.1 km',
    lat: 19.0596,
    lng: 72.8295,
  },
  {
    id: 'cp3',
    name: 'BICA Store - Powai',
    address: 'Hiranandani Gardens, Powai',
    city: 'Mumbai',
    postcode: '400076',
    phone: '+91 22 2570 9876',
    hours: 'Mon-Sat: 10AM-8PM, Sun: Closed',
    distance: '6.8 km',
    lat: 19.1176,
    lng: 72.9060,
  },
];

export default function CollectionPointsPicker({ selectedPoint, onSelect }) {
  const [expandedId, setExpandedId] = useState(null);

  const openInMaps = (point) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${point.lat},${point.lng}`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-[#6B6B6B] mb-4">
        Select a collection point nearest to you. Your order will be ready for pickup within 2 hours.
      </p>
      
      {COLLECTION_POINTS.map((point) => (
        <div
          key={point.id}
          className={`rounded-xl border-2 overflow-hidden transition-all ${
            selectedPoint?.id === point.id 
              ? 'border-[#003A70] bg-[#003A70]/5' 
              : 'border-gray-200 bg-white'
          }`}
        >
          <button
            onClick={() => onSelect(point)}
            className="w-full p-4 text-left"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-[#1A1A1A]">{point.name}</h3>
                  {selectedPoint?.id === point.id && (
                    <div className="w-5 h-5 rounded-full bg-[#003A70] flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
                <p className="text-sm text-[#6B6B6B] mt-1">{point.address}</p>
                <p className="text-sm text-[#6B6B6B]">{point.city} - {point.postcode}</p>
              </div>
              <span className="text-sm font-medium text-[#003A70] bg-[#003A70]/10 px-2 py-1 rounded">
                {point.distance}
              </span>
            </div>
          </button>
          
          {selectedPoint?.id === point.id && (
            <div className="px-4 pb-4 space-y-3 border-t border-gray-100 pt-3">
              <div className="flex items-center gap-2 text-sm text-[#6B6B6B]">
                <Clock className="w-4 h-4" />
                <span>{point.hours}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-[#6B6B6B]">
                <Phone className="w-4 h-4" />
                <a href={`tel:${point.phone}`} className="text-[#003A70]">{point.phone}</a>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => openInMaps(point)}
                className="w-full border-[#003A70] text-[#003A70]"
              >
                <Navigation className="w-4 h-4 mr-2" />
                Get Directions
              </Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}