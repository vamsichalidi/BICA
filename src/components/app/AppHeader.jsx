import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

export default function AppHeader({ title, showBack = false, right = null }) {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 bg-[#003A70] shadow-sm">
      <div className="flex items-center h-14 px-4 gap-3">
        {showBack ? (
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-white/20 active:bg-white/30 transition-colors"
          >
            <ChevronLeft size={20} color="white" strokeWidth={2.5} />
          </button>
        ) : (
          <div className="w-9 h-9 rounded-lg bg-[#FFD100] flex items-center justify-center shrink-0">
            <span className="text-[#003A70] font-extrabold text-[10px] tracking-tight leading-none">BICA</span>
          </div>
        )}
        <span className="flex-1 font-extrabold text-white text-base truncate">
          {title || 'BICA'}
        </span>
        {right && <div className="shrink-0">{right}</div>}
      </div>
    </header>
  );
}