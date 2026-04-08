import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

export default function AppHeader({ title, showBack = false, right = null }) {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
      <div className="flex items-center h-14 px-4 gap-3">
        {showBack ? (
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-[#F4F4F4] active:bg-gray-200 transition-colors"
          >
            <ChevronLeft size={20} color="#003A70" strokeWidth={2.5} />
          </button>
        ) : (
          /* BICA Logo mark */
          <div className="w-9 h-9 rounded-lg bg-[#003A70] flex items-center justify-center shrink-0">
            <span className="text-[#FFD100] font-extrabold text-xs tracking-tight">BICA</span>
          </div>
        )}

        <span className="flex-1 font-extrabold text-[#003A70] text-base tracking-tight truncate">
          {title || 'BICA'}
        </span>

        {right && <div className="shrink-0">{right}</div>}
      </div>
    </header>
  );
}