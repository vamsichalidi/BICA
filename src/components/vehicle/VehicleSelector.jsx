import React, { useState } from 'react';
import { ChevronDown, Check, Car, Bike } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

const VEHICLE_DATA = {
  makes: ['Audi', 'BMW', 'Ford', 'Honda', 'Mercedes-Benz', 'Nissan', 'Toyota', 'Volkswagen', 'Volvo'],
  models: {
    'Audi': ['A3', 'A4', 'A6', 'Q3', 'Q5', 'Q7'],
    'BMW': ['1 Series', '2 Series', '3 Series', '5 Series', 'X1', 'X3', 'X5'],
    'Ford': ['Fiesta', 'Focus', 'Mondeo', 'Kuga', 'Puma', 'Ranger'],
    'Honda': ['Civic', 'CR-V', 'HR-V', 'Jazz'],
    'Mercedes-Benz': ['A-Class', 'C-Class', 'E-Class', 'GLA', 'GLC'],
    'Nissan': ['Juke', 'Qashqai', 'X-Trail', 'Leaf', 'Micra'],
    'Toyota': ['Yaris', 'Corolla', 'Camry', 'RAV4', 'C-HR', 'Land Cruiser'],
    'Volkswagen': ['Golf', 'Polo', 'Passat', 'Tiguan', 'T-Roc', 'ID.4'],
    'Volvo': ['XC40', 'XC60', 'XC90', 'S60', 'V60'],
  },
  years: Array.from({ length: 25 }, (_, i) => 2024 - i),
  engines: {
    petrol: ['1.0L Petrol', '1.2L Petrol', '1.4L Petrol', '1.6L Petrol', '2.0L Petrol'],
    diesel: ['1.5L Diesel', '1.6L Diesel', '2.0L Diesel', '3.0L Diesel'],
    electric: ['Electric'],
    hybrid: ['1.8L Hybrid', '2.0L Hybrid', '2.5L Hybrid'],
  }
};

export default function VehicleSelector({ onVehicleSelect, initialData = {} }) {
  const [make, setMake] = useState(initialData.make || '');
  const [model, setModel] = useState(initialData.model || '');
  const [year, setYear] = useState(initialData.year || '');
  const [engine, setEngine] = useState(initialData.engine || '');
  const [showMobileConfirm, setShowMobileConfirm] = useState(false);
  const [pendingVehicle, setPendingVehicle] = useState(null);

  const availableModels = make ? VEHICLE_DATA.models[make] || [] : [];
  const allEngines = [...VEHICLE_DATA.engines.petrol, ...VEHICLE_DATA.engines.diesel, ...VEHICLE_DATA.engines.electric, ...VEHICLE_DATA.engines.hybrid];

  const handleSubmit = () => {
    if (make && model && year && engine) {
      const vehicleData = {
        make,
        model,
        year: parseInt(year),
        engine,
        fuel_type: engine.toLowerCase().includes('diesel') ? 'diesel' : 
                   engine.toLowerCase().includes('electric') ? 'electric' :
                   engine.toLowerCase().includes('hybrid') ? 'hybrid' : 'petrol'
      };
      
      // Check if mobile (screen width < 1024px)
      const isMobile = window.innerWidth < 1024;
      
      if (isMobile) {
        // Show confirmation popup on mobile
        setPendingVehicle(vehicleData);
        setShowMobileConfirm(true);
      } else {
        // Desktop: proceed directly
        onVehicleSelect(vehicleData);
      }
    }
  };

  const handleProceed = () => {
    setShowMobileConfirm(false);
    onVehicleSelect(pendingVehicle);
  };

  const handleDecline = () => {
    setShowMobileConfirm(false);
    setPendingVehicle(null);
  };

  const isComplete = make && model && year && engine;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3">
        <Select value={make} onValueChange={(v) => { setMake(v); setModel(''); }}>
          <SelectTrigger className="h-12 bg-white border-gray-200 rounded-lg">
            <SelectValue placeholder="Select Make" />
          </SelectTrigger>
          <SelectContent>
            {VEHICLE_DATA.makes.map((m) => (
              <SelectItem key={m} value={m}>{m}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={model} onValueChange={setModel} disabled={!make}>
          <SelectTrigger className="h-12 bg-white border-gray-200 rounded-lg">
            <SelectValue placeholder="Select Model" />
          </SelectTrigger>
          <SelectContent>
            {availableModels.map((m) => (
              <SelectItem key={m} value={m}>{m}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={year} onValueChange={setYear} disabled={!model}>
          <SelectTrigger className="h-12 bg-white border-gray-200 rounded-lg">
            <SelectValue placeholder="Select Year" />
          </SelectTrigger>
          <SelectContent>
            {VEHICLE_DATA.years.map((y) => (
              <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={engine} onValueChange={setEngine} disabled={!year}>
          <SelectTrigger className="h-12 bg-white border-gray-200 rounded-lg">
            <SelectValue placeholder="Select Engine" />
          </SelectTrigger>
          <SelectContent>
            {allEngines.map((e) => (
              <SelectItem key={e} value={e}>{e}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button
        onClick={handleSubmit}
        disabled={!isComplete}
        className="w-full h-12 bg-[#003A70] hover:bg-[#002855] text-white font-semibold rounded-lg"
      >
        <Check className="w-5 h-5 mr-2" />
        Confirm Vehicle
      </Button>

      {/* Mobile Confirmation Dialog */}
      <Dialog open={showMobileConfirm} onOpenChange={setShowMobileConfirm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">Confirm Vehicle</DialogTitle>
            <DialogDescription className="text-center">
              Please verify your vehicle details
            </DialogDescription>
          </DialogHeader>
          
          {pendingVehicle && (
            <div className="py-4">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 rounded-full bg-[#003A70]/10 flex items-center justify-center">
                  <Car className="w-8 h-8 text-[#003A70]" />
                </div>
              </div>
              
              <div className="space-y-4 text-center">
                <div>
                  <p className="text-xs text-[#6B6B6B] mb-1">Vehicle</p>
                  <p className="text-lg font-bold text-[#1A1A1A]">
                    {pendingVehicle.make} {pendingVehicle.model}
                  </p>
                </div>
                
                <div>
                  <p className="text-xs text-[#6B6B6B] mb-1">Year</p>
                  <p className="text-base font-semibold text-[#1A1A1A]">
                    {pendingVehicle.year}
                  </p>
                </div>
              </div>
              
              <div className="flex flex-col gap-3 mt-6">
                <Button
                  onClick={handleProceed}
                  className="h-12 bg-[#003A70] hover:bg-[#002855] text-white font-semibold text-base"
                >
                  Proceed
                </Button>
                <Button
                  onClick={handleDecline}
                  variant="outline"
                  className="h-12 border-[#003A70] text-[#003A70] font-semibold text-base"
                >
                  Decline
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}