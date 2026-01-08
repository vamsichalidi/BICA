import React from 'react';
import { MapPin, Loader2, LocateFixed } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function DeliveryAddressForm({ formData, onInputChange, isLocating, onUseCurrentLocation }) {
  return (
    <div className="bg-white rounded-xl p-4 space-y-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-[#003A70]" />
          <h2 className="font-semibold text-[#1A1A1A]">Delivery Address</h2>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onUseCurrentLocation}
          disabled={isLocating}
          className="text-[#003A70] border-[#003A70] hover:bg-[#003A70]/5"
        >
          {isLocating ? (
            <Loader2 className="w-4 h-4 animate-spin mr-1" />
          ) : (
            <LocateFixed className="w-4 h-4 mr-1" />
          )}
          Use Current Location
        </Button>
      </div>
      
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
            onChange={(e) => onInputChange('postcode', e.target.value)}
            className="mt-1 h-11"
          />
        </div>
      </div>
      
      <div>
        <Label htmlFor="phone">Phone Number *</Label>
        <Input
          id="phone"
          type="tel"
          value={formData.phone}
          onChange={(e) => onInputChange('phone', e.target.value)}
          className="mt-1 h-11"
        />
      </div>
    </div>
  );
}