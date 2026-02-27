import React from 'react';
import { ClipboardList, Car, Phone, Home } from 'lucide-react';

const STEPS = [
  {
    icon: ClipboardList,
    title: 'Choose Service or Products',
    desc: 'Pick from service plans or browse genuine auto parts.',
  },
  {
    icon: Car,
    title: 'Share Vehicle Details',
    desc: 'Enter your registration or select your vehicle manually.',
  },
  {
    icon: Phone,
    title: 'We Confirm on Call or WhatsApp',
    desc: 'Our team verifies your booking and confirms details with you.',
  },
  {
    icon: Home,
    title: 'Service at Home / Parts Delivered',
    desc: 'We come to you or deliver genuine parts right to your door.',
  },
];

export default function HowBicaWorks() {
  return (
    <section className="bg-white py-10 sm:py-14 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F2D4D]">How BICA Works</h2>
          <p className="text-sm text-[#555] mt-2">Simple. Fast. Reliable.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={i} className="flex flex-col items-center text-center gap-3">
                <div className="relative">
                  <div className="w-14 h-14 rounded-full bg-[#EAF2FF] flex items-center justify-center">
                    <Icon className="w-6 h-6 text-[#1E5EFF]" />
                  </div>
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#FFD100] text-[#003A70] text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                </div>
                <h3 className="font-bold text-[#0F2D4D] text-sm leading-snug">{step.title}</h3>
                <p className="text-xs text-[#555] leading-relaxed">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}