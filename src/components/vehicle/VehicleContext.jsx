import React, { createContext, useContext, useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

const VehicleContext = createContext();

export function VehicleProvider({ children }) {
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadVehicle = async () => {
      try {
        // Check session storage first
        const cached = sessionStorage.getItem('selectedVehicle');
        if (cached) {
          setSelectedVehicle(JSON.parse(cached));
          setLoading(false);
          return;
        }

        // Try to get user's primary vehicle if authenticated
        const isAuth = await base44.auth.isAuthenticated();
        if (isAuth) {
          const vehicles = await base44.entities.SavedVehicle.filter({ is_primary: true });
          if (vehicles.length > 0) {
            const vehicle = vehicles[0];
            const vehicleData = {
              vehicle_type: 'car',
              registration: vehicle.registration,
              make: vehicle.make,
              model: vehicle.model,
              year: vehicle.year,
              engine_cc: vehicle.engine_cc || 0,
              fuel_type: vehicle.fuel_type,
              variant: vehicle.variant || ''
            };
            setSelectedVehicle(vehicleData);
            sessionStorage.setItem('selectedVehicle', JSON.stringify(vehicleData));
            setLoading(false);
            return;
          }
        }
      } catch (error) {
        console.error('Error loading vehicle:', error);
      } finally {
        setLoading(false);
      }
    };

    loadVehicle();
  }, []);

  const selectVehicle = async (vehicle) => {
    // Normalize vehicle data
    const normalizedVehicle = {
      vehicle_type: vehicle.vehicle_type || 'car',
      registration: vehicle.registration || '',
      make: vehicle.make || '',
      model: vehicle.model || '',
      year: vehicle.year || 0,
      engine_cc: vehicle.engine_cc || vehicle.engine || 0,
      fuel_type: vehicle.fuel_type || '',
      variant: vehicle.variant || ''
    };

    setSelectedVehicle(normalizedVehicle);
    sessionStorage.setItem('selectedVehicle', JSON.stringify(normalizedVehicle));

    // Save to database if authenticated
    try {
      const isAuth = await base44.auth.isAuthenticated();
      if (isAuth) {
        const existing = await base44.entities.SavedVehicle.filter({
          registration: normalizedVehicle.registration
        });

        if (existing.length === 0) {
          await base44.entities.SavedVehicle.create({
            registration: normalizedVehicle.registration,
            make: normalizedVehicle.make,
            model: normalizedVehicle.model,
            year: normalizedVehicle.year,
            engine_cc: normalizedVehicle.engine_cc,
            fuel_type: normalizedVehicle.fuel_type,
            variant: normalizedVehicle.variant,
            is_primary: true
          });
        }
      }
    } catch (error) {
      console.error('Error saving vehicle:', error);
    }
  };

  const clearVehicle = () => {
    setSelectedVehicle(null);
    sessionStorage.removeItem('selectedVehicle');
  };

  return (
    <VehicleContext.Provider value={{ 
      selectedVehicle, 
      selectVehicle, 
      clearVehicle,
      loading 
    }}>
      {children}
    </VehicleContext.Provider>
  );
}

export function useVehicle() {
  const context = useContext(VehicleContext);
  if (!context) {
    throw new Error('useVehicle must be used within VehicleProvider');
  }
  return context;
}