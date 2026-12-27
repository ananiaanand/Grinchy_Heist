import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { drawFurryGreenCreature } from '../utils/canvasArt';
import { stealthAudio } from '../utils/stealthAudio';
import { ClayDioramaScene } from './ClayDioramaScene';

interface IntroStoryScreenProps {
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  equippedHat: boolean;
  equippedScarf: boolean;
  equippedVest?: boolean;
  equippedBelt?: boolean;
  equippedAntlers?: boolean;
  equippedCloak?: boolean;
  onFinishIntro: () => void;
}

type PortraitSubject = 'boy' | 'witch' | 'potion_drink' | 'grinch';

interface ConversationBeat {
  speaker: 'boy' | 'witch' | 'grinch';
  name: string;
  tag: string;
  sceneLabel: string;
  portrait: PortraitSubject;
  actionNote?: string;
  text: string;
  spokenText: string;
}

const CONVERSATION_BEATS: ConversationBeat[] = [
  {
    speaker: 'boy',
    name: 'Little boy',
    tag: '❄️ Forgotten Every Christmas',
    sceneLabel: 'Lonely House in the Dark',
    portrait: 'boy',
    text: 'Every Christmas, Santa leaves presents for every child—except me. The kids at school laughed at my empty hands, and even on my tenth birthday I sat here alone in the cold dark.',
    spokenText:
      'Every Christmas, Santa leaves presents for every child, except me. The kids at school laughed at my empty hands, and even on my tenth birthday, I sat here alone in the cold dark.',
  },
  {
    speaker: 'witch',
    name: 'The Witch',
    tag: '🧙‍♀️ Shadows & Potion',
    sceneLabel: 'A Sinister Visitor',
    portrait: 'witch',
    text: 'Why weep in the shadows, little one? Santa forgot you year after year. Take this glowing green potion—drink every drop, and you will never be forgotten or powerless again.',
    spokenText:
      'Why weep in the shadows, little one? Santa forgot you, year after year. Take this glowing green potion. Drink every drop, and you will never feel powerless again.',
  },
  {
    speaker: 'grinch',
    name: 'Little boy → Grinch',
    tag: '🧪 Drinks the Potion!',
    sceneLabel: 'The Dark Transformation',
    portrait: 'potion_drink',
    actionNote:
      'The little boy drinks the Witch’s glowing green potion! Dark emerald smoke swirls as his eyes glow red and he transforms into the Grinch!',
    text: 'Wait... what is happening to me?! My heart is turning ice cold. All that sadness just turned into dark power!',
    spokenText:
      'The little boy drinks the glowing green potion. Wait, what is happening to me? My heart is turning ice cold. All that sadness just turned into dark power.',
  },
  {
    speaker: 'witch',
    name: 'The Witch',
    tag: '✨ The Dark Pact',
    sceneLabel: 'Birth of the Grinch',
    portrait: 'witch',
    text: 'Yes... let the whole town wake up to the hollow, silent Christmas morning you suffered. Nobody deserves gifts while you were left out.',
    spokenText:
      'Yes. Let the whole town wake up to the hollow, silent Christmas morning you suffered. Nobody deserves gifts while you were left out.',
  },
  {
    speaker: 'grinch',
    name: 'The Grinch',
    tag: '😈 Thief of Christmas',
    sceneLabel: "Santa's Christmas Village",
    portrait: 'grinch',
    text: 'If I cannot have Christmas, then nobody else ever will! Tonight I creep into every house in Santa’s village, and steal every last present.',
    spokenText:
      'If I cannot have Christmas, then nobody else ever will. Tonight, I creep into every house in Santas village, and steal every last present.',
  },
];

function isNeuralVoice(v: SpeechSynthesisVoice): boolean {
  const n = v.name.toLowerCase();
  return (
    n.includes('natural') ||
    n.includes('online') ||
    n.includes('google') ||
    n.includes('enhanced') ||
    n.includes('premium')
  );
}

