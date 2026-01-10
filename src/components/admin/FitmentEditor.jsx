import React, { useState } from 'react';
import { Plus, Trash2, Car, Bike } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const CAR_MAKES = ['Maruti Suzuki', 'Hyundai', 'Tata', 'Mahindra', 'Honda', 'Toyota', 'Kia', 'Volkswagen', 'Skoda', 'MG', 'Ford', 'Renault', 'Nissan', 'Jeep', 'BMW', 'Mercedes-Benz', 'Audi'];
const BIKE_MAKES = ['Hero', 'Honda', 'TVS', 'Bajaj', 'Royal Enfield', 'Yamaha', 'Suzuki', 'KTM', 'Kawasaki', 'Harley-Davidson', 'BMW Motorrad', 'Triumph', 'Ducati', 'Aprilia'];

const MODELS_BY_MAKE = {
  'Maruti Suzuki': ['Swift', 'Baleno', 'Dzire', 'Alto', 'WagonR', 'Brezza', 'Ertiga', 'XL6', 'Ciaz', 'Ignis', 'S-Cross'],
  'Hyundai': ['i20', 'Creta', 'Venue', 'Verna', 'Grand i10', 'Aura', 'Tucson', 'Alcazar', 'Exter', 'Santro'],
  'Tata': ['Nexon', 'Punch', 'Altroz', 'Harrier', 'Safari', 'Tiago', 'Tigor'],
  'Mahindra': ['XUV700', 'Thar', 'Scorpio', 'XUV300', 'Bolero', 'XUV400'],
  'Honda': ['City', 'Amaze', 'WR-V', 'Jazz', 'Civic'],
  'Toyota': ['Fortuner', 'Innova', 'Glanza', 'Urban Cruiser', 'Camry'],
  'Hero': ['Splendor', 'HF Deluxe', 'Passion', 'Glamour', 'Xtreme', 'XPulse'],
  'Honda': ['Activa', 'Shine', 'Unicorn', 'SP125', 'Hornet', 'CB350'],
  'TVS': ['Jupiter', 'Apache', 'Ntorq', 'Raider', 'Ronin'],
  'Bajaj': ['Pulsar', 'Dominar', 'Platina', 'CT', 'Avenger'],
  'Royal Enfield': ['Classic', 'Bullet', 'Meteor', 'Hunter', 'Himalayan', 'Continental GT'],
};

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 25 }, (_, i) => CURRENT_YEAR - i);

export default function FitmentEditor({ fitments = [], onChange, vehicleType = 'car' }) {
  const makes = vehicleType === 'bike' ? BIKE_MAKES : CAR_MAKES;

  const addFitment = () => {
    onChange([...fitments, { make: '', model: '', year_from: '', year_to: '', engine: '' }]);
  };

  const updateFitment = (index, field, value) => {
    const updated = [...fitments];
    updated[index] = { ...updated[index], [field]: value };
    // Reset model if make changes
    if (field === 'make') {
      updated[index].model = '';
    }
    onChange(updated);
  };

  const removeFitment = (index) => {
    onChange(fitments.filter((_, i) => i !== index));
  };

  const getModels = (make) => {
    return MODELS_BY_MAKE[make] || [];
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-2">
          {vehicleType === 'bike' ? <Bike className="w-4 h-4" /> : <Car className="w-4 h-4" />}
          Vehicle Fitment
        </Label>
        <Button type="button" variant="outline" size="sm" onClick={addFitment}>
          <Plus className="w-4 h-4 mr-1" />
          Add Vehicle
        </Button>
      </div>

      {fitments.length === 0 ? (
        <div className="text-center py-6 border border-dashed rounded-lg text-[#6B6B6B] text-sm">
          No fitment data. Click "Add Vehicle" to specify compatible vehicles.
        </div>
      ) : (
        <div className="space-y-3">
          {fitments.map((fitment, index) => (
            <div key={index} className="p-3 bg-gray-50 rounded-lg space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#6B6B6B]">Vehicle {index + 1}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 text-red-500"
                  onClick={() => removeFitment(index)}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Select
                  value={fitment.make}
                  onValueChange={(v) => updateFitment(index, 'make', v)}
                >
                  <SelectTrigger className="h-9 text-sm bg-white">
                    <SelectValue placeholder="Select Make" />
                  </SelectTrigger>
                  <SelectContent>
                    {makes.map(make => (
                      <SelectItem key={make} value={make}>{make}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={fitment.model}
                  onValueChange={(v) => updateFitment(index, 'model', v)}
                  disabled={!fitment.make}
                >
                  <SelectTrigger className="h-9 text-sm bg-white">
                    <SelectValue placeholder="Select Model" />
                  </SelectTrigger>
                  <SelectContent>
                    {getModels(fitment.make).map(model => (
                      <SelectItem key={model} value={model}>{model}</SelectItem>
                    ))}
                    <SelectItem value="all">All Models</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <Select
                  value={fitment.year_from?.toString()}
                  onValueChange={(v) => updateFitment(index, 'year_from', parseInt(v))}
                >
                  <SelectTrigger className="h-9 text-sm bg-white">
                    <SelectValue placeholder="From Year" />
                  </SelectTrigger>
                  <SelectContent>
                    {YEARS.map(year => (
                      <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={fitment.year_to?.toString()}
                  onValueChange={(v) => updateFitment(index, 'year_to', parseInt(v))}
                >
                  <SelectTrigger className="h-9 text-sm bg-white">
                    <SelectValue placeholder="To Year" />
                  </SelectTrigger>
                  <SelectContent>
                    {YEARS.map(year => (
                      <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Input
                  placeholder="Engine (opt)"
                  value={fitment.engine || ''}
                  onChange={(e) => updateFitment(index, 'engine', e.target.value)}
                  className="h-9 text-sm bg-white"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-[#6B6B6B]">
        Add compatible vehicles to show "Fits your vehicle" badge to customers.
      </p>
    </div>
  );
}