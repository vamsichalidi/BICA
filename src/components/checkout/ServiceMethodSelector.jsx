import React from 'react';
import { Wrench, Home, MapPin, Loader2 } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import VehiclePartsDisplay from './VehiclePartsDisplay';
import DateTimeSlotPicker from './DateTimeSlotPicker';

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

export default function ServiceMethodSelector({ 
  vehicleType, 
  serviceMethod, 
  onServiceMethodChange,
  selectedGarageId,
  onGarageSelect,
  formData,
  onInputChange,
  vehicle,
  serviceComboName,
  bookingDate,
  bookingTime,
  onBookingDateChange,
  onBookingTimeChange
}) {
  const [userLocation, setUserLocation] = React.useState(null);
  const [locationLoading, setLocationLoading] = React.useState(false);
  const [searchPincode, setSearchPincode] = React.useState('');

  const serviceFee = vehicleType === 'bike' ? 199 : 299;

  const { data: garages = [], isLoading: garagesLoading } = useQuery({
    queryKey: ['garages'],
    queryFn: async () => {
      const locations = await base44.entities.PickupLocation.filter({ is_active: true });
      return locations;
    }
  });

  React.useEffect(() => {
    if (navigator.geolocation && serviceMethod === 'garage') {
      setLocationLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setLocationLoading(false);
        },
        () => {
          setLocationLoading(false);
        }
      );
    }
  }, [serviceMethod]);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await response.json();
          
          if (data.address) {
            onInputChange('addressLine1', data.address.road || data.address.suburb || '');
            onInputChange('city', data.address.city || data.address.town || data.address.state_district || '');
            onInputChange('postcode', data.address.postcode || '');
            onInputChange('addressLine2', data.address.neighbourhood || '');
          }
          setLocationLoading(false);
        } catch (error) {
          alert('Unable to retrieve address from location');
          setLocationLoading(false);
        }
      },
      () => {
        alert('Unable to retrieve your location');
        setLocationLoading(false);
      }
    );
  };

  // Filter garages by search pincode
  const filteredGarages = garages.filter(garage => 
    !searchPincode || garage.pincode?.includes(searchPincode)
  );

  // Sort by distance if user location available
  const sortedGarages = userLocation 
    ? [...filteredGarages].sort((a, b) => {
        if (!a.latitude || !a.longitude) return 1;
        if (!b.latitude || !b.longitude) return -1;
        const distA = calculateDistance(userLocation.lat, userLocation.lng, a.latitude, a.longitude);
        const distB = calculateDistance(userLocation.lat, userLocation.lng, b.latitude, b.longitude);
        return distA - distB;
      })
    : filteredGarages;

  return (
    <div className="space-y-4">
      {/* Vehicle & Parts Display */}
      {vehicle && (
        <VehiclePartsDisplay vehicle={vehicle} serviceComboName={serviceComboName} />
      )}
      
      <div className="bg-white rounded-xl p-4">
        <div className="flex items-center gap-2 mb-4">
          <Wrench className="w-5 h-5 text-[#003A70]" />
          <h2 className="font-semibold text-[#1A1A1A]">Choose Service Method</h2>
        </div>

      <RadioGroup 
        value={serviceMethod} 
        onValueChange={onServiceMethodChange}
        className="space-y-3 mb-6"
      >
        <label className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer ${
          serviceMethod === 'garage' ? 'border-[#003A70] bg-[#003A70]/5' : 'border-gray-200'
        }`}>
          <div className="flex items-center gap-3">
            <RadioGroupItem value="garage" />
            <div>
              <p className="font-medium text-[#1A1A1A]">Nearby Garage</p>
              <p className="text-sm text-[#6B6B6B]">Get service at a nearby garage</p>
            </div>
          </div>
          <span className="font-semibold text-green-600">FREE</span>
        </label>

        <label className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer ${
          serviceMethod === 'home' ? 'border-[#003A70] bg-[#003A70]/5' : 'border-gray-200'
        }`}>
          <div className="flex items-center gap-3">
            <RadioGroupItem value="home" />
            <div>
              <p className="font-medium text-[#1A1A1A]">Home Service</p>
              <p className="text-sm text-[#6B6B6B]">Get service at your location</p>
            </div>
          </div>
          <span className="font-semibold text-[#003A70]">₹{serviceFee}</span>
        </label>
      </RadioGroup>

      {/* Nearby Garage Selection */}
      {serviceMethod === 'garage' && (
        <div className="space-y-4">
          <div>
            <Label htmlFor="searchPincode">Search by PIN Code</Label>
            <Input
              id="searchPincode"
              type="text"
              value={searchPincode}
              onChange={(e) => {
                const value = e.target.value.replace(/[^0-9]/g, '');
                if (value.length <= 6) setSearchPincode(value);
              }}
              placeholder="Enter PIN code"
              className="mt-1 h-11"
            />
          </div>

          {garagesLoading || locationLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-[#003A70]" />
            </div>
          ) : sortedGarages.length === 0 ? (
            <div className="text-center py-8 text-[#6B6B6B]">
              <p>No garages found</p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-[#6B6B6B] font-medium">
                {sortedGarages.length} garage{sortedGarages.length !== 1 ? 's' : ''} available
              </p>
              {sortedGarages.map((garage) => {
                const distance = userLocation && garage.latitude && garage.longitude
                  ? calculateDistance(userLocation.lat, userLocation.lng, garage.latitude, garage.longitude)
                  : null;

                return (
                  <label
                    key={garage.id}
                    className={`block p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                      selectedGarageId === garage.id 
                        ? 'border-[#003A70] bg-[#003A70]/5' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="garage"
                      value={garage.id}
                      checked={selectedGarageId === garage.id}
                      onChange={() => onGarageSelect(garage.id)}
                      className="hidden"
                    />
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-[#1A1A1A]">{garage.name}</h3>
                          {distance && (
                            <span className="text-xs bg-[#FFD100] text-[#003A70] px-2 py-0.5 rounded font-medium">
                              {distance.toFixed(1)} km
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-[#6B6B6B] mb-1">
                          {garage.address}, {garage.city} - {garage.pincode}
                        </p>
                        {garage.opening_hours && (
                          <p className="text-xs text-[#6B6B6B]">Hours: {garage.opening_hours}</p>
                        )}
                        {garage.phone && (
                          <p className="text-xs text-[#6B6B6B]">Phone: {garage.phone}</p>
                        )}
                        <div className="mt-2">
                          <span className="text-sm font-medium text-green-600">Available</span>
                        </div>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Home Service Address Form */}
      {serviceMethod === 'home' && (
        <div className="space-y-4">
          <div>
            <Label htmlFor="fullName">Full Name *</Label>
            <Input
              id="fullName"
              value={formData.fullName}
              onChange={(e) => onInputChange('fullName', e.target.value)}
              className="mt-1 h-11"
            />
          </div>

          <div>
            <Label htmlFor="phone">Mobile Number *</Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => {
                const value = e.target.value.replace(/[^0-9]/g, '');
                if (value.length <= 10) onInputChange('phone', value);
              }}
              placeholder="10-digit mobile number"
              className="mt-1 h-11"
            />
            {formData.phone && formData.phone.length !== 10 && (
              <p className="text-xs text-red-600 mt-1">Mobile number must be 10 digits</p>
            )}
          </div>

          <div>
            <Label htmlFor="addressLine1">Address Line 1 *</Label>
            <Input
              id="addressLine1"
              value={formData.addressLine1}
              onChange={(e) => onInputChange('addressLine1', e.target.value)}
              className="mt-1 h-11"
            />
          </div>

          <div>
            <Label htmlFor="addressLine2">Address Line 2</Label>
            <Input
              id="addressLine2"
              value={formData.addressLine2}
              onChange={(e) => onInputChange('addressLine2', e.target.value)}
              placeholder="Apartment, suite, etc."
              className="mt-1 h-11"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="city">City *</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => onInputChange('city', e.target.value)}
                className="mt-1 h-11"
              />
            </div>
            <div>
              <Label htmlFor="postcode">PIN Code *</Label>
              <Input
                id="postcode"
                value={formData.postcode}
                onChange={(e) => {
                  const value = e.target.value.replace(/[^0-9]/g, '');
                  if (value.length <= 6) onInputChange('postcode', value);
                }}
                placeholder="6-digit PIN"
                className="mt-1 h-11"
              />
              {formData.postcode && formData.postcode.length !== 6 && (
                <p className="text-xs text-red-600 mt-1">PIN code must be 6 digits</p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="landmark">Landmark</Label>
            <Input
              id="landmark"
              value={formData.landmark}
              onChange={(e) => onInputChange('landmark', e.target.value)}
              placeholder="Nearby landmark (optional)"
              className="mt-1 h-11"
            />
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={handleUseCurrentLocation}
            disabled={locationLoading}
            className="w-full h-11 border-[#003A70] text-[#003A70] hover:bg-[#003A70] hover:text-white"
          >
            {locationLoading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <MapPin className="w-4 h-4 mr-2" />
            )}
            Use Current Location
          </Button>
        </div>
      )}

      {/* Date & Time Booking - Show after method and location/address selection */}
      {((serviceMethod === 'garage' && selectedGarageId) || 
        (serviceMethod === 'home' && formData.fullName && formData.addressLine1 && formData.city && formData.postcode)) && (
        <div className="mt-4">
          <DateTimeSlotPicker
            selectedDate={bookingDate}
            selectedTime={bookingTime}
            onDateChange={onBookingDateChange}
            onTimeChange={onBookingTimeChange}
          />
        </div>
      )}
      </div>
    </div>
  );
}