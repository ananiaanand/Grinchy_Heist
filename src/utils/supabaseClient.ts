import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { StealthSaveData } from '../types/stealth';
import { createDefaultStealthSave } from './stealthStorage';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://nuqycagrxjggysdjaqnl.supabase.co';
const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_V9qNgnIeVm1wQwJ8yH9elQ_HI0c_Uu1';

export const supabase: SupabaseClient | null =
  supabaseUrl && supabasePublishableKey
    ? createClient(supabaseUrl, supabasePublishableKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        },
      })
    : null;

export interface PlayerProfile {
  user_id: string;
  username: string;
  grinch_name: string;
  coins: number;
  total_score: number;
  total_stars: number;
  unlocked_level: number;
  hand_guide_seen: boolean;
  save_data: Partial<StealthSaveData> | null;
}

export interface LeaderboardEntry {
  user_id: string;
  username: string;
  grinch_name: string;
  coins: number;
  total_score: number;
  total_stars: number;
  unlocked_level: number;
  updated_at: string;
}

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidUsername(username: string): boolean {
  return /^[a-z0-9_.-]{3,32}$/.test(normalizeUsername(username));
}

export function usernameToInternalEmail(username: string): string {
  return `${normalizeUsername(username)}@players.grinchyheist.local`;
}

/**
 * Attaches "Grinch" as the fixed first name/prefix onto whatever username suffix the player types.
 * Strips accidental duplicate leading "grinch" so both "frost" and "grinch_frost" normalize identically.
 */
export function buildPrefixedGrinchUsername(rawInput: string): {
  username: string;
  grinchName: string;
  suffixValid: boolean;
} {
  const cleanedRaw = rawInput.trim().replace(/^grinch[_\s.-]*/i, '').trim();
  const cleanSuffix = cleanedRaw.toLowerCase().replace(/\s+/g, '_');
  const username = cleanSuffix ? `grinch_${cleanSuffix}` : '';
  const grinchName = cleanedRaw ? `Grinch ${cleanedRaw}`.slice(0, 48) : 'Grinch';
  const suffixValid =
    cleanSuffix.length >= 1 &&
    /^[a-z0-9_.-]+$/.test(cleanSuffix) &&
    username.length >= 3 &&
    username.length <= 32;
  return { username, grinchName, suffixValid };
}

export function mergeSaveWithDefaults(raw?: Partial<StealthSaveData> | null): StealthSaveData {
  const def = createDefaultStealthSave();
  if (!raw || typeof raw !== 'object') return def;
  return {
    coins: Math.max(0, Math.floor(raw.coins ?? def.coins)),
    unlockedLevel: Math.max(1, Math.min(15, Math.floor(raw.unlockedLevel ?? def.unlockedLevel))),
    introSeen: Boolean(raw.introSeen),
    records: raw.records && typeof raw.records === 'object' ? raw.records : {},
    upgrades: {
      speed: Math.min(3, Math.max(0, raw.upgrades?.speed ?? 0)),
      stealth: Math.min(3, Math.max(0, raw.upgrades?.stealth ?? 0)),
      stamina: Math.min(3, Math.max(0, raw.upgrades?.stamina ?? 0)),
      bag: Math.min(3, Math.max(0, raw.upgrades?.bag ?? 0)),
    },
    vendingItems: {
      extraPotions: Math.min(3, Math.max(0, raw.vendingItems?.extraPotions ?? 0)),
      startKeys: Math.min(3, Math.max(0, raw.vendingItems?.startKeys ?? 0)),
      silentBoots: Boolean(raw.vendingItems?.silentBoots),
      cocoaSnack: Boolean(raw.vendingItems?.cocoaSnack),
      magnetGlove: Boolean(raw.vendingItems?.magnetGlove),
      nightGoggles: Boolean(raw.vendingItems?.nightGoggles),
      frostLockpick: Boolean(raw.vendingItems?.frostLockpick),
    },
    equippedHat: Boolean(raw.equippedHat),
    equippedScarf: Boolean(raw.equippedScarf),
    equippedVest: Boolean(raw.equippedVest),
    equippedBelt: Boolean(raw.equippedBelt),
    equippedAntlers: Boolean(raw.equippedAntlers),
    equippedCloak: Boolean(raw.equippedCloak),
    muted: Boolean(raw.muted),
    musicEnabled: raw.musicEnabled ?? true,
  };
}

