import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Search, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function VehicleRegLookup({ onVehicleFound, compact = false }) {
  const [registration, setRegistration] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!registration.trim()) return;

    setLoading(true);
    setError('');

    // Simulate API lookup - in production this would call DVLA API
    setTimeout(() => {
      setLoading(false);
      // Mock vehicle data
      const mockVehicle = {
        registration: registration.toUpperCase().replace(/\s/g, ''),
        make: 'BMW',
        model: '3 Series',
        year: 2019,
        engine: '2.0L Diesel',
        fuel_type: 'diesel'
      };
      
      if (onVehicleFound) {
        onVehicleFound(mockVehicle);
      } else {
        navigate(createPageUrl('VehicleSelection') + `?reg=${mockVehicle.registration}`);
      }
    }, 1500);
  };

  return (
    <form onSubmit={handleLookup} className={compact ? "" : "space-y-3"}>
      <div className={`flex gap-2 ${compact ? "" : "flex-col sm:flex-row"}`}>
        <div className="relative flex-1">
          <div className="absolute left-0 top-0 bottom-0 w-10 bg-[#003A70] rounded-l-lg flex items-center justify-center">
            <span className="text-[#FFD100] font-bold text-xs">IND</span>
          </div>
          <Input
            type="text"
            value={registration}
            onChange={(e) => setRegistration(e.target.value.toUpperCase())}
            placeholder="MH 01 AB 1234"
            className="h-12 pl-12 pr-4 rounded-lg bg-[#FFD100] border-2 border-[#1A1A1A] text-[#1A1A1A] font-bold text-lg tracking-wider placeholder:text-[#1A1A1A]/50 uppercase text-center"
            maxLength={8}
          />
        </div>
        <Button
          type="submit"
          disabled={loading || !registration.trim()}
          className={`${compact ? 'h-12 px-4' : 'h-12 px-6'} bg-[#003A70] hover:bg-[#002855] text-white font-semibold rounded-lg`}
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <>
              <Search className="w-5 h-5 mr-2" />
              {compact ? 'Go' : 'Find Parts'}
            </>
          )}
        </Button>
      </div>
      {error && (
        <p className="text-red-500 text-sm">{error}</p>
      )}
    </form>
  );
}