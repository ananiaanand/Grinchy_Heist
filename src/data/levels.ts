import {
  ChapterId,
  DecorPropDef,
  DoorDef,
  HidingSpotDef,
  InteriorTheme,
  LevelDef,
  LootDef,
  LootKind,
  RoomFloorStyle,
  TileType,
  Vec2,
} from '../types/stealth';

const INTERIOR_THEMES: InteriorTheme[] = [
  {
    floorA: '#9e5a2b',
    floorB: '#874920',
    wallFill: '#6b3a1d',
    wallTop: '#9c5a32',
    carpetBase: '#2d1212',
    carpetStripeA: '#7a1218',
    carpetStripeB: '#164223',
    carpetGold: '#c99e44',
    balconyFloorA: '#9dc4e6',
    balconyFloorB: '#86b3db',
    ambientTint: 'rgba(255, 195, 110, 0.08)',
  },
  {
    floorA: '#b5733a',
    floorB: '#9d5f2b',
    wallFill: '#5c2626',
    wallTop: '#8c3b3b',
    carpetBase: '#420f17',
    carpetStripeA: '#9e192b',
    carpetStripeB: '#1c4d2e',
    carpetGold: '#eab308',
    balconyFloorA: '#a5ccf0',
    balconyFloorB: '#8db9e3',
    ambientTint: 'rgba(255, 175, 100, 0.09)',
  },
  {
    floorA: '#c2925b',
    floorB: '#ab7c47',
    wallFill: '#1a4731',
    wallTop: '#2b6b4b',
    carpetBase: '#0f3822',
    carpetStripeA: '#1d6b42',
    carpetStripeB: '#8c1c24',
    carpetGold: '#facc15',
    balconyFloorA: '#b8dcf7',
    balconyFloorB: '#9cc8ed',
    ambientTint: 'rgba(180, 235, 255, 0.07)',
  },
  {
    floorA: '#804120',
    floorB: '#6b3316',
    wallFill: '#4a2138',
    wallTop: '#75385a',
    carpetBase: '#330d24',
    carpetStripeA: '#7d1935',
    carpetStripeB: '#1b3b5f',
    carpetGold: '#f59e0b',
    balconyFloorA: '#90b6db',
    balconyFloorB: '#7aa4cf',
    ambientTint: 'rgba(255, 180, 130, 0.09)',
  },
  {
    floorA: '#b87d40',
    floorB: '#a16930',
    wallFill: '#1e3554',
    wallTop: '#315382',
    carpetBase: '#112038',
    carpetStripeA: '#9b1c26',
    carpetStripeB: '#1d5c3b',
    carpetGold: '#fbbf24',
    balconyFloorA: '#add3f5',
    balconyFloorB: '#95c0eb',
    ambientTint: 'rgba(255, 210, 130, 0.08)',
  },
  {
    floorA: '#aa6633',
    floorB: '#945324',
    wallFill: '#6e3219',
    wallTop: '#9c4c2a',
    carpetBase: '#4f1717',
    carpetStripeA: '#c92a2a',
    carpetStripeB: '#2b8a3e',
    carpetGold: '#ffd43b',
    balconyFloorA: '#a3caed',
    balconyFloorB: '#8bb8e0',
    ambientTint: 'rgba(255, 190, 110, 0.09)',
  },
  {
    floorA: '#9c6236',
    floorB: '#875128',
    wallFill: '#24422a',
    wallTop: '#396943',
    carpetBase: '#14361d',
    carpetStripeA: '#8f1d24',
    carpetStripeB: '#256b3b',
    carpetGold: '#f5c451',
    balconyFloorA: '#b2d8f7',
    balconyFloorB: '#9ac5eb',
    ambientTint: 'rgba(255, 200, 120, 0.07)',
  },
  {
    floorA: '#7a4826',
    floorB: '#663a1c',
    wallFill: '#54203b',
    wallTop: '#80345c',
    carpetBase: '#3b0e26',
    carpetStripeA: '#a61e4d',
    carpetStripeB: '#1864ab',
    carpetGold: '#ffd43b',
    balconyFloorA: '#9dc4e6',
    balconyFloorB: '#86b3db',
    ambientTint: 'rgba(255, 170, 200, 0.07)',
  },
  {
    floorA: '#d4b48c',
    floorB: '#bfa078',
    wallFill: '#7a3b26',
    wallTop: '#a8573b',
    carpetBase: '#591a1a',
    carpetStripeA: '#b52b2b',
    carpetStripeB: '#225937',
    carpetGold: '#f7c948',
    balconyFloorA: '#b0d4f5',
    balconyFloorB: '#97c1eb',
    ambientTint: 'rgba(255, 205, 130, 0.09)',
  },
  {
    floorA: '#a86a34',
    floorB: '#915726',
    wallFill: '#22335c',
    wallTop: '#36508f',
    carpetBase: '#132247',
    carpetStripeA: '#a61c28',
    carpetStripeB: '#1f6e49',
    carpetGold: '#fcc419',
    balconyFloorA: '#a8d1f5',
    balconyFloorB: '#8ebde8',
    ambientTint: 'rgba(255, 215, 140, 0.08)',
  },
  {
    floorA: '#5f85a8',
    floorB: '#4e7396',
    wallFill: '#1a3554',
    wallTop: '#2e5785',
    carpetBase: '#162d4d',
    carpetStripeA: '#9e1c2b',
    carpetStripeB: '#1b6b5c',
    carpetGold: '#ffe066',
    balconyFloorA: '#c7e5ff',
    balconyFloorB: '#add6fa',
    ambientTint: 'rgba(180, 225, 255, 0.09)',
  },
  {
    floorA: '#854c32',
    floorB: '#703d25',
    wallFill: '#3b1c4a',
    wallTop: '#5e2f75',
    carpetBase: '#2d113b',
    carpetStripeA: '#b01c33',
    carpetStripeB: '#1a5c3d',
    carpetGold: '#ffd43b',
    balconyFloorA: '#a1c9ed',
    balconyFloorB: '#8bb8e0',
    ambientTint: 'rgba(235, 190, 255, 0.07)',
  },
  {
    floorA: '#965d30',
    floorB: '#7d4a22',
    wallFill: '#164032',
    wallTop: '#266952',
    carpetBase: '#380e14',
    carpetStripeA: '#c92a2a',
    carpetStripeB: '#12593a',
    carpetGold: '#fcc419',
    balconyFloorA: '#b3daf7',
    balconyFloorB: '#9bc7eb',
    ambientTint: 'rgba(255, 200, 120, 0.08)',
  },
  {
    floorA: '#b06d2c',
    floorB: '#995b20',
    wallFill: '#59161b',
    wallTop: '#87242c',
    carpetBase: '#1b3d24',
    carpetStripeA: '#a81c24',
    carpetStripeB: '#224570',
    carpetGold: '#ffd43b',
    balconyFloorA: '#add3f5',
    balconyFloorB: '#95c0eb',
    ambientTint: 'rgba(255, 215, 110, 0.1)',
  },
  {
    floorA: '#bd7c35',
    floorB: '#a36726',
    wallFill: '#4d141b',
    wallTop: '#80232e',
    carpetBase: '#3b0c12',
    carpetStripeA: '#c92a2a',
    carpetStripeB: '#146b45',
    carpetGold: '#ffe066',
    balconyFloorA: '#c2e2ff',
    balconyFloorB: '#a8d1f7',
    ambientTint: 'rgba(255, 220, 120, 0.11)',
  },
];

