import * as THREE from 'three';

const GRINCH_FONT = '"Mountains of Christmas", "Fredoka", serif';

export interface TownhouseBuildOptions {
  houseNumber: number;
  title: string;
  facadeColor: string;
  trimColor: string;
  roofColor: string;
  gableStyle: 'stepped' | 'pointed' | 'bell';
  floors: number;
  unlocked: boolean;
  stars: number;
  isNextTarget?: boolean;
}

export type DedicatedStoreKind = 'potion' | 'dress' | 'equipment' | 'snacks' | 'arcade';
export type ScenicShopKind = 'dress' | 'food' | 'toy';
export type VendorKind = 'cocoa' | 'wreath' | 'pretzel';

export interface HumanCitizenRig {
  root: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
}

/**
 * Generates a sharp twinkling golden star sprite texture.
 */
export function createStarSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.translate(32, 32);

  ctx.fillStyle = '#ffe58f';
  ctx.beginPath();
  for (let i = 0; i < 12; i += 1) {
    const r = i % 2 === 0 ? 26 : 5;
    const a = (i * Math.PI) / 6;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Realistic black wrought-iron Christmas lantern with tapered glass panes, candle flame core & warm amber glow
 * matching the second reference photo.
 */
export function buildRealisticLantern(
  mode: 'bracket' | 'hanging' = 'bracket',
  tintColor = '#ffaa33',
  withPointLight = true
): THREE.Group {
  const lantern = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({ color: '#111827', metalness: 0.55, roughness: 0.45 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#ffe29a',
    emissive: new THREE.Color(tintColor),
    emissiveIntensity: 1.55,
    roughness: 0.2,
  });

  if (mode === 'hanging') {
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.65, 6), ironMat);
    chain.position.y = 0.72;
    lantern.add(chain);
  } else {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.45), ironMat);
    arm.position.set(0, 0.46, -0.2);
    lantern.add(arm);
    const curl = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 6, 12, Math.PI), ironMat);
    curl.rotation.y = Math.PI / 2;
    curl.position.set(0, 0.34, -0.24);
    lantern.add(curl);
  }

  // Tapered wrought-iron top roof & finial
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 4), ironMat);
  cap.rotation.y = Math.PI / 4;
  cap.position.y = 0.34;
  lantern.add(cap);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), ironMat);
  finial.position.y = 0.47;
  lantern.add(finial);

  // Glowing tapered warm glass body
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.12, 0.42, 4), glassMat);
  glass.rotation.y = Math.PI / 4;
  glass.position.y = 0.06;
  lantern.add(glass);

  // Four corner iron ribs framing the glass
  for (let i = 0; i < 4; i += 1) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.44, 6), ironMat);
    rib.position.set(Math.cos(ang) * 0.17, 0.06, Math.sin(ang) * 0.17);
    lantern.add(rib);
  }

  // Bottom wrought-iron base & drop tip
  const base = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.14, 4), ironMat);
  base.rotation.x = Math.PI;
  base.rotation.y = Math.PI / 4;
  base.position.y = -0.21;
  lantern.add(base);

  // Bright flickering candle flame core inside
  const flame = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 8, 8),
    new THREE.MeshBasicMaterial({ color: '#ffffff' })
  );
  flame.position.y = 0.03;
  lantern.add(flame);

  if (withPointLight) {
    const light = new THREE.PointLight(tintColor, 2.5, 11);
    light.position.y = -0.05;
    lantern.add(light);
  }

  return lantern;
}

/**
 * Generates an ornate Nordic/European snowy house facade texture matching Image 1 & festive city style.
 */
