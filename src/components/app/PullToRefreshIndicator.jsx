import React from 'react';

/**
 * Renders the pull-to-refresh spinner/arrow above page content.
 * Animates based on pullDistance & isRefreshing.
 */
export default function PullToRefreshIndicator({ pullDistance, isRefreshing }) {
  const visible = pullDistance > 0 || isRefreshing;
  if (!visible) return null;

  const progress = Math.min(1, pullDistance / 70);
  const size = 28;
  const stroke = 3;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        transform: `translateY(${isRefreshing ? 16 : pullDistance - size}px)`,
        transition: isRefreshing ? 'transform 0.2s ease' : 'none',
      }}
    >
      <div
        style={{
          width: size + 16,
          height: size + 16,
          borderRadius: '50%',
          background: '#003A70',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 12px rgba(0,58,112,0.25)',
          opacity: isRefreshing ? 1 : Math.max(0.3, progress),
        }}
      >
        {isRefreshing ? (
          // Spinning ring
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ animation: 'ptr-spin 0.8s linear infinite' }}>
            <style>{`@keyframes ptr-spin { to { transform: rotate(360deg); } }`}</style>
            <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={stroke} />
            <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#FFD100" strokeWidth={stroke}
              strokeDasharray={circ} strokeDashoffset={circ * 0.25} strokeLinecap="round"
              transform={`rotate(-90 ${size/2} ${size/2})`} />
          </svg>
        ) : (
          // Progress arc
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={stroke} />
            <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#FFD100" strokeWidth={stroke}
              strokeDasharray={circ} strokeDashoffset={circ * (1 - progress)} strokeLinecap="round"
              transform={`rotate(-90 ${size/2} ${size/2})`} />
          </svg>
        )}
      </div>
    </div>
  );
}