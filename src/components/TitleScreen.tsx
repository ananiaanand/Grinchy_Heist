import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  HelpCircle,
  LogIn,
  LogOut,
  Play,
  Trophy,
  UserPlus,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { drawFurryGreenCreature } from '../utils/canvasArt';
import { stealthAudio } from '../utils/stealthAudio';
import {
  PlayerProfile,
  signInWithUsername,
  signUpWithUsername,
} from '../utils/supabaseClient';
import { ClayDioramaScene } from './ClayDioramaScene';
import { GuideHand } from './GuideHand';

interface TitleScreenProps {
  profile: PlayerProfile | null;
  authLoading: boolean;
  allowHandGuide: boolean;
  muted: boolean;
  musicEnabled: boolean;
  equippedHat: boolean;
  equippedScarf: boolean;
  equippedVest?: boolean;
  equippedBelt?: boolean;
  equippedAntlers?: boolean;
  equippedCloak?: boolean;
  onAuthSuccess: (profile: PlayerProfile) => void;
  onSignOut: () => void;
  onOpenLeaderboard: () => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onPlay: () => void;
}

export function TitleScreen({
  profile,
  authLoading,
  allowHandGuide,
  muted,
  musicEnabled,
  equippedHat,
  equippedScarf,
  equippedVest = false,
  equippedBelt = false,
  equippedAntlers = false,
  equippedCloak = false,
  onAuthSuccess,
  onSignOut,
  onOpenLeaderboard,
  onToggleMusic,
  onPlay,
}: TitleScreenProps) {
  const [showRules, setShowRules] = useState(false);
  const [showStarterHint, setShowStarterHint] = useState(true);
  const [authMode, setAuthMode] = useState<'signup' | 'login'>('signup');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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
      cssW = Math.max(240, canvas.clientWidth || 440);
      cssH = canvas.clientHeight || 82;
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

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    stealthAudio.playClick();

    setSubmitting(true);
    try {
      const res =
        authMode === 'signup'
          ? await signUpWithUsername({ usernameSuffix: username, password })
          : await signInWithUsername({ usernameSuffix: username, password });

      if (res.error || !res.profile) {
        setAuthError(res.error || 'Login failed. Check your username & password.');
        return;
      }
      onAuthSuccess(res.profile);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="heist-title-screen clay-theme">
      {/* Crisp Studio Polymer-Clay Christmas Diorama & Rich Evergreen Background */}
      <ClayDioramaScene />

      <div className="title-audio-bar">
        <button
          type="button"
          className="pill-toggle clay-pill leaderboard-top-pill"
          onClick={() => {
            stealthAudio.playClick();
            onOpenLeaderboard();
          }}
        >
          <Trophy size={16} color="#d97706" /> Leaderboard
        </button>

        {profile && (
          <button
            type="button"
            className="pill-toggle clay-pill reset-pill"
            onClick={() => {
              stealthAudio.playClick();
              onSignOut();
            }}
          >
            <LogOut size={15} /> Sign Out
          </button>
        )}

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

      {/* Crisp White Classic Rectangular Login / Character Formation / Play Widget */}
      <main className="title-hero-card white-classic-card auth-title-card">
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

        {authLoading ? (
          <p className="auth-loading-note">Checking your North Pole account...</p>
        ) : profile ? (
          <>
            <div className="title-actions">
              <div className="play-guide-anchor">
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
                {allowHandGuide && showStarterHint && (
                  <GuideHand mode="tap" className="title-play-hand" />
                )}
              </div>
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

            {allowHandGuide && showStarterHint && (
              <div className="white-guide-inline">
                <span>
                  👆 <strong>Beginner&apos;s Guide:</strong> Tap <strong>Play</strong> to enter Santa Claus Village!
                </span>
                <button
                  type="button"
                  className="white-guide-close"
                  onClick={() => setShowStarterHint(false)}
                  aria-label="Dismiss hint"
                >
                  OK
                </button>
              </div>
            )}
          </>
        ) : (
          <form className="auth-card-form" onSubmit={handleAuthSubmit}>
            <div className="auth-mode-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={authMode === 'signup'}
                className={`auth-tab-btn ${authMode === 'signup' ? 'active' : ''}`}
                onClick={() => {
                  stealthAudio.playClick();
                  setAuthMode('signup');
                  setAuthError(null);
                }}
              >
                <UserPlus size={15} /> Create Account
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={authMode === 'login'}
                className={`auth-tab-btn ${authMode === 'login' ? 'active' : ''}`}
                onClick={() => {
                  stealthAudio.playClick();
                  setAuthMode('login');
                  setAuthError(null);
                }}
              >
                <LogIn size={15} /> Sign In
              </button>
            </div>

            <div className="auth-fields-stack">
              <div className="grinch-username-group">
                <span className="grinch-username-prefix">Grinch</span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username"
                  autoComplete="username"
                  className="auth-input-bare"
                  aria-label="Username after Grinch"
                  required
                />
              </div>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                className="auth-input"
                aria-label="Password"
                required
              />
            </div>

            {authError && <div className="auth-error-msg">⚠️ {authError}</div>}

            <div className="title-actions">
              <button
                type="submit"
                disabled={submitting}
                className="btn-heist-primary big classic-btn-play"
              >
                {authMode === 'signup' ? <UserPlus size={19} /> : <LogIn size={19} />}
                {submitting
                  ? 'Entering...'
                  : authMode === 'signup'
                  ? 'Create Account'
                  : 'Log In'}
              </button>
            </div>
          </form>
        )}
      </main>

      {showRules && (
        <div className="stealth-overlay" role="dialog" aria-modal="true">
          <div className="stealth-modal shop-modal white-guide-modal">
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
                <div className="quest-mini-badge">🏆 Step 4 • Leaderboard</div>
                <h3>Climb the Net Worth Ranks</h3>
                <p>
                  Every coin you earn or win builds your Grinch Net Worth in the shared cloud
                  leaderboard!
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
