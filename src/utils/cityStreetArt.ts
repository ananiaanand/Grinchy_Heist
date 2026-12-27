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

  // Warm Alpine dark timber siding + stone foundation + wood cross-beams
  ctx.fillStyle = opts.facadeColor;
  ctx.fillRect(0, 0, w, h);

  // Horizontal weathered wooden plank grain
  for (let y = 0; y < h - 96; y += 16) {
    ctx.fillStyle = y % 32 === 0 ? 'rgba(0, 0, 0, 0.22)' : 'rgba(255, 255, 255, 0.04)';
    ctx.fillRect(0, y, w, 3);
  }

  // Rustic cobblestone foundation base band at bottom
  const foundY = h - 94;
  ctx.fillStyle = '#3b4252';
  ctx.fillRect(0, foundY, w, 94);
  for (let sy = foundY + 6; sy < h; sy += 22) {
    for (let sx = (sy % 44 === 0 ? 4 : 18); sx < w; sx += 34) {
      ctx.fillStyle = (sx + sy) % 3 === 0 ? '#4c566a' : '#2e3440';
      ctx.beginPath();
      ctx.roundRect(sx, sy, 28, 17, 5);
      ctx.fill();
    }
  }

  // Timber frame corner beams & middle belt
  ctx.fillStyle = '#24150d';
  ctx.fillRect(0, 0, 14, h);
  ctx.fillRect(w - 14, 0, 14, h);
  ctx.fillRect(0, foundY - 6, w, 10);

  // Upper cozy cottage windows (warm glowing candlelight amber)
  const upperWinY = 66;
  const winW = 54;
  const winH = 84;
  for (const wx of [34, w - 34 - winW]) {
    ctx.fillStyle = '#24150d';
    ctx.beginPath();
    ctx.roundRect(wx - 7, upperWinY - 7, winW + 14, winH + 14, [18, 18, 4, 4]);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.roundRect(wx - 3, upperWinY - 3, winW + 6, winH + 6, [15, 15, 2, 2]);
    ctx.fill();

    if (opts.unlocked) {
      const grad = ctx.createLinearGradient(wx, upperWinY, wx, upperWinY + winH);
      grad.addColorStop(0, '#fff7c2');
      grad.addColorStop(0.55, '#ffb703');
      grad.addColorStop(1, '#d97706');
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = '#142033';
    }
    ctx.beginPath();
    ctx.roundRect(wx, upperWinY, winW, winH, [12, 12, 0, 0]);
    ctx.fill();

    // Window mullions
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(wx + winW / 2, upperWinY);
    ctx.lineTo(wx + winW / 2, upperWinY + winH);
    ctx.moveTo(wx, upperWinY + winH * 0.45);
    ctx.lineTo(wx + winW, upperWinY + winH * 0.45);
    ctx.stroke();

    // Snow-dusted sill pine garland + red berries
    ctx.fillStyle = '#14532d';
    ctx.fillRect(wx - 6, upperWinY + winH - 2, winW + 12, 10);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(wx - 5, upperWinY + winH - 4, winW + 10, 4);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(wx + 12, upperWinY + winH + 4, 2.8, 0, Math.PI * 2);
    ctx.arc(wx + winW - 12, upperWinY + winH + 4, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ground-floor cottage side windows + warm wooden arched front door
  const groundY = foundY - 46;
  for (const sideX of [24, w - 76]) {
    ctx.fillStyle = opts.unlocked ? '#ffcf6b' : '#142033';
    ctx.beginPath();
    ctx.roundRect(sideX, groundY + 12, 52, 74, 8);
    ctx.fill();
    ctx.strokeStyle = '#24150d';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sideX + 26, groundY + 12);
    ctx.lineTo(sideX + 26, groundY + 86);
    ctx.moveTo(sideX, groundY + 49);
    ctx.lineTo(sideX + 52, groundY + 49);
    ctx.stroke();
  }

  const doorX = w / 2 - 34;
  const doorY = groundY + 4;
  ctx.fillStyle = opts.unlocked ? '#d97706' : '#334155';
  ctx.beginPath();
  ctx.moveTo(doorX, h);
  ctx.lineTo(doorX, doorY + 26);
  ctx.arc(w / 2, doorY + 26, 34, Math.PI, 0);
  ctx.lineTo(doorX + 68, h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 4.5;
  ctx.stroke();

  if (!opts.unlocked) {
    ctx.font = '32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🔒', w / 2, doorY + 62);
  } else {
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(w / 2, doorY + 50, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(w / 2, doorY + 37, 4.5, 0, Math.PI * 2);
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

interface SharedVillageParts {
  islandSnowMat: THREE.MeshStandardMaterial;
  islandMainGeo: THREE.CylinderGeometry;
  islandLobeGeo: THREE.SphereGeometry;
  roofSnowMat: THREE.MeshStandardMaterial;
  chimneyMat: THREE.MeshStandardMaterial;
  chimneyGeo: THREE.BoxGeometry;
  chimneyCapGeo: THREE.BoxGeometry;
  atticFrameMat: THREE.MeshStandardMaterial;
  atticFrameGeo: THREE.TorusGeometry;
  atticPaneMat: THREE.MeshBasicMaterial;
  atticPaneGeo: THREE.CircleGeometry;
  glowOrbGeo: THREE.SphereGeometry;
  smokeUnitGeo: THREE.SphereGeometry;
  treeLeafMat: THREE.MeshStandardMaterial;
  treeTrunkMat: THREE.MeshStandardMaterial;
  treeTrunkGeo: THREE.CylinderGeometry;
  treeLayers: Array<{ leafGeo: THREE.ConeGeometry; snowGeo: THREE.ConeGeometry; y: number }>;
  snowmanBodyGeo: THREE.SphereGeometry;
  snowmanHeadGeo: THREE.SphereGeometry;
  snowmanHatGeo: THREE.CylinderGeometry;
  snowmanHatMat: THREE.MeshStandardMaterial;
}

let cachedParts: SharedVillageParts | null = null;
function getSharedVillageParts(): SharedVillageParts {
  if (cachedParts) return cachedParts;
  const tiers = [
    { r: 1.05, h: 1.3, y: 1.1 },
    { r: 0.82, h: 1.15, y: 1.9 },
    { r: 0.58, h: 1.0, y: 2.6 },
    { r: 0.35, h: 0.85, y: 3.15 },
  ];
  cachedParts = {
    islandSnowMat: new THREE.MeshStandardMaterial({ color: '#eef5fc', roughness: 0.9, metalness: 0.02 }),
    islandMainGeo: new THREE.CylinderGeometry(0.88, 1.0, 0.44, 18),
    islandLobeGeo: new THREE.SphereGeometry(1, 10, 7),
    roofSnowMat: new THREE.MeshStandardMaterial({ color: '#f8fbff', roughness: 0.68 }),
    chimneyMat: new THREE.MeshStandardMaterial({ color: '#4b5563', roughness: 0.9 }),
    chimneyGeo: new THREE.BoxGeometry(0.86, 2.7, 0.86),
    chimneyCapGeo: new THREE.BoxGeometry(1.06, 0.24, 1.06),
    atticFrameMat: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.5 }),
    atticFrameGeo: new THREE.TorusGeometry(0.38, 0.06, 6, 14),
    atticPaneMat: new THREE.MeshBasicMaterial({ color: '#ffe49e' }),
    atticPaneGeo: new THREE.CircleGeometry(0.36, 12),
    glowOrbGeo: new THREE.SphereGeometry(1.25, 10, 8),
    smokeUnitGeo: new THREE.SphereGeometry(1, 8, 6),
    treeLeafMat: new THREE.MeshStandardMaterial({ color: '#14492b', roughness: 0.88 }),
    treeTrunkMat: new THREE.MeshStandardMaterial({ color: '#3b1d0a', roughness: 0.9 }),
    treeTrunkGeo: new THREE.CylinderGeometry(0.14, 0.2, 0.65, 6),
    treeLayers: tiers.map((tr) => ({
      leafGeo: new THREE.ConeGeometry(tr.r, tr.h, 9),
      snowGeo: new THREE.ConeGeometry(tr.r * 0.86, tr.h * 0.45, 9),
      y: tr.y,
    })),
    snowmanBodyGeo: new THREE.SphereGeometry(0.32, 8, 6),
    snowmanHeadGeo: new THREE.SphereGeometry(0.22, 8, 6),
    snowmanHatGeo: new THREE.CylinderGeometry(0.14, 0.16, 0.22, 7),
    snowmanHatMat: new THREE.MeshStandardMaterial({ color: '#111827' }),
  };
  return cachedParts;
}

/**
 * Builds a rounded powdery 3D snow-island base mound cradling a village cottage or shop,
 * eliminating flat blocky boxes sitting directly on a flat ground plane.
 */
function addSnowIslandMound(group: THREE.Group, radiusX: number, radiusZ: number): void {
  const parts = getSharedVillageParts();

  const mainMound = new THREE.Mesh(parts.islandMainGeo, parts.islandSnowMat);
  mainMound.scale.set(radiusX, 1, radiusZ);
  mainMound.position.y = 0.21;
  mainMound.receiveShadow = true;
  group.add(mainMound);

  const driftOffsets = [
    [-radiusX * 0.62, radiusZ * 0.45, 1.45],
    [radiusX * 0.66, radiusZ * 0.35, 1.55],
    [-radiusX * 0.45, -radiusZ * 0.52, 1.35],
    [radiusX * 0.52, -radiusZ * 0.48, 1.4],
  ];
  for (const [dx, dz, dr] of driftOffsets) {
    const lobe = new THREE.Mesh(parts.islandLobeGeo, parts.islandSnowMat);
    lobe.scale.set(dr * 1.25, dr * 0.28, dr * 1.05);
    lobe.position.set(dx, 0.14, dz);
    lobe.receiveShadow = true;
    group.add(lobe);
  }
}

/**
 * Adds a steep alpine A-frame snow-blanketed cottage roof, front dormer gable with glowing circular attic window,
 * stone chimney, colorful aura glow halo, and animated smoke puffs (`name = 'chimneySmoke'`).
 */
function addAlpineSnowRoofAndChimney(
  group: THREE.Group,
  width: number,
  depth: number,
  height: number,
  roofColor: string,
  wallColor: string,
  smokeColor: string,
  seed: number
): void {
  const parts = getSharedVillageParts();
  const overhangX = width * 0.62;
  const roofPeak = 3.85;
  const roofLen = depth + 1.1;

  // Extruded triangular gable body filled in matching chalet wall material
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-width * 0.5, 0);
  gableShape.lineTo(width * 0.5, 0);
  gableShape.lineTo(0, roofPeak);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, {
    depth: depth * 0.96,
    bevelEnabled: false,
  });
  gableGeo.translate(0, 0, -depth * 0.48);
  const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.85 });
  const gableMesh = new THREE.Mesh(gableGeo, wallMat);
  gableMesh.position.y = height - 0.04;
  group.add(gableMesh);

  // Dark shingle slate roof slabs overhanging both slopes
  const slopeLen = Math.hypot(overhangX, roofPeak + 0.35);
  const slopeAngle = Math.atan2(roofPeak + 0.35, overhangX);
  const roofMat = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.82 });
  const snowMat = parts.roofSnowMat;

  for (const side of [-1, 1]) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.22, roofLen), roofMat);
    slab.position.set(side * (overhangX * 0.5), height + (roofPeak - 0.15) * 0.5, 0);
    slab.rotation.z = -side * slopeAngle;
    group.add(slab);

    // Thick pillowy snow blanket draped along each roof slope
    const snowSlab = new THREE.Mesh(
      new THREE.BoxGeometry(slopeLen + 0.18, 0.3, roofLen + 0.14),
      snowMat
    );
    snowSlab.position.set(side * (overhangX * 0.5 + 0.06), height + (roofPeak - 0.15) * 0.5 + 0.2, 0);
    snowSlab.rotation.z = -side * slopeAngle;
    group.add(snowSlab);

    // Soft sculpted snowdrifts along lower eaves
    const eaveRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, roofLen + 0.2, 8), snowMat);
    eaveRoll.rotation.x = Math.PI / 2;
    eaveRoll.position.set(side * overhangX, height - 0.12, 0);
    group.add(eaveRoll);
  }

  // Snow ridge cap beam along the apex
  const ridgeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, roofLen + 0.22, 8), snowMat);
  ridgeCap.rotation.x = Math.PI / 2;
  ridgeCap.position.set(0, height + roofPeak + 0.14, 0);
  group.add(ridgeCap);

  // Front Protruding Dormer Gable with glowing Circular Attic Window (matching Image 1!)
  const dormerGroup = new THREE.Group();
  const dormW = 2.05;
  const dormH = 1.6;
  const dormShape = new THREE.Shape();
  dormShape.moveTo(-dormW * 0.5, 0);
  dormShape.lineTo(dormW * 0.5, 0);
  dormShape.lineTo(0, dormH);
  dormShape.closePath();
  const dormGeo = new THREE.ExtrudeGeometry(dormShape, { depth: 1.5, bevelEnabled: false });
  const dormBody = new THREE.Mesh(dormGeo, wallMat);
  dormBody.position.set(0, height + 0.25, depth * 0.44);
  dormerGroup.add(dormBody);

  // Dormer snow roof eaves
  const dormSlopeLen = Math.hypot(dormW * 0.58, dormH + 0.15);
  const dormAngle = Math.atan2(dormH + 0.15, dormW * 0.58);
  for (const side of [-1, 1]) {
    const dSnow = new THREE.Mesh(new THREE.BoxGeometry(dormSlopeLen, 0.2, 1.85), snowMat);
    dSnow.position.set(side * (dormW * 0.29), height + 0.25 + dormH * 0.52, depth * 0.44 + 0.78);
    dSnow.rotation.z = -side * dormAngle;
    dormerGroup.add(dSnow);
  }

  // Glowing Circular Attic Window inside the front dormer gable
  const winFrame = new THREE.Mesh(parts.atticFrameGeo, parts.atticFrameMat);
  winFrame.position.set(0, height + 0.86, depth * 0.44 + 1.52);
  dormerGroup.add(winFrame);

  const winPane = new THREE.Mesh(parts.atticPaneGeo, parts.atticPaneMat);
  winPane.position.set(0, height + 0.86, depth * 0.44 + 1.51);
  dormerGroup.add(winPane);
  group.add(dormerGroup);

  // Tall Rustic Stone Chimney + Vibrant Colored Glow Halo + Rising Smoke Plume
  const sideMult = seed % 2 === 0 ? 1 : -1;
  const cx = sideMult * (width * 0.25);
  const cz = -depth * 0.12;
  const chimTopY = height + roofPeak + 0.95;

  const chimney = new THREE.Mesh(parts.chimneyGeo, parts.chimneyMat);
  chimney.position.set(cx, chimTopY - 1.25, cz);
  group.add(chimney);

  const chimCap = new THREE.Mesh(parts.chimneyCapGeo, snowMat);
  chimCap.position.set(cx, chimTopY + 0.12, cz);
  group.add(chimCap);

  // Glowing magical chimney aura halo (cyan / emerald / coral / gold)
  const glowOrb = new THREE.Mesh(
    parts.glowOrbGeo,
    new THREE.MeshBasicMaterial({
      color: smokeColor,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  glowOrb.position.set(cx, chimTopY + 0.75, cz);
  group.add(glowOrb);

  // Animated rising chimney smoke puffs (shared sphere geometry scaled smoothly)
  const smokeGroup = new THREE.Group();
  smokeGroup.name = 'chimneySmoke';
  smokeGroup.position.set(cx, chimTopY + 0.35, cz);
  smokeGroup.userData.seed = seed * 1.37;
  for (let i = 0; i < 6; i += 1) {
    const baseR = 0.44 + i * 0.08;
    const puff = new THREE.Mesh(
      parts.smokeUnitGeo,
      new THREE.MeshBasicMaterial({
        color: smokeColor,
        transparent: true,
        opacity: Math.max(0.14, 0.44 - i * 0.05),
        depthWrite: false,
      })
    );
    puff.userData.phase = i / 6;
    puff.userData.baseR = baseR;
    puff.scale.setScalar(baseR);
    smokeGroup.add(puff);
  }
  group.add(smokeGroup);
}

/**
 * Adds cozy flanking snow-dusted conifers + mini snowman beside a cottage snow island (shared geometries).
 */
function addFlankingCottageTrees(group: THREE.Group, spanX: number, frontZ: number, seed: number): void {
  const parts = getSharedVillageParts();
  const treePositions = [
    [-spanX * 0.72, frontZ * 0.55, 1.0],
    [spanX * 0.72, frontZ * 0.62, 0.92],
    [-spanX * 0.58, -frontZ * 0.42, 0.78],
  ];

  for (const [tx, tz, sc] of treePositions) {
    const tGroup = new THREE.Group();
    const trunk = new THREE.Mesh(parts.treeTrunkGeo, parts.treeTrunkMat);
    trunk.position.y = 0.32;
    tGroup.add(trunk);

    for (const tr of parts.treeLayers) {
      const cone = new THREE.Mesh(tr.leafGeo, parts.treeLeafMat);
      cone.position.y = tr.y;
      tGroup.add(cone);

      const sCap = new THREE.Mesh(tr.snowGeo, parts.roofSnowMat);
      sCap.position.y = tr.y + 0.24;
      tGroup.add(sCap);
    }

    tGroup.position.set(tx, 0.22, tz);
    tGroup.scale.setScalar(sc);
    group.add(tGroup);
  }

  // Cheerful tiny snowman standing beside the porch on alternate cottages
  if (seed % 2 === 0) {
    const sm = new THREE.Group();
    const b1 = new THREE.Mesh(parts.snowmanBodyGeo, parts.roofSnowMat);
    b1.position.y = 0.52;
    sm.add(b1);
    const b2 = new THREE.Mesh(parts.snowmanHeadGeo, parts.roofSnowMat);
    b2.position.y = 0.94;
    sm.add(b2);
    const hat = new THREE.Mesh(parts.snowmanHatGeo, parts.snowmanHatMat);
    hat.position.y = 1.2;
    sm.add(hat);
    sm.position.set(spanX * 0.34, 0, frontZ * 0.88);
    group.add(sm);
  }
}

/**
 * Builds an ornate 3D alpine Christmas cottage with rounded snow island mound, snow-blanketed gable roof,
 * circular dormer window, colored chimney glow & animated smoke, plus lanterns and snow-laden trees.
 */
export function buildOrnateTownhouse(opts: TownhouseBuildOptions): THREE.Group {
  const group = new THREE.Group();
  const width = 5.4;
  const depth = 5.2;
  const height = 4.65;

  addSnowIslandMound(group, 4.45, 4.15);

  const facadeTex = createTownhouseFacadeTexture(opts);
  const sideMat = new THREE.MeshStandardMaterial({ color: opts.facadeColor, roughness: 0.88 });
  const frontMat = new THREE.MeshStandardMaterial({
    map: facadeTex,
    emissive: new THREE.Color(opts.unlocked ? '#3d2204' : '#000000'),
    emissiveIntensity: opts.unlocked ? 0.45 : 0,
    roughness: 0.78,
  });

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]
  );
  body.position.y = height / 2 + 0.18;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const smokeColors = ['#fb7185', '#38bdf8', '#34d399', '#fbbf24', '#c084fc'];
  const smokeColor = opts.unlocked ? smokeColors[opts.houseNumber % smokeColors.length] : '#94a3b8';

  addAlpineSnowRoofAndChimney(
    group,
    width,
    depth,
    height + 0.18,
    opts.roofColor,
    opts.facadeColor,
    smokeColor,
    opts.houseNumber
  );
  addFlankingCottageTrees(group, width, depth, opts.houseNumber);

  // Two realistic wrought-iron wall lanterns flanking the front cottage door
  for (const lx of [-1.6, 1.6]) {
    const lantern = buildRealisticLantern(
      'bracket',
      opts.unlocked ? '#ffaa33' : '#475569',
      opts.isNextTarget && lx < 0
    );
    lantern.position.set(lx, 2.25, depth / 2 + 0.36);
    group.add(lantern);
  }

  // Cobblestone porch steps sitting neatly into the snow island
  const steps = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 0.28, 0.9),
    new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.85 })
  );
  steps.position.set(0, 0.28, depth / 2 + 0.45);
  group.add(steps);

  const signTex = createHouseSignTexture(opts);
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.15, 1.12),
    new THREE.MeshBasicMaterial({ map: signTex, transparent: true })
  );
  signMesh.position.set(0, 3.6, depth / 2 + 0.2);
  group.add(signMesh);

  if (opts.unlocked) {
    const ringMat = new THREE.MeshBasicMaterial({
      color: opts.isNextTarget ? '#ff4d6d' : '#FFD166',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.38, 28), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.28, depth / 2 + 1.85);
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
  const width = 5.8;
  const depth = 5.2;
  const height = 5.25;

  addSnowIslandMound(store, 4.65, 4.2);

  const palettes: Record<DedicatedStoreKind, { wall: string; roof: string; accent: string; ring: string; icon: string }> = {
    potion: { wall: '#2e1f4d', roof: '#1e1b4b', accent: '#38bdf8', ring: '#72efdd', icon: '🧪' },
    dress: { wall: '#5c1d38', roof: '#3b0720', accent: '#f472b6', ring: '#f472b6', icon: '👗' },
    equipment: { wall: '#262f3b', roof: '#0f172a', accent: '#fbbf24', ring: '#fbbf24', icon: '🗝️' },
    snacks: { wall: '#6e2812', roof: '#3f1307', accent: '#34d399', ring: '#38b000', icon: '🥨' },
    arcade: { wall: '#18422b', roof: '#052e16', accent: '#fb7185', ring: '#ff4d6d', icon: '🎯' },
  };
  const pal = palettes[kind];

  // Storefront alpine chalet timber canvas
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = pal.wall;
  ctx.fillRect(0, 0, 256, 384);
  for (let y = 0; y < 384; y += 16) {
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(0, y, 256, 3);
  }
  ctx.fillStyle = '#24150d';
  ctx.fillRect(0, 0, 14, 384);
  ctx.fillRect(242, 0, 14, 384);

  // Upper cozy cottage windows
  for (const wx of [34, 174]) {
    ctx.fillStyle = '#ffe599';
    ctx.beginPath();
    ctx.roundRect(wx, 34, 48, 66, 10);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Shop header & bright boutique display window
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(16, 134, 224, 232);
  ctx.fillStyle = pal.accent;
  ctx.fillRect(22, 140, 212, 46);
  ctx.fillStyle = '#0f172a';
  ctx.font = `bold 24px ${GRINCH_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`${pal.icon} ${title.toUpperCase()}`, 128, 171);

  const winGrad = ctx.createLinearGradient(0, 192, 0, 356);
  winGrad.addColorStop(0, '#fff3b0');
  winGrad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = winGrad;
  ctx.fillRect(26, 194, 204, 160);

  ctx.font = '56px sans-serif';
  ctx.fillText(pal.icon, 128, 276);

  ctx.fillStyle = '#14213D';
  ctx.fillRect(34, 310, 188, 34);
  ctx.strokeStyle = '#FFD166';
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 310, 188, 34);
  ctx.fillStyle = '#FFD166';
  ctx.font = `bold 20px ${GRINCH_FONT}`;
  ctx.fillText('GRINCH HEIST SPECIAL!', 128, 334);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sideMat = new THREE.MeshStandardMaterial({ color: pal.wall, roughness: 0.85 });
  const frontMat = new THREE.MeshStandardMaterial({
    map: tex,
    emissive: new THREE.Color(pal.wall),
    emissiveIntensity: 0.35,
  });

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]
  );
  body.position.y = height / 2 + 0.18;
  body.castShadow = true;
  store.add(body);

  const shopSeed = kind === 'potion' ? 1 : kind === 'dress' ? 2 : kind === 'equipment' ? 3 : kind === 'snacks' ? 4 : 5;
  addAlpineSnowRoofAndChimney(store, width, depth, height + 0.18, pal.roof, pal.wall, pal.accent, shopSeed);
  addFlankingCottageTrees(store, width, depth, shopSeed);

  // Realistic glowing lantern matching the store theme!
  const lantern = buildRealisticLantern('bracket', pal.accent, true);
  lantern.position.set(-2.0, 2.35, depth / 2 + 0.36);
  store.add(lantern);

  // If this is the Snack & Stamina Vending Store, place an actual 3D Vending Machine right outside!
  if (kind === 'snacks') {
    const mach = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 2.2, 0.85),
      new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.4 })
    );
    mach.position.set(2.05, 1.25, depth / 2 + 0.55);
    store.add(mach);

    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 1.35),
      new THREE.MeshBasicMaterial({ color: '#fde047' })
    );
    glass.position.set(2.05, 1.43, depth / 2 + 0.99);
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
  ring.position.set(0, 0.28, depth / 2 + 1.85);
  ring.name = 'portalRing';
  store.add(ring);

  return store;
}

/**
 * Builds scenic alpine winter cottages along the shop side of the boulevard.
 */
export function buildScenicShop(
  kind: ScenicShopKind,
  shopName: string,
  facadeColor: string,
  trimColor: string,
  roofColor: string
): THREE.Group {
  const group = new THREE.Group();
  const width = 5.2;
  const depth = 5.0;
  const height = 4.9;

  addSnowIslandMound(group, 4.3, 3.9);

  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = facadeColor;
  ctx.fillRect(0, 0, 256, 384);
  for (let y = 0; y < 384; y += 16) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, y, 256, 3);
  }
  ctx.fillStyle = trimColor;
  ctx.fillRect(0, 0, 12, 384);
  ctx.fillRect(244, 0, 12, 384);

  for (const wx of [34, 174]) {
    ctx.fillStyle = '#ffcf70';
    ctx.beginPath();
    ctx.roundRect(wx, 32, 48, 66, 10);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  ctx.fillStyle = '#291a10';
  ctx.fillRect(14, 138, 228, 232);
  ctx.fillStyle = '#ffdf9a';
  ctx.fillRect(24, 178, 208, 182);
  ctx.fillStyle = kind === 'dress' ? '#831843' : kind === 'food' ? '#991b1b' : '#14532d';
  ctx.fillRect(14, 138, 228, 40);
  ctx.fillStyle = '#FFD166';
  ctx.font = `bold 23px ${GRINCH_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(shopName, 128, 166);

  const icon = kind === 'dress' ? '👗🧥' : kind === 'food' ? '🥐🍰' : '🧸🚂';
  ctx.font = '48px sans-serif';
  ctx.fillText(icon, 128, 268);

  const posterLabel =
    kind === 'dress'
      ? 'WINTER HEIST FASHIONS'
      : kind === 'food'
      ? 'FRESH YULETIDE TREATS'
      : 'NORTH POLE TOY MART';
  ctx.fillStyle = kind === 'dress' ? '#831843' : kind === 'food' ? '#991b1b' : '#14532d';
  ctx.fillRect(32, 314, 192, 34);
  ctx.fillStyle = '#FFD166';
  ctx.font = `bold 18px ${GRINCH_FONT}`;
  ctx.fillText(posterLabel, 128, 337);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sideMat = new THREE.MeshStandardMaterial({ color: facadeColor, roughness: 0.85 });
  const frontMat = new THREE.MeshStandardMaterial({ map: tex, emissive: '#3d2204', emissiveIntensity: 0.42 });

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]
  );
  body.position.y = height / 2 + 0.18;
  body.castShadow = true;
  group.add(body);

  const scenicSeed = kind === 'dress' ? 7 : kind === 'food' ? 8 : 9;
  addAlpineSnowRoofAndChimney(
    group,
    width,
    depth,
    height + 0.18,
    roofColor,
    facadeColor,
    '#ffe082',
    scenicSeed
  );
  addFlankingCottageTrees(group, width, depth, scenicSeed);

  const lantern = buildRealisticLantern('bracket', '#ffaa33', false);
  lantern.position.set(1.85, 2.35, depth / 2 + 0.34);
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

    // Subtle warm snow beam glow projecting ahead of car onto the cobbles
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(0.65, 2.3, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#fef08a',
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
    beam.rotation.z = -Math.PI / 2;
    beam.position.set(3.05, 0.62, hz);
    car.add(beam);
  }

  // Gift boxes strapped atop the holiday car roof!
  for (const [gx, gc] of [
    [-0.45, '#dc2626'],
    [0.08, '#16a34a'],
  ] as const) {
    const gift = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.34, 0.46),
      new THREE.MeshStandardMaterial({ color: gc, roughness: 0.65 })
    );
    gift.position.set(gx, 1.94, 0);
    car.add(gift);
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
  const trunkGeo = new THREE.CylinderGeometry(0.24, 0.38, 1.2, 9);
  const tier1Geo = new THREE.ConeGeometry(2.05, 2.15, 14);
  const tier2Geo = new THREE.ConeGeometry(1.66, 1.95, 14);
  const tier3Geo = new THREE.ConeGeometry(1.26, 1.75, 14);
  const tier4Geo = new THREE.ConeGeometry(0.86, 1.5, 14);
  const snow1Geo = new THREE.ConeGeometry(1.88, 0.75, 14);
  const snow2Geo = new THREE.ConeGeometry(1.5, 0.68, 14);
  const snow3Geo = new THREE.ConeGeometry(1.12, 0.62, 14);
  const snow4Geo = new THREE.ConeGeometry(0.75, 0.56, 14);
  const orbGeo = new THREE.SphereGeometry(0.13, 6, 6);
  const starGeo = new THREE.OctahedronGeometry(0.32, 0);

  const trunkMat = new THREE.MeshStandardMaterial({ color: '#3b1d0a', roughness: 0.92 });
  const pineDarkMat = new THREE.MeshStandardMaterial({ color: '#114428', roughness: 0.88 });
  const pineBrightMat = new THREE.MeshStandardMaterial({ color: '#155834', roughness: 0.84 });
  const snowMat = new THREE.MeshStandardMaterial({ color: '#f4f8fd', roughness: 0.74 });
  const starMat = new THREE.MeshBasicMaterial({ color: '#ffe066' });
  const orbMats = ['#ef4444', '#FFD166', '#38bdf8', '#fb7185', '#ffffff'].map(
    (c) => new THREE.MeshBasicMaterial({ color: c })
  );

  return (scale = 1, variant = 0) => {
    const group = new THREE.Group();
    const leafMat = variant % 2 === 0 ? pineDarkMat : pineBrightMat;

    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 0.58;
    group.add(trunk);

    const layers: Array<[THREE.BufferGeometry, THREE.BufferGeometry, number]> = [
      [tier1Geo, snow1Geo, 1.85],
      [tier2Geo, snow2Geo, 3.0],
      [tier3Geo, snow3Geo, 4.08],
      [tier4Geo, snow4Geo, 5.05],
    ];
    for (const [leafGeo, capGeo, ty] of layers) {
      const cone = new THREE.Mesh(leafGeo, leafMat);
      cone.position.y = ty;
      group.add(cone);

      const cap = new THREE.Mesh(capGeo, snowMat);
      cap.position.y = ty + 0.34;
      group.add(cap);
    }

    const star = new THREE.Mesh(starGeo, starMat);
    star.position.y = 5.95;
    star.rotation.y = variant * 0.4;
    group.add(star);

    for (let i = 0; i < 10; i += 1) {
      const hRatio = i / 10;
      const y = 1.4 + hRatio * 3.75;
      const r = 1.75 * (1 - hRatio * 0.68);
      const ang = variant * 1.1 + i * 1.55;
      const orb = new THREE.Mesh(orbGeo, orbMats[(i + variant) % orbMats.length]);
      orb.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      group.add(orb);
    }

    group.scale.setScalar(scale);
    return group;
  };
}

