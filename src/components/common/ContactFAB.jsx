import React, { useState, useEffect, useRef } from 'react';
import { Phone, X, Wrench, MessageCircle } from 'lucide-react';
import { base44 } from '@/api/base44Client';

// ── Config — change numbers here only ────────────────────────────────────────
const BOOKING_NUMBER = '919999999999'; // WhatsApp (with country code, no +)
const SUPPORT_NUMBER = '919999999999'; // WhatsApp (with country code, no +)
const CALL_NUMBER    = '+919999999999'; // tel: link

function waLink(number, message) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

const BOOKING_MSG =
  'Hi BICA, I want to book a service.\nVehicle: \nService: \nLocation/Pin: \nPreferred date/time: ';
const SUPPORT_MSG = 'Hi BICA Support, I have a question: ';

export default function ContactFAB() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // Close on ESC
  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open]);

  const track = (eventName) => {
    base44.analytics.track({ eventName });
  };

  return (
    <div
      ref={ref}
      className="fixed z-[9999] bottom-4 right-4 md:bottom-5 md:right-5 flex flex-col items-end gap-3"
      style={{ isolation: 'isolate' }}
    >
      {/* Popup Panel */}
      <div
        className={`
          transition-all duration-200 origin-bottom-right
          ${open
            ? 'opacity-100 translate-y-0 pointer-events-auto scale-100'
            : 'opacity-0 translate-y-2 pointer-events-none scale-95'}
        `}
        role="dialog"
        aria-label="BICA Contact Options"
        aria-modal="true"
      >
        <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-[280px] sm:w-[300px] overflow-hidden">
          {/* Header */}
          <div className="bg-[#003A70] px-4 py-3 flex items-center justify-between">
            <div>
              <p className="font-bold text-white text-sm">BICA Help</p>
              <p className="text-white/60 text-xs">Fast replies on WhatsApp</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="text-white/60 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Buttons */}
          <div className="p-3 space-y-2">
            {/* Primary: Book */}
            <a
              href={waLink(BOOKING_NUMBER, BOOKING_MSG)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => { track('bica_booking_whatsapp_click'); setOpen(false); }}
              aria-label="Book Service on WhatsApp"
              className="flex items-center gap-3 w-full bg-[#003A70] text-white rounded-xl px-4 py-3 font-semibold text-sm hover:bg-[#002a55] transition-colors"
            >
              <span className="text-base">🔧</span>
              <span>Book Service Instantly</span>
            </a>

            {/* Secondary: Ask */}
            <a
              href={waLink(SUPPORT_NUMBER, SUPPORT_MSG)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => { track('bica_support_whatsapp_click'); setOpen(false); }}
              aria-label="Ask a question on WhatsApp"
              className="flex items-center gap-3 w-full bg-[#003A70]/10 text-[#003A70] rounded-xl px-4 py-3 font-semibold text-sm hover:bg-[#003A70]/20 transition-colors"
            >
              <span className="text-base">💬</span>
              <span>Ask a Question</span>
            </a>

            {/* Tertiary: Call */}
            <a
              href={`tel:${CALL_NUMBER}`}
              onClick={() => { track('bica_call_support_click'); setOpen(false); }}
              aria-label="Call Support"
              className="flex items-center gap-3 w-full border border-gray-200 text-[#6B6B6B] rounded-xl px-4 py-3 font-medium text-sm hover:bg-gray-50 transition-colors"
            >
              <span className="text-base">📞</span>
              <span>Call Support</span>
            </a>
          </div>

          {/* Footer note */}
          <p className="text-center text-[10px] text-gray-400 pb-3 px-4">
            No commitment • Quick support
          </p>
        </div>
      </div>

      {/* FAB Button */}
      <div className="relative group">
        {/* Tooltip */}
        <span className="
          hidden md:block absolute bottom-full right-0 mb-2
          bg-gray-800 text-white text-xs rounded-lg px-2.5 py-1.5 whitespace-nowrap
          opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none
        ">
          Need help? WhatsApp us
        </span>

        <button
          onClick={() => setOpen(v => !v)}
          aria-label="Contact BICA on WhatsApp"
          aria-expanded={open}
          className="
            w-[52px] h-[52px] md:w-[56px] md:h-[56px]
            rounded-full flex items-center justify-center
            shadow-lg hover:shadow-xl active:scale-95
            transition-all duration-150
            focus:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2
          "
          style={{ background: '#25D366' }}
        >
          {/* WhatsApp SVG */}
          <svg
            viewBox="0 0 24 24"
            fill="white"
            className="w-6 h-6"
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
        </button>
      </div>
    </div>
  );
}