import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowRight, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function VehicleRegLookup({ onVehicleFound, compact = false }) {
  const [registration, setRegistration] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const validateRegistration = (reg) => {
    const cleaned = reg.replace(/\s/g, '');
    
    // Check length (6-10 characters)
    if (cleaned.length < 6 || cleaned.length > 10) {
      return 'Please enter a valid registration number (6–10 characters, letters and numbers only).';
    }
    
    // Check only letters and numbers
    if (!/^[A-Z0-9]+$/.test(cleaned)) {
      return 'Please enter a valid registration number (6–10 characters, letters and numbers only).';
    }
    
    return null;
  };

  const detectVehicleType = (reg) => {
    const cleaned = reg.replace(/\s/g, '');
    
    // Simple heuristic: Bikes typically have shorter registration numbers in India
    // or specific patterns. This is a mock - production would use an API
    if (cleaned.length <= 8) {
      return 'bike';
    }
    return 'car';
  };

  const handleLookup = async (e) => {
    e.preventDefault();
    
    const trimmedReg = registration.trim();
    if (!trimmedReg) {
      setError('Registration number is required.');
      return;
    }

    const validationError = validateRegistration(trimmedReg);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError('');

    // Simulate API lookup - in production this would call vehicle registration API
    setTimeout(() => {
      setLoading(false);
      const cleanedReg = trimmedReg.toUpperCase().replace(/\s/g, '');
      const vehicleType = detectVehicleType(cleanedReg);
      
      // Mock vehicle data - placeholder until Car Registration API is linked
      const mockVehicle = {
        registration: cleanedReg,
        vehicle_type: vehicleType,
        make: vehicleType === 'car' ? 'Nissan' : 'Honda',
        model: vehicleType === 'car' ? 'Micra' : 'Activa',
        year: vehicleType === 'car' ? 2016 : 2020,
        engine: vehicleType === 'car' ? '999' : '110',
        fuel_type: vehicleType === 'car' ? 'Petrol' : 'petrol'
      };
      
      if (onVehicleFound) {
        onVehicleFound(mockVehicle);
      } else {
        navigate(createPageUrl('ProductListing') + `?reg=${mockVehicle.registration}&vehicle_type=${vehicleType}`);
      }
    }, 1500);
  };

  return (
    <form onSubmit={handleLookup} className={compact ? "" : "space-y-3"}>
      {/* Mobile Layout - Input + Arrow Button side by side */}
      <div className="flex gap-2 sm:hidden">
        <div className="relative flex-1">
          <div className="absolute left-0 top-0 bottom-0 w-10 bg-[#003A70] rounded-l-lg flex items-center justify-center">
            <span className="text-[#FFD100] font-bold text-xs">IND</span>
          </div>
          <Input
            type="text"
            value={registration}
            onChange={(e) => {
              const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
              setRegistration(value);
              setError('');
            }}
            placeholder="MH01AB1234"
            className="h-12 pl-12 pr-4 rounded-lg bg-[#FFD100] border-2 border-[#1A1A1A] text-[#1A1A1A] font-bold text-lg tracking-wider placeholder:text-[#1A1A1A]/50 uppercase text-center"
            maxLength={10}
            required
          />
        </div>
        <Button
          type="submit"
          disabled={loading || !registration.trim()}
          className="h-12 w-12 bg-[#003A70] hover:bg-[#002855] text-white rounded-lg flex items-center justify-center shrink-0"
        >
          {loading ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <ArrowRight className="w-6 h-6" />
          )}
        </Button>
      </div>

      {/* Tablet/Desktop Layout - Standard button below or beside */}
      <div className={`hidden sm:flex gap-2 ${compact ? "" : "flex-col sm:flex-row"}`}>
        <div className="relative flex-1">
          <div className="absolute left-0 top-0 bottom-0 w-10 bg-[#003A70] rounded-l-lg flex items-center justify-center">
            <span className="text-[#FFD100] font-bold text-xs">IND</span>
          </div>
          <Input
            type="text"
            value={registration}
            onChange={(e) => {
              const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
              setRegistration(value);
              setError('');
            }}
            placeholder="MH01AB1234"
            className="h-12 pl-12 pr-4 rounded-lg bg-[#FFD100] border-2 border-[#1A1A1A] text-[#1A1A1A] font-bold text-lg tracking-wider placeholder:text-[#1A1A1A]/50 uppercase text-center"
            maxLength={10}
            required
          />
        </div>
        <Button
          type="submit"
          disabled={loading || !registration.trim()}
          className="h-12 px-5 bg-[#003A70] hover:bg-[#002855] text-white font-semibold rounded-lg"
        >
          {loading ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : (
            <ArrowRight className="w-6 h-6" />
          )}
        </Button>
      </div>

      {error && (
        <p className="text-red-500 text-sm">{error}</p>
      )}
    </form>
  );
}