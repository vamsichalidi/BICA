import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import RCLookupSection from '@/components/service/RCLookupSection';
import BikeServiceCombosContent from '@/components/service/BikeServiceCombosContent';
import { useVehicle } from '@/components/vehicle/VehicleContext';

export default function BikeServiceCombos() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [vehicle, setVehicle] = useState(null);
  const { selectedVehicle } = useVehicle();

  // Accept prefilled vehicle from CarServiceCombos type-switch (auto-redirect)
  useEffect(() => {
    if (location.state?.prefilledVehicle && !vehicle) {
      setVehicle(location.state.prefilledVehicle);
      toast({
        title: '🏍️ Detected as Bike',
        description: 'Switched to Bike service plans automatically.',
        duration: 3000,
      });
    }
  }, [location.state]);

  // Pre-populate from selected vehicle if it's a bike with engine CC
  useEffect(() => {
    if (selectedVehicle && selectedVehicle.engine_cc && !vehicle) {
      setVehicle({
        engineCC: selectedVehicle.engine_cc,
        make: selectedVehicle.make,
        model: selectedVehicle.model,
        reg: selectedVehicle.reg_number,
        fuel: selectedVehicle.fuel,
      });
    }
  }, [selectedVehicle]);

  const handleVehicleFound = (v) => {
    setVehicle(v);
  };

  const handleSwitchType = (detectedType, detectedVehicle) => {
    if (detectedType === 'car') {
      navigate('/CarServiceCombos', { state: { prefilledVehicle: detectedVehicle } });
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <div className="bg-[#003A70] text-white px-4 pt-4 pb-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-white/70 hover:text-white text-sm font-medium mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <div className="text-center">
          <h1 className="text-2xl md:text-4xl font-bold mb-2">Bike Service Plans</h1>
          <p className="text-[#FFD100] text-sm md:text-base font-medium">
            Transparent pricing · Genuine synthetic oils · Certified technicians
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 pb-24">
        <RCLookupSection vehicle={vehicle} onVehicleFound={handleVehicleFound} currentType="bike" onSwitchType={handleSwitchType} />

        {!vehicle ? (
          <div className="mt-6 bg-white rounded-2xl p-10 text-center border border-gray-200 space-y-3">
            <p className="text-lg font-semibold text-[#003A70]">Enter your vehicle number to see service plans</p>
            <p className="text-sm text-[#6B6B6B]">Service plans depend on your vehicle type and engine CC</p>
          </div>
        ) : (
          <BikeServiceCombosContent key={vehicle?.engineCC} vehicle={vehicle} />
        )}
      </div>
    </div>
  );
}