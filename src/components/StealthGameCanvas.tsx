import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  EyeOff,
  FlaskConical,
  HelpCircle,
  KeyRound,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Star,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  GuardState,
  LevelDef,
  StealthSaveData,
  Vec2,
} from '../types/stealth';
import {
  hasLineOfSight,
  isPointInVisionCone,
  moveWithSlide,
  normalizeAngleDeg,
  TILE_SIZE,
  tileCenter,
} from '../utils/levelGeometry';
import {
  drawChristmasGuard,
  drawFurryGreenCreature,
  drawLootIcon,
  drawSantaBeatingGoblin,
} from '../utils/canvasArt';
import {
  createTartanCarpetCanvas,
  drawBalconyFloor,
  drawChristmasCottageYard,
  drawHomeDecorProp,
  drawOutdoorChristmasYard,
  drawRobberyWallTile,
  drawRoomFloorTile,
} from '../utils/homeInteriorArt';
import { stealthAudio } from '../utils/stealthAudio';
import { mapScreenDelta } from '../utils/orientation';
import { GuideHand, WhiteGuideWidget } from './GuideHand';
import { VictoryLeaderboardPreview } from './LeaderboardModal';

interface StealthGameCanvasProps {
  level: LevelDef;
  saveData: StealthSaveData;
  currentUserId?: string | null;
  allowHandGuide?: boolean;
  leaderboardRefreshKey?: number;
  onExitToLevels: () => void;
  onNextLevel: () => void;
  hasNextLevel: boolean;
  onOpenLeaderboard?: () => void;
  onCompleteHandGuide?: () => void;
  onCompleteLevel: (payload: {
    levelId: number;
    stars: number;
    score: number;
    coinsEarned: number;
    timeSec: number;
    allLoot: boolean;
    undetected: boolean;
  }) => void;
}

interface RuntimeGuard {
  id: string;
  kind: LevelDef['guards'][number]['kind'];
  pos: Vec2;
  facingDeg: number;
  waypoints: Vec2[];
  wpIndex: number;
  speed: number;
  visionRange: number;
  visionAngleDeg: number;
  lookAnglesDeg?: number[];
  rotateSpeedDeg: number;
  patrolMode: 'pingpong' | 'loop';
  patrolDir: 1 | -1;
  turnSign: 1 | -1;
  endpointPauseSec: number;
  turningToDeg: number | null;
  state: GuardState;
  alertMeter: number; // 0 to 1
  investigateTarget: Vec2 | null;
  waitTimer: number;
  walkPhase: number;
}

interface NoiseRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface FloatingPopup {
  x: number;
  y: number;
  text: string;
  alpha: number;
  color: string;
}

interface ActionParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  kind: 'dust' | 'spark' | 'star' | 'confetti';
}

interface LootEcho {
  x: number;
  y: number;
  kind: LevelDef['loot'][number]['kind'];
  life: number;
  maxLife: number;
}

