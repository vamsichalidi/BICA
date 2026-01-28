import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { MapPin, Clock, Navigation, Loader2, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

export default function PickupLocationSelector({ selectedLocationId, onSelectLocation }) {
  const [userLocation, setUserLocation] = useState(null);
  const [pincode, setPincode] = useState('');
  const [locatingUser, setLocatingUser] = useState(false);

  const { data: allLocations = [], isLoading } = useQuery({
    queryKey: ['pickupLocations'],
    queryFn: async () => {
      const locations = await base44.entities.PickupLocation.filter({ is_active: true });
      return locations;
    }
  });

  const sortedLocations = React.useMemo(() => {
    if (!userLocation || !allLocations.length) return allLocations;
    
    return allLocations
      .map(location => ({
        ...location,
        distance: location.latitude && location.longitude 
          ? calculateDistance(
              userLocation.latitude,
              userLocation.longitude,
              location.latitude,
              location.longitude
            )
          : null
      }))
      .sort((a, b) => {
        if (a.distance === null) return 1;
        if (b.distance === null) return -1;
        return a.distance - b.distance;
      });
  }, [allLocations, userLocation]);

  const filteredLocations = React.useMemo(() => {
    if (!pincode.trim()) return sortedLocations;
    return sortedLocations.filter(loc => 
      loc.pincode?.includes(pincode) || 
      loc.city?.toLowerCase().includes(pincode.toLowerCase())
    );
  }, [sortedLocations, pincode]);

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setLocatingUser(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
        setLocatingUser(false);
      },
      () => {
        alert('Unable to retrieve your location');
        setLocatingUser(false);
      }
    );
  };

  return (
    <div className="space-y-4">
      <div className="bg-[#F4F4F4] rounded-lg p-3">
        <p className="text-sm text-[#6B6B6B] mb-3">
          Find your nearest pickup location to collect your order
        </p>
        
        <div className="space-y-2">
          <Label>Search by PIN Code or City</Label>
          <Input
            placeholder="Enter PIN code or city name"
            value={pincode}
            onChange={(e) => setPincode(e.target.value)}
            className="h-11"
          />
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={handleGetLocation}
          disabled={locatingUser}
          className="w-full h-11 mt-3 border-[#003A70] text-[#003A70] hover:bg-[#003A70] hover:text-white"
        >
          {locatingUser ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Navigation className="w-4 h-4 mr-2" />
          )}
          Use My Location
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-[#003A70]" />
        </div>
      ) : filteredLocations.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-[#6B6B6B]">No pickup locations found</p>
        </div>
      ) : (
        <RadioGroup value={selectedLocationId} onValueChange={onSelectLocation}>
          <div className="space-y-3">
            {filteredLocations.map((location) => (
              <label
                key={location.id}
                className={`block p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  selectedLocationId === location.id
                    ? 'border-[#003A70] bg-[#003A70]/5'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <RadioGroupItem value={location.id} className="mt-1" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="font-semibold text-[#1A1A1A]">{location.name}</h3>
                      {location.distance !== null && (
                        <span className="text-xs font-medium text-[#003A70] bg-[#003A70]/10 px-2 py-0.5 rounded-full whitespace-nowrap">
                          {location.distance.toFixed(1)} km
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-start gap-1.5 text-sm text-[#6B6B6B] mb-2">
                      <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        {location.address}, {location.city} - {location.pincode}
                      </span>
                    </div>

                    {location.opening_hours && (
                      <div className="flex items-center gap-1.5 text-sm text-[#6B6B6B] mb-2">
                        <Clock className="w-4 h-4 shrink-0" />
                        <span>{location.opening_hours}</span>
                      </div>
                    )}

                    {location.phone && (
                      <p className="text-sm text-[#6B6B6B]">
                        Phone: {location.phone}
                      </p>
                    )}

                    <div className="mt-2 pt-2 border-t border-gray-200">
                      <p className="text-sm font-medium text-green-600">
                        Ready in 2 hours
                      </p>
                    </div>
                  </div>
                </div>
              </label>
            ))}
          </div>
        </RadioGroup>
      )}
    </div>
  );
}