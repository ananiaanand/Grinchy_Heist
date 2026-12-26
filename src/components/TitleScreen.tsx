import { useEffect, useRef, useState } from 'react';
import { HelpCircle, Play, Volume2, VolumeX, X } from 'lucide-react';
import { drawFurryGreenCreature } from '../utils/canvasArt';
import { stealthAudio } from '../utils/stealthAudio';
import { ClayDioramaScene } from './ClayDioramaScene';

interface TitleScreenProps {
  muted: boolean;
  musicEnabled: boolean;
  equippedHat: boolean;
  equippedScarf: boolean;
  equippedVest?: boolean;
  equippedBelt?: boolean;
  equippedAntlers?: boolean;
  equippedCloak?: boolean;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onPlay: () => void;
}

export function TitleScreen({
  muted,
  musicEnabled,
  equippedHat,
  equippedScarf,
  equippedVest = false,
  equippedBelt = false,
  equippedAntlers = false,
  equippedCloak = false,
  onToggleMusic,
  onPlay,
}: TitleScreenProps) {
  const [showRules, setShowRules] = useState(false);
  const grinchWalkRef = useRef<HTMLCanvasElement | null>(null);
  const soundOn = musicEnabled && !muted;

  // Animate Grinch walking end-to-end along the top of the white widget
  useEffect(() => {
    const canvas = grinchWalkRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cssW = 440;
    let cssH = 82;
    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      cssW = Math.max(240, rect.width || 440);
      cssH = rect.height || 82;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();
    window.addEventListener('resize', syncSize);

    let raf = 0;
    let last = performance.now();
    let elapsed = 0;
    let posX = 38;
    let dir: 1 | -1 = 1;
    let pauseTimer = 0;
    let walkPhase = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;

      const minX = 36;
      const maxX = Math.max(minX + 40, cssW - 36);
      const speedPx = 68;

      if (pauseTimer > 0) {
        pauseTimer = Math.max(0, pauseTimer - dt);
        if (pauseTimer === 0) {
          dir = dir === 1 ? -1 : 1;
        }
      } else {
        posX += dir * speedPx * dt;
        walkPhase += dt * 7.5;
        if (posX >= maxX && dir === 1) {
          posX = maxX;
          pauseTimer = 0.38;
        } else if (posX <= minX && dir === -1) {
          posX = minX;
          pauseTimer = 0.38;
        }
      }

      ctx.clearRect(0, 0, cssW, cssH);
      ctx.save();
      ctx.translate(posX, cssH - 25);
      ctx.scale(1.36, 1.36);
      drawFurryGreenCreature(
        ctx,
        0,
        0,
        dir === 1 ? 0 : Math.PI,
        walkPhase,
        pauseTimer <= 0,
        false,
        equippedHat,
        equippedScarf,
        elapsed,
        false,
        undefined,
        equippedVest,
        equippedBelt,
        equippedAntlers,
        equippedCloak
      );
      ctx.restore();

      raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', syncSize);
    };
  }, [equippedHat, equippedScarf, equippedVest, equippedBelt, equippedAntlers, equippedCloak]);

  return (
    <div className="heist-title-screen clay-theme">
      {/* Crisp Studio Polymer-Clay Christmas Diorama & Rich Evergreen Background */}
      <ClayDioramaScene />

      <div className="title-audio-bar">
        <button
          type="button"
          data-sound-toggle="true"
          className={`pill-toggle clay-pill ${soundOn ? 'on' : 'muted'}`}
          onClick={() => {
            if (!soundOn) {
              stealthAudio.sync(false, true);
              stealthAudio.unlock();
              stealthAudio.playClick();
            } else {
              stealthAudio.sync(true, false);
            }
            onToggleMusic();
          }}
          aria-label={soundOn ? 'Turn Sound Off' : 'Turn Sound On'}
        >
          {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
          {soundOn ? 'Sound: ON' : 'Sound: OFF'}
        </button>
      </div>

      {/* Simple Classic Christmas White Rectangular Quest Widget in the Center */}
      <main className="title-hero-card white-classic-card">
        <canvas
          ref={grinchWalkRef}
          className="title-grinch-walker"
          aria-hidden="true"
        />
        <div className="classic-holly-corner top-left" aria-hidden="true">🎄</div>
        <div className="classic-holly-corner top-right" aria-hidden="true">🎄</div>

        <span className="heist-kicker classic-kicker">✨ CHRISTMAS NORTHPOLE HEIST EDITION ✨</span>
        <h1>Grinchy Heist</h1>
        <div className="classic-divider" aria-hidden="true">
          <span>❄️</span>
        </div>

        <div className="title-actions">
          <button
            type="button"
            className="btn-heist-primary big classic-btn-play"
            onClick={() => {
              stealthAudio.playClick();
              onPlay();
            }}
          >
            <Play size={20} fill="currentColor" /> Play
          </button>
          <button
            type="button"
            className="btn-heist-secondary classic-btn-quest"
            onClick={() => {
              stealthAudio.playClick();
              setShowRules(true);
            }}
          >
            <HelpCircle size={19} /> About the Quest
          </button>
        </div>
      </main>

      {showRules && (
        <div className="stealth-overlay" role="dialog" aria-modal="true">
          <div className="stealth-modal shop-modal xmas-tapestry-modal">
            <div className="modal-top-row widget-header-pill">
              <h2>🕵️ About the Quest</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowRules(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            <div className="quest-cards-grid">
              <div className="quest-mini-card">
                <div className="quest-mini-badge">🏘️ Step 1 • The Village</div>
                <h3>Explore Santa Claus Village</h3>
                <p>
                  Slip beneath the Christmas arch, prowl around festive townhouses, raid specialty
                  shops, and win coins in the Play &amp; Win Hall!
                </p>
              </div>
              <div className="quest-mini-card">
                <div className="quest-mini-badge">🐾 Step 2 • Controls</div>
                <h3>Tiptoe &amp; Unlimited Sprint</h3>
                <p>
                  Sneak with <code>WASD / Arrows</code> or the <strong>Joystick</strong>, plus{' '}
                  <strong>unlimited Sprint</strong> (<code>Shift</code>) to zip past patrols!
                </p>
              </div>
              <div className="quest-mini-card">
                <div className="quest-mini-badge">🧪 Step 3 • Stealth Tools</div>
                <h3>Doors, Wardrobes &amp; Potions</h3>
                <p>
                  Press <code>E / Space</code> to close doors 🔒, hide inside wardrobes 🚪, or
                  flip switches ⚡. Drink <strong>Invisibility Potions</strong> (<code>Q / F</code>)!
                </p>
              </div>
              <div className="quest-mini-card">
                <div className="quest-mini-badge">⭐ Step 4 • Rewards</div>
                <h3>Bag All 3 Heist Stars</h3>
                <p>
                  Escape with required gifts (⭐), swipe 100% of holiday loot (⭐⭐), and beat Par
                  Time undetected (⭐⭐⭐)!
                </p>
              </div>
            </div>
            <div className="widget-cta-row">
              <button
                type="button"
                className="btn-heist-primary"
                onClick={() => {
                  stealthAudio.playClick();
                  setShowRules(false);
                }}
              >
                Time for the Heist! 😈🎄
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
