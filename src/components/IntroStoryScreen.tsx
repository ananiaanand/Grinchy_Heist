import { useEffect, useRef, useState } from 'react';
import { ChevronRight, SkipForward } from 'lucide-react';
import { drawFurryGreenCreature } from '../utils/canvasArt';
import { stealthAudio } from '../utils/stealthAudio';
import { ChristmasBackdrop } from './ChristmasBackdrop';

interface IntroStoryScreenProps {
  equippedHat: boolean;
  equippedScarf: boolean;
  equippedVest?: boolean;
  equippedBelt?: boolean;
  equippedAntlers?: boolean;
  equippedCloak?: boolean;
  onFinishIntro: () => void;
}

interface DialogueBeat {
  speaker: 'narrator' | 'boss' | 'goblin';
  name: string;
  tag: string;
  text: string;
  sceneLabel: string;
}

const STORY_BEATS: DialogueBeat[] = [
  {
    speaker: 'narrator',
    name: 'North Pole Chronicle',
    tag: '❄️ The Heist Backstory',
    sceneLabel: 'Naughty-List Dungeon',
    text: 'Long ago, a mischievous little green goblin named Grinchy worked in Santa’s bakery... until he got caught swiping EVERY tray of gingerbread cookies!',
  },
  {
    speaker: 'boss',
    name: 'Mysterious Frosty Boss',
    tag: '🎩 Secret Rescue',
    sceneLabel: 'Midnight Snowy Alley',
    text: 'Psst! Keep those big pointy ears down, Grinchy. I just picked the lock on your candy-cane cell—and now you owe me a little holiday heist.',
  },
  {
    speaker: 'goblin',
    name: 'Grinchy',
    tag: '🐾 The Green Heist Goblin',
    sceneLabel: 'Midnight Snowy Alley',
    text: 'Whoa, you bailed me out?! Wait... what kind of heist, Boss? Look at me—one sneaky green goblin in a tattered brown vest!',
  },
  {
    speaker: 'boss',
    name: 'Mysterious Frosty Boss',
    tag: '🗺️ The Heist Plan',
    sceneLabel: '15 Christmas Homes',
    text: '15 cozy Christmas homes are overflowing with gifts, cookies, and golden stars. Tiptoe past Grandma, Elf guards, Nutcrackers & Santa-cams, hide in wardrobes, and swig your Invisibility Potion per house!',
  },
  {
    speaker: 'goblin',
    name: 'Grinchy',
    tag: '😈 Heist Accepted!',
    sceneLabel: 'First Stop: Gingerbread Cottage',
    text: 'Heh heh heh... nobody locks warm cookies away from Grinchy! Time to tiptoe in and pull off the sweetest Christmas heist!',
  },
];

export function IntroStoryScreen({
  equippedHat,
  equippedScarf,
  equippedVest = false,
  equippedBelt = false,
  equippedAntlers = false,
  equippedCloak = false,
  onFinishIntro,
}: IntroStoryScreenProps) {
  const [beatIdx, setBeatIdx] = useState(0);
  const portraitRef = useRef<HTMLCanvasElement | null>(null);
  const beat = STORY_BEATS[beatIdx];

  useEffect(() => {
    const canvas = portraitRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const start = performance.now();
    const render = (now: number) => {
      const t = (now - start) / 1000;
      const W = 200;
      const H = 170;
      ctx.clearRect(0, 0, W, H);

      const glow = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, 90);
      glow.addColorStop(
        0,
        beat.speaker === 'boss' ? 'rgba(189, 224, 254, 0.35)' : 'rgba(255, 209, 102, 0.35)'
      );
      glow.addColorStop(1, 'rgba(11, 21, 40, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      if (beat.speaker === 'boss') {
        // Mysterious Frosty Boss silhouette with glowing eyes & top hat!
        ctx.save();
        ctx.translate(W / 2, 108 + Math.sin(t * 2.5) * 3);
        ctx.fillStyle = '#1d3557';
        ctx.beginPath();
        ctx.ellipse(0, 12, 40, 42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0b1528';
        ctx.beginPath();
        ctx.arc(0, -24, 24, 0, Math.PI * 2);
        ctx.fill();
        // Top hat
        ctx.fillStyle = '#D62828';
        ctx.fillRect(-28, -42, 56, 7);
        ctx.fillStyle = '#14213D';
        ctx.fillRect(-18, -72, 36, 30);
        // Scarf & glowing eyes
        ctx.fillStyle = '#FFD166';
        ctx.fillRect(-22, -4, 44, 8);
        ctx.fillStyle = '#72efdd';
        ctx.beginPath();
        ctx.arc(-8, -26, 3.2, 0, Math.PI * 2);
        ctx.arc(8, -26, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(W / 2, 114);
        ctx.scale(2.35, 2.35);
        drawFurryGreenCreature(
          ctx,
          0,
          0,
          0,
          t * 5,
          beat.speaker === 'goblin',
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
      }

      animId = window.requestAnimationFrame(render);
    };
    animId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(animId);
  }, [beat.speaker, equippedHat, equippedScarf, equippedVest, equippedBelt, equippedAntlers, equippedCloak]);

  const handleNext = () => {
    stealthAudio.playClick();
    if (beatIdx + 1 >= STORY_BEATS.length) {
      onFinishIntro();
    } else {
      setBeatIdx((i) => i + 1);
    }
  };

  return (
    <div className="heist-title-screen">
      <ChristmasBackdrop density={65} />

      <div className="story-dialog-card" role="dialog" aria-modal="true" aria-label="Grinchy Heist Backstory">
        <div className="story-top-bar">
          <span className="story-scene-pill">📍 {beat.sceneLabel}</span>
          <button
            type="button"
            className="btn-skip-story"
            onClick={() => {
              stealthAudio.playClick();
              onFinishIntro();
            }}
          >
            <SkipForward size={15} /> Skip Story
          </button>
        </div>

        <div className="story-comic-body">
          <div className="story-portrait-frame">
            <canvas ref={portraitRef} width={200} height={170} />
          </div>

          <div className="story-speech-box">
            <span className={`speaker-tag ${beat.speaker}`}>{beat.tag}</span>
            <h2>{beat.name}</h2>
            <p className="story-text">{beat.text}</p>
          </div>
        </div>

        <div className="story-footer">
          <div className="story-dots">
            {STORY_BEATS.map((_, idx) => (
              <span key={idx} className={`story-dot ${idx === beatIdx ? 'active' : ''}`} />
            ))}
          </div>
          <button type="button" className="btn-heist-primary" onClick={handleNext}>
            {beatIdx + 1 >= STORY_BEATS.length ? 'Start Level 1 Heist! 🎄' : 'Next'}
            <ChevronRight size={19} />
          </button>
        </div>
      </div>
    </div>
  );
}
