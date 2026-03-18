import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Car, Bike, Plus, Star, Trash2, Loader2, LogIn, UserPlus } from 'lucide-react';
import NumberPlate from '@/components/vehicle/NumberPlate';
import { Button } from '@/components/ui/button';
import TopHeader from '@/components/navigation/TopHeader';

export default function SavedVehicles() {
  const queryClient = useQueryClient();
  const [user, setUser]           = useState(undefined); // undefined = loading
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    base44.auth.me()
      .then(u => setUser(u))
      .catch(() => setUser(null))
      .finally(() => setAuthChecked(true));
  }, []);

  const { data: vehicles = [], isLoading } = useQuery({
    queryKey: ['savedVehicles', user?.id],
    queryFn: () => base44.entities.SavedVehicle.filter({ created_by: user.email }, '-created_date'),
    enabled: !!user,
  });

  const deleteVehicleMutation = useMutation({
    mutationFn: (id) => base44.entities.SavedVehicle.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['savedVehicles', user?.id] }),
  });

  const setPrimaryMutation = useMutation({
    mutationFn: async (id) => {
      await Promise.all(
        vehicles.map(v =>
          base44.entities.SavedVehicle.update(v.id, { is_selected: v.id === id })
        )
      );
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['savedVehicles', user?.id] }),
  });

  // Loading auth
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="Saved Vehicles" showBack={true} />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#003A70]" />
        </div>
      </div>
    );
  }

  // Guest state
  if (!user) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <TopHeader title="Saved Vehicles" showBack={true} />
        <div className="flex flex-col items-center justify-center py-24 px-6 text-center max-w-sm mx-auto">
          <div className="w-20 h-20 rounded-full bg-white border border-gray-200 flex items-center justify-center mb-5 shadow-sm">
            <Car className="w-10 h-10 text-[#003A70]" />
          </div>
          <h2 className="text-xl font-bold text-[#1A1A1A] mb-2">Saved Vehicles</h2>
          <p className="text-sm text-[#6B6B6B] mb-8">
            Please sign in to view your saved vehicles
          </p>
          <div className="flex flex-col gap-3 w-full">
            <Button
              className="w-full h-12 bg-[#003A70] hover:bg-[#002855] text-white font-semibold"
              onClick={() => base44.auth.redirectToLogin(window.location.href)}
            >
              <LogIn className="w-4 h-4 mr-2" />
              Sign In
            </Button>
            <Button
              variant="outline"
              className="w-full h-12 border-[#003A70] text-[#003A70] font-semibold"
              onClick={() => base44.auth.redirectToLogin(window.location.href)}
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Register
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated — loading vehicles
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

  const isBike = (v) => v.vehicle_type === 'bike';

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <TopHeader title="Saved Vehicles" showBack={true} />

      <div className="px-4 py-5 space-y-4 max-w-2xl mx-auto">
        {vehicles.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-20 h-20 rounded-full bg-white border border-gray-200 flex items-center justify-center mb-4 shadow-sm">
              <Car className="w-10 h-10 text-[#6B6B6B]" />
            </div>
            <h2 className="text-lg font-semibold text-[#1A1A1A] mb-2">No saved vehicles</h2>
            <p className="text-sm text-[#6B6B6B] text-center mb-6">
              Add your vehicle to find compatible parts and services
            </p>
            <Link to="/VehicleSelection">
              <Button className="bg-[#003A70] hover:bg-[#002855] text-white">
                <Plus className="w-5 h-5 mr-2" />
                Add Vehicle
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <p className="text-xs text-[#6B6B6B]">{vehicles.length}/5 vehicles saved</p>

            {vehicles.map((vehicle) => (
              <div
                key={vehicle.id}
                className={`bg-white rounded-xl p-4 shadow-sm ${
                  vehicle.is_selected ? 'border-2 border-[#003A70]' : 'border border-gray-100'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                      vehicle.is_selected ? 'bg-[#003A70]' : 'bg-[#F4F4F4]'
                    }`}>
                      {isBike(vehicle)
                        ? <Bike className={`w-6 h-6 ${vehicle.is_selected ? 'text-white' : 'text-[#003A70]'}`} />
                        : <Car className={`w-6 h-6 ${vehicle.is_selected ? 'text-white' : 'text-[#003A70]'}`} />
                      }
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-bold text-[#1A1A1A]">
                          {vehicle.make} {vehicle.model}
                        </p>
                        {vehicle.is_selected && (
                          <Star className="w-4 h-4 text-[#FFD100] fill-[#FFD100]" />
                        )}
                      </div>
                      {(vehicle.reg_number || vehicle.registration) && (
                        <NumberPlate registration={vehicle.reg_number || vehicle.registration} className="mt-1" />
                      )}
                      <p className="text-sm text-[#6B6B6B] mt-1">
                        {vehicle.year}
                        {vehicle.fuel && ` • ${vehicle.fuel}`}
                        {vehicle.engine_cc > 0 && ` • ${vehicle.engine_cc}cc`}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => deleteVehicleMutation.mutate(vehicle.id)}
                    disabled={deleteVehicleMutation.isPending}
                    className="p-2 text-[#6B6B6B] hover:text-red-500 shrink-0 transition-colors"
                    title="Remove vehicle"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {!vehicle.is_selected && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPrimaryMutation.mutate(vehicle.id)}
                      disabled={setPrimaryMutation.isPending}
                      className="h-9 border-[#003A70] text-[#003A70] text-xs"
                    >
                      <Star className="w-3.5 h-3.5 mr-1.5" />
                      Set as Primary
                    </Button>
                  </div>
                )}
              </div>
            ))}

            {vehicles.length < 5 && (
              <Link to="/VehicleSelection">
                <Button
                  variant="outline"
                  className="w-full h-12 border-dashed border-2 border-[#003A70] text-[#003A70] font-semibold"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Add Another Vehicle
                </Button>
              </Link>
            )}

            {vehicles.length >= 5 && (
              <p className="text-center text-xs text-[#6B6B6B] bg-amber-50 border border-amber-200 rounded-lg py-3 px-4">
                You can save up to 5 vehicles only. Remove a vehicle to add a new one.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}