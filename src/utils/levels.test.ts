import { beforeEach, describe, expect, it } from 'vitest';
import { STEALTH_LEVELS } from '../data/levels';
import { LevelDef, TileType } from '../types/stealth';
import { canCircleStandAt, hasLineOfSight, isPointInVisionCone, TILE_SIZE } from './levelGeometry';
import {
  createDefaultStealthSave,
  loadStealthSave,
  STEALTH_STORAGE_KEY,
} from './stealthStorage';

function bfsReachable(level: LevelDef): {
  canReachExit: boolean;
  reachableLoot: number;
  unreachableEntities: string[];
} {
  const rows = level.grid.length;
  const cols = level.grid[0].length;
  const lockedSet = new Set(level.doors.filter((d) => d.locked).map((d) => `${d.pos.x},${d.pos.y}`));
  const laserMap = new Map<string, string>();
  for (const las of level.lasers) {
    for (const t of las.tiles) {
      laserMap.set(`${t.x},${t.y}`, las.linkedSwitchId);
    }
  }
  const keyCoords = new Set(level.keys.map((k) => `${k.x},${k.y}`));
  const switchMap = new Map(level.switches.map((s) => [`${s.pos.x},${s.pos.y}`, s.id]));

  let foundKeys = 0;
  const unlockedDoors = new Set<string>();
  const flippedSwitches = new Set<string>();
  const visited = new Set<string>();

  let changed = true;
  while (changed) {
    changed = false;
    visited.clear();
    const queue: [number, number][] = [[level.spawn.x, level.spawn.y]];
    visited.add(`${level.spawn.x},${level.spawn.y}`);

    while (queue.length > 0) {
      const [cx, cy] = queue.shift()!;
      const k = `${cx},${cy}`;
      if (keyCoords.has(k)) {
        keyCoords.delete(k);
        foundKeys += 1;
        changed = true;
      }
      const sw = switchMap.get(k);
      if (sw && !flippedSwitches.has(sw)) {
        flippedSwitches.add(sw);
        changed = true;
      }

      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nx = cx + dx;
        const ny = cy + dy;
        const nk = `${nx},${ny}`;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || visited.has(nk)) continue;
        const tile = level.grid[ny][nx];
        if (tile === 1 || tile === 4) continue;
        if (lockedSet.has(nk) && !unlockedDoors.has(nk)) {
          if (foundKeys > 0) {
            foundKeys -= 1;
            unlockedDoors.add(nk);
            changed = true;
          } else {
            continue;
          }
        }
        const linkedSw = laserMap.get(nk);
        if (linkedSw && !flippedSwitches.has(linkedSw)) continue;

        visited.add(nk);
        queue.push([nx, ny]);
      }
    }
  }

  const unreachableEntities: string[] = [];
  if (!visited.has(`${level.exit.x},${level.exit.y}`)) {
    unreachableEntities.push(`exit (${level.exit.x},${level.exit.y})`);
  }

  let reachableLoot = 0;
  for (const item of level.loot) {
    if (visited.has(`${item.pos.x},${item.pos.y}`)) {
      reachableLoot += 1;
    } else {
      unreachableEntities.push(`loot ${item.id}`);
    }
  }

  for (const g of level.guards) {
    for (const wp of g.waypoints) {
      const t = level.grid[wp.y]?.[wp.x];
      if (t === undefined || t === 1 || t === 4) {
        unreachableEntities.push(`guard ${g.id} waypoint (${wp.x},${wp.y}) on solid tile`);
      }
    }
    if (g.speed > 0 && g.waypoints.length > 1) {
      const segs = g.patrolMode === 'loop' ? g.waypoints.length : g.waypoints.length - 1;
      for (let i = 0; i < segs; i += 1) {
        const a = g.waypoints[i];
        const b = g.waypoints[(i + 1) % g.waypoints.length];
        if (a.x !== b.x && a.y !== b.y) {
          unreachableEntities.push(`guard ${g.id} diagonal patrol (${a.x},${a.y})->(${b.x},${b.y})`);
          continue;
        }
        const dx = Math.sign(b.x - a.x);
        const dy = Math.sign(b.y - a.y);
        let cx = a.x;
        let cy = a.y;
        while (true) {
          const tile = level.grid[cy]?.[cx];
          const k = `${cx},${cy}`;
          if (tile === undefined || tile === 1 || tile === 4 || lockedSet.has(k) || laserMap.has(k)) {
            unreachableEntities.push(`guard ${g.id} blocked along patrol at (${cx},${cy})`);
          }
          if (cx === level.spawn.x && cy === level.spawn.y) {
            unreachableEntities.push(`guard ${g.id} patrols onto spawn`);
          }
          if (cx === level.exit.x && cy === level.exit.y) {
            unreachableEntities.push(`guard ${g.id} patrols onto exit`);
          }
          if (cx === b.x && cy === b.y) break;
          cx += dx;
          cy += dy;
        }
      }
    }
  }

  return {
    canReachExit: visited.has(`${level.exit.x},${level.exit.y}`),
    reachableLoot,
    unreachableEntities,
  };
}

