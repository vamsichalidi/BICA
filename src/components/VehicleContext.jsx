import React, { createContext, useContext, useState, useEffect } from 'react';

const VehicleContext = createContext();

export function VehicleProvider({ children }) {
  const [selectedVehicleId, setSelectedVehicleId] = useState(() => {
    return localStorage.getItem('selectedVehicleId') || null;
  });

  const selectVehicle = (vehicleId) => {
    setSelectedVehicleId(vehicleId);
    if (vehicleId) {
      localStorage.setItem('selectedVehicleId', vehicleId);
    } else {
      localStorage.removeItem('selectedVehicleId');
    }
  };

  const clearVehicle = () => {
    setSelectedVehicleId(null);
    localStorage.removeItem('selectedVehicleId');
  };

  return (
    <VehicleContext.Provider value={{ selectedVehicleId, selectVehicle, clearVehicle }}>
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