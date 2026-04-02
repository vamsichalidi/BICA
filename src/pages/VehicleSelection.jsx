import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Car, Bike, Check, Trash2, Plus, Star, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import TopHeader from '@/components/navigation/TopHeader';
import VehicleRegLookup from '@/components/vehicle/VehicleRegLookup';
import VehicleSelector from '@/components/vehicle/VehicleSelector';
import BikeSelector from '@/components/vehicle/BikeSelector';
import { useVehicle } from '@/components/vehicle/VehicleContext';
import NumberPlate from '@/components/vehicle/NumberPlate';

export default function VehicleSelection() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { selectVehicle } = useVehicle();
  const urlParams = new URLSearchParams(window.location.search);
  const regFromUrl = urlParams.get('reg');
  const tabFromUrl = urlParams.get('tab');
  const vehicleType = localStorage.getItem('vehicleType') || 'car';
  const [foundVehicle, setFoundVehicle] = useState(null);
  const [activeTab, setActiveTab] = useState(tabFromUrl === 'manual' ? 'manual' : 'registration');

  useEffect(() => {
    if (regFromUrl) {
      // Mock vehicle lookup from URL
      setFoundVehicle({
        registration: regFromUrl,
        make: 'BMW',
        model: '3 Series',
        year: 2019,
        engine: '2.0L Diesel',
        fuel_type: 'diesel'
      });
    }
  }, [regFromUrl]);

  const { data: savedVehicles = [] } = useQuery({
    queryKey: ['savedVehicles'],
    queryFn: () => base44.entities.SavedVehicle.list(),
  });

  const saveVehicleMutation = useMutation({
    mutationFn: (vehicle) => base44.entities.SavedVehicle.create({
      ...vehicle,
      is_primary: savedVehicles.length === 0
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedVehicles'] });
    }
  });

  const deleteVehicleMutation = useMutation({
    mutationFn: (id) => base44.entities.SavedVehicle.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedVehicles'] });
    }
  });

  const setPrimaryMutation = useMutation({
    mutationFn: async (id) => {
      // Set all to non-primary first
      await Promise.all(
        savedVehicles.map(v => 
          base44.entities.SavedVehicle.update(v.id, { is_primary: v.id === id })
        )
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedVehicles'] });
    }
  });

  const handleVehicleFound = (vehicle) => {
    setFoundVehicle(vehicle);
  };

  const handleSaveAndContinue = async () => {
    if (foundVehicle) {
      const vehicleData = { vehicle_type: vehicleType, ...foundVehicle };

      // Check 5-vehicle limit
      if (savedVehicles.length >= 5) {
        const regKey = vehicleData.reg_number || vehicleData.registration;
        const isDup = savedVehicles.some(v => (v.reg_number || v.registration) && (v.reg_number || v.registration) === regKey);
        if (!isDup) {
          alert('You can save up to 5 vehicles only. Please remove a vehicle first.');
          await selectVehicle(vehicleData); // still select without saving
          navigate(createPageUrl('Home'));
          return;
        }
      }

      // Dedup by reg number
      const regKey = vehicleData.reg_number || vehicleData.registration;
      if (regKey) {
        const existing = savedVehicles.find(v => (v.reg_number || v.registration) === regKey);
        if (existing) {
          await selectVehicle(vehicleData);
          navigate(createPageUrl('Home'));
          return;
        }
      }

      await selectVehicle(vehicleData);
      saveVehicleMutation.mutate(vehicleData);
      navigate(createPageUrl('Home'));
    }
  };

  const handleSelectVehicle = async (vehicle) => {
    const vehicleData = {
      vehicle_type: vehicleType,
      ...vehicle
    };
    await selectVehicle(vehicleData);
    setPrimaryMutation.mutate(vehicle.id);
    navigate(createPageUrl('Home'));
  };

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title="Select Vehicle" showBack={true} />

      <div className="px-4 py-5 space-y-5">
        {/* Add New Vehicle — TOP */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <h2 className="text-base font-bold text-[#1A1A1A] mb-4">
            <Plus className="w-5 h-5 inline mr-2" />
            Add New Vehicle
          </h2>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 gap-1 mb-4">
              <TabsTrigger value="registration">Registration</TabsTrigger>
              <TabsTrigger value="manual">Manual Select</TabsTrigger>
            </TabsList>

            <TabsContent value="registration" className="space-y-4">
              <VehicleRegLookup onVehicleFound={handleVehicleFound} />
              
              {foundVehicle && (
                <Card className="p-4 border-[#003A70] border-2 bg-[#003A70]/5">
                  <div className="flex items-center gap-2 mb-3">
                    <Check className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-medium text-green-600">Vehicle Found</span>
                  </div>
                  <div className="space-y-1">
                    <p className="font-semibold text-[#1A1A1A]">
                      {foundVehicle.make} {foundVehicle.model}
                    </p>
                    <p className="text-sm text-[#6B6B6B]">
                      {foundVehicle.year} • {foundVehicle.engine}
                    </p>
                  </div>
                  <Button
                    onClick={handleSaveAndContinue}
                    className="w-full mt-4 h-12 bg-[#003A70] hover:bg-[#002855] text-white font-semibold rounded-lg"
                  >
                    Save & Find Parts
                  </Button>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="manual">
              {vehicleType === 'bike' ? (
                <BikeSelector
                  onSelect={async (vehicle) => {
                    const vehicleData = { vehicle_type: 'bike', ...vehicle };
                    const regKey = vehicleData.reg_number || vehicleData.registration;
                    const isDup = regKey && savedVehicles.some(v => (v.reg_number || v.registration) === regKey);
                    if (!isDup && savedVehicles.length >= 5) {
                      alert('You can save up to 5 vehicles only.');
                      await selectVehicle(vehicleData);
                    } else if (!isDup) {
                      await selectVehicle(vehicleData);
                      saveVehicleMutation.mutate(vehicleData);
                    } else {
                      await selectVehicle(vehicleData);
                    }
                    navigate(createPageUrl('Home'));
                  }}
                />
              ) : (
                <VehicleSelector
                  onVehicleSelect={async (vehicle) => {
                    const vehicleData = { vehicle_type: 'car', ...vehicle };
                    const regKey = vehicleData.reg_number || vehicleData.registration;
                    const isDup = regKey && savedVehicles.some(v => (v.reg_number || v.registration) === regKey);
                    if (!isDup && savedVehicles.length >= 5) {
                      alert('You can save up to 5 vehicles only.');
                      await selectVehicle(vehicleData);
                    } else if (!isDup) {
                      await selectVehicle(vehicleData);
                      saveVehicleMutation.mutate(vehicleData);
                    } else {
                      await selectVehicle(vehicleData);
                    }
                    navigate(createPageUrl('Home'));
                  }}
                />
              )}
            </TabsContent>
          </Tabs>
        </div>



        {/* Help Text */}
        <div className="text-center py-4">
          <p className="text-sm text-[#6B6B6B]">
            Adding your vehicle helps us show compatible parts
          </p>
        </div>
      </div>
    </div>
  );
}