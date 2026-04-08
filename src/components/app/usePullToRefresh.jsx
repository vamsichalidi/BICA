/**
 * usePullToRefresh
 * Attaches native-like pull-to-refresh to any scrollable element.
 * Returns { containerRef, isPulling, pullProgress, isRefreshing }
 *
 * Usage:
 *   const { containerRef, isRefreshing } = usePullToRefresh(onRefresh);
 *   <div ref={containerRef}>...</div>
 */
import { useRef, useState, useCallback } from 'react';

const THRESHOLD = 70;   // px to trigger refresh
const MAX_PULL  = 100;  // px cap on visual stretch

export function usePullToRefresh(onRefresh) {
  const containerRef = useRef(null);
  const startYRef    = useRef(null);
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const isRefreshingRef = useRef(false);

  const handleTouchStart = useCallback((e) => {
    const el = containerRef.current;
    if (!el || el.scrollTop > 0) return;
    startYRef.current = e.touches[0].clientY;
  }, []);

  const handleTouchMove = useCallback((e) => {
    if (startYRef.current === null || isRefreshingRef.current) return;
    const el = containerRef.current;
    if (!el || el.scrollTop > 0) { startYRef.current = null; return; }

    const dy = e.touches[0].clientY - startYRef.current;
    if (dy <= 0) return;

    // Use rubber-band easing: shrinks as you pull further
    const capped = Math.min(MAX_PULL, dy * 0.45);
    setPullDistance(capped);
  }, []);

  const handleTouchEnd = useCallback(async () => {
    if (pullDistance >= THRESHOLD && !isRefreshingRef.current) {
      isRefreshingRef.current = true;
      setIsRefreshing(true);
      setPullDistance(0);
      try {
        await onRefresh();
      } finally {
        isRefreshingRef.current = false;
        setIsRefreshing(false);
      }
    } else {
      setPullDistance(0);
    }
    startYRef.current = null;
  }, [pullDistance, onRefresh]);

  const handlers = { onTouchStart: handleTouchStart, onTouchMove: handleTouchMove, onTouchEnd: handleTouchEnd };

  return {
    containerRef,
    handlers,
    pullDistance,
    isRefreshing,
    pullProgress: Math.min(1, pullDistance / THRESHOLD),
  };
}