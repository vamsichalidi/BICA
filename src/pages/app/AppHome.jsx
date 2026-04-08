import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Car, Bike, Home, ShieldCheck, Wrench, CheckCircle2, ChevronRight, Phone, Star } from 'lucide-react';

const WHY_BICA = [
  { icon: Home,        title: 'Service at Home',         desc: 'We come to you — no garage trip needed' },
  { icon: ShieldCheck, title: 'Genuine Parts',            desc: 'OEM-grade parts with full warranty' },
  { icon: Wrench,      title: 'Pro Inspection',           desc: '50-point check by certified mechanics' },
];

const PLANS = [
  {
    id: 'basic', name: 'Basic', badge: null,
    desc: 'Essential maintenance for everyday driving',
    price: 'From ₹1,499',
    inclusions: ['Engine Oil Change', 'Oil Filter', 'Air Filter Check', 'Top-up Fluids'],
    highlight: false,
  },
  {
    id: 'smart', name: 'Smart', badge: 'Popular',
    desc: 'Complete service with safety checks',
    price: 'From ₹2,499',
    inclusions: ['All Basic +', 'Spark Plugs', 'Brake Inspection', 'Battery Check'],
    highlight: true,
  },
  {
    id: 'pro', name: 'Pro', badge: 'Best Value',
    desc: 'Full comprehensive service package',
    price: 'From ₹3,999',
    inclusions: ['All Smart +', 'AC Filter', 'Coolant Top-up', 'Wheel Alignment Check'],
    highlight: false,
  },
];

export default function AppHome() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.isAuthenticated().then(auth => {
      if (auth) base44.auth.me().then(setUser);
    });
  }, []);

  // Fetch live plan names/prices from DB
  const { data: combos = [] } = useQuery({
    queryKey: ['serviceComboConfigs-active'],
    queryFn: () => base44.entities.ServiceComboConfig.filter({ status: 'active' }),
  });

  return (
    <div className="min-h-screen bg-[#F4F4F4]">

      {/* ── Hero ── */}
      <div className="relative bg-[#003A70] overflow-hidden">
        {/* decorative circles */}
        <div className="absolute -top-10 -right-10 w-52 h-52 rounded-full bg-white/5" />
        <div className="absolute top-16 -right-6 w-32 h-32 rounded-full bg-[#FFD100]/10" />

        <div className="relative px-5 pt-10 pb-10">
          <p className="text-white/60 text-sm mb-2 font-medium">
            {user ? `Hello, ${user.full_name?.split(' ')[0]} 👋` : 'Welcome to BICA 👋'}
          </p>
          <h1 className="text-white text-[1.65rem] font-extrabold leading-snug mb-1">
            Your car & bike<br />deserve the best care.
          </h1>
          <p className="text-white/60 text-sm mb-6">Doorstep service in Vijayawada</p>

          <button
            onClick={() => navigate('/app/booking')}
            className="w-full bg-[#FFD100] text-[#003A70] font-extrabold text-base rounded-2xl py-4 active:scale-95 transition-transform shadow-lg"
          >
            Book a Service →
          </button>
        </div>
      </div>

      {/* ── Service Selection ── */}
      <div className="px-4 -mt-1 pt-5 space-y-6 pb-8">

        <div>
          <h2 className="text-[#1A1A1A] font-extrabold text-lg mb-3">What are you servicing?</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Car Service',  Icon: Car,  path: '/CarServiceCombos',  bg: '#003A70', text: 'white' },
              { label: 'Bike Service', Icon: Bike, path: '/BikeServiceCombos', bg: '#FFD100', text: '#003A70' },
            ].map(({ label, Icon, path, bg, text }) => (
              <button
                key={label}
                onClick={() => navigate(path)}
                className="rounded-2xl p-5 flex flex-col items-start gap-3 shadow-sm active:scale-95 transition-transform"
                style={{ background: bg }}
              >
                <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-white/20">
                  <Icon size={22} color={text} />
                </div>
                <div className="text-left">
                  <p className="font-extrabold text-sm" style={{ color: text }}>{label}</p>
                  <p className="text-xs mt-0.5 flex items-center gap-1" style={{ color: text, opacity: 0.7 }}>
                    View plans <ChevronRight size={11} />
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* ── Why BICA ── */}
        <div>
          <h2 className="text-[#1A1A1A] font-extrabold text-lg mb-3">Why choose BICA?</h2>
          <div className="space-y-2.5">
            {WHY_BICA.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-white rounded-2xl px-4 py-3.5 flex items-center gap-4 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-[#003A70]/10 flex items-center justify-center flex-shrink-0">
                  <Icon size={18} color="#003A70" />
                </div>
                <div>
                  <p className="font-bold text-[#1A1A1A] text-sm">{title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Plans Preview ── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[#1A1A1A] font-extrabold text-lg">Our Plans</h2>
            <button
              onClick={() => navigate('/app/services')}
              className="text-[#003A70] text-sm font-semibold flex items-center gap-1"
            >
              See all <ChevronRight size={14} />
            </button>
          </div>
          {/* Horizontal scroll */}
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
            {PLANS.map(plan => (
              <div
                key={plan.id}
                className="flex-shrink-0 w-56 rounded-2xl overflow-hidden shadow-sm"
                style={{ background: plan.highlight ? '#003A70' : 'white' }}
              >
                <div className="px-4 pt-4 pb-3">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-extrabold text-base" style={{ color: plan.highlight ? 'white' : '#1A1A1A' }}>
                      {plan.name}
                    </span>
                    {plan.badge && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFD100] text-[#003A70]">
                        {plan.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs mb-3" style={{ color: plan.highlight ? 'rgba(255,255,255,0.65)' : '#6B6B6B' }}>
                    {plan.desc}
                  </p>
                  <div className="space-y-1.5 mb-4">
                    {plan.inclusions.map(inc => (
                      <div key={inc} className="flex items-center gap-1.5">
                        <CheckCircle2 size={11} color={plan.highlight ? '#FFD100' : '#10B981'} />
                        <span className="text-xs" style={{ color: plan.highlight ? 'rgba(255,255,255,0.8)' : '#1A1A1A' }}>
                          {inc}
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="font-extrabold text-sm" style={{ color: plan.highlight ? '#FFD100' : '#003A70' }}>
                    {plan.price}
                  </p>
                </div>
                <div className="px-4 pb-4">
                  <button
                    onClick={() => navigate('/app/booking')}
                    className="w-full py-2.5 rounded-xl text-xs font-extrabold active:scale-95 transition-transform"
                    style={{
                      background: plan.highlight ? '#FFD100' : '#003A70',
                      color: plan.highlight ? '#003A70' : 'white',
                    }}
                  >
                    Book Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Contact strip ── */}
        <div className="bg-[#003A70] rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="font-bold text-white text-sm">Need help?</p>
            <p className="text-white/60 text-xs mt-0.5">Mon–Sat, 9am–8pm</p>
          </div>
          <a
            href="tel:+919999999999"
            className="flex items-center gap-2 bg-[#FFD100] text-[#003A70] text-sm font-extrabold px-4 py-2.5 rounded-xl active:scale-95 transition-transform"
          >
            <Phone size={14} /> Call Us
          </a>
        </div>

      </div>
    </div>
  );
}