import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Car, Plus, Star, Trash2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import TopHeader from '@/components/navigation/TopHeader';

export default function SavedVehicles() {
  const queryClient = useQueryClient();

  const { data: vehicles = [], isLoading } = useQuery({
    queryKey: ['savedVehicles'],
    queryFn: () => base44.entities.SavedVehicle.list(),
  });

  const deleteVehicleMutation = useMutation({
    mutationFn: (id) => base44.entities.SavedVehicle.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedVehicles'] });
    }
  });

  const setPrimaryMutation = useMutation({
    mutationFn: async (id) => {
      await Promise.all(
        vehicles.map(v => 
          base44.entities.SavedVehicle.update(v.id, { is_primary: v.id === id })
        )
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedVehicles'] });
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="Saved Vehicles" showBack={true} />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title="Saved Vehicles" showBack={true} />

      <div className="px-4 py-5 space-y-4">
        {vehicles.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-20 h-20 rounded-full bg-[#F4F4F4] flex items-center justify-center mb-4">
              <Car className="w-10 h-10 text-[#6B6B6B]" />
            </div>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-2">No saved vehicles</h2>
            <p className="text-sm text-[#6B6B6B] text-center mb-6">
              Add your vehicle to find compatible parts
            </p>
            <Link to={createPageUrl('VehicleSelection')}>
              <Button className="bg-[#003A70] hover:bg-[#002855] text-white">
                <Plus className="w-5 h-5 mr-2" />
                Add Vehicle
              </Button>
            </Link>
          </div>
        ) : (
          <>
            {vehicles.map((vehicle) => (
              <div
                key={vehicle.id}
                className={`bg-white rounded-xl p-4 ${
                  vehicle.is_primary ? 'border-2 border-[#003A70]' : ''
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      vehicle.is_primary ? 'bg-[#003A70]' : 'bg-[#F4F4F4]'
                    }`}>
                      <Car className={`w-6 h-6 ${vehicle.is_primary ? 'text-white' : 'text-[#003A70]'}`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-[#1A1A1A]">
                          {vehicle.make} {vehicle.model}
                        </p>
                        {vehicle.is_primary && (
                          <Star className="w-4 h-4 text-[#FFD100] fill-[#FFD100]" />
                        )}
                      </div>
                      <p className="text-sm text-[#6B6B6B] mt-1">
                        {vehicle.year} • {vehicle.engine}
                      </p>
                      {vehicle.registration && (
                        <span className="inline-block mt-2 px-2 py-0.5 bg-[#FFD100] text-[#003A70] text-xs font-bold rounded">
                          {vehicle.registration}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
                  {!vehicle.is_primary && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPrimaryMutation.mutate(vehicle.id)}
                      className="flex-1 h-10 border-[#003A70] text-[#003A70]"
                    >
                      <Star className="w-4 h-4 mr-2" />
                      Set as Primary
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => deleteVehicleMutation.mutate(vehicle.id)}
                    className="h-10 border-red-300 text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}

            <Link to={createPageUrl('VehicleSelection')}>
              <Button 
                variant="outline" 
                className="w-full h-12 border-dashed border-2 border-[#003A70] text-[#003A70] font-semibold"
              >
                <Plus className="w-5 h-5 mr-2" />
                Add Another Vehicle
              </Button>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}