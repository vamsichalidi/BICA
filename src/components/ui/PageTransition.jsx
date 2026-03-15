import React, { useEffect, useState } from 'react';

/**
 * Wraps page content in a smooth fade-in transition.
 * Use this around the main content of any page.
 */
export default function PageTransition({ children, className = '' }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div
      className={`transition-opacity duration-300 ease-out ${visible ? 'opacity-100' : 'opacity-0'} ${className}`}
    >
      {children}
    </div>
  );
}