export function createTownhouseFacadeTexture(opts: TownhouseBuildOptions): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = opts.facadeColor;
  ctx.fillRect(0, 0, w, h);

  // Clapboard / brick grain
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  for (let y = 10; y < h; y += 14) {
    for (let x = (y % 28 === 0 ? 6 : 18); x < w; x += 24) {
      ctx.fillRect(x, y, 12, 5);
    }
  }

  ctx.fillStyle = opts.trimColor;
  ctx.fillRect(0, 0, 12, h);
  ctx.fillRect(w - 12, 0, 12, h);

  const floorHeight = Math.floor((h - 120) / opts.floors);
  for (let f = 0; f < opts.floors; f += 1) {
    const fy = 26 + f * floorHeight;
    ctx.fillStyle = opts.trimColor;
    ctx.fillRect(6, fy - 6, w - 12, 7);

    const winW = 48;
    const winH = Math.min(70, floorHeight - 22);
    for (let col = 0; col < 3; col += 1) {
      const wx = 30 + col * 74;
      const wy = fy + 9;

      // White/cream Nordic arched or rectangular window frame
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.roundRect(wx - 4, wy - 5, winW + 8, winH + 9, [16, 16, 2, 2]);
      ctx.fill();

      if (opts.unlocked) {
        const grad = ctx.createLinearGradient(wx, wy, wx, wy + winH);
        grad.addColorStop(0, '#fff4bd');
        grad.addColorStop(0.6, '#ffbb47');
        grad.addColorStop(1, '#d97706');
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = '#142033';
      }
      ctx.beginPath();
      ctx.roundRect(wx, wy, winW, winH, [12, 12, 0, 0]);
      ctx.fill();

      // White window muntins (matching Image 1 windows!)
      ctx.strokeStyle = '#f1f5f9';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(wx + winW / 2, wy);
      ctx.lineTo(wx + winW / 2, wy + winH);
      ctx.moveTo(wx, wy + winH * 0.4);
      ctx.lineTo(wx + winW, wy + winH * 0.4);
      ctx.moveTo(wx, wy + winH * 0.72);
      ctx.lineTo(wx + winW, wy + winH * 0.72);
      ctx.stroke();

      // Snow-dusted pine garland + red berries on windowsill
      ctx.fillStyle = '#14532d';
      ctx.fillRect(wx - 5, wy + winH - 2, winW + 10, 9);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(wx - 4, wy + winH - 3, winW + 8, 3);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(wx + 9, wy + winH + 3, 2.5, 0, Math.PI * 2);
      ctx.arc(wx + winW / 2, wy + winH + 3, 2.5, 0, Math.PI * 2);
      ctx.arc(wx + winW - 9, wy + winH + 3, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Ground floor arched doorway + side display windows
  const groundY = h - 108;
  ctx.fillStyle = opts.trimColor;
  ctx.fillRect(8, groundY - 8, w - 16, 10);

  for (const sideX of [22, w - 74]) {
    ctx.fillStyle = opts.unlocked ? '#ffd07b' : '#142033';
    ctx.fillRect(sideX, groundY + 14, 52, 70);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 3;
    ctx.strokeRect(sideX, groundY + 14, 52, 70);
  }

  const doorX = w / 2 - 34;
  const doorY = groundY + 10;
  ctx.fillStyle = opts.unlocked ? '#ffb703' : '#334155';
  ctx.beginPath();
  ctx.moveTo(doorX, h);
  ctx.lineTo(doorX, doorY + 26);
  ctx.arc(w / 2, doorY + 26, 34, Math.PI, 0);
  ctx.lineTo(doorX + 68, h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 4;
  ctx.stroke();

  if (!opts.unlocked) {
    ctx.font = '32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🔒', w / 2, doorY + 58);
  } else {
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(w / 2, doorY + 46, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(w / 2, doorY + 34, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHouseSignTexture(opts: TownhouseBuildOptions): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = opts.isNextTarget
    ? '#b91c1c'
    : opts.unlocked
    ? '#14213D'
    : '#1e293b';
  ctx.strokeStyle = opts.unlocked ? '#FFD166' : '#64748b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(6, 6, 244, 84, 18);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFD166';
  ctx.font = `bold 29px ${GRINCH_FONT}`;
  const prefix = opts.unlocked ? `HOUSE #${opts.houseNumber}` : `🔒 HOUSE #${opts.houseNumber}`;
  ctx.fillText(prefix, 128, 35);

  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 20px ${GRINCH_FONT}`;
  const shortTitle = opts.title.length > 22 ? `${opts.title.slice(0, 21)}…` : opts.title;
  ctx.fillText(shortTitle, 128, 59);

  if (opts.unlocked) {
    const clamped = Math.max(0, Math.min(3, opts.stars || 0));
    const fullCount = Math.floor(clamped + 0.25);
    const starStr = `${'★'.repeat(Math.min(3, fullCount))}${'☆'.repeat(Math.max(0, 3 - fullCount))}`;
    const labelStr = clamped > 0 ? `${starStr} ${clamped.toFixed(1)}/3` : starStr;
    ctx.fillStyle = '#FFD166';
    ctx.font = '18px sans-serif';
    ctx.fillText(labelStr, 128, 82);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addGableRoof(
  group: THREE.Group,
  width: number,
  depth: number,
  height: number,
  gableStyle: TownhouseBuildOptions['gableStyle'],
  roofColor: string,
  trimColor: string,
  sideColor: string
): void {
  const roofMat = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.8 });
  const trimMat = new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.7 });
  const snowMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.65 });
  const sideMat = new THREE.MeshStandardMaterial({ color: sideColor, roughness: 0.85 });

  if (gableStyle === 'stepped') {
    for (let step = 0; step < 3; step += 1) {
      const sw = width - step * 1.45;
      const sh = 0.85;
      const stepMesh = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, depth * 0.94), trimMat);
      stepMesh.position.y = height + sh / 2 + step * 0.82;
      group.add(stepMesh);

      const snowCap = new THREE.Mesh(new THREE.BoxGeometry(sw + 0.16, 0.24, depth * 0.96), snowMat);
      snowCap.position.y = height + sh + step * 0.82 + 0.08;
      group.add(snowCap);
    }
  } else if (gableStyle === 'bell') {
    const gable = new THREE.Mesh(new THREE.ConeGeometry(width * 0.56, 3.2, 4), roofMat);
    gable.rotation.y = Math.PI / 4;
    gable.position.y = height + 1.6;
    group.add(gable);

    const finial = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.36, 1.3, 8),
      new THREE.MeshStandardMaterial({ color: '#FFD166', metalness: 0.4, roughness: 0.3 })
    );
    finial.position.y = height + 3.3;
    group.add(finial);
  } else {
    const prism = new THREE.Mesh(new THREE.ConeGeometry(width * 0.69, 3.5, 4), roofMat);
    prism.rotation.y = Math.PI / 4;
    prism.position.y = height + 1.75;
    group.add(prism);

    const snowRoof = new THREE.Mesh(new THREE.ConeGeometry(width * 0.71, 0.75, 4), snowMat);
    snowRoof.rotation.y = Math.PI / 4;
    snowRoof.position.y = height + 3.18;
    group.add(snowRoof);
  }

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.0, 0.75), sideMat);
  chimney.position.set(width * 0.28, height + 2.3, -depth * 0.22);
  group.add(chimney);
}

/**
 * Builds an ornate 3D heist house with realistic wrought-iron porch lanterns, snowy steps & potted trees
 * so every house looks specific and players can walk completely 360° around it!
 */
export function buildOrnateTownhouse(opts: TownhouseBuildOptions): THREE.Group {
  const group = new THREE.Group();
  const width = 5.8;
  const depth = 5.8;
  const height = 8.4 + (opts.floors - 3) * 1.9;

  const facadeTex = createTownhouseFacadeTexture(opts);
  const sideMat = new THREE.MeshStandardMaterial({ color: opts.facadeColor, roughness: 0.85 });
  const frontMat = new THREE.MeshStandardMaterial({
    map: facadeTex,
    emissive: new THREE.Color(opts.unlocked ? '#3d2204' : '#000000'),
    emissiveIntensity: opts.unlocked ? 0.5 : 0,
    roughness: 0.72,
  });

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]
  );
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  addGableRoof(group, width, depth, height, opts.gableStyle, opts.roofColor, opts.trimColor, opts.facadeColor);

  // Two realistic wrought-iron wall lanterns flanking the front door (keep dynamic PointLight strictly on next target house for 45-house FPS!)
  for (const lx of [-1.7, 1.7]) {
    const lantern = buildRealisticLantern(
      'bracket',
      opts.unlocked ? '#ffaa33' : '#475569',
      opts.isNextTarget && lx < 0
    );
    lantern.position.set(lx, 2.35, depth / 2 + 0.35);
    group.add(lantern);
  }

  // Snowy porch steps & twin frosted mini-pines beside the entrance (matching Image 1!)
  const steps = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 0.24, 0.85),
    new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.85 })
  );
  steps.position.set(0, 0.12, depth / 2 + 0.42);
  group.add(steps);

  for (const tx of [-2.25, 2.25]) {
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.2, 0.35, 8),
      new THREE.MeshStandardMaterial({ color: '#78350f' })
    );
    pot.position.set(tx, 0.18, depth / 2 + 0.48);
    group.add(pot);
    const shrub = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 1.1, 8),
      new THREE.MeshStandardMaterial({ color: '#14532d' })
    );
    shrub.position.set(tx, 0.85, depth / 2 + 0.48);
    group.add(shrub);
  }

  const signTex = createHouseSignTexture(opts);
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.3, 1.2),
    new THREE.MeshBasicMaterial({ map: signTex, transparent: true })
  );
  signMesh.position.set(0, 3.65, depth / 2 + 0.15);
  group.add(signMesh);

  if (opts.unlocked) {
    const ringMat = new THREE.MeshBasicMaterial({
      color: opts.isNextTarget ? '#ff4d6d' : '#FFD166',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.88,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.38, 28), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.04, depth / 2 + 1.55);
    ring.name = 'portalRing';
    group.add(ring);
  }

  return group;
}

/**
 * Builds the 5 distinct specialty 3D stores:
 * - potion: Potion Apothecary
 * - dress: Dress & Costume Boutique
 * - equipment: Stealth Equipment Armory
 * - snacks: Snack Shop & Vending Machine
 * - arcade: Play & Win Hall (Arrow Throwing, Betting, Tic-Tac-Toe)
 */
export function buildDedicatedShop(kind: DedicatedStoreKind, title: string): THREE.Group {
  const store = new THREE.Group();
  const width = 6.2;
  const depth = 5.8;
  const height = 9.0;

  const palettes: Record<DedicatedStoreKind, { wall: string; roof: string; accent: string; ring: string; icon: string }> = {
    potion: { wall: '#312e81', roof: '#1e1b4b', accent: '#72efdd', ring: '#72efdd', icon: '🧪' },
    dress: { wall: '#831843', roof: '#500724', accent: '#f9a8d4', ring: '#f472b6', icon: '👗' },
    equipment: { wall: '#1f2937', roof: '#0f172a', accent: '#fbbf24', ring: '#fbbf24', icon: '🗝️' },
    snacks: { wall: '#9a3412', roof: '#431407', accent: '#fde047', ring: '#38b000', icon: '🥨' },
    arcade: { wall: '#14532d', roof: '#052e16', accent: '#ff4d6d', ring: '#ff4d6d', icon: '🎯' },
  };
  const pal = palettes[kind];

  // Storefront canvas
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = pal.wall;
  ctx.fillRect(0, 0, 256, 512);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 12, 512);
  ctx.fillRect(244, 0, 12, 512);

  // Upper windows
  for (let f = 0; f < 2; f += 1) {
    const fy = 30 + f * 116;
    for (let col = 0; col < 3; col += 1) {
      const wx = 30 + col * 74;
      ctx.fillStyle = '#ffe599';
      ctx.fillRect(wx, fy, 46, 68);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.strokeRect(wx, fy, 46, 68);
    }
  }

  // Shop header & bright display window
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(16, 272, 224, 226);
  ctx.fillStyle = pal.accent;
  ctx.fillRect(22, 278, 212, 46);
  ctx.fillStyle = '#0f172a';
  ctx.font = `bold 24px ${GRINCH_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`${pal.icon} ${title.toUpperCase()}`, 128, 309);

  const winGrad = ctx.createLinearGradient(0, 330, 0, 490);
  winGrad.addColorStop(0, '#fff3b0');
  winGrad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = winGrad;
  ctx.fillRect(26, 332, 204, 154);

  ctx.font = '56px sans-serif';
  ctx.fillText(pal.icon, 128, 412);

  // Festive window poster ribbon in Grinch Heist lettering
  ctx.fillStyle = '#14213D';
  ctx.fillRect(34, 444, 188, 34);
  ctx.strokeStyle = '#FFD166';
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 444, 188, 34);
  ctx.fillStyle = '#FFD166';
  ctx.font = `bold 20px ${GRINCH_FONT}`;
  ctx.fillText('GRINCH HEIST SPECIAL!', 128, 468);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sideMat = new THREE.MeshStandardMaterial({ color: pal.wall, roughness: 0.8 });
  const frontMat = new THREE.MeshStandardMaterial({
    map: tex,
    emissive: new THREE.Color(pal.wall),
    emissiveIntensity: 0.35,
  });

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]
  );
  body.position.y = height / 2;
  body.castShadow = true;
  store.add(body);

  addGableRoof(store, width, depth, height, 'bell', pal.roof, '#f8fafc', pal.wall);

  // Realistic glowing lantern matching the store theme!
  const lantern = buildRealisticLantern('bracket', pal.accent, true);
  lantern.position.set(-2.1, 2.5, depth / 2 + 0.35);
  store.add(lantern);

  // If this is the Snack & Stamina Vending Store, place an actual 3D Vending Machine right outside!
  if (kind === 'snacks') {
    const mach = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 2.2, 0.85),
      new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.4 })
    );
    mach.position.set(2.1, 1.1, depth / 2 + 0.55);
    store.add(mach);

    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 1.35),
      new THREE.MeshBasicMaterial({ color: '#fde047' })
    );
    glass.position.set(2.1, 1.28, depth / 2 + 0.99);
    store.add(glass);
  }

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.0, 1.45, 28),
    new THREE.MeshBasicMaterial({
      color: pal.ring,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(0, 0.05, depth / 2 + 1.55);
  ring.name = 'portalRing';
  store.add(ring);

  return store;
}

/**
 * Builds scenic non-enterable shops along the boulevard.
 */
export function buildScenicShop(
  kind: ScenicShopKind,
  shopName: string,
  facadeColor: string,
  trimColor: string,
  roofColor: string
): THREE.Group {
  const group = new THREE.Group();
  const width = 5.4;
  const depth = 5.6;
  const height = 8.8;

  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = facadeColor;
  ctx.fillRect(0, 0, 256, 512);
  ctx.fillStyle = trimColor;
  ctx.fillRect(0, 0, 12, 512);
  ctx.fillRect(244, 0, 12, 512);

  for (let f = 0; f < 2; f += 1) {
    const fy = 28 + f * 120;
    for (let col = 0; col < 3; col += 1) {
      const wx = 28 + col * 74;
      ctx.fillStyle = '#ffcf70';
      ctx.fillRect(wx, fy, 46, 70);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.strokeRect(wx, fy, 46, 70);
    }
  }

  ctx.fillStyle = '#291a10';
  ctx.fillRect(14, 278, 228, 220);
  ctx.fillStyle = '#ffdf9a';
  ctx.fillRect(24, 318, 208, 170);
  ctx.fillStyle = kind === 'dress' ? '#831843' : kind === 'food' ? '#991b1b' : '#14532d';
  ctx.fillRect(14, 278, 228, 40);
  ctx.fillStyle = '#FFD166';
  ctx.font = `bold 23px ${GRINCH_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(shopName, 128, 306);

  const icon = kind === 'dress' ? '👗🧥' : kind === 'food' ? '🥐🍰' : '🧸🚂';
  ctx.font = '48px sans-serif';
  ctx.fillText(icon, 128, 404);

  // Scenic window poster banner in matching Grinch Heist text style
  const posterLabel =
    kind === 'dress'
      ? 'WINTER HEIST FASHIONS'
      : kind === 'food'
      ? 'FRESH YULETIDE TREATS'
      : 'NORTH POLE TOY MART';
  ctx.fillStyle = kind === 'dress' ? '#831843' : kind === 'food' ? '#991b1b' : '#14532d';
  ctx.fillRect(32, 444, 192, 34);
  ctx.fillStyle = '#FFD166';
  ctx.font = `bold 18px ${GRINCH_FONT}`;
  ctx.fillText(posterLabel, 128, 467);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sideMat = new THREE.MeshStandardMaterial({ color: facadeColor, roughness: 0.85 });
  const frontMat = new THREE.MeshStandardMaterial({ map: tex, emissive: '#3d2204', emissiveIntensity: 0.45 });

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]
  );
  body.position.y = height / 2;
  body.castShadow = true;
  group.add(body);

  addGableRoof(group, width, depth, height, 'stepped', roofColor, trimColor, facadeColor);

  const lantern = buildRealisticLantern('bracket', '#ffaa33', false);
  lantern.position.set(1.9, 2.5, depth / 2 + 0.32);
  group.add(lantern);

  return group;
}

/**
 * Sidewalk Christmas street vendor cart with striped canopy, lantern & human vendor!
 */
export function buildStreetVendorStall(kind: VendorKind): THREE.Group {
  const stall = new THREE.Group();
  const cart = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 1.05, 1.2),
    new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.85 })
  );
  cart.position.y = 0.55;
  cart.castShadow = true;
  stall.add(cart);

  const poleMat = new THREE.MeshStandardMaterial({ color: '#ffffff' });
  for (const px of [-1.05, 1.05]) {
    for (const pz of [-0.5, 0.5]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6), poleMat);
      pole.position.set(px, 1.3, pz);
      stall.add(pole);
    }
  }
  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.25, 1.55),
    new THREE.MeshStandardMaterial({
      color: kind === 'cocoa' ? '#b91c1c' : kind === 'wreath' ? '#15803d' : '#d97706',
    })
  );
  canopy.position.y = 2.42;
  stall.add(canopy);

  const vendor = buildTownsperson(kind === 'cocoa' ? '#991b1b' : '#14532d', '#FFD166', '#451a03');
  vendor.root.position.set(0, 0, -0.85);
  stall.add(vendor.root);

  return stall;
}

/**
 * Builds the exact Reference Image #2 Entry Archway ("SANTA CLAUS VILLAGE, FINLAND"):
 * Black wrought-iron arch & open lattice gates, thick snow-frosted pine garland,
 * 5 crimson velvet bows with pinecones, warm golden fairy lights, and a realistic hanging center lantern!
 */
export function buildVillageEntryArch(): THREE.Group {
  const arch = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({ color: '#111827', metalness: 0.55, roughness: 0.45 });
  const pineMat = new THREE.MeshStandardMaterial({ color: '#14532d', roughness: 0.85 });
  const frostMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.7 });
  const bowMat = new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.55 });
  const coneMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.8 });

  // Black wrought-iron side posts & open inward-swinging iron lattice gates (spanning Z = -5.6..+5.6)
  for (const side of [-1, 1]) {
    const pz = side * 4.8;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.4, 0.32), ironMat);
    post.position.set(0, 2.2, pz);
    post.castShadow = true;
    arch.add(post);

    // Open swinging iron gate leaf angled inward along X
    const gateGroup = new THREE.Group();
    gateGroup.position.set(0, 0, pz);
    gateGroup.rotation.y = side * 1.18; // Swung open into the village path!

    const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 2.4), ironMat);
    topBar.position.set(0, 3.2, -side * 1.2);
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 2.4), ironMat);
    botBar.position.set(0, 0.4, -side * 1.2);
    gateGroup.add(topBar, botBar);

    for (let p = 0; p <= 6; p += 1) {
      const picket = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.0, 6), ironMat);
      picket.position.set(0, 1.8, -side * (0.2 + p * 0.35));
      gateGroup.add(picket);
    }
    arch.add(gateGroup);
  }

  // Arched Wrought-Iron Frame + Thick Frosted Evergreen Pine Garland + Fairy Lights!
  const archRadius = 4.8;
  const centerY = 4.2;
  const archTorus = new THREE.Mesh(
    new THREE.TorusGeometry(archRadius, 0.14, 8, 28, Math.PI),
    ironMat
  );
  archTorus.rotation.y = Math.PI / 2;
  archTorus.position.set(0, centerY, 0);
  arch.add(archTorus);

  // Frosted evergreen pine garland tufts over the arch & down both pillars
  const garlandPoints: Array<[number, number]> = [];
  for (let i = 0; i <= 18; i += 1) {
    const a = (i / 18) * Math.PI;
    garlandPoints.push([Math.cos(a) * archRadius, centerY + Math.sin(a) * archRadius]);
  }
  for (let y = 0.8; y < centerY; y += 0.55) {
    garlandPoints.push([-archRadius, y], [archRadius, y]);
  }

  garlandPoints.forEach(([gz, gy], idx) => {
    const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 0), pineMat);
    tuft.position.set(0, gy, gz);
    tuft.rotation.set(idx * 0.4, idx * 0.7, 0);
    arch.add(tuft);

    if (idx % 2 === 0) {
      const snowDust = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), frostMat);
      snowDust.position.set(0.18, gy + 0.18, gz);
      arch.add(snowDust);
    }

    // Warm golden fairy lights embedded in the evergreen garland
    const lightCol = idx % 3 === 0 ? '#ffe066' : idx % 3 === 1 ? '#ffb703' : '#fff3b0';
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshBasicMaterial({ color: lightCol })
    );
    bulb.position.set(idx % 2 === 0 ? 0.38 : -0.38, gy, gz);
    arch.add(bulb);
  });

  // 5 Lush Crimson Velvet Bows with Pinecones (Top Center + 2 per Side Pillar — matching Image 2!)
  const addRedBow = (by: number, bz: number) => {
    const bow = new THREE.Group();
    for (const bx of [-0.28, 0.28]) {
      const loop = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), bowMat);
      loop.scale.set(1.2, 0.75, 0.7);
      loop.position.set(0, 0, bx);
      bow.add(loop);
    }
    for (const tail of [-0.14, 0.14]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.75, 0.18), bowMat);
      rib.position.set(0, -0.4, tail);
      rib.rotation.x = tail * 1.1;
      bow.add(rib);
    }
    const pinecone = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.3, 8), coneMat);
    pinecone.position.set(0.14, 0, 0);
    bow.add(pinecone);

    bow.position.set(0.45, by, bz);
    bow.rotation.y = Math.PI / 2;
    arch.add(bow);

    const bowBack = bow.clone();
    bowBack.position.set(-0.45, by, bz);
    bowBack.rotation.y = -Math.PI / 2;
    arch.add(bowBack);
  };

  addRedBow(centerY + archRadius + 0.05, 0); // Top center velvet bow!
  addRedBow(centerY + 1.1, -archRadius + 0.25);
  addRedBow(centerY - 1.2, -archRadius);
  addRedBow(centerY + 1.1, archRadius - 0.25);
  addRedBow(centerY - 1.2, archRadius);

  // Realistic Hanging Iron Lantern suspended right under the center arch bow!
  const centerLantern = buildRealisticLantern('hanging', '#ffb703', true);
  centerLantern.scale.set(1.35, 1.35, 1.35);
  centerLantern.position.set(0, centerY + archRadius - 1.45, 0);
  arch.add(centerLantern);

  // Crisp "Santa Claus Village, Finland" wrought-iron & evergreen Crest Sign above the arch
  const sc = document.createElement('canvas');
  sc.width = 768;
  sc.height = 144;
  const ctx = sc.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#FFD166';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.roundRect(8, 8, 752, 128, 22);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFD166';
  ctx.font = `bold 48px ${GRINCH_FONT}`;
  ctx.fillText('🎄 SANTA CLAUS VILLAGE, FINLAND 🇫🇮', 384, 72);
  ctx.fillStyle = '#f8fafc';
  ctx.font = `bold 27px ${GRINCH_FONT}`;
  ctx.fillText('Step Through the Arch for the Grinchy Heist!', 384, 114);

  const bannerTex = new THREE.CanvasTexture(sc);
  bannerTex.colorSpace = THREE.SRGBColorSpace;
  const bannerMat = new THREE.MeshBasicMaterial({ map: bannerTex, side: THREE.DoubleSide });
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 1.65), bannerMat);
  banner.rotation.y = -Math.PI / 2;
  banner.position.set(-0.5, centerY + archRadius + 1.15, 0);
  arch.add(banner);

  return arch;
}

/**
 * Builds original articulated 3D Humans (long winter coats, hats, boots, faces & swinging arms/legs).
 */
export function buildTownsperson(
  coatColor: string,
  hatColor: string,
  hairColor = '#3b2416'
): HumanCitizenRig {
  const root = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.8 });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#f3c6a5', roughness: 0.7 });
  const pantMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.85 });
  const bootMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.9 });
  const hatMat = new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.75 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.85 });

  const legGeo = new THREE.CylinderGeometry(0.08, 0.075, 0.56, 8);
  const leftLeg = new THREE.Mesh(legGeo, pantMat);
  leftLeg.position.set(-0.11, 0.32, 0);
  const leftBoot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.22), bootMat);
  leftBoot.position.set(0, -0.26, 0.04);
  leftLeg.add(leftBoot);
  root.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, pantMat);
  rightLeg.position.set(0.11, 0.32, 0);
  const rightBoot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.22), bootMat);
  rightBoot.position.set(0, -0.26, 0.04);
  rightLeg.add(rightBoot);
  root.add(rightLeg);

  const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.3, 0.78, 12), coatMat);
  coat.position.y = 0.88;
  coat.castShadow = true;
  root.add(coat);

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.055, 8, 14), hatMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 1.28;
  root.add(scarf);

  const armGeo = new THREE.CylinderGeometry(0.065, 0.06, 0.52, 8);
  const leftArm = new THREE.Mesh(armGeo, coatMat);
  leftArm.position.set(-0.27, 0.96, 0);
  root.add(leftArm);

  const rightArm = new THREE.Mesh(armGeo, coatMat);
  rightArm.position.set(0.27, 0.96, 0);
  root.add(rightArm);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), skinMat);
  head.position.y = 1.48;
  head.castShadow = true;
  root.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
  hair.position.set(0, 1.5, -0.02);
  root.add(hair);

  const eyeMat = new THREE.MeshBasicMaterial({ color: '#111827' });
  for (const ex of [-0.06, 0.06]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeMat);
    eye.position.set(ex, 1.49, 0.16);
    root.add(eye);
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), skinMat);
  nose.position.set(0, 1.46, 0.18);
  root.add(nose);

  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 14), hatMat);
  brim.position.y = 1.62;
  root.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.18, 12), hatMat);
  crown.position.y = 1.72;
  root.add(crown);

  return { root, leftLeg, rightLeg, leftArm, rightArm };
}

/**
 * Builds the 3D Grinch matching his exact inside-house appearance (canvasArt.ts):
 * - Big olive-green head with horizontal pointed ears + inner ear highlight, top & neck hair tufts,
 *   yellow sclera + reddish-brown irises + catchlights, long pointed nose, wide toothy grin
 * - Open ragged brown vest showing green belly, tattered brown shorts, grey belt + silver oval buckle
 * - Bare green legs & feet with tan toenails, plus green arms & tan fingernails
 */
export function build3DGoblin(
  equippedHat: boolean,
  equippedScarf: boolean,
  equippedVest = false,
  equippedBelt = false,
  equippedAntlers = false,
  equippedCloak = false
): HumanCitizenRig {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: '#5f9438', roughness: 0.65 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: '#7bb24e', roughness: 0.65 });
  const innerEarMat = new THREE.MeshStandardMaterial({ color: '#b4c96b', roughness: 0.7 });
  const vestMat = new THREE.MeshStandardMaterial({
    color: equippedVest ? '#b91c1c' : '#6b4423',
    roughness: 0.8,
  });
  const shortsMat = new THREE.MeshStandardMaterial({ color: '#5a3b23', roughness: 0.85 });
  const beltMat = new THREE.MeshStandardMaterial({
    color: equippedBelt ? '#f59e0b' : '#6c6863',
    roughness: equippedBelt ? 0.35 : 0.7,
    metalness: equippedBelt ? 0.45 : 0,
  });
  const buckleMat = new THREE.MeshStandardMaterial({
    color: equippedBelt ? '#ffe066' : '#c0c5ce',
    metalness: 0.65,
    roughness: 0.3,
  });
  const nailMat = new THREE.MeshStandardMaterial({ color: '#d9b08c', roughness: 0.7 });

  // Slim green torso + bright front belly + open vest panels
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.66, 12), skinMat);
  torso.position.y = 0.88;
  torso.castShadow = true;
  root.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), bellyMat);
  belly.scale.set(0.85, 1.15, 0.75);
  belly.position.set(0, 0.85, 0.12);
  root.add(belly);

  for (const vx of [-0.17, 0.17]) {
    const vestPanel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.36), vestMat);
    vestPanel.position.set(vx, 0.91, 0.01);
    root.add(vestPanel);
  }

  // Grey-brown belt + Silver oval buckle
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.31, 0.12, 14), beltMat);
  belt.position.y = 0.61;
  root.add(belt);
  const buckle = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), buckleMat);
  buckle.scale.set(1.25, 0.85, 0.5);
  buckle.position.set(0, 0.61, 0.3);
  root.add(buckle);

  // Tattered brown shorts
  const shorts = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.35, 0.28, 12), shortsMat);
  shorts.position.y = 0.46;
  root.add(shorts);

  // Two bare green legs + broad bare green feet + prominent tan toenails!
  const makeLeg = (side: -1 | 1) => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.28, 6, 8), skinMat);
    leg.position.set(side * 0.15, 0.26, 0);
    leg.castShadow = true;

    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), skinMat);
    foot.scale.set(0.9, 0.52, 1.45);
    foot.position.set(0, -0.2, 0.11);
    leg.add(foot);

    for (let t = -1; t <= 1; t += 1) {
      const nail = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), nailMat);
      nail.position.set(t * 0.06, -0.21, 0.29 + (t === 0 ? 0.02 : 0));
      leg.add(nail);
    }
    return leg;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  root.add(leftLeg, rightLeg);

  // Slender green arms + hands with tan fingernails
  const makeArm = (side: -1 | 1) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.36, 6, 8), skinMat);
    arm.position.set(side * 0.37, 0.92, 0.06);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), skinMat);
    hand.position.set(0, -0.24, 0.04);
    arm.add(hand);
    for (let f = -1; f <= 1; f += 1) {
      const nail = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), nailMat);
      nail.position.set(f * 0.035, -0.32, 0.07);
      arm.add(nail);
    }
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  root.add(leftArm, rightArm);

  // Big round goblin head + spiky top/neck tufts
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.43, 18, 16), skinMat);
  head.scale.set(1.06, 0.95, 1.0);
  head.position.y = 1.56;
  head.castShadow = true;
  root.add(head);

  for (const [tx, ty] of [
    [-0.06, 2.02],
    [0.08, 2.0],
  ]) {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 6), skinMat);
    tuft.position.set(tx, ty, 0);
    root.add(tuft);
  }

  // Huge pointed horizontal ears with yellowish-green inner ear shading
  for (const side of [-1, 1] as const) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.72, 8), skinMat);
    ear.rotation.z = side * -(Math.PI / 2 + 0.14);
    ear.position.set(side * 0.62, 1.59, -0.02);
    root.add(ear);

    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.48, 6), innerEarMat);
    inner.rotation.z = side * -(Math.PI / 2 + 0.14);
    inner.position.set(side * 0.6, 1.59, 0.04);
    root.add(inner);
  }

  // Long pointed goblin nose
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.4, 8), skinMat);
  nose.rotation.x = Math.PI / 2 + 0.15;
  nose.position.set(0, 1.51, 0.48);
  root.add(nose);

  // Yellow-cream sclera + reddish-brown iris + dark pupil + white glint!
  const scleraMat = new THREE.MeshBasicMaterial({ color: '#fff0a6' });
  const irisMat = new THREE.MeshBasicMaterial({ color: '#8f1d24' });
  const pupilMat = new THREE.MeshBasicMaterial({ color: '#141414' });
  const glintMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  for (const ex of [-0.16, 0.16]) {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), scleraMat);
    sclera.scale.set(1.15, 0.88, 0.7);
    sclera.position.set(ex, 1.63, 0.37);
    root.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), irisMat);
    iris.position.set(ex, 1.63, 0.425);
    root.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), pupilMat);
    pupil.position.set(ex, 1.63, 0.455);
    root.add(pupil);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), glintMat);
    glint.position.set(ex - 0.02, 1.65, 0.465);
    root.add(glint);
  }

  // Wide cheeky toothy grin across front face!
  const smileCurve = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.022, 6, 14, Math.PI * 0.75),
    new THREE.MeshBasicMaterial({ color: '#243d12' })
  );
  smileCurve.rotation.z = Math.PI + Math.PI * 0.125;
  smileCurve.position.set(0, 1.44, 0.38);
  root.add(smileCurve);

  for (let t = -1.5; t <= 1.5; t += 1) {
    const tooth = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.035, 0.03),
      new THREE.MeshBasicMaterial({ color: '#f8f5dc' })
    );
    tooth.position.set(t * 0.06, 1.36, 0.41);
    root.add(tooth);
  }

  if (equippedScarf) {
    const scarf = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.08, 8, 16),
      new THREE.MeshStandardMaterial({ color: '#D62828' })
    );
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 1.23;
    root.add(scarf);
  }

  if (equippedCloak) {
    const cape = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.44, 0.76, 12, 1, false, Math.PI * 0.65, Math.PI * 0.7),
      new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.75, side: THREE.DoubleSide })
    );
    cape.position.set(0, 0.82, -0.08);
    root.add(cape);
  }

  if (equippedAntlers) {
    const antlerMat = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.7 });
    for (const side of [-1, 1] as const) {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.42, 6), antlerMat);
      stem.position.set(side * 0.24, 2.08, 0.02);
      stem.rotation.z = side * -0.35;
      root.add(stem);
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.22, 6), antlerMat);
      branch.position.set(side * 0.34, 2.18, 0.04);
      branch.rotation.z = side * 0.45;
      root.add(branch);
    }
    const bell = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 8, 8),
      new THREE.MeshBasicMaterial({ color: '#ffe066' })
    );
    bell.position.set(0, 1.98, 0.14);
    root.add(bell);
  }

  if (equippedHat) {
    const brim = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.08, 8, 16),
      new THREE.MeshStandardMaterial({ color: '#ffffff' })
    );
    brim.rotation.x = Math.PI / 2;
    brim.position.y = 1.88;
    root.add(brim);
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.35, 0.56, 12),
      new THREE.MeshStandardMaterial({ color: '#D62828' })
    );
    cone.position.y = 2.16;
    root.add(cone);
  }

  return { root, leftLeg, rightLeg, leftArm, rightArm };
}

/**
 * Builds a spinning ring of bright golden 3D cartoon stars shown above Grinch's head when slapped & dizzy!
 */
export function buildDizzyStarsRing(): THREE.Group {
  const ring = new THREE.Group();
  const starMat = new THREE.MeshBasicMaterial({ color: '#FFD166' });
  const rimMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  for (let i = 0; i < 5; i += 1) {
    const ang = (i / 5) * Math.PI * 2;
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), i % 2 === 0 ? starMat : rimMat);
    star.position.set(Math.cos(ang) * 0.68, Math.sin(ang * 2) * 0.06, Math.sin(ang) * 0.68);
    ring.add(star);
  }
  return ring;
}

/**
 * Classic 1920s/30s Vintage Holiday Car.
 */
export function buildVintageHolidayCar(bodyColor: string): {
  group: THREE.Group;
  headlights: THREE.Mesh[];
} {
  const car = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.4, metalness: 0.25 });
  const roofMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.6 });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#92400e', emissiveIntensity: 0.35 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.85 });
  const hubMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.72, 1.75), bodyMat);
  chassis.position.y = 0.62;
  chassis.castShadow = true;
  car.add(chassis);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.78, 1.56), bodyMat);
  cabin.position.set(-0.22, 1.32, 0);
  cabin.castShadow = true;
  car.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.12, 1.64), roofMat);
  roof.position.set(-0.22, 1.73, 0);
  car.add(roof);

  const sideWin = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.44, 1.6), glassMat);
  sideWin.position.set(-0.22, 1.34, 0);
  car.add(sideWin);

  const headlights: THREE.Mesh[] = [];
  for (const hz of [-0.55, 0.55]) {
    const lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 10),
      new THREE.MeshBasicMaterial({ color: '#fff3b0' })
    );
    lamp.position.set(1.92, 0.72, hz);
    car.add(lamp);
    headlights.push(lamp);
  }

  const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.24, 14);
  const hubGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.26, 12);
  for (const [wx, wz] of [
    [-1.18, 0.88],
    [-1.18, -0.88],
    [1.18, 0.88],
    [1.18, -0.88],
  ]) {
    const wMesh = new THREE.Mesh(wheelGeo, wheelMat);
    wMesh.rotation.x = Math.PI / 2;
    wMesh.position.set(wx, 0.38, wz);
    car.add(wMesh);

    const hMesh = new THREE.Mesh(hubGeo, hubMat);
    hMesh.rotation.x = Math.PI / 2;
    hMesh.position.set(wx, 0.38, wz);
    car.add(hMesh);
  }

  return { group: car, headlights };
}

/**
 * Giant Glowing Christmas Tree Plaza Centerpiece.
 */
export function buildGiantChristmasTree(): THREE.Group {
  const tree = new THREE.Group();

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.6, 1.4, 10),
    new THREE.MeshStandardMaterial({ color: '#451a03' })
  );
  trunk.position.y = 0.7;
  tree.add(trunk);

  const greenMat = new THREE.MeshStandardMaterial({ color: '#14532d', roughness: 0.85 });
  const tiers = [
    { r: 2.9, h: 3.2, y: 2.6 },
    { r: 2.3, h: 2.8, y: 4.3 },
    { r: 1.7, h: 2.4, y: 5.9 },
    { r: 1.05, h: 1.9, y: 7.2 },
  ];
  tiers.forEach((t) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 14), greenMat);
    cone.position.y = t.y;
    cone.castShadow = true;
    tree.add(cone);
  });

  const ornamentColors = ['#ef4444', '#FFD166', '#fb7185', '#38bdf8', '#ffffff'];
  for (let i = 0; i < 32; i += 1) {
    const hRatio = (i % 16) / 16;
    const y = 1.8 + hRatio * 5.4;
    const rad = 2.5 * (1 - hRatio * 0.74);
    const ang = i * 1.45;
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 8, 8),
      new THREE.MeshBasicMaterial({ color: ornamentColors[i % ornamentColors.length] })
    );
    orb.position.set(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
    tree.add(orb);
  }

  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.6, 0),
    new THREE.MeshBasicMaterial({ color: '#ffe066' })
  );
  star.position.y = 8.4;
  star.name = 'treeStar';
  tree.add(star);

  const treeLight = new THREE.PointLight('#FFD166', 4.8, 24);
  treeLight.position.set(0, 5.4, 0);
  tree.add(treeLight);

  const giftColors = ['#D62828', '#146B45', '#2563eb', '#FFD166'];
  for (let g = 0; g < 8; g += 1) {
    const ang = (g / 8) * Math.PI * 2;
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.58, 0.68),
      new THREE.MeshStandardMaterial({ color: giftColors[g % giftColors.length] })
    );
    box.position.set(Math.cos(ang) * 2.15, 0.29, Math.sin(ang) * 2.15);
    box.rotation.y = ang;
    tree.add(box);
  }

  return tree;
}

/**
 * Ornate black streetlamp with realistic lantern glass head.
 */
export function buildStreetLamp(): THREE.Group {
  const lamp = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.55 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 4.1, 8), ironMat);
  pole.position.y = 2.05;
  lamp.add(pole);

  const head = buildRealisticLantern('hanging', '#ffe082', false);
  head.position.y = 4.25;
  lamp.add(head);

  return lamp;
}

/**
 * Shared-geometry builder for a border ring of snow-frosted, ornament-lit, star-topped
 * Special Christmas Trees replacing dark boundary edges around the 3D Christmas Village.
 */
export function createSpecialChristmasTreeFactory(): (scale?: number, variant?: number) => THREE.Group {
  const trunkGeo = new THREE.CylinderGeometry(0.26, 0.38, 1.15, 7);
  const tier1Geo = new THREE.ConeGeometry(2.05, 2.5, 10);
  const tier2Geo = new THREE.ConeGeometry(1.6, 2.2, 10);
  const tier3Geo = new THREE.ConeGeometry(1.1, 1.85, 10);
  const snowCapGeo = new THREE.ConeGeometry(1.14, 0.55, 10);
  const orbGeo = new THREE.SphereGeometry(0.14, 6, 6);
  const starGeo = new THREE.OctahedronGeometry(0.36, 0);

  const trunkMat = new THREE.MeshStandardMaterial({ color: '#451a03', roughness: 0.9 });
  const pineDarkMat = new THREE.MeshStandardMaterial({ color: '#14532d', roughness: 0.85 });
  const pineBrightMat = new THREE.MeshStandardMaterial({ color: '#166534', roughness: 0.82 });
  const snowMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.7 });
  const starMat = new THREE.MeshBasicMaterial({ color: '#ffe066' });
  const orbMats = ['#ef4444', '#FFD166', '#38bdf8', '#fb7185', '#ffffff'].map(
    (c) => new THREE.MeshBasicMaterial({ color: c })
  );

  return (scale = 1, variant = 0) => {
    const group = new THREE.Group();
    const leafMat = variant % 2 === 0 ? pineDarkMat : pineBrightMat;

    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 0.55;
    group.add(trunk);

    const t1 = new THREE.Mesh(tier1Geo, leafMat);
    t1.position.y = 2.05;
    t1.castShadow = true;
    group.add(t1);

    const t2 = new THREE.Mesh(tier2Geo, leafMat);
    t2.position.y = 3.55;
    t2.castShadow = true;
    group.add(t2);

    const t3 = new THREE.Mesh(tier3Geo, leafMat);
    t3.position.y = 4.9;
    t3.castShadow = true;
    group.add(t3);

    const snowCap = new THREE.Mesh(snowCapGeo, snowMat);
    snowCap.position.y = 5.45;
    group.add(snowCap);

    // Golden topper star on every special tree
    const star = new THREE.Mesh(starGeo, starMat);
    star.position.y = 6.08;
    star.rotation.y = variant * 0.4;
    group.add(star);

    // Sparkling ornament baubles spiraled around tiers
    for (let i = 0; i < 10; i += 1) {
      const hRatio = i / 10;
      const y = 1.45 + hRatio * 3.7;
      const r = 1.82 * (1 - hRatio * 0.65);
      const ang = variant * 1.1 + i * 1.55;
      const orb = new THREE.Mesh(orbGeo, orbMats[(i + variant) % orbMats.length]);
      orb.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      group.add(orb);
    }

    group.scale.setScalar(scale);
    return group;
  };
}