export function computeProfileTotals(save: StealthSaveData): {
  totalScore: number;
  totalStars: number;
} {
  let totalScore = 0;
  let totalStars = 0;
  for (const rec of Object.values(save.records)) {
    if (!rec) continue;
    totalScore += Math.max(0, Math.floor(rec.bestScore || 0));
    totalStars += Math.max(0, Number(rec.stars || 0));
  }
  return {
    totalScore,
    totalStars: Number(totalStars.toFixed(1)),
  };
}

export async function fetchActiveSessionProfile(): Promise<PlayerProfile | null> {
  if (!supabase) return null;
  const { data: sessionRes } = await supabase.auth.getSession();
  const user = sessionRes.session?.user;
  if (!user) return null;

  const { data, error } = await supabase
    .from('player_profiles')
    .select(
      'user_id, username, grinch_name, coins, total_score, total_stars, unlocked_level, hand_guide_seen, save_data'
    )
    .eq('user_id', user.id)
    .maybeSingle();

  if (error || !data) return null;
  return data as PlayerProfile;
}

export async function signUpWithUsername(params: {
  usernameSuffix: string;
  password: string;
}): Promise<{ profile?: PlayerProfile; error?: string }> {
  if (!supabase) return { error: 'Database client is not configured.' };

  const { username, grinchName, suffixValid } = buildPrefixedGrinchUsername(params.usernameSuffix);
  if (!suffixValid) {
    return { error: 'Add letters or numbers after Grinch to form your username.' };
  }
  if (params.password.length < 6) {
    return { error: 'Password must be at least 6 characters.' };
  }

  const res = await fetch(`${supabaseUrl}/functions/v1/username-signup`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: supabasePublishableKey,
    },
    body: JSON.stringify({
      username,
      password: params.password,
      grinchName,
    }),
  });

  const payload = (await res.json().catch(() => ({}))) as {
    error?: string;
    email?: string;
  };
  if (!res.ok) {
    return { error: payload.error || 'Could not create account.' };
  }

  const { error: signInErr } = await supabase.auth.signInWithPassword({
    email: payload.email || usernameToInternalEmail(username),
    password: params.password,
  });
  if (signInErr) {
    return { error: signInErr.message };
  }

  const profile = await fetchActiveSessionProfile();
  if (!profile) {
    return { error: 'Account created, but failed to load profile.' };
  }
  return { profile };
}

export async function signInWithUsername(params: {
  usernameSuffix: string;
  password: string;
}): Promise<{ profile?: PlayerProfile; error?: string }> {
  if (!supabase) return { error: 'Database client is not configured.' };

  const { username, suffixValid } = buildPrefixedGrinchUsername(params.usernameSuffix);
  if (!suffixValid) {
    return { error: 'Enter your username.' };
  }
  if (!params.password) {
    return { error: 'Enter your password.' };
  }

  const { error: signInErr } = await supabase.auth.signInWithPassword({
    email: usernameToInternalEmail(username),
    password: params.password,
  });
  if (signInErr) {
    return { error: 'Invalid username or password.' };
  }

  const profile = await fetchActiveSessionProfile();
  if (!profile) {
    return { error: 'Signed in, but no player profile was found.' };
  }

  return { profile };
}

export async function signOutPlayer(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function pushPlayerProgressToDb(
  userId: string,
  save: StealthSaveData,
  handGuideSeen: boolean
): Promise<void> {
  if (!supabase || !userId) return;
  const { totalScore, totalStars } = computeProfileTotals(save);
  await supabase
    .from('player_profiles')
    .update({
      coins: Math.max(0, Math.floor(save.coins)),
      total_score: totalScore,
      total_stars: totalStars,
      unlocked_level: Math.max(1, Math.min(15, save.unlockedLevel)),
      hand_guide_seen: handGuideSeen,
      save_data: save,
    })
    .eq('user_id', userId);
}

export async function fetchLeaderboard(limit = 50): Promise<{
  entries: LeaderboardEntry[];
  error?: string;
}> {
  if (!supabase) return { entries: [], error: 'Database unavailable.' };
  const { data, error } = await supabase
    .from('leaderboard_entries')
    .select('user_id, username, grinch_name, coins, total_score, total_stars, unlocked_level, updated_at')
    .order('coins', { ascending: false })
    .order('total_score', { ascending: false })
    .order('total_stars', { ascending: false })
    .order('updated_at', { ascending: true })
    .limit(limit);

  if (error) {
    return { entries: [], error: error.message };
  }
  return { entries: (data ?? []) as LeaderboardEntry[] };
}
