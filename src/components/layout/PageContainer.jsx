import React from 'react';

/**
 * Full-width fluid container with responsive padding.
 * Sections stretch edge-to-edge; content breathes at each breakpoint.
 * Optional max-width cap (default 1760px) for readability on ultra-wide screens.
 */
export default function PageContainer({ children, className = '', maxWidth = true }) {
  return (
    <div
      className={`
        w-full
        px-4 sm:px-8 md:px-10 lg:px-14 xl:px-16 2xl:px-20
        ${maxWidth ? 'max-w-[1760px] mx-auto' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}