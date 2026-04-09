import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { usePullToRefresh } from '@/components/app/usePullToRefresh';
import PullToRefreshIndicator from '@/components/app/PullToRefreshIndicator';
import { base44 } from '@/api/base44Client';
import { Car, Bike, CheckCircle2, ChevronRight, Package } from 'lucide-react';
import AppHeader from '@/components/app/AppHeader';
import VehicleLookupCard from '@/components/app/VehicleLookupCard';
import { useAppVehicleType } from '@/lib/useAppVehicleType';

function ComboCard({ combo, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full bg-white rounded-2xl p-4 shadow-sm text-left active:scale-[0.98] transition-transform border border-transparent active:border-[#003A70]/10"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 pr-3">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="font-extrabold text-[#1A1A1A] text-sm">{combo.name}</span>
            {combo.badge && (
              <span className="text-[10px] bg-[#FFD100] text-[#003A70] font-extrabold px-2 py-0.5 rounded-full">
                {combo.badge}
              </span>
            )}
          </div>
          {combo.description && (
            <p className="text-xs text-gray-500 mb-2 leading-relaxed">{combo.description}</p>
          )}
          <div className="space-y-1">
            {combo.inclusions?.slice(0, 4).map((inc, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs text-gray-600">
                <CheckCircle2 size={11} color="#10B981" strokeWidth={2.5} />
                <span>{inc}</span>
              </div>
            ))}
            {(combo.inclusions?.length ?? 0) > 4 && (
              <p className="text-xs text-[#003A70] font-semibold mt-0.5">
                +{combo.inclusions.length - 4} more included
              </p>
            )}
          </div>
        </div>
        <div className="w-8 h-8 rounded-full bg-[#003A70]/8 flex items-center justify-center shrink-0 mt-0.5">
          <ChevronRight size={15} color="#003A70" />
        </div>
      </div>
    </button>
  );
}

export default function AppServices() {
  const navigate = useNavigate();
  const { vehicleType, setVehicleType } = useAppVehicleType();
  const [tab, setTab] = useState(vehicleType === 'bike' ? 'bike' : 'car');
  const qc = useQueryClient();

  const { data: carCombos = [] } = useQuery({
    queryKey: ['serviceComboConfigs-active'],
    queryFn: () => base44.entities.ServiceComboConfig.filter({ status: 'active' }),
  });

  const { data: bikeCombos = [] } = useQuery({
    queryKey: ['bikeServiceCombos-active'],
    queryFn: () => base44.entities.BikeServiceCombo.filter({ status: 'active' }),
  });

  const sortedCar  = [...carCombos].sort((a, b)  => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  const sortedBike = [...bikeCombos].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));

  const handleRefresh = async () => {
    await Promise.all([
      qc.invalidateQueries({ queryKey: ['serviceComboConfigs-active'] }),
      qc.invalidateQueries({ queryKey: ['bikeServiceCombos-active'] }),
    ]);
  };

  const { containerRef, handlers, pullDistance, isRefreshing } = usePullToRefresh(handleRefresh);

  const switchTab = (t) => { setTab(t); setVehicleType(t); };

  // When vehicle is confirmed, go straight to booking (vehicle pre-filled via localStorage)
  const handleVehicleFound = () => navigate('/app/booking');

  return (
    <div ref={containerRef} {...handlers} className="min-h-screen bg-[#F4F4F4]" style={{ position: 'relative' }}>
      <PullToRefreshIndicator pullDistance={pullDistance} isRefreshing={isRefreshing} />
      <AppHeader title="Services" showSearch />

      {/* ── Car / Bike tab toggle ── */}
      <div className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="flex bg-[#F4F4F4] rounded-2xl p-1 gap-1">
          {[
            { key: 'car',  label: 'Car Service',  Icon: Car  },
            { key: 'bike', label: 'Bike Service', Icon: Bike },
          ].map(({ key, label, Icon }) => (
            <button
              key={key}
              onClick={() => switchTab(key)}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all"
              style={{
                background: tab === key ? '#003A70' : 'transparent',
                color:      tab === key ? 'white'   : '#6B7280',
              }}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 py-5 space-y-4" style={{ width: '100%', boxSizing: 'border-box' }}>

        {/* ── Vehicle Lookup Card ── */}
        <VehicleLookupCard
          vehicleType={tab}
          onVehicleFound={handleVehicleFound}
        />

        {/* ── Plans preview (informational, tap goes to plan details) ── */}
        <div>
          <p className="text-xs font-extrabold text-[#6B6B6B] uppercase tracking-wider mb-3 px-1">Available Plans</p>
          <div className="space-y-3">
            {tab === 'car' && sortedCar.map(combo => (
              <ComboCard
                key={combo.id}
                combo={combo}
                onClick={() => navigate(`/app/plan-details?id=${combo.id}&type=car`)}
              />
            ))}
            {tab === 'bike' && sortedBike.map(combo => (
              <ComboCard
                key={combo.id}
                combo={combo}
                onClick={() => navigate(`/app/plan-details?id=${combo.id}&type=bike`)}
              />
            ))}
          </div>
        </div>

        {/* ── Book CTA ── */}
        <button
          onClick={() => navigate(`/app/booking?planType=${tab}`)}
          className="w-full bg-[#003A70] text-white font-extrabold py-4 rounded-2xl active:scale-95 transition-transform"
        >
          Book {tab === 'bike' ? 'Bike' : 'Car'} Service →
        </button>

        {/* ── Parts banner ── */}
        <button
          onClick={() => navigate('/app/categories')}
          className="w-full bg-white rounded-2xl p-4 shadow-sm flex items-center justify-between active:scale-[0.98] transition-transform border-l-4 border-[#FFD100]"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#003A70] flex items-center justify-center">
              <Package size={18} color="#FFD100" />
            </div>
            <div className="text-left">
              <p className="font-extrabold text-[#1A1A1A] text-sm">Genuine Parts Shop</p>
              <p className="text-xs text-gray-500 mt-0.5">OEM & aftermarket parts</p>
            </div>
          </div>
          <ChevronRight size={18} color="#9CA3AF" />
        </button>

      </div>
    </div>
  );
}