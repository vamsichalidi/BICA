import React, { useState } from 'react';
import { Wrench, Clock, Phone, Navigation, Check, Calendar, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const GARAGE_LOCATIONS = [
  {
    id: 'g1',
    name: 'BICA Service Center - Andheri',
    address: '23, MIDC Industrial Area, Andheri East',
    city: 'Mumbai',
    postcode: '400093',
    phone: '+91 22 2836 7890',
    hours: 'Mon-Sat: 8AM-7PM, Sun: 9AM-2PM',
    distance: '3.1 km',
    rating: 4.8,
    reviews: 256,
    lat: 19.1136,
    lng: 72.8697,
    availableSlots: ['09:00 AM', '11:00 AM', '02:00 PM', '04:00 PM'],
  },
  {
    id: 'g2',
    name: 'BICA Service Center - Thane',
    address: 'Wagle Estate, Thane West',
    city: 'Thane',
    postcode: '400604',
    phone: '+91 22 2582 3456',
    hours: 'Mon-Sat: 8AM-8PM, Sun: 9AM-4PM',
    distance: '8.5 km',
    rating: 4.6,
    reviews: 189,
    lat: 19.1943,
    lng: 72.9701,
    availableSlots: ['10:00 AM', '12:00 PM', '03:00 PM', '05:00 PM'],
  },
  {
    id: 'g3',
    name: 'BICA Service Center - Navi Mumbai',
    address: 'Sector 17, Vashi',
    city: 'Navi Mumbai',
    postcode: '400703',
    phone: '+91 22 2789 4567',
    hours: 'Mon-Sat: 9AM-7PM, Sun: Closed',
    distance: '12.2 km',
    rating: 4.9,
    reviews: 312,
    lat: 19.0771,
    lng: 72.9986,
    availableSlots: ['09:30 AM', '11:30 AM', '02:30 PM', '04:30 PM'],
  },
];

export default function GarageLocationsPicker({ selectedGarage, selectedSlot, onSelectGarage, onSelectSlot }) {
  const openInMaps = (garage) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${garage.lat},${garage.lng}`;
    window.open(url, '_blank');
  };

  // Generate dates for next 7 days
  const getAvailableDates = () => {
    const dates = [];
    for (let i = 1; i <= 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      dates.push({
        value: date.toISOString().split('T')[0],
        label: date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }),
      });
    }
    return dates;
  };

  const availableDates = getAvailableDates();

  return (
    <div className="space-y-3">
      <p className="text-sm text-[#6B6B6B] mb-4">
        Select a BICA service center for your Service Combo installation. Our certified technicians will handle everything.
      </p>
      
      {GARAGE_LOCATIONS.map((garage) => (
        <div
          key={garage.id}
          className={`rounded-xl border-2 overflow-hidden transition-all ${
            selectedGarage?.id === garage.id 
              ? 'border-[#003A70] bg-[#003A70]/5' 
              : 'border-gray-200 bg-white'
          }`}
        >
          <button
            onClick={() => onSelectGarage(garage)}
            className="w-full p-4 text-left"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-[#003A70]" />
                  <h3 className="font-semibold text-[#1A1A1A]">{garage.name}</h3>
                  {selectedGarage?.id === garage.id && (
                    <div className="w-5 h-5 rounded-full bg-[#003A70] flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
                <p className="text-sm text-[#6B6B6B] mt-1">{garage.address}</p>
                <p className="text-sm text-[#6B6B6B]">{garage.city} - {garage.postcode}</p>
                <div className="flex items-center gap-3 mt-2">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-[#FFD100] fill-[#FFD100]" />
                    <span className="text-sm font-medium">{garage.rating}</span>
                    <span className="text-xs text-[#6B6B6B]">({garage.reviews})</span>
                  </div>
                </div>
              </div>
              <span className="text-sm font-medium text-[#003A70] bg-[#003A70]/10 px-2 py-1 rounded">
                {garage.distance}
              </span>
            </div>
          </button>
          
          {selectedGarage?.id === garage.id && (
            <div className="px-4 pb-4 space-y-4 border-t border-gray-100 pt-3">
              <div className="flex items-center gap-2 text-sm text-[#6B6B6B]">
                <Clock className="w-4 h-4" />
                <span>{garage.hours}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-[#6B6B6B]">
                <Phone className="w-4 h-4" />
                <a href={`tel:${garage.phone}`} className="text-[#003A70]">{garage.phone}</a>
              </div>
              
              {/* Booking Section */}
              <div className="bg-[#F4F4F4] rounded-lg p-3 space-y-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#003A70]" />
                  <span className="text-sm font-medium text-[#1A1A1A]">Book Your Slot</span>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <Select 
                    value={selectedSlot?.date || ''} 
                    onValueChange={(date) => onSelectSlot({ ...selectedSlot, date })}
                  >
                    <SelectTrigger className="bg-white">
                      <SelectValue placeholder="Select Date" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableDates.map((date) => (
                        <SelectItem key={date.value} value={date.value}>
                          {date.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  <Select 
                    value={selectedSlot?.time || ''} 
                    onValueChange={(time) => onSelectSlot({ ...selectedSlot, time })}
                  >
                    <SelectTrigger className="bg-white">
                      <SelectValue placeholder="Select Time" />
                    </SelectTrigger>
                    <SelectContent>
                      {garage.availableSlots.map((slot) => (
                        <SelectItem key={slot} value={slot}>
                          {slot}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => openInMaps(garage)}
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