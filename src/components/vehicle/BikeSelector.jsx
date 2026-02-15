import React, { useState } from 'react';
import { useVehicle } from './VehicleContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const BIKE_MAKES = ['Hero', 'Bajaj', 'Honda', 'Yamaha', 'Royal Enfield', 'Harley-Davidson', 'Suzuki', 'KTM'];
const BIKE_MODELS = {
  'Hero': ['Splendor', 'Passion', 'Xtreme', 'HF Deluxe', 'Glamour'],
  'Bajaj': ['Pulsar', 'Platina', 'CT 100', 'Discover', 'Avenger'],
  'Honda': ['CB Shine', 'Activa', 'CB Unicorn', 'Hornet', 'Shine'],
  'Yamaha': ['FZ', 'FZ-S', 'R15', 'MT-15', 'YZF-R3'],
  'Royal Enfield': ['Classic', 'Bullet', 'Thunderbird', 'Himalayan', 'Interceptor'],
  'Harley-Davidson': ['Street 750', 'Street Rod', 'Iron 883', 'Forty-Eight'],
  'Suzuki': ['GSX-R', 'SV650', 'Intruder', 'Access 125'],
  'KTM': ['Duke', 'RC', '390 Adventure', '250 Adventure']
};

export default function BikeSelector({ onSelect }) {
  const { selectVehicle } = useVehicle();
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [engineCc, setEngineCc] = useState('');

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 30 }, (_, i) => currentYear - i);
  const models = make ? BIKE_MODELS[make] || [] : [];

  const handleSubmit = async () => {
    if (!make || !model || !year || !engineCc) {
      alert('Please fill in all fields');
      return;
    }

    const bike = {
      vehicle_type: 'bike',
      make,
      model,
      year: parseInt(year),
      engine_cc: parseInt(engineCc),
      fuel_type: 'petrol',
      variant: ''
    };

    await selectVehicle(bike);
    if (onSelect) {
      onSelect(bike);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <Label>Bike Make</Label>
        <Select value={make} onValueChange={setMake}>
          <SelectTrigger>
            <SelectValue placeholder="Select bike brand" />
          </SelectTrigger>
          <SelectContent>
            {BIKE_MAKES.map(m => (
              <SelectItem key={m} value={m}>{m}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {make && (
        <div>
          <Label>Bike Model</Label>
          <Select value={model} onValueChange={setModel}>
            <SelectTrigger>
              <SelectValue placeholder="Select model" />
            </SelectTrigger>
            <SelectContent>
              {models.map(m => (
                <SelectItem key={m} value={m}>{m}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {make && model && (
        <>
          <div>
            <Label>Year</Label>
            <Select value={year} onValueChange={setYear}>
              <SelectTrigger>
                <SelectValue placeholder="Select year" />
              </SelectTrigger>
              <SelectContent>
                {years.map(y => (
                  <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Engine CC</Label>
            <Input
              type="number"
              placeholder="e.g., 125, 250, 500"
              value={engineCc}
              onChange={(e) => setEngineCc(e.target.value)}
            />
          </div>

          <Button
            onClick={handleSubmit}
            className="w-full bg-[#003A70] hover:bg-[#002855]"
          >
            Select This Bike
          </Button>
        </>
      )}
    </div>
  );
}