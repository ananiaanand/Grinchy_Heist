import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowLeft,
  DoorOpen,
  HelpCircle,
  Lock,
  LogOut,
  ShoppingBag,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { STEALTH_LEVELS } from '../data/levels';
import { StealthSaveData, UpgradeLevels } from '../types/stealth';
import { UPGRADE_DEFS } from '../utils/stealthStorage';
import { stealthAudio } from '../utils/stealthAudio';
import { mapScreenDelta } from '../utils/orientation';
import {
  build3DGoblin,
  buildDedicatedShop,
  buildDizzyStarsRing,
  buildFlyingSantaSleigh,
  buildGiantChristmasTree,
  buildOrnateTownhouse,
  buildScenicShop,
  buildStreetLamp,
  buildStreetVendorStall,
  buildTownsperson,
  buildVillageEntryArch,
  buildVintageHolidayCar,
  createCobblestoneRoadTexture,
  createSnowTerrainTexture,
  createSpecialChristmasTreeFactory,
  createStarSpriteTexture,
  DedicatedStoreKind,
  ScenicShopKind,
  TownhouseBuildOptions,
} from '../utils/cityStreetArt';
import { PlayArcadeModal } from './PlayArcadeModal';
import { GuideHand, WhiteGuideWidget } from './GuideHand';

export type VendingGearKey =
  | 'extraPotion'
  | 'startKey'
  | 'silentBoots'
  | 'cocoaSnack'
  | 'magnetGlove'
  | 'nightGoggles'
  | 'frostLockpick';
export type CosmeticKey = 'hat' | 'scarf' | 'vest' | 'belt' | 'antlers' | 'cloak';

interface CityStreetHubProps {
  saveData: StealthSaveData;
  playerName?: string;
  allowHandGuide?: boolean;
  justUnlockedLevel?: number | null;
  onDismissUnlocked?: () => void;
  onBackTitle: () => void;
  onOpenLeaderboard?: () => void;
  onSignOut?: () => void;
  onStartLevel: (levelId: number) => void;
  onBuyUpgrade: (key: keyof UpgradeLevels, cost: number) => void;
  onBuyCosmetic: (item: CosmeticKey, cost: number) => void;
  onBuyVendingGear: (item: VendingGearKey, cost: number) => void;
  onAdjustCoins: (delta: number) => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
}

interface BuildingSpot {
  id: string;
  levelId?: number;
  storeKind?: DedicatedStoreKind;
  scenicKind?: ScenicShopKind;
  scenicNote?: string;
  title: string;
  x: number;
  z: number;
  doorX: number;
  doorZ: number;
  unlocked: boolean;
  stars: number;
}

// Warm Alpine Chalet Timber & Slate palette matching realistic snow-blanketed winter cottages
const HOUSE_PALETTES: Array<{
  facadeColor: string;
  trimColor: string;
  roofColor: string;
  gableStyle: TownhouseBuildOptions['gableStyle'];
  floors: number;
}> = [
  { facadeColor: '#4a2818', trimColor: '#f8fafc', roofColor: '#262f3b', gableStyle: 'pointed', floors: 3 },
  { facadeColor: '#2f3b4a', trimColor: '#f1f5f9', roofColor: '#1a222d', gableStyle: 'stepped', floors: 3 },
  { facadeColor: '#5c201e', trimColor: '#f3e7cf', roofColor: '#273540', gableStyle: 'bell', floors: 3 },
  { facadeColor: '#3e2c22', trimColor: '#e2e8f0', roofColor: '#1e293b', gableStyle: 'stepped', floors: 3 },
  { facadeColor: '#2a3f36', trimColor: '#f8fafc', roofColor: '#1c2530', gableStyle: 'pointed', floors: 3 },
  { facadeColor: '#462620', trimColor: '#f5ebd1', roofColor: '#24303c', gableStyle: 'bell', floors: 3 },
];

