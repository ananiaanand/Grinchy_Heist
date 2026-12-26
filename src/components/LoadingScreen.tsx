import { useEffect, useState } from 'react';

interface LoadingScreenProps {
  onComplete: () => void;
}

const DESKTOP_IMG = { src: '/images/loading-desktop.jpg', w: 1672, h: 941 };
const MOBILE_IMG = { src: '/images/loading-mobile.jpg', w: 941, h: 1672 };

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 720,
  }));

  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const durationMs = 2600;
    const start = performance.now();
    let rafId = 0;
    let doneTimer = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      // Smooth ease-out-in loading progression (0 -> 100%)
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const pct = Math.min(100, Math.round(eased * 100));
      setProgress(pct);

      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        doneTimer = window.setTimeout(onComplete, 320);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (doneTimer) window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  const isPortrait = viewport.h > viewport.w;
  const imgMeta = isPortrait ? MOBILE_IMG : DESKTOP_IMG;
  const scale = Math.max(viewport.w / imgMeta.w, viewport.h / imgMeta.h);
  const renderedW = imgMeta.w * scale;
  const renderedH = imgMeta.h * scale;

  // Exact alignment with the candy-cane loading capsule in each artwork
  const barWidth = Math.min(
    viewport.w * 0.88,
    renderedW * (isPortrait ? 0.675 : 0.398)
  );
  const barHeight = Math.max(24, renderedH * (isPortrait ? 0.032 : 0.048));
  const barBottom = renderedH * (isPortrait ? 0.076 : 0.068);

  return (
    <div
      className="loading-screen"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress}
      aria-label="Loading Grinchy Heist"
    >
      <img
        src={imgMeta.src}
        alt="Santa and Grinchy Goblin preparing Christmas heist"
        className="loading-bg-image"
      />

      {/* Exact overlaid working candy-cane + glowing green loading bar */}
      <div
        className="loading-bar-anchor"
        style={{
          bottom: `${barBottom}px`,
          width: `${barWidth}px`,
          height: `${barHeight}px`,
        }}
      >
        <div className="candy-cane-track">
          <div
            className="green-loading-fill"
            style={{ width: `${progress}%` }}
          >
            <div className="green-loading-gloss" />
          </div>
          <span className="loading-pct-label">{progress}%</span>
        </div>
      </div>
    </div>
  );
}
