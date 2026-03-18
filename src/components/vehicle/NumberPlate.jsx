import React from 'react';

/**
 * Realistic Indian private vehicle number plate.
 * White plate, thick black border, dark-blue IND strip, bold black registration text.
 */
export default function NumberPlate({ registration, className = '' }) {
  if (!registration) return null;

  return (
    <span
      className={`inline-flex items-stretch overflow-hidden max-w-full ${className}`}
      style={{
        background: '#FFFFFF',
        border: '3.5px solid #111111',
        borderRadius: '5px',
        boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.15)',
        flexShrink: 1,
        minWidth: 0,
      }}
    >
      {/* IND strip */}
      <span
        className="flex flex-col items-center justify-center shrink-0"
        style={{
          background: '#003580',
          minWidth: '26px',
          padding: '2px 4px',
          borderRight: '2px solid #111111',
        }}
      >
        {/* Small emblem dot */}
        <span
          style={{
            width: '8px',
            height: '8px',
            background: '#FFD700',
            borderRadius: '50%',
            marginBottom: '2px',
            display: 'block',
          }}
        />
        <span
          style={{
            color: '#FFFFFF',
            fontWeight: '900',
            fontSize: '8px',
            letterSpacing: '0.05em',
            lineHeight: 1,
            fontFamily: 'Arial Black, Arial, sans-serif',
          }}
        >
          IND
        </span>
      </span>

      {/* Registration number */}
      <span
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '4px 8px',
          background: '#FFFFFF',
          color: '#000000',
          fontWeight: '900',
          fontSize: '14px',
          letterSpacing: '0.08em',
          fontFamily: '"Arial Black", "Franklin Gothic Heavy", "Impact", Arial, sans-serif',
          textTransform: 'uppercase',
          lineHeight: 1,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          minWidth: 0,
        }}
      >
        {registration}
      </span>
    </span>
  );
}