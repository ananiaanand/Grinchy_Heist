import { useEffect, useRef } from 'react';
import { getLogicalViewport } from '../utils/orientation';

/**
 * High-precision studio-lit polymer clay Christmas diorama matching the reference artwork:
 * smooth marshmallow snow roofs, cocoa & terracotta sculpted houses, glowing orange hearth windows,
 * frosted ribbed clay pine trees, scalloped snow shelf, plus abundant floating ornaments, candy canes,
 * stars, bells, holly, wrapped gifts, and gentle snowfall across the deep forest-green backdrop.
 */
interface StreetVillagerSpec {
  id: string;
  minX: number;
  maxX: number;
  startX: number;
  dir: 1 | -1;
  speed: number;
  coat: string;
  scarf: string;
  hat: string;
  skin: string;
  scale: number;
  prop: 'lantern' | 'gift' | 'none';
}

const STREET_VILLAGERS: StreetVillagerSpec[] = [
  { id: 'v1', minX: 165, maxX: 545, startX: 255, dir: 1, speed: 34, coat: '#c84b36', scarf: '#f4c76b', hat: '#2c5c4a', skin: '#f6d2b5', scale: 1.0, prop: 'lantern' },
  { id: 'v2', minX: 465, maxX: 760, startX: 660, dir: -1, speed: 29, coat: '#2b5f4b', scarf: '#e05b44', hat: '#d94e34', skin: '#ecc29f', scale: 0.94, prop: 'gift' },
  { id: 'v3', minX: 640, maxX: 985, startX: 815, dir: 1, speed: 31, coat: '#8a523b', scarf: '#f6efe2', hat: '#3d6f5c', skin: '#f4cba8', scale: 0.98, prop: 'none' },
  { id: 'v4', minX: 910, maxX: 1275, startX: 1120, dir: -1, speed: 36, coat: '#d66846', scarf: '#2d5747', hat: '#f4c76b', skin: '#f8d7be', scale: 1.02, prop: 'lantern' },
  { id: 'v5', minX: 1140, maxX: 1475, startX: 1340, dir: -1, speed: 27, coat: '#1f493b', scarf: '#e9b95b', hat: '#c84b36', skin: '#dfb18d', scale: 0.92, prop: 'gift' },
  { id: 'v6', minX: 300, maxX: 720, startX: 505, dir: 1, speed: 24, coat: '#b83c2b', scarf: '#f2e6d4', hat: '#214537', skin: '#f6d2b5', scale: 0.86, prop: 'none' },
];

function drawSnowflakeCrystal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rotRad: number,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotRad);
  ctx.strokeStyle = `rgba(255, 252, 245, ${alpha})`;
  ctx.lineWidth = Math.max(1.1, radius * 0.14);
  ctx.lineCap = 'round';

  for (let i = 0; i < 6; i += 1) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius);
    // Two delicate crystalline side branches
    ctx.moveTo(0, -radius * 0.48);
    ctx.lineTo(-radius * 0.24, -radius * 0.68);
    ctx.moveTo(0, -radius * 0.48);
    ctx.lineTo(radius * 0.24, -radius * 0.68);
    ctx.moveTo(0, -radius * 0.76);
    ctx.lineTo(-radius * 0.18, -radius * 0.92);
    ctx.moveTo(0, -radius * 0.76);
    ctx.lineTo(radius * 0.18, -radius * 0.92);
    ctx.stroke();
  }
  ctx.restore();
}

