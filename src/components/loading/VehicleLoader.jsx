import React from 'react';

export default function VehicleLoader({ 
  vehicleType = 'car', 
  message = 'Loading your results...',
  fullScreen = true 
}) {
  const containerClass = fullScreen
    ? 'fixed inset-0 bg-[#EBEBEB] flex flex-col items-center justify-center z-50'
    : 'w-full flex flex-col items-center justify-center py-20 bg-[#EBEBEB] rounded-2xl';

  return (
    <div className={containerClass}>
      <div className="flex flex-col items-center gap-6">
        {/* Large white circle with SVG illustration */}
        <div className="w-52 h-52 rounded-full bg-white shadow-sm flex items-center justify-center">
          {vehicleType === 'bike' ? <BikeChainSVG /> : <CarBeltSVG />}
        </div>

        {/* Message pill */}
        <div className="bg-white rounded-full px-8 py-3 shadow-sm">
          <p className="text-[#1A1A1A] font-medium text-sm tracking-wide">{message}</p>
        </div>
      </div>

      <style>{`
        @keyframes spinCW  { from { transform-origin: center; transform: rotate(0deg);   } to { transform: rotate(360deg);  } }
        @keyframes spinCCW { from { transform-origin: center; transform: rotate(0deg);   } to { transform: rotate(-360deg); } }
        .spin-cw  { animation: spinCW  2.8s linear infinite; }
        .spin-ccw { animation: spinCCW 2.8s linear infinite; }
        .spin-cw2 { animation: spinCW  1.6s linear infinite; }
        .spin-ccw2{ animation: spinCCW 1.6s linear infinite; }
      `}</style>
    </div>
  );
}

/* Car: timing belt with 3 pulleys (matches reference image) */
function CarBeltSVG() {
  // Three pulley centers:
  // Large bottom-left pulley: cx=72, cy=95, r=28
  // Small top-middle pulley:  cx=108, cy=38, r=10
  // Small right pulley:       cx=152, cy=80, r=10
  return (
    <svg viewBox="0 0 200 150" width="120" height="90" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Belt outline path connecting the three pulleys tangentially */}
      <path
        d="M 80 68 L 101 44 L 140 72 L 98 122 Z"
        stroke="#003A70"
        strokeWidth="5"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Large pulley - bottom left */}
      <g style={{ transformOrigin: '72px 95px' }} className="spin-cw">
        <circle cx="72" cy="95" r="28" stroke="#003A70" strokeWidth="4" fill="white" />
        <circle cx="72" cy="95" r="8"  stroke="#003A70" strokeWidth="3" fill="white" />
        {/* spokes */}
        <line x1="72" y1="67" x2="72" y2="80" stroke="#003A70" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="72" y1="110" x2="72" y2="123" stroke="#003A70" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="44" y1="95" x2="57" y2="95" stroke="#003A70" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="87" y1="95" x2="100" y2="95" stroke="#003A70" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="52" y1="75" x2="61" y2="84" stroke="#003A70" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="83" y1="106" x2="92" y2="115" stroke="#003A70" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Small top pulley */}
      <g style={{ transformOrigin: '108px 38px' }} className="spin-ccw">
        <circle cx="108" cy="38" r="10" stroke="#003A70" strokeWidth="3.5" fill="white" />
        <circle cx="108" cy="38" r="3"  fill="#003A70" />
      </g>

      {/* Small right pulley */}
      <g style={{ transformOrigin: '152px 80px' }} className="spin-ccw">
        <circle cx="152" cy="80" r="10" stroke="#003A70" strokeWidth="3.5" fill="white" />
        <circle cx="152" cy="80" r="3"  fill="#003A70" />
      </g>
    </svg>
  );
}

/* Bike: chain drive with two sprockets */
function BikeChainSVG() {
  return (
    <svg viewBox="0 0 200 150" width="120" height="90" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Chain links */}
      {[0,1,2,3,4,5,6].map(i => (
        <rect key={i} x={58 + i*13} y="68" width="10" height="14" rx="3"
          stroke="#003A70" strokeWidth="2.5" fill="white" />
      ))}
      {[0,1,2,3,4,5,6].map(i => (
        <rect key={i} x={58 + i*13} y="68" width="10" height="14" rx="3"
          stroke="#003A70" strokeWidth="2.5" fill="white" transform="translate(0,0)" />
      ))}
      {/* Top chain row */}
      {[0,1,2,3,4,5,6].map(i => (
        <rect key={'t'+i} x={58 + i*13} y="55" width="10" height="14" rx="3"
          stroke="#003A70" strokeWidth="2.5" fill="white" />
      ))}

      {/* Large rear sprocket */}
      <g style={{ transformOrigin: '60px 75px' }} className="spin-cw">
        <circle cx="60" cy="75" r="22" stroke="#003A70" strokeWidth="3.5" fill="white" />
        <circle cx="60" cy="75" r="7"  stroke="#003A70" strokeWidth="2.5" fill="white" />
        <circle cx="60" cy="75" r="2.5" fill="#003A70" />
        {/* teeth */}
        {[0,45,90,135,180,225,270,315].map((deg, i) => {
          const rad = deg * Math.PI / 180;
          const x1 = 60 + 22 * Math.cos(rad);
          const y1 = 75 + 22 * Math.sin(rad);
          const x2 = 60 + 27 * Math.cos(rad);
          const y2 = 75 + 27 * Math.sin(rad);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#003A70" strokeWidth="3" strokeLinecap="round" />;
        })}
        {/* spokes */}
        {[0,60,120,180,240,300].map((deg, i) => {
          const rad = deg * Math.PI / 180;
          return <line key={'s'+i}
            x1={60 + 7 * Math.cos(rad)} y1={75 + 7 * Math.sin(rad)}
            x2={60 + 18 * Math.cos(rad)} y2={75 + 18 * Math.sin(rad)}
            stroke="#003A70" strokeWidth="2" strokeLinecap="round" />;
        })}
      </g>

      {/* Small front sprocket */}
      <g style={{ transformOrigin: '148px 75px' }} className="spin-ccw2">
        <circle cx="148" cy="75" r="13" stroke="#003A70" strokeWidth="3.5" fill="white" />
        <circle cx="148" cy="75" r="4"  stroke="#003A70" strokeWidth="2" fill="white" />
        <circle cx="148" cy="75" r="2" fill="#003A70" />
        {[0,60,120,180,240,300].map((deg, i) => {
          const rad = deg * Math.PI / 180;
          const x1 = 148 + 13 * Math.cos(rad);
          const y1 = 75 + 13 * Math.sin(rad);
          const x2 = 148 + 17 * Math.cos(rad);
          const y2 = 75 + 17 * Math.sin(rad);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#003A70" strokeWidth="3" strokeLinecap="round" />;
        })}
      </g>
    </svg>
  );
}