function pickCharacterVoice(
  voices: SpeechSynthesisVoice[],
  speaker: 'boy' | 'witch' | 'grinch'
): { voice: SpeechSynthesisVoice | null; isChildVoice: boolean; isNeural: boolean } {
  if (!voices.length) return { voice: null, isChildVoice: false, isNeural: false };
  const enVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const rawPool = enVoices.length ? enVoices : voices;
  // Always rank Natural/Neural/Google voices ahead of legacy SAPI voices for crystal-clear audio
  const pool = [...rawPool].sort((a, b) => Number(isNeuralVoice(b)) - Number(isNeuralVoice(a)));

  const findByName = (patterns: string[]) =>
    pool.find((v) => patterns.some((p) => v.name.toLowerCase().includes(p)));

  if (speaker === 'boy') {
    const childMatch = findByName(['ana', 'maisie', 'child']);
    if (childMatch) {
      return { voice: childMatch, isChildVoice: true, isNeural: isNeuralVoice(childMatch) };
    }
    const boyMatch =
      findByName(['aria', 'jenny', 'michelle', 'samantha', 'google us english', 'zira']) ||
      pool[0] ||
      null;
    return {
      voice: boyMatch,
      isChildVoice: false,
      isNeural: boyMatch ? isNeuralVoice(boyMatch) : false,
    };
  }

  if (speaker === 'witch') {
    const witchMatch =
      findByName(['sonia', 'libby', 'hazel', 'natasha', 'fiona', 'karen', 'google uk english female', 'victoria']) ||
      pool.find((v) => !v.name.toLowerCase().includes('david') && !v.name.toLowerCase().includes('mark')) ||
      pool[0] ||
      null;
    return {
      voice: witchMatch,
      isChildVoice: false,
      isNeural: witchMatch ? isNeuralVoice(witchMatch) : false,
    };
  }

  // Grinch: rich deep male voice (prioritizing neural male voices over distorted legacy pitches)
  const grinchMatch =
    findByName([
      'christopher',
      'steffan',
      'ryan',
      'guy',
      'eric',
      'thomas',
      'google uk english male',
      'daniel',
      'george',
      'david',
      'mark',
    ]) ||
    pool[pool.length - 1] ||
    null;
  return {
    voice: grinchMatch,
    isChildVoice: false,
    isNeural: grinchMatch ? isNeuralVoice(grinchMatch) : false,
  };
}

/**
 * Draws The Witch with a clearly visible face, dark wavy hair, violet dress, large wide-brimmed hat, and glowing potion.
 */
