import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { normalizeMake } from '@/lib/normalizeMake';

const VehicleContext = createContext(null);

const STORAGE_KEY = 'bica_selected_vehicle';

function normalizeVehicle(raw) {
  if (!raw) return null;
  return {
    regNumber: raw.regNumber || raw.reg_number || raw.registration || raw.reg || '',
    make: normalizeMake(raw.make),
    model: raw.model || '',
    year: raw.year || null,
    fuel: raw.fuel || raw.fuel_type || raw.fuelType || null,
    engine_cc: raw.engine_cc || raw.engineCC || raw.cubic_capacity || null,
    vehicle_type: raw.vehicle_type || raw.type || 'car',
    // Preserve extra fields consumers may need
    engineCC: raw.engine_cc || raw.engineCC || null,
    reg: raw.regNumber || raw.reg_number || raw.registration || raw.reg || '',
  };
}

export function VehicleProvider({ children }) {
  const [selectedVehicle, setSelectedVehicle] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  // Persist to localStorage whenever vehicle changes
  useEffect(() => {
    if (selectedVehicle) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedVehicle));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [selectedVehicle]);

  const selectVehicle = useCallback((raw) => {
    const normalized = normalizeVehicle(raw);
    setSelectedVehicle(normalized);
    return normalized;
  }, []);

  const clearVehicle = useCallback(() => {
    setSelectedVehicle(null);
  }, []);

  // Look up a vehicle by registration number via the backend function
  // Returns a normalized vehicle object on success, throws on failure
  const lookupVehicle = useCallback(async (reg) => {
    const clean = String(reg || '').trim().toUpperCase().replace(/[\s\-]/g, '');
    if (!clean) throw new Error('MISSING_REG');

    // 1. Check DB cache
    try {
      const cached = await base44.entities.VehicleLookup.filter({ registration_normalized: clean });
      if (cached && cached.length > 0) {
        const c = cached[0];
        const fuelRaw = String(c.fuel_type || '').toLowerCase();
        const fuel =
          fuelRaw.includes('petrol') ? 'Petrol' :
          fuelRaw.includes('diesel') ? 'Diesel' :
          fuelRaw.includes('cng') ? 'CNG' :
          fuelRaw.includes('electric') ? 'Electric' :
          fuelRaw.includes('hybrid') ? 'Hybrid' :
          null;

        if (fuel) {
          return normalizeVehicle({
            regNumber: clean,
            make: c.make,
            model: c.model,
            year: c.registration_year,
            fuel,
            engine_cc: c.engine_cc,
            vehicle_type: c.vehicle_type || 'car',
          });
        }
      }
    } catch (_) { /* ignore cache errors, fall through to API */ }

    // 2. Call backend function
    const res = await base44.functions.invoke('vehicleLookup', { reg: clean });
    const data = res?.data || res;

    if (!data?.ok) {
      throw new Error(data?.reason || 'NOT_FOUND');
    }

    return normalizeVehicle({
      regNumber: data.reg || clean,
      make: data.make,
      model: data.model,
      year: data.year,
      fuel: data.fuel,
      engine_cc: data.engine_cc,
      vehicle_type: data.type || 'car',
    });
  }, []);

  // Look up and immediately select a vehicle
  const lookupAndSelect = useCallback(async (reg) => {
    const vehicle = await lookupVehicle(reg);
    setSelectedVehicle(vehicle);
    return vehicle;
  }, [lookupVehicle]);

  return (
    <VehicleContext.Provider value={{ selectedVehicle, selectVehicle, clearVehicle, lookupVehicle, lookupAndSelect }}>
      {children}
    </VehicleContext.Provider>
  );
}

export function useVehicle() {
  const ctx = useContext(VehicleContext);
  if (!ctx) throw new Error('useVehicle must be used inside VehicleProvider');
  return ctx;
}