export function StealthGameCanvas({
  level,
  saveData,
  currentUserId = null,
  allowHandGuide = false,
  leaderboardRefreshKey = 0,
  onExitToLevels,
  onNextLevel,
  hasNextLevel,
  onOpenLeaderboard,
  onCompleteHandGuide,
  onCompleteLevel,
}: StealthGameCanvasProps) {
  const screenRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const joystickBaseRef = useRef<HTMLDivElement | null>(null);

  const [phase, setPhase] = useState<
    'playing' | 'paused' | 'catching' | 'busted' | 'escaping' | 'victory'
  >('playing');
  const [lootCount, setLootCount] = useState(0);
  const [keysHeld, setKeysHeld] = useState(0);
  const [staminaPct, setStaminaPct] = useState(100);
  const [isSprintingUI, setIsSprintingUI] = useState(false);
  const [bagPulse, setBagPulse] = useState(false);
  const [potionsLeft, setPotionsLeft] = useState(1);
  const [invisRemaining, setInvisRemaining] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isHidden, setIsHidden] = useState(false);
  const [nearbyPrompt, setNearbyPrompt] = useState<string | null>(null);
  const [spottedEver, setSpottedEver] = useState(false);
  const [victoryInfo, setVictoryInfo] = useState<{
    stars: number;
    score: number;
    lootScore: number;
    timeBonus: number;
    stealthBonus: number;
    stolenLoot: number;
    totalLoot: number;
    leftLoot: number;
    prevTotalScore: number;
    newTotalScore: number;
    addedScore: number;
    prevCoins: number;
    newCoins: number;
    coinsEarned: number;
    timeSec: number;
    allLoot: boolean;
    undetected: boolean;
  } | null>(null);
  const [restartSeed, setRestartSeed] = useState(0);
  const [showFullMap, setShowFullMap] = useState(false);
  const [guideStep, setGuideStep] = useState(0);
  const [guideVisible, setGuideVisible] = useState(() => Boolean(allowHandGuide && level.id === 1));
  const guideStepRef = useRef(guideStep);
  guideStepRef.current = guideStep;
  const onCompleteHandGuideRef = useRef(onCompleteHandGuide);
  onCompleteHandGuideRef.current = onCompleteHandGuide;

  const onExitToLevelsRef = useRef(onExitToLevels);
  onExitToLevelsRef.current = onExitToLevels;
  const onCompleteLevelRef = useRef(onCompleteLevel);
  onCompleteLevelRef.current = onCompleteLevel;
  const saveDataRef = useRef(saveData);
  saveDataRef.current = saveData;
  const showFullMapRef = useRef(showFullMap);
  showFullMapRef.current = showFullMap;
  const pinchScaleRef = useRef(1);
  const touchPointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const prevPinchDistRef = useRef<number | null>(null);

  // Mobile virtual joystick visual thumb offset
  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0 });
  const joyActiveId = useRef<number | null>(null);

  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const inputRef = useRef({
    keys: new Set<string>(),
    joyX: 0,
    joyY: 0,
    touchSprint: false,
    actionPressed: false,
    potionPressed: false,
  });

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = () => {
    stealthAudio.playClick();
    if (!document.fullscreenElement) {
      void screenRef.current?.requestFullscreen?.().catch(() => {});
    } else {
      void document.exitFullscreen?.().catch(() => {});
    }
  };

  // Keyboard listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        e.preventDefault();
      }
      if (k === 'p' || k === 'escape') {
        setPhase((prev) => (prev === 'playing' ? 'paused' : prev === 'paused' ? 'playing' : prev));
        return;
      }
      if (k === 'e' || k === ' ') {
        inputRef.current.actionPressed = true;
      }
      if (k === 'q' || k === 'f') {
        inputRef.current.potionPressed = true;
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

  // Main Simulation & Canvas Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rows = level.grid.length;
    const cols = level.grid[0].length;
    const worldW = cols * TILE_SIZE;
    const worldH = rows * TILE_SIZE;
    const carpetPattern = ctx.createPattern(createTartanCarpetCanvas(level.theme), 'repeat');

    // Speed & upgrade tuning (including Vending Store gear!)
    const initialSave = saveDataRef.current;
    const speedBonus = 1 + initialSave.upgrades.speed * 0.12;
    const bootsMul = initialSave.vendingItems?.silentBoots ? 0.75 : 1;
    const noiseMul = Math.max(0.4, (1 - initialSave.upgrades.stealth * 0.14) * bootsMul);

    const playerPos = tileCenter(level.spawn);
    const spawnCenter = { x: playerPos.x, y: playerPos.y };
    setGuideStep(0);
    setGuideVisible(Boolean(allowHandGuide && level.id === 1));
    let playerFacingRad = 0;
    let walkPhase = 0;
    let potionsRemaining = 1 + (initialSave.vendingItems?.extraPotions ?? 0);
    let invisibleTimer = 0;
    let hiddenSpotId: string | null = null;
    let stepCooldown = 0;
    let noiseCooldown = 0;

    let keysCollected =
      (initialSave.vendingItems?.startKeys ?? 0) +
      (initialSave.vendingItems?.frostLockpick ? 1 : 0);
    const pickedKeys = new Set<string>();
    const collectedLoot = new Set<string>();
    let currentScore = 0;
    const openedDoors = new Set<string>();
    const unlockedDoors = new Set<string>();
    const flippedSwitches = new Set<string>();
    const doorAnim = new Map<string, number>();
    const hideBounce = new Map<string, number>();

    let elapsed = 0;
    let wasSpotted = false;
    let cameraX = playerPos.x;
    let cameraY = playerPos.y;
    let actionReachTimer = 0;
    let sprintDustCooldown = 0;
    let catchTimer = 0;
    let escapeTimer = 0;
    let pendingVictorySummary: typeof victoryInfo = null;

    const noiseRings: NoiseRing[] = [];
    const popups: FloatingPopup[] = [];
    const actionParticles: ActionParticle[] = [];
    const lootEchoes: LootEcho[] = [];
    const spawnBurst = (
      bx: number,
      by: number,
      count: number,
      colors: string[],
      speed: number,
      kind: ActionParticle['kind'] = 'spark'
    ) => {
      for (let i = 0; i < count; i += 1) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.6;
        const spd = speed * (0.45 + Math.random() * 0.75);
        actionParticles.push({
          x: bx,
          y: by,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - (kind === 'confetti' ? 50 : 12),
          size: kind === 'dust' ? 4.5 + Math.random() * 3.5 : 3 + Math.random() * 2.5,
          color: colors[i % colors.length],
          life: 0.45 + Math.random() * 0.35,
          maxLife: 0.75,
          kind,
        });
      }
    };
    const snowParticles = Array.from({ length: 42 }, () => ({
      x: Math.random() * worldW,
      y: Math.random() * worldH,
      r: 1 + Math.random() * 2,
      vy: 12 + Math.random() * 18,
    }));

    const guards: RuntimeGuard[] = level.guards.map((g) => {
      const start = tileCenter(g.waypoints[0]);
      const second = g.waypoints[1] ? tileCenter(g.waypoints[1]) : null;
      const initDeg = g.lookAnglesDeg
        ? g.lookAnglesDeg[0]
        : second
        ? (Math.atan2(second.y - start.y, second.x - start.x) * 180) / Math.PI
        : 0;
      return {
        id: g.id,
        kind: g.kind,
        pos: { ...start },
        facingDeg: initDeg,
        waypoints: g.waypoints.map(tileCenter),
        wpIndex: g.waypoints.length > 1 ? 1 : 0,
        speed: g.speed * TILE_SIZE * 0.48,
        visionRange: g.visionRange * TILE_SIZE,
        visionAngleDeg: g.visionAngleDeg,
        lookAnglesDeg: g.lookAnglesDeg,
        rotateSpeedDeg: (g.rotateSpeedDeg ?? 48) * 0.65,
        patrolMode: g.patrolMode ?? 'pingpong',
        patrolDir: 1 as 1 | -1,
        turnSign: (g.turnSide === 'left' ? -1 : 1) as 1 | -1,
        endpointPauseSec: g.endpointPauseSec ?? 1.15,
        turningToDeg: null,
        state: 'patrol',
        alertMeter: 0,
        investigateTarget: null,
        waitTimer: 0,
        walkPhase: Math.random() * 6,
      };
    });

    setLootCount(0);
    setKeysHeld(keysCollected);
    setStaminaPct(100);
    setIsSprintingUI(false);
    setBagPulse(false);
    setPotionsLeft(potionsRemaining);
    setInvisRemaining(0);
    setElapsedSec(0);
    setIsHidden(false);
    setNearbyPrompt(null);
    setSpottedEver(false);
    setVictoryInfo(null);
    setPhase('playing');

    const emitNoise = (x: number, y: number, radiusPx: number, color = '#BDE0FE') => {
      noiseRings.push({
        x,
        y,
        radius: 10,
        maxRadius: radiusPx,
        alpha: 0.7,
        color,
      });
      for (const g of guards) {
        if (g.state === 'chase') continue;
        const d = Math.hypot(g.pos.x - x, g.pos.y - y);
        if (d <= radiusPx) {
          if (g.state !== 'suspicious') {
            stealthAudio.playSuspicious();
          }
          g.state = 'suspicious';
          g.investigateTarget = { x, y };
          g.waitTimer = 2.6;
        }
      }
    };

    let lastTime = performance.now();
    let animId = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Resize canvas cleanly to fit horizontal parent container (clientWidth/Height stays landscape even when CSS-rotated)
      const viewW = Math.max(320, Math.round(canvas.clientWidth || 640));
      const viewH = Math.max(240, Math.round(canvas.clientHeight || 360));
      if (canvas.width !== viewW || canvas.height !== viewH) {
        canvas.width = viewW;
        canvas.height = viewH;
      }

      // Build current blocking sets
      const closedDoorKeys = new Set<string>();
      for (const d of level.doors) {
        if (!openedDoors.has(d.id)) {
          closedDoorKeys.add(`${d.pos.x},${d.pos.y}`);
        }
      }
      const activeLaserKeys = new Set<string>();
      for (const las of level.lasers) {
        if (!flippedSwitches.has(las.linkedSwitchId)) {
          for (const t of las.tiles) {
            activeLaserKeys.add(`${t.x},${t.y}`);
          }
        }
      }

      if (phaseRef.current === 'playing') {
        elapsed += dt;
        setElapsedSec(Math.floor(elapsed));

        // ---- PLAYER MOVEMENT ----
        const inp = inputRef.current;
        let mx = inp.joyX;
        let my = inp.joyY;
        if (inp.keys.has('w') || inp.keys.has('arrowup')) my -= 1;
        if (inp.keys.has('s') || inp.keys.has('arrowdown')) my += 1;
        if (inp.keys.has('a') || inp.keys.has('arrowleft')) mx -= 1;
        if (inp.keys.has('d') || inp.keys.has('arrowright')) mx += 1;

        const mag = Math.hypot(mx, my);
        if (mag > 1) {
          mx /= mag;
          my /= mag;
        }
        const isMoving = mag > 0.12 && !hiddenSpotId;
        const wantsSprint = inp.keys.has('shift') || inp.touchSprint;
        const isSprinting = isMoving && wantsSprint;
        setIsSprintingUI(isSprinting);

        if (actionReachTimer > 0) {
          actionReachTimer = Math.max(0, actionReachTimer - dt);
        }

        if (isMoving) {
          const cocoaBonus = saveDataRef.current.vendingItems?.cocoaSnack ? 1.12 : 1;
          const sprintBoost = (1 + saveDataRef.current.upgrades.stamina * 0.08) * cocoaBonus;
          const baseSpeed = (isSprinting ? 132 * sprintBoost : 78) * speedBonus;
          const next = moveWithSlide(
            level.grid,
            playerPos,
            mx * baseSpeed * dt,
            my * baseSpeed * dt,
            13,
            closedDoorKeys,
            activeLaserKeys
          );
          playerPos.x = next.x;
          playerPos.y = next.y;
          playerFacingRad = Math.atan2(my, mx);
          walkPhase += dt * (isSprinting ? 13.5 : 7.5);

          if (
            guideStepRef.current === 0 &&
            Math.hypot(playerPos.x - spawnCenter.x, playerPos.y - spawnCenter.y) > 42
          ) {
            setGuideStep(1);
            if (level.id === 1) {
              onCompleteHandGuideRef.current?.();
            }
          }
          if (guideStepRef.current === 2 && isSprinting) {
            setGuideStep(3);
          }

          // Spawn sprint dust & frosty speed sparks under goblin's bare feet!
          if (isSprinting) {
            sprintDustCooldown -= dt;
            if (sprintDustCooldown <= 0) {
              sprintDustCooldown = 0.08;
              actionParticles.push({
                x: playerPos.x - Math.cos(playerFacingRad) * 10 + (Math.random() - 0.5) * 6,
                y: playerPos.y + 13 + (Math.random() - 0.5) * 4,
                vx: -Math.cos(playerFacingRad) * 28 + (Math.random() - 0.5) * 16,
                vy: -Math.sin(playerFacingRad) * 18 - 10,
                size: 4.5 + Math.random() * 3,
                color: Math.random() > 0.3 ? 'rgba(255, 255, 255, 0.8)' : '#FFE066',
                life: 0.38,
                maxLife: 0.38,
                kind: 'dust',
              });
            }
          }

          stepCooldown -= dt;
          if (stepCooldown <= 0) {
            stealthAudio.playStep(isSprinting);
            stepCooldown = isSprinting ? 0.28 : 0.48;
          }

          // Noise check (sprint or squeaky rug ~)
          const ptx = Math.floor(playerPos.x / TILE_SIZE);
          const pty = Math.floor(playerPos.y / TILE_SIZE);
          const onSqueakyRug = level.grid[pty]?.[ptx] === 3;

          noiseCooldown -= dt;
          if ((isSprinting || onSqueakyRug) && noiseCooldown <= 0) {
            const radius = (onSqueakyRug ? 165 : 135) * noiseMul;
            emitNoise(playerPos.x, playerPos.y, radius, onSqueakyRug ? '#FFD166' : '#BDE0FE');
            noiseCooldown = onSqueakyRug ? 0.48 : 0.42;
          }
        }

        // ---- INTERACTIONS (Wardrobes, Doors, Switches) ----
        let promptMsg: string | null = null;

        // Check nearby hiding spot
        const nearHide = level.hidingSpots.find((h) => {
          const hc = tileCenter(h.pos);
          return Math.hypot(hc.x - playerPos.x, hc.y - playerPos.y) < TILE_SIZE * 0.9;
        });

        // Check nearby door (open or closed, so player can open AND close doors)
        let nearDoor: (typeof level.doors)[number] | undefined;
        let nearDoorDist = Infinity;
        for (const d of level.doors) {
          const dc = tileCenter(d.pos);
          const dist = Math.hypot(dc.x - playerPos.x, dc.y - playerPos.y);
          if (dist < TILE_SIZE * 1.18 && dist < nearDoorDist) {
            nearDoor = d;
            nearDoorDist = dist;
          }
        }

        // Check nearby switch
        const nearSwitch = level.switches.find((sw) => {
          if (flippedSwitches.has(sw.id)) return false;
          const sc = tileCenter(sw.pos);
          return Math.hypot(sc.x - playerPos.x, sc.y - playerPos.y) < TILE_SIZE * 0.95;
        });

        const nearDoorIsOpen = nearDoor ? openedDoors.has(nearDoor.id) : false;
        const nearDoorIsLocked =
          nearDoor ? Boolean(nearDoor.locked && !unlockedDoors.has(nearDoor.id)) : false;

        if (hiddenSpotId) {
          promptMsg = 'Hidden safely! Press E / Tap Hide to step out';
        } else if (nearSwitch) {
          promptMsg = `Press E / Use to flip ${nearSwitch.label}`;
        } else if (nearDoor) {
          if (nearDoorIsOpen) {
            promptMsg =
              nearDoorDist < TILE_SIZE * 0.52
                ? 'Step clear of doorway to close door'
                : 'Press E / Use to close door';
          } else {
            promptMsg = nearDoorIsLocked
              ? keysCollected > 0
                ? 'Press E / Use to unlock with Candy Key 🔑'
                : 'Locked! Find a Candy Key 🔑'
              : 'Press E / Use to open door';
          }
        } else if (nearHide) {
          promptMsg = 'Press E / Hide to slip inside';
        }
        setNearbyPrompt(promptMsg);

        if (inp.actionPressed) {
          inp.actionPressed = false;
          if (hiddenSpotId) {
            hideBounce.set(hiddenSpotId, 1.0);
            const hc = tileCenter(
              level.hidingSpots.find((h) => h.id === hiddenSpotId)?.pos ?? level.spawn
            );
            spawnBurst(hc.x, hc.y, 7, ['#ffffff', '#FFD166'], 55, 'dust');
            hiddenSpotId = null;
            actionReachTimer = 0.28;
            setIsHidden(false);
            stealthAudio.playHide();
          } else if (nearSwitch) {
            flippedSwitches.add(nearSwitch.id);
            actionReachTimer = 0.28;
            const sc = tileCenter(nearSwitch.pos);
            spawnBurst(sc.x, sc.y, 12, ['#80ed99', '#FFD166', '#ffffff'], 90, 'spark');
            stealthAudio.playSwitch();
            popups.push({
              x: playerPos.x,
              y: playerPos.y - 20,
              text: '⚡ Grid Disabled!',
              alpha: 1,
              color: '#80ed99',
            });
          } else if (nearDoor) {
            const dc = tileCenter(nearDoor.pos);
            if (nearDoorIsOpen) {
              if (nearDoorDist < TILE_SIZE * 0.52) {
                popups.push({
                  x: playerPos.x,
                  y: playerPos.y - 20,
                  text: 'Step clear to close!',
                  alpha: 1,
                  color: '#FFD166',
                });
              } else {
                openedDoors.delete(nearDoor.id);
                actionReachTimer = 0.25;
                spawnBurst(dc.x, dc.y, 6, ['#e2e8f0', '#cbd5e1'], 48, 'dust');
                stealthAudio.playDoor();
                popups.push({
                  x: playerPos.x,
                  y: playerPos.y - 20,
                  text: '🚪 Door Closed',
                  alpha: 1,
                  color: '#BDE0FE',
                });
              }
            } else if (!nearDoorIsLocked) {
              openedDoors.add(nearDoor.id);
              if (guideStepRef.current === 1) setGuideStep(2);
              actionReachTimer = 0.25;
              spawnBurst(dc.x, dc.y, 6, ['#ffffff', '#fde68a'], 52, 'dust');
              stealthAudio.playDoor();
              popups.push({
                x: playerPos.x,
                y: playerPos.y - 20,
                text: '🚪 Door Opened',
                alpha: 1,
                color: '#80ed99',
              });
            } else if (keysCollected > 0) {
              keysCollected -= 1;
              setKeysHeld(keysCollected);
              unlockedDoors.add(nearDoor.id);
              openedDoors.add(nearDoor.id);
              actionReachTimer = 0.28;
              spawnBurst(dc.x, dc.y, 14, ['#FFD166', '#ffffff', '#80ed99'], 85, 'star');
              stealthAudio.playDoor();
              popups.push({
                x: playerPos.x,
                y: playerPos.y - 20,
                text: '🔓 Unlocked!',
                alpha: 1,
                color: '#FFD166',
              });
            } else {
              popups.push({
                x: playerPos.x,
                y: playerPos.y - 20,
                text: '🔒 Need Candy Key!',
                alpha: 1,
                color: '#ff6b6b',
              });
            }
          } else if (nearHide) {
            hiddenSpotId = nearHide.id;
            if (guideStepRef.current === 4) setGuideStep(5);
            hideBounce.set(nearHide.id, 1.0);
            const hc = tileCenter(nearHide.pos);
            playerPos.x = hc.x;
            playerPos.y = hc.y;
            spawnBurst(hc.x, hc.y, 8, ['#ffffff', '#FFD166'], 58, 'dust');
            setIsHidden(true);
            stealthAudio.playHide();
          }
        }

        // ---- PICKUP KEYS & LOOT ----
        level.keys.forEach((kPos, idx) => {
          const kId = `key_${idx}`;
          if (pickedKeys.has(kId)) return;
          const kc = tileCenter(kPos);
          if (Math.hypot(kc.x - playerPos.x, kc.y - playerPos.y) < TILE_SIZE * 0.58) {
            pickedKeys.add(kId);
            keysCollected += 1;
            setKeysHeld(keysCollected);
            spawnBurst(kc.x, kc.y, 12, ['#FFD166', '#ffffff'], 80, 'star');
            stealthAudio.playKey();
            popups.push({
              x: kc.x,
              y: kc.y - 12,
              text: '🔑 Candy Key!',
              alpha: 1,
              color: '#FFD166',
            });
          }
        });

        const pickupRadius = saveDataRef.current.vendingItems?.magnetGlove
          ? TILE_SIZE * 1.18
          : TILE_SIZE * 0.6;
        for (const item of level.loot) {
          if (collectedLoot.has(item.id)) continue;
          const lc = tileCenter(item.pos);
          if (Math.hypot(lc.x - playerPos.x, lc.y - playerPos.y) < pickupRadius) {
            collectedLoot.add(item.id);
            const mult = 1 + saveDataRef.current.upgrades.bag * 0.15;
            const val = Math.max(5, Math.round(item.value * 0.25 * mult));
            currentScore += val;
            setLootCount(collectedLoot.size);
            if (guideStepRef.current <= 2 && collectedLoot.size >= 1) {
              setGuideStep(3);
            } else if (guideStepRef.current === 3 && collectedLoot.size >= 2) {
              setGuideStep(4);
            }
            if (collectedLoot.size >= level.requiredLootCount) {
              setGuideStep(5);
            }
            setBagPulse(true);
            window.setTimeout(() => setBagPulse(false), 260);
            lootEchoes.push({ x: lc.x, y: lc.y, kind: item.kind, life: 0.48, maxLife: 0.48 });
            spawnBurst(lc.x, lc.y, 10, ['#FFD166', '#ffffff', '#80ed99'], 75, 'star');
            stealthAudio.playLoot();
            popups.push({
              x: lc.x,
              y: lc.y - 12,
              text: `+${val}`,
              alpha: 1,
              color: '#FFD166',
            });
          }
        }

        // ---- INVISIBILITY POTION (1 per level run) ----
        if (inp.potionPressed) {
          inp.potionPressed = false;
          if (potionsRemaining > 0 && invisibleTimer <= 0) {
            potionsRemaining -= 1;
            invisibleTimer = 6.0;
            if (guideStepRef.current === 4) setGuideStep(5);
            setPotionsLeft(potionsRemaining);
            setInvisRemaining(6);
            actionReachTimer = 0.35;
            noiseRings.push({
              x: playerPos.x,
              y: playerPos.y,
              radius: 8,
              maxRadius: 68,
              alpha: 0.9,
              color: '#72efdd',
            });
            spawnBurst(playerPos.x, playerPos.y, 16, ['#72efdd', '#FFD166', '#ffffff'], 95, 'star');
            stealthAudio.playPotion();
            popups.push({
              x: playerPos.x,
              y: playerPos.y - 24,
              text: '🧪 Invisible! (6s)',
              alpha: 1,
              color: '#72efdd',
            });
          }
        }
        if (invisibleTimer > 0) {
          invisibleTimer = Math.max(0, invisibleTimer - dt);
          setInvisRemaining(Number(invisibleTimer.toFixed(1)));
        }

        // ---- CAMERAS CHECK ----
        if (!hiddenSpotId && invisibleTimer <= 0) {
          for (const cam of level.cameras) {
            if (cam.linkedSwitchId && flippedSwitches.has(cam.linkedSwitchId)) continue;
            const camPos = tileCenter(cam.pos);
            const angle =
              cam.baseAngleDeg + Math.sin(elapsed * cam.sweepSpeed) * (cam.sweepDeg / 2);
            const sees = isPointInVisionCone(
              level.grid,
              camPos,
              angle,
              cam.range * TILE_SIZE,
              22,
              playerPos,
              closedDoorKeys
            );
            if (sees) {
              if (!wasSpotted) {
                wasSpotted = true;
                setSpottedEver(true);
              }
              stealthAudio.playAlert();
              // Camera alerts nearest guard to chase player!
              let nearest: RuntimeGuard | null = null;
              let bestD = Infinity;
              for (const g of guards) {
                const d = Math.hypot(g.pos.x - playerPos.x, g.pos.y - playerPos.y);
                if (d < bestD) {
                  bestD = d;
                  nearest = g;
                }
              }
              if (nearest && nearest.speed > 0 && hasLineOfSight(level.grid, nearest.pos, playerPos, closedDoorKeys)) {
                nearest.state = 'chase';
                nearest.investigateTarget = { ...playerPos };
                nearest.waitTimer = 3.2;
              }
            }
          }
        }

        // ---- GUARD AI UPDATE ----
        for (const g of guards) {
          const canSeePlayer =
            !hiddenSpotId &&
            invisibleTimer <= 0 &&
            isPointInVisionCone(
              level.grid,
              g.pos,
              g.facingDeg,
              g.visionRange,
              g.visionAngleDeg / 2,
              playerPos,
              closedDoorKeys
            );

          if (canSeePlayer) {
            const goggleStealth = saveDataRef.current.vendingItems?.nightGoggles ? 0.8 : 1.0;
            const spotSpeed =
              ((isSprinting ? 2.6 : 1.85) * goggleStealth) /
              (1 + saveDataRef.current.upgrades.stealth * 0.14);
            g.alertMeter = Math.min(1, g.alertMeter + dt * spotSpeed);
            g.investigateTarget = { ...playerPos };
            if (g.alertMeter >= 0.85) {
              if (g.state !== 'chase') {
                stealthAudio.playAlert();
                if (!wasSpotted) {
                  wasSpotted = true;
                  setSpottedEver(true);
                }
              }
              g.state = 'chase';
              g.waitTimer = 3.0;
            } else if (g.state === 'patrol' || g.state === 'returning') {
              stealthAudio.playSuspicious();
              g.state = 'suspicious';
              g.waitTimer = 2.0;
            }
          } else {
            g.alertMeter = Math.max(0, g.alertMeter - dt * 0.9);
          }

          if (g.state === 'chase') {
            if (g.speed === 0) {
              if (g.investigateTarget) {
                const targetDeg =
                  (Math.atan2(g.investigateTarget.y - g.pos.y, g.investigateTarget.x - g.pos.x) *
                    180) /
                  Math.PI;
                g.facingDeg = targetDeg;
              }
              g.waitTimer -= dt;
              if (g.waitTimer <= 0 && !canSeePlayer) g.state = 'patrol';
            } else if (g.investigateTarget) {
              const dx = g.investigateTarget.x - g.pos.x;
              const dy = g.investigateTarget.y - g.pos.y;
              const dist = Math.hypot(dx, dy);
              if (dist > 6) {
                const chaseSpeed = Math.max(g.speed * 1.95, 92);
                const next = moveWithSlide(
                  level.grid,
                  g.pos,
                  (dx / dist) * chaseSpeed * dt,
                  (dy / dist) * chaseSpeed * dt,
                  12,
                  closedDoorKeys,
                  activeLaserKeys
                );
                g.pos = next;
                g.facingDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
                g.walkPhase += dt * 13;
              }
              if (!canSeePlayer) {
                g.waitTimer -= dt;
                if (g.waitTimer <= 0) {
                  g.state = 'returning';
                  g.waitTimer = 0.4;
                }
              }
            }
          } else if (g.state === 'suspicious') {
            // Stay strictly on the dotted path: look toward the noise source without leaving the dots!
            if (g.investigateTarget) {
              const targetDeg =
                (Math.atan2(g.investigateTarget.y - g.pos.y, g.investigateTarget.x - g.pos.x) * 180) /
                Math.PI;
              const diff = normalizeAngleDeg(targetDeg - g.facingDeg);
              const turnStep = 140 * dt;
              g.facingDeg =
                Math.abs(diff) <= turnStep
                  ? targetDeg
                  : normalizeAngleDeg(g.facingDeg + Math.sign(diff) * turnStep);
            }
            g.waitTimer -= dt;
            if (g.waitTimer <= 0) {
              g.state = 'patrol';
              g.waitTimer = 0.25;
            }
          } else if (g.state === 'returning') {
            // Walk directly back onto the defined dotted path waypoint before resuming strict dot patrol
            const target = g.waypoints[g.wpIndex] ?? g.waypoints[0];
            const dx = target.x - g.pos.x;
            const dy = target.y - g.pos.y;
            const dist = Math.hypot(dx, dy);
            const stepLen = g.speed * 1.2 * dt;
            if (dist <= Math.max(5, stepLen)) {
              g.pos.x = target.x;
              g.pos.y = target.y;
              g.state = 'patrol';
              g.waitTimer = 0.25;
            } else {
              const next = moveWithSlide(
                level.grid,
                g.pos,
                (dx / dist) * stepLen,
                (dy / dist) * stepLen,
                10,
                closedDoorKeys,
                activeLaserKeys
              );
              g.pos = next;
              g.facingDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
              g.walkPhase += dt * 5;
            }
          } else {
            // Strict Dot-by-Dot Patrol strictly following defined path waypoints & fixed-side turning!
            if (g.speed === 0) {
              g.facingDeg = normalizeAngleDeg(g.facingDeg + g.turnSign * g.rotateSpeedDeg * dt);
            } else if (g.waypoints.length > 1) {
              if (g.turningToDeg !== null) {
                const turnRate = 280;
                const step = turnRate * dt;
                const shortestDiff = normalizeAngleDeg(g.turningToDeg - g.facingDeg);
                if (Math.abs(shortestDiff) <= step) {
                  g.facingDeg = g.turningToDeg;
                  g.turningToDeg = null;
                } else {
                  const turnStepSign =
                    Math.abs(Math.abs(shortestDiff) - 180) < 1 ? g.turnSign : Math.sign(shortestDiff);
                  g.facingDeg = normalizeAngleDeg(g.facingDeg + turnStepSign * step);
                }
              } else if (g.waitTimer > 0) {
                g.waitTimer -= dt;
                if (g.waitTimer <= 0) {
                  const target = g.waypoints[g.wpIndex];
                  g.turningToDeg =
                    (Math.atan2(target.y - g.pos.y, target.x - g.pos.x) * 180) / Math.PI;
                }
              } else {
                const target = g.waypoints[g.wpIndex];
                const dx = target.x - g.pos.x;
                const dy = target.y - g.pos.y;
                const dist = Math.hypot(dx, dy);
                const stepLen = g.speed * dt;
                if (dist <= Math.max(3, stepLen)) {
                  g.pos.x = target.x;
                  g.pos.y = target.y;
                  const arrivedIdx = g.wpIndex;
                  if (g.patrolMode === 'pingpong') {
                    const hitEndpoint =
                      g.wpIndex + g.patrolDir >= g.waypoints.length || g.wpIndex + g.patrolDir < 0;
                    if (hitEndpoint) {
                      g.patrolDir = (g.patrolDir * -1) as 1 | -1;
                    }
                    g.wpIndex += g.patrolDir;
                    g.waitTimer = hitEndpoint ? g.endpointPauseSec : 0.08;
                  } else {
                    g.wpIndex = (g.wpIndex + 1) % g.waypoints.length;
                    g.waitTimer = arrivedIdx === 0 ? g.endpointPauseSec : 0.08;
                  }
                } else {
                  const nx = g.pos.x + (dx / dist) * stepLen;
                  const ny = g.pos.y + (dy / dist) * stepLen;
                  const tx = Math.floor(nx / TILE_SIZE);
                  const ty = Math.floor(ny / TILE_SIZE);
                  const tKey = `${tx},${ty}`;
                  const blockedByClosedDoorOrLaser =
                    closedDoorKeys.has(tKey) || activeLaserKeys.has(tKey);
                  if (blockedByClosedDoorOrLaser) {
                    if (g.patrolMode === 'pingpong') {
                      g.patrolDir = (g.patrolDir * -1) as 1 | -1;
                      g.wpIndex = Math.max(0, Math.min(g.waypoints.length - 1, g.wpIndex + g.patrolDir));
                    } else {
                      g.wpIndex = (g.wpIndex - 1 + g.waypoints.length) % g.waypoints.length;
                    }
                    g.waitTimer = 0.45;
                  } else {
                    g.pos.x = nx;
                    g.pos.y = ny;
                  }
                  g.facingDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
                  g.walkPhase += dt * 4.2;
                }
              }
            }
          }

          // Catch player check -> triggers animated Santa-beating-goblin sequence!
          if (
            !hiddenSpotId &&
            invisibleTimer <= 0 &&
            Math.hypot(g.pos.x - playerPos.x, g.pos.y - playerPos.y) < 23
          ) {
            stealthAudio.playBusted();
            catchTimer = 0;
            spawnBurst(playerPos.x, playerPos.y, 14, ['#FFD166', '#ff4d6d', '#ffffff'], 95, 'star');
            setPhase('catching');
            break;
          }
        }

        // ---- CHECK EXIT VICTORY -> triggers celebratory escape hop + confetti! ----
        if (collectedLoot.size >= level.requiredLootCount) {
          const exitCenter = tileCenter(level.exit);
          if (Math.hypot(exitCenter.x - playerPos.x, exitCenter.y - playerPos.y) < TILE_SIZE * 0.56) {
            const finalTime = Math.max(0.5, Number(elapsed.toFixed(1)));
            const allLoot = collectedLoot.size === level.loot.length;
            const undetected = !wasSpotted;
            const bonusSpan = Math.max(1, level.loot.length - level.requiredLootCount);
            const lootShare =
              1.0 +
              0.5 * Math.min(1, (collectedLoot.size - level.requiredLootCount) / bonusSpan);
            const speedShare =
              finalTime <= level.parTimeSec
                ? 0.75
                : 0.75 * Math.max(0.15, level.parTimeSec / Math.max(1, finalTime));
            const stealthShare = undetected ? 0.75 : 0.25;
            const stars = Math.min(
              3,
              Math.max(1, Math.round((lootShare + speedShare + stealthShare) * 10) / 10)
            );

            const curSave = saveDataRef.current;
            const timeBonus = Math.max(0, Math.round(level.parTimeSec - finalTime));
            const stealthBonus = undetected ? 50 : 0;
            const totalScore = currentScore + timeBonus + stealthBonus;
            const baseCoins =
              25 +
              (level.id - 1) * 7 +
              Math.round(stars * 5) +
              (allLoot ? 8 : 0) +
              (undetected ? 6 : 0);
            const coinsEarned = Math.round(
              baseCoins * (1 + curSave.upgrades.bag * 0.15)
            );

            const prevTotalScore = Object.values(curSave.records).reduce(
              (sum, r) => sum + (r.bestScore || 0),
              0
            );
            const prevBestForLevel = curSave.records[level.id]?.bestScore ?? 0;
            const addedScore = Math.max(totalScore, 0);
            const newTotalScore =
              prevTotalScore + Math.max(0, totalScore - prevBestForLevel);
            const prevCoins = curSave.coins;
            const newCoins = prevCoins + coinsEarned;

            pendingVictorySummary = {
              stars,
              score: totalScore,
              lootScore: currentScore,
              timeBonus,
              stealthBonus,
              stolenLoot: collectedLoot.size,
              totalLoot: level.loot.length,
              leftLoot: Math.max(0, level.loot.length - collectedLoot.size),
              prevTotalScore,
              newTotalScore,
              addedScore,
              prevCoins,
              newCoins,
              coinsEarned,
              timeSec: finalTime,
              allLoot,
              undetected,
            };
            escapeTimer = 0;
            stealthAudio.playVictory();
            spawnBurst(exitCenter.x, exitCenter.y, 24, ['#FFD166', '#D62828', '#80ed99', '#ffffff'], 135, 'confetti');
            setPhase('escaping');
          }
        }
      } else if (phaseRef.current === 'catching') {
        catchTimer += dt;
        if (Math.floor((catchTimer - dt) * 4.5) !== Math.floor(catchTimer * 4.5)) {
          spawnBurst(playerPos.x, playerPos.y - 6, 6, ['#FFD166', '#ffffff'], 70, 'star');
        }
        if (catchTimer >= 1.65) {
          setPhase('busted');
        }
      } else if (phaseRef.current === 'escaping') {
        escapeTimer += dt;
        const ec = tileCenter(level.exit);
        playerPos.x += (ec.x - playerPos.x) * Math.min(1, dt * 8);
        playerPos.y += (ec.y - playerPos.y) * Math.min(1, dt * 8);
        if (escapeTimer >= 0.85 && pendingVictorySummary) {
          setVictoryInfo(pendingVictorySummary);
          setPhase('victory');
          onCompleteLevelRef.current({
            levelId: level.id,
            ...pendingVictorySummary,
            timeSec: Math.round(pendingVictorySummary.timeSec),
          });
          pendingVictorySummary = null;
        }
      }

      // ---- UPDATE ANIMATIONS (Door swings, Hiding bounces, Particles, Loot Echoes) ----
      for (const d of level.doors) {
        const target = openedDoors.has(d.id) ? 1 : 0;
        const cur = doorAnim.get(d.id) ?? target;
        doorAnim.set(d.id, cur + (target - cur) * Math.min(1, dt * 11));
      }
      for (const [hid, bVal] of hideBounce.entries()) {
        const nextB = Math.max(0, bVal - dt * 3.5);
        if (nextB === 0) hideBounce.delete(hid);
        else hideBounce.set(hid, nextB);
      }
      for (let i = actionParticles.length - 1; i >= 0; i -= 1) {
        const ap = actionParticles[i];
        ap.x += ap.vx * dt;
        ap.y += ap.vy * dt;
        if (ap.kind === 'confetti') ap.vy += 120 * dt;
        ap.life -= dt;
        if (ap.life <= 0) actionParticles.splice(i, 1);
      }
      for (let i = lootEchoes.length - 1; i >= 0; i -= 1) {
        const le = lootEchoes[i];
        le.y -= dt * 52;
        le.life -= dt;
        if (le.life <= 0) lootEchoes.splice(i, 1);
      }
      for (let i = noiseRings.length - 1; i >= 0; i -= 1) {
        const nr = noiseRings[i];
        nr.radius += dt * 230;
        nr.alpha = Math.max(0, 1 - nr.radius / nr.maxRadius);
        if (nr.radius >= nr.maxRadius) noiseRings.splice(i, 1);
      }
      for (let i = popups.length - 1; i >= 0; i -= 1) {
        const pp = popups[i];
        pp.y -= dt * 28;
        pp.alpha -= dt * 1.1;
        if (pp.alpha <= 0) popups.splice(i, 1);
      }
      for (const sp of snowParticles) {
        sp.y += sp.vy * dt;
        if (sp.y > worldH) {
          sp.y = -4;
          sp.x = Math.random() * worldW;
        }
      }

      // Dynamic Full-Screen Horizontal Camera Zoom + 2-Finger Pinch / Full-House Overview (always landscape!)
      const baseZoom = Math.max(1.1, Math.min(2.6, Math.max(viewW / (13.5 * TILE_SIZE), viewH / (8.5 * TILE_SIZE))));
      const fitAllZoom = Math.min(viewW / worldW, viewH / worldH) * 0.94;
      const desiredFactor = showFullMapRef.current
        ? Math.min(1, fitAllZoom / baseZoom)
        : pinchScaleRef.current;
      const zoom = Math.max(fitAllZoom, Math.min(baseZoom * 1.45, baseZoom * desiredFactor));

      const visibleWorldW = viewW / zoom;
      const visibleWorldH = viewH / zoom;
      const halfVisW = visibleWorldW / 2;
      const halfVisH = visibleWorldH / 2;

      const isOverview = zoom <= fitAllZoom * 1.12;
      const targetCamX =
        isOverview || worldW <= visibleWorldW
          ? worldW / 2
          : Math.max(halfVisW, Math.min(worldW - halfVisW, playerPos.x));
      const targetCamY =
        isOverview || worldH <= visibleWorldH
          ? worldH / 2
          : Math.max(halfVisH, Math.min(worldH - halfVisH, playerPos.y));
      cameraX += (targetCamX - cameraX) * Math.min(1, dt * 8);
      cameraY += (targetCamY - cameraY) * Math.min(1, dt * 8);

      // ==================== RENDER WORLD ====================
      // Lush green Christmas hedges & lawn surrounding the house (Robbery Bob style!)
      ctx.fillStyle = '#265018';
      ctx.fillRect(0, 0, viewW, viewH);

      ctx.save();
      const shakeX = phaseRef.current === 'catching' ? Math.sin(catchTimer * 48) * 5.5 : 0;
      const shakeY = phaseRef.current === 'catching' ? Math.cos(catchTimer * 42) * 4.5 : 0;
      ctx.translate(viewW / 2 + shakeX, viewH / 2 + shakeY);
      ctx.scale(zoom, zoom);
      ctx.translate(-cameraX, -cameraY);

      if (level.exteriorGrid) {
        drawChristmasCottageYard(ctx, worldW, worldH, level.exteriorGrid, level.exit, elapsed, level.id);
      } else {
        drawOutdoorChristmasYard(ctx, worldW, worldH, elapsed);
      }

      // Tiles (Robbery Bob 2.5D Cream Walls, Multi-Color Diamond Floors, Tartan Carpets & Balconies)
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < cols; x += 1) {
          const tile = level.grid[y][x];
          const px = x * TILE_SIZE;
          const py = y * TILE_SIZE;

          if (tile === 5) {
            const isTopEdge = level.grid[y - 1]?.[x] === 1;
            const isBottomEdge = level.grid[y + 1]?.[x] === 1;
            drawBalconyFloor(ctx, px, py, x, y, level.theme, isTopEdge, isBottomEdge, elapsed);
          } else if (tile === 2) {
            // Tartan Plaid Teddy-Bear & Snowflake Carpet with crisp flat rug edge borders
            ctx.fillStyle = carpetPattern ?? level.theme.carpetBase;
            ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
            ctx.fillStyle = '#f5ebd1';
            if (level.grid[y - 1]?.[x] !== 2) ctx.fillRect(px, py, TILE_SIZE, 2.5);
            if (level.grid[y + 1]?.[x] !== 2) ctx.fillRect(px, py + TILE_SIZE - 2.5, TILE_SIZE, 2.5);
            if (level.grid[y]?.[x - 1] !== 2) ctx.fillRect(px, py, 2.5, TILE_SIZE);
            if (level.grid[y]?.[x + 1] !== 2) ctx.fillRect(px + TILE_SIZE - 2.5, py, 2.5, TILE_SIZE);
          } else if (tile === 3) {
            // Squeaky jingle mat
            ctx.fillStyle = '#d97706';
            ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
            ctx.strokeStyle = '#FFD166';
            ctx.lineWidth = 2;
            ctx.strokeRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);
            ctx.font = '14px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('🔔', px + TILE_SIZE / 2, py + TILE_SIZE / 2 + 5);
          } else if (tile !== 1) {
            const roomStyle = level.floorGrid[y]?.[x] ?? 'gold';
            drawRoomFloorTile(ctx, px, py, x, y, roomStyle);
          }
        }
      }

      // Draw 2.5D Cream-Topped Walls after floors so interior drop shadows overlap room floors cleanly
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < cols; x += 1) {
          if (level.grid[y][x] === 1) {
            drawRobberyWallTile(
              ctx,
              level.grid,
              level.floorGrid,
              x,
              y,
              x * TILE_SIZE,
              y * TILE_SIZE,
              level.exteriorGrid
            );
          }
        }
      }

      // Warm cozy interior lighting wash
      ctx.fillStyle = level.theme.ambientTint;
      ctx.fillRect(0, 0, worldW, worldH);

      // Home Props (Oven, Kitchen, Dining Area, Tables, Sofa, Fireplace, Christmas Tree, Stars!)
      for (const pr of level.props) {
        drawHomeDecorProp(ctx, pr, elapsed);
      }

      // Guard Spotted Patrol Paths: snowy-white star spots along every route, glowing BRIGHT RED where guard arrives!
      const drawPathSpot = (
        sx: number,
        sy: number,
        outerR: number,
        phaseOffset: number,
        isCorner: boolean,
        guardPos: { x: number; y: number },
        guardFacingDeg: number
      ) => {
        const distToGuard = Math.hypot(sx - guardPos.x, sy - guardPos.y);
        const angleToSpotDeg = (Math.atan2(sy - guardPos.y, sx - guardPos.x) * 180) / Math.PI;
        const aheadDiff = Math.abs(normalizeAngleDeg(angleToSpotDeg - guardFacingDeg));
        const isActiveRed = distToGuard <= 36 || (distToGuard <= 74 && aheadDiff <= 45);

        ctx.save();
        ctx.translate(sx, sy);

        if (isActiveRed) {
          const redPulse = 1 + Math.sin(elapsed * 10) * 0.14;
          ctx.fillStyle = 'rgba(255, 30, 45, 0.36)';
          ctx.beginPath();
          ctx.arc(0, 0, (outerR + 4.5) * redPulse, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ff1e2d';
          ctx.strokeStyle = '#fff1f2';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(0, 0, (isCorner ? 6.2 : 5.2) * redPulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          // Crisp spotted floor marker with tiny inner star shimmer
          ctx.globalAlpha = 0.78 + Math.sin(elapsed * 4 + phaseOffset) * 0.12;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(0, 0, isCorner ? 4.4 : 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ffe066';
          ctx.beginPath();
          ctx.arc(0, 0, isCorner ? 1.8 : 1.3, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      };

      for (const g of guards) {
        if (g.speed <= 0 || g.waypoints.length < 2) continue;

        const segCount = g.patrolMode === 'loop' ? g.waypoints.length : g.waypoints.length - 1;
        // Subtle dashed connector under the spots showing the guard's exact route
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([4, 7]);
        ctx.beginPath();
        g.waypoints.forEach((wp, idx) => {
          if (idx === 0) ctx.moveTo(wp.x, wp.y);
          else ctx.lineTo(wp.x, wp.y);
        });
        if (g.patrolMode === 'loop') ctx.closePath();
        ctx.stroke();
        ctx.restore();

        for (let i = 0; i < segCount; i += 1) {
          const a = g.waypoints[i];
          const b = g.waypoints[(i + 1) % g.waypoints.length];
          const segDist = Math.hypot(b.x - a.x, b.y - a.y);
          if (segDist < 1) continue;
          const stepPx = 22;
          const count = Math.max(1, Math.floor(segDist / stepPx));
          drawPathSpot(a.x, a.y, 6.2, a.x * 0.05 + a.y * 0.05, true, g.pos, g.facingDeg);
          for (let s = 1; s < count; s += 1) {
            const t = s / count;
            const sx = a.x + (b.x - a.x) * t;
            const sy = a.y + (b.y - a.y) * t;
            drawPathSpot(sx, sy, 4.8, sx * 0.05 + sy * 0.05, false, g.pos, g.facingDeg);
          }
        }
        if (g.patrolMode !== 'loop') {
          const endWp = g.waypoints[g.waypoints.length - 1];
          drawPathSpot(endWp.x, endWp.y, 6.2, endWp.x * 0.05 + endWp.y * 0.05, true, g.pos, g.facingDeg);
        }
      }

      // Hiding Spots (with squash-and-stretch bounce animation when entering/exiting!)
      for (const h of level.hidingSpots) {
        const hc = tileCenter(h.pos);
        const occupied = hiddenSpotId === h.id;
        const bounce = hideBounce.get(h.id) ?? 0;
        const scalePop = 1 + Math.sin(bounce * Math.PI) * 0.22;
        ctx.save();
        ctx.translate(hc.x, hc.y);
        ctx.scale(scalePop, 2 - scalePop);
        // Drop shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
        ctx.beginPath();
        ctx.roundRect(-15, -13, 37, 37, 7);
        ctx.fill();

        ctx.fillStyle = h.kind === 'wardrobe' ? '#fef3c7' : '#ef4444';
        ctx.beginPath();
        ctx.roundRect(-18, -18, 36, 36, 7);
        ctx.fill();
        ctx.strokeStyle = occupied ? '#22c55e' : '#111827';
        ctx.lineWidth = occupied ? 3 : 2.2;
        ctx.stroke();
        ctx.font = '19px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(h.kind === 'wardrobe' ? '🚪' : '🎁', 0, 7);
        if (occupied) {
          // Blinking glowing red eyes peeking out!
          const blinkEye = Math.sin(elapsed * 2.4) > 0.94 ? 0.5 : 2.3;
          ctx.fillStyle = '#ff1e2d';
          ctx.beginPath();
          ctx.ellipse(-4, -3, 2.3, blinkEye, 0, 0, Math.PI * 2);
          ctx.ellipse(4, -3, 2.3, blinkEye, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Doors (smooth animated hinge swing from closed 0° <-> open 90°)
      for (const d of level.doors) {
        const px = d.pos.x * TILE_SIZE;
        const py = d.pos.y * TILE_SIZE;
        const openRatio = doorAnim.get(d.id) ?? (openedDoors.has(d.id) ? 1 : 0);
        const isLocked = Boolean(d.locked && !unlockedDoors.has(d.id));

        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
        if (d.orientation === 'h') {
          ctx.fillRect(px + 2, py + TILE_SIZE * 0.42, TILE_SIZE - 4, TILE_SIZE * 0.16);
          ctx.fillStyle = '#3e2723';
          ctx.fillRect(px, py + TILE_SIZE * 0.32, 5, TILE_SIZE * 0.36);
          ctx.fillRect(px + TILE_SIZE - 5, py + TILE_SIZE * 0.32, 5, TILE_SIZE * 0.36);
        } else {
          ctx.fillRect(px + TILE_SIZE * 0.42, py + 2, TILE_SIZE * 0.16, TILE_SIZE - 4);
          ctx.fillStyle = '#3e2723';
          ctx.fillRect(px + TILE_SIZE * 0.32, py, TILE_SIZE * 0.36, 5);
          ctx.fillRect(px + TILE_SIZE * 0.32, py + TILE_SIZE - 5, TILE_SIZE * 0.36, 5);
        }

        const leafColor = isLocked ? '#FFD166' : '#a47148';
        ctx.save();
        if (d.orientation === 'h') {
          ctx.translate(px + 5, py + TILE_SIZE * 0.5);
          ctx.rotate(openRatio * (Math.PI * 0.5));
          ctx.fillStyle = leafColor;
          ctx.strokeStyle = '#111827';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(0, -TILE_SIZE * 0.14, TILE_SIZE - 10, TILE_SIZE * 0.28, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fde68a';
          ctx.beginPath();
          ctx.arc(TILE_SIZE - 15, 0, 2.7, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.translate(px + TILE_SIZE * 0.5, py + 5);
          ctx.rotate(-openRatio * (Math.PI * 0.5));
          ctx.fillStyle = leafColor;
          ctx.strokeStyle = '#111827';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-TILE_SIZE * 0.14, 0, TILE_SIZE * 0.28, TILE_SIZE - 10, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fde68a';
          ctx.beginPath();
          ctx.arc(0, TILE_SIZE - 15, 2.7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        if (isLocked && openRatio < 0.2) {
          ctx.font = '14px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🔒', px + TILE_SIZE / 2, py + TILE_SIZE / 2 + 5);
        }
        ctx.restore();
      }

      // Switches
      for (const sw of level.switches) {
        const sc = tileCenter(sw.pos);
        const on = flippedSwitches.has(sw.id);
        ctx.fillStyle = on ? '#146B45' : '#D62828';
        ctx.beginPath();
        ctx.arc(sc.x, sc.y, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(on ? '✅' : '⚡', sc.x, sc.y + 5);
      }

      // Active Laser Garlands (with crisp emitter posts & neon warning glow)
      for (const las of level.lasers) {
        if (flippedSwitches.has(las.linkedSwitchId)) continue;
        for (const t of las.tiles) {
          const px = t.x * TILE_SIZE;
          const py = t.y * TILE_SIZE;
          const pulse = Math.sin(elapsed * 14) > 0;
          ctx.save();
          ctx.fillStyle = 'rgba(255, 30, 45, 0.18)';
          ctx.fillRect(px + 2, py + TILE_SIZE * 0.28, TILE_SIZE - 4, TILE_SIZE * 0.44);
          ctx.strokeStyle = pulse ? '#ff1e2d' : '#ff758f';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(px + 4, py + TILE_SIZE * 0.42);
          ctx.lineTo(px + TILE_SIZE - 4, py + TILE_SIZE * 0.42);
          ctx.moveTo(px + 4, py + TILE_SIZE * 0.58);
          ctx.lineTo(px + TILE_SIZE - 4, py + TILE_SIZE * 0.58);
          ctx.stroke();
          ctx.fillStyle = '#1f2937';
          ctx.strokeStyle = '#ff4d6d';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(px + 5, py + TILE_SIZE / 2, 4, 0, Math.PI * 2);
          ctx.arc(px + TILE_SIZE - 5, py + TILE_SIZE / 2, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      // Exit Door
      const exitReady = collectedLoot.size >= level.requiredLootCount;
      const ec = tileCenter(level.exit);
      ctx.save();
      ctx.translate(ec.x, ec.y);
      ctx.fillStyle = exitReady ? 'rgba(56, 176, 0, 0.35)' : 'rgba(148, 163, 184, 0.25)';
      ctx.beginPath();
      ctx.arc(0, 0, 21 + (exitReady ? Math.sin(elapsed * 6) * 2.5 : 0), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = exitReady ? '#80ed99' : '#94a3b8';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.font = '20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(exitReady ? '🛷' : '🚪', 0, 7);
      ctx.restore();

      // Candy Keys
      level.keys.forEach((kPos, idx) => {
        if (pickedKeys.has(`key_${idx}`)) return;
        const kc = tileCenter(kPos);
        ctx.font = '21px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🔑', kc.x, kc.y + 7 + Math.sin(elapsed * 4) * 3);
      });

      // Loot Treasures
      for (const item of level.loot) {
        if (collectedLoot.has(item.id)) continue;
        const lc = tileCenter(item.pos);
        drawLootIcon(ctx, lc.x, lc.y, item.kind, elapsed);
      }

      // Shared occlusion-aware radial vision cone renderer (clips at walls & closed doors)
      const drawClippedVisionCone = (
        origin: { x: number; y: number },
        facingDeg: number,
        rangePx: number,
        halfAngleDeg: number,
        fillColor: string
      ) => {
        const halfRad = (halfAngleDeg * Math.PI) / 180;
        const centerRad = (facingDeg * Math.PI) / 180;
        const rays = 16;
        ctx.fillStyle = fillColor;
        ctx.beginPath();
        ctx.moveTo(origin.x, origin.y);
        for (let r = 0; r <= rays; r += 1) {
          const a = centerRad - halfRad + (2 * halfRad * r) / rays;
          let endX = origin.x + Math.cos(a) * rangePx;
          let endY = origin.y + Math.sin(a) * rangePx;
          for (let dist = 10; dist <= rangePx; dist += 10) {
            const tx = origin.x + Math.cos(a) * dist;
            const ty = origin.y + Math.sin(a) * dist;
            if (!hasLineOfSight(level.grid, origin, { x: tx, y: ty }, closedDoorKeys)) {
              endX = tx;
              endY = ty;
              break;
            }
          }
          ctx.lineTo(endX, endY);
        }
        ctx.closePath();
        ctx.fill();
      };

      // Camera Vision Cones + Bodies (clipped at walls & closed doors!)
      for (const cam of level.cameras) {
        if (cam.linkedSwitchId && flippedSwitches.has(cam.linkedSwitchId)) continue;
        const cp = tileCenter(cam.pos);
        const angDeg = cam.baseAngleDeg + Math.sin(elapsed * cam.sweepSpeed) * (cam.sweepDeg / 2);
        drawClippedVisionCone(cp, angDeg, cam.range * TILE_SIZE, 22, 'rgba(255, 77, 109, 0.22)');

        ctx.fillStyle = '#14213D';
        ctx.beginPath();
        ctx.arc(cp.x, cp.y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff1e2d';
        ctx.beginPath();
        ctx.arc(cp.x, cp.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Guard Vision Cones (occlusion-aware radial fan!)
      for (const g of guards) {
        const coneFill =
          g.state === 'chase'
            ? 'rgba(255, 30, 45, 0.28)'
            : g.state === 'suspicious'
            ? 'rgba(255, 209, 102, 0.28)'
            : 'rgba(255, 243, 176, 0.2)';
        drawClippedVisionCone(g.pos, g.facingDeg, g.visionRange, g.visionAngleDeg / 2, coneFill);
      }

      // Noise Ripples
      for (const nr of noiseRings) {
        ctx.strokeStyle = nr.color;
        ctx.globalAlpha = nr.alpha;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(nr.x, nr.y, nr.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Guards
      for (const g of guards) {
        drawChristmasGuard(
          ctx,
          g.pos.x,
          g.pos.y,
          g.kind,
          (g.facingDeg * Math.PI) / 180,
          g.state,
          g.walkPhase
        );
      }

      // Protagonist / Catching Santa-beating animation / Victory Escape celebration
      if (phaseRef.current === 'catching' || phaseRef.current === 'busted') {
        drawSantaBeatingGoblin(ctx, playerPos.x, playerPos.y, catchTimer);
      } else if (!hiddenSpotId) {
        const inp = inputRef.current;
        const movingNow =
          Math.abs(inp.joyX) > 0.12 ||
          Math.abs(inp.joyY) > 0.12 ||
          inp.keys.has('w') ||
          inp.keys.has('a') ||
          inp.keys.has('s') ||
          inp.keys.has('d') ||
          inp.keys.has('arrowup') ||
          inp.keys.has('arrowdown') ||
          inp.keys.has('arrowleft') ||
          inp.keys.has('arrowright');
        const sprintNow = movingNow && (inp.keys.has('shift') || inp.touchSprint);
        const actionMode =
          phaseRef.current === 'escaping'
            ? 'celebrate'
            : actionReachTimer > 0
            ? 'interact'
            : sprintNow
            ? 'sprint'
            : movingNow
            ? 'sneak'
            : 'idle';
        const curDrawSave = saveDataRef.current;
        drawFurryGreenCreature(
          ctx,
          playerPos.x,
          playerPos.y,
          playerFacingRad,
          walkPhase,
          movingNow,
          sprintNow,
          curDrawSave.equippedHat,
          curDrawSave.equippedScarf,
          elapsed,
          invisibleTimer > 0,
          actionMode,
          curDrawSave.equippedVest,
          curDrawSave.equippedBelt,
          curDrawSave.equippedAntlers,
          curDrawSave.equippedCloak
        );
      }

      // Action Particles (sprint dust, sparkles, stars, victory confetti)
      for (const ap of actionParticles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, ap.life / ap.maxLife));
        ctx.fillStyle = ap.color;
        if (ap.kind === 'confetti') {
          ctx.translate(ap.x, ap.y);
          ctx.rotate(ap.life * 10);
          ctx.fillRect(-ap.size, -ap.size * 0.5, ap.size * 2, ap.size);
        } else {
          ctx.beginPath();
          ctx.arc(ap.x, ap.y, ap.size * (ap.kind === 'dust' ? 1.15 : 0.85), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Floating Loot Pickup Echoes rising & shrinking cleanly
      for (const le of lootEchoes) {
        const progress = Math.max(0, le.life / le.maxLife);
        ctx.save();
        ctx.globalAlpha = progress;
        ctx.translate(le.x, le.y);
        ctx.scale(0.6 + progress * 0.5, 0.6 + progress * 0.5);
        drawLootIcon(ctx, 0, 0, le.kind, elapsed);
        ctx.restore();
      }

      // Floating Score Popups
      for (const pp of popups) {
        ctx.globalAlpha = Math.max(0, pp.alpha);
        ctx.fillStyle = pp.color;
        ctx.font = 'bold 16px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(pp.text, pp.x, pp.y);
        ctx.globalAlpha = 1;
      }

      // Ambient indoor/night Christmas Snow Sparkles
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (const sp of snowParticles) {
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      // Off-screen Exit Direction Compass when quota met
      if (exitReady) {
        const screenExitX = (ec.x - cameraX) * zoom + viewW / 2;
        const screenExitY = (ec.y - cameraY) * zoom + viewH / 2;
        if (screenExitX < 20 || screenExitX > viewW - 20 || screenExitY < 20 || screenExitY > viewH - 20) {
          const ang = Math.atan2(ec.y - cameraY, ec.x - cameraX);
          const indX = viewW / 2 + Math.cos(ang) * Math.min(viewW * 0.4, 140);
          const indY = viewH / 2 + Math.sin(ang) * Math.min(viewH * 0.38, 110);
          ctx.fillStyle = '#38b000';
          ctx.beginPath();
          ctx.arc(indX, indY, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 14px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🛷', indX, indY + 5);
        }
      }

      animId = window.requestAnimationFrame(frame);
    };

    animId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(animId);
  }, [level, restartSeed]);

  // Virtual Joystick Pointer Handlers for Phone/Touch (mapped accurately inside rotated landscape frame)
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

  const quotaMet = lootCount >= level.requiredLootCount;
  const lootFillPct = Math.min(100, Math.round((lootCount / Math.max(1, level.requiredLootCount)) * 100));

  return (
    <div ref={screenRef} className="stealth-game-screen">
      {/* Main Full-Screen Playable Canvas Stage */}
      <div className="stealth-canvas-stage">
        <canvas
          ref={canvasRef}
          className="stealth-canvas"
          onPointerDown={(e) => {
            touchPointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
            if (touchPointersRef.current.size === 2) {
              const pts = Array.from(touchPointersRef.current.values());
              prevPinchDistRef.current = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
            }
          }}
          onPointerMove={(e) => {
            if (!touchPointersRef.current.has(e.pointerId)) return;
            touchPointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
            if (touchPointersRef.current.size === 2) {
              const pts = Array.from(touchPointersRef.current.values());
              const nextDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
              if (prevPinchDistRef.current && prevPinchDistRef.current > 4) {
                const ratio = nextDist / prevPinchDistRef.current;
                const nextScale = Math.max(0.28, Math.min(1.45, pinchScaleRef.current * ratio));
                pinchScaleRef.current = nextScale;
                if (showFullMap && ratio > 1.02) {
                  setShowFullMap(false);
                }
              }
              prevPinchDistRef.current = nextDist;
            }
          }}
          onPointerUp={(e) => {
            touchPointersRef.current.delete(e.pointerId);
            if (touchPointersRef.current.size < 2) prevPinchDistRef.current = null;
          }}
          onPointerCancel={(e) => {
            touchPointersRef.current.delete(e.pointerId);
            if (touchPointersRef.current.size < 2) prevPinchDistRef.current = null;
          }}
          onWheel={(e) => {
            const delta = e.deltaY > 0 ? 0.9 : 1.1;
            const nextScale = Math.max(0.28, Math.min(1.45, pinchScaleRef.current * delta));
            pinchScaleRef.current = nextScale;
            if (showFullMap && delta > 1) setShowFullMap(false);
          }}
        />

        {/* Robbery Bob Floating Top-Left Glossy Circular Controls & Level Badge */}
        <div className="rb-hud-topleft">
          <button
            type="button"
            className="rb-circle-btn"
            aria-label="Pause Game"
            onClick={() => {
              stealthAudio.playClick();
              setPhase((p) => (p === 'playing' ? 'paused' : p === 'paused' ? 'playing' : p));
            }}
          >
            {phase === 'paused' ? <Play size={20} fill="currentColor" /> : <Pause size={20} fill="currentColor" />}
          </button>
          <button
            type="button"
            className="rb-circle-btn"
            aria-label="Restart Level"
            onClick={() => {
              stealthAudio.playClick();
              setRestartSeed((s) => s + 1);
            }}
          >
            <RotateCcw size={19} />
          </button>
          <button
            type="button"
            className="rb-circle-btn"
            aria-label="Back to Levels"
            onClick={() => {
              stealthAudio.playClick();
              onExitToLevels();
            }}
          >
            <ArrowLeft size={19} />
          </button>
          <button
            type="button"
            className="rb-circle-btn"
            aria-label="Toggle Fullscreen"
            onClick={toggleFullscreen}
          >
            {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>

          <button
            type="button"
            className={`rb-circle-btn rb-map-btn ${showFullMap ? 'active-map-btn' : ''}`}
            aria-label="Toggle Full House Map"
            title="Pinch with 2 fingers or tap to view whole house!"
            onClick={() => {
              stealthAudio.playClick();
              setShowFullMap((prev) => {
                const next = !prev;
                if (!next) pinchScaleRef.current = 1;
                return next;
              });
              if (guideStepRef.current === 3) setGuideStep(4);
            }}
          >
            <MapIcon size={18} />
            {guideVisible && guideStep === 3 && <GuideHand mode="pinch" className="hud-btn-hand" />}
          </button>

          <button
            type="button"
            className={`rb-circle-btn rb-guide-btn ${guideVisible ? 'active-map-btn' : ''}`}
            aria-label="Toggle Beginner Guide"
            title="Show White Beginner Guide"
            onClick={() => {
              stealthAudio.playClick();
              setGuideVisible((v) => !v);
            }}
          >
            <HelpCircle size={18} />
          </button>

          {onOpenLeaderboard && (
            <button
              type="button"
              className="rb-circle-btn rb-lb-btn"
              aria-label="Open Leaderboard"
              title="Leaderboard"
              onClick={() => {
                stealthAudio.playClick();
                onOpenLeaderboard();
              }}
            >
              <Trophy size={18} />
            </button>
          )}

          <div className="rb-level-chip">
            <small>Lvl {level.id}</small>
            <strong>{level.name}</strong>
          </div>
        </div>

        {/* Robbery Bob Floating Top-Right Loot Sack, Key & Status */}
        <div className="rb-hud-topright">
          <div className="rb-status-pills">
            {invisRemaining > 0 && (
              <div className="stat-pill invis-active-pill">
                <FlaskConical size={14} /> <strong>Invis {invisRemaining}s</strong>
              </div>
            )}
            <div className="stat-pill">
              <span>⏱️ {elapsedSec}s</span>
              <small>/{level.parTimeSec}s</small>
            </div>
            <div className={`stat-pill ${spottedEver ? 'spotted' : 'ghost'}`}>
              {spottedEver ? '🚨 Spotted' : '👻 Ghost'}
            </div>
          </div>

          <div className="rb-sack-stack">
            <div className={`rb-loot-sack ${quotaMet ? 'full' : ''} ${bagPulse ? 'pop' : ''}`} title="Christmas Loot Bag">
              <div className="rb-sack-fill" style={{ height: `${lootFillPct}%` }} />
              <span className="rb-sack-icon">🎅</span>
              <span className="rb-sack-count">
                {lootCount}/{level.requiredLootCount}
              </span>
            </div>
            {keysHeld > 0 && (
              <div className="rb-key-badge">
                <KeyRound size={14} /> <strong>{keysHeld}</strong>
              </div>
            )}
          </div>
        </div>

        {/* Prompt Banner (Quota Met Escape / Context Prompts) */}
        {(quotaMet || nearbyPrompt) && (
          <div className="stage-banner-top">
            {quotaMet && (
              <span className="escape-ready-banner">
                🛷 Quota Met! Escape via the Glowing Sleigh Exit!
                {guideVisible && guideStep === 5 && <GuideHand mode="point-up" className="banner-hand" />}
              </span>
            )}
            {nearbyPrompt && <span className="context-prompt-pill">{nearbyPrompt}</span>}
          </div>
        )}

        {guideVisible && phase === 'playing' && (
          <WhiteGuideWidget
            className="round-guide-dock"
            stepText={`Round ${level.id} Guide • ${guideStep + 1}/6`}
            title={
              [
                'Sneak with Joystick or Arrows',
                'Open & Close Quiet Doors',
                'Dodge Santa & Hold Sprint',
                'Steal Rewards & Pinch Map',
                'Use Potion & Hiding Spots',
                'Escape to the Green Sleigh!',
              ][guideStep] ?? 'Escape with Rewards!'
            }
            body={
              guideStep === 0 ? (
                <>Drag the glowing bottom-left <strong>Joystick</strong> (or press <strong>WASD / Arrows</strong>) to tiptoe down the hallway!</>
              ) : guideStep === 1 ? (
                <>Stand beside a door and tap <strong>HIDE/USE</strong> (or press <strong>E / Space</strong>). Closing doors blocks Santa&apos;s flashlight!</>
              ) : guideStep === 2 ? (
                <>Follow floor stars—they glow <strong>RED</strong> when Santa approaches! Avoid his yellow light beam and hold <strong>SPRINT</strong> (unlimited!) to dash past.</>
              ) : guideStep === 3 ? (
                <>Walk over sparkling gifts, cookies &amp; vault gems to fill your top-right bag. Pinch with 2 fingers or tap <strong>Map 🗺️</strong> to inspect the whole house!</>
              ) : guideStep === 4 ? (
                <>Stuck near Santa? Tap <strong>INVIS POTION</strong> (<strong>Q / F</strong>) once per house to turn invisible for 6s, or slip into a Tree/Wardrobe with <strong>HIDE/USE</strong>!</>
              ) : (
                <>Quota reached! Follow the green Sleigh exit marker back out the front entrance to finish Round {level.id} and unlock the next house!</>
              )
            }
            nextLabel={guideStep < 5 ? 'Next →' : 'Got It! ✓'}
            onNext={() => {
              stealthAudio.playClick();
              if (guideStep < 5) setGuideStep((s) => s + 1);
              else setGuideVisible(false);
            }}
            onDismiss={() => setGuideVisible(false)}
          />
        )}

        {/* Robbery Bob Translucent Joystick + Sprint on Left, Potion + Hide/Use on Right */}
        <div className="mobile-controls-layer">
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
              {guideVisible && guideStep === 0 && <GuideHand mode="glide" className="joy-guide-hand" />}
            </div>

            <button
              type="button"
              className={`action-circle-btn rb-sprint-btn ${isSprintingUI ? 'sprinting' : ''}`}
              style={{ '--stamina': `${staminaPct}%` } as React.CSSProperties}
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
              {guideVisible && guideStep === 2 && <GuideHand mode="tap" className="ctrl-guide-hand" />}
            </button>
          </div>

          <div className="touch-action-buttons">
            <button
              type="button"
              disabled={potionsLeft === 0 && invisRemaining <= 0}
              className={`action-circle-btn potion-btn ${
                invisRemaining > 0 ? 'active' : potionsLeft > 0 ? 'ready' : 'used'
              }`}
              onPointerDown={() => {
                inputRef.current.potionPressed = true;
              }}
            >
              <FlaskConical size={20} />
              <span>
                {invisRemaining > 0
                  ? `${invisRemaining}s`
                  : potionsLeft > 0
                  ? `INVIS (${potionsLeft})`
                  : 'USED'}
              </span>
              {guideVisible && guideStep === 4 && <GuideHand mode="tap" className="ctrl-guide-hand" />}
            </button>
            <button
              type="button"
              className={`action-circle-btn hide-btn ${nearbyPrompt || isHidden ? 'lit' : ''}`}
              onPointerDown={() => {
                inputRef.current.actionPressed = true;
              }}
            >
              <EyeOff size={20} />
              <span>{isHidden ? 'EXIT' : 'HIDE/USE'}</span>
              {guideVisible && guideStep === 1 && <GuideHand mode="tap" className="ctrl-guide-hand" />}
            </button>
          </div>
        </div>

        {/* Keyboard Quick Hint Bar on Desktop */}
        <div className="desktop-key-hint">
          WASD/Arrows: Sneak • Shift: Sprint • Q/F: Invisibility Potion (1) • E/Space: Hide/Use • P: Pause
        </div>

        {/* Pause Overlay */}
        {phase === 'paused' && (
          <div className="stealth-overlay" role="dialog" aria-modal="true">
            <div className="stealth-modal">
              <div className="widget-inner-card">
                <h2>⏸️ Heist Paused</h2>
                <p>{level.subtitle}</p>
              </div>
              <div className="modal-btn-col">
                <button
                  type="button"
                  className="btn-heist-primary"
                  onClick={() => {
                    stealthAudio.playClick();
                    setPhase('playing');
                  }}
                >
                  <Play size={18} /> Resume Heist
                </button>
                <button
                  type="button"
                  className="btn-heist-secondary"
                  onClick={() => {
                    stealthAudio.playClick();
                    setRestartSeed((s) => s + 1);
                  }}
                >
                  <RotateCcw size={18} /> Restart Level
                </button>
                <button
                  type="button"
                  className="btn-heist-ghost"
                  onClick={onExitToLevels}
                >
                  Back to City Street
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Busted Overlay with Animated Santa Beating Goblin Cartoon */}
        {phase === 'busted' && (
          <div className="stealth-overlay busted-bg" role="dialog" aria-modal="true">
            <div className="stealth-modal">
              <div className="busted-badge">🚨 BUSTED!</div>
              <div className="busted-santa-stage" aria-hidden="true">
                <div className="busted-goblin-wrap">
                  <span className="busted-dizzy-stars">⭐ 💫 ⭐</span>
                  <span className="busted-goblin-char">👺</span>
                </div>
                <span className="busted-pow-burst">💥 BONK!</span>
                <div className="busted-santa-wrap">
                  <span className="busted-santa-char">🎅</span>
                  <span className="busted-sack-swing">🎁</span>
                </div>
              </div>
              <div className="widget-inner-card">
                <h2>Santa Caught &amp; Bonked You!</h2>
              </div>
              <div className="modal-btn-col">
                <button
                  type="button"
                  className="btn-heist-primary"
                  onClick={() => {
                    stealthAudio.playClick();
                    setRestartSeed((s) => s + 1);
                  }}
                >
                  <RotateCcw size={18} /> Retry Level {level.id}
                </button>
                <button type="button" className="btn-heist-ghost" onClick={onExitToLevels}>
                  Back to City Street
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Victory Overlay */}
        {phase === 'victory' && victoryInfo && (
          <div className="stealth-overlay victory-bg" role="dialog" aria-modal="true">
            <div className="stealth-modal">
              <div className="widget-inner-card">
                <div className="victory-stars" aria-label={`${victoryInfo.stars.toFixed(1)} out of 3 stars`}>
                  {[1, 2, 3].map((s) => {
                    const fillRatio = Math.max(0, Math.min(1, victoryInfo.stars - (s - 1)));
                    return (
                      <span key={s} className="float-star-slot">
                        <Star size={38} className="star-dim" fill="none" />
                        <span
                          className="float-star-fill"
                          style={{ width: `${Math.round(fillRatio * 100)}%` }}
                        >
                          <Star size={38} className="star-lit" fill="#FFD166" />
                        </span>
                      </span>
                    );
                  })}
                </div>
                <div className="victory-star-score">
                  ⭐ <strong>{victoryInfo.stars.toFixed(1)} / 3.0</strong> Stars
                </div>
                <h2>🎉 Level {level.id} Complete!</h2>
                <p className="victory-sub">{level.name}</p>
              </div>

              <div className="victory-stats-box">
                <div>
                  <span>⏱️ Time Taken</span>
                  <strong>{victoryInfo.timeSec}s</strong>
                </div>
                <div className="coins-row">
                  <span>🏆 Total Score</span>
                  <strong>{victoryInfo.newTotalScore}</strong>
                </div>
              </div>

              <VictoryLeaderboardPreview
                currentUserId={currentUserId}
                refreshToken={leaderboardRefreshKey}
                onOpenFull={() => onOpenLeaderboard?.()}
              />

              <div className="modal-btn-col">
                {hasNextLevel && (
                  <button
                    type="button"
                    className="btn-heist-primary"
                    onClick={() => {
                      stealthAudio.playClick();
                      onNextLevel();
                    }}
                  >
                    Explore House {level.id + 1} →
                  </button>
                )}
                <button
                  type="button"
                  className={hasNextLevel ? 'btn-heist-secondary' : 'btn-heist-primary'}
                  onClick={() => {
                    stealthAudio.playClick();
                    onExitToLevels();
                  }}
                >
                  🏘️ Back to Village Street →
                </button>
                <button
                  type="button"
                  className="btn-heist-ghost"
                  onClick={() => {
                    stealthAudio.playClick();
                    setRestartSeed((s) => s + 1);
                  }}
                >
                  <RotateCcw size={17} /> Replay Level {level.id}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
