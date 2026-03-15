import React from 'react';
import { Settings, Bike, Wrench } from 'lucide-react';

/**
 * Full-screen professional loading screen for Car and Bike pages.
 * vehicleType: 'car' | 'bike'
 * message: string shown below icon
 */
export default function VehicleLoader({ 
  vehicleType = 'car', 
  message = 'Loading your results...',
  fullScreen = true 
}) {
  const containerClass = fullScreen
    ? 'fixed inset-0 bg-gray-100 flex flex-col items-center justify-center z-50'
    : 'w-full flex flex-col items-center justify-center py-20 bg-gray-100 rounded-2xl';

  return (
    <div className={containerClass}>
      <div className="flex flex-col items-center gap-5">
        {/* Circular icon container */}
        <div className="w-28 h-28 rounded-full bg-white shadow-md flex items-center justify-center">
          {vehicleType === 'bike' ? (
            <BikeIcon />
          ) : (
            <CarIcon />
          )}
        </div>

        {/* Animated dots progress */}
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-[#003A70]"
              style={{
                animation: `vehicleLoaderDot 1.2s ease-in-out ${i * 0.2}s infinite`,
              }}
            />
          ))}
        </div>

        {/* Message pill */}
        <div className="bg-white rounded-2xl px-7 py-3 shadow-sm">
          <p className="text-[#1A1A1A] font-medium text-sm tracking-wide">{message}</p>
        </div>
      </div>

      <style>{`
        @keyframes vehicleLoaderDot {
          0%, 80%, 100% { transform: scale(0.7); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

function CarIcon() {
  return (
    <div className="relative w-12 h-12 flex items-center justify-center">
      <Wrench
        className="w-12 h-12 text-[#003A70]"
        style={{ animation: 'carGearSpin 2.4s linear infinite' }}
      />
      <style>{`
        @keyframes carGearSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

function BikeIcon() {
  return (
    <div className="relative w-12 h-12 flex items-center justify-center">
      <Bike
        className="w-12 h-12 text-[#003A70]"
        style={{ animation: 'bikePulse 1.4s ease-in-out infinite' }}
      />
      <style>{`
        @keyframes bikePulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(0.88); opacity: 0.7; }
        }
      `}</style>
    </div>
  );
}