interface RawLevelBlueprint {
  id: number;
  chapter: ChapterId;
  name: string;
  subtitle: string;
  parTimeSec: number;
  requiredLootCount: number;
  ascii: string[];
  guards: LevelDef['guards'];
  cameras?: LevelDef['cameras'];
  switches?: LevelDef['switches'];
  lasers?: LevelDef['lasers'];
}

function parseBlueprint(bp: RawLevelBlueprint): LevelDef {
  const height = bp.ascii.length;
  const width = bp.ascii[0].length;
  const grid: TileType[][] = Array.from({ length: height }, () =>
    Array<TileType>(width).fill(0)
  );
  const exteriorGrid: boolean[][] = Array.from({ length: height }, () =>
    Array<boolean>(width).fill(false)
  );
  let hasExterior = false;

  let spawn: Vec2 = { x: 1, y: 1 };
  let exit: Vec2 = { x: width - 2, y: height - 2 };
  const keys: Vec2[] = [];
  const doors: DoorDef[] = [];
  const hidingSpots: HidingSpotDef[] = [];
  const loot: LootDef[] = [];
  const props: DecorPropDef[] = [];

  for (let y = 0; y < height; y += 1) {
    const row = bp.ascii[y];
    for (let x = 0; x < width; x += 1) {
      const ch = row[x] ?? '#';
      switch (ch) {
        case '#':
          grid[y][x] = 1;
          break;
        case 'g':
          grid[y][x] = 1;
          exteriorGrid[y][x] = true;
          hasExterior = true;
          break;
        case ',':
          grid[y][x] = 2;
          break;
        case '~':
          grid[y][x] = 3;
          break;
        case '=':
          grid[y][x] = 5;
          break;
        case 'T':
          grid[y][x] = 4;
          props.push({ kind: 'tree', pos: { x, y } });
          break;
        case 'F':
          grid[y][x] = 4;
          props.push({ kind: 'fireplace', pos: { x, y } });
          break;
        case 'V':
          grid[y][x] = 4;
          props.push({ kind: 'oven', pos: { x, y } });
          break;
        case 'U':
          grid[y][x] = 4;
          props.push({ kind: 'kitchen', pos: { x, y } });
          break;
        case 'E':
          grid[y][x] = 4;
          props.push({ kind: 'dining', pos: { x, y } });
          break;
        case 'R':
          grid[y][x] = 4;
          props.push({ kind: 'sofa', pos: { x, y } });
          break;
        case 'M':
          grid[y][x] = 4;
          props.push({ kind: 'table', pos: { x, y } });
          break;
        case 'N':
          grid[y][x] = 4;
          props.push({ kind: 'snowman', pos: { x, y } });
          break;
        case 'J':
          grid[y][x] = 4;
          props.push({ kind: 'star_lamp', pos: { x, y } });
          break;
        case 'Z':
          grid[y][x] = 4;
          props.push({ kind: 'tv', pos: { x, y } });
          break;
        case 'H':
          grid[y][x] = 4;
          props.push({ kind: 'piano', pos: { x, y } });
          break;
        case 'A':
          grid[y][x] = 4;
          props.push({ kind: 'bath', pos: { x, y } });
          break;
        case 'I':
          grid[y][x] = 4;
          props.push({ kind: 'sink', pos: { x, y } });
          break;
        case 'Y':
          grid[y][x] = 4;
          props.push({ kind: 'bookshelf', pos: { x, y } });
          break;
        case 'b':
          grid[y][x] = 4;
          props.push({ kind: 'bed', pos: { x, y } });
          break;
        case 'd':
          grid[y][x] = 4;
          props.push({ kind: 'desk', pos: { x, y } });
          break;
        case 'k':
          grid[y][x] = 4;
          props.push({ kind: 'counter', pos: { x, y } });
          break;
        case 'p':
          grid[y][x] = 4;
          props.push({ kind: 'plant', pos: { x, y } });
          break;
        case 'r':
          grid[y][x] = 4;
          props.push({ kind: 'round_dining', pos: { x, y } });
          break;
        case 'v':
          grid[y][x] = 4;
          props.push({ kind: 'vault', pos: { x, y } });
          break;
        case 'S':
          spawn = { x, y };
          break;
        case 'X':
          exit = { x, y };
          break;
        case 'K':
          keys.push({ x, y });
          break;
        case 'D': {
          const wallLeftRight = row[x - 1] === '#' || row[x + 1] === '#';
          doors.push({
            id: `door_${x}_${y}`,
            pos: { x, y },
            locked: false,
            orientation: wallLeftRight ? 'h' : 'v',
          });
          break;
        }
        case 'L': {
          const wallLeftRight = row[x - 1] === '#' || row[x + 1] === '#';
          doors.push({
            id: `lock_${x}_${y}`,
            pos: { x, y },
            locked: true,
            orientation: wallLeftRight ? 'h' : 'v',
          });
          break;
        }
        case 'W':
          hidingSpots.push({ id: `hide_${x}_${y}`, pos: { x, y }, kind: 'wardrobe' });
          break;
        case 'G':
          hidingSpots.push({ id: `hide_${x}_${y}`, pos: { x, y }, kind: 'giftbox' });
          break;
        case 'P': {
          const pKinds: LootKind[] = ['present', 'lollipop', 'candy_cane'];
          const kind = pKinds[(loot.length + bp.id) % pKinds.length];
          loot.push({ id: `loot_${x}_${y}`, pos: { x, y }, kind, value: 100 });
          break;
        }
        case '*':
          loot.push({ id: `loot_${x}_${y}`, pos: { x, y }, kind: 'gold_star', value: 150 });
          break;
        case 'C': {
          const kind: LootKind = (loot.length + bp.id) % 2 === 0 ? 'cookies' : 'gingerbread';
          loot.push({ id: `loot_${x}_${y}`, pos: { x, y }, kind, value: 85 });
          break;
        }
        case 'B': {
          const kind: LootKind = (loot.length + bp.id) % 2 === 0 ? 'stocking' : 'santa_hat';
          loot.push({ id: `loot_${x}_${y}`, pos: { x, y }, kind, value: 125 });
          break;
        }
        case 'O':
          loot.push({ id: `loot_${x}_${y}`, pos: { x, y }, kind: 'diamond_flake', value: 220 });
          break;
        case 'Q':
          loot.push({ id: `loot_${x}_${y}`, pos: { x, y }, kind: 'crown', value: 500 });
          break;
        default:
          grid[y][x] = 0;
          break;
      }
    }
  }

  // Assign distinct Robbery Bob room floor styles via flood-fill
  const floorGrid: RoomFloorStyle[][] = Array.from({ length: height }, () =>
    Array<RoomFloorStyle>(width).fill('gold')
  );
  const doorPosSet = new Set(doors.map((d) => `${d.pos.x},${d.pos.y}`));
  const visitedRoom = Array.from({ length: height }, () => Array<boolean>(width).fill(false));
  const fallbackCycle: RoomFloorStyle[] = ['gold', 'blue', 'red', 'green', 'wood'];
  let roomCount = 0;

  for (let sy = 0; sy < height; sy += 1) {
    for (let sx = 0; sx < width; sx += 1) {
      if (visitedRoom[sy][sx] || grid[sy][sx] === 1 || grid[sy][sx] === 5) continue;
      const cells: Vec2[] = [];
      const queue: Vec2[] = [{ x: sx, y: sy }];
      visitedRoom[sy][sx] = true;

      let hasKitchen = false;
      let hasBath = false;
      let hasDining = false;
      let hasBedroom = false;
      let hasStudy = false;
      let hasLounge = false;

      while (queue.length > 0) {
        const c = queue.shift()!;
        cells.push(c);
        for (const pr of props) {
          if (pr.pos.x === c.x && pr.pos.y === c.y) {
            if (pr.kind === 'oven' || pr.kind === 'kitchen' || pr.kind === 'counter') hasKitchen = true;
            if (pr.kind === 'bath' || pr.kind === 'sink') hasBath = true;
            if (pr.kind === 'dining') hasDining = true;
            if (pr.kind === 'bed') hasBedroom = true;
            if (pr.kind === 'desk' || pr.kind === 'bookshelf') hasStudy = true;
            if (pr.kind === 'fireplace' || pr.kind === 'sofa' || pr.kind === 'tree' || pr.kind === 'tv' || pr.kind === 'piano') {
              hasLounge = true;
            }
          }
        }
        if (doorPosSet.has(`${c.x},${c.y}`)) continue;
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const nx = c.x + dx;
          const ny = c.y + dy;
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          if (visitedRoom[ny][nx] || grid[ny][nx] === 1 || grid[ny][nx] === 5) continue;
          visitedRoom[ny][nx] = true;
          queue.push({ x: nx, y: ny });
        }
      }

      let style: RoomFloorStyle = fallbackCycle[(roomCount + bp.id) % fallbackCycle.length];
      if (hasKitchen) style = 'kitchen';
      else if (hasBath) style = 'marble';
      else if (hasBedroom) style = 'green';
      else if (hasDining) style = 'blue';
      else if (hasStudy) style = 'wood';
      else if (hasLounge) style = bp.id % 2 === 1 ? 'gold' : 'red';
      roomCount += 1;

      for (const cell of cells) {
        floorGrid[cell.y][cell.x] = style;
      }
    }
  }

  // Exact Robbery Bob House 1 & House 2 color-zoned wings
  if (bp.id === 1) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (y <= 6) floorGrid[y][x] = 'blue';
        else if (x <= 8) floorGrid[y][x] = 'green';
        else if (x <= 17) floorGrid[y][x] = 'red';
        else floorGrid[y][x] = 'gold';
      }
    }
  } else if (bp.id === 2) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (y <= 6 && x >= 14) floorGrid[y][x] = 'red'; // Top-right crimson kitchen & vault!
        else if (y >= 8 && x >= 13 && x <= 17) floorGrid[y][x] = 'blue'; // Bottom midnight-blue bathroom
        else if (y >= 7 && x >= 18) floorGrid[y][x] = 'red'; // Bottom-right red-carpet entry hallway
        else floorGrid[y][x] = 'gold'; // Golden main dining loop & cozy lounge
      }
    }
  } else if (bp.id === 3) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (y <= 4) floorGrid[y][x] = 'blue'; // Top midnight-blue lounge/kitchen wing
        else if (y <= 6 && x <= 12) floorGrid[y][x] = 'wood'; // Middle-left dark wood bedroom
        else if (y <= 6 && x >= 13) floorGrid[y][x] = 'green'; // Middle-right evergreen study
        else floorGrid[y][x] = 'red'; // Crimson central hallway, vault wing & bottom parlor
      }
    }
  } else if (bp.id === 4) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (y <= 6 && x <= 5) floorGrid[y][x] = 'blue'; // Top-left midnight-blue TV lounge
        else if (y <= 6 && x >= 8) floorGrid[y][x] = 'gold'; // Top-middle bedroom & top-right vault suite
        else if (y >= 9 && x <= 13) floorGrid[y][x] = 'green'; // Bottom-left evergreen entry/study
        else if (y >= 9 && x >= 14 && x <= 19) floorGrid[y][x] = 'blue'; // Bottom-right midnight-blue kitchen
        else floorGrid[y][x] = 'red'; // Long L/U-shaped crimson patrol corridor
      }
    }
  } else if (bp.id === 5) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (y <= 4) floorGrid[y][x] = 'blue'; // Top midnight-blue kitchen
        else if (x <= 11) floorGrid[y][x] = 'green'; // Bottom-left evergreen office & vault
        else floorGrid[y][x] = 'gold'; // Bottom-right golden hallway
      }
    }
  } else if (bp.id === 6) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (x <= 8 || (y <= 3 && x <= 12)) floorGrid[y][x] = 'gold'; // Wrapping left golden lounge
        else if (x >= 9 && x <= 12 && y >= 4 && y <= 11) floorGrid[y][x] = 'green'; // Inner evergreen bedroom & vault
        else if (x >= 13 && x <= 15 && y <= 5) floorGrid[y][x] = 'blue'; // Top-right blue hall
        else if (x >= 16 && y <= 5) floorGrid[y][x] = 'kitchen'; // Top-right checkerboard kitchen
        else if (x >= 13 && y >= 7 && y <= 10) floorGrid[y][x] = 'gold'; // Mid-right golden study
        else floorGrid[y][x] = 'red'; // Bottom-right crimson entry hall
      }
    }
  } else if (bp.id === 7) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (y <= 4 && x <= 11) floorGrid[y][x] = 'gold'; // Top locked golden vault office
        else if (x >= 12 && y <= 8) floorGrid[y][x] = 'blue'; // Right midnight-blue kitchen
        else if (y >= 5 && y <= 8 && x <= 11) floorGrid[y][x] = 'red'; // Crimson entry hall
        else floorGrid[y][x] = 'green'; // Bottom evergreen bedroom & key suite
      }
    }
  } else if (bp.id === 8) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (y <= 7 && x <= 9) floorGrid[y][x] = 'red'; // Top-left crimson entry foyer
        else if (y <= 7 && x >= 11) floorGrid[y][x] = 'green'; // Top-right evergreen lounge
        else if (y >= 9 && x <= 9) floorGrid[y][x] = 'gold'; // Bottom-left locked golden vault suite
        else if (y >= 9 && x >= 11 && x <= 14) floorGrid[y][x] = 'blue'; // Bottom-center midnight-blue kitchen
        else floorGrid[y][x] = 'red'; // Bottom-right crimson study & key room
      }
    }
  } else if (bp.id === 9) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (y <= 3 && x <= 14) floorGrid[y][x] = 'blue'; // Top midnight-blue bathroom
        else if (y <= 5 && x >= 14) floorGrid[y][x] = 'green'; // Top-right evergreen bedroom & vault
        else if (y >= 6 && y <= 9 && x >= 14) floorGrid[y][x] = 'blue'; // Mid-right blue study
        else if (y >= 10 && x >= 11) floorGrid[y][x] = 'marble'; // Crisp white square-tile cookie bakery!
        else if (y >= 6 && y <= 12 && x >= 8 && x <= 10) floorGrid[y][x] = 'red'; // Crimson inner hallway
        else floorGrid[y][x] = 'gold'; // Golden left & central lounge
      }
    }
  } else if (bp.id === 10) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (x >= 19) floorGrid[y][x] = 'wood'; // Right wood entry vestibule
        else if (y <= 4 && x <= 6) floorGrid[y][x] = 'gold'; // Top-left golden lounge
        else if (y >= 5 && y <= 7 && x <= 6) floorGrid[y][x] = 'blue'; // Mid-left blue bath
        else if (y >= 8 && y <= 10 && x <= 5) floorGrid[y][x] = 'green'; // Far-left green key alcove
        else if (y >= 11 && x <= 12) floorGrid[y][x] = 'gold'; // Bottom-left golden bedroom
        else if (y <= 7 && x >= 7 && x <= 12) floorGrid[y][x] = 'green'; // Center-left evergreen conservatory
        else if (y >= 8 && y <= 10 && x >= 6 && x <= 11) floorGrid[y][x] = 'red'; // Inner crimson strip
        else if (y <= 4 && x >= 13 && x <= 15) floorGrid[y][x] = 'gold'; // Top-mid gold landing
        else if (y <= 4 && x >= 16) floorGrid[y][x] = 'blue'; // Top-right blue vault suite
        else if (y >= 5 && y <= 8 && x >= 12) floorGrid[y][x] = 'red'; // Upper-right crimson parlor
        else floorGrid[y][x] = 'blue'; // Grand midnight-blue banquet hall
      }
    }
  }

  return {
    id: bp.id,
    chapter: bp.chapter,
    name: bp.name,
    subtitle: bp.subtitle,
    theme: INTERIOR_THEMES[(bp.id - 1) % INTERIOR_THEMES.length],
    parTimeSec: bp.parTimeSec,
    requiredLootCount: bp.requiredLootCount,
    grid,
    floorGrid,
    ...(hasExterior ? { exteriorGrid } : {}),
    spawn,
    exit,
    keys,
    doors,
    hidingSpots,
    loot,
    guards: bp.guards,
    cameras: bp.cameras ?? [],
    switches: bp.switches ?? [],
    lasers: bp.lasers ?? [],
    props,
  };
}

