import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowRight, Loader2, Car, Bike } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { useVehicle } from './VehicleContext';
import { base44 } from '@/api/base44Client';

export default function VehicleRegLookup({ onVehicleFound, compact = false }) {
  const { selectVehicle } = useVehicle();
  const [registration, setRegistration] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showMobileConfirm, setShowMobileConfirm] = useState(false);
  const [pendingVehicle, setPendingVehicle] = useState(null);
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

      // Demo vehicle: AP07VS7777 returns Mahindra Thar 2025 Diesel
      const demoReg = 'AP07VS7777';
      let mockVehicle;

      if (cleanedReg === demoReg) {
        mockVehicle = {
          registration: cleanedReg,
          reg_number: cleanedReg,
          make: 'Mahindra',
          model: 'Thar',
          year: 2025,
          engine_cc: 2184,
          fuel: 'Diesel',
          fuel_type: 'Diesel'
        };
      } else {
        // Default mock data for other registrations
        const vehicleType = detectVehicleType(cleanedReg);
        mockVehicle = {
          registration: cleanedReg,
          reg_number: cleanedReg,
          make: vehicleType === 'car' ? 'Nissan' : 'Honda',
          model: vehicleType === 'car' ? 'Micra' : 'Activa',
          year: vehicleType === 'car' ? 2016 : 2020,
          engine_cc: vehicleType === 'car' ? 999 : 110,
          fuel: vehicleType === 'car' ? 'Diesel' : 'Petrol',
          fuel_type: vehicleType === 'car' ? 'Diesel' : 'Petrol'
        };
      }

      // Check if mobile (screen width < 1024px)
      const isMobile = window.innerWidth < 1024;

      if (isMobile) {
        // Show confirmation popup on mobile
        setPendingVehicle(mockVehicle);
        setShowMobileConfirm(true);
      } else {
        // Desktop: save to context and proceed
        selectVehicle(mockVehicle);
        if (onVehicleFound) {
          onVehicleFound(mockVehicle);
        } else {
          navigate(createPageUrl('ProductListing') + `?reg=${mockVehicle.registration}&vehicle_type=${mockVehicle.vehicle_type}`);
        }
      }
    }, 1500);
  };

  const handleProceed = async () => {
    setShowMobileConfirm(false);
    // Always save to VehicleContext
    await selectVehicle(pendingVehicle);
    if (onVehicleFound) {
      onVehicleFound(pendingVehicle);
    } else {
      navigate(createPageUrl('ProductListing') + `?reg=${pendingVehicle.registration}&vehicle_type=${pendingVehicle.vehicle_type}`);
    }
  };

  const handleDecline = () => {
    setShowMobileConfirm(false);
    setPendingVehicle(null);
    setRegistration('');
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

      {/* Mobile Confirmation Dialog */}
      <Dialog open={showMobileConfirm} onOpenChange={setShowMobileConfirm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">Confirm Vehicle</DialogTitle>
            <DialogDescription className="text-center">
              Please verify your vehicle details
            </DialogDescription>
          </DialogHeader>
          
          {pendingVehicle && (
            <div className="py-4">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 rounded-full bg-[#003A70]/10 flex items-center justify-center">
                  {pendingVehicle.vehicle_type === 'bike' ? (
                    <Bike className="w-8 h-8 text-[#003A70]" />
                  ) : (
                    <Car className="w-8 h-8 text-[#003A70]" />
                  )}
                </div>
              </div>
              
              <div className="space-y-4 text-center">
                {pendingVehicle.registration && (
                  <div>
                    <p className="text-xs text-[#6B6B6B] mb-1">Registration</p>
                    <div className="inline-block px-4 py-2 bg-[#FFD100] text-[#003A70] font-bold text-lg rounded">
                      {pendingVehicle.registration}
                    </div>
                  </div>
                )}
                
                <div>
                  <p className="text-xs text-[#6B6B6B] mb-1">Vehicle</p>
                  <p className="text-lg font-bold text-[#1A1A1A]">
                    {pendingVehicle.make} {pendingVehicle.model}
                  </p>
                </div>
                
                {pendingVehicle.year && (
                  <div>
                    <p className="text-xs text-[#6B6B6B] mb-1">Year</p>
                    <p className="text-base font-semibold text-[#1A1A1A]">
                      {pendingVehicle.year}
                    </p>
                  </div>
                )}
              </div>
              
              <div className="flex flex-col gap-3 mt-6">
                <Button
                  onClick={handleProceed}
                  className="h-12 bg-[#003A70] hover:bg-[#002855] text-white font-semibold text-base"
                >
                  Proceed
                </Button>
                <Button
                  onClick={handleDecline}
                  variant="outline"
                  className="h-12 border-[#003A70] text-[#003A70] font-semibold text-base"
                >
                  Decline
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </form>
  );
}