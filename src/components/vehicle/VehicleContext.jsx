import React, { createContext, useContext, useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

const VehicleContext = createContext();

export function VehicleProvider({ children }) {
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load vehicle from session storage on mount
    const loadVehicle = async () => {
      try {
        // Check session storage first
        const cached = sessionStorage.getItem('selectedVehicle');
        if (cached) {
          setSelectedVehicle(JSON.parse(cached));
          setLoading(false);
          return;
        }

        // Try to get user's primary vehicle
        const isAuth = await base44.auth.isAuthenticated();
        if (isAuth) {
          const vehicles = await base44.entities.SavedVehicle.filter({ is_primary: true });
          if (vehicles.length > 0) {
            const vehicle = vehicles[0];
            setSelectedVehicle(vehicle);
            sessionStorage.setItem('selectedVehicle', JSON.stringify(vehicle));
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
    setSelectedVehicle(vehicle);
    sessionStorage.setItem('selectedVehicle', JSON.stringify(vehicle));

    // Save to database if authenticated
    try {
      const isAuth = await base44.auth.isAuthenticated();
      if (isAuth) {
        // Check if vehicle already exists
        const existing = await base44.entities.SavedVehicle.filter({
          registration: vehicle.registration
        });

        if (existing.length === 0) {
          await base44.entities.SavedVehicle.create({
            registration: vehicle.registration,
            make: vehicle.make,
            model: vehicle.model,
            year: vehicle.year,
            engine: vehicle.engine,
            fuel_type: vehicle.fuel_type,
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