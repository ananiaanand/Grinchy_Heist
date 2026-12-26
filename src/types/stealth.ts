export type ChapterId = 1 | 2 | 3;

export type TileType =
  | 0 // Home room floor (walkable, styled by floorGrid)
  | 1 // Home wall
  | 2 // Tartan Plaid Christmas Carpet (walkable)
  | 3 // Squeaky jingle mat (walkable, extra noise!)
  | 4 // Home furniture / obstacle (blocks movement)
  | 5; // Balcony outdoor terrace floor (walkable, snowy view + railing)

export type RoomFloorStyle = 'wood' | 'gold' | 'blue' | 'green' | 'red' | 'kitchen' | 'marble';

export type GuardKind = 'elf' | 'nutcracker' | 'reindeer' | 'grandma';

export type GuardState = 'patrol' | 'suspicious' | 'chase' | 'returning';

export interface Vec2 {
  x: number;
  y: number;
}

export interface InteriorTheme {
  floorA: string;
  floorB: string;
  wallFill: string;
  wallTop: string;
  carpetBase: string;
  carpetStripeA: string;
  carpetStripeB: string;
  carpetGold: string;
  balconyFloorA: string;
  balconyFloorB: string;
  ambientTint: string;
}

export interface GuardDef {
  id: string;
  kind: GuardKind;
  waypoints: Vec2[]; // tile coordinates
  speed: number; // tiles per second
  visionRange: number; // in tiles
  visionAngleDeg: number; // full cone angle
  lookAnglesDeg?: number[]; // for stationary rotating sentries
  rotateSpeedDeg?: number;
  patrolMode?: 'pingpong' | 'loop'; // Robbery Bob back-and-forth or closed loop
  turnSide?: 'left' | 'right'; // fixed turning direction when reaching an endpoint
  endpointPauseSec?: number; // pause at endpoints while turning
}

export interface CameraDef {
  id: string;
  pos: Vec2; // tile coords
  baseAngleDeg: number;
  sweepDeg: number;
  sweepSpeed: number;
  range: number;
  linkedSwitchId?: string;
}

export interface DoorDef {
  id: string;
  pos: Vec2; // tile coords
  locked: boolean; // requires candy key
  orientation: 'h' | 'v';
}

export interface LaserDef {
  id: string;
  tiles: Vec2[]; // grid tiles blocked/tripped by laser garlands
  linkedSwitchId: string;
}

export interface SwitchDef {
  id: string;
  pos: Vec2;
  label: string;
}

export interface HidingSpotDef {
  id: string;
  pos: Vec2; // tile coords
  kind: 'wardrobe' | 'giftbox' | 'tree_cover';
}

export type LootKind =
  | 'present'
  | 'gold_star'
  | 'cookies'
  | 'gingerbread'
  | 'lollipop'
  | 'candy_cane'
  | 'santa_hat'
  | 'stocking'
  | 'diamond_flake'
  | 'crown';

export interface LootDef {
  id: string;
  pos: Vec2; // tile coords
  kind: LootKind;
  value: number;
}

export interface DecorPropDef {
  kind:
    | 'tree'
    | 'fireplace'
    | 'table'
    | 'snowman'
    | 'oven'
    | 'kitchen'
    | 'dining'
    | 'sofa'
    | 'star_lamp'
    | 'bed'
    | 'plant'
    | 'tv'
    | 'piano'
    | 'bath'
    | 'sink'
    | 'bookshelf'
    | 'desk'
    | 'counter'
    | 'round_dining'
    | 'vault';
  pos: Vec2;
}

export interface LevelDef {
  id: number; // 1 to 15
  chapter: ChapterId;
  name: string;
  subtitle: string;
  theme: InteriorTheme;
  parTimeSec: number;
  requiredLootCount: number;
  grid: TileType[][]; // [row][col]
  floorGrid: RoomFloorStyle[][]; // per-tile room floor style!
  exteriorGrid?: boolean[][]; // true on outdoor lawn/garden tiles surrounding stepped homes
  spawn: Vec2; // tile coords
  exit: Vec2; // tile coords
  keys: Vec2[]; // candy key tile coords
  doors: DoorDef[];
  hidingSpots: HidingSpotDef[];
  loot: LootDef[];
  guards: GuardDef[];
  cameras: CameraDef[];
  switches: SwitchDef[];
  lasers: LaserDef[];
  props: DecorPropDef[];
}

export interface UpgradeLevels {
  speed: number; // 0-3
  stealth: number; // 0-3 (quieter footsteps & harder to spot)
  stamina: number; // 0-3 (longer sprint)
  bag: number; // 0-3 (bonus coin multiplier)
}

export interface LevelRecord {
  stars: number; // 0-3
  bestScore: number;
  bestTimeSec: number;
  allLootCollected: boolean;
  undetected: boolean;
}

export interface VendingItems {
  extraPotions: number; // extra invisibility potion charges held (consumed on level start, up to 2)
  startKeys: number; // extra candy keys held (start level with extra key)
  silentBoots: boolean; // permanent -25% footstep noise
  cocoaSnack: boolean; // permanent +12% stamina/dash snack boost
  magnetGlove: boolean; // permanent 1.85x wider gift pickup radius
  nightGoggles: boolean; // permanent -20% guard/camera spot speed
  frostLockpick: boolean; // permanent +1 bonus candy key per house & faster interact
}

export interface StealthSaveData {
  coins: number;
  unlockedLevel: number; // 1 to 15
  introSeen: boolean;
  records: Record<number, LevelRecord>;
  upgrades: UpgradeLevels;
  vendingItems: VendingItems;
  equippedHat: boolean;
  equippedScarf: boolean;
  equippedVest: boolean;
  equippedBelt: boolean;
  equippedAntlers: boolean;
  equippedCloak: boolean;
  muted: boolean;
  musicEnabled: boolean;
}
