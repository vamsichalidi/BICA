import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Thin animated top progress bar that plays on every route change.
 * BICA-branded yellow (#FFD100).
 */
export default function TopProgressBar() {
  const location = useLocation();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    setProgress(20);
    const t1 = setTimeout(() => setProgress(60), 100);
    const t2 = setTimeout(() => setProgress(85), 400);
    const t3 = setTimeout(() => setProgress(100), 700);
    const t4 = setTimeout(() => setVisible(false), 950);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [location.pathname]);

  if (!visible) return null;

  return (
    <div
      className="fixed top-0 left-0 z-[9999] h-[3px] transition-all duration-300 ease-out pointer-events-none"
      style={{
        width: `${progress}%`,
        background: 'linear-gradient(90deg, #FFD100, #FFE84D)',
        boxShadow: '0 0 8px rgba(255,209,0,0.6)',
        transition: progress === 100 ? 'width 0.2s ease-out, opacity 0.3s 0.2s' : 'width 0.4s ease-out',
        opacity: progress === 100 ? 0 : 1,
      }}
    />
  );
}