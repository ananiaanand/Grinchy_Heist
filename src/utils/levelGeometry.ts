import { TileType, Vec2 } from '../types/stealth';

export const TILE_SIZE = 48;

export function tileCenter(t: Vec2): Vec2 {
  return {
    x: (t.x + 0.5) * TILE_SIZE,
    y: (t.y + 0.5) * TILE_SIZE,
  };
}

export function isTileSolid(
  grid: TileType[][],
  tx: number,
  ty: number,
  closedDoorKeys: Set<string>,
  activeLaserKeys: Set<string>
): boolean {
  if (ty < 0 || ty >= grid.length || tx < 0 || tx >= grid[0].length) {
    return true;
  }
  const tile = grid[ty][tx];
  if (tile === 1 || tile === 4) return true;
  const key = `${tx},${ty}`;
  if (closedDoorKeys.has(key)) return true;
  if (activeLaserKeys.has(key)) return true;
  return false;
}

export function canCircleStandAt(
  grid: TileType[][],
  px: number,
  py: number,
  radius: number,
  closedDoorKeys: Set<string>,
  activeLaserKeys: Set<string>
): boolean {
  const minTx = Math.floor((px - radius) / TILE_SIZE);
  const maxTx = Math.floor((px + radius) / TILE_SIZE);
  const minTy = Math.floor((py - radius) / TILE_SIZE);
  const maxTy = Math.floor((py + radius) / TILE_SIZE);

  for (let ty = minTy; ty <= maxTy; ty += 1) {
    for (let tx = minTx; tx <= maxTx; tx += 1) {
      if (isTileSolid(grid, tx, ty, closedDoorKeys, activeLaserKeys)) {
        // Furniture props (tile 4) have a 4px inset so collision matches drawn object edges tightly
        const tile = grid[ty]?.[tx];
        const inset = tile === 4 ? 4 : 0;
        const left = tx * TILE_SIZE + inset;
        const right = (tx + 1) * TILE_SIZE - inset;
        const top = ty * TILE_SIZE + inset;
        const bottom = (ty + 1) * TILE_SIZE - inset;
        const nearestX = Math.max(left, Math.min(px, right));
        const nearestY = Math.max(top, Math.min(py, bottom));
        const dx = px - nearestX;
        const dy = py - nearestY;
        if (dx * dx + dy * dy < radius * radius) {
          return false;
        }
      }
    }
  }
  return true;
}

export function moveWithSlide(
  grid: TileType[][],
  pos: Vec2,
  dx: number,
  dy: number,
  radius: number,
  closedDoorKeys: Set<string>,
  activeLaserKeys: Set<string>
): Vec2 {
  let nextX = pos.x;
  let nextY = pos.y;

  if (canCircleStandAt(grid, nextX + dx, nextY, radius, closedDoorKeys, activeLaserKeys)) {
    nextX += dx;
  }
  if (canCircleStandAt(grid, nextX, nextY + dy, radius, closedDoorKeys, activeLaserKeys)) {
    nextY += dy;
  }
  return { x: nextX, y: nextY };
}

export function hasLineOfSight(
  grid: TileType[][],
  from: Vec2,
  to: Vec2,
  closedDoorKeys: Set<string>
): boolean {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 1) return true;

  const step = TILE_SIZE * 0.1;
  const steps = Math.max(2, Math.ceil(dist / step));
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    const sx = from.x + dx * t;
    const sy = from.y + dy * t;
    const tx = Math.floor(sx / TILE_SIZE);
    const ty = Math.floor(sy / TILE_SIZE);
    if (ty < 0 || ty >= grid.length || tx < 0 || tx >= grid[0].length) {
      return false;
    }
    // Tile 1 (wall) and closed doors block vision; low furniture (4) allows peering over slightly?
    // Actually in Robbery Bob tall walls & closed doors block vision, furniture (4) is solid obstacle, let's block walls & closed doors so hiding behind tall shelves/walls feels crisp!
    if (grid[ty][tx] === 1 || closedDoorKeys.has(`${tx},${ty}`)) {
      return false;
    }
  }
  return true;
}

export function normalizeAngleDeg(deg: number): number {
  let a = deg % 360;
  if (a > 180) a -= 360;
  if (a <= -180) a += 360;
  return a;
}

export function isPointInVisionCone(
  grid: TileType[][],
  origin: Vec2,
  facingDeg: number,
  rangePx: number,
  halfConeDeg: number,
  target: Vec2,
  closedDoorKeys: Set<string>
): boolean {
  const dx = target.x - origin.x;
  const dy = target.y - origin.y;
  const dist = Math.hypot(dx, dy);
  if (dist > rangePx) return false;

  const angleToTarget = (Math.atan2(dy, dx) * 180) / Math.PI;
  const diff = Math.abs(normalizeAngleDeg(angleToTarget - facingDeg));
  if (diff > halfConeDeg) return false;

  return hasLineOfSight(grid, origin, target, closedDoorKeys);
}
