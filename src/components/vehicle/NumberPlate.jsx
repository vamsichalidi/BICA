import React from 'react';

/**
 * Renders a realistic Indian private vehicle number plate badge.
 * White background, black text, dark-blue IND strip on the left.
 */
export default function NumberPlate({ registration, className = '' }) {
  if (!registration) return null;

  return (
    <span
      className={`inline-flex items-stretch overflow-hidden rounded-md ${className}`}
      style={{
        border: '1px solid #D1D5DB',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        borderRadius: '6px',
      }}
    >
      {/* IND strip */}
      <span
        className="flex items-center justify-center px-1.5 shrink-0"
        style={{ background: '#1E3A8A', minWidth: '28px' }}
      >
        <span className="text-white font-bold text-[9px] tracking-wide leading-none">IND</span>
      </span>

      {/* Registration number */}
      <span
        className="flex items-center px-2.5 py-1 bg-white text-black font-bold tracking-widest text-sm"
        style={{ letterSpacing: '0.1em' }}
      >
        {registration}
      </span>
    </span>
  );
}