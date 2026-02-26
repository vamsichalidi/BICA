import React from 'react';

/**
 * Full-width outer wrapper + centered inner content container.
 * Outer: 100% wide, background transparent.
 * Inner: max-width 1440px, centered, with clamp() responsive horizontal padding.
 */
export default function PageContainer({ children, className = '' }) {
  return (
    <div className="w-full">
      <div
        className={`w-full max-w-[1440px] mx-auto ${className}`}
        style={{ paddingLeft: 'clamp(12px, 3vw, 40px)', paddingRight: 'clamp(12px, 3vw, 40px)' }}
      >
        {children}
      </div>
    </div>
  );
}