const BLUEPRINTS: RawLevelBlueprint[] = [
  // ==================== 1. GINGERBREAD COTTAGE (25x15 — Robbery Bob House 1 Christmas Remake!) ====================
  {
    id: 1,
    chapter: 1,
    name: 'Gingerbread Cottage',
    subtitle: 'Entry parlor, crimson dining room with patrolling Santa, snowy kitchen, bath & golden vault!',
    parTimeSec: 95,
    requiredLootCount: 7,
    ascii: [
      'ggggggggggggggggggggggggg',
      'gggggggg##########ggggggg',
      'gggggggg#V..k#..A#ggggggg',
      'gggggggg#.P..#..I#ggggggg',
      'gggggggg#..C.#.B.#ggggggg',
      'gggggggg#U..p#...#ggggggg',
      'gggggggg##D###.###ggggggg',
      'gggggggg#W......p#######g',
      'g########.......C#..v..#g',
      'g#..C..p#.,,r*,,.#.,Q,d#g',
      'g#R.....D........D.,,,O#g',
      'g#......#........#.,,,.#g',
      'g#.S..PM#pB.F....#p.Z.p#g',
      'g##X####################g',
      'ggggggggggggggggggggggggg',
    ],
    guards: [
      {
        id: 'g1',
        kind: 'grandma',
        waypoints: [
          { x: 14, y: 5 },
          { x: 14, y: 11 },
          { x: 10, y: 11 },
          { x: 10, y: 7 },
          { x: 14, y: 7 },
        ],
        speed: 1.42,
        visionRange: 3.0,
        visionAngleDeg: 50,
        patrolMode: 'pingpong',
        turnSide: 'right',
        endpointPauseSec: 0.65,
      },
    ],
  },

  // ==================== 2. CANDY CANE BUNGALOW (23x15 — Robbery Bob House 2 Christmas Remake!) ====================
  {
    id: 2,
    chapter: 1,
    name: 'Candy Cane Bungalow',
    subtitle: 'Red-carpet entry, bathroom, golden loop around center island & kitchen vault!',
    parTimeSec: 95,
    requiredLootCount: 7,
    ascii: [
      'ggggggggggggggggggggggg',
      'ggggg#################g',
      'ggggg#M..C..Y.#Uk.v.V#g',
      'ggggg#P.......D..Q.C.#g',
      'ggggg#..dMkd..#......#g',
      'ggggg#........#p..EdO#g',
      'ggggg#p.......########g',
      'ggggg##p........*..,p#g',
      'gggggg#......#####.,.#g',
      'gggggg#...R..#A.I#.,.#g',
      'gggggg#......#..BD.,.#g',
      'gggggg#J....*#...#.,.#g',
      'gggggg#p.ZMP.#...#.SP#g',
      'gggggg#############X##g',
      'ggggggggggggggggggggggg',
    ],
    guards: [
      {
        id: 'g1',
        kind: 'grandma',
        waypoints: [
          { x: 7, y: 3 },
          { x: 12, y: 3 },
          { x: 12, y: 5 },
          { x: 7, y: 5 },
        ],
        speed: 1.45,
        visionRange: 3.1,
        visionAngleDeg: 50,
        patrolMode: 'loop',
        turnSide: 'right',
        endpointPauseSec: 0.45,
      },
    ],
  },

  // ==================== 3. FROSTY FAMILY HOME (23x15 — Robbery Bob House 3 Christmas Remake!) ====================
  {
    id: 3,
    chapter: 1,
    name: 'Frosty Family Home',
    subtitle: 'Left porch entry, blue wing, wood bedroom, green study, crimson vault & parlor!',
    parTimeSec: 105,
    requiredLootCount: 8,
    ascii: [
      'ggggggggggggggggggggggg',
      'ggggg############gggggg',
      'ggggg#.P.C.....p#gggggg',
      'ggggg#.UU.kM....#gggggg',
      'ggggg#########D##gggggg',
      'ggggg#p.b.O.#..d#gggggg',
      'ggggg#d.....D.*p#gggggg',
      'ggggg#########D####gggg',
      'ggggg#.Mp...p...Ck#gggg',
      'gggggXS,,,,.....Qv#gggg',
      'ggggg#P.........Bd#gggg',
      'ggggg#######Z,,B###gggg',
      'ggggggggggg#.r*R#gggggg',
      'ggggggggggg#p,C.#gggggg',
      'ggggggggggg######gggggg',
    ],
    guards: [
      {
        id: 'g1',
        kind: 'grandma',
        waypoints: [
          { x: 15, y: 9 },
          { x: 11, y: 9 },
        ],
        speed: 1.35,
        visionRange: 3.1,
        visionAngleDeg: 48,
        patrolMode: 'pingpong',
        turnSide: 'right',
        endpointPauseSec: 0.75,
      },
      {
        id: 'g2',
        kind: 'elf',
        waypoints: [
          { x: 7, y: 10 },
          { x: 14, y: 10 },
        ],
        speed: 1.25,
        visionRange: 2.9,
        visionAngleDeg: 46,
        patrolMode: 'pingpong',
        turnSide: 'left',
        endpointPauseSec: 0.7,
      },
    ],
  },

  // ==================== 4. COZY CHIMNEY MANOR (25x15 — Robbery Bob House 4 Christmas Remake!) ====================
  {
    id: 4,
    chapter: 1,
    name: 'Cozy Chimney Manor',
    subtitle: 'Left garden entry, green study, blue kitchen & lounge, bedroom & golden vault!',
    parTimeSec: 115,
    requiredLootCount: 8,
    ascii: [
      'ggggggggggggggggggggggggg',
      'g#######################g',
      'g#pZ.#..#d..p,bO#b.pvQP#g',
      'g#...#..#....,,,#......#g',
      'g#.r*#..#.C..,,,#......#g',
      'g#......#.......#W,,,,.#g',
      'g#.R.p..###D#######D####g',
      'g#####.................#g',
      'ggggg#M.....p..........#g',
      'ggggg####D##########...#g',
      'ggggg#M.*..Y#V.U.C#....#g',
      'gggggXS.....#.....D....#g',
      'ggggg#.....Y#.....#....#g',
      'ggggg#dPp...#E*E.k#BpO.#g',
      'ggggg###################g',
    ],
    guards: [
      {
        id: 'g1',
        kind: 'grandma',
        waypoints: [
          { x: 6, y: 2 },
          { x: 6, y: 7 },
          { x: 21, y: 7 },
          { x: 21, y: 12 },
        ],
        speed: 1.4,
        visionRange: 3.1,
        visionAngleDeg: 48,
        patrolMode: 'pingpong',
        turnSide: 'right',
        endpointPauseSec: 0.7,
      },
      {
        id: 'g2',
        kind: 'elf',
        waypoints: [
          { x: 14, y: 11 },
          { x: 18, y: 11 },
        ],
        speed: 1.15,
        visionRange: 2.8,
        visionAngleDeg: 46,
        patrolMode: 'pingpong',
        turnSide: 'left',
        endpointPauseSec: 0.75,
      },
    ],
  },

  // ==================== 5. MAYOR SNOWMAN'S CHALET (24x15 — Robbery Bob House 5 Christmas Remake!) ====================
  {
    id: 5,
    chapter: 1,
    name: "Mayor Snowman's Chalet",
    subtitle: 'Blue kitchen above green vault office & golden L-hallway with red runner!',
    parTimeSec: 115,
    requiredLootCount: 7,
    ascii: [
      'gggggggggggggggggggggggg',
      'ggg##############ggggggg',
      'ggg#E.P.CVU..kk.#ggggggg',
      'ggg#............#ggggggg',
      'ggg#..........O.#ggggggg',
      'g#####.#####.#######gggg',
      'g#YYY....G.#.,pRRRC#gggg',
      'g#Y........#.,.....#gggg',
      'g#........d#M,p*O.B#gggg',
      'g#........d#.,.#####gggg',
      'g#........*#M,.#gggggggg',
      'g#..vQdd...#.,.#gggggggg',
      'g###########.S.#gggggggg',
      'ggggggggggg##X##gggggggg',
      'gggggggggggggggggggggggg',
    ],
    guards: [
      {
        id: 'g1',
        kind: 'elf',
        waypoints: [
          { x: 18, y: 7 },
          { x: 12, y: 7 },
          { x: 12, y: 4 },
          { x: 6, y: 4 },
          { x: 6, y: 10 },
        ],
        speed: 1.32,
        visionRange: 3.1,
        visionAngleDeg: 48,
        patrolMode: 'pingpong',
        turnSide: 'right',
        endpointPauseSec: 0.75,
      },
      {
        id: 'g2',
        kind: 'nutcracker',
        waypoints: [{ x: 4, y: 3 }],
        speed: 0,
        visionRange: 2.9,
        visionAngleDeg: 46,
        lookAnglesDeg: [0, 90],
        rotateSpeedDeg: 40,
        turnSide: 'right',
      },
    ],
  },

  // ==================== 6. WRAPPING PAPER RESIDENCE (24x15 — Robbery Bob House 6 Christmas Remake!) ====================
  {
    id: 6,
    chapter: 2,
    name: 'Wrapping Paper Residence',
    subtitle: 'Golden lounge wrapping an inner green vault bedroom, blue hall & kitchen!',
    parTimeSec: 120,
    requiredLootCount: 8,
    ascii: [
      'gggggggggggggggggggggggg',
      'ggggg##############ggggg',
      'ggggg#M*.R...#.,kV#ggggg',
      'ggggg#.,,....D.,U*#ggggg',
      'ggggg#.,,#####.,C.#ggggg',
      'ggggg#.,,#J*b#p..P#ggggg',
      'ggggg#d,,#...##D###ggggg',
      'ggggg#p,,D...#M..O#ggggg',
      'ggggg#.,,#..R#....#ggggg',
      'ggggg#.,,#...#....#ggggg',
      'ggggg#Z..#..B#p..d#ggggg',
      'ggggg#P..#pvQ###D##ggggg',
      'ggggg#########..S.#ggggg',
      'ggggggggggggg####X#ggggg',
      'gggggggggggggggggggggggg',
    ],
    guards: [
      {
        id: 'g1',
        kind: 'grandma',
        waypoints: [
          { x: 8, y: 3 },
          { x: 8, y: 11 },
          { x: 6, y: 11 },
        ],
        speed: 1.35,
        visionRange: 3.1,
        visionAngleDeg: 48,
        patrolMode: 'pingpong',
        turnSide: 'right',
        endpointPauseSec: 0.7,
      },
      {
        id: 'g2',
        kind: 'elf',
        waypoints: [
          { x: 14, y: 9 },
          { x: 17, y: 9 },
        ],
        speed: 1.2,
        visionRange: 3.0,
        visionAngleDeg: 48,
        patrolMode: 'pingpong',
        turnSide: 'left',
        endpointPauseSec: 0.75,
      },
    ],
  },

  // ==================== 7. REINDEER KEEPER HOUSE (24x15 — Robbery Bob House 7 Christmas Remake!) ====================
  {
    id: 7,
    chapter: 2,
    name: 'Reindeer Keeper House',
    subtitle: 'Snatch the Golden Candy Key in the green suite to unlock the top Vault!',
    parTimeSec: 125,
    requiredLootCount: 8,
    ascii: [
      'gggggggggggggggggggggggg',
      'ggggg##############ggggg',
      'ggggg#d.vQ.#VU..C.#ggggg',
      'ggggg#.G..O#....P.#ggggg',
      'ggggg###L######.###ggggg',
      'gg######.####.....#ggggg',
      'gg#p,,,,,,Mp#...EE#ggggg',
      'gg#*..S.....D.C..p#ggggg',
      'gg##X###D##########ggggg',
      'ggggg#M...p#K.#ggggggggg',
      'ggggg#d....#.b#ggggggggg',
      'ggggg#P....#..#ggggggggg',
      'ggggg#d.*..,.B#ggggggggg',
      'ggggg#....P.Z.#ggggggggg',
      'ggggg##########ggggggggg',
    ],
    guards: [
      {
        id: 'g1',
        kind: 'grandma',
        waypoints: [
          { x: 15, y: 3 },
          { x: 15, y: 7 },
        ],
        speed: 1.38,
        visionRange: 3.1,
        visionAngleDeg: 48,
        patrolMode: 'pingpong',
        turnSide: 'right',
        endpointPauseSec: 0.7,
      },
      {
        id: 'g2',
        kind: 'elf',
        waypoints: [
          { x: 8, y: 9 },
          { x: 8, y: 13 },
        ],
        speed: 1.25,
        visionRange: 3.0,
        visionAngleDeg: 48,
        patrolMode: 'pingpong',
        turnSide: 'left',
        endpointPauseSec: 0.75,
      },
    ],
  },

  // ==================== 8. ORNAMENT PARLOR SUITE (25x15 — Robbery Bob House 8 Christmas Remake!) ====================
  {
    id: 8,
    chapter: 2,
    name: 'Ornament Parlor Suite',
    subtitle: 'Snowy patio loot, locked golden vault, blue kitchen & crimson key study!',
    parTimeSec: 130,
    requiredLootCount: 8,
    ascii: [
      'ggggggggggggggggggggggggg',
      'ggggggg########gggggggggg',
      'ggggggg#=N.=O=#gggggggggg',
      'gggg#########D######ggggg',
      'gggg#Z,.*R#MP...JR#gggggg',
      'gggg#.,...D.......#gggggg',
      'gggg#.,..p#.ZJ...p#gggggg',
      'ggggXS,.C.#.......#gggggg',
      'gggg###L####D####D##ggggg',
      'gggg#bQ.v.#V.UC#p.p#ggggg',
      'gggg#.....#....#..d#ggggg',
      'gggg#...*P#....#K..#ggggg',
      'gggg#d.C..#E*Ek#dB.#ggggg',
      'gggg################ggggg',
      'ggggggggggggggggggggggggg',
    ],
    guards: [
      {
        id: 'g1',
        kind: 'elf',
        waypoints: [
          { x: 11, y: 10 },
          { x: 14, y: 10 },
        ],
        speed: 1.25,
        visionRange: 3.0,
        visionAngleDeg: 48,
        patrolMode: 'pingpong',
        turnSide: 'right',
        endpointPauseSec: 0.7,
      },
      {
        id: 'g2',
        kind: 'grandma',
        waypoints: [
          { x: 17, y: 9 },
          { x: 17, y: 11 },
        ],
        speed: 1.35,
        visionRange: 3.1,
        visionAngleDeg: 48,
        patrolMode: 'pingpong',
        turnSide: 'left',
        endpointPauseSec: 0.75,
      },
      {
        id: 'g3',
        kind: 'nutcracker',
        waypoints: [{ x: 13, y: 5 }],
        speed: 0,
        visionRange: 3.0,
        visionAngleDeg: 48,
        lookAnglesDeg: [180, 270, 0, 90],
        rotateSpeedDeg: 45,
        turnSide: 'right',
      },
    ],
  },

  // ==================== 9. COOKIE BAKERY HOME (26x16 — Robbery Bob House 9 Christmas Remake!) ====================
  {
    id: 9,
    chapter: 2,
    name: 'Cookie Bakery Home',
    subtitle: 'White-tile bakery kitchen, golden lounge key, crimson hall & green vault suite!',
    parTimeSec: 135,
    requiredLootCount: 9,
    ascii: [
      'gggggggggggggggggggggggggg',
      'gggggg#########ggggggggggg',
      'gggggg#d.pA..I#######ggggg',
      'gggggg#....W..#dO.b.#ggggg',
      'gggg########..L.....#ggggg',
      'gggg#dR,,,,,..#J*.vQ#ggggg',
      'gggg#.P.#D#..########ggggg',
      'gggg#..R#,#.p#d....*#ggggg',
      'gggg#...#,#..D......#ggggg',
      'gggg#..C#,#..#..d..SXggggg',
      'gggg#K.Z#,#.D###D####ggggg',
      'gggg#####P#k.......C#ggggg',
      'gggggggg#.#...E..C..#ggggg',
      'gggggggg###..PV.Up..#ggggg',
      'gggggggggg###########ggggg',
      'gggggggggggggggggggggggggg',
    ],
    guards: [
      {
        id: 'g1',
        kind: 'grandma',
        waypoints: [
          { x: 15, y: 4 },
          { x: 18, y: 4 },
        ],
        speed: 1.38,
        visionRange: 3.1,
        visionAngleDeg: 48,
        patrolMode: 'pingpong',
        turnSide: 'right',
        endpointPauseSec: 0.7,
      },
      {
        id: 'g2',
        kind: 'elf',
        waypoints: [
          { x: 12, y: 11 },
          { x: 18, y: 11 },
        ],
        speed: 1.25,
        visionRange: 3.1,
        visionAngleDeg: 48,
        patrolMode: 'pingpong',
        turnSide: 'left',
        endpointPauseSec: 0.7,
      },
      {
        id: 'g3',
        kind: 'nutcracker',
        waypoints: [{ x: 6, y: 8 }],
        speed: 0,
        visionRange: 3.0,
        visionAngleDeg: 48,
        lookAnglesDeg: [270, 0, 90, 180],
        rotateSpeedDeg: 45,
        turnSide: 'right',
      },
    ],
  },

  // ==================== 10. TOYMAKER'S PENTHOUSE (26x16 — Robbery Bob House 10 Christmas Remake!) ====================
  {
    id: 10,
    chapter: 2,
    name: "Toymaker's Penthouse",
    subtitle: 'Chapter 2 Finale! Right vestibule, sapphire banquet hall, green study & vault!',
    parTimeSec: 140,
    requiredLootCount: 10,
    ascii: [
      'gg#####################ggg',
      'gg#####################ggg',
      'gg#..p#....k#..#M.vQ.Z#ggg',
      'gg#.*.D.....D..#.....p#ggg',
      'gg#####.R...#..###D####ggg',
      'gg#A.I#.....#p.O......#ggg',
      'gg#..CD.....D.........#ggg',
      'gg#####.....#R.Z..pB..#ggg',
      'g######.############D##ggg',
      'g#K.d#P,,,,.#p..d.*#...#gg',
      'g#...D,....,#......#...#gg',
      'gg####D######,,,,,,L.S.Xgg',
      'gg#b.P......#p,,,,.#...#gg',
      'gg#,C.M....*#...d.O#####gg',
      'gg#..d.*....#.B..P.#gggggg',
      'gg##################gggggg',
    ],
    guards: [
      {
        id: 'g1',
        kind: 'elf',
        waypoints: [
          { x: 9, y: 2 },
          { x: 9, y: 7 },
        ],
        speed: 1.3,
        visionRange: 3.1,
        visionAngleDeg: 48,
        patrolMode: 'pingpong',
        turnSide: 'right',
        endpointPauseSec: 0.7,
      },
      {
        id: 'g2',
        kind: 'elf',
        waypoints: [
          { x: 13, y: 6 },
          { x: 20, y: 6 },
        ],
        speed: 1.25,
        visionRange: 3.1,
        visionAngleDeg: 48,
        patrolMode: 'pingpong',
        turnSide: 'left',
        endpointPauseSec: 0.7,
      },
      {
        id: 'g3',
        kind: 'grandma',
        waypoints: [
          { x: 13, y: 10 },
          { x: 18, y: 10 },
        ],
        speed: 1.38,
        visionRange: 3.1,
        visionAngleDeg: 48,
        patrolMode: 'pingpong',
        turnSide: 'right',
        endpointPauseSec: 0.7,
      },
    ],
  },

  // ==================== 11. ICE CASTLE RESIDENCE (24x15 — Chapter 3 Grand Homes!) ====================
  {
    id: 11,
    chapter: 3,
    name: 'Ice Castle Residence',
    subtitle: 'Frosted marble baths, ice-blue banquet room & crystalline courtyard!',
    parTimeSec: 145,
    requiredLootCount: 11,
    ascii: [
      '########################',
      '#b..W#A.I.#V.U.k#==O===#',
      '#.C..D....D..P..D==B*==#',
      '#..*.#....#.....#======#',
      '###D####D####D#####D####',
      '#,,,,,,,,~,,,,,,#,,,,,,#',
      '#,Y..d,,,,F,,,,T#,,E,,,#',
      '#,,,,,P,,,,,,M..D,,,,,N#',
      '####D#####D#######D#####',
      '#..H.#.........#..R..#.#',
      '#,C,.D,,~,,*...D,,,,Z#P#',
      '#....#....W....#..G..#.#',
      '#X..B#.........#....CDS#',
      '#....#.........#.....#.#',
      '########################',
    ],
    guards: [
      {
        id: 'g1',
        kind: 'reindeer',
        waypoints: [{ x: 2, y: 5 }, { x: 14, y: 5 }],
        speed: 1.25,
        visionRange: 3.3,
        visionAngleDeg: 50,
        patrolMode: 'pingpong',
        turnSide: 'right',
        endpointPauseSec: 1.0,
      },
      {
        id: 'g2',
        kind: 'elf',
        waypoints: [{ x: 6, y: 11 }, { x: 13, y: 11 }],
        speed: 1.15,
        visionRange: 3.2,
        visionAngleDeg: 50,
        patrolMode: 'pingpong',
        turnSide: 'left',
        endpointPauseSec: 1.0,
      },
      {
        id: 'g3',
        kind: 'nutcracker',
        waypoints: [{ x: 20, y: 6 }],
        speed: 0,
        visionRange: 3.1,
        visionAngleDeg: 48,
        lookAnglesDeg: [180, 270, 0, 90],
        rotateSpeedDeg: 50,
        turnSide: 'left',
      },
    ],
    cameras: [
      {
        id: 'c1',
        pos: { x: 22, y: 2 },
        baseAngleDeg: 180,
        sweepDeg: 55,
        sweepSpeed: 0.85,
        range: 3.6,
      },
    ],
  },

  // ==================== 12. TINSEL MANOR WING (25x15 — Dual Security Switches) ====================
  {
    id: 12,
    chapter: 3,
    name: 'Tinsel Manor Wing',
    subtitle: 'Velvet plum manor with library wing, kitchen & dual laser circuits!',
    parTimeSec: 150,
    requiredLootCount: 11,
    ascii: [
      '#########################',
      '#S...#V.U.k#b..W#===#K..#',
      '#..C.D..P..D....L=O=#.B.#',
      '#..A.#.....#..* #=*=#...#',
      '###D####D#####.####D##D##',
      '#,,,,,,,,~,,,,,,#,,,,,,,#',
      '#,Y..d,,,,T,,,E.D,,F,,,R#',
      '#,,,,,C,,,,,,M,,#,,,,,Z.#',
      '####D######D#######D#####',
      '#..H.#G.......#...N..#..#',
      '#..P.D,,,~,,B.D,,,,,.D.*#',
      '#....#........#..W...#..#',
      '#..I.#....*...#..C...#.X#',
      '#....#........#......#..#',
      '#########################',
    ],
    switches: [
      { id: 'sw12a', pos: { x: 9, y: 5 }, label: 'East Laser' },
      { id: 'sw12b', pos: { x: 18, y: 6 }, label: 'Camera Grid' },
    ],
    lasers: [{ id: 'las12', tiles: [{ x: 14, y: 4 }], linkedSwitchId: 'sw12a' }],
    guards: [
      {
        id: 'g1',
        kind: 'reindeer',
        waypoints: [{ x: 2, y: 5 }, { x: 15, y: 5 }],
        speed: 1.25,
        visionRange: 3.3,
        visionAngleDeg: 52,
        patrolMode: 'pingpong',
        turnSide: 'right',
        endpointPauseSec: 1.0,
      },
      {
        id: 'g2',
        kind: 'elf',
        waypoints: [{ x: 7, y: 11 }, { x: 12, y: 11 }],
        speed: 1.15,
        visionRange: 3.2,
        visionAngleDeg: 50,
        patrolMode: 'pingpong',
        turnSide: 'left',
        endpointPauseSec: 1.0,
      },
      {
        id: 'g3',
        kind: 'nutcracker',
        waypoints: [{ x: 19, y: 10 }],
        speed: 0,
        visionRange: 3.1,
        visionAngleDeg: 48,
        lookAnglesDeg: [0, 90, 180, 270],
        rotateSpeedDeg: 50,
        turnSide: 'right',
      },
    ],
    cameras: [
      {
        id: 'c1',
        pos: { x: 23, y: 11 },
        baseAngleDeg: 210,
        sweepDeg: 55,
        sweepSpeed: 0.85,
        range: 3.6,
        linkedSwitchId: 'sw12b',
      },
    ],
  },

  // ==================== 13. SANTA'S LUXURY LOFT (26x16 — Huge Two-Story Style Loft!) ====================
  {
    id: 13,
    chapter: 3,
    name: "Santa's Luxury Loft",
    subtitle: 'Sprawling ruby-tartan estate with conservatory, terrace & dual cameras!',
    parTimeSec: 160,
    requiredLootCount: 12,
    ascii: [
      '##########################',
      '#b..W#V.U.k#A.I.#====#..X#',
      '#.C..D..P..D....D=O*=L.B.#',
      '#..*.#.....#....#====#...#',
      '###D####D#####D####D####D#',
      '#,,,,,,,,,~,,,,,,#,,,,,,,#',
      '#,Y..d,,,,F,,,,T.D,,E,,,R#',
      '#,,,,,B,,,,,,M,,,#,,,,,Z.#',
      '####D######D########D#####',
      '#..H.#.........#....N....#',
      '#..P.D,,,~,,C..D,,,,,~,.K#',
      '#....#....W....#..G,,,,,.#',
      '#..J.#.........#....P....#',
      '####D######D########D#####',
      '#S.......*.......P......C#',
      '##########################',
    ],
    guards: [
      {
        id: 'g1',
        kind: 'reindeer',
        waypoints: [{ x: 2, y: 5 }, { x: 15, y: 5 }],
        speed: 1.3,
        visionRange: 3.4,
        visionAngleDeg: 52,
        patrolMode: 'pingpong',
        turnSide: 'right',
        endpointPauseSec: 1.0,
      },
      {
        id: 'g2',
        kind: 'elf',
        waypoints: [{ x: 7, y: 9 }, { x: 13, y: 9 }, { x: 13, y: 12 }],
        speed: 1.2,
        visionRange: 3.2,
        visionAngleDeg: 50,
        patrolMode: 'pingpong',
        turnSide: 'left',
        endpointPauseSec: 1.0,
      },
      {
        id: 'g3',
        kind: 'reindeer',
        waypoints: [{ x: 17, y: 12 }, { x: 23, y: 12 }],
        speed: 1.25,
        visionRange: 3.3,
        visionAngleDeg: 52,
        patrolMode: 'pingpong',
        turnSide: 'right',
        endpointPauseSec: 1.0,
      },
    ],
    cameras: [
      {
        id: 'c1',
        pos: { x: 19, y: 1 },
        baseAngleDeg: 135,
        sweepDeg: 55,
        sweepSpeed: 0.85,
        range: 3.6,
      },
      {
        id: 'c2',
        pos: { x: 24, y: 14 },
        baseAngleDeg: 225,
        sweepDeg: 50,
        sweepSpeed: 0.85,
        range: 3.6,
      },
    ],
  },

  // ==================== 14. GRAND GIFT MANSION (26x16 — Top-Center Entry!) ====================
  {
    id: 14,
    chapter: 3,
    name: 'Grand Gift Mansion',
    subtitle: 'Banquet wings, gourmet kitchen, treasury laser vault & snowy garden!',
    parTimeSec: 165,
    requiredLootCount: 12,
    ascii: [
      '##########################',
      '#====#b..W#..S..#V.U.k#A.#',
      '#=O*=L....D,,,,,D..P..D.I#',
      '#====#..C.#,,K..#.....#.*#',
      '###D####D####D#####D####D#',
      '#,,,,,,,,,~,,,,,,#,,,,,,,#',
      '#,Y..d,,,,E,,,,T.D,,F,,,R#',
      '#,,,,,B,,,,,,M,,,#,,,,,Z.#',
      '####D#####.###D#####D#####',
      '#..H.#.........#....N....#',
      '#..P.D,,,~,,*..D,,,,,~,.C#',
      '#....#....W....#..G,,,,,.#',
      '#..J.#.........#....P....#',
      '####D######D########D#####',
      '#X..C............B......*#',
      '##########################',
    ],
    switches: [{ id: 'sw14', pos: { x: 19, y: 5 }, label: 'Treasury Barrier' }],
    lasers: [{ id: 'las14', tiles: [{ x: 10, y: 8 }], linkedSwitchId: 'sw14' }],
    guards: [
      {
        id: 'g1',
        kind: 'reindeer',
        waypoints: [{ x: 2, y: 5 }, { x: 15, y: 5 }],
        speed: 1.3,
        visionRange: 3.4,
        visionAngleDeg: 52,
        patrolMode: 'pingpong',
        turnSide: 'left',
        endpointPauseSec: 0.95,
      },
      {
        id: 'g2',
        kind: 'elf',
        waypoints: [{ x: 6, y: 11 }, { x: 13, y: 11 }],
        speed: 1.2,
        visionRange: 3.3,
        visionAngleDeg: 50,
        patrolMode: 'pingpong',
        turnSide: 'right',
        endpointPauseSec: 0.95,
      },
      {
        id: 'g3',
        kind: 'reindeer',
        waypoints: [{ x: 17, y: 12 }, { x: 23, y: 12 }],
        speed: 1.3,
        visionRange: 3.4,
        visionAngleDeg: 52,
        patrolMode: 'pingpong',
        turnSide: 'left',
        endpointPauseSec: 0.95,
      },
      {
        id: 'g4',
        kind: 'nutcracker',
        waypoints: [{ x: 21, y: 7 }],
        speed: 0,
        visionRange: 3.2,
        visionAngleDeg: 48,
        lookAnglesDeg: [180, 270, 0, 90],
        rotateSpeedDeg: 50,
        turnSide: 'right',
      },
    ],
    cameras: [
      {
        id: 'c1',
        pos: { x: 2, y: 1 },
        baseAngleDeg: 45,
        sweepDeg: 55,
        sweepSpeed: 0.85,
        range: 3.6,
        linkedSwitchId: 'sw14',
      },
    ],
  },

  // ==================== 15. SANTA'S ULTIMATE PALACE HOME (26x16 — GRAND FINALE!) ====================
  {
    id: 15,
    chapter: 3,
    name: "Santa's Ultimate Palace Home",
    subtitle: 'GRAND FINALE! Royal palace wings, piano gallery, vault lasers & Crown!',
    parTimeSec: 180,
    requiredLootCount: 13,
    ascii: [
      '##########################',
      '#b..W#V.U.k#A.I.#===O==#X#',
      '#.C..D..P..D....L==Q===D.#',
      '#..*.#.....#..K.#======#.#',
      '###D####D#####.###D#####D#',
      '#,,,,,,,,,~,,,,,,#,,,,,,,#',
      '#,Y..d,,,,E,,,,T.D,,F,,,R#',
      '#,,,,,B,,,,,,M,,,#,,,,,Z.#',
      '####D######D########D#####',
      '#..H.#.........#....N....#',
      '#..P.D,,,~,,*..D,,,,,~,.C#',
      '#....#....W....#..G,,,,,.#',
      '#..J.#.........#....P....#',
      '####D######D########D#####',
      '#S.......B.......O......*#',
      '##########################',
    ],
    switches: [{ id: 'sw15', pos: { x: 19, y: 5 }, label: 'Crown Lasers' }],
    lasers: [{ id: 'las15', tiles: [{ x: 14, y: 4 }], linkedSwitchId: 'sw15' }],
    guards: [
      {
        id: 'g1',
        kind: 'reindeer',
        waypoints: [{ x: 2, y: 5 }, { x: 15, y: 5 }],
        speed: 1.32,
        visionRange: 3.4,
        visionAngleDeg: 52,
        patrolMode: 'pingpong',
        turnSide: 'right',
        endpointPauseSec: 0.95,
      },
      {
        id: 'g2',
        kind: 'reindeer',
        waypoints: [{ x: 17, y: 12 }, { x: 23, y: 12 }],
        speed: 1.3,
        visionRange: 3.4,
        visionAngleDeg: 52,
        patrolMode: 'pingpong',
        turnSide: 'left',
        endpointPauseSec: 0.95,
      },
      {
        id: 'g3',
        kind: 'elf',
        waypoints: [{ x: 6, y: 11 }, { x: 13, y: 11 }],
        speed: 1.2,
        visionRange: 3.3,
        visionAngleDeg: 50,
        patrolMode: 'pingpong',
        turnSide: 'right',
        endpointPauseSec: 0.95,
      },
      {
        id: 'g4',
        kind: 'nutcracker',
        waypoints: [{ x: 21, y: 7 }],
        speed: 0,
        visionRange: 3.2,
        visionAngleDeg: 48,
        lookAnglesDeg: [0, 90, 180, 270],
        rotateSpeedDeg: 52,
        turnSide: 'left',
      },
    ],
    cameras: [
      {
        id: 'c1',
        pos: { x: 19, y: 1 },
        baseAngleDeg: 135,
        sweepDeg: 55,
        sweepSpeed: 0.88,
        range: 3.6,
        linkedSwitchId: 'sw15',
      },
      {
        id: 'c2',
        pos: { x: 24, y: 14 },
        baseAngleDeg: 225,
        sweepDeg: 55,
        sweepSpeed: 0.88,
        range: 3.6,
      },
    ],
  },
];

export const STEALTH_LEVELS: LevelDef[] = BLUEPRINTS.map(parseBlueprint);
