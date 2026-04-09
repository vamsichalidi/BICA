import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { CheckCircle2, ChevronLeft, Loader2, Home, Wrench } from 'lucide-react';
import AppHeader from '@/components/app/AppHeader';

const BLUE   = '#003A70';
const YELLOW = '#FFD100';

export default function AppPlanDetails() {
  const navigate = useNavigate();
  const params = new URLSearchParams(window.location.search);
  const id   = params.get('id');
  const type = params.get('type') || 'car'; // 'car' | 'bike'

  // Fetch all combos and find the one we need
  const { data: carCombos = [], isLoading: loadingCar } = useQuery({
    queryKey: ['serviceComboConfigs-active'],
    queryFn: () => base44.entities.ServiceComboConfig.filter({ status: 'active' }),
    enabled: type === 'car',
  });

  const { data: bikeCombos = [], isLoading: loadingBike } = useQuery({
    queryKey: ['bikeServiceCombos-active'],
    queryFn: () => base44.entities.BikeServiceCombo.filter({ status: 'active' }),
    enabled: type === 'bike',
  });

  const combos  = type === 'car' ? carCombos : bikeCombos;
  const loading = type === 'car' ? loadingCar : loadingBike;
  const plan    = combos.find(c => c.id === id);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <AppHeader title="Plan Details" />
        <div className="flex items-center justify-center py-24">
          <Loader2 size={28} className="animate-spin text-[#003A70]" />
        </div>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="min-h-screen bg-[#F4F4F4]">
        <AppHeader title="Plan Details" />
        <div className="flex flex-col items-center justify-center py-24 text-center px-6">
          <p className="text-[#6B6B6B] mb-4">Plan not found.</p>
          <button onClick={() => navigate('/app/services')} className="text-[#003A70] font-semibold underline">
            Back to Services
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F4F4]">
      <AppHeader title={plan.name} />

      <div className="px-4 py-5 space-y-4 pb-32">

        {/* Plan header card */}
        <div className="bg-[#003A70] rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-2">
            <h1 className="font-extrabold text-white text-xl">{plan.name}</h1>
            {plan.badge && (
              <span className="text-[10px] bg-[#FFD100] text-[#003A70] font-extrabold px-2.5 py-1 rounded-full">
                {plan.badge}
              </span>
            )}
          </div>
          {plan.description && (
            <p className="text-white/70 text-sm leading-relaxed">{plan.description}</p>
          )}
          {plan.warrantyDays && (
            <div className="mt-3 inline-flex items-center gap-1.5 bg-white/15 px-3 py-1.5 rounded-full">
              <CheckCircle2 size={13} color={YELLOW} />
              <span className="text-white text-xs font-semibold">{plan.warrantyDays}-day warranty</span>
            </div>
          )}
        </div>

        {/* What's included */}
        {(plan.inclusions?.length ?? 0) > 0 && (
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="font-extrabold text-[#1A1A1A] text-sm mb-3">What's Included</p>
            <div className="space-y-2.5">
              {plan.inclusions.map((inc, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 size={15} color="#10B981" className="shrink-0 mt-0.5" />
                  <span className="text-sm text-[#1A1A1A] leading-snug">{inc}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Service modes */}
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <p className="font-extrabold text-[#1A1A1A] text-sm mb-3">How We Serve You</p>
          <div className="grid grid-cols-2 gap-3">
            {(plan.serviceModeAllowed === 'home' || plan.serviceModeAllowed === 'both' || !plan.serviceModeAllowed) && (
              <div className="bg-[#003A70]/5 rounded-xl p-3 flex flex-col items-center gap-1.5 text-center">
                <Home size={20} color={BLUE} />
                <p className="text-xs font-extrabold text-[#003A70]">Home Service</p>
                <p className="text-[11px] text-gray-500">We come to you</p>
              </div>
            )}
            {(plan.serviceModeAllowed === 'garage' || plan.serviceModeAllowed === 'both' || !plan.serviceModeAllowed) && (
              <div className="bg-[#FFD100]/10 rounded-xl p-3 flex flex-col items-center gap-1.5 text-center">
                <Wrench size={20} color={BLUE} />
                <p className="text-xs font-extrabold text-[#003A70]">Garage Drop-off</p>
                <p className="text-[11px] text-gray-500">Bring to garage</p>
              </div>
            )}
          </div>
        </div>

        {/* Other plans */}
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <p className="font-extrabold text-[#1A1A1A] text-sm mb-3">Other Plans</p>
          <div className="space-y-2">
            {combos
              .filter(c => c.id !== id)
              .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99))
              .map(c => (
                <button
                  key={c.id}
                  onClick={() => navigate(`/app/plan-details?id=${c.id}&type=${type}`)}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#F4F4F4] active:scale-[0.98] transition-transform"
                >
                  <span className="text-sm font-semibold text-[#1A1A1A]">{c.name}</span>
                  {c.badge && (
                    <span className="text-[10px] bg-[#FFD100] text-[#003A70] font-extrabold px-2 py-0.5 rounded-full">
                      {c.badge}
                    </span>
                  )}
                </button>
              ))}
          </div>
        </div>

      </div>

      {/* Sticky Book CTA */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 shadow-[0_-4px_12px_rgba(0,0,0,0.08)]" style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))' }}>
        <button
          onClick={() => navigate(`/app/booking?planId=${plan.id}&planType=${type}`)}
          className="w-full bg-[#FFD100] text-[#003A70] font-extrabold py-4 rounded-2xl active:scale-[0.97] transition-transform text-base shadow-sm"
        >
          Book {plan.name} →
        </button>
      </div>
    </div>
  );
}