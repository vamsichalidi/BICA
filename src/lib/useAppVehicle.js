/**
 * Persists the selected vehicle for the app (mobile) flow.
 * Stored in localStorage as 'bica_app_vehicle'.
 * Vehicle shape: { make, model, fuel, engineCC, regNumber, vehicleType }
 */
import { useState, useEffect } from 'react';

const KEY = 'bica_app_vehicle';

export function useAppVehicle() {
  const [vehicle, setVehicleState] = useState(() => {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  // Sync across tabs
  useEffect(() => {
    const handler = (e) => {
      if (e.key === KEY) {
        try { setVehicleState(e.newValue ? JSON.parse(e.newValue) : null); } catch { setVehicleState(null); }
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  const setVehicle = (v) => {
    if (v) {
      localStorage.setItem(KEY, JSON.stringify(v));
    } else {
      localStorage.removeItem(KEY);
    }
    setVehicleState(v);
  };

  const clearVehicle = () => setVehicle(null);

  return { vehicle, setVehicle, clearVehicle };
}