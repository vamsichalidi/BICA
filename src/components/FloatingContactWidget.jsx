import React, { useState, useEffect, useRef } from 'react';
import { Phone, X, MessageCircle, Wrench } from 'lucide-react';
import { base44 } from '@/api/base44Client';

// ── CONFIG (change numbers here only) ──────────────────────────────────────
const BOOKING_NUMBER = '919876543210'; // WhatsApp number with country code, no +
const SUPPORT_NUMBER = '919876543210'; // Can be same as BOOKING_NUMBER
const CALL_NUMBER    = '+919876543210';
// ───────────────────────────────────────────────────────────────────────────

function waLink(number, message) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

const BOOKING_MSG = `Hi BICA, I want to book a service.
Vehicle: 
Service: 
Location/Pin: 
Preferred date/time: `;

const SUPPORT_MSG = `Hi BICA Support, I have a question: `;

export default function FloatingContactWidget() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);
  const btnRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function handler(e) {
      if (
        panelRef.current && !panelRef.current.contains(e.target) &&
        btnRef.current && !btnRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handler);
    document.addEventListener('touchstart', handler);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('touchstart', handler);
    };
  }, [open]);

  // Close on ESC
  useEffect(() => {
    function handler(e) { if (e.key === 'Escape') setOpen(false); }
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  function track(eventName) {
    try { base44.analytics.track({ eventName }); } catch (_) {}
  }

  return (
    <div
      className="flex flex-col items-end gap-3 pointer-events-none fixed right-5 bottom-5 sm:bottom-5 z-[9999]"
      style={{ bottom: undefined }}
    >
      <style>{`.fab-bottom { bottom: 84px; } @media (min-width: 640px) { .fab-bottom { bottom: 20px; } }`}</style>
      <div className="fab-bottom" style={{ position: 'fixed', right: 20, zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12 }}>
      {/* Popup panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-label="BICA Help popup"
        className="pointer-events-auto"
        style={{
          width: 'min(300px, calc(100vw - 32px)',
          transition: 'opacity 180ms ease, transform 180ms ease',
          opacity: open ? 1 : 0,
          transform: open ? 'translateY(0)' : 'translateY(12px)',
          pointerEvents: open ? 'auto' : 'none',
        }}
      >
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
          {/* Header */}
          <div className="bg-[#003A70] px-4 py-3 flex items-center justify-between">
            <div>
              <p className="text-white font-bold text-sm">BICA Help</p>
              <p className="text-white/60 text-xs">Fast replies on WhatsApp</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close help popup"
              className="text-white/60 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Buttons */}
          <div className="p-3 space-y-2">
            {/* 1) Book Service */}
            <a
              href={waLink(BOOKING_NUMBER, BOOKING_MSG)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Book Service on WhatsApp"
              onClick={() => track('bica_booking_whatsapp_click')}
              className="flex items-center gap-3 w-full bg-[#003A70] text-white rounded-xl px-4 py-3 font-semibold text-sm hover:bg-[#002855] transition-colors"
            >
              <Wrench className="w-4 h-4 shrink-0" />
              Book Service Instantly
            </a>

            {/* 2) Ask a Question */}
            <a
              href={waLink(SUPPORT_NUMBER, SUPPORT_MSG)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Ask a question on WhatsApp"
              onClick={() => track('bica_support_whatsapp_click')}
              className="flex items-center gap-3 w-full bg-[#F4F4F4] text-[#003A70] rounded-xl px-4 py-3 font-medium text-sm hover:bg-gray-200 transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              Ask a Question
            </a>

            {/* 3) Call Support */}
            <a
              href={`tel:${CALL_NUMBER}`}
              aria-label="Call BICA support"
              onClick={() => track('bica_call_support_click')}
              className="flex items-center gap-3 w-full border border-gray-200 text-[#6B6B6B] rounded-xl px-4 py-3 font-medium text-sm hover:bg-gray-50 transition-colors"
            >
              <Phone className="w-4 h-4 shrink-0" />
              Call Support
            </a>
          </div>

          {/* Footer note */}
          <p className="text-center text-xs text-gray-400 pb-3">
            No commitment • Quick support
          </p>
        </div>
      </div>

      {/* FAB */}
      <div className="pointer-events-auto relative group">
        {/* Tooltip */}
        <span
          aria-hidden="true"
          className="hidden sm:block absolute bottom-full right-0 mb-2 whitespace-nowrap bg-gray-800 text-white text-xs rounded-lg px-3 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
        >
          Need help? WhatsApp us
        </span>

        <button
          ref={btnRef}
          onClick={() => setOpen(v => !v)}
          aria-label={open ? 'Close help menu' : 'Open WhatsApp help menu'}
          aria-expanded={open}
          style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            background: '#25D366',
            border: 'none',
            boxShadow: '0 4px 20px rgba(37,211,102,0.45)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'transform 160ms ease, box-shadow 160ms ease',
          }}
          className="active:scale-95 hover:shadow-2xl sm:w-14 sm:h-14 w-[52px] h-[52px]"
        >
          {/* WhatsApp SVG */}
          <svg viewBox="0 0 32 32" width="28" height="28" fill="white" aria-hidden="true">
            <path d="M16 2C8.268 2 2 8.268 2 16c0 2.47.648 4.788 1.782 6.795L2 30l7.43-1.745A13.94 13.94 0 0 0 16 30c7.732 0 14-6.268 14-14S23.732 2 16 2zm0 25.5a11.44 11.44 0 0 1-5.84-1.6l-.42-.25-4.41 1.036 1.056-4.3-.274-.44A11.46 11.46 0 0 1 4.5 16C4.5 9.648 9.648 4.5 16 4.5S27.5 9.648 27.5 16 22.352 27.5 16 27.5zm6.29-8.47c-.345-.173-2.04-1.006-2.355-1.12-.315-.115-.544-.173-.773.173-.23.345-.888 1.12-1.088 1.35-.2.23-.4.26-.745.087-.345-.174-1.456-.537-2.773-1.71-1.025-.914-1.717-2.043-1.918-2.388-.2-.345-.021-.532.15-.704.155-.155.345-.403.518-.604.172-.2.23-.345.345-.575.114-.23.057-.432-.029-.604-.086-.173-.773-1.863-1.059-2.552-.28-.67-.563-.578-.773-.589l-.659-.011a1.264 1.264 0 0 0-.917.43c-.315.345-1.2 1.173-1.2 2.862 0 1.69 1.228 3.323 1.4 3.553.172.23 2.416 3.69 5.854 5.175.818.353 1.457.564 1.955.721.821.261 1.57.224 2.16.136.659-.098 2.04-.834 2.327-1.638.287-.805.287-1.494.201-1.638-.085-.144-.314-.23-.659-.403z"/>
          </svg>
        </button>
      </div>
    </div>
  );
}