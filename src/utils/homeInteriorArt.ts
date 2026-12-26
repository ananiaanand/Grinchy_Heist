import { DecorPropDef, InteriorTheme, RoomFloorStyle, TileType } from '../types/stealth';
import { TILE_SIZE, tileCenter } from './levelGeometry';

/**
 * Generates a tileable tartan plaid carpet canvas inspired by the user's tartan image:
 * rich plaid weave with golden threads, teddy bears in sweaters, snowflakes, stars, and red bows.
 */
export function createTartanCarpetCanvas(theme: InteriorTheme): HTMLCanvasElement {
  const size = 96;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  ctx.fillStyle = theme.carpetBase;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = theme.carpetStripeA;
  ctx.globalAlpha = 0.55;
  ctx.fillRect(10, 0, 26, size);
  ctx.fillRect(60, 0, 18, size);
  ctx.fillRect(0, 12, size, 24);
  ctx.fillRect(0, 62, size, 16);

  ctx.fillStyle = theme.carpetStripeB;
  ctx.globalAlpha = 0.5;
  ctx.fillRect(36, 0, 16, size);
  ctx.fillRect(0, 38, size, 16);

  ctx.globalAlpha = 0.85;
  ctx.fillStyle = theme.carpetGold;
  for (const pos of [9, 36, 59, 79]) {
    ctx.fillRect(pos, 0, 1.5, size);
    ctx.fillRect(0, pos, size, 1.5);
  }
  ctx.globalAlpha = 1;

  const drawSnowflake = (sx: number, sy: number) => {
    ctx.strokeStyle = '#f6df9b';
    ctx.lineWidth = 1.2;
    for (let a = 0; a < 3; a += 1) {
      const rad = (a * Math.PI) / 3;
      const dx = Math.cos(rad) * 5;
      const dy = Math.sin(rad) * 5;
      ctx.beginPath();
      ctx.moveTo(sx - dx, sy - dy);
      ctx.lineTo(sx + dx, sy + dy);
      ctx.stroke();
    }
  };

  const drawTinyStar = (sx: number, sy: number) => {
    ctx.fillStyle = '#FFD166';
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? 3.8 : 1.7;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const px = sx + Math.cos(a) * r;
      const py = sy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  };

  const drawBow = (bx: number, by: number) => {
    ctx.fillStyle = '#D62828';
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - 5, by - 3);
    ctx.lineTo(bx - 5, by + 3);
    ctx.closePath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + 5, by - 3);
    ctx.lineTo(bx + 5, by + 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFD166';
    ctx.beginPath();
    ctx.arc(bx, by, 1.3, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawTeddy = (tx: number, ty: number) => {
    ctx.save();
    ctx.translate(tx, ty);
    ctx.fillStyle = '#a47148';
    ctx.beginPath();
    ctx.arc(-4.5, -6.5, 2.3, 0, Math.PI * 2);
    ctx.arc(4.5, -6.5, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.ellipse(0, 2.5, 5.2, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(-0.8, 1.5, 1.6, 1.6);
    ctx.fillStyle = '#bc8a5f';
    ctx.beginPath();
    ctx.arc(0, -3.8, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e6ccb2';
    ctx.beginPath();
    ctx.ellipse(0, -2.5, 2.1, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.arc(-1.6, -4.6, 0.7, 0, Math.PI * 2);
    ctx.arc(1.6, -4.6, 0.7, 0, Math.PI * 2);
    ctx.arc(0, -3.1, 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawTeddy(23, 24);
  drawTeddy(72, 70);
  drawSnowflake(72, 22);
  drawSnowflake(22, 74);
  drawTinyStar(48, 46);
  drawTinyStar(85, 44);
  drawBow(48, 16);
  drawBow(16, 48);

  return off;
}

const ROOM_PALETTES: Record<RoomFloorStyle, { base: string; accent: string; diamond: string }> = {
  gold: { base: '#f0a61a', accent: '#e0920c', diamond: 'rgba(255, 226, 130, 0.28)' },
  blue: { base: '#1e67ad', accent: '#175794', diamond: 'rgba(130, 200, 255, 0.16)' },
  green: { base: '#4a9827', accent: '#3d821d', diamond: 'rgba(165, 235, 110, 0.18)' },
  red: { base: '#bd1e1e', accent: '#a11515', diamond: 'rgba(255, 120, 120, 0.15)' },
  kitchen: { base: '#f5ebd1', accent: '#1e3a2b', diamond: 'rgba(0,0,0,0)' },
  wood: { base: '#9e5a2b', accent: '#874920', diamond: 'rgba(255, 210, 150, 0.12)' },
  marble: { base: '#dbeafe', accent: '#bfdbfe', diamond: 'rgba(255, 255, 255, 0.4)' },
};

export function drawRoomFloorTile(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  x: number,
  y: number,
  style: RoomFloorStyle
): void {
  const pal = ROOM_PALETTES[style] ?? ROOM_PALETTES.gold;

  if (style === 'kitchen') {
    // Robbery Bob diagonal cream & dark-evergreen checkerboard kitchen tiles!
    ctx.fillStyle = pal.base;
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
    const half = TILE_SIZE / 2;
    ctx.fillStyle = pal.accent;
    // 2x2 rotated/offset checkerboard feel
    ctx.beginPath();
    ctx.moveTo(px + half, py);
    ctx.lineTo(px + TILE_SIZE, py + half);
    ctx.lineTo(px + half, py + TILE_SIZE);
    ctx.lineTo(px, py + half);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 1;
    ctx.strokeRect(px, py, TILE_SIZE, TILE_SIZE);
    return;
  }

  if (style === 'red') {
    // Crimson floorboards like Image 4 right living room
    ctx.fillStyle = (x + y) % 2 === 0 ? pal.base : pal.accent;
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
    ctx.strokeStyle = 'rgba(60, 5, 5, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px, py + TILE_SIZE * 0.33);
    ctx.lineTo(px + TILE_SIZE, py + TILE_SIZE * 0.33);
    ctx.moveTo(px, py + TILE_SIZE * 0.66);
    ctx.lineTo(px + TILE_SIZE, py + TILE_SIZE * 0.66);
    ctx.stroke();
    return;
  }

  // Robbery Bob signature vibrant diamond-patterned floors (Gold, Blue, Green, Wood)!
  ctx.fillStyle = pal.base;
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = pal.diamond;
  const cx = px + TILE_SIZE / 2;
  const cy = py + TILE_SIZE / 2;
  const r = TILE_SIZE * 0.42;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx + r, cy);
  ctx.lineTo(cx, cy + r);
  ctx.lineTo(cx - r, cy);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(0,0,0,0.06)';
  ctx.lineWidth = 1;
  ctx.strokeRect(px, py, TILE_SIZE, TILE_SIZE);
}

export function drawRobberyWallTile(
  ctx: CanvasRenderingContext2D,
  grid: TileType[][],
  floorGrid: RoomFloorStyle[][],
  x: number,
  y: number,
  px: number,
  py: number,
  exteriorGrid?: boolean[][]
): void {
  if (exteriorGrid?.[y]?.[x]) return;
  const rows = grid.length;
  const cols = grid[0].length;
  const isOpenOrExt = (tx: number, ty: number) =>
    tx < 0 || ty < 0 || tx >= cols || ty >= rows || grid[ty][tx] !== 1 || Boolean(exteriorGrid?.[ty]?.[tx]);
  const belowIsFloor = y + 1 < rows && grid[y + 1][x] !== 1;
  const rightIsFloor = x + 1 < cols && grid[y][x + 1] !== 1;
  const leftIsFloor = x - 1 >= 0 && grid[y][x - 1] !== 1;
  const aboveOpen = isOpenOrExt(x, y - 1);
  const belowOpen = isOpenOrExt(x, y + 1);
  const leftOpen = isOpenOrExt(x - 1, y);
  const rightOpen = isOpenOrExt(x + 1, y);

  // Cast soft shadow onto floor or exterior lawn below
  if (belowOpen) {
    ctx.fillStyle = exteriorGrid?.[y + 1]?.[x] ? 'rgba(10, 20, 10, 0.36)' : 'rgba(10, 15, 30, 0.28)';
    ctx.fillRect(px, py + TILE_SIZE, TILE_SIZE, 10);
  }

  // Distinct raised architectural wall cap (darker warm stone than cream kitchen tiles!)
  ctx.fillStyle = '#d9c091';
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  ctx.fillStyle = '#eaddbd';
  ctx.fillRect(px + 3, py + 3, TILE_SIZE - 6, TILE_SIZE - 9);

  // Dark ink edge along every exposed face so walls never blend into floor tiles or exterior yard
  ctx.fillStyle = '#1e293b';
  if (aboveOpen) ctx.fillRect(px, py, TILE_SIZE, 2.5);
  if (belowOpen) ctx.fillRect(px, py + TILE_SIZE - 2.5, TILE_SIZE, 2.5);
  if (leftOpen) ctx.fillRect(px, py, 2.5, TILE_SIZE);
  if (rightOpen) ctx.fillRect(px + TILE_SIZE - 2.5, py, 2.5, TILE_SIZE);

  // Colored inner baseboard bevel facing neighboring room
  const roomStyleBelow = belowIsFloor ? floorGrid[y + 1]?.[x] : undefined;
  const bevelColor =
    roomStyleBelow === 'blue'
      ? '#1d6fb8'
      : roomStyleBelow === 'green'
      ? '#3d821d'
      : roomStyleBelow === 'red'
      ? '#c92a2a'
      : '#2c6eb5';

  if (belowIsFloor) {
    ctx.fillStyle = bevelColor;
    ctx.fillRect(px + (leftOpen ? 2.5 : 0), py + TILE_SIZE - 9, TILE_SIZE - (leftOpen ? 2.5 : 0) - (rightOpen ? 2.5 : 0), 6.5);
  }
  if (rightIsFloor) {
    ctx.fillStyle = 'rgba(29, 111, 184, 0.78)';
    ctx.fillRect(px + TILE_SIZE - 6, py + (aboveOpen ? 2.5 : 0), 3.5, TILE_SIZE - (aboveOpen ? 2.5 : 0) - (belowOpen ? 2.5 : 0));
  }
  if (leftIsFloor) {
    ctx.fillStyle = 'rgba(29, 111, 184, 0.78)';
    ctx.fillRect(px + 2.5, py + (aboveOpen ? 2.5 : 0), 3.5, TILE_SIZE - (aboveOpen ? 2.5 : 0) - (belowOpen ? 2.5 : 0));
  }

  // Frosted Christmas window panes along outer house walls!
  const touchesOutsideTop = y === 0 || Boolean(exteriorGrid?.[y - 1]?.[x]);
  const touchesOutsideBottom = y === rows - 1 || Boolean(exteriorGrid?.[y + 1]?.[x]);
  const hasAdjacentRealWallLR =
    !exteriorGrid?.[y]?.[x - 1] &&
    grid[y]?.[x - 1] === 1 &&
    !exteriorGrid?.[y]?.[x + 1] &&
    grid[y]?.[x + 1] === 1;
  if ((touchesOutsideTop || touchesOutsideBottom) && hasAdjacentRealWallLR && x % 4 === 2) {
    ctx.fillStyle = '#bfe3ff';
    ctx.fillRect(px + 5, py + 12, TILE_SIZE - 10, TILE_SIZE - 24);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 5, py + 12, TILE_SIZE - 10, TILE_SIZE - 24);
  }
}

export function drawChristmasCottageYard(
  ctx: CanvasRenderingContext2D,
  worldW: number,
  worldH: number,
  exteriorGrid: boolean[][],
  exitTile: { x: number; y: number },
  elapsed: number,
  levelId = 1
): void {
  const pad = TILE_SIZE * 5;
  // Vibrant green grassy snow-dappled lawn covering everything outside the cottage footprint
  ctx.fillStyle = '#3b7320';
  ctx.fillRect(-pad, -pad, worldW + pad * 2, worldH + pad * 2);

  // Subtle organic emerald grass mottling
  for (let gx = -pad; gx < worldW + pad; gx += 48) {
    for (let gy = -pad; gy < worldH + pad; gy += 48) {
      if (((gx + gy) / 48) % 2 === 0) {
        ctx.fillStyle = 'rgba(74, 138, 41, 0.45)';
        ctx.beginPath();
        ctx.arc(gx + 24, gy + 24, 22, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Paint festive thick snowy holly hedges on exterior tiles bordering cottage walls (Robbery Bob style!)
  const rows = exteriorGrid.length;
  const cols = exteriorGrid[0]?.length ?? 0;
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      if (!exteriorGrid[y]?.[x]) continue;
      // Leave the front doorway porch & path clear!
      if (levelId === 3) {
        if (x <= exitTile.x && Math.abs(y - exitTile.y) <= 1) continue;
        if (x <= 4 && y <= 2) continue;
      } else if (levelId === 4 || levelId === 8) {
        if (x <= exitTile.x && Math.abs(y - exitTile.y) <= 1) continue;
        if (levelId === 4 && x <= 4 && y >= 8) continue;
      } else if (levelId === 9 || levelId === 10) {
        if (x >= exitTile.x && Math.abs(y - exitTile.y) <= 1) continue;
      } else {
        if (Math.abs(x - exitTile.x) <= 1 && y >= exitTile.y) continue;
      }
      // In Level 2, leave the upper-left lawn & side dirt lane clear like the screenshot!
      if (levelId === 2 && x <= 4 && y <= 10) continue;
      const nearHouseWall =
        (y + 1 < rows && !exteriorGrid[y + 1][x]) ||
        (y - 1 >= 0 && !exteriorGrid[y - 1][x]) ||
        (x + 1 < cols && !exteriorGrid[y][x + 1]) ||
        (x - 1 >= 0 && !exteriorGrid[y][x - 1]);
      if (nearHouseWall || x === 0 || x === cols - 1 || y === rows - 1) {
        const cx = x * TILE_SIZE + TILE_SIZE / 2;
        const cy = y * TILE_SIZE + TILE_SIZE / 2;
        ctx.fillStyle = 'rgba(10, 25, 8, 0.36)';
        ctx.beginPath();
        ctx.arc(cx + 3, cy + 4, 24, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#255c18';
        ctx.beginPath();
        ctx.arc(cx, cy, 23, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#387d24';
        ctx.beginPath();
        ctx.arc(cx - 3, cy - 3, 16, 0, Math.PI * 2);
        ctx.fill();
        // Snow-frost & crimson holly berries on hedges
        ctx.fillStyle = (x + y) % 2 === 0 ? '#ef4444' : '#ffffff';
        ctx.beginPath();
        ctx.arc(cx + 6, cy - 6, 3, 0, Math.PI * 2);
        ctx.arc(cx - 7, cy + 5, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Front Porch Stone Steps, Tan Garden Walkway & Festive Welcome Mat + Mailbox!
  if (levelId === 9 || levelId === 10) {
    // Right-side Front Porch & Stone Steps extending right!
    const rightPorchX = (exitTile.x + 1) * TILE_SIZE;
    const rightPorchY = exitTile.y * TILE_SIZE;
    ctx.fillStyle = '#b9a87a';
    ctx.fillRect(rightPorchX, rightPorchY + 4, worldW + pad - rightPorchX, TILE_SIZE - 8);
    ctx.strokeStyle = '#78716c';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(rightPorchX, rightPorchY + 4, worldW + pad - rightPorchX, TILE_SIZE - 8);

    // Stepping stone porch pad right outside right front door
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(rightPorchX - 4, rightPorchY - 6, 28, TILE_SIZE + 12, 6);
    ctx.fill();
    ctx.stroke();

    if (levelId === 10) {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(rightPorchX + 2, rightPorchY + 8, 16, TILE_SIZE - 16);
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 8px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Welcome', rightPorchX + 10, rightPorchY + TILE_SIZE / 2 + 3);
    }
  } else if (levelId === 3 || levelId === 4 || levelId === 8) {
    // Left-side Front Porch & Stone Steps
    const leftPorchX = exitTile.x * TILE_SIZE;
    const leftPorchY = exitTile.y * TILE_SIZE;
    ctx.fillStyle = '#b9a87a';
    ctx.fillRect(-pad, leftPorchY + 4, leftPorchX + pad, TILE_SIZE - 8);
    ctx.strokeStyle = '#78716c';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(-pad, leftPorchY + 4, leftPorchX + pad, TILE_SIZE - 8);

    // Stepping stone porch pad right outside left front door
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(leftPorchX - 24, leftPorchY - 6, 28, TILE_SIZE + 12, 6);
    ctx.fill();
    ctx.stroke();

    if (levelId === 3) {
      // Top-left garden lane + Mailbox above left hedge strip
      ctx.fillStyle = '#b9a87a';
      ctx.fillRect(-pad, TILE_SIZE * 0.4, leftPorchX + pad, TILE_SIZE * 0.85);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(TILE_SIZE * 3.5, TILE_SIZE * 1.4, 5, 10);
      ctx.fillStyle = '#D62828';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(TILE_SIZE * 3.3, TILE_SIZE * 1.1, 16, 12, 4);
      ctx.fill();
      ctx.stroke();
    }
  } else {
    const porchX = exitTile.x * TILE_SIZE;
    const porchY = (exitTile.y + 1) * TILE_SIZE;
    ctx.fillStyle = '#b9a87a';
    ctx.fillRect(porchX + 4, porchY, TILE_SIZE - 8, TILE_SIZE * 4);
    ctx.strokeStyle = '#78716c';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(porchX + 4, porchY, TILE_SIZE - 8, TILE_SIZE * 4);
    // Stepping stone porch pad + Christmas Welcome Mat right outside front door!
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(porchX - 8, porchY - 6, TILE_SIZE + 16, 32, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#92400e';
    ctx.fillRect(porchX + 4, porchY - 1, TILE_SIZE - 8, 16);
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 9px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Welcome', porchX + TILE_SIZE / 2, porchY + 10);

    // Festive Red Mailbox right beside porch!
    ctx.fillStyle = '#78350f';
    ctx.fillRect(porchX + TILE_SIZE + 10, porchY + 12, 5, 10);
    ctx.fillStyle = '#D62828';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(porchX + TILE_SIZE + 5, porchY + 1, 16, 13, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFD166';
    ctx.fillRect(porchX + TILE_SIZE + 18, porchY + 4, 4, 5);
  }

  const drawOutdoorTree = (tx: number, ty: number, scale: number) => {
    ctx.save();
    ctx.translate(tx, ty);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.arc(6, 7, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#14532d';
    ctx.beginPath();
    ctx.arc(0, 0, 35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(-5, -5, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(-8, -8, 13, 0, Math.PI * 2);
    ctx.fill();
    const twinkle = Math.sin(elapsed * 4 + tx) > 0;
    ctx.fillStyle = twinkle ? '#FFD166' : '#ff4d6d';
    ctx.beginPath();
    ctx.arc(-14, 10, 3.5, 0, Math.PI * 2);
    ctx.arc(13, -12, 3.5, 0, Math.PI * 2);
    ctx.arc(10, 14, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const drawFlowerBush = (fx: number, fy: number) => {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.fillStyle = '#166534';
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    const petals = ['#ef4444', '#facc15', '#ffffff', '#f43f5e', '#fbbf24'];
    petals.forEach((c, idx) => {
      const a = (idx * Math.PI * 2) / petals.length;
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 7, Math.sin(a) * 7, 3.4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  };

  if (levelId === 9 || levelId === 10) {
    // Right-side porch lawn flower bushes & perimeter pine trees!
    drawFlowerBush(TILE_SIZE * 23.2, TILE_SIZE * 5.8);
    drawFlowerBush(TILE_SIZE * 23.2, TILE_SIZE * 11.4);
    drawFlowerBush(TILE_SIZE * 2.2, TILE_SIZE * 12.6);
    drawOutdoorTree(TILE_SIZE * 1.8, TILE_SIZE * 2.6, 1.2);
    drawOutdoorTree(TILE_SIZE * 2.2, TILE_SIZE * 13.8, 1.25);
    drawOutdoorTree(TILE_SIZE * 24.4, TILE_SIZE * 14.2, 1.25);
    if (levelId === 9) {
      // Wooden park bench on bottom-right lawn (matching Level 9 screenshot!)
      ctx.fillStyle = '#9a4f1f';
      ctx.strokeStyle = '#1f2937';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(TILE_SIZE * 23.2, TILE_SIZE * 11.8, 46, 20, 4);
      ctx.fill();
      ctx.stroke();
    }
  } else if (levelId === 8) {
    // Level 8 Outdoor Details: park bench & flower bushes on left lawn + hedge garden right!
    ctx.fillStyle = '#9a4f1f';
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(TILE_SIZE * 2.5, TILE_SIZE * 4.5, 22, 46, 4);
    ctx.fill();
    ctx.stroke();
    drawFlowerBush(TILE_SIZE * 3.8, TILE_SIZE * 2.6);
    drawFlowerBush(TILE_SIZE * 1.4, TILE_SIZE * 6.4);
    drawFlowerBush(TILE_SIZE * 2.8, TILE_SIZE * 11.4);
    drawOutdoorTree(TILE_SIZE * 1.5, TILE_SIZE * 2.0, 1.15);
    drawOutdoorTree(TILE_SIZE * 22.8, TILE_SIZE * 11.2, 1.25);
  } else if (levelId === 5 || levelId === 6 || levelId === 7) {
    // Tailored perimeter pine trees & poinsettia flower bushes strictly on exterior lawn margins!
    drawOutdoorTree(TILE_SIZE * 1.6, TILE_SIZE * 2.2, 1.1);
    drawOutdoorTree(TILE_SIZE * 21.8, TILE_SIZE * 2.4, 1.15);
    drawOutdoorTree(TILE_SIZE * 2.2, TILE_SIZE * 13.4, 1.2);
    drawOutdoorTree(TILE_SIZE * 21.6, TILE_SIZE * 12.2, 1.15);
    drawFlowerBush(TILE_SIZE * 3.2, TILE_SIZE * 13.6);
    drawFlowerBush(TILE_SIZE * 16.5, TILE_SIZE * 12.8);
    drawFlowerBush(TILE_SIZE * 21.2, TILE_SIZE * 6.8);
  } else if (levelId === 4) {
    // Level 4 Outdoor Details: bottom-left porch lawn bushes + right-side flower & giant pine tree!
    drawFlowerBush(TILE_SIZE * 1.2, TILE_SIZE * 9.5);
    drawFlowerBush(TILE_SIZE * 25.0, TILE_SIZE * 4.8);
    drawOutdoorTree(TILE_SIZE * 25.4, TILE_SIZE * 8.6, 1.3);
    // Shrubs flanking left garden path
    ctx.fillStyle = '#387d24';
    ctx.beginPath();
    ctx.arc(TILE_SIZE * 2.9, TILE_SIZE * 9.4, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#65a30d';
    ctx.beginPath();
    ctx.arc(TILE_SIZE * 3.0, TILE_SIZE * 13.5, 20, 0, Math.PI * 2);
    ctx.fill();
  } else if (levelId === 3) {
    // Level 3 Outdoor Details: right tan lawn strip, horizontal left hedges, giant pine tree lower-right & flower bushes!
    ctx.fillStyle = '#a99a64';
    ctx.fillRect(TILE_SIZE * 20.5, TILE_SIZE * 1.5, TILE_SIZE * 1.6, TILE_SIZE * 6.5);
    ctx.fillRect(TILE_SIZE * 18.8, TILE_SIZE * 6.5, TILE_SIZE * 3.3, TILE_SIZE * 1.5);

    drawOutdoorTree(TILE_SIZE * 20.2, TILE_SIZE * 10.6, 1.32);
    drawOutdoorTree(TILE_SIZE * 7.8, TILE_SIZE * 13.6, 1.15);
    drawFlowerBush(TILE_SIZE * 1.4, TILE_SIZE * 2.1);
    drawFlowerBush(TILE_SIZE * 2.8, TILE_SIZE * 3.0);
    drawFlowerBush(TILE_SIZE * 3.5, TILE_SIZE * 11.4);
    drawFlowerBush(TILE_SIZE * 17.5, TILE_SIZE * 12.6);
  } else if (levelId === 2) {
    // Side stone/dirt lane leading right from Kitchen side (matching Level 2 reference!)
    ctx.fillStyle = '#a99a64';
    ctx.fillRect(TILE_SIZE * 21.5, TILE_SIZE * 3.5, TILE_SIZE * 5, TILE_SIZE * 1.4);

    // Rock on left lawn (matching top-left screenshot!)
    ctx.fillStyle = '#9ca3af';
    ctx.strokeStyle = '#4b5563';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(TILE_SIZE * 2.7, TILE_SIZE * 2.2, 24, 18, 6);
    ctx.fill();
    ctx.stroke();

    // Lush giant pine trees in lower-left stepped notch & right garden (matching screenshot!)
    drawOutdoorTree(TILE_SIZE * 3.2, TILE_SIZE * 11.4, 1.32);
    drawOutdoorTree(TILE_SIZE * 22.8, TILE_SIZE * 8.3, 1.15);
    drawFlowerBush(TILE_SIZE * 3.3, TILE_SIZE * 5.8);
    drawFlowerBush(TILE_SIZE * 4.2, TILE_SIZE * 13.7);
    drawFlowerBush(TILE_SIZE * 22.8, TILE_SIZE * 1.9);
  } else {
    // Wooden Park Bench at top-left lawn (matching Level 1 screenshot!)
    const benchX = TILE_SIZE * 2.2;
    const benchY = TILE_SIZE * 1.8;
    ctx.save();
    ctx.translate(benchX, benchY);
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.roundRect(-26, -10, 56, 26, 5);
    ctx.fill();
    ctx.fillStyle = '#9a4f1f';
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-26, -12, 52, 22, 4);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#5c2d10';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-24, -5);
    ctx.lineTo(24, -5);
    ctx.moveTo(-24, 2);
    ctx.lineTo(24, 2);
    ctx.stroke();
    ctx.restore();

    drawOutdoorTree(TILE_SIZE * 5.8, TILE_SIZE * 2.1, 1.05);
    drawOutdoorTree(TILE_SIZE * 21.8, TILE_SIZE * 1.9, 0.95);
    drawOutdoorTree(TILE_SIZE * 1.4, TILE_SIZE * 13.6, 0.9);
    drawOutdoorTree(TILE_SIZE * 23.2, TILE_SIZE * 13.8, 0.95);

    drawFlowerBush(TILE_SIZE * 2.1, TILE_SIZE * 4.5);
    drawFlowerBush(TILE_SIZE * 6.5, TILE_SIZE * 1.1);
    drawFlowerBush(TILE_SIZE * 19.3, TILE_SIZE * 2.4);
    drawFlowerBush(TILE_SIZE * 20.6, TILE_SIZE * 4.4);
    drawFlowerBush(TILE_SIZE * 6.4, TILE_SIZE * 13.7);
  }
}

export function drawOutdoorChristmasYard(
  ctx: CanvasRenderingContext2D,
  worldW: number,
  worldH: number,
  elapsed: number
): void {
  // Lush green Robbery-Bob style lawn + snowy festive hedges surrounding the house!
  const pad = TILE_SIZE * 5;
  ctx.fillStyle = '#2d5c1e';
  ctx.fillRect(-pad, -pad, worldW + pad * 2, worldH + pad * 2);

  // Textured hedge border strips & snow-dusted holly bushes outside the home
  ctx.fillStyle = '#3c7a28';
  for (let hx = -pad; hx < worldW + pad; hx += 36) {
    for (let hy = -pad; hy < worldH + pad; hy += 36) {
      if (hx >= -16 && hx <= worldW + 16 && hy >= -16 && hy <= worldH + 16) continue;
      ctx.beginPath();
      ctx.arc(hx + 18, hy + 18, 17, 0, Math.PI * 2);
      ctx.fill();
      if (((hx + hy) / 36) % 3 === 0) {
        // Festive red holly berries / snow specks on hedges
        ctx.fillStyle = Math.sin(elapsed * 2 + hx) > 0 ? '#ff4d6d' : '#ffffff';
        ctx.beginPath();
        ctx.arc(hx + 14, hy + 14, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#3c7a28';
      }
    }
  }

  // Soft outer house perimeter shadow on lawn
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(-10, -10, worldW + 20, worldH + 20);
}

export function drawHomeDecorProp(
  ctx: CanvasRenderingContext2D,
  pr: DecorPropDef,
  elapsed: number
): void {
  const pc = tileCenter(pr.pos);
  ctx.save();
  ctx.translate(pc.x, pc.y);

  // Strong Robbery Bob offset 3D drop shadow matching the ~40x40 solid furniture footprint
  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  if (pr.kind === 'tree' || pr.kind === 'plant') {
    ctx.beginPath();
    ctx.arc(3, 4, 21, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.roundRect(-18, -16, 42, 42, 7);
    ctx.fill();
  }

  switch (pr.kind) {
    case 'tree': {
      // High-contrast bright evergreen Christmas tree with dark ink outline
      ctx.fillStyle = 'rgba(255, 224, 102, 0.24)';
      ctx.beginPath();
      ctx.arc(0, 0, 23, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#15803d';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 18.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.arc(0, -1, 13.5, 0, Math.PI * 2);
      ctx.fill();

      const pulse = Math.sin(elapsed * 5 + pc.x);
      ctx.fillStyle = pulse > 0 ? '#FFD166' : '#ff4d6d';
      ctx.beginPath();
      ctx.arc(-8, -5, 3, 0, Math.PI * 2);
      ctx.arc(8, 5, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pulse > 0 ? '#72efdd' : '#FFD166';
      ctx.beginPath();
      ctx.arc(7, -6, 2.7, 0, Math.PI * 2);
      ctx.arc(-7, 6, 2.7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFD166';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const r = i % 2 === 0 ? 8 : 3.5;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const px = Math.cos(a) * r;
        const py = -12 + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'fireplace': {
      ctx.fillStyle = '#fffbeb';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-20, -18, 40, 35, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#1f2937';
      ctx.fillRect(-13, -5, 26, 20);

      const flicker = Math.sin(elapsed * 14 + pc.x) * 2;
      ctx.fillStyle = '#ff5400';
      ctx.beginPath();
      ctx.arc(0, 6, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.arc(flicker * 0.4, 7, 5.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-15, -16, 5, 8);
      ctx.fillRect(-3, -16, 5, 8);
      ctx.fillRect(10, -16, 5, 8);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-15, -16, 5, 2);
      ctx.fillRect(-3, -16, 5, 2);
      ctx.fillRect(10, -16, 5, 2);
      break;
    }

    case 'oven': {
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-19, -19, 38, 38, 4);
      ctx.fill();
      ctx.stroke();

      for (const [bx, by] of [
        [-8, -8],
        [8, -8],
        [-8, 7],
        [8, 7],
      ]) {
        ctx.fillStyle = '#1f2937';
        ctx.beginPath();
        ctx.arc(bx, by, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#9ca3af';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(-8, -8, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = Math.sin(elapsed * 5) > 0 ? '#ff9f1c' : '#f77f00';
      ctx.fillRect(-12, 16, 24, 3);
      break;
    }

    case 'kitchen': {
      ctx.fillStyle = '#f1f5f9';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-20, -18, 40, 36, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-14, -12, 18, 22, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(7, -10, 9, 18);
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.arc(11.5, -5, 2, 0, Math.PI * 2);
      ctx.arc(11.5, 2, 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'dining': {
      // Rich Walnut Banquet Table + Chairs + White Plates (full-footprint high contrast on all floors!)
      ctx.fillStyle = '#451a03';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 1.8;
      for (const [cx, cy] of [
        [-14, -21],
        [4, -21],
        [-14, 15],
        [4, 15],
      ]) {
        ctx.beginPath();
        ctx.roundRect(cx, cy, 10, 6, 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-20, -15, 40, 30, 5);
      ctx.fill();
      ctx.stroke();

      // Festive red center runner
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(-18, -4, 36, 8);

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-9, -6, 4.8, 0, Math.PI * 2);
      ctx.arc(9, 6, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      break;
    }

    case 'sofa': {
      // Plush Crimson Velvet Christmas Sofa with wooden armrests & crisp dark outline!
      ctx.fillStyle = '#b91c1c';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-21, -17, 42, 34, 6);
      ctx.fill();
      ctx.stroke();

      // Backrest & wooden armrests
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(-19, -15, 38, 9);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(-20, -14, 5, 29);
      ctx.fillRect(15, -14, 5, 29);

      // Festive cushion seam & pillows
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.roundRect(-13, -3, 10, 10, 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.roundRect(3, -3, 10, 10, 2);
      ctx.fill();
      break;
    }

    case 'bed': {
      // Cozy Walnut Bedframe + White Pillow + Crimson Christmas Quilt
      ctx.fillStyle = '#5c2d16';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-20, -20, 40, 40, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.roundRect(-14, -16, 28, 10, 3);
      ctx.fill();

      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.roundRect(-16, -4, 32, 22, 3);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-16, 11, 32, 5);
      break;
    }

    case 'plant': {
      ctx.fillStyle = '#7c2d12';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#16a34a';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 6; i += 1) {
        const ang = (i * Math.PI) / 3 + 0.3;
        ctx.beginPath();
        ctx.ellipse(Math.cos(ang) * 10, Math.sin(ang) * 10, 8, 4, ang, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#86efac';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'snowman': {
      // Stone snowy pedestal + frosty Snowman statue (clearly an obstacle, never looks empty!)
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-19, -19, 38, 38, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⛄', 0, 8);
      break;
    }

    case 'star_lamp': {
      // Mahogany Pedestal Console Table with Glowing Holiday Lamp (unmistakably solid!)
      ctx.fillStyle = '#6b3416';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-19, -19, 38, 38, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.roundRect(-13, -13, 26, 26, 4);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🌟', 0, 6);
      break;
    }

    case 'tv': {
      // Robbery Bob living-room Walnut TV Cabinet + glowing Christmas movie screen!
      ctx.fillStyle = '#451a03';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-20, -14, 40, 28, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = Math.sin(elapsed * 6) > 0 ? '#38bdf8' : '#7dd3fc';
      ctx.fillRect(-16, -9, 32, 16);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(-12, 9, 24, 3);
      break;
    }

    case 'piano': {
      // Grand Holiday Piano with crisp white/black keys!
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-20, -18, 40, 36, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-17, 6, 34, 9);
      ctx.fillStyle = '#0f172a';
      for (let kx = -14; kx <= 12; kx += 5) {
        ctx.fillRect(kx, 6, 3, 5);
      }
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(-8, -8, 4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'bath': {
      // Classic Robbery Bob Porcelain Bathroom Bathtub/Toilet + Holly Mat
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-19, -18, 38, 36, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath();
      ctx.roundRect(-13, -12, 26, 24, 7);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(0, -13, 3.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'sink': {
      // Bathroom Vanity / Sink (matching Screenshot 4 Robbery Bob washroom!)
      ctx.fillStyle = '#e2e8f0';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-19, -16, 38, 32, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#93c5fd';
      ctx.beginPath();
      ctx.ellipse(0, 1, 11, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      break;
    }

    case 'bookshelf': {
      // Tall Walnut Bookcase packed with festive red/green/gold holiday books
      ctx.fillStyle = '#5c2d16';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-20, -15, 40, 30, 4);
      ctx.fill();
      ctx.stroke();
      const bookCols = ['#dc2626', '#16a34a', '#eab308', '#2563eb', '#f8fafc', '#dc2626'];
      bookCols.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(-16 + i * 5.4, -10, 4.5, 20);
      });
      break;
    }

    case 'desk': {
      // Santa's Study Desk with Blue Ledger & Glittering Christmas Scroll!
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-20, -16, 40, 32, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(-14, -10, 12, 16);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(1, -8, 13, 18);
      // Animated glitter sparkle on desk scroll!
      const gl = 0.5 + 0.5 * Math.sin(elapsed * 7 + pc.x);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(7, 1, 2.2 + gl * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.arc(3, -3, 1.5 + gl, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'round_dining': {
      // Robbery Bob Central Round Christmas Dining Table with Glittering Wish-List Centerpiece!
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#9a541a';
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();

      // White festive doily & glowing glittering cards/scroll in center!
      ctx.fillStyle = '#fef2f2';
      ctx.beginPath();
      ctx.roundRect(-8, -6, 16, 12, 2);
      ctx.fill();
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Sparkling golden & white glitter glint right in middle of the dining table!
      const sparkleScale = 1 + Math.sin(elapsed * 7.5) * 0.35;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const r = i % 2 === 0 ? 7.5 * sparkleScale : 2.3;
        const a = (i * Math.PI) / 4 + elapsed * 1.4;
        const gx = Math.cos(a) * r;
        const gy = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(gx, gy);
        else ctx.lineTo(gx, gy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'vault': {
      // Gleaming Silver/Gold Christmas Vault Alcove + Floating Treasure Chest Emblem!
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-21, -18, 42, 36, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-16, -13, 32, 26);

      // Animated floating golden treasure chest emblem
      const bobY = Math.sin(elapsed * 4.5) * 2.5;
      ctx.fillStyle = 'rgba(30, 64, 175, 0.92)';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -1 + bobY, 15.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Golden Chest icon inside medallion
      ctx.fillStyle = '#b45309';
      ctx.strokeStyle = '#1f2937';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-9, -4 + bobY, 18, 12, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-9, -5 + bobY, 18, 4.5);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-2.5, -2 + bobY, 5, 5);
      break;
    }

    case 'counter': {
      // Festive Kitchen Granite Island Counter with Gingerbread Tray
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-20, -16, 40, 32, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-16, -12, 32, 24);
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.arc(-5, 0, 5, 0, Math.PI * 2);
      ctx.arc(6, 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'table':
    default: {
      // Rich Dark Walnut Coffee Table with Holly Mat (high contrast on gold, blue, green & red!)
      ctx.fillStyle = '#6b3416';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-19, -18, 38, 36, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#92400e';
      ctx.fillRect(-15, -14, 30, 28);

      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.roundRect(-10, -8, 20, 16, 3);
      ctx.fill();

      // Glittering Crimson & Gold Holiday Console Ornament!
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(-4, 2, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(6, -3, 3.8, 0, Math.PI * 2);
      ctx.fill();
      const gl = 0.5 + 0.5 * Math.sin(elapsed * 6.5 + pc.x);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-4, 1, 1.4 + gl * 1.4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}

export function drawBalconyFloor(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  x: number,
  y: number,
  theme: InteriorTheme,
  isTopEdge: boolean,
  isBottomEdge: boolean,
  elapsed: number
): void {
  const checker = (x + y) % 2 === 0;
  ctx.fillStyle = checker ? theme.balconyFloorA : theme.balconyFloorB;
  ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 1, py + 1, TILE_SIZE - 2, TILE_SIZE - 2);

  if (isTopEdge || isBottomEdge) {
    const railY = isTopEdge ? py + 4 : py + TILE_SIZE - 5;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px, railY, TILE_SIZE, 3);
    const glow = Math.sin(elapsed * 4 + x) > 0;
    ctx.fillStyle = glow ? '#FFD166' : '#ff4d6d';
    ctx.beginPath();
    ctx.arc(px + TILE_SIZE * 0.25, railY + 1, 2.5, 0, Math.PI * 2);
    ctx.arc(px + TILE_SIZE * 0.75, railY + 1, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
