import React, { createContext, useContext, useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

function safeStr(val) {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val.CurrentTextValue != null) return String(val.CurrentTextValue);
  return String(val);
}

function safeNum(val) {
  if (!val && val !== 0) return 0;
  if (typeof val === 'object' && val.CurrentTextValue != null) return Number(val.CurrentTextValue) || 0;
  // Strip non-numeric characters (e.g. "1197cc" → 1197)
  if (typeof val === 'string') return parseInt(val.replace(/[^0-9.]/g, ''), 10) || 0;
  return Number(val) || 0;
}

const VehicleContext = createContext();

export function VehicleProvider({ children }) {
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadVehicle = async () => {
      try {
        // Check localStorage first (for guest sessions)
        const cached = localStorage.getItem('bica_selected_vehicle');
        if (cached) {
          const parsed = JSON.parse(cached);
          // Normalize fuel in case stale cache has empty/null value
          if (!parsed.fuel || parsed.fuel === 'Not Available') {
            const fuelRaw = String(parsed.fuel || parsed.fuel_type || parsed.model || '').toLowerCase();
            if (fuelRaw.includes('diesel')) parsed.fuel = 'Diesel';
            else if (fuelRaw.includes('petrol')) parsed.fuel = 'Petrol';
            else if (fuelRaw.includes('cng')) parsed.fuel = 'CNG';
            else if (fuelRaw.includes('electric')) parsed.fuel = 'Electric';
            else parsed.fuel = 'Not available';
            localStorage.setItem('bica_selected_vehicle', JSON.stringify(parsed));
          }
          setSelectedVehicle(parsed);
          setLoading(false);
          return;
        }

        // Try to get user's selected vehicle if authenticated
        const isAuth = await base44.auth.isAuthenticated();
        if (isAuth) {
          const vehicles = await base44.entities.SavedVehicle.filter({ is_selected: true });
          if (vehicles.length > 0) {
            const vehicle = vehicles[0];
            const vehicleData = {
              reg_number: safeStr(vehicle.reg_number),
              make: safeStr(vehicle.make),
              model: safeStr(vehicle.model),
              year: safeNum(vehicle.year),
              engine_cc: safeNum(vehicle.engine_cc),
              fuel: safeStr(vehicle.fuel) || 'Not available'
            };
            setSelectedVehicle(vehicleData);
            localStorage.setItem('bica_selected_vehicle', JSON.stringify(vehicleData));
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
    // Normalize vehicle data - force all fields to plain primitives
    const normalizedVehicle = {
      reg_number: safeStr(vehicle.registration || vehicle.reg || vehicle.reg_number),
      make: safeStr(vehicle.make),
      model: safeStr(vehicle.model),
      year: safeNum(vehicle.year),
      engine_cc: safeNum(vehicle.engine_cc || vehicle.engineCC),
      fuel: safeStr(vehicle.fuel_type || vehicle.fuel) || 'Not available',
      vehicle_type: vehicle.vehicle_type || vehicle.vehicleType || vehicle.type || localStorage.getItem('vehicleType') || 'car',
    };

    setSelectedVehicle(normalizedVehicle);
    localStorage.setItem('bica_selected_vehicle', JSON.stringify(normalizedVehicle));

    // Save to database if authenticated and mark all others as not selected
    try {
      const isAuth = await base44.auth.isAuthenticated();
      if (isAuth) {
        // Unselect all existing vehicles
        const allVehicles = await base44.entities.SavedVehicle.list();
        for (const v of allVehicles) {
          if (v.is_selected) {
            await base44.entities.SavedVehicle.update(v.id, { is_selected: false });
          }
        }

        // Find or create this vehicle
        const existing = await base44.entities.SavedVehicle.filter({
          reg_number: normalizedVehicle.reg_number
        });

        if (existing.length > 0) {
          await base44.entities.SavedVehicle.update(existing[0].id, {
            is_selected: true
          });
        } else {
          await base44.entities.SavedVehicle.create({
            reg_number: normalizedVehicle.reg_number,
            make: normalizedVehicle.make,
            model: normalizedVehicle.model,
            year: normalizedVehicle.year,
            engine_cc: normalizedVehicle.engine_cc,
            fuel: normalizedVehicle.fuel,
            is_selected: true
          });
        }
      }
    } catch (error) {
      console.error('Error saving vehicle:', error);
    }
  };

  const clearVehicle = async () => {
    setSelectedVehicle(null);
    localStorage.removeItem('bica_selected_vehicle');
    
    // Unselect in database if authenticated
    try {
      const isAuth = await base44.auth.isAuthenticated();
      if (isAuth) {
        const allVehicles = await base44.entities.SavedVehicle.list();
        for (const v of allVehicles) {
          if (v.is_selected) {
            await base44.entities.SavedVehicle.update(v.id, { is_selected: false });
          }
        }
      }
    } catch (error) {
      console.error('Error clearing vehicle:', error);
    }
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