export function CityStreetHub({
  saveData,
  playerName,
  allowHandGuide = false,
  justUnlockedLevel = null,
  onDismissUnlocked,
  onBackTitle,
  onOpenLeaderboard,
  onSignOut,
  onStartLevel,
  onBuyUpgrade,
  onBuyCosmetic,
  onBuyVendingGear,
  onAdjustCoins,
  onToggleMusic,
}: CityStreetHubProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const minimapRef = useRef<HTMLCanvasElement | null>(null);
  const joystickBaseRef = useRef<HTMLDivElement | null>(null);

  const [activeStore, setActiveStore] = useState<DedicatedStoreKind | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0 });
  const [isSprintingUI, setIsSprintingUI] = useState(false);
  const [nearbySpot, setNearbySpot] = useState<BuildingSpot | null>(null);
  const [streetGuideStep, setStreetGuideStep] = useState<'walk' | 'shops' | 'enter' | null>(() =>
    allowHandGuide && saveData.unlockedLevel === 1 && Object.keys(saveData.records).length === 0
      ? 'walk'
      : null
  );
  const streetGuideStepRef = useRef(streetGuideStep);
  streetGuideStepRef.current = streetGuideStep;

  const joyActiveId = useRef<number | null>(null);
  const activeStoreRef = useRef(activeStore);
  activeStoreRef.current = activeStore;

  // Always start facing +X right through the Santa Claus Village, Finland Entry Arch!
  const inputRef = useRef({
    keys: new Set<string>(),
    joyX: 0,
    joyY: 0,
    touchSprint: false,
    camYaw: -Math.PI / 2,
    camPitch: 0.34,
    enterPressed: false,
  });

  const teleportTargetRef = useRef<{ x: number; z: number } | null>(null);
  const onStartLevelRef = useRef(onStartLevel);
  onStartLevelRef.current = onStartLevel;

  const totalStars = Number(
    Object.values(saveData.records)
      .reduce((sum, r) => sum + (r.stars || 0), 0)
      .toFixed(1)
  );
  const totalCareerScore = Object.values(saveData.records).reduce(
    (sum, r) => sum + (r.bestScore || 0),
    0
  );

  useEffect(() => {
    if (!justUnlockedLevel) return;
    stealthAudio.playKey();
    const timer = window.setTimeout(() => {
      onDismissUnlocked?.();
    }, 5500);
    return () => window.clearTimeout(timer);
  }, [justUnlockedLevel, onDismissUnlocked]);

  // Organized Village Layout:
  // West Entry Arch at x = -53. ALL 15 Houses line ONE side (North z = -14.6); ALL Shops line the opposite side (South z = +14.6)!
  const spots: BuildingSpot[] = (() => {
    const list: BuildingSpot[] = [];

    // North side: All 15 Houses cleanly in ONE straight line (x = -42 to 112 step 11)
    for (let i = 0; i < STEALTH_LEVELS.length; i += 1) {
      const lvl = STEALTH_LEVELS[i];
      const sx = -42 + i * 11;
      list.push({
        id: `house_${lvl.id}`,
        levelId: lvl.id,
        title: lvl.name,
        x: sx,
        z: -14.6,
        doorX: sx,
        doorZ: -10.2,
        unlocked: lvl.id <= saveData.unlockedLevel,
        stars: saveData.records[lvl.id]?.stars ?? 0,
      });
    }

    // South side: All Interactive Stores + Scenic Window Shops on ONE side (x = -42 to 110 step 19)
    const southShops: Array<{
      x: number;
      storeKind?: DedicatedStoreKind;
      scenicKind?: ScenicShopKind;
      title: string;
      note?: string;
    }> = [
      { x: -42, storeKind: 'dress', title: 'Dress Boutique' },
      { x: -23, storeKind: 'potion', title: 'Potion Store' },
      { x: -4, scenicKind: 'food', title: 'Claus Bakery', note: '🥐 Scenic Food Shop: Smells like warm gingerbread & pies!' },
      { x: 15, storeKind: 'equipment', title: 'Equipment Armory' },
      { x: 34, storeKind: 'snacks', title: 'Snacks & Vending' },
      { x: 53, scenicKind: 'food', title: 'Peppermint Cafe', note: '☕ Scenic Candy Cafe: Steaming hot chocolate & pastries!' },
      { x: 72, storeKind: 'arcade', title: 'Play & Win Arcade' },
      { x: 91, scenicKind: 'toy', title: 'Toy Emporium', note: '🧸 Scenic Toy Shop: Toy trains & nutcrackers in the window!' },
      { x: 110, scenicKind: 'dress', title: 'Winter Hatters', note: '🎩 Scenic Milliner: Velvet holiday top hats in the window!' },
    ];

    for (const s of southShops) {
      if (s.storeKind) {
        list.push({
          id: `store_${s.storeKind}`,
          storeKind: s.storeKind,
          title: s.title,
          x: s.x,
          z: 14.6,
          doorX: s.x,
          doorZ: 10.2,
          unlocked: true,
          stars: 0,
        });
      } else if (s.scenicKind) {
        list.push({
          id: `scenic_s_${s.x}`,
          scenicKind: s.scenicKind,
          scenicNote: s.note,
          title: s.title,
          x: s.x,
          z: 14.6,
          doorX: s.x,
          doorZ: 10.2,
          unlocked: false,
          stars: 0,
        });
      }
    }

    return list;
  })();

  const spotsRef = useRef(spots);
  spotsRef.current = spots;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeStoreRef.current) {
        if (e.key === 'Escape') setActiveStore(null);
        return;
      }
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        e.preventDefault();
      }
      if (k === 'e' || k === ' ' || k === 'enter') {
        inputRef.current.enterPressed = true;
      }
      inputRef.current.keys.add(k);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      inputRef.current.keys.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Main 3D Three.js GTA Street Scene
  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#154275');
    scene.fog = new THREE.FogExp2('#143b69', 0.0046);

    // Expanded wider FOV camera view!
    const camera = new THREE.PerspectiveCamera(
      62,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.2,
      280
    );

    const hemi = new THREE.HemisphereLight('#dbeafe', '#64748b', 1.05);
    scene.add(hemi);

    const moonLight = new THREE.DirectionalLight('#fff2cc', 0.95);
    moonLight.position.set(16, 40, 22);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.set(1024, 1024);
    moonLight.shadow.camera.near = 5;
    moonLight.shadow.camera.far = 160;
    moonLight.shadow.camera.left = -80;
    moonLight.shadow.camera.right = 80;
    moonLight.shadow.camera.top = 45;
    moonLight.shadow.camera.bottom = -45;
    scene.add(moonLight);

    // Starry Night Sky + Dense Falling Snow
    const starTex = createStarSpriteTexture();
    const starCount = 260;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      starPos[i * 3] = (Math.random() - 0.5) * 240;
      starPos[i * 3 + 1] = 18 + Math.random() * 48;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 140;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    scene.add(
      new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({
          map: starTex,
          size: 1.85,
          transparent: true,
          alphaTest: 0.15,
          depthWrite: false,
        })
      )
    );

    const snowCount = 720;
    const snowPositions = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i += 1) {
      snowPositions[i * 3] = -68 + Math.random() * 210;
      snowPositions[i * 3 + 1] = Math.random() * 28;
      snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 68;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    scene.add(
      new THREE.Points(
        snowGeo,
        new THREE.PointsMaterial({ color: '#ffffff', size: 0.25, transparent: true, opacity: 0.9 })
      )
    );

    // Sculpted rolling undulating winter snowfield (walkable avenue stays smooth at y = 0; hills rise outside!)
    const snowTex = createSnowTerrainTexture();
    const groundGeo = new THREE.PlaneGeometry(310, 210, 96, 48);
    const gPos = groundGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < gPos.count; i += 1) {
      const lx = gPos.getX(i);
      const ly = gPos.getY(i);
      const wx = lx + 34;
      const wz = -ly;
      const edgeDistZ = Math.max(0, Math.abs(wz) - 20);
      const edgeDistX = wx < -64 ? -64 - wx : wx > 125 ? wx - 125 : 0;
      const hillMask = Math.min(1, Math.max(edgeDistZ / 16, edgeDistX / 20));
      const gentleSlope = Math.sin(wx * 0.055) * Math.cos(wz * 0.075) * 2.4 + Math.cos(wx * 0.028) * 1.4;
      const hillH = hillMask * hillMask * (3.6 + gentleSlope) - Math.pow(Math.max(0, Math.abs(wz) - 44) * 0.04, 2) * 0.5;
      gPos.setZ(i, hillH);
    }
    groundGeo.computeVertexNormals();
    const ground = new THREE.Mesh(
      groundGeo,
      new THREE.MeshStandardMaterial({ map: snowTex, color: '#f3f8ff', roughness: 0.88 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.x = 34;
    ground.receiveShadow = true;
    scene.add(ground);

    // Textured Winter Cobblestone Avenue dusted with snow shoulders
    const roadTex = createCobblestoneRoadTexture();
    const roadMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(198, 10.6),
      new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.85 })
    );
    roadMesh.rotation.x = -Math.PI / 2;
    roadMesh.position.set(34, 0.014, 0);
    roadMesh.receiveShadow = true;
    scene.add(roadMesh);

    // Organic sculpted snowdrift mounds lining road curbs instead of hard rectangular curb blocks
    const driftMat = new THREE.MeshStandardMaterial({ color: '#eef4fb', roughness: 0.86 });
    const driftGeo = new THREE.SphereGeometry(0.95, 10, 7);
    for (const cz of [-5.8, 5.8]) {
      for (let dx = -54; dx <= 122; dx += 3.1) {
        const mound = new THREE.Mesh(driftGeo, driftMat);
        const jitter = ((Math.abs(dx) * 17) % 5) * 0.07;
        mound.scale.set(2.1 + jitter, 0.24 + jitter * 0.25, 0.72 + jitter * 0.3);
        mound.position.set(dx + (cz < 0 ? 0.4 : -0.4), 0.06, cz + Math.sin(dx * 0.35) * 0.14);
        mound.receiveShadow = true;
        scene.add(mound);
      }
    }

    // Golden sparkling fairy-dust trail dots along cottage & shop walkways
    const dustCount = 220;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i += 1) {
      dustPos[i * 3] = -52 + (i / dustCount) * 172;
      dustPos[i * 3 + 1] = 0.22 + ((i * 7) % 5) * 0.16;
      dustPos[i * 3 + 2] = (i % 2 === 0 ? -7.8 : 7.8) + Math.sin(i * 1.9) * 2.1;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    scene.add(
      new THREE.Points(
        dustGeo,
        new THREE.PointsMaterial({
          map: starTex,
          size: 0.42,
          color: '#fde68a',
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
        })
      )
    );

    // 3D Santa Sleigh + 3 Reindeers gliding across the twilight sky overhead
    const flyingSleigh = buildFlyingSantaSleigh();
    flyingSleigh.position.set(14, 21.5, -24);
    flyingSleigh.scale.setScalar(1.25);
    scene.add(flyingSleigh);

    // Giant Central Christmas Tree Plaza (at x = 8, z = 0)
    const plazaIsland = new THREE.Mesh(
      new THREE.CylinderGeometry(4.3, 4.6, 0.22, 24),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.85 })
    );
    plazaIsland.position.set(8, 0.11, 0);
    plazaIsland.receiveShadow = true;
    scene.add(plazaIsland);

    const giantTree = buildGiantChristmasTree();
    giantTree.position.set(8, 0.18, 0);
    scene.add(giantTree);

    // Reference Image #2 Entry Archway at x = -53, z = 0!
    const entryArch = buildVillageEntryArch();
    entryArch.position.set(-53, 0, 0);
    scene.add(entryArch);

    // Overhead Crisscrossing Christmas Fairy String Lights along the 15-house avenue
    const fairyColors = ['#ff2a2a', '#FFD166', '#22c55e', '#ffffff', '#38bdf8'];
    for (let sx = -46; sx <= 120; sx += 11.5) {
      for (let b = 0; b <= 7; b += 1) {
        const t = b / 7;
        const bz = -11 + t * 22;
        const sag = Math.sin(t * Math.PI) * 1.65;
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.16, 8, 8),
          new THREE.MeshBasicMaterial({ color: fairyColors[(b + Math.abs(Math.round(sx))) % fairyColors.length] })
        );
        bulb.position.set(sx, 8.8 - sag, bz);
        scene.add(bulb);
      }
    }

    // Lush Perimeter Forest of Special Christmas Trees framing the 15-house & shop avenue
    const makeSpecialTree = createSpecialChristmasTreeFactory();
    let treeSeed = 0;
    const placeBorderTree = (tx: number, tz: number, baseScale = 1.05) => {
      const s = baseScale + ((treeSeed * 17) % 5) * 0.12;
      const tree = makeSpecialTree(s, treeSeed);
      tree.position.set(tx, 0, tz);
      tree.rotation.y = (treeSeed * 0.95) % (Math.PI * 2);
      scene.add(tree);
      treeSeed += 1;
    };

    // North & South boundaries (dense staggered rows outside z = ±23.5)
    for (const sz of [-25.4, -29.2, -33.2, 25.4, 29.2, 33.2]) {
      const absZ = Math.abs(sz);
      const stagger = absZ > 27 && absZ < 31 ? 2.4 : 0;
      const rowScale = absZ > 31 ? 1.48 : absZ > 27 ? 1.25 : 1.02;
      for (let bx = -52; bx <= 128; bx += 5.5) {
        placeBorderTree(bx + stagger, sz, rowScale);
      }
    }

    // East boundary (far end x >= 122); leave Entry Arch start side (west) open!
    for (const sx of [124.0, 127.8, 131.6]) {
      const isMiddle = Math.abs(sx - 127.8) < 0.5;
      const isOuter = sx > 130;
      const stagger = isMiddle ? 2.1 : 0;
      const colScale = isOuter ? 1.48 : isMiddle ? 1.26 : 1.04;
      for (let bz = -24; bz <= 24; bz += 4.4) {
        placeBorderTree(sx, bz + stagger, colScale);
      }
    }

    // Build all 15 Walk-Around Townhouses + 5 Separate Stores + Scenic Windows
    const solidBoxes: Array<{ minX: number; maxX: number; minZ: number; maxZ: number }> = [
      { minX: 5.6, maxX: 10.4, minZ: -2.4, maxZ: 2.4 }, // Giant Christmas Tree
      { minX: -53.8, maxX: -52.2, minZ: -5.5, maxZ: -4.2 }, // Arch North Pillar
      { minX: -53.8, maxX: -52.2, minZ: 4.2, maxZ: 5.5 }, // Arch South Pillar
    ];
    const portalRings: THREE.Object3D[] = [];

    spots.forEach((spot, idx) => {
      const pal = HOUSE_PALETTES[idx % HOUSE_PALETTES.length];
      const isSouth = spot.z > 0;

      if (spot.storeKind) {
        const store = buildDedicatedShop(spot.storeKind, spot.title);
        store.position.set(spot.x, 0, spot.z);
        if (isSouth) store.rotation.y = Math.PI;
        scene.add(store);
        const ring = store.getObjectByName('portalRing');
        if (ring) portalRings.push(ring);
        solidBoxes.push({
          minX: spot.x - 3.2,
          maxX: spot.x + 3.2,
          minZ: spot.z - 3.0,
          maxZ: spot.z + 3.0,
        });
        return;
      }

      if (spot.scenicKind) {
        const shop = buildScenicShop(
          spot.scenicKind,
          spot.title,
          pal.facadeColor,
          pal.trimColor,
          pal.roofColor
        );
        shop.position.set(spot.x, 0, spot.z);
        if (isSouth) shop.rotation.y = Math.PI;
        scene.add(shop);
      } else {
        const building = buildOrnateTownhouse({
          houseNumber: spot.levelId ?? 0,
          title: spot.title,
          facadeColor: pal.facadeColor,
          trimColor: pal.trimColor,
          roofColor: pal.roofColor,
          gableStyle: pal.gableStyle,
          floors: pal.floors,
          unlocked: spot.unlocked,
          stars: spot.stars,
          isNextTarget: spot.levelId === saveData.unlockedLevel,
        });
        building.position.set(spot.x, 0, spot.z);
        if (isSouth) building.rotation.y = Math.PI;
        scene.add(building);
        const ring = building.getObjectByName('portalRing');
        if (ring) portalRings.push(ring);
      }

      solidBoxes.push({
        minX: spot.x - 3.0,
        maxX: spot.x + 3.0,
        minZ: spot.z - 3.0,
        maxZ: spot.z + 3.0,
      });
    });

    // Collect animated chimney smoke plumes from all cottages and shops
    const chimneySmokes: THREE.Group[] = [];
    scene.traverse((obj) => {
      if (obj.name === 'chimneySmoke' && obj instanceof THREE.Group) {
        chimneySmokes.push(obj);
      }
    });

    // Sidewalk Streetlamps + Christmas Street Vendor Carts along full 15-house street
    for (let lx = -46; lx <= 120; lx += 16) {
      for (const lz of [-6.9, 6.9]) {
        const lamp = buildStreetLamp();
        lamp.position.set(lx, 0, lz);
        scene.add(lamp);
      }
    }

    const vendorPlacements: Array<{ kind: 'cocoa' | 'wreath' | 'pretzel'; x: number; z: number; rotY: number }> = [
      { kind: 'cocoa', x: -36.5, z: -7.7, rotY: 0 },
      { kind: 'wreath', x: -14.5, z: -7.7, rotY: 0 },
      { kind: 'pretzel', x: 18.5, z: -7.7, rotY: 0 },
      { kind: 'cocoa', x: 52.0, z: -7.7, rotY: 0 },
      { kind: 'wreath', x: 96.0, z: -7.7, rotY: 0 },
      { kind: 'wreath', x: -32.5, z: 7.7, rotY: Math.PI },
      { kind: 'pretzel', x: 5.5, z: 7.7, rotY: Math.PI },
      { kind: 'cocoa', x: 43.5, z: 7.7, rotY: Math.PI },
      { kind: 'wreath', x: 82.0, z: 7.7, rotY: Math.PI },
    ];
    for (const v of vendorPlacements) {
      const stall = buildStreetVendorStall(v.kind);
      stall.position.set(v.x, 0, v.z);
      stall.rotation.y = v.rotY;
      scene.add(stall);
      solidBoxes.push({ minX: v.x - 1.2, maxX: v.x + 1.2, minZ: v.z - 0.7, maxZ: v.z + 0.7 });
    }

    // Vintage Holiday Cars cruising the 15-house avenue
    const carConfigs = [
      { color: '#b91c1c', laneZ: -3.2, dir: 1, speed: 6.8, x: -30 },
      { color: '#111827', laneZ: -3.2, dir: 1, speed: 6.8, x: 48 },
      { color: '#0f766e', laneZ: 3.2, dir: -1, speed: 6.4, x: 24 },
      { color: '#9a6b2f', laneZ: 3.2, dir: -1, speed: 6.4, x: 95 },
    ];
    const cars = carConfigs.map((cfg) => {
      const { group, headlights } = buildVintageHolidayCar(cfg.color);
      group.position.set(cfg.x, 0, cfg.laneZ);
      if (cfg.dir < 0) group.rotation.y = Math.PI;
      scene.add(group);
      return { ...cfg, mesh: group, headlights, honkCooldown: 0 };
    });

    // Articulated 3D Humans strolling along sidewalks & gardens
    const humanStyles = [
      ['#4a2c18', '#7f1d1d', '#2b1810'],
      ['#1e3a5f', '#d97706', '#4a3525'],
      ['#14532d', '#111827', '#1f2937'],
      ['#7f1d1d', '#f5ebd1', '#5c3a21'],
      ['#3f3f46', '#166534', '#27272a'],
    ];
    const citizens = Array.from({ length: 22 }, (_, i) => {
      const [coat, hat, hair] = humanStyles[i % humanStyles.length];
      const rig = buildTownsperson(coat, hat, hair);
      const isNorth = i % 2 === 0;
      const baseZ = isNorth ? -9.1 - (i % 3) * 0.45 : 9.1 + (i % 3) * 0.45;
      const startX = -44 + i * 7.4;
      const dir = i % 3 === 0 ? -1 : 1;
      rig.root.position.set(startX, 0, baseZ);
      rig.root.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      scene.add(rig.root);
      const stars = buildDizzyStarsRing();
      stars.visible = false;
      scene.add(stars);
      return {
        rig,
        stars,
        dir,
        baseZ,
        speed: 1.55 + (i % 4) * 0.25,
        phase: Math.random() * 6,
        fallTimer: 0,
        immunity: 0,
        knockVx: 0,
        knockVz: 0,
      };
    });

    // Exact Inside-House Grinch Model — ALWAYS starts at the Santa Claus Village Entry Arch (x = -56, z = 0)!
    const goblin = build3DGoblin(
      saveData.equippedHat,
      saveData.equippedScarf,
      saveData.equippedVest,
      saveData.equippedBelt,
      saveData.equippedAntlers,
      saveData.equippedCloak
    );
    const playerPos = new THREE.Vector3(-56, 0, 0);
    let playerYaw = Math.PI / 2;
    let walkPhase = 0;
    goblin.root.position.copy(playerPos);
    goblin.root.rotation.y = playerYaw;
    scene.add(goblin.root);

    let dragPointerId: number | null = null;
    let lastDragX = 0;
    let lastDragY = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragPointerId = e.pointerId;
      lastDragX = e.clientX;
      lastDragY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (dragPointerId !== e.pointerId) return;
      const mapped = mapScreenDelta(e.clientX - lastDragX, e.clientY - lastDragY);
      lastDragX = e.clientX;
      lastDragY = e.clientY;
      inputRef.current.camYaw -= mapped.dx * 0.0065;
      inputRef.current.camPitch = Math.max(0.14, Math.min(0.95, inputRef.current.camPitch + mapped.dy * 0.0045));
    };
    const onPointerUp = (e: PointerEvent) => {
      if (dragPointerId === e.pointerId) dragPointerId = null;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = Math.max(300, container.clientWidth);
      const h = Math.max(240, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const CAR_HALF_X = 2.35;
    const CAR_HALF_Z = 1.25;

    // Static world bounds + buildings/pillars/trees across the 15-house avenue
    const canStandStatic = (nx: number, nz: number) => {
      if (nx < -60 || nx > 121 || nz < -23.5 || nz > 23.5) return false;
      const r = 0.52;
      for (const box of solidBoxes) {
        if (nx + r > box.minX && nx - r < box.maxX && nz + r > box.minZ && nz - r < box.maxZ) {
          return false;
        }
      }
      return true;
    };

    // Walkable check with anti-deadlock escape around vehicles
    const canStand = (nx: number, nz: number) => {
      if (!canStandStatic(nx, nz)) return false;
      for (const c of cars) {
        const cx = c.mesh.position.x;
        const cz = c.laneZ;
        const nextInside = Math.abs(nx - cx) < CAR_HALF_X && Math.abs(nz - cz) < CAR_HALF_Z;
        if (!nextInside) continue;

        const curInside =
          Math.abs(playerPos.x - cx) < CAR_HALF_X && Math.abs(playerPos.z - cz) < CAR_HALF_Z;
        if (!curInside) return false;

        // Already overlapping (e.g. grazed by car): allow steps that move outward toward safety
        const curDistSq = (playerPos.x - cx) ** 2 + (playerPos.z - cz) ** 2;
        const nextDistSq = (nx - cx) ** 2 + (nz - cz) ** 2;
        if (nextDistSq <= curDistSq) return false;
      }
      return true;
    };

    let lastTime = performance.now();
    let animId = 0;
    let lastNearbyId: string | null = null;
    let lastSprintingUI = false;
    const camDesiredPos = new THREE.Vector3();

    // Snap camera immediately to Grinch's starting view & pre-compile all GPU shaders/textures BEFORE Frame 1
    // so there is zero camera swoop or lazy shader stutter when the Grinch first starts walking!
    {
      const camDist = 13.8;
      const horizDist = camDist * Math.cos(inputRef.current.camPitch);
      const camHeight = 3.2 + camDist * Math.sin(inputRef.current.camPitch);
      camera.position.set(
        playerPos.x + Math.sin(inputRef.current.camYaw) * horizDist,
        camHeight,
        playerPos.z + Math.cos(inputRef.current.camYaw) * horizDist
      );
      camera.lookAt(playerPos.x, 1.8, playerPos.z);
      renderer.compile(scene, camera);
      renderer.render(scene, camera);
      lastTime = performance.now();
    }

    const animate = (now: number) => {
      const dt = Math.min(0.04, (now - lastTime) / 1000);
      lastTime = now;
      const elapsed = now / 1000;

      if (teleportTargetRef.current) {
        playerPos.x = teleportTargetRef.current.x;
        playerPos.z = teleportTargetRef.current.z;
        teleportTargetRef.current = null;
      }

      if (!activeStoreRef.current) {
        const inp = inputRef.current;

        if (inp.keys.has('q')) inp.camYaw += dt * 1.9;
        if (inp.keys.has('c')) inp.camYaw -= dt * 1.9;

        let moveRight = inp.joyX;
        let moveFwd = -inp.joyY;
        if (inp.keys.has('w') || inp.keys.has('arrowup')) moveFwd += 1;
        if (inp.keys.has('s') || inp.keys.has('arrowdown')) moveFwd -= 1;
        if (inp.keys.has('a') || inp.keys.has('arrowleft')) moveRight -= 1;
        if (inp.keys.has('d') || inp.keys.has('arrowright')) moveRight += 1;

        const mag = Math.hypot(moveRight, moveFwd);
        const isMoving = mag > 0.1;
        const isSprinting = isMoving && (inp.keys.has('shift') || inp.touchSprint);
        if (isSprinting !== lastSprintingUI) {
          lastSprintingUI = isSprinting;
          setIsSprintingUI(isSprinting);
        }

        if (isMoving) {
          const nr = moveRight / Math.max(1, mag);
          const nf = moveFwd / Math.max(1, mag);
          const sinY = Math.sin(inp.camYaw);
          const cosY = Math.cos(inp.camYaw);
          const wx = nr * cosY - nf * sinY;
          const wz = -nr * sinY - nf * cosY;

          const speed = isSprinting ? 13.4 : 7.4;
          const nextX = playerPos.x + wx * speed * dt;
          const nextZ = playerPos.z + wz * speed * dt;
          if (canStand(nextX, playerPos.z)) playerPos.x = nextX;
          if (canStand(playerPos.x, nextZ)) playerPos.z = nextZ;

          playerYaw = Math.atan2(wx, wz);
          walkPhase += dt * (isSprinting ? 15 : 9);

          goblin.leftLeg.rotation.x = Math.sin(walkPhase) * (isSprinting ? 0.95 : 0.6);
          goblin.rightLeg.rotation.x = -Math.sin(walkPhase) * (isSprinting ? 0.95 : 0.6);
          goblin.leftArm.rotation.x = -Math.sin(walkPhase) * (isSprinting ? 0.85 : 0.45);
          goblin.rightArm.rotation.x = Math.sin(walkPhase) * (isSprinting ? 0.85 : 0.45);
          goblin.root.position.y = Math.abs(Math.sin(walkPhase)) * (isSprinting ? 0.16 : 0.08);
        } else {
          goblin.leftLeg.rotation.x *= 0.85;
          goblin.rightLeg.rotation.x *= 0.85;
          goblin.leftArm.rotation.x *= 0.85;
          goblin.rightArm.rotation.x *= 0.85;
          goblin.root.position.y = Math.sin(elapsed * 3) * 0.03;
        }
      }

      // Cars blow horn continuously until Grinch moves out of their path (no text banner)
      for (const c of cars) {
        const dxToPlayer = (playerPos.x - c.mesh.position.x) * c.dir;
        const playerInFront =
          Math.abs(playerPos.z - c.laneZ) < 1.85 && dxToPlayer > -CAR_HALF_X && dxToPlayer < 6.4;

        if (playerInFront) {
          c.honkCooldown -= dt;
          if (c.honkCooldown <= 0) {
            stealthAudio.playCarHorn();
            c.honkCooldown = 0.85;
          }
          const flash = Math.sin(elapsed * 18) > 0;
          c.headlights.forEach((hl) => {
            (hl.material as THREE.MeshBasicMaterial).color.set(flash ? '#ffffff' : '#ff4d6d');
          });
        } else {
          c.honkCooldown = 0;
          c.headlights.forEach((hl) => {
            (hl.material as THREE.MeshBasicMaterial).color.set('#fff3b0');
          });
          const nextCarX = c.mesh.position.x + c.dir * c.speed * dt;
          c.mesh.position.x = nextCarX;
          if (c.dir > 0 && c.mesh.position.x > 120) {
            if (Math.abs(playerPos.x - -50) > 4.2 || Math.abs(playerPos.z - c.laneZ) > 2.2) {
              c.mesh.position.x = -50;
            }
          }
          if (c.dir < 0 && c.mesh.position.x < -50) {
            if (Math.abs(playerPos.x - 120) > 4.2 || Math.abs(playerPos.z - c.laneZ) > 2.2) {
              c.mesh.position.x = 120;
            }
          }
        }

        // Hard separation guard: push Grinch cleanly aside onto the road/curb if any car overlaps him
        const ox = playerPos.x - c.mesh.position.x;
        const oz = playerPos.z - c.laneZ;
        if (Math.abs(ox) < CAR_HALF_X && Math.abs(oz) < CAR_HALF_Z) {
          const penX = CAR_HALF_X - Math.abs(ox);
          const penZ = CAR_HALF_Z - Math.abs(oz);
          if (penZ <= penX * 1.15) {
            const pushSignZ = oz !== 0 ? Math.sign(oz) : c.laneZ < 0 ? -1 : 1;
            const pushedZ = c.laneZ + pushSignZ * (CAR_HALF_Z + 0.22);
            if (canStandStatic(playerPos.x, pushedZ)) {
              playerPos.z = pushedZ;
            } else {
              const altZ = c.laneZ - pushSignZ * (CAR_HALF_Z + 0.22);
              if (canStandStatic(playerPos.x, altZ)) playerPos.z = altZ;
            }
          } else {
            const pushSignX = ox !== 0 ? Math.sign(ox) : c.dir;
            const pushedX = c.mesh.position.x + pushSignX * (CAR_HALF_X + 0.22);
            if (canStandStatic(pushedX, playerPos.z)) {
              playerPos.x = pushedX;
            }
          }
        }
      }

      // Sync rendered goblin + camera after collision separation so Grinch never clips inside a vehicle
      goblin.root.position.x = playerPos.x;
      goblin.root.position.z = playerPos.z;
      goblin.root.rotation.y = playerYaw;

      const camDist = 13.8;
      const horizDist = camDist * Math.cos(inputRef.current.camPitch);
      const camHeight = 3.2 + camDist * Math.sin(inputRef.current.camPitch);
      camDesiredPos.set(
        playerPos.x + Math.sin(inputRef.current.camYaw) * horizDist,
        camHeight,
        playerPos.z + Math.cos(inputRef.current.camYaw) * horizDist
      );
      camera.position.lerp(camDesiredPos, Math.min(1, dt * 8));
      camera.lookAt(playerPos.x, 1.8, playerPos.z);

      // Articulated 3D Humans: when Grinch meets/collapses into them, the PERSON falls down, bounces a bit,
      // sees stars, gets back up, and changes their walking path!
      for (const p of citizens) {
        if (p.immunity > 0) p.immunity = Math.max(0, p.immunity - dt);

        const cx = p.rig.root.position.x;
        const cz = p.rig.root.position.z;
        const distToPlayer = Math.hypot(playerPos.x - cx, playerPos.z - cz);

        if (p.fallTimer <= 0 && p.immunity <= 0 && !activeStoreRef.current && distToPlayer < 1.35) {
          p.fallTimer = 1.75;
          p.immunity = 2.6;
          // Push direction away from Grinch & switch citizen's walking path/lane!
          const len = Math.max(0.1, distToPlayer);
          p.knockVx = ((cx - playerPos.x) / len) * 2.8;
          p.knockVz = ((cz - playerPos.z) / len) * 2.0;
          p.dir = cx >= playerPos.x ? 1 : -1;
          const isNorthSide = cz < 0;
          const shiftZ = cz < (isNorthSide ? -9.0 : 9.0) ? 1.15 : -1.15;
          p.baseZ = isNorthSide
            ? Math.max(-10.4, Math.min(-7.6, cz + shiftZ))
            : Math.max(7.6, Math.min(10.4, cz + shiftZ));
          stealthAudio.playSlap();
        }

        if (p.fallTimer > 0) {
          p.fallTimer = Math.max(0, p.fallTimer - dt);
          const t = 1.75 - p.fallTimer;
          let tiltX = 0;
          let yOff = 0;

          if (t < 0.45) {
            // Knocked back & tipping over
            const k = t / 0.45;
            const nx = p.rig.root.position.x + p.knockVx * dt * (1 - k * 0.4);
            const nz = p.rig.root.position.z + p.knockVz * dt * (1 - k * 0.4);
            if (canStand(nx, p.rig.root.position.z)) p.rig.root.position.x = nx;
            if (canStand(p.rig.root.position.x, nz)) p.rig.root.position.z = nz;
            tiltX = -k * (Math.PI / 2 - 0.1);
            yOff = k * 0.36;
          } else if (t < 0.85) {
            // Bounces a bit after hitting the snowy ground!
            const b = (t - 0.45) / 0.4;
            tiltX = -(Math.PI / 2 - 0.1);
            yOff = 0.36 + Math.abs(Math.sin(b * Math.PI)) * 0.42;
          } else if (t < 1.35) {
            // Lying dazed briefly with stars spinning
            tiltX = -(Math.PI / 2 - 0.1);
            yOff = 0.36;
          } else {
            // Gets back up smoothly to walk the new path
            const wake = Math.min(1, (t - 1.35) / 0.4);
            tiltX = -(1 - wake) * (Math.PI / 2 - 0.1);
            yOff = (1 - wake) * 0.36;
          }

          p.rig.root.rotation.x = tiltX;
          p.rig.root.position.y = yOff;
          p.rig.leftArm.rotation.z = tiltX !== 0 ? 0.55 : 0;
          p.rig.rightArm.rotation.z = tiltX !== 0 ? -0.55 : 0;
          p.stars.visible = true;
          p.stars.position.set(
            p.rig.root.position.x,
            yOff + (Math.abs(tiltX) > 0.7 ? 0.95 : 2.15),
            p.rig.root.position.z
          );
          p.stars.rotation.y += dt * 9;

          if (p.fallTimer <= 0) {
            p.rig.root.rotation.x = 0;
            p.rig.root.position.y = 0;
            p.rig.leftArm.rotation.z = 0;
            p.rig.rightArm.rotation.z = 0;
            p.stars.visible = false;
          }
          continue;
        }

        // Smoothly steer Z toward changed sidewalk path while walking in new direction
        p.rig.root.position.z += (p.baseZ - p.rig.root.position.z) * Math.min(1, dt * 3);
        p.rig.root.position.x += p.dir * p.speed * dt;
        if (p.rig.root.position.x > 117) p.dir = -1;
        if (p.rig.root.position.x < -46) p.dir = 1;
        p.rig.root.rotation.y = p.dir > 0 ? Math.PI / 2 : -Math.PI / 2;

        const stride = elapsed * p.speed * 4 + p.phase;
        p.rig.leftLeg.rotation.x = Math.sin(stride) * 0.55;
        p.rig.rightLeg.rotation.x = -Math.sin(stride) * 0.55;
        p.rig.leftArm.rotation.x = -Math.sin(stride) * 0.4;
        p.rig.rightArm.rotation.x = Math.sin(stride) * 0.4;
        p.rig.root.position.y = Math.abs(Math.sin(stride)) * 0.05;
      }

      const treeStar = giantTree.getObjectByName('treeStar');
      if (treeStar) treeStar.rotation.y += dt * 1.4;
      portalRings.forEach((r, idx) => {
        const s = 1 + Math.sin(elapsed * 4 + idx) * 0.12;
        r.scale.set(s, s, 1);
      });

      // Animate glowing colorful chimney smoke plumes rising above winter roofs
      for (const sg of chimneySmokes) {
        const sSeed = (sg.userData.seed as number) || 0;
        sg.children.forEach((puff, idx) => {
          const cycle = ((elapsed * 0.34 + idx / sg.children.length + sSeed) % 1);
          puff.position.y = cycle * 4.4;
          puff.position.x = Math.sin(elapsed * 1.3 + cycle * 4 + sSeed) * (0.28 + cycle * 0.45);
          puff.position.z = Math.cos(elapsed * 1.1 + cycle * 3 + sSeed) * 0.25;
          const baseR = (puff.userData.baseR as number) || 0.55;
          puff.scale.setScalar(baseR * (0.72 + cycle * 1.25));
          const mat = (puff as THREE.Mesh).material as THREE.MeshBasicMaterial;
          mat.opacity = Math.max(0.02, (1 - cycle) * 0.46);
        });
      }

      // Animate 3D Santa Sleigh + 3 Reindeers gliding smoothly across the twilight sky
      const orbitAngle = elapsed * 0.11;
      const sx = playerPos.x + Math.cos(orbitAngle) * 34;
      const sz = -26 + Math.sin(orbitAngle) * 14;
      const nextAngle = orbitAngle + 0.02;
      const nx = playerPos.x + Math.cos(nextAngle) * 34;
      const nz = -26 + Math.sin(nextAngle) * 14;
      flyingSleigh.position.set(sx, 21.5 + Math.sin(elapsed * 1.2) * 1.3, sz);
      flyingSleigh.rotation.y = Math.atan2(-(nz - sz), nx - sx);
      flyingSleigh.rotation.z = Math.sin(elapsed * 1.4) * 0.06;

      const posAttr = snowGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < snowCount; i += 1) {
        let ny = posAttr.getY(i) - dt * 2.2;
        if (ny < 0) ny = 28;
        posAttr.setY(i, ny);
      }
      posAttr.needsUpdate = true;

      let found: BuildingSpot | null = null;
      let bestDist = 3.4;
      for (const s of spotsRef.current) {
        const d = Math.hypot(playerPos.x - s.doorX, playerPos.z - s.doorZ);
        if (d < bestDist) {
          bestDist = d;
          found = s;
        }
      }
      if ((found?.id ?? null) !== lastNearbyId) {
        lastNearbyId = found?.id ?? null;
        setNearbySpot(found);
      }

      if (streetGuideStepRef.current === 'walk' && playerPos.x > -50.2) {
        setStreetGuideStep('shops');
      } else if (streetGuideStepRef.current === 'shops' && found?.levelId === 1) {
        setStreetGuideStep('enter');
      }

      if (inputRef.current.enterPressed) {
        inputRef.current.enterPressed = false;
        if (found) {
          if (found.storeKind) {
            stealthAudio.playClick();
            setActiveStore(found.storeKind);
          } else if (found.scenicKind) {
            stealthAudio.playClick();
          } else if (found.unlocked && found.levelId) {
            stealthAudio.playDoor();
            onStartLevelRef.current(found.levelId);
          } else {
            stealthAudio.playSuspicious();
          }
        }
      }

      // Live GTA Corner Minimap
      const mm = minimapRef.current;
      if (mm) {
        const mctx = mm.getContext('2d');
        if (mctx) {
          const mw = mm.width;
          const mh = mm.height;
          mctx.clearRect(0, 0, mw, mh);
          mctx.fillStyle = '#0b1528';
          mctx.fillRect(0, 0, mw, mh);

          const toMapX = (wx: number) => ((wx + 60) / 184) * (mw - 12) + 6;
          const toMapY = (wz: number) => ((wz + 24) / 48) * (mh - 12) + 6;

          mctx.fillStyle = '#475569';
          mctx.fillRect(6, toMapY(-5.6), mw - 12, toMapY(5.6) - toMapY(-5.6));

          // Entry Arch marker
          mctx.fillStyle = '#ef4444';
          mctx.fillRect(toMapX(-53) - 2, toMapY(-5.5), 4, toMapY(5.5) - toMapY(-5.5));

          // Tree Plaza dot
          mctx.fillStyle = '#16a34a';
          mctx.beginPath();
          mctx.arc(toMapX(8), toMapY(0), 4, 0, Math.PI * 2);
          mctx.fill();

          for (const s of spotsRef.current) {
            const mx = toMapX(s.x);
            const my = toMapY(s.z);
            mctx.fillStyle = s.storeKind
              ? '#72efdd'
              : s.scenicKind
              ? '#38bdf8'
              : s.levelId === saveData.unlockedLevel
              ? '#ff4d6d'
              : s.unlocked
              ? '#FFD166'
              : '#475569';
            mctx.fillRect(mx - 3, my - 3, 6, 6);
          }

          mctx.fillStyle = '#ffffff';
          for (const c of cars) {
            mctx.fillRect(toMapX(c.mesh.position.x) - 2, toMapY(c.laneZ) - 1.5, 4, 3);
          }

          const px = toMapX(playerPos.x);
          const py = toMapY(playerPos.z);
          mctx.fillStyle = '#80ed99';
          mctx.strokeStyle = '#111827';
          mctx.lineWidth = 1.5;
          mctx.beginPath();
          mctx.arc(px, py, 4.2, 0, Math.PI * 2);
          mctx.fill();
          mctx.stroke();
        }
      }

      renderer.render(scene, camera);
      animId = window.requestAnimationFrame(animate);
    };

    animId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [
    saveData.unlockedLevel,
    saveData.equippedHat,
    saveData.equippedScarf,
    saveData.equippedVest,
    saveData.equippedBelt,
    saveData.equippedAntlers,
    saveData.equippedCloak,
    saveData.records,
  ]);

  const updateJoystickFromPointer = (clientX: number, clientY: number) => {
    const base = joystickBaseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxDist = (base.clientWidth || rect.width) * 0.42;
    const mapped = mapScreenDelta(clientX - cx, clientY - cy);
    let dx = mapped.dx;
    let dy = mapped.dy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxDist) {
      dx = (dx / dist) * maxDist;
      dy = (dy / dist) * maxDist;
    }
    setJoyKnob({ x: dx, y: dy });
    inputRef.current.joyX = dx / maxDist;
    inputRef.current.joyY = dy / maxDist;
  };

  const resetJoystick = () => {
    joyActiveId.current = null;
    setJoyKnob({ x: 0, y: 0 });
    inputRef.current.joyX = 0;
    inputRef.current.joyY = 0;
  };

  const handleEnterNearby = () => {
    if (!nearbySpot) return;
    if (nearbySpot.storeKind) {
      stealthAudio.playClick();
      setActiveStore(nearbySpot.storeKind);
    } else if (nearbySpot.unlocked && nearbySpot.levelId) {
      stealthAudio.playDoor();
      onStartLevel(nearbySpot.levelId);
    }
  };

  const speedUpgrade = UPGRADE_DEFS.find((u) => u.key === 'speed')!;
  const stealthUpgrade = UPGRADE_DEFS.find((u) => u.key === 'stealth')!;
  const staminaUpgrade = UPGRADE_DEFS.find((u) => u.key === 'stamina')!;
  const bagUpgrade = UPGRADE_DEFS.find((u) => u.key === 'bag')!;

  const upgradeImageMap: Record<keyof UpgradeLevels, string> = {
    speed: '/images/market/speed-elixir.jpg',
    stealth: '/images/market/velvet-charm.jpg',
    stamina: '/images/market/eggnog-dash.jpg',
    bag: '/images/market/santa-sack.jpg',
  };

  const renderUpgradeRow = (u: typeof speedUpgrade) => {
    const curLvl = saveData.upgrades[u.key];
    const maxed = curLvl >= 3;
    const nextCost = maxed ? 0 : u.costs[curLvl];
    const canAfford = !maxed && saveData.coins >= nextCost;
    return (
      <div key={u.key} className="shop-item">
        <div className="shop-item-top">
          <img src={upgradeImageMap[u.key]} alt={u.title} className="market-item-thumb" />
          <div className="shop-info">
            <strong>
              {u.title} (Lv {curLvl}/3)
            </strong>
            <p>{u.description}</p>
          </div>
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
  };

  return (
    <div className="city-street-screen">
      {!webglFailed ? (
        <div ref={stageRef} className="city-webgl-stage" />
      ) : (
        <div className="city-fallback-grid">
          {spots
            .filter((s) => s.levelId)
            .map((s) => (
              <button
                key={s.id}
                type="button"
                disabled={!s.unlocked}
                className={`level-card ${s.unlocked ? 'unlocked' : 'locked'}`}
                onClick={() => s.levelId && onStartLevel(s.levelId)}
              >
                <strong>House #{s.levelId}</strong>
                <span>{s.title}</span>
              </button>
            ))}
        </div>
      )}

      {/* Floating Top Street HUD */}
      <header className="city-top-hud">
        <div className="city-hud-left">
          <button
            type="button"
            className="hud-btn"
            onClick={() => {
              stealthAudio.playClick();
              onBackTitle();
            }}
          >
            <ArrowLeft size={16} /> Title
          </button>
          {playerName && (
            <div className="ls-pill player-name-pill">
              <span>😈</span>
              <strong>{playerName}</strong>
            </div>
          )}
          <div className="ls-pill">
            <Star size={15} fill="#FFD166" color="#FFD166" />
            <strong>{totalStars}/45</strong>
          </div>
          <div className="ls-pill">
            <span>🏆</span>
            <strong>{totalCareerScore}</strong>
          </div>
          <div className="ls-pill coins">
            <span>🪙</span>
            <strong>{saveData.coins}</strong>
          </div>
        </div>

        <div className="city-hud-right">
          <button
            type="button"
            className="btn-shop-pill"
            onClick={() => {
              stealthAudio.playClick();
              setActiveStore('arcade');
            }}
          >
            🎯 Play &amp; Win
          </button>
          {onOpenLeaderboard && (
            <button
              type="button"
              className="hud-btn white-pill-btn"
              onClick={() => {
                stealthAudio.playClick();
                onOpenLeaderboard();
              }}
              aria-label="Open Leaderboard"
            >
              <Trophy size={16} color="#d97706" />
              <span>Leaderboard</span>
            </button>
          )}
          <button
            type="button"
            className="hud-btn white-pill-btn"
            onClick={() => {
              stealthAudio.playClick();
              setStreetGuideStep((prev) => (prev ? null : 'walk'));
            }}
            aria-label="Beginner Guide"
          >
            <HelpCircle size={16} />
            <span>Guide</span>
          </button>
          {onSignOut && (
            <button
              type="button"
              className="hud-btn white-pill-btn reset-pill"
              onClick={() => {
                stealthAudio.playClick();
                onSignOut();
              }}
              aria-label="Sign Out"
            >
              <LogOut size={15} />
              <span>Sign Out</span>
            </button>
          )}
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
            title={saveData.musicEnabled && !saveData.muted ? 'Sound: ON' : 'Sound: OFF'}
          >
            {saveData.musicEnabled && !saveData.muted ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span>{saveData.musicEnabled && !saveData.muted ? 'Sound: ON' : 'Sound: OFF'}</span>
          </button>
        </div>
      </header>

      {/* GTA-Style Corner Minimap & Quick Navigation */}
      <div className="city-minimap-box">
        {(void justUnlockedLevel, void onDismissUnlocked, null)}
        <canvas ref={minimapRef} width={182} height={88} className="city-minimap-canvas" />
        <button
          type="button"
          className="btn-next-house"
          onClick={() => {
            const nextSpot = spots.find((s) => s.levelId === saveData.unlockedLevel);
            if (nextSpot) {
              teleportTargetRef.current = {
                x: nextSpot.doorX,
                z: nextSpot.doorZ > 0 ? 8.2 : -8.2,
              };
            }
          }}
        >
          📍 Go to House #{saveData.unlockedLevel}
        </button>
      </div>

      {/* Doorway / Specialty Store / Scenic Window Prompt */}
      {nearbySpot && (
        <div className="city-door-prompt">
          {nearbySpot.storeKind ? (
            <button type="button" className="btn-enter-house shop" onClick={handleEnterNearby}>
              <ShoppingBag size={19} /> Enter {nearbySpot.title} (E)
            </button>
          ) : nearbySpot.scenicKind ? (
            <div className="locked-door-banner scenic">{nearbySpot.scenicNote}</div>
          ) : nearbySpot.unlocked ? (
            <div className="enter-btn-guide-wrap">
              <button type="button" className="btn-enter-house" onClick={handleEnterNearby}>
                <DoorOpen size={19} /> Enter House #{nearbySpot.levelId}: {nearbySpot.title} (E)
              </button>
              {allowHandGuide && streetGuideStep === 'enter' && (
                <GuideHand mode="tap" className="street-enter-hand" />
              )}
            </div>
          ) : (
            <div className="locked-door-banner">
              <Lock size={17} /> House #{nearbySpot.levelId} Locked — Complete House #
              {(nearbySpot.levelId ?? 2) - 1} first!
            </div>
          )}
        </div>
      )}

      {/* White Background Street Beginner Guide */}
      {streetGuideStep && !activeStore && (
        <WhiteGuideWidget
          className="street-guide-dock"
          stepText={
            streetGuideStep === 'walk'
              ? 'Village Guide 1/3'
              : streetGuideStep === 'shops'
              ? 'Village Guide 2/3'
              : 'Village Guide 3/3'
          }
          title={
            streetGuideStep === 'walk'
              ? 'Walk Down Snow Street!'
              : streetGuideStep === 'shops'
              ? 'Shops, Cars & Arcade!'
              : 'Enter House #1 to Start!'
          }
          body={
            streetGuideStep === 'walk' ? (
              <>Slide the bottom-left <strong>Joystick</strong> (or use <strong>WASD / Arrows</strong>) to walk right beneath the Christmas Arch toward House #1.</>
            ) : streetGuideStep === 'shops' ? (
              <>Across the cobblestones sit 5 shops (<strong>Potions, Dresses, Gear, Snacks, Play &amp; Win</strong>). Watch for honking cars &amp; citizens, and walk to <strong>House #1</strong> on the left sidewalk!</>
            ) : (
              <>Stand on the glowing ring outside <strong>House #1</strong> and tap <strong>Enter House #1</strong> (or press <strong>E / Enter</strong>) to begin Round 1!</>
            )
          }
          nextLabel={streetGuideStep === 'enter' ? 'Got It! ✓' : 'Next →'}
          onNext={() => {
            stealthAudio.playClick();
            if (streetGuideStep === 'walk') setStreetGuideStep('shops');
            else if (streetGuideStep === 'shops') setStreetGuideStep('enter');
            else setStreetGuideStep(null);
          }}
          onDismiss={() => setStreetGuideStep(null)}
        />
      )}

      {/* GTA Mobile & Desktop Controls */}
      <div className="mobile-controls-layer city-controls">
        <div className="left-controls-cluster">
          <div
            ref={joystickBaseRef}
            className="virtual-joystick-base rb-joystick"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              joyActiveId.current = e.pointerId;
              updateJoystickFromPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (joyActiveId.current === e.pointerId) {
                updateJoystickFromPointer(e.clientX, e.clientY);
              }
            }}
            onPointerUp={resetJoystick}
            onPointerCancel={resetJoystick}
          >
            <span className="joy-arrow up">▲</span>
            <span className="joy-arrow down">▼</span>
            <span className="joy-arrow left">◄</span>
            <span className="joy-arrow right">►</span>
            <div
              className="virtual-joystick-knob rb-knob"
              style={{ transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)` }}
            />
            {allowHandGuide && streetGuideStep === 'walk' && (
              <GuideHand mode="glide" className="joy-guide-hand" />
            )}
          </div>

          <button
            type="button"
            className={`action-circle-btn rb-sprint-btn ${isSprintingUI ? 'sprinting' : ''}`}
            onPointerDown={() => {
              inputRef.current.touchSprint = true;
            }}
            onPointerUp={() => {
              inputRef.current.touchSprint = false;
            }}
            onPointerLeave={() => {
              inputRef.current.touchSprint = false;
            }}
            onPointerCancel={() => {
              inputRef.current.touchSprint = false;
            }}
          >
            <Zap size={22} />
            <span>SPRINT</span>
          </button>
        </div>

        <div className="touch-action-buttons">
          {nearbySpot && (nearbySpot.unlocked || nearbySpot.storeKind) && (
            <button
              type="button"
              className="action-circle-btn hide-btn lit"
              onClick={handleEnterNearby}
            >
              <DoorOpen size={20} />
              <span>ENTER</span>
            </button>
          )}
        </div>
      </div>

      <div className="desktop-key-hint city-hint">
        WASD/Arrows: Walk Around Houses &amp; City • Drag / Q-C: Look Around • Shift: Sprint • E/Enter: Enter House or Shop
      </div>

      {/* 1. PLAY & WIN ARCADE SHOP (Arrow Throwing, Dice Betting, Tic-Tac-Toe) */}
      {activeStore === 'arcade' && (
        <PlayArcadeModal
          coins={saveData.coins}
          onAdjustCoins={onAdjustCoins}
          onClose={() => setActiveStore(null)}
        />
      )}

      {/* 2. POTION STORE */}
      {activeStore === 'potion' && (
        <div className="stealth-overlay" role="dialog" aria-modal="true">
          <div className="stealth-modal shop-modal">
            <div className="modal-top-row widget-header-pill">
              <h2>
                <Sparkles size={20} /> 🧪 Grinchy Potion Store
              </h2>
              <button type="button" className="icon-btn" onClick={() => setActiveStore(null)}>
                <X size={20} />
              </button>
            </div>
            <div className="market-wallet-bar">
              <span>Available Balance:</span>
              <strong>🪙 {saveData.coins} Candy Coins</strong>
            </div>
            <div className="shop-grid">
              <div className="shop-item">
                <div className="shop-item-top">
                  <img
                    src="/images/market/invis-potion.jpg"
                    alt="Invisibility Potion"
                    className="market-item-thumb"
                  />
                  <div className="shop-info">
                    <strong>Extra Invis Potion (+1 Charge) — Stock: {saveData.vendingItems.extraPotions}/2</strong>
                    <p>Carry extra 6-second Invisibility Potions into houses!</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={saveData.vendingItems.extraPotions >= 2 || saveData.coins < 180}
                  className="btn-buy"
                  onClick={() => {
                    stealthAudio.playPotion();
                    onBuyVendingGear('extraPotion', 180);
                  }}
                >
                  {saveData.vendingItems.extraPotions >= 2 ? 'MAX (2)' : '🪙 180'}
                </button>
              </div>
              {renderUpgradeRow(speedUpgrade)}
            </div>
          </div>
        </div>
      )}

      {/* 3. DRESS & COSTUME BOUTIQUE */}
      {activeStore === 'dress' && (
        <div className="stealth-overlay" role="dialog" aria-modal="true">
          <div className="stealth-modal shop-modal">
            <div className="modal-top-row widget-header-pill">
              <h2>
                <Sparkles size={20} /> 👗 North Pole Dress &amp; Costume Shop
              </h2>
              <button type="button" className="icon-btn" onClick={() => setActiveStore(null)}>
                <X size={20} />
              </button>
            </div>
            <div className="market-wallet-bar">
              <span>Available Balance:</span>
              <strong>🪙 {saveData.coins} Candy Coins</strong>
            </div>
            <div className="shop-grid">
              <div className="shop-item">
                <div className="shop-item-top">
                  <img
                    src="/images/market/santa-cap.jpg"
                    alt="Sneaky Santa Cap"
                    className="market-item-thumb"
                  />
                  <div className="shop-info">
                    <strong>Sneaky Santa Cap</strong>
                    <p>Festive red &amp; white Santa hat worn everywhere in city &amp; houses!</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={saveData.equippedHat || saveData.coins < 280}
                  className="btn-buy"
                  onClick={() => {
                    stealthAudio.playKey();
                    onBuyCosmetic('hat', 280);
                  }}
                >
                  {saveData.equippedHat ? 'EQUIPPED' : '🪙 280'}
                </button>
              </div>
              <div className="shop-item">
                <div className="shop-item-top">
                  <img
                    src="/images/market/bell-scarf.jpg"
                    alt="Golden Bell Scarf"
                    className="market-item-thumb"
                  />
                  <div className="shop-info">
                    <strong>Golden Bell Scarf</strong>
                    <p>Warm crimson-and-gold Christmas scarf for your Grinch!</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={saveData.equippedScarf || saveData.coins < 340}
                  className="btn-buy"
                  onClick={() => {
                    stealthAudio.playKey();
                    onBuyCosmetic('scarf', 340);
                  }}
                >
                  {saveData.equippedScarf ? 'EQUIPPED' : '🪙 340'}
                </button>
              </div>
              <div className="shop-item">
                <div className="shop-item-top">
                  <img
                    src="/images/market/elf-vest.jpg"
                    alt="Crimson Elf Coat Vest"
                    className="market-item-thumb"
                  />
                  <div className="shop-info">
                    <strong>Crimson Elf Coat Vest</strong>
                    <p>Swap Grinch&apos;s brown vest for a sharp scarlet North Pole coat!</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={saveData.equippedVest || saveData.coins < 480}
                  className="btn-buy"
                  onClick={() => {
                    stealthAudio.playKey();
                    onBuyCosmetic('vest', 480);
                  }}
                >
                  {saveData.equippedVest ? 'EQUIPPED' : '🪙 480'}
                </button>
              </div>
              <div className="shop-item">
                <div className="shop-item-top">
                  <img
                    src="/images/market/jingle-belt.svg"
                    alt="Golden Sleigh-Bell Belt"
                    className="market-item-thumb"
                  />
                  <div className="shop-info">
                    <strong>Golden Sleigh-Bell Belt</strong>
                    <p>Festive gold-buckled belt with red jingle bells worn in street &amp; houses!</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={saveData.equippedBelt || saveData.coins < 360}
                  className="btn-buy"
                  onClick={() => {
                    stealthAudio.playKey();
                    onBuyCosmetic('belt', 360);
                  }}
                >
                  {saveData.equippedBelt ? 'EQUIPPED' : '🪙 360'}
                </button>
              </div>
              <div className="shop-item">
                <div className="shop-item-top">
                  <img
                    src="/images/market/antler-headband.svg"
                    alt="Reindeer Antler Headband"
                    className="market-item-thumb"
                  />
                  <div className="shop-info">
                    <strong>Reindeer Antler Headband</strong>
                    <p>Playful sleigh-team antlers with a glowing holly charm on top!</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={saveData.equippedAntlers || saveData.coins < 420}
                  className="btn-buy"
                  onClick={() => {
                    stealthAudio.playKey();
                    onBuyCosmetic('antlers', 420);
                  }}
                >
                  {saveData.equippedAntlers ? 'EQUIPPED' : '🪙 420'}
                </button>
              </div>
              <div className="shop-item">
                <div className="shop-item-top">
                  <img
                    src="/images/market/winter-cloak.svg"
                    alt="Velvet Santa Winter Cloak"
                    className="market-item-thumb"
                  />
                  <div className="shop-info">
                    <strong>Velvet Winter Cloak</strong>
                    <p>Plush crimson cloak trimmed in snow-white fur for royal style!</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={saveData.equippedCloak || saveData.coins < 580}
                  className="btn-buy"
                  onClick={() => {
                    stealthAudio.playKey();
                    onBuyCosmetic('cloak', 580);
                  }}
                >
                  {saveData.equippedCloak ? 'EQUIPPED' : '🪙 580'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. STEALTH EQUIPMENT ARMORY */}
      {activeStore === 'equipment' && (
        <div className="stealth-overlay" role="dialog" aria-modal="true">
          <div className="stealth-modal shop-modal">
            <div className="modal-top-row widget-header-pill">
              <h2>
                <Sparkles size={20} /> 🗝️ Stealth Equipment Store
              </h2>
              <button type="button" className="icon-btn" onClick={() => setActiveStore(null)}>
                <X size={20} />
              </button>
            </div>
            <div className="market-wallet-bar">
              <span>Available Balance:</span>
              <strong>🪙 {saveData.coins} Candy Coins</strong>
            </div>
            <div className="shop-grid">
              <div className="shop-item">
                <div className="shop-item-top">
                  <img
                    src="/images/market/candy-key.jpg"
                    alt="Candy Skeleton Key"
                    className="market-item-thumb"
                  />
                  <div className="shop-info">
                    <strong>Candy Skeleton Key — Stock: {saveData.vendingItems.startKeys}/2</strong>
                    <p>Carry spare Candy Keys directly into houses to unlock locked doors!</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={saveData.vendingItems.startKeys >= 2 || saveData.coins < 140}
                  className="btn-buy"
                  onClick={() => {
                    stealthAudio.playKey();
                    onBuyVendingGear('startKey', 140);
                  }}
                >
                  {saveData.vendingItems.startKeys >= 2 ? 'MAX (2)' : '🪙 140'}
                </button>
              </div>
              <div className="shop-item">
                <div className="shop-item-top">
                  <img
                    src="/images/market/snow-boots.jpg"
                    alt="Silent Snow Boots"
                    className="market-item-thumb"
                  />
                  <div className="shop-info">
                    <strong>Silent Snow Boots</strong>
                    <p>Permanent -25% footstep noise on squeaky rugs &amp; sprints!</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={saveData.vendingItems.silentBoots || saveData.coins < 320}
                  className="btn-buy"
                  onClick={() => {
                    stealthAudio.playKey();
                    onBuyVendingGear('silentBoots', 320);
                  }}
                >
                  {saveData.vendingItems.silentBoots ? 'EQUIPPED' : '🪙 320'}
                </button>
              </div>
              {renderUpgradeRow(stealthUpgrade)}
              {renderUpgradeRow(bagUpgrade)}
              <div className="shop-item">
                <div className="shop-item-top">
                  <img
                    src="/images/market/magnet-glove.svg"
                    alt="Candy Magnet Gloves"
                    className="market-item-thumb"
                  />
                  <div className="shop-info">
                    <strong>Candy Magnet Gloves</strong>
                    <p>Permanent ~2× wider loot snatch radius inside all 15 houses!</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={saveData.vendingItems.magnetGlove || saveData.coins < 360}
                  className="btn-buy"
                  onClick={() => {
                    stealthAudio.playKey();
                    onBuyVendingGear('magnetGlove', 360);
                  }}
                >
                  {saveData.vendingItems.magnetGlove ? 'EQUIPPED' : '🪙 360'}
                </button>
              </div>
              <div className="shop-item">
                <div className="shop-item-top">
                  <img
                    src="/images/market/night-goggles.svg"
                    alt="North Pole Night Goggles"
                    className="market-item-thumb"
                  />
                  <div className="shop-info">
                    <strong>North Pole Night Goggles</strong>
                    <p>Permanent -20% guard &amp; Santa-cam detection buildup speed!</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={saveData.vendingItems.nightGoggles || saveData.coins < 420}
                  className="btn-buy"
                  onClick={() => {
                    stealthAudio.playKey();
                    onBuyVendingGear('nightGoggles', 420);
                  }}
                >
                  {saveData.vendingItems.nightGoggles ? 'EQUIPPED' : '🪙 420'}
                </button>
              </div>
              <div className="shop-item">
                <div className="shop-item-top">
                  <img
                    src="/images/market/frost-lockpick.svg"
                    alt="Golden Frost Lockpick"
                    className="market-item-thumb"
                  />
                  <div className="shop-info">
                    <strong>Golden Frost Lockpick</strong>
                    <p>Permanent +1 bonus skeleton key automatically carried into every house!</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={saveData.vendingItems.frostLockpick || saveData.coins < 480}
                  className="btn-buy"
                  onClick={() => {
                    stealthAudio.playKey();
                    onBuyVendingGear('frostLockpick', 480);
                  }}
                >
                  {saveData.vendingItems.frostLockpick ? 'EQUIPPED' : '🪙 480'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. SNACKS & STAMINA VENDING MACHINE */}
      {activeStore === 'snacks' && (
        <div className="stealth-overlay" role="dialog" aria-modal="true">
          <div className="stealth-modal shop-modal">
            <div className="modal-top-row widget-header-pill">
              <h2>
                <Sparkles size={20} /> 🥨 Snack Bar &amp; Stamina Vending Machine
              </h2>
              <button type="button" className="icon-btn" onClick={() => setActiveStore(null)}>
                <X size={20} />
              </button>
            </div>
            <div className="market-wallet-bar">
              <span>Available Balance:</span>
              <strong>🪙 {saveData.coins} Candy Coins</strong>
            </div>
            <div className="shop-grid">
              {renderUpgradeRow(staminaUpgrade)}
              <div className="shop-item">
                <div className="shop-item-top">
                  <img
                    src="/images/market/hot-cocoa.jpg"
                    alt="Spiced Hot Cocoa Vending Snack"
                    className="market-item-thumb"
                  />
                  <div className="shop-info">
                    <strong>Spiced Hot Cocoa Vending Snack</strong>
                    <p>Permanent +12% stamina &amp; sprint speed boost from the street vending machine!</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={saveData.vendingItems.cocoaSnack || saveData.coins < 240}
                  className="btn-buy"
                  onClick={() => {
                    stealthAudio.playLoot();
                    onBuyVendingGear('cocoaSnack', 240);
                  }}
                >
                  {saveData.vendingItems.cocoaSnack ? 'OWNED' : '🪙 240'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
