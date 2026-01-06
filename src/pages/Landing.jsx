import React from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Car, Bike } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Landing() {
  const navigate = useNavigate();

  const handleSelect = (vehicleType) => {
    localStorage.setItem('selectedVehicleType', vehicleType);
    navigate(createPageUrl('Home'));
  };

  return (
    <div className="min-h-screen bg-[#003A70] flex flex-col">
      {/* Header */}
      <div className="pt-12 pb-8 text-center">
        <h1 className="text-4xl font-black text-white tracking-tight">
          BICA<span className="text-[#FFD100]">.</span>
        </h1>
        <p className="text-white/70 mt-2 text-sm">Your Trusted Auto Parts Partner</p>
      </div>

      {/* Main Selection */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-12">
        <h2 className="text-white text-xl font-semibold mb-8 text-center">
          What are you shopping for?
        </h2>

        <div className="w-full max-w-sm space-y-4">
          {/* Car Option */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => handleSelect('car')}
            className="w-full bg-white rounded-2xl p-6 flex items-center gap-5 shadow-lg hover:shadow-xl transition-shadow"
          >
            <div className="w-20 h-20 rounded-xl bg-[#003A70]/10 flex items-center justify-center">
              <Car className="w-12 h-12 text-[#003A70]" />
            </div>
            <div className="text-left flex-1">
              <h3 className="text-2xl font-bold text-[#1A1A1A]">Car Parts</h3>
              <p className="text-[#6B6B6B] text-sm mt-1">
                Brakes, batteries, filters & more
              </p>
            </div>
          </motion.button>

          {/* Bike Option */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => handleSelect('bike')}
            className="w-full bg-white rounded-2xl p-6 flex items-center gap-5 shadow-lg hover:shadow-xl transition-shadow"
          >
            <div className="w-20 h-20 rounded-xl bg-[#FFD100]/20 flex items-center justify-center">
              <Bike className="w-12 h-12 text-[#003A70]" />
            </div>
            <div className="text-left flex-1">
              <h3 className="text-2xl font-bold text-[#1A1A1A]">Bike Parts</h3>
              <p className="text-[#6B6B6B] text-sm mt-1">
                Chains, tyres, accessories & more
              </p>
            </div>
          </motion.button>
        </div>
      </div>

      {/* Footer */}
      <div className="pb-8 text-center">
        <p className="text-white/50 text-xs">
          © 2024 BICA. All rights reserved.
        </p>
      </div>
    </div>
  );
}