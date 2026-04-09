import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { usePullToRefresh } from '@/components/app/usePullToRefresh';
import PullToRefreshIndicator from '@/components/app/PullToRefreshIndicator';
import { Car, Bike, Home, ShieldCheck, Wrench, CheckCircle2, ChevronRight, Phone, Settings, Zap, Lightbulb, Package, Droplets, Wind } from 'lucide-react';
import { useAppVehicleType } from '@/lib/useAppVehicleType';
import AppHeader from '@/components/app/AppHeader';

const WHY_BICA = [
  { icon: Home,        title: 'Doorstep Service',   desc: 'We come to you — no garage trip needed' },
  { icon: ShieldCheck, title: 'Genuine Parts',       desc: 'OEM-grade parts with full warranty' },
  { icon: Wrench,      title: 'Pro Inspection',      desc: '50-point check by certified mechanics' },
];

export default function AppHome() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const { setVehicleType } = useAppVehicleType();
  const qc = useQueryClient();

  useEffect(() => {
    base44.auth.isAuthenticated().then(auth => {
      if (auth) base44.auth.me().then(setUser);
    });
  }, []);

  const { data: combos = [] } = useQuery({
    queryKey: ['serviceComboConfigs-active'],
    queryFn: () => base44.entities.ServiceComboConfig.filter({ status: 'active' }),
  });

  const handleRefresh = async () => {
    await qc.invalidateQueries({ queryKey: ['serviceComboConfigs-active'] });
  };

  const { containerRef, handlers, pullDistance, isRefreshing } = usePullToRefresh(handleRefresh);

  const sortedCombos = [...combos].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));

  return (
    <div ref={containerRef} {...handlers} className="min-h-screen bg-[#F4F4F4]" style={{ position: 'relative' }}>
      <PullToRefreshIndicator pullDistance={pullDistance} isRefreshing={isRefreshing} />

      {/* ── Top Header ── */}
      <AppHeader showSearch />

      {/* ── Hero Banner ── */}
      <div className="relative bg-[#003A70] overflow-hidden">
        <div className="absolute -top-8 -right-8 w-44 h-44 rounded-full bg-white/5" />
        <div className="absolute bottom-0 -right-4 w-28 h-28 rounded-full bg-[#FFD100]/10" />
        <div className="relative px-5 pt-12 pb-8">
          <p className="text-[#FFD100] text-xs font-bold tracking-widest uppercase mb-3">
            {user ? `Hello, ${user.full_name?.split(' ')[0]} 👋` : 'BICA Auto Services'}
          </p>
          <h1 className="text-white text-2xl font-extrabold leading-tight mb-2">
            Your car & bike<br />deserve the best care.
          </h1>
          <p className="text-white/60 text-sm mb-7">Doorstep service in Vijayawada</p>
          <button
            onClick={() => navigate('/app/booking')}
            className="w-full bg-[#FFD100] text-[#003A70] font-extrabold text-base rounded-2xl py-4 active:scale-[0.97] transition-transform shadow-lg"
          >
            Book a Service →
          </button>
        </div>
      </div>

      <div className="px-4 pt-5 pb-12 space-y-6">

        {/* ── Vehicle Type Cards ── */}
        <div>
          <h2 className="text-[#1A1A1A] font-extrabold text-base mb-3">What are you servicing?</h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => { setVehicleType('car'); navigate('/app/services'); }}
              className="bg-[#003A70] rounded-2xl p-5 flex flex-col items-start gap-3 active:scale-[0.97] transition-transform shadow-sm"
            >
              <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center">
                <Car size={22} color="white" />
              </div>
              <div>
                <p className="font-extrabold text-white text-sm">Car Service</p>
                <p className="text-white/60 text-xs mt-0.5 flex items-center gap-0.5">View plans <ChevronRight size={10} /></p>
              </div>
            </button>
            <button
              onClick={() => { setVehicleType('bike'); navigate('/app/services'); }}
              className="bg-[#FFD100] rounded-2xl p-5 flex flex-col items-start gap-3 active:scale-[0.97] transition-transform shadow-sm"
            >
              <div className="w-11 h-11 rounded-xl bg-[#003A70]/20 flex items-center justify-center">
                <Bike size={22} color="#003A70" />
              </div>
              <div>
                <p className="font-extrabold text-[#003A70] text-sm">Bike Service</p>
                <p className="text-[#003A70]/60 text-xs mt-0.5 flex items-center gap-0.5">View plans <ChevronRight size={10} /></p>
              </div>
            </button>
          </div>
        </div>

        {/* ── Shop by Category ── */}
        <div>
          <h2 className="text-[#1A1A1A] font-extrabold text-base mb-3">Shop by Category</h2>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { label: 'Service Parts',           Icon: Settings,  path: '/app/products/service-parts' },
              { label: 'Service Plans',            Icon: Car,       path: '/app/services' },
              { label: 'Batteries',                Icon: Zap,       path: '/app/products/batteries' },
              { label: 'Bulbs',                    Icon: Lightbulb, path: '/app/products/bulbs' },
              { label: 'Tools',                    Icon: Wrench,    path: '/app/products/tools' },
              { label: 'Bike Accessories',         Icon: Bike,      path: '/app/products/bike-parts' },
              { label: 'Oils',                     Icon: Droplets,  path: '/app/products/oils' },
              { label: 'Bike Parts',               Icon: Wind,      path: '/app/products/bike-parts' },
              { label: 'Tyres',                    Icon: Package,   path: '/app/products/tyres' },
            ].map(({ label, Icon, path }) => (
              <button
                key={label}
                onClick={() => navigate(path)}
                className="app-card p-3 flex flex-col items-center gap-2 active:scale-[0.97] transition-transform"
              >
                <div className="w-10 h-10 rounded-xl bg-[#003A70]/8 flex items-center justify-center">
                  <Icon size={18} color="#003A70" strokeWidth={1.8} />
                </div>
                <span className="text-[11px] font-semibold text-[#1A1A1A] text-center leading-tight">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Why BICA ── */}
        <div>
          <h2 className="text-[#1A1A1A] font-extrabold text-base mb-3">Why choose BICA?</h2>
          <div className="space-y-2.5">
            {WHY_BICA.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="app-card px-4 py-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#003A70]/8 flex items-center justify-center shrink-0">
                  <Icon size={18} color="#003A70" />
                </div>
                <div>
                  <p className="font-extrabold text-[#1A1A1A] text-sm">{title}</p>
                  <p className="text-xs text-[#6B6B6B] mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Plans Preview ── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[#1A1A1A] font-extrabold text-base">Our Service Plans</h2>
            <button
              onClick={() => navigate('/app/services')}
              className="text-[#003A70] text-sm font-semibold flex items-center gap-0.5"
            >
              See all <ChevronRight size={14} />
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto -mx-4 px-4 pb-1 scrollbar-hide">
            {sortedCombos.length > 0
              ? sortedCombos.map((plan, idx) => {
                  const highlight = idx === 1;
                  return (
                    <div
                      key={plan.id}
                      className="flex-shrink-0 w-52 rounded-2xl overflow-hidden shadow-sm"
                      style={{ background: highlight ? '#003A70' : 'white' }}
                    >
                      <div className="px-4 pt-4 pb-2">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="font-extrabold text-sm" style={{ color: highlight ? 'white' : '#1A1A1A' }}>
                            {plan.name}
                          </span>
                          {plan.badge && (
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#FFD100] text-[#003A70]">
                              {plan.badge}
                            </span>
                          )}
                        </div>
                        {plan.description && (
                          <p className="text-xs mb-2.5" style={{ color: highlight ? 'rgba(255,255,255,0.6)' : '#6B6B6B' }}>
                            {plan.description}
                          </p>
                        )}
                        <div className="space-y-1.5 mb-3">
                          {(plan.inclusions || []).slice(0, 4).map((inc, i) => (
                            <div key={i} className="flex items-center gap-1.5">
                              <CheckCircle2 size={11} color={highlight ? '#FFD100' : '#10B981'} />
                              <span className="text-xs" style={{ color: highlight ? 'rgba(255,255,255,0.8)' : '#1A1A1A' }}>{inc}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="px-4 pb-4">
                        <button
                           onClick={() => navigate(`/app/plan-details?id=${plan.id}&type=car`)}
                          className="w-full py-2.5 rounded-xl text-xs font-extrabold active:scale-95 transition-transform"
                          style={{
                            background: highlight ? '#FFD100' : '#003A70',
                            color: highlight ? '#003A70' : 'white',
                          }}
                        >
                          View Plan
                        </button>
                      </div>
                    </div>
                  );
                })
              : // Fallback skeleton cards while loading
                ['Basic', 'Smart', 'Pro'].map((name, idx) => {
                  const highlight = idx === 1;
                  return (
                    <div
                      key={name}
                      className="flex-shrink-0 w-52 rounded-2xl overflow-hidden shadow-sm animate-pulse"
                      style={{ background: highlight ? '#003A70' : 'white', minHeight: 180 }}
                    />
                  );
                })}
          </div>
        </div>

        {/* ── Contact strip ── */}
        <div className="bg-[#003A70] rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="font-extrabold text-white text-sm">Need help?</p>
            <p className="text-white/60 text-xs mt-0.5">Mon–Sat, 9am–8pm</p>
          </div>
          <a
            href="tel:+918008008008"
            className="flex items-center gap-2 bg-[#FFD100] text-[#003A70] text-sm font-extrabold px-4 py-2.5 rounded-xl active:scale-95 transition-transform"
          >
            <Phone size={14} /> Call Us
          </a>
        </div>

      </div>
    </div>
  );
}