function drawTheWitch(ctx: CanvasRenderingContext2D, t: number) {
  const W = 220;
  const H = 185;
  const bob = Math.sin(t * 2.4) * 2.5;

  const aura = ctx.createRadialGradient(W / 2, 102, 10, W / 2, 102, 92);
  aura.addColorStop(0, 'rgba(168, 85, 247, 0.45)');
  aura.addColorStop(0.55, 'rgba(74, 222, 128, 0.24)');
  aura.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.translate(W / 2 - 8, 114 + bob);

  // Flowing dark hair framing her face
  ctx.fillStyle = '#1e1b2e';
  ctx.beginPath();
  ctx.ellipse(0, -14, 27, 29, 0, 0, Math.PI * 2);
  ctx.fill();

  // Flowing Violet Dress with deep purple folds & golden sash
  ctx.fillStyle = '#7c3aed';
  ctx.strokeStyle = '#3b0764';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-20, 4);
  ctx.quadraticCurveTo(-36, 42, -42, 68);
  ctx.lineTo(42, 68);
  ctx.quadraticCurveTo(36, 42, 20, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#a855f7';
  ctx.beginPath();
  ctx.moveTo(-13, 5);
  ctx.lineTo(0, 34);
  ctx.lineTo(13, 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-19, 30, 38, 6);

  // Neck
  ctx.fillStyle = '#f3d7c3';
  ctx.fillRect(-6, -5, 12, 12);

  // Clearly Visible Witch Face
  ctx.fillStyle = '#f6dfce';
  ctx.strokeStyle = '#4c1d95';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, -19, 17, 19.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eyebrows
  ctx.strokeStyle = '#2e1065';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-10, -25);
  ctx.quadraticCurveTo(-6, -28, -2, -24);
  ctx.moveTo(10, -25);
  ctx.quadraticCurveTo(6, -28, 2, -24);
  ctx.stroke();

  // Bright Witch eyes
  for (const ex of [-6.2, 6.2]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(ex, -20.5, 3.8, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(ex, -20.5, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(ex, -20.5, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Nose & sly smile
  ctx.strokeStyle = '#b48a78';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(-1.8, -14.5);
  ctx.lineTo(1.2, -14);
  ctx.stroke();

  ctx.strokeStyle = '#9f1239';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -12, 6.2, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Large Wide-Brimmed Violet Witch Hat!
  ctx.fillStyle = '#5b21b6';
  ctx.strokeStyle = '#2e1065';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, -34, 46, 10, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#6d28d9';
  ctx.beginPath();
  ctx.moveTo(-22, -35);
  ctx.quadraticCurveTo(-8, -76, 18, -88);
  ctx.quadraticCurveTo(10, -58, 22, -35);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#c084fc';
  ctx.fillRect(-20, -40, 40, 5.5);
  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 1.4;
  ctx.fillRect(-5, -41.5, 10, 8.5);
  ctx.strokeRect(-5, -41.5, 10, 8.5);

  // Extended arm & glowing green potion vial
  ctx.fillStyle = '#7c3aed';
  ctx.beginPath();
  ctx.roundRect(16, 12, 24, 9, 4);
  ctx.fill();
  ctx.fillStyle = '#f6dfce';
  ctx.beginPath();
  ctx.arc(42, 16, 4.5, 0, Math.PI * 2);
  ctx.fill();

  const pGlow = ctx.createRadialGradient(48, 8, 2, 48, 8, 24);
  pGlow.addColorStop(0, 'rgba(74, 222, 128, 0.95)');
  pGlow.addColorStop(1, 'rgba(74, 222, 128, 0)');
  ctx.fillStyle = pGlow;
  ctx.beginPath();
  ctx.arc(48, 8, 24, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#22c55e';
  ctx.strokeStyle = '#dcfce7';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(48, 10, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#bbf7d0';
  ctx.fillRect(45.5, -2, 5, 6);

  ctx.restore();
}

function drawLittleBoyPortrait(ctx: CanvasRenderingContext2D, t: number) {
  const W = 220;
  const bob = Math.sin(t * 2.1) * 2;

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(142, 20, 56, 74);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(147, 25, 46, 64);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(170, 25);
  ctx.lineTo(170, 89);
  ctx.moveTo(147, 57);
  ctx.lineTo(193, 57);
  ctx.stroke();

  ctx.save();
  ctx.translate(W / 2 - 14, 122 + bob);

  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(-22, 0, 44, 48, 14);
  ctx.fill();

  ctx.fillStyle = '#fde2d2';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -16, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#5c3a21';
  ctx.beginPath();
  ctx.arc(0, -24, 17, Math.PI, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(-6, -16, 2.3, 0, Math.PI * 2);
  ctx.arc(6, -16, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9f1239';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, -6, 5.5, 1.15 * Math.PI, 1.85 * Math.PI);
  ctx.stroke();

  ctx.fillStyle = '#fde2d2';
  ctx.beginPath();
  ctx.arc(-24, 24, 5, 0, Math.PI * 2);
  ctx.arc(24, 24, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function IntroStoryScreen({
  soundEnabled = true,
  onToggleSound,
  equippedHat,
  equippedScarf,
  equippedVest = false,
  equippedBelt = false,
  equippedAntlers = false,
  equippedCloak = false,
  onFinishIntro,
}: IntroStoryScreenProps) {
  const [beatIdx, setBeatIdx] = useState(0);
  const [voicesLoaded, setVoicesLoaded] = useState(0);
  const portraitRef = useRef<HTMLCanvasElement | null>(null);
  const lastSpokenSignatureRef = useRef<string>('');
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const speakTimerRef = useRef<number | null>(null);
  const beat = CONVERSATION_BEATS[beatIdx];

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const onVoices = () => setVoicesLoaded((n) => n + 1);
    window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', onVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', onVoices);
    };
  }, []);

  const stopSpeech = useCallback(() => {
    if (speakTimerRef.current !== null) {
      window.clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    stealthAudio.setVoiceDucking(false);
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore speech synthesis restrictions
    }
  }, []);

  const speakBeat = useCallback(
    (targetBeat: ConversationBeat, forceReplay = false) => {
      if (!soundEnabled && !forceReplay) {
        stopSpeech();
        return;
      }
      try {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
        const voices = window.speechSynthesis.getVoices();
        const sig = `${targetBeat.sceneLabel}:${voices.length > 0 ? 'v' : 'nov'}`;
        if (!forceReplay && lastSpokenSignatureRef.current === sig) return;
        lastSpokenSignatureRef.current = sig;

        if (speakTimerRef.current !== null) {
          window.clearTimeout(speakTimerRef.current);
          speakTimerRef.current = null;
        }
        window.speechSynthesis.cancel();

        const utter = new SpeechSynthesisUtterance(targetBeat.spokenText);
        const { voice, isChildVoice, isNeural } = pickCharacterVoice(voices, targetBeat.speaker);
        if (voice) {
          utter.voice = voice;
          utter.lang = voice.lang;
        } else {
          utter.lang = 'en-US';
        }

        // Clean, natural voice modulation without robotic/distorted pitch warble
        if (targetBeat.speaker === 'boy') {
          utter.pitch = isChildVoice ? 1.04 : isNeural ? 1.12 : 1.15;
          utter.rate = 0.96;
        } else if (targetBeat.speaker === 'witch') {
          utter.pitch = isNeural ? 0.93 : 0.96;
          utter.rate = 0.90;
        } else {
          utter.pitch = isNeural ? 0.78 : 0.82;
          utter.rate = 0.93;
        }
        utter.volume = 1.0;

        utter.onstart = () => stealthAudio.setVoiceDucking(true);
        utter.onend = () => {
          activeUtteranceRef.current = null;
          stealthAudio.setVoiceDucking(false);
        };
        utter.onerror = () => {
          activeUtteranceRef.current = null;
          stealthAudio.setVoiceDucking(false);
        };

        activeUtteranceRef.current = utter;
        stealthAudio.setVoiceDucking(true);
        // Short delay after cancel() avoids Chrome/Edge dropping consecutive utterances
        speakTimerRef.current = window.setTimeout(() => {
          speakTimerRef.current = null;
          try {
            window.speechSynthesis.speak(utter);
          } catch {
            stealthAudio.setVoiceDucking(false);
          }
        }, 60);
      } catch {
        stealthAudio.setVoiceDucking(false);
      }
    },
    [soundEnabled, stopSpeech]
  );

  // Switch background music to mysterious dark horror atmosphere during backstory
  useEffect(() => {
    if (soundEnabled) {
      stealthAudio.unlock();
      stealthAudio.setAtmosphereMode('mystery');
    } else {
      stopSpeech();
    }
    return () => {
      stealthAudio.setAtmosphereMode('festive');
      stopSpeech();
    };
  }, [soundEnabled, stopSpeech]);

  // Speak current beat & trigger eerie potion transformation SFX on Beat 3
  useEffect(() => {
    if (beat.portrait === 'potion_drink' && soundEnabled) {
      stealthAudio.playDarkPotionTransform();
    }
    speakBeat(beat, false);
  }, [beat, soundEnabled, voicesLoaded, speakBeat]);

  useEffect(() => {
    const canvas = portraitRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const start = performance.now();
    const render = (now: number) => {
      const t = (now - start) / 1000;
      const W = 220;
      const H = 185;
      ctx.clearRect(0, 0, W, H);

      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#090d1a');
      bg.addColorStop(1, beat.portrait === 'witch' ? '#2e1065' : '#0f2922');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      for (let i = 0; i < 20; i += 1) {
        const sx = (i * 39 + t * 12) % W;
        const sy = (i * 27 + t * 18) % H;
        ctx.fillStyle =
          beat.portrait === 'potion_drink' || beat.portrait === 'witch'
            ? 'rgba(134, 239, 172, 0.55)'
            : 'rgba(255, 255, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(sx, sy, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      if (beat.portrait === 'witch') {
        drawTheWitch(ctx, t);
      } else if (beat.portrait === 'boy') {
        drawLittleBoyPortrait(ctx, t);
      } else {
        const aura = ctx.createRadialGradient(W / 2, 108, 8, W / 2, 108, 88);
        aura.addColorStop(
          0,
          beat.portrait === 'potion_drink'
            ? 'rgba(74, 222, 128, 0.72)'
            : 'rgba(255, 209, 102, 0.35)'
        );
        aura.addColorStop(1, 'rgba(11, 21, 40, 0)');
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, W, H);

        ctx.save();
        ctx.translate(W / 2, 122);
        ctx.scale(2.45, 2.45);
        drawFurryGreenCreature(
          ctx,
          0,
          0,
          0,
          t * 5,
          true,
          false,
          equippedHat,
          equippedScarf,
          t,
          false,
          undefined,
          equippedVest,
          equippedBelt,
          equippedAntlers,
          equippedCloak
        );
        ctx.restore();

        if (beat.portrait === 'potion_drink') {
          ctx.fillStyle = '#4ade80';
          ctx.strokeStyle = '#dcfce7';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(166, 126 + Math.sin(t * 4) * 3, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 12px Fredoka, sans-serif';
          ctx.fillText('🧪', 159, 114 + Math.sin(t * 4) * 3);
        }
      }

      animId = window.requestAnimationFrame(render);
    };
    animId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(animId);
  }, [beat.portrait, equippedHat, equippedScarf, equippedVest, equippedBelt, equippedAntlers, equippedCloak]);

  const handleFinish = () => {
    stopSpeech();
    stealthAudio.setAtmosphereMode('festive');
    onFinishIntro();
  };

  const handleNext = () => {
    stealthAudio.playClick();
    if (beatIdx + 1 >= CONVERSATION_BEATS.length) {
      handleFinish();
    } else {
      setBeatIdx((i) => i + 1);
    }
  };

  const handlePrev = () => {
    stealthAudio.playClick();
    setBeatIdx((i) => Math.max(0, i - 1));
  };

  return (
    <div className="heist-title-screen clay-theme">
      {/* Exact same Studio Polymer-Clay Christmas Diorama & Rich Evergreen Background as the homepage */}
      <ClayDioramaScene />

      <div
        className="story-dialog-card story-white-card"
        role="dialog"
        aria-modal="true"
        aria-label="The Origin of Grinch"
      >
        <div className="story-top-bar">
          <span className="story-scene-pill">📍 {beat.sceneLabel}</span>
          <div className="story-nav-btns">
            <button
              type="button"
              data-sound-toggle="true"
              className="btn-skip-story"
              onClick={() => {
                const nextOn = !soundEnabled;
                if (nextOn) {
                  stealthAudio.sync(false, true);
                  stealthAudio.setAtmosphereMode('mystery');
                  stealthAudio.unlock();
                  stealthAudio.playClick();
                  lastSpokenSignatureRef.current = '';
                  speakBeat(beat, true);
                } else {
                  lastSpokenSignatureRef.current = '';
                  stopSpeech();
                  stealthAudio.sync(true, false);
                }
                onToggleSound?.();
              }}
              aria-label={soundEnabled ? 'Turn Sound Off' : 'Turn Sound On'}
            >
              {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
              {soundEnabled ? 'Sound: ON' : 'Sound: OFF'}
            </button>
            <button
              type="button"
              className="btn-skip-story"
              onClick={() => {
                stealthAudio.playClick();
                handleFinish();
              }}
            >
              <SkipForward size={15} /> Skip Story
            </button>
          </div>
        </div>

        <div className="story-comic-body">
          <div className="story-visual-col">
            <div className="story-portrait-frame">
              <canvas ref={portraitRef} width={220} height={185} />
            </div>
          </div>

          <div className="story-speech-box story-scroll-area">
            <span className={`speaker-tag ${beat.speaker}`}>{beat.tag}</span>
            <h2>{beat.name}</h2>
            {beat.actionNote && <p className="story-action-note">{beat.actionNote}</p>}
            <p className="story-text">{beat.text}</p>
          </div>
        </div>

        <div className="story-footer">
          <div className="story-dots">
            {CONVERSATION_BEATS.map((_, idx) => (
              <span key={idx} className={`story-dot ${idx === beatIdx ? 'active' : ''}`} />
            ))}
          </div>
          <div className="story-nav-btns">
            {beatIdx > 0 && (
              <button type="button" className="btn-skip-story" onClick={handlePrev}>
                <ChevronLeft size={16} /> Back
              </button>
            )}
            <button type="button" className="btn-heist-primary" onClick={handleNext}>
              {beatIdx + 1 >= CONVERSATION_BEATS.length
                ? 'ENTER THE CHRISTMAS WORLD'
                : 'Next'}
              <ChevronRight size={19} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
