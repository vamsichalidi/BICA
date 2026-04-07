import React, { useRef, useState, useCallback } from 'react';
import { Loader2 } from 'lucide-react';

const THRESHOLD = 70; // px to pull before triggering refresh

export default function PullToRefresh({ onRefresh, children }) {
  const startY = useRef(null);
  const [pullDist, setPullDist] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const handleTouchStart = useCallback((e) => {
    // Only activate if scroll is at top
    if (window.scrollY === 0) {
      startY.current = e.touches[0].clientY;
    }
  }, []);

  const handleTouchMove = useCallback((e) => {
    if (startY.current === null || refreshing) return;
    const dy = e.touches[0].clientY - startY.current;
    if (dy > 0) {
      setPullDist(Math.min(dy * 0.5, THRESHOLD + 20));
    }
  }, [refreshing]);

  const handleTouchEnd = useCallback(async () => {
    if (pullDist >= THRESHOLD) {
      setRefreshing(true);
      setPullDist(0);
      await onRefresh();
      setRefreshing(false);
    } else {
      setPullDist(0);
    }
    startY.current = null;
  }, [pullDist, onRefresh]);

  const progress = Math.min(pullDist / THRESHOLD, 1);

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative"
    >
      {/* Pull indicator */}
      <div
        className="flex items-center justify-center overflow-hidden transition-all duration-150"
        style={{ height: refreshing ? 48 : pullDist > 0 ? pullDist : 0 }}
      >
        <div
          className="w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center"
          style={{ opacity: refreshing ? 1 : progress, transform: `scale(${0.6 + progress * 0.4})` }}
        >
          <Loader2
            className="w-4 h-4 text-[#003A70]"
            style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none', transform: `rotate(${progress * 360}deg)` }}
          />
        </div>
      </div>
      {children}
    </div>
  );
}