describe('All 15 Robbery Bob Christmas levels & save storage', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    Object.defineProperty(globalThis, 'window', {
      value: {
        localStorage: {
          getItem: (k: string) => store.get(k) ?? null,
          setItem: (k: string, v: string) => store.set(k, v),
          removeItem: (k: string) => store.delete(k),
        },
      },
      configurable: true,
    });
  });

  it('contains exactly 15 distinct non-repeating levels across 3 chapters', () => {
    expect(STEALTH_LEVELS).toHaveLength(15);
    expect(STEALTH_LEVELS.map((l) => l.id)).toEqual(
      Array.from({ length: 15 }, (_, i) => i + 1)
    );
    const uniqueLayouts = new Set(
      STEALTH_LEVELS.map((l) => l.grid.map((r) => r.join('')).join('\n'))
    );
    expect(uniqueLayouts.size).toBe(15);
    const uniqueNames = new Set(STEALTH_LEVELS.map((l) => l.name));
    expect(uniqueNames.size).toBe(15);
  });

  it.each(STEALTH_LEVELS)('Level $id ($name) is spacious, distinct, and 100% solvable', (lvl) => {
    const rows = lvl.grid.length;
    const cols = lvl.grid[0].length;
    expect(cols).toBeGreaterThanOrEqual(20);
    expect(rows).toBeGreaterThanOrEqual(13);
    for (const row of lvl.grid) {
      expect(row).toHaveLength(cols);
    }
    for (let x = 0; x < cols; x += 1) {
      expect(lvl.grid[0][x]).toBe(1);
      expect(lvl.grid[rows - 1][x]).toBe(1);
    }
    for (let y = 0; y < rows; y += 1) {
      expect(lvl.grid[y][0]).toBe(1);
      expect(lvl.grid[y][cols - 1]).toBe(1);
    }
    const result = bfsReachable(lvl);
    expect(result.unreachableEntities).toEqual([]);
    expect(result.canReachExit).toBe(true);
    expect(result.reachableLoot).toBe(lvl.loot.length);
    expect(lvl.loot.length).toBeGreaterThan(8);
    expect(lvl.loot.length).toBeGreaterThanOrEqual(lvl.requiredLootCount);
    for (const g of lvl.guards) {
      expect(g.visionAngleDeg).toBeLessThanOrEqual(60);
      expect(g.visionRange).toBeLessThanOrEqual(3.8);
    }

    // Ensure every solid furniture tile (tile === 4) has a visible DecorPropDef object
    const propKeys = new Set(lvl.props.map((p) => `${p.pos.x},${p.pos.y}`));
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        if (lvl.grid[y][x] === 4) {
          expect(propKeys.has(`${x},${y}`)).toBe(true);
        }
      }
    }
  });

  it('tracks one-time introSeen flag cleanly in save storage', () => {
    const def = createDefaultStealthSave();
    expect(def.introSeen).toBe(false);
    window.localStorage.setItem(STEALTH_STORAGE_KEY, JSON.stringify({ ...def, introSeen: true }));
    expect(loadStealthSave().save.introSeen).toBe(true);
  });

  it('safely recovers corrupted stealth save data', () => {
    window.localStorage.setItem(STEALTH_STORAGE_KEY, '{bad-json');
    const { save, wasCorrupted } = loadStealthSave();
    expect(wasCorrupted).toBe(true);
    expect(save).toEqual(createDefaultStealthSave());
  });

  it('blocks guard vision strictly across closed doors and allows vision once opened', () => {
    const grid: TileType[][] = [
      [1, 1, 1, 1, 1],
      [1, 0, 1, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 0, 1, 0, 1],
      [1, 1, 1, 1, 1],
    ];
    const guardPos = { x: 1.5 * TILE_SIZE, y: 2.5 * TILE_SIZE };
    const playerStraight = { x: 3.5 * TILE_SIZE, y: 2.5 * TILE_SIZE };
    const playerDiagonal = { x: 3.5 * TILE_SIZE, y: 1.9 * TILE_SIZE };
    const closedDoors = new Set<string>(['2,2']);
    const openDoors = new Set<string>();

    expect(hasLineOfSight(grid, guardPos, playerStraight, closedDoors)).toBe(false);
    expect(hasLineOfSight(grid, guardPos, playerDiagonal, closedDoors)).toBe(false);
    expect(
      isPointInVisionCone(grid, guardPos, 0, 4 * TILE_SIZE, 35, playerStraight, closedDoors)
    ).toBe(false);

    expect(hasLineOfSight(grid, guardPos, playerStraight, openDoors)).toBe(true);
    expect(
      isPointInVisionCone(grid, guardPos, 0, 4 * TILE_SIZE, 35, playerStraight, openDoors)
    ).toBe(true);
  });

  it('matches furniture collision inset cleanly without invisible outer barriers', () => {
    const grid: TileType[][] = [
      [1, 1, 1],
      [1, 4, 1],
      [1, 0, 1],
      [1, 1, 1],
    ];
    const empty = new Set<string>();
    // Furniture tile (1,1) spans [48,96] with 4px inset -> [52,92].
    // Player circle r=13 at y = 92 + 13 + 1 = 106 (inside bottom half of tile 2) can stand cleanly.
    expect(canCircleStandAt(grid, 1.5 * TILE_SIZE, 106, 13, empty, empty)).toBe(true);
    // Overlapping deep into the object core is still blocked
    expect(canCircleStandAt(grid, 1.5 * TILE_SIZE, 96, 13, empty, empty)).toBe(false);
  });
});
