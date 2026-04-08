import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Car, Bike, CheckCircle2, ChevronRight, Wrench } from 'lucide-react';
import AppHeader from '@/components/app/AppHeader';

export default function AppServices() {
  const navigate = useNavigate();

  const { data: carCombos = [] } = useQuery({
    queryKey: ['serviceComboConfigs-car'],
    queryFn: () => base44.entities.ServiceComboConfig.filter({ status: 'active' }),
  });

  const { data: bikeCombos = [] } = useQuery({
    queryKey: ['bikeServiceCombos-active'],
    queryFn: () => base44.entities.BikeServiceCombo.filter({ status: 'active' }),
  });

  const sortedCar = [...carCombos].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  const sortedBike = [...bikeCombos].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));

  return (
    <div className="min-h-screen bg-[#F5F6FA]">
      <AppHeader title="Services" />

      <div className="px-4 py-5 space-y-6">

        {/* Car Services */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <Car size={18} color="#0B3D91" />
            <h2 className="font-bold text-[#1A1A1A] text-base">Car Service Plans</h2>
          </div>
          <div className="space-y-3">
            {sortedCar.map(combo => (
              <button
                key={combo.id}
                onClick={() => navigate('/CarServiceCombos')}
                className="w-full bg-white rounded-2xl p-4 shadow-sm text-left active:scale-95 transition-transform"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-[#1A1A1A]">{combo.name}</span>
                      {combo.badge && (
                        <span className="text-xs bg-[#FFD100] text-[#0B3D91] font-bold px-2 py-0.5 rounded-full">{combo.badge}</span>
                      )}
                    </div>
                    {combo.description && (
                      <p className="text-xs text-gray-500 mb-2">{combo.description}</p>
                    )}
                    {combo.inclusions?.slice(0, 3).map((inc, i) => (
                      <div key={i} className="flex items-center gap-1.5 text-xs text-gray-600">
                        <CheckCircle2 size={12} color="#10B981" />
                        <span>{inc}</span>
                      </div>
                    ))}
                    {(combo.inclusions?.length ?? 0) > 3 && (
                      <p className="text-xs text-[#0B3D91] font-medium mt-1">+{combo.inclusions.length - 3} more included</p>
                    )}
                  </div>
                  <ChevronRight size={18} color="#9CA3AF" className="ml-3 shrink-0" />
                </div>
              </button>
            ))}
            <button
              onClick={() => navigate('/CarServiceCombos')}
              className="w-full bg-[#0B3D91] text-white font-bold py-3.5 rounded-2xl active:scale-95 transition-transform"
            >
              View Car Pricing →
            </button>
          </div>
        </section>

        {/* Bike Services */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <Bike size={18} color="#0B3D91" />
            <h2 className="font-bold text-[#1A1A1A] text-base">Bike Service Plans</h2>
          </div>
          <div className="space-y-3">
            {sortedBike.map(combo => (
              <button
                key={combo.id}
                onClick={() => navigate('/BikeServiceCombos')}
                className="w-full bg-white rounded-2xl p-4 shadow-sm text-left active:scale-95 transition-transform"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-[#1A1A1A]">{combo.name}</span>
                      {combo.badge && (
                        <span className="text-xs bg-[#FFD100] text-[#0B3D91] font-bold px-2 py-0.5 rounded-full">{combo.badge}</span>
                      )}
                    </div>
                    {combo.inclusions?.slice(0, 3).map((inc, i) => (
                      <div key={i} className="flex items-center gap-1.5 text-xs text-gray-600">
                        <CheckCircle2 size={12} color="#10B981" />
                        <span>{inc}</span>
                      </div>
                    ))}
                  </div>
                  <ChevronRight size={18} color="#9CA3AF" className="ml-3 shrink-0" />
                </div>
              </button>
            ))}
            <button
              onClick={() => navigate('/BikeServiceCombos')}
              className="w-full bg-[#0B3D91] text-white font-bold py-3.5 rounded-2xl active:scale-95 transition-transform"
            >
              View Bike Pricing →
            </button>
          </div>
        </section>

        {/* Parts */}
        <button
          onClick={() => navigate('/AllProducts')}
          className="w-full bg-white rounded-2xl p-4 shadow-sm flex items-center justify-between active:scale-95 transition-transform"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] flex items-center justify-center">
              <Wrench size={20} color="#0B3D91" />
            </div>
            <div className="text-left">
              <p className="font-bold text-[#1A1A1A] text-sm">Genuine Parts Shop</p>
              <p className="text-xs text-gray-500">OEM & aftermarket parts</p>
            </div>
          </div>
          <ChevronRight size={18} color="#9CA3AF" />
        </button>
      </div>
    </div>
  );
}