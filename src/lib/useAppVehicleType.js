/**
 * Lightweight hook to get/set the app-level vehicle type (car | bike).
 * Stored in localStorage as 'bica_app_vehicle_type'.
 * Separate from VehicleContext (which stores full vehicle details for bookings).
 */
import { useState, useEffect } from 'react';

const KEY = 'bica_app_vehicle_type';

export function useAppVehicleType() {
  const [vehicleType, setVehicleTypeState] = useState(
    () => localStorage.getItem(KEY) || null
  );

  // Sync across tabs
  useEffect(() => {
    const handler = (e) => {
      if (e.key === KEY) setVehicleTypeState(e.newValue);
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  const setVehicleType = (type) => {
    if (type) {
      localStorage.setItem(KEY, type);
    } else {
      localStorage.removeItem(KEY);
    }
    setVehicleTypeState(type);
  };

  return { vehicleType, setVehicleType };
}