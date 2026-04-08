import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function AppHeader({ title = 'BICA', showBack = false, right = null }) {
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-100 px-4 h-14 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-3">
        {showBack && (
          <button onClick={() => navigate(-1)} className="p-1 -ml-1 rounded-full active:bg-gray-100">
            <ArrowLeft size={22} color="#0B3D91" />
          </button>
        )}
        <span className="text-lg font-extrabold tracking-tight" style={{ color: '#0B3D91' }}>
          {title}
        </span>
      </div>
      {right && <div>{right}</div>}
    </header>
  );
}