import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Car, Bike, Wrench, X } from 'lucide-react';

export default function VehicleSelectionPrompt({ onClose }) {
  const navigate = useNavigate();
  const [savedVehicles, setSavedVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const isAuth = await base44.auth.isAuthenticated();
        if (isAuth) {
          const vehicles = await base44.entities.SavedVehicle.list();
          setSavedVehicles(vehicles || []);
        }
      } catch (error) {
        console.error('Error fetching vehicles:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchVehicles();
  }, []);

  const primaryVehicle = savedVehicles.find(v => v.is_primary) || savedVehicles[0];
  const hasMultipleVehicles = savedVehicles.length > 1;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-[#003A70] text-white p-6 rounded-t-2xl relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <h2 className="text-xl font-bold text-center">ENTER REG OR SELECT VEHICLE</h2>
          <p className="text-sm text-center mt-2 text-white/90">
            To find the right part, enter your vehicle registration or select a saved vehicle from My Garage.
          </p>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Saved Vehicle Card */}
          {!loading && primaryVehicle && (
            <div className="bg-[#F4F4F4] rounded-xl p-4 border-2 border-[#FFD100]">
              <div className="flex items-start gap-3">
                <div className="bg-[#003A70] p-2 rounded-lg">
                  <Car className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-[#6B6B6B] font-medium">SAVED VEHICLE</p>
                  {primaryVehicle.registration && (
                    <p className="text-lg font-bold text-[#003A70] mt-1">
                      {primaryVehicle.registration}
                    </p>
                  )}
                  <p className="text-sm font-semibold text-[#1A1A1A] mt-1">
                    {primaryVehicle.make} {primaryVehicle.model}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2 text-xs text-[#6B6B6B]">
                    {primaryVehicle.year && <span>Year: {primaryVehicle.year}</span>}
                    {primaryVehicle.fuel_type && <span>• {primaryVehicle.fuel_type}</span>}
                    {primaryVehicle.engine && <span>• {primaryVehicle.engine}</span>}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              onClick={() => navigate(createPageUrl('VehicleSelection'))}
              className="w-full bg-[#003A70] hover:bg-[#002851] text-white h-12 text-base font-semibold"
            >
              <Wrench className="w-5 h-5 mr-2" />
              Find Vehicle
            </Button>

            <Button
              onClick={() => navigate(createPageUrl('SavedVehicles'))}
              variant="outline"
              className="w-full border-2 border-[#003A70] text-[#003A70] hover:bg-[#003A70] hover:text-white h-12 text-base font-semibold"
            >
              <Car className="w-5 h-5 mr-2" />
              My Garage
            </Button>

            {hasMultipleVehicles && (
              <Button
                onClick={() => navigate(createPageUrl('SavedVehicles'))}
                variant="outline"
                className="w-full border-2 border-[#6B6B6B] text-[#6B6B6B] hover:bg-[#F4F4F4] h-12 text-base font-semibold"
              >
                View All ({savedVehicles.length} vehicles)
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}