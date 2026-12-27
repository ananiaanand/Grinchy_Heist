import { StealthSaveData, UpgradeLevels } from '../types/stealth';

export const STEALTH_STORAGE_KEY = 'grinch_robbery_bob_xmas_v1';
export const FRESH_RESET_EPOCH_KEY = 'grinchy_bob_fresh_reset_v3';

export const UPGRADE_DEFS: {
  key: keyof UpgradeLevels;
  title: string;
  description: string;
  icon: string;
  costs: [number, number, number];
}[] = [
  {
    key: 'speed',
    title: 'Turbo Fur Claws',
    description: 'Increases sneaky walk & sprint speed on 2 legs.',
    icon: '🐾',
    costs: [150, 340, 620],
  },
  {
    key: 'stealth',
    title: 'Soft Velvet Nails',
    description: 'Reduces footstep noise radius & slows guard spotting.',
    icon: '🤫',
    costs: [170, 380, 680],
  },
  {
    key: 'stamina',
    title: 'Eggnog Turbo Dash',
    description: 'Boosts your unlimited sprint dash speed by +8% per level.',
    icon: '⚡',
    costs: [140, 310, 580],
  },
  {
    key: 'bag',
    title: 'Santa Sack Multiplier',
    description: 'Earn +15% bonus Candy Coins per upgrade level!',
    icon: '🎁',
    costs: [200, 440, 780],
  },
];

export function createDefaultStealthSave(): StealthSaveData {
  return {
    coins: 0,
    unlockedLevel: 1,
    introSeen: false,
    records: {},
    upgrades: {
      speed: 0,
      stealth: 0,
      stamina: 0,
      bag: 0,
    },
    vendingItems: {
      extraPotions: 0,
      startKeys: 0,
      silentBoots: false,
      cocoaSnack: false,
      magnetGlove: false,
      nightGoggles: false,
      frostLockpick: false,
    },
    equippedHat: false,
    equippedScarf: false,
    equippedVest: false,
    equippedBelt: false,
    equippedAntlers: false,
    equippedCloak: false,
    muted: false,
    musicEnabled: true,
  };
}

export function loadStealthSave(): { save: StealthSaveData; wasCorrupted: boolean } {
  try {
    const raw = window.localStorage.getItem(STEALTH_STORAGE_KEY);
    if (!raw) return { save: createDefaultStealthSave(), wasCorrupted: false };
    const parsed = JSON.parse(raw) as Partial<StealthSaveData>;
    if (!parsed || typeof parsed !== 'object' || typeof parsed.coins !== 'number') {
      throw new Error('Invalid save');
    }
    return {
      save: {
        coins: Math.max(0, Math.floor(parsed.coins)),
        unlockedLevel: Math.max(1, Math.min(15, Math.floor(parsed.unlockedLevel ?? 1))),
        introSeen: Boolean(parsed.introSeen),
        records: parsed.records && typeof parsed.records === 'object' ? parsed.records : {},
        upgrades: {
          speed: Math.min(3, Math.max(0, parsed.upgrades?.speed ?? 0)),
          stealth: Math.min(3, Math.max(0, parsed.upgrades?.stealth ?? 0)),
          stamina: Math.min(3, Math.max(0, parsed.upgrades?.stamina ?? 0)),
          bag: Math.min(3, Math.max(0, parsed.upgrades?.bag ?? 0)),
        },
        vendingItems: {
          extraPotions: Math.min(3, Math.max(0, parsed.vendingItems?.extraPotions ?? 0)),
          startKeys: Math.min(3, Math.max(0, parsed.vendingItems?.startKeys ?? 0)),
          silentBoots: Boolean(parsed.vendingItems?.silentBoots),
          cocoaSnack: Boolean(parsed.vendingItems?.cocoaSnack),
          magnetGlove: Boolean(parsed.vendingItems?.magnetGlove),
          nightGoggles: Boolean(parsed.vendingItems?.nightGoggles),
          frostLockpick: Boolean(parsed.vendingItems?.frostLockpick),
        },
        equippedHat: Boolean(parsed.equippedHat),
        equippedScarf: Boolean(parsed.equippedScarf),
        equippedVest: Boolean(parsed.equippedVest),
        equippedBelt: Boolean(parsed.equippedBelt),
        equippedAntlers: Boolean(parsed.equippedAntlers),
        equippedCloak: Boolean(parsed.equippedCloak),
        muted: Boolean(parsed.muted),
        musicEnabled: parsed.musicEnabled ?? true,
      },
      wasCorrupted: false,
    };
  } catch {
    const fresh = createDefaultStealthSave();
    saveStealthData(fresh);
    return { save: fresh, wasCorrupted: true };
  }
}

export function saveStealthData(save: StealthSaveData): void {
  try {
    window.localStorage.setItem(STEALTH_STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore private browsing / quota failures
  }
}

/**
 * One-time local reset so old pre-update saves (such as Level 3 progress on this computer)
 * start cleanly from Level 1 while preserving new progress saved afterwards.
 */
export function applyFreshStartResetOnce(): void {
  try {
    if (window.localStorage.getItem(FRESH_RESET_EPOCH_KEY) !== '1') {
      window.localStorage.removeItem(STEALTH_STORAGE_KEY);
      window.localStorage.setItem(FRESH_RESET_EPOCH_KEY, '1');
    }
  } catch {
    // Ignore private browsing / storage restrictions
  }
}

/**
 * Erases all local game progress on this browser and restarts from Level 1.
 */
export function resetAllStealthProgress(): StealthSaveData {
  const fresh = createDefaultStealthSave();
  try {
    window.localStorage.removeItem(STEALTH_STORAGE_KEY);
    window.localStorage.setItem(FRESH_RESET_EPOCH_KEY, '1');
    window.localStorage.setItem(STEALTH_STORAGE_KEY, JSON.stringify(fresh));
  } catch {
    // Ignore storage failures
  }
  return fresh;
}