/**
 * Generates a realistic sculpted powdery snowdrift terrain texture with subtle cool twilight shading.
 */
export function createSnowTerrainTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#edf3fb';
  ctx.fillRect(0, 0, 512, 512);

  // Soft snowdrift dunes & icy valley shading
  for (let i = 0; i < 48; i += 1) {
    const gx = ((i * 97) % 512);
    const gy = ((i * 151) % 512);
    const rad = 55 + (i % 5) * 28;
    const grad = ctx.createRadialGradient(gx, gy, 4, gx, gy, rad);
    grad.addColorStop(0, i % 2 === 0 ? 'rgba(255,255,255,0.65)' : 'rgba(186,208,236,0.34)');
    grad.addColorStop(1, 'rgba(237,243,251,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(gx, gy, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp sparkling snow crystals
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 320; i += 1) {
    ctx.fillRect((i * 73) % 512, (i * 139) % 512, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 12);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a realistic winter cobblestone street texture dusted with snow along the shoulders.
 */
export function createCobblestoneRoadTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#475569';
  ctx.fillRect(0, 0, 512, 512);

  // Staggered rounded flagstones / cobbles
  for (let row = 0; row < 16; row += 1) {
    const ry = row * 32;
    const offset = row % 2 === 0 ? 0 : 22;
    for (let col = -1; col < 12; col += 1) {
      const rx = col * 44 + offset;
      const shade = 115 + ((row * 19 + col * 31) % 38);
      ctx.fillStyle = `rgb(${shade}, ${shade + 8}, ${shade + 18})`;
      ctx.beginPath();
      ctx.roundRect(rx + 2, ry + 2, 39, 27, 8);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(rx + 6, ry + 5, 22, 3);
    }
  }

  // Frosted snow dusting along top & bottom edges of road
  const topSnow = ctx.createLinearGradient(0, 0, 0, 86);
  topSnow.addColorStop(0, 'rgba(238,244,251,0.92)');
  topSnow.addColorStop(1, 'rgba(238,244,251,0)');
  ctx.fillStyle = topSnow;
  ctx.fillRect(0, 0, 512, 86);

  const botSnow = ctx.createLinearGradient(0, 426, 0, 512);
  botSnow.addColorStop(0, 'rgba(238,244,251,0)');
  botSnow.addColorStop(1, 'rgba(238,244,251,0.92)');
  ctx.fillStyle = botSnow;
  ctx.fillRect(0, 426, 512, 86);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(22, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the 3D animated Santa Sleigh + 3 Reindeers flying across the twilight sky overhead.
 */
export function buildFlyingSantaSleigh(): THREE.Group {
  const sleighRoot = new THREE.Group();

  const redMat = new THREE.MeshStandardMaterial({ color: '#c81e1e', roughness: 0.4, metalness: 0.15 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', roughness: 0.35, metalness: 0.55 });
  const brownMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.8 });
  const antlerMat = new THREE.MeshStandardMaterial({ color: '#d6bfa3', roughness: 0.7 });

  // Glossy crimson sleigh cabin & curled golden runners
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.3, 2.0), redMat);
  cabin.position.y = 1.05;
  sleighRoot.add(cabin);

  const backRest = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.5, 2.0), redMat);
  backRest.position.set(-1.6, 1.65, 0);
  sleighRoot.add(backRest);

  for (const rz of [-0.9, 0.9]) {
    const runner = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 0.18), goldMat);
    runner.position.set(0.1, 0.25, rz);
    sleighRoot.add(runner);

    const curl = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.08, 6, 12, Math.PI), goldMat);
    curl.position.set(2.3, 0.65, rz);
    curl.rotation.z = -Math.PI * 0.4;
    sleighRoot.add(curl);
  }

  // Santa waving + overflowing colorful gift sack
  const santaTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.54, 1.05, 10), redMat);
  santaTorso.position.set(0.4, 1.95, 0);
  sleighRoot.add(santaTorso);

  const santaHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 10, 8),
    new THREE.MeshStandardMaterial({ color: '#fed7aa' })
  );
  santaHead.position.set(0.4, 2.68, 0);
  sleighRoot.add(santaHead);

  const santaHat = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.55, 10), redMat);
  santaHat.position.set(0.35, 3.05, 0);
  santaHat.rotation.z = 0.22;
  sleighRoot.add(santaHat);

  for (const [px, py, pz, pc] of [
    [-0.75, 1.85, -0.45, '#38bdf8'],
    [-0.85, 1.95, 0.42, '#fbbf24'],
    [-0.55, 2.15, 0.05, '#22c55e'],
  ] as const) {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.65, 0.75),
      new THREE.MeshStandardMaterial({ color: pc, roughness: 0.6 })
    );
    box.position.set(px, py, pz);
    sleighRoot.add(box);
  }

  // 3 Reindeers leading the sleigh with glowing Rudolph nose
  for (let i = 0; i < 3; i += 1) {
    const rx = 4.4 + i * 2.55;
    const deer = new THREE.Group();
    const dBody = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.72, 0.64), brownMat);
    dBody.position.y = 1.05;
    deer.add(dBody);

    const dHead = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.48, 0.44), brownMat);
    dHead.position.set(0.75, 1.55, 0);
    deer.add(dHead);

    for (const az of [-0.16, 0.16]) {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.55, 5), antlerMat);
      ant.position.set(0.68, 2.0, az);
      ant.rotation.z = -0.3;
      deer.add(ant);
    }

    if (i === 2) {
      const rudolphNose = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 8, 8),
        new THREE.MeshBasicMaterial({ color: '#ff2a2a' })
      );
      rudolphNose.position.set(1.08, 1.52, 0);
      deer.add(rudolphNose);
    }

    deer.position.set(rx, 0, (i % 2 === 0 ? 0.48 : -0.48));
    deer.name = `reindeer_${i}`;
    sleighRoot.add(deer);
  }

  // Golden rein lines connecting sleigh to lead reindeer
  const reinMat = new THREE.MeshBasicMaterial({ color: '#fde68a' });
  for (const rz of [-0.45, 0.45]) {
    const rein = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 9.2, 5), reinMat);
    rein.rotation.z = Math.PI / 2;
    rein.position.set(5.4, 1.4, rz);
    sleighRoot.add(rein);
  }

  return sleighRoot;
}
