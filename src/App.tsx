import { Component, ErrorInfo, ReactNode, useEffect, useState } from 'react';
import { STEALTH_LEVELS } from './data/levels';
import { StealthSaveData, UpgradeLevels } from './types/stealth';
import { loadStealthSave, saveStealthData } from './utils/stealthStorage';
import { stealthAudio } from './utils/stealthAudio';
import { TitleScreen } from './components/TitleScreen';
import { LoadingScreen } from './components/LoadingScreen';
import { IntroStoryScreen } from './components/IntroStoryScreen';
import { CityStreetHub, CosmeticKey, VendingGearKey } from './components/CityStreetHub';
import { StealthGameCanvas } from './components/StealthGameCanvas';

class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'Unexpected error' };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Grinchy Heist Error:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="stealth-overlay">
          <div className="stealth-modal">
            <h2>🎄 Oops! Something tripped the alarm!</h2>
            <p>{this.state.message}</p>
            <button
              type="button"
              className="btn-heist-primary"
              onClick={() => window.location.reload()}
            >
              Reload Game
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function GrinchyBobApp() {
  const [{ save: initialSave, wasCorrupted }] = useState(() => loadStealthSave());
  const [saveData, setSaveData] = useState<StealthSaveData>(initialSave);
  const [screen, setScreen] = useState<'loading' | 'title' | 'story' | 'levels' | 'play'>('loading');
  const [activeLevelId, setActiveLevelId] = useState<number>(1);
  const [justUnlockedLevel, setJustUnlockedLevel] = useState<number | null>(null);
  const [corruptNotice, setCorruptNotice] = useState(wasCorrupted);

  useEffect(() => {
    stealthAudio.sync(saveData.muted, saveData.musicEnabled);
  }, [saveData.muted, saveData.musicEnabled]);

  // Unlock Web Audio & fire woodblock tick + haptics ONLY while sound is enabled
  useEffect(() => {
    const soundActive = saveData.musicEnabled && !saveData.muted;
    const onPointerDown = (e: PointerEvent) => {
      if (!soundActive) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-sound-toggle="true"]')) return;
      stealthAudio.unlock();
    };
    const onClick = (e: MouseEvent) => {
      if (!soundActive) return;
      stealthAudio.unlock();
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-sound-toggle="true"]')) return;
      stealthAudio.playClick();
    };
    const onKeyDown = () => {
      if (soundActive) {
        stealthAudio.unlock();
      }
    };
    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('click', onClick, true);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('click', onClick, true);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [saveData.musicEnabled, saveData.muted]);

  const transitionToScreen = (
    next: 'loading' | 'title' | 'story' | 'levels' | 'play',
    withWhoosh = true
  ) => {
    if (withWhoosh) {
      stealthAudio.playWhoosh();
    }
    setScreen(next);
  };

  const updateSave = (updater: (prev: StealthSaveData) => StealthSaveData) => {
    setSaveData((prev) => {
      const next = updater(prev);
      saveStealthData(next);
      return next;
    });
  };

  const activeLevel = STEALTH_LEVELS.find((l) => l.id === activeLevelId) ?? STEALTH_LEVELS[0];

  const handleCompleteLevel = (payload: {
    levelId: number;
    stars: number;
    score: number;
    coinsEarned: number;
    timeSec: number;
    allLoot: boolean;
    undetected: boolean;
  }) => {
    if (payload.levelId < 15 && payload.levelId + 1 > saveData.unlockedLevel) {
      setJustUnlockedLevel(payload.levelId + 1);
    }

    updateSave((prev) => {
      const existing = prev.records[payload.levelId];
      const nextRecord = {
        stars: Math.max(existing?.stars ?? 0, payload.stars),
        bestScore: Math.max(existing?.bestScore ?? 0, payload.score),
        bestTimeSec: existing?.bestTimeSec
          ? Math.min(existing.bestTimeSec, payload.timeSec)
          : payload.timeSec,
        allLootCollected: Boolean(existing?.allLootCollected || payload.allLoot),
        undetected: Boolean(existing?.undetected || payload.undetected),
      };

      return {
        ...prev,
        coins: prev.coins + payload.coinsEarned,
        unlockedLevel: Math.min(
          15,
          Math.max(prev.unlockedLevel, payload.levelId + 1)
        ),
        records: {
          ...prev.records,
          [payload.levelId]: nextRecord,
        },
      };
    });
  };

  const handleBuyUpgrade = (key: keyof UpgradeLevels, cost: number) => {
    updateSave((prev) => {
      if (prev.coins < cost || prev.upgrades[key] >= 3) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        upgrades: {
          ...prev.upgrades,
          [key]: prev.upgrades[key] + 1,
        },
      };
    });
  };

  const handleBuyCosmetic = (item: CosmeticKey, cost: number) => {
    updateSave((prev) => {
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        equippedHat: item === 'hat' ? true : prev.equippedHat,
        equippedScarf: item === 'scarf' ? true : prev.equippedScarf,
        equippedVest: item === 'vest' ? true : prev.equippedVest,
        equippedBelt: item === 'belt' ? true : prev.equippedBelt,
        equippedAntlers: item === 'antlers' ? true : prev.equippedAntlers,
        equippedCloak: item === 'cloak' ? true : prev.equippedCloak,
      };
    });
  };

  const handleAdjustCoins = (delta: number) => {
    updateSave((prev) => ({
      ...prev,
      coins: Math.max(0, prev.coins + delta),
    }));
  };

  const handleBuyVendingGear = (item: VendingGearKey, cost: number) => {
    updateSave((prev) => {
      if (prev.coins < cost) return prev;
      const cur = prev.vendingItems;
      if (item === 'extraPotion' && cur.extraPotions < 2) {
        return {
          ...prev,
          coins: prev.coins - cost,
          vendingItems: { ...cur, extraPotions: cur.extraPotions + 1 },
        };
      }
      if (item === 'startKey' && cur.startKeys < 2) {
        return {
          ...prev,
          coins: prev.coins - cost,
          vendingItems: { ...cur, startKeys: cur.startKeys + 1 },
        };
      }
      if (item === 'silentBoots' && !cur.silentBoots) {
        return {
          ...prev,
          coins: prev.coins - cost,
          vendingItems: { ...cur, silentBoots: true },
        };
      }
      if (item === 'cocoaSnack' && !cur.cocoaSnack) {
        return {
          ...prev,
          coins: prev.coins - cost,
          vendingItems: { ...cur, cocoaSnack: true },
        };
      }
      if (item === 'magnetGlove' && !cur.magnetGlove) {
        return {
          ...prev,
          coins: prev.coins - cost,
          vendingItems: { ...cur, magnetGlove: true },
        };
      }
      if (item === 'nightGoggles' && !cur.nightGoggles) {
        return {
          ...prev,
          coins: prev.coins - cost,
          vendingItems: { ...cur, nightGoggles: true },
        };
      }
      if (item === 'frostLockpick' && !cur.frostLockpick) {
        return {
          ...prev,
          coins: prev.coins - cost,
          vendingItems: { ...cur, frostLockpick: true },
        };
      }
      return prev;
    });
  };

  const handleToggleSound = () => {
    updateSave((prev) => {
      const nextOn = !(prev.musicEnabled && !prev.muted);
      return {
        ...prev,
        musicEnabled: nextOn,
        muted: !nextOn,
      };
    });
  };

  return (
    <div className="heist-root">
      {corruptNotice && (
        <div className="corrupt-banner">
          <span>⚠️ Previous save data was unreadable and safely reset.</span>
          <button type="button" onClick={() => setCorruptNotice(false)}>
            Dismiss
          </button>
        </div>
      )}

      <div key={screen} className="screen-transition-stage">
        {screen === 'loading' && (
          <LoadingScreen onComplete={() => transitionToScreen('title', false)} />
        )}

        {screen === 'title' && (
          <TitleScreen
            muted={saveData.muted}
            musicEnabled={saveData.musicEnabled}
            equippedHat={saveData.equippedHat}
            equippedScarf={saveData.equippedScarf}
            equippedVest={saveData.equippedVest}
            equippedBelt={saveData.equippedBelt}
            equippedAntlers={saveData.equippedAntlers}
            equippedCloak={saveData.equippedCloak}
            onToggleMute={handleToggleSound}
            onToggleMusic={handleToggleSound}
            onPlay={() => {
              if (!saveData.introSeen) {
                transitionToScreen('story', true);
              } else {
                transitionToScreen('levels', true);
              }
            }}
          />
        )}

        {screen === 'story' && (
          <IntroStoryScreen
            equippedHat={saveData.equippedHat}
            equippedScarf={saveData.equippedScarf}
            equippedVest={saveData.equippedVest}
            equippedBelt={saveData.equippedBelt}
            equippedAntlers={saveData.equippedAntlers}
            equippedCloak={saveData.equippedCloak}
            onFinishIntro={() => {
              updateSave((p) => ({ ...p, introSeen: true }));
              transitionToScreen('levels', true);
            }}
          />
        )}

        {screen === 'levels' && (
          <CityStreetHub
            saveData={saveData}
            justUnlockedLevel={justUnlockedLevel}
            onDismissUnlocked={() => setJustUnlockedLevel(null)}
            onBackTitle={() => transitionToScreen('title', true)}
            onStartLevel={(lvlId) => {
              setJustUnlockedLevel(null);
              setActiveLevelId(lvlId);
              transitionToScreen('play', true);
            }}
            onBuyUpgrade={handleBuyUpgrade}
            onBuyCosmetic={handleBuyCosmetic}
            onBuyVendingGear={handleBuyVendingGear}
            onAdjustCoins={handleAdjustCoins}
            onToggleMute={handleToggleSound}
            onToggleMusic={handleToggleSound}
          />
        )}

        {screen === 'play' && (
          <StealthGameCanvas
            key={activeLevel.id}
            level={activeLevel}
            saveData={saveData}
            onExitToLevels={() => transitionToScreen('levels', true)}
            hasNextLevel={activeLevel.id < 15}
            onNextLevel={() => {
              if (activeLevel.id < 15) {
                stealthAudio.playWhoosh();
                setActiveLevelId(activeLevel.id + 1);
              }
            }}
            onCompleteLevel={handleCompleteLevel}
          />
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <GrinchyBobApp />
    </ErrorBoundary>
  );
}