export function ClayDioramaScene() {
  const snowCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const villagerGroupRefs = useRef<Array<SVGGElement | null>>([]);
  const villagerLegLRefs = useRef<Array<SVGLineElement | null>>([]);
  const villagerLegRRefs = useRef<Array<SVGLineElement | null>>([]);
  const sleighGroupRef = useRef<SVGGElement | null>(null);
  const santaArmRef = useRef<SVGLineElement | null>(null);
  const reindeerFrontRefs = useRef<Array<SVGPathElement | null>>([]);
  const reindeerBackRefs = useRef<Array<SVGPathElement | null>>([]);

  useEffect(() => {
    const canvas = snowCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const vp = getLogicalViewport();
      canvas.width = canvas.clientWidth || vp.w;
      canvas.height = canvas.clientHeight || vp.h;
    };
    resize();
    window.addEventListener('resize', resize);

    const snowDots = Array.from({ length: 105 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 1.0 + Math.random() * 2.3,
      vy: 16 + Math.random() * 26,
      vx: -9 + Math.random() * 18,
      alpha: 0.35 + Math.random() * 0.55,
    }));

    const crystals = Array.from({ length: 40 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: 5 + Math.random() * 7.5,
      vy: 22 + Math.random() * 24,
      swayAmp: 10 + Math.random() * 18,
      swayFreq: 0.7 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (-0.8 + Math.random() * 1.6),
      alpha: 0.5 + Math.random() * 0.42,
    }));

    const walkerState = STREET_VILLAGERS.map((v, idx) => ({
      x: v.startX,
      dir: v.dir,
      phase: idx * 1.3,
    }));

    const sleighSparkles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      maxLife: number;
      size: number;
    }> = [];
    let sparkleAcc = 0;

    let raf = 0;
    let last = performance.now();
    let elapsed = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Soft snow particles
      for (const f of snowDots) {
        f.y += f.vy * dt;
        f.x += f.vx * dt;
        if (f.y > canvas.height + 6) {
          f.y = -6;
          f.x = Math.random() * canvas.width;
        }
        if (f.x < -6) f.x = canvas.width + 6;
        if (f.x > canvas.width + 6) f.x = -6;

        ctx.fillStyle = `rgba(255, 249, 235, ${f.alpha})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rotating 6-branch snowflakes drifting along with the snow
      for (const s of crystals) {
        s.y += s.vy * dt;
        s.rot += s.rotSpeed * dt;
        const swayX = Math.sin(elapsed * s.swayFreq + s.phase) * s.swayAmp * dt;
        s.x += swayX;
        if (s.y > canvas.height + 16) {
          s.y = -16;
          s.x = Math.random() * canvas.width;
        }
        if (s.x < -16) s.x = canvas.width + 16;
        if (s.x > canvas.width + 16) s.x = -16;
        drawSnowflakeCrystal(ctx, s.x, s.y, s.size, s.rot, s.alpha);
      }

      // Animate cozy clay people walking along the village street in the background
      for (let i = 0; i < STREET_VILLAGERS.length; i += 1) {
        const spec = STREET_VILLAGERS[i];
        const st = walkerState[i];
        st.x += st.dir * spec.speed * dt;
        st.phase += dt * 7.2;
        if (st.x >= spec.maxX) {
          st.x = spec.maxX;
          st.dir = -1;
        } else if (st.x <= spec.minX) {
          st.x = spec.minX;
          st.dir = 1;
        }

        const bobY = Math.abs(Math.sin(st.phase)) * -2.2;
        const gEl = villagerGroupRefs.current[i];
        if (gEl) {
          gEl.setAttribute(
            'transform',
            `translate(${st.x.toFixed(1)}, ${(736 + bobY).toFixed(1)}) scale(${st.dir * spec.scale}, ${spec.scale})`
          );
        }
        const stride = Math.sin(st.phase) * 5;
        const legL = villagerLegLRefs.current[i];
        const legR = villagerLegRRefs.current[i];
        if (legL) legL.setAttribute('x2', (-3 + stride).toFixed(1));
        if (legR) legR.setAttribute('x2', (3 - stride).toFixed(1));
      }

      // ---- Animate Santa's Sleigh & Reindeers swooping all across the sky ----
      const u = elapsed * 0.28;
      const sx = 800 + Math.sin(u) * 580 + Math.sin(u * 0.5) * 90;
      const sy = 205 + Math.sin(u * 2) * 82 + Math.cos(u * 0.85) * 44;
      const dx = Math.cos(u) * 580 * 0.28 + Math.cos(u * 0.5) * 45 * 0.28;
      const dy = Math.cos(u * 2) * 164 * 0.28 - Math.sin(u * 0.85) * 37.4 * 0.28;
      const flightDir: 1 | -1 = dx >= 0 ? 1 : -1;
      const pitchDeg = Math.max(-18, Math.min(18, Math.atan2(dy, Math.max(40, Math.abs(dx))) * (180 / Math.PI) * 0.55));

      if (sleighGroupRef.current) {
        sleighGroupRef.current.setAttribute(
          'transform',
          `translate(${sx.toFixed(1)}, ${sy.toFixed(1)}) scale(${flightDir}, 1) rotate(${pitchDeg.toFixed(2)})`
        );
      }

      if (santaArmRef.current) {
        const wave = Math.sin(elapsed * 5.2) * 9;
        santaArmRef.current.setAttribute('y2', (-29 + wave * 0.45).toFixed(1));
        santaArmRef.current.setAttribute('x2', (-32 + wave * 0.35).toFixed(1));
      }

      for (let r = 0; r < 3; r += 1) {
        const gp = elapsed * 10.5 + r * 0.95;
        const frontLift = Math.sin(gp) * 6;
        const backKick = Math.sin(gp + Math.PI * 0.85) * 6;
        const fEl = reindeerFrontRefs.current[r];
        const bEl = reindeerBackRefs.current[r];
        if (fEl) {
          fEl.setAttribute(
            'd',
            `M 8,3 Q ${(11 + frontLift * 0.7).toFixed(1)},11 ${(14 + frontLift).toFixed(1)},17`
          );
        }
        if (bEl) {
          bEl.setAttribute(
            'd',
            `M -8,3 Q ${(-12 - backKick * 0.7).toFixed(1)},11 ${(-15 - backKick).toFixed(1)},17`
          );
        }
      }

      // Emit shimmering golden stardust sparks behind Santa's sleigh runners
      const sliceScale = Math.max(canvas.width / 1600, canvas.height / 900);
      const offX = (canvas.width - 1600 * sliceScale) / 2;
      const offY = (canvas.height - 900 * sliceScale) / 2;
      sparkleAcc += dt;
      if (sparkleAcc >= 0.045) {
        sparkleAcc = 0;
        const runnerScreenX = offX + (sx - flightDir * 68) * sliceScale;
        const runnerScreenY = offY + (sy + 14) * sliceScale;
        sleighSparkles.push({
          x: runnerScreenX + (-6 + Math.random() * 12),
          y: runnerScreenY + (-6 + Math.random() * 12),
          vx: -flightDir * (14 + Math.random() * 24),
          vy: 6 + Math.random() * 18,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.55,
          size: 2.2 + Math.random() * 2.8,
        });
      }

      for (let i = sleighSparkles.length - 1; i >= 0; i -= 1) {
        const sp = sleighSparkles[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sleighSparkles.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        const alpha = (1 - sp.life / sp.maxLife) * 0.9;
        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.fillStyle = `rgba(255, 224, 118, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(0, 0, sp.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const pineTrees: Array<{ x: number; y: number; h: number; w: number; tone: 'sage' | 'deep' }> = [
    { x: 118, y: 745, h: 255, w: 94, tone: 'sage' },
    { x: 192, y: 745, h: 315, w: 114, tone: 'deep' },
    { x: 315, y: 745, h: 365, w: 128, tone: 'sage' },
    { x: 405, y: 745, h: 290, w: 102, tone: 'deep' },
    { x: 540, y: 745, h: 245, w: 96, tone: 'sage' },
    { x: 642, y: 745, h: 300, w: 110, tone: 'deep' },
    { x: 752, y: 745, h: 230, w: 86, tone: 'sage' },
    { x: 878, y: 745, h: 350, w: 124, tone: 'deep' },
    { x: 968, y: 745, h: 270, w: 98, tone: 'sage' },
    { x: 1245, y: 745, h: 335, w: 122, tone: 'sage' },
    { x: 1475, y: 745, h: 210, w: 86, tone: 'deep' },
  ];

  const shelfScallops = Array.from({ length: 28 }, (_, i) => 70 + i * 54);

  return (
    <div className="clay-diorama-canvas-wrap" aria-hidden="true">
      <svg
        className="clay-diorama-svg"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="studioTeal" cx="50%" cy="38%" r="70%">
            <stop offset="0%" stopColor="#264e4a" />
            <stop offset="55%" stopColor="#183735" />
            <stop offset="100%" stopColor="#0e2221" />
          </radialGradient>

          <linearGradient id="snowClay" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fffaf2" />
            <stop offset="65%" stopColor="#f2e6d4" />
            <stop offset="100%" stopColor="#d9cab4" />
          </linearGradient>

          <linearGradient id="cocoaWall" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#855b48" />
            <stop offset="100%" stopColor="#5b3b2d" />
          </linearGradient>

          <linearGradient id="terracottaClay" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ea7456" />
            <stop offset="65%" stopColor="#cf5539" />
            <stop offset="100%" stopColor="#9e3924" />
          </linearGradient>

          <linearGradient id="creamStucco" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f6ecdc" />
            <stop offset="100%" stopColor="#d6c2a8" />
          </linearGradient>

          <linearGradient id="pineSage" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#467a64" />
            <stop offset="65%" stopColor="#2d5747" />
            <stop offset="100%" stopColor="#1b3a2e" />
          </linearGradient>

          <linearGradient id="pineDeep" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#35614f" />
            <stop offset="70%" stopColor="#1f4134" />
            <stop offset="100%" stopColor="#132921" />
          </linearGradient>

          <radialGradient id="hearthGlow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#fff7cc" />
            <stop offset="45%" stopColor="#ffb347" />
            <stop offset="100%" stopColor="#e85d1a" />
          </radialGradient>

          <radialGradient id="windowAmbient" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(255, 148, 54, 0.58)" />
            <stop offset="100%" stopColor="rgba(255, 148, 54, 0)" />
          </radialGradient>

          <radialGradient id="copperBauble" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#ffd7ba" />
            <stop offset="35%" stopColor="#e0704c" />
            <stop offset="85%" stopColor="#9c381f" />
            <stop offset="100%" stopColor="#632010" />
          </radialGradient>

          <radialGradient id="goldBauble" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#fff3c4" />
            <stop offset="40%" stopColor="#e9b95b" />
            <stop offset="85%" stopColor="#a87522" />
            <stop offset="100%" stopColor="#6e4a10" />
          </radialGradient>

          <filter id="clayShadow" x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#071413" floodOpacity="0.65" />
          </filter>
          <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#071413" floodOpacity="0.45" />
          </filter>
        </defs>

        {/* Full Evergreen Matte Backdrop */}
        <rect width="1600" height="900" fill="url(#studioTeal)" />

        {/* ---- ABUNDANT FLOATING POLYMER CLAY DECOR IN GREEN BACKGROUND ---- */}
        <g className="clay-float-slow" filter="url(#softShadow)">
          <circle cx="155" cy="145" r="32" fill="url(#copperBauble)" />
          <rect x="148" y="106" width="14" height="10" rx="3" fill="#e9b95b" />
          <path d="M155,75 L155,106" stroke="#c8a870" strokeWidth="2.5" />

          {/* Hanging ribbed clay mini tree */}
          <path d="M238,20 L238,85" stroke="#c8a870" strokeWidth="2" />
          <polygon points="238,84 198,170 278,170" fill="url(#pineSage)" />
          <polygon points="238,112 186,210 290,210" fill="url(#pineDeep)" />
          <ellipse cx="238" cy="212" rx="42" ry="12" fill="url(#terracottaClay)" />
          <circle cx="238" cy="226" r="10" fill="url(#goldBauble)" />
          <polygon points="238,68 243,79 255,79 245,86 249,97 238,90 227,97 231,86 221,79 233,79" fill="#f7c85c" />
        </g>

        <g className="clay-float-med" filter="url(#softShadow)">
          <circle cx="1370" cy="145" r="24" fill="url(#copperBauble)" />
          <circle cx="1455" cy="235" r="34" fill="url(#copperBauble)" />
          <rect x="1448" y="195" width="14" height="9" rx="3" fill="#e9b95b" />
          <circle cx="1290" cy="295" r="18" fill="url(#goldBauble)" />
          <circle cx="1518" cy="120" r="15" fill="url(#goldBauble)" />

          {/* Golden Clay Bell top-right */}
          <path d="M1230,90 C1214,90 1208,118 1198,132 L1262,132 C1252,118 1246,90 1230,90 Z" fill="url(#goldBauble)" />
          <circle cx="1230" cy="136" r="7" fill="#9c381f" />
        </g>

        <g className="clay-float-med" filter="url(#softShadow)">
          <circle cx="330" cy="275" r="21" fill="url(#goldBauble)" />
          <circle cx="485" cy="395" r="26" fill="url(#copperBauble)" />
          <circle cx="775" cy="355" r="28" fill="url(#copperBauble)" />
          <circle cx="1105" cy="325" r="22" fill="url(#goldBauble)" />

          {/* Sculpted Candy Cane floating left */}
          <g transform="translate(88, 330) rotate(-18)">
            <path d="M0,70 L0,18 A18,18 0 0,1 36,18" fill="none" stroke="#fff9ef" strokeWidth="14" strokeLinecap="round" />
            <path d="M0,70 L0,18 A18,18 0 0,1 36,18" fill="none" stroke="#d94e34" strokeWidth="13" strokeDasharray="10 10" strokeLinecap="round" />
          </g>

          {/* Floating Wrapped Clay Gift Box right side */}
          <g transform="translate(1505, 360) rotate(12)">
            <rect x="-22" y="-20" width="44" height="40" rx="8" fill="url(#terracottaClay)" />
            <rect x="-5" y="-20" width="10" height="40" fill="#f7c85c" />
            <rect x="-22" y="-5" width="44" height="10" fill="#f7c85c" />
            <circle cx="-6" cy="-24" r="6" fill="#f7c85c" />
            <circle cx="6" cy="-24" r="6" fill="#f7c85c" />
          </g>
        </g>

        {/* Sparkling Clay Stars across Green Backdrop */}
        {[
          [420, 125, 16],
          [1160, 195, 18],
          [125, 495, 14],
          [1490, 495, 16],
          [380, 390, 11],
          [1205, 385, 13],
          [245, 835, 14],
          [1355, 835, 15],
          [660, 825, 12],
          [940, 825, 13],
        ].map(([sx, sy, sr], idx) => (
          <g key={idx} transform={`translate(${sx}, ${sy})`} className="clay-star-twinkle">
            <polygon
              points={`0,-${sr} ${sr * 0.28},-${sr * 0.28} ${sr},0 ${sr * 0.28},${sr * 0.28} 0,${sr} -${sr * 0.28},${sr * 0.28} -${sr},0 -${sr * 0.28},-${sr * 0.28}`}
              fill="#fff3d1"
            />
          </g>
        ))}

        {/* Bottom Green Backdrop Festive Accents (Holly Leaves, Berries, Gingerbread, Gifts, Candy Canes, Reindeer) */}
        <g filter="url(#softShadow)">
          <g transform="translate(155, 835)">
            <ellipse cx="-26" cy="4" rx="26" ry="12" transform="rotate(-24)" fill="url(#pineSage)" />
            <ellipse cx="26" cy="4" rx="26" ry="12" transform="rotate(24)" fill="url(#pineDeep)" />
            <circle cx="-6" cy="0" r="8" fill="url(#copperBauble)" />
            <circle cx="7" cy="-3" r="8" fill="url(#copperBauble)" />
            <circle cx="1" cy="7" r="8" fill="url(#copperBauble)" />
          </g>

          <g transform="translate(425, 838) rotate(-10)">
            <circle cx="0" cy="-16" r="14" fill="#b86b3a" />
            <rect x="-22" y="-3" width="44" height="12" rx="6" fill="#b86b3a" />
            <rect x="-12" y="2" width="24" height="24" rx="8" fill="#b86b3a" />
            <circle cx="-5" cy="-18" r="2.2" fill="#fffaf2" />
            <circle cx="5" cy="-18" r="2.2" fill="#fffaf2" />
            <circle cx="0" cy="7" r="3" fill="#e0523c" />
            <circle cx="0" cy="16" r="3" fill="#3b8259" />
          </g>

          <g transform="translate(800, 836)">
            <circle cx="0" cy="0" r="20" fill="url(#copperBauble)" />
            <circle cx="-42" cy="4" r="15" fill="url(#goldBauble)" />
            <circle cx="42" cy="4" r="15" fill="url(#goldBauble)" />
          </g>

          <g transform="translate(1155, 836) rotate(8)">
            <rect x="-20" y="-18" width="40" height="36" rx="7" fill="url(#pineSage)" />
            <rect x="-4" y="-18" width="8" height="36" fill="#e9b95b" />
            <rect x="-20" y="-4" width="40" height="8" fill="#e9b95b" />
          </g>

          <g transform="translate(1445, 835)">
            <ellipse cx="-26" cy="4" rx="26" ry="12" transform="rotate(-24)" fill="url(#pineSage)" />
            <ellipse cx="26" cy="4" rx="26" ry="12" transform="rotate(24)" fill="url(#pineDeep)" />
            <circle cx="-6" cy="0" r="8" fill="url(#copperBauble)" />
            <circle cx="7" cy="-3" r="8" fill="url(#copperBauble)" />
            <circle cx="1" cy="7" r="8" fill="url(#copperBauble)" />
          </g>
        </g>

        {/* ---- SANTA RIDING HIS CLAY SLEIGH WITH REINDEERS ALL ACROSS THE SKY ---- */}
        <g
          ref={sleighGroupRef}
          transform="translate(800, 205)"
          filter="url(#clayShadow)"
        >
          {/* Harness Reins connecting Sleigh to the 3 Reindeers */}
          <path
            d="M -2,-6 Q 42,6 142,-6"
            fill="none"
            stroke="#f4c76b"
            strokeWidth="2"
            opacity="0.92"
          />
          <path
            d="M -2,-2 Q 48,10 142,-1"
            fill="none"
            stroke="#d94e34"
            strokeWidth="1.5"
            opacity="0.85"
          />

          {/* 3 Prancing Clay Reindeers (lead Rudolph with glowing red nose!) */}
          {[
            { rx: 52, ry: -2, scale: 0.92, isRudolph: false },
            { rx: 98, ry: -7, scale: 0.96, isRudolph: false },
            { rx: 146, ry: -12, scale: 1.02, isRudolph: true },
          ].map((r, idx) => (
            <g
              key={idx}
              transform={`translate(${r.rx}, ${r.ry}) scale(${r.scale})`}
            >
              {/* Animated Galloping Legs */}
              <path
                ref={(el) => {
                  reindeerBackRefs.current[idx] = el;
                }}
                d="M -8,3 Q -12,11 -15,17"
                fill="none"
                stroke="#6b4431"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
              <path
                ref={(el) => {
                  reindeerFrontRefs.current[idx] = el;
                }}
                d="M 8,3 Q 11,11 14,17"
                fill="none"
                stroke="#7d513c"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
              {/* Fluffy tail */}
              <circle cx="-15" cy="-4" r="3.4" fill="#fffaf2" />
              {/* Reindeer cocoa-clay body */}
              <ellipse cx="0" cy="0" rx="14" ry="7.5" fill="url(#cocoaWall)" />
              {/* Festive red & gold harness collar */}
              <rect x="6" y="-6" width="5" height="10" rx="2.5" fill="#d94e34" transform="rotate(-18 8 0)" />
              <circle cx="10" cy="3" r="2.2" fill="#f7c85c" />
              {/* Neck & Head */}
              <path d="M 8,-2 L 15,-14 L 22,-11 L 13,2 Z" fill="#855b48" />
              <ellipse cx="19" cy="-14" rx="7.5" ry="5.5" fill="#946752" />
              {/* Antlers */}
              <path
                d="M 15,-18 L 12,-28 M 14,-23 L 18,-26 M 17,-18 L 21,-27"
                fill="none"
                stroke="#e9b95b"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              {/* Eye */}
              <circle cx="20" cy="-15.5" r="1.3" fill="#2c1d18" />
              {/* Nose (Rudolph shines bright glowing crimson!) */}
              {r.isRudolph ? (
                <>
                  <circle cx="27" cy="-13.5" r="6.5" fill="rgba(255, 72, 72, 0.45)" />
                  <circle cx="27" cy="-13.5" r="3.2" fill="#ff3b3b" />
                </>
              ) : (
                <circle cx="26.5" cy="-13.5" r="2.1" fill="#3a2319" />
              )}
            </g>
          ))}

          {/* Golden Curled Sleigh Runners */}
          <path
            d="M -72,16 L 4,16 Q 18,16 22,2 Q 20,-2 15,2 Q 12,11 2,11 L -68,11"
            fill="none"
            stroke="#f7c85c"
            strokeWidth="4.4"
            strokeLinecap="round"
          />
          <line x1="-54" y1="6" x2="-54" y2="14" stroke="#f7c85c" strokeWidth="3.5" />
          <line x1="-18" y1="6" x2="-18" y2="14" stroke="#f7c85c" strokeWidth="3.5" />

          {/* Stacked Clay Gifts in Back of Sleigh */}
          <g transform="translate(-54, -14)">
            <rect x="-12" y="-12" width="18" height="18" rx="4" fill="url(#pineSage)" />
            <rect x="-5" y="-12" width="4" height="18" fill="#f7c85c" />
            <rect x="-12" y="-5" width="18" height="4" fill="#f7c85c" />
            <rect x="-2" y="-18" width="15" height="15" rx="3.5" fill="url(#goldBauble)" transform="rotate(-12)" />
          </g>

          {/* Santa Claus sitting warmly in sleigh */}
          <g transform="translate(-20, -10)">
            {/* Red Suit Torso & Gold Buckle Belt */}
            <path d="M -16,8 Q -18,-18 0,-20 Q 16,-18 14,8 Z" fill="url(#terracottaClay)" />
            <rect x="-15" y="-5" width="29" height="4.5" rx="2" fill="#2c1d18" />
            <rect x="-2" y="-6" width="7" height="6.5" rx="1.5" fill="#f7c85c" />
            {/* Waving Santa Arm */}
            <line
              ref={santaArmRef}
              x1="-10"
              y1="-14"
              x2="-30"
              y2="-28"
              stroke="#cf5539"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            <circle cx="-31" cy="-29" r="3.6" fill="#fffaf2" />
            {/* Rosy Face & Fluffy White Beard */}
            <circle cx="1" cy="-27" r="9.5" fill="#f8d2b6" />
            <path d="M -9,-25 Q 1,-12 11,-25 Q 8,-14 1,-11 Q -6,-14 -9,-25 Z" fill="#fffaf2" />
            <circle cx="4.5" cy="-28.5" r="1.4" fill="#2c1d18" />
            <circle cx="6.5" cy="-25.5" r="2.2" fill="#ea6a58" />
            {/* Red Santa Hat & Pom-Pom */}
            <path d="M -9,-32 Q 1,-49 11,-32 Z" fill="#d94e34" />
            <rect x="-10" y="-34" width="21" height="5" rx="2.5" fill="#fffaf2" />
            <circle cx="-11" cy="-37" r="4" fill="#fffaf2" />
          </g>

          {/* Sculpted Crimson & Gold Sleigh Body */}
          <path
            d="M -72,-14 C -68,-14 -64,-28 -54,-28 L -42,-28 L -40,-8 L -10,-8 Q 8,-8 14,-20 L 20,-18 Q 16,8 -4,8 L -64,8 Q -74,8 -72,-14 Z"
            fill="url(#terracottaClay)"
            stroke="#f7c85c"
            strokeWidth="2.5"
          />
          <circle cx="-30" cy="-1" r="3.2" fill="#f7c85c" />
        </g>

        {/* ---- SCULPTED POLYMER CLAY PINE FOREST ON SHELF ---- */}
        <g filter="url(#clayShadow)">
          {pineTrees.map((tr, i) => {
            const fillId = tr.tone === 'sage' ? 'url(#pineSage)' : 'url(#pineDeep)';
            const tiers = 5;
            return (
              <g key={i}>
                {Array.from({ length: tiers }, (_, t) => {
                  const ratio = t / tiers;
                  const tyBottom = tr.y - t * (tr.h * 0.16);
                  const tyTop = tyBottom - tr.h * 0.34;
                  const hw = (tr.w * (1 - ratio * 0.68)) / 2;
                  return (
                    <g key={t}>
                      <path
                        d={`M ${tr.x},${tyTop} Q ${tr.x + hw * 0.9},${tyBottom - 8} ${tr.x + hw},${tyBottom} Q ${tr.x},${tyBottom + 9} ${tr.x - hw},${tyBottom} Q ${tr.x - hw * 0.9},${tyBottom - 8} ${tr.x},${tyTop} Z`}
                        fill={fillId}
                      />
                      <path
                        d={`M ${tr.x - hw * 0.78},${tyBottom - 4} Q ${tr.x},${tyBottom + 7} ${tr.x + hw * 0.78},${tyBottom - 4}`}
                        fill="none"
                        stroke="#f6efe2"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                        opacity="0.72"
                      />
                    </g>
                  );
                })}
              </g>
            );
          })}
        </g>

        {/* ---- LEFT SCULPTED COCOA-CLAY COTTAGE ---- */}
        <g filter="url(#clayShadow)">
          <rect x="268" y="538" width="24" height="65" rx="4" fill="url(#terracottaClay)" />
          <rect x="264" y="532" width="32" height="10" rx="4" fill="url(#snowClay)" />
          <rect x="448" y="556" width="22" height="58" rx="4" fill="url(#terracottaClay)" />
          <rect x="444" y="550" width="30" height="9" rx="4" fill="url(#snowClay)" />

          <rect x="208" y="616" width="268" height="130" rx="12" fill="url(#cocoaWall)" />

          <ellipse cx="268" cy="690" rx="48" ry="44" fill="url(#windowAmbient)" />
          <ellipse cx="408" cy="686" rx="54" ry="44" fill="url(#windowAmbient)" />

          <g>
            <rect x="244" y="666" width="48" height="52" rx="5" fill="#eadbc6" />
            <rect x="249" y="671" width="38" height="42" rx="3" fill="url(#hearthGlow)" />
            <line x1="268" y1="671" x2="268" y2="713" stroke="#5b3b2d" strokeWidth="3.5" />
            <line x1="249" y1="692" x2="287" y2="692" stroke="#5b3b2d" strokeWidth="3.5" />

            <rect x="372" y="656" width="76" height="58" rx="5" fill="#eadbc6" />
            <rect x="377" y="661" width="66" height="48" rx="3" fill="url(#hearthGlow)" />
            <line x1="399" y1="661" x2="399" y2="709" stroke="#5b3b2d" strokeWidth="3.5" />
            <line x1="421" y1="661" x2="421" y2="709" stroke="#5b3b2d" strokeWidth="3.5" />
            <line x1="377" y1="685" x2="443" y2="685" stroke="#5b3b2d" strokeWidth="3.5" />
          </g>

          <rect x="308" y="658" width="48" height="88" rx="10" fill="#8b5e3c" />
          <rect x="315" y="665" width="34" height="78" rx="6" fill="#634028" />
          <circle cx="342" cy="706" r="3.5" fill="#f4c76b" />

          <path
            d="M 186,635 C 184,605 225,585 268,572 L 325,535 C 345,522 365,522 385,535 L 486,595 C 504,606 504,634 486,640 C 470,645 462,625 446,636 C 430,647 418,626 402,638 C 384,650 370,626 350,636 C 328,646 312,622 292,636 C 272,649 256,625 236,638 C 216,650 188,655 186,635 Z"
            fill="url(#snowClay)"
          />

          <path d="M 308,608 L 308,572 L 336,548 L 364,572 L 364,608 Z" fill="url(#creamStucco)" />
          <path d="M 296,576 Q 336,530 376,576" fill="none" stroke="url(#snowClay)" strokeWidth="13" strokeLinecap="round" />
          <rect x="323" y="576" width="26" height="24" rx="3" fill="url(#hearthGlow)" />
          <line x1="336" y1="576" x2="336" y2="600" stroke="#5b3b2d" strokeWidth="2.5" />
        </g>

        {/* ---- CENTER LITTLE CLAY CABIN ---- */}
        <g filter="url(#clayShadow)">
          <rect x="758" y="655" width="94" height="90" rx="8" fill="url(#cocoaWall)" />
          <path d="M 744,662 L 805,595 L 866,662 Z" fill="url(#terracottaClay)" />
          <path d="M 744,662 L 805,595 L 866,662" fill="none" stroke="url(#snowClay)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="786" y="688" width="38" height="40" rx="4" fill="url(#hearthGlow)" />
          <line x1="805" y1="688" x2="805" y2="728" stroke="#5b3b2d" strokeWidth="2.5" />
        </g>

        {/* ---- RIGHT GRAND CORAL-TERRACOTTA STEEPLE MANOR & TOYSHOP ---- */}
        <g filter="url(#clayShadow)">
          <rect x="975" y="510" width="26" height="65" rx="4" fill="url(#terracottaClay)" />
          <rect x="971" y="504" width="34" height="9" rx="4" fill="url(#snowClay)" />

          <rect x="955" y="566" width="460" height="180" rx="12" fill="url(#creamStucco)" />
          <rect x="955" y="616" width="305" height="130" rx="8" fill="url(#terracottaClay)" />

          <ellipse cx="1065" cy="692" rx="64" ry="50" fill="url(#windowAmbient)" />
          <ellipse cx="1325" cy="690" rx="60" ry="52" fill="url(#windowAmbient)" />

          <rect x="1025" y="655" width="84" height="72" rx="6" fill="#eadbc6" />
          <rect x="1031" y="661" width="72" height="60" rx="3" fill="url(#hearthGlow)" />
          <line x1="1055" y1="661" x2="1055" y2="721" stroke="#5b3b2d" strokeWidth="3.5" />
          <line x1="1079" y1="661" x2="1079" y2="721" stroke="#5b3b2d" strokeWidth="3.5" />
          <line x1="1031" y1="691" x2="1103" y2="691" stroke="#5b3b2d" strokeWidth="3.5" />

          <rect x="1142" y="658" width="72" height="68" rx="6" fill="#eadbc6" />
          <rect x="1148" y="664" width="60" height="56" rx="3" fill="url(#hearthGlow)" />
          <line x1="1178" y1="664" x2="1178" y2="720" stroke="#5b3b2d" strokeWidth="3.5" />

          <rect x="1285" y="652" width="76" height="94" rx="8" fill="#eadbc6" />
          <rect x="1293" y="660" width="60" height="82" rx="5" fill="url(#hearthGlow)" />
          <line x1="1323" y1="660" x2="1323" y2="742" stroke="#5b3b2d" strokeWidth="4" />
          <line x1="1293" y1="698" x2="1353" y2="698" stroke="#5b3b2d" strokeWidth="4" />

          <path d="M 1012,624 L 1120,624 L 1130,648 L 1002,648 Z" fill="url(#terracottaClay)" />
          <path d="M 1134,624 L 1226,624 L 1236,648 L 1126,648 Z" fill="url(#pineSage)" />
          <path d="M 1272,622 L 1378,622 L 1388,644 L 1262,644 Z" fill="url(#terracottaClay)" />

          <path
            d="M 932,576 C 928,546 955,522 985,522 L 1245,522 C 1270,522 1280,560 1265,576 C 1245,590 1230,568 1210,582 C 1188,596 1170,568 1148,582 C 1124,596 1106,568 1084,582 C 1060,596 1042,568 1020,582 C 995,598 940,596 932,576 Z"
            fill="url(#snowClay)"
          />

          {[1020, 1142].map((dx) => (
            <g key={dx}>
              <rect x={dx} y="510" width="42" height="44" rx="4" fill="url(#terracottaClay)" />
              <path d={`M ${dx - 6},514 L ${dx + 21},488 L ${dx + 48},514 Z`} fill="url(#snowClay)" />
              <rect x={dx + 12} y="520" width="18" height="22" rx="3" fill="url(#hearthGlow)" />
            </g>
          ))}

          <rect x="1256" y="476" width="134" height="148" rx="10" fill="url(#creamStucco)" />
          <path d="M 1296,554 A 27,27 0 0,1 1350,554 L 1350,588 L 1296,588 Z" fill="url(#cocoaWall)" />
          <path
            d="M 1228,530 Q 1295,430 1323,300 Q 1351,430 1418,530 Q 1385,546 1360,524 Q 1323,552 1286,524 Q 1260,546 1228,530 Z"
            fill="url(#terracottaClay)"
          />
          <path
            d="M 1225,526 Q 1272,462 1298,395 Q 1323,440 1348,395 Q 1374,462 1421,526 Q 1390,544 1360,520 Q 1323,550 1286,520 Q 1255,544 1225,526 Z"
            fill="url(#snowClay)"
          />
          <circle cx="1323" cy="292" r="8" fill="url(#goldBauble)" />
          <polygon points="1323,262 1328,284 1318,284" fill="url(#goldBauble)" />

          <g transform="translate(940, 706)">
            <path d="M 0,24 L 68,24 Q 84,24 88,8 L 80,6 Q 76,18 66,18 L 8,18 L 4,-4 L -12,-4 L -6,24 Z" fill="url(#terracottaClay)" />
            <rect x="20" y="-2" width="24" height="20" rx="4" fill="url(#goldBauble)" />
            <path d="M -8,34 L 78,34 Q 90,34 94,24" fill="none" stroke="#855b48" strokeWidth="4.5" strokeLinecap="round" />
          </g>
          <g transform="translate(1110, 708)">
            <rect x="0" y="0" width="58" height="22" rx="5" fill="url(#cocoaWall)" />
            <circle cx="12" cy="26" r="11" fill="none" stroke="#855b48" strokeWidth="4" />
            <circle cx="46" cy="26" r="11" fill="none" stroke="#855b48" strokeWidth="4" />
          </g>
        </g>

        {/* ---- SCALLOPED CREAM-WHITE SNOWY CLAY SHELF BASE ---- */}
        <g filter="url(#clayShadow)">
          <rect x="64" y="732" width="1472" height="32" rx="14" fill="url(#snowClay)" />
          {shelfScallops.map((sx, idx) => (
            <circle
              key={idx}
              cx={sx}
              cy="764"
              r={idx % 2 === 0 ? 29 : 25}
              fill="url(#snowClay)"
            />
          ))}
        </g>

        {/* ---- WARM VILLAGE STREET LANTERNS & ANIMATED WALKING PEOPLE ---- */}
        <g filter="url(#softShadow)">
          {[180, 520, 710, 895, 1442].map((lx) => (
            <g key={lx} transform={`translate(${lx}, 734)`}>
              <rect x="-2.5" y="-58" width="5" height="58" rx="2" fill="#3a2921" />
              <ellipse cx="0" cy="-64" rx="18" ry="18" fill="url(#windowAmbient)" />
              <rect x="-6" y="-71" width="12" height="14" rx="3" fill="url(#hearthGlow)" stroke="#3a2921" strokeWidth="2" />
              <path d="M -8,-71 L 0,-79 L 8,-71 Z" fill="#3a2921" />
            </g>
          ))}

          {STREET_VILLAGERS.map((v, i) => (
            <g
              key={v.id}
              ref={(el) => {
                villagerGroupRefs.current[i] = el;
              }}
              transform={`translate(${v.startX}, 736) scale(${v.dir * v.scale}, ${v.scale})`}
            >
              {/* Soft snow shadow */}
              <ellipse cx="0" cy="2" rx="11" ry="3.5" fill="rgba(7, 20, 19, 0.3)" />
              {/* Walking legs */}
              <line
                ref={(el) => {
                  villagerLegLRefs.current[i] = el;
                }}
                x1="-3"
                y1="-14"
                x2="-5"
                y2="0"
                stroke="#38251d"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              <line
                ref={(el) => {
                  villagerLegRRefs.current[i] = el;
                }}
                x1="3"
                y1="-14"
                x2="5"
                y2="0"
                stroke="#291a14"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              {/* Cozy winter clay coat */}
              <path d="M -9,-34 Q 0,-37 9,-34 L 11,-12 Q 0,-9 -11,-12 Z" fill={v.coat} />
              {/* Scarf */}
              <rect x="-7.5" y="-36" width="15" height="5.5" rx="2.5" fill={v.scarf} />
              <rect x="2" y="-34" width="4.2" height="10" rx="2" fill={v.scarf} />
              {/* Head */}
              <circle cx="0" cy="-43" r="8" fill={v.skin} />
              <circle cx="3" cy="-44" r="1.3" fill="#2c1d18" />
              <circle cx="4.5" cy="-41.2" r="1.8" fill="#ea7e6b" opacity="0.7" />
              {/* Knit winter hat & pom-pom */}
              <path d="M -8.5,-46 Q 0,-59 8.5,-46 Z" fill={v.hat} />
              <rect x="-9" y="-48" width="18" height="4" rx="2" fill="#fffaf2" />
              <circle cx="-1" cy="-56" r="3" fill="#fffaf2" />
              {/* Hand prop (lantern or gift) */}
              {v.prop === 'lantern' && (
                <g transform="translate(11, -24)">
                  <line x1="-3" y1="-3" x2="0" y2="2" stroke="#3a2921" strokeWidth="1.8" />
                  <circle cx="0" cy="7" r="9" fill="url(#windowAmbient)" />
                  <rect x="-3.5" y="3" width="7" height="8" rx="2" fill="url(#hearthGlow)" stroke="#3a2921" strokeWidth="1.2" />
                </g>
              )}
              {v.prop === 'gift' && (
                <g transform="translate(10, -25)">
                  <rect x="-5" y="-5" width="10" height="10" rx="2" fill="#f4c76b" />
                  <rect x="-1.2" y="-5" width="2.4" height="10" fill="#c92a2a" />
                  <rect x="-5" y="-1.2" width="10" height="2.4" fill="#c92a2a" />
                </g>
              )}
            </g>
          ))}
        </g>
      </svg>

      <canvas ref={snowCanvasRef} className="clay-snow-canvas" />
    </div>
  );
}
