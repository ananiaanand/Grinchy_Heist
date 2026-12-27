import { useEffect, useRef } from 'react';
import { getLogicalViewport } from '../utils/orientation';

export function ChristmasBackdrop({ density = 70 }: { density?: number }) {
  const snowCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = snowCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const initVp = getLogicalViewport();
    let width = initVp.w;
    let height = initVp.h;
    const resize = () => {
      const vp = getLogicalViewport();
      width = canvas.clientWidth || vp.w;
      height = canvas.clientHeight || vp.h;
      canvas.width = width;
      canvas.height = height;
    };
    resize();
    window.addEventListener('resize', resize);

    const flakes = Array.from({ length: density }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.5 + Math.random() * 3.2,
      speedY: 0.45 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.35 + Math.random() * 0.6,
    }));

    let animId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.y += f.speedY;
        f.phase += 0.018;
        f.x += Math.sin(f.phase) * 0.55;
        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
        ctx.fill();
      }
      animId = window.requestAnimationFrame(tick);
    };
    animId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [density]);

  return (
    <div className="xmas-backdrop-wrap" aria-hidden="true">
      <svg
        className="xmas-backdrop-svg"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="vibrantXmasSky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0e2247" />
            <stop offset="45%" stopColor="#17386b" />
            <stop offset="100%" stopColor="#28588a" />
          </linearGradient>
          <linearGradient id="auroraRibbon1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2ec4b6" stopOpacity="0.38" />
            <stop offset="50%" stopColor="#52b788" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#ffd166" stopOpacity="0.32" />
          </linearGradient>
          <linearGradient id="auroraRibbon2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ff4d6d" stopOpacity="0.22" />
            <stop offset="55%" stopColor="#4cc9f0" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#80ed99" stopOpacity="0.3" />
          </linearGradient>
          <radialGradient id="warmMoon" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff3b0" stopOpacity="1" />
            <stop offset="45%" stopColor="#ffd166" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#ffd166" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="warmLantern" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffd166" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#ffd166" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1440" height="900" fill="url(#vibrantXmasSky)" />

        {/* Northern Lights */}
        <path
          d="M0 150 Q320 40 680 140 T1440 100 L1440 260 Q1060 300 680 210 T0 245 Z"
          fill="url(#auroraRibbon1)"
        />
        <path
          d="M0 215 Q420 120 820 205 T1440 165 L1440 300 Q1020 340 620 265 T0 295 Z"
          fill="url(#auroraRibbon2)"
        />

        {/* Moon & Golden Stars */}
        <circle cx="1220" cy="145" r="150" fill="url(#warmMoon)" />
        <circle cx="1220" cy="145" r="46" fill="#fff3b0" />
        {[
          [110, 88], [240, 56], [390, 120], [540, 70], [720, 95],
          [890, 60], [1030, 110], [1350, 75], [170, 210], [970, 185],
        ].map(([x, y], idx) => (
          <circle
            key={idx}
            cx={x}
            cy={y}
            r={idx % 2 === 0 ? 3.5 : 2.3}
            fill="#FFD166"
          />
        ))}

        {/* Snowy Pine Mountains */}
        <path
          d="M0 590 L180 420 L370 570 L560 405 L780 565 L1010 390 L1240 555 L1440 450 L1440 900 L0 900 Z"
          fill="#1f4068"
        />
        {/* Snowy Hills */}
        <path
          d="M0 650 Q320 560 720 640 T1440 610 L1440 900 L0 900 Z"
          fill="#cfe6ff"
        />
        <path
          d="M0 735 Q440 675 900 740 T1440 705 L1440 900 L0 900 Z"
          fill="#ffffff"
        />

        {/* Left Cozy Christmas Cottage */}
        <g transform="translate(80, 520)">
          <rect x="20" y="55" width="165" height="115" rx="10" fill="#c1121f" stroke="#780000" strokeWidth="3" />
          <polygon points="0,65 102,0 205,65" fill="#146B45" />
          <path d="M0,65 L102,0 L205,65 Q150,76 102,65 Q50,76 0,65 Z" fill="#ffffff" />
          <rect x="142" y="10" width="22" height="36" fill="#780000" />
          {/* Warm glowing windows */}
          <rect x="44" y="88" width="38" height="38" rx="6" fill="#FFD166" stroke="#780000" strokeWidth="3" />
          <rect x="122" y="88" width="38" height="38" rx="6" fill="#FFD166" stroke="#780000" strokeWidth="3" />
          <rect x="86" y="114" width="32" height="56" rx="6" fill="#5c3310" stroke="#FFD166" strokeWidth="2.5" />
          <circle cx="102" cy="134" r="9" fill="#146B45" stroke="#D62828" strokeWidth="3" />
        </g>

        {/* Right Cozy Christmas Cottage */}
        <g transform="translate(1165, 510)">
          <rect x="20" y="58" width="175" height="120" rx="10" fill="#146B45" stroke="#0b3d26" strokeWidth="3" />
          <polygon points="0,68 108,2 215,68" fill="#D62828" />
          <path d="M0,68 L108,2 L215,68 Q160,78 108,68 Q55,78 0,68 Z" fill="#ffffff" />
          <rect x="46" y="92" width="40" height="40" rx="6" fill="#FFD166" stroke="#5c3310" strokeWidth="3" />
          <rect x="128" y="92" width="40" height="40" rx="6" fill="#FFD166" stroke="#5c3310" strokeWidth="3" />
          <rect x="92" y="122" width="32" height="56" rx="6" fill="#5c3310" stroke="#FFD166" strokeWidth="2.5" />
        </g>

        {/* Hero Decorated Christmas Trees on Left & Right */}
        {[
          [320, 560, 1.05],
          [1105, 550, 1.1],
          [40, 620, 0.8],
          [1390, 610, 0.85],
        ].map(([tx, ty, s], idx) => (
          <g key={idx} transform={`translate(${tx}, ${ty}) scale(${s})`}>
            <rect x="-10" y="125" width="20" height="32" fill="#5c3310" />
            <polygon points="0,0 -48,64 48,64" fill="#188552" />
            <polygon points="0,35 -62,102 62,102" fill="#146B45" />
            <polygon points="0,72 -74,138 74,138" fill="#0e5233" />
            {/* Star & Ornaments */}
            <text x="0" y="2" textAnchor="middle" fontSize="28">⭐</text>
            <circle cx="-18" cy="52" r="5" fill="#D62828" />
            <circle cx="20" cy="68" r="5" fill="#FFD166" />
            <circle cx="-30" cy="98" r="5.5" fill="#FFD166" />
            <circle cx="24" cy="112" r="5.5" fill="#D62828" />
            <circle cx="0" cy="120" r="5.5" fill="#BDE0FE" />
            {/* Wrapped Presents under tree */}
            <rect x="-36" y="138" width="24" height="22" rx="3" fill="#D62828" stroke="#FFD166" strokeWidth="2" />
            <rect x="14" y="140" width="22" height="20" rx="3" fill="#FFD166" stroke="#146B45" strokeWidth="2" />
          </g>
        ))}

        {/* Warm Candy-Cane Lampposts */}
        {[
          [240, 650],
          [1200, 645],
        ].map(([lx, ly], idx) => (
          <g key={idx} transform={`translate(${lx}, ${ly})`}>
            <circle cx="0" cy="-48" r="54" fill="url(#warmLantern)" />
            <rect x="-4" y="-44" width="8" height="90" rx="4" fill="#ffffff" stroke="#D62828" strokeWidth="2" />
            <circle cx="0" cy="-50" r="12" fill="#FFD166" />
          </g>
        ))}
      </svg>

      <canvas ref={snowCanvasRef} className="xmas-snow-canvas" />
    </div>
  );
}
