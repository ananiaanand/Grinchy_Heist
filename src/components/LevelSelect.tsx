import { useState } from 'react';
import {
  ArrowLeft,
  Lock,
  ShoppingBag,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { STEALTH_LEVELS } from '../data/levels';
import { ChapterId, StealthSaveData, UpgradeLevels } from '../types/stealth';
import { UPGRADE_DEFS } from '../utils/stealthStorage';
import { stealthAudio } from '../utils/stealthAudio';
import { ChristmasBackdrop } from './ChristmasBackdrop';

interface LevelSelectProps {
  saveData: StealthSaveData;
  onBackTitle: () => void;
  onStartLevel: (levelId: number) => void;
  onBuyUpgrade: (key: keyof UpgradeLevels, cost: number) => void;
  onBuyCosmetic: (item: 'hat' | 'scarf', cost: number) => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
}

const CHAPTERS: { id: ChapterId; title: string; badge: string }[] = [
  { id: 1, title: 'Chapter 1: Cozy Christmas Cottages', badge: '🏡 Levels 1–5' },
  { id: 2, title: "Chapter 2: Santa's Toy Factory", badge: '🏭 Levels 6–10' },
  { id: 3, title: 'Chapter 3: North Pole Grand Palace', badge: '🏰 Levels 11–15' },
];

export function LevelSelect({
  saveData,
  onBackTitle,
  onStartLevel,
  onBuyUpgrade,
  onBuyCosmetic,
  onToggleMusic,
}: LevelSelectProps) {
  const [showShop, setShowShop] = useState(false);

  const totalStars = Object.values(saveData.records).reduce((sum, r) => sum + (r.stars || 0), 0);

  return (
    <div className="level-select-screen">
      <ChristmasBackdrop density={45} />
      <header className="ls-header">
        <button
          type="button"
          className="hud-btn"
          onClick={() => {
            stealthAudio.playClick();
            onBackTitle();
          }}
        >
          <ArrowLeft size={17} /> Title
        </button>

        <div className="ls-stats">
          <div className="ls-pill">
            <Star size={16} fill="#FFD166" color="#FFD166" />
            <strong>{totalStars} / 45 Stars</strong>
          </div>
          <div className="ls-pill coins">
            <span>🪙</span>
            <strong>{saveData.coins} Candy Coins</strong>
          </div>
          <button
            type="button"
            className="btn-shop-pill"
            onClick={() => {
              stealthAudio.playClick();
              setShowShop(true);
            }}
          >
            <ShoppingBag size={17} /> Hideout Upgrades
          </button>
        </div>

        <div className="ls-audio">
          <button
            type="button"
            data-sound-toggle="true"
            className={`hud-btn ${saveData.musicEnabled && !saveData.muted ? 'active' : ''}`}
            onClick={() => {
              const nextOn = !(saveData.musicEnabled && !saveData.muted);
              if (nextOn) {
                stealthAudio.sync(false, true);
                stealthAudio.unlock();
                stealthAudio.playClick();
              } else {
                stealthAudio.sync(true, false);
              }
              onToggleMusic();
            }}
            aria-label={saveData.musicEnabled && !saveData.muted ? 'Sound: ON' : 'Sound: OFF'}
          >
            {saveData.musicEnabled && !saveData.muted ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
        </div>
      </header>

      <main className="ls-body">
        {CHAPTERS.map((chap) => {
          const levels = STEALTH_LEVELS.filter((l) => l.chapter === chap.id);
          return (
            <section key={chap.id} className="chapter-section">
              <div className="chapter-header">
                <h2>{chap.title}</h2>
                <span className="chapter-badge">{chap.badge}</span>
              </div>
              <div className="levels-grid">
                {levels.map((lvl) => {
                  const unlocked = lvl.id <= saveData.unlockedLevel;
                  const rec = saveData.records[lvl.id];
                  const stars = rec?.stars ?? 0;

                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      disabled={!unlocked}
                      className={`level-card ${unlocked ? 'unlocked' : 'locked'} ${
                        stars === 3 ? 'perfected' : ''
                      }`}
                      onClick={() => {
                        stealthAudio.playClick();
                        onStartLevel(lvl.id);
                      }}
                    >
                      <div className="lc-top">
                        <span className="lc-num">Level {lvl.id}</span>
                        {unlocked ? (
                          <div className="lc-stars">
                            {[1, 2, 3].map((s) => (
                              <Star
                                key={s}
                                size={16}
                                fill={s <= stars ? '#FFD166' : 'none'}
                                color={s <= stars ? '#FFD166' : '#64748b'}
                              />
                            ))}
                          </div>
                        ) : (
                          <Lock size={16} color="#94a3b8" />
                        )}
                      </div>
                      <h3>{lvl.name}</h3>
                      <div className="lc-footer">
                        <span>🎁 {lvl.requiredLootCount} req</span>
                        <span>⏱️ {lvl.parTimeSec}s par</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </main>

      {showShop && (
        <div className="stealth-overlay" role="dialog" aria-modal="true">
          <div className="stealth-modal shop-modal">
            <div className="modal-top-row">
              <h2>
                <Sparkles size={20} /> Grinchy Hideout Shop
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowShop(false)}
                aria-label="Close Shop"
              >
                <X size={20} />
              </button>
            </div>
            <p className="shop-balance">
              Available Balance: <strong>🪙 {saveData.coins} Candy Coins</strong>
            </p>

            <div className="shop-grid">
              {UPGRADE_DEFS.map((u) => {
                const curLvl = saveData.upgrades[u.key];
                const maxed = curLvl >= 3;
                const nextCost = maxed ? 0 : u.costs[curLvl];
                const canAfford = !maxed && saveData.coins >= nextCost;

                return (
                  <div key={u.key} className="shop-item">
                    <div className="shop-icon">{u.icon}</div>
                    <div className="shop-info">
                      <strong>
                        {u.title} (Lv {curLvl}/3)
                      </strong>
                      <p>{u.description}</p>
                    </div>
                    <button
                      type="button"
                      disabled={!canAfford}
                      className="btn-buy"
                      onClick={() => {
                        stealthAudio.playKey();
                        onBuyUpgrade(u.key, nextCost);
                      }}
                    >
                      {maxed ? 'MAXED' : `🪙 ${nextCost}`}
                    </button>
                  </div>
                );
              })}

              <div className="shop-item">
                <div className="shop-icon">🎅</div>
                <div className="shop-info">
                  <strong>Sneaky Santa Cap</strong>
                  <p>Wear a stolen red Santa beanie while creeping on 2 legs!</p>
                </div>
                <button
                  type="button"
                  disabled={saveData.equippedHat || saveData.coins < 250}
                  className="btn-buy"
                  onClick={() => {
                    stealthAudio.playKey();
                    onBuyCosmetic('hat', 250);
                  }}
                >
                  {saveData.equippedHat ? 'EQUIPPED' : '🪙 250'}
                </button>
              </div>

              <div className="shop-item">
                <div className="shop-icon">🧣</div>
                <div className="shop-info">
                  <strong>Golden Bell Scarf</strong>
                  <p>Stylish red-and-gold holiday scarf for your furry green thief!</p>
                </div>
                <button
                  type="button"
                  disabled={saveData.equippedScarf || saveData.coins < 300}
                  className="btn-buy"
                  onClick={() => {
                    stealthAudio.playKey();
                    onBuyCosmetic('scarf', 300);
                  }}
                >
                  {saveData.equippedScarf ? 'EQUIPPED' : '🪙 300'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
