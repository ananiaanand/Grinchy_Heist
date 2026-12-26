import { GuardKind, LootKind } from '../types/stealth';

/**
 * Draws the protagonist matching the user's green goblin reference:
 * - Big olive-green head with huge horizontal pointed ears, top & neck hair tufts,
 *   long pointed nose, yellow-sclera eyes with reddish-brown irises, and wide toothy grin
 * - Slim green body in a ragged brown vest (open over belly), tattered brown shorts,
 *   and grey-brown belt with a silver oval buckle
 * - Standing on 2 legs with bare green feet & prominent tan toenails, plus long fingered
 *   hands with tan fingernails (clasped mischievously when sneaking/idle)
 */
export type CreatureActionAnim =
  | 'idle'
  | 'sneak'
  | 'sprint'
  | 'interact'
  | 'potion'
  | 'beaten'
  | 'celebrate';

export function drawFurryGreenCreature(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facingRad: number,
  walkPhase: number,
  isMoving: boolean,
  isSprinting: boolean,
  equippedHat: boolean,
  equippedScarf: boolean,
  timeSec: number,
  isInvisible = false,
  actionAnim?: CreatureActionAnim,
  equippedVest = false,
  equippedBelt = false,
  equippedAntlers = false,
  equippedCloak = false
): void {
  const mode: CreatureActionAnim =
    actionAnim ?? (isSprinting ? 'sprint' : isMoving ? 'sneak' : 'idle');

  ctx.save();
  ctx.translate(x, y);

  if (isInvisible) {
    ctx.globalAlpha = 0.34;
  }

  const bob =
    mode === 'beaten'
      ? Math.abs(Math.sin(timeSec * 18)) * -4
      : mode === 'celebrate'
      ? -Math.abs(Math.sin(timeSec * 10)) * 10
      : isMoving
      ? Math.sin(walkPhase * 2) * (isSprinting ? 3.6 : 1.7)
      : Math.sin(timeSec * 3.2) * 1.1;
  const stride =
    mode === 'beaten'
      ? Math.sin(timeSec * 20) * 6.5
      : mode === 'celebrate'
      ? Math.sin(timeSec * 12) * 5
      : isMoving
      ? Math.sin(walkPhase) * (isSprinting ? 9.5 : 4.8)
      : 0;
  const dirX = Math.cos(facingRad);
  const dirY = Math.sin(facingRad);
  const flipX = dirX < -0.15 ? -1 : 1;

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 18, mode === 'beaten' ? 17 : isSprinting ? 16 : 14, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Trailing white speed streaks behind feet when sprinting
  if (mode === 'sprint') {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let s = 0; s < 3; s += 1) {
      const sy = -4 + s * 8;
      const sx = -flipX * (15 + ((timeSec * 45 + s * 7) % 10));
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - flipX * 11, sy);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(0, bob);
  ctx.scale(flipX, 1);

  if (mode === 'sprint') {
    ctx.rotate(0.2);
  } else if (mode === 'sneak') {
    ctx.scale(1.03, 0.94);
    ctx.rotate(0.08);
  } else if (mode === 'beaten') {
    ctx.rotate(Math.sin(timeSec * 24) * 0.25);
    ctx.scale(1.08, 0.86);
  }

  // ---- TWO BARE LEGS & BIG FEET WITH TAN TOENAILS ----
  const drawGoblinLeg = (hipX: number, stepOffset: number, backLeg: boolean) => {
    const footY = 14 + stepOffset * 0.4;
    const footX = hipX + stepOffset * 0.72;

    // Slim olive-green leg
    ctx.strokeStyle = backLeg ? '#436b28' : '#588a34';
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hipX, 4);
    ctx.lineTo(footX, footY);
    ctx.stroke();

    // Broad bare green goblin foot
    ctx.fillStyle = backLeg ? '#4b782c' : '#659b3c';
    ctx.beginPath();
    ctx.ellipse(footX + 3.5, footY + 1.2, 7, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Prominent tan/beige toenails along front toes
    ctx.fillStyle = '#d9b08c';
    ctx.strokeStyle = '#6f4e37';
    ctx.lineWidth = 0.7;
    for (let t = -1; t <= 1; t += 1) {
      ctx.beginPath();
      ctx.ellipse(footX + 9 + (t === 0 ? 1.2 : 0), footY + 1 + t * 2, 2.2, 1.35, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  };

  drawGoblinLeg(-4.2, -stride, true);
  drawGoblinLeg(4.2, stride, false);

  // ---- TATTERED BROWN SHORTS ----
  ctx.fillStyle = '#5a3b23';
  ctx.beginPath();
  ctx.moveTo(-8, 1);
  ctx.lineTo(8, 1);
  ctx.lineTo(9.5, 9);
  ctx.lineTo(6, 7);
  ctx.lineTo(3.5, 9.5);
  ctx.lineTo(0, 6.8);
  ctx.lineTo(-3.5, 9.5);
  ctx.lineTo(-6, 7);
  ctx.lineTo(-9.5, 9);
  ctx.closePath();
  ctx.fill();

  // ---- SLIM GREEN TORSO + RAGGED BROWN VEST ----
  ctx.fillStyle = '#5f9438';
  ctx.beginPath();
  ctx.ellipse(0.5, -3.5, 7.2, 8.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Belly highlight
  ctx.fillStyle = '#7bb24e';
  ctx.beginPath();
  ctx.ellipse(2.2, -2.5, 3.6, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Optional Flowing Crimson Winter Cloak behind torso
  if (equippedCloak) {
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.moveTo(-6, -10.5);
    ctx.quadraticCurveTo(-15, -2, -13, 9);
    ctx.lineTo(-4, 7.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-13.5, 7, 9, 2.2);
  }

  // Ragged brown (or Scarlet Coat Vest!) panels (open front)
  ctx.fillStyle = equippedVest ? '#b91c1c' : '#6b4423';
  ctx.beginPath();
  ctx.moveTo(-7.2, -10);
  ctx.lineTo(-2.4, -10);
  ctx.lineTo(-1.8, 2);
  ctx.lineTo(-8, 2);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(2.4, -10);
  ctx.lineTo(7.2, -10);
  ctx.lineTo(8, 2);
  ctx.lineTo(2.6, 2);
  ctx.closePath();
  ctx.fill();

  // Belt with silver (or Golden Sleigh-Bell!) oval buckle
  ctx.fillStyle = equippedBelt ? '#d97706' : '#6c6863';
  ctx.beginPath();
  ctx.roundRect(-8.8, -0.5, 17.6, 4.2, 2);
  ctx.fill();
  ctx.fillStyle = equippedBelt ? '#fef08a' : '#c0c5ce';
  ctx.strokeStyle = equippedBelt ? '#92400e' : '#4a4e54';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.ellipse(1.5, 1.6, 3.4, 2.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (equippedBelt) {
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(-5, 1.6, 1.3, 0, Math.PI * 2);
    ctx.arc(6.5, 1.6, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Optional Scarf cosmetic
  if (equippedScarf) {
    ctx.fillStyle = '#D62828';
    ctx.beginPath();
    ctx.roundRect(-8.5, -11.5, 17, 4.2, 2);
    ctx.fill();
    ctx.fillStyle = '#FFD166';
    ctx.fillRect(-5, -10.5, 3.5, 2.4);
    ctx.fillRect(2, -10.5, 3.5, 2.4);
  }

  // ---- SLIM GREEN ARMS & LONG FINGERS WITH TAN NAILS ----
  const armSway = isMoving ? Math.sin(walkPhase) * (mode === 'sprint' ? 7.5 : 2.8) : Math.sin(timeSec * 3) * 0.8;

  if (mode === 'sprint') {
    // Pumping sprint arms with outstretched claws!
    ctx.strokeStyle = '#4a772b';
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5, -8.5);
    ctx.lineTo(-10 - armSway * 0.7, -3);
    ctx.lineTo(-6 - armSway, 1);
    ctx.stroke();

    ctx.strokeStyle = '#669d3c';
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(5.5, -8.5);
    ctx.lineTo(12 + armSway * 0.65, -4);
    ctx.lineTo(15 + armSway * 0.85, -8.5);
    ctx.stroke();

    ctx.fillStyle = '#6da641';
    ctx.beginPath();
    ctx.ellipse(15 + armSway * 0.85, -8.5, 3.4, 2.8, -0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (mode === 'beaten' || mode === 'celebrate') {
    // Flailing or raised joyful arms!
    const flail = Math.sin(timeSec * (mode === 'beaten' ? 22 : 12)) * 5;
    ctx.strokeStyle = '#4a772b';
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5.5, -8.5);
    ctx.lineTo(-14, -15 + flail);
    ctx.stroke();

    ctx.strokeStyle = '#669d3c';
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(5.5, -8.5);
    ctx.lineTo(14, -16 - flail);
    ctx.stroke();
  } else if (mode === 'interact') {
    // Reaching out to open door / flip switch / slip inside
    ctx.strokeStyle = '#4a772b';
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5.5, -8.5);
    ctx.lineTo(-8, -2);
    ctx.stroke();

    ctx.strokeStyle = '#669d3c';
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(5.5, -8.5);
    ctx.lineTo(17, -9);
    ctx.stroke();
    ctx.fillStyle = '#FFD166';
    ctx.beginPath();
    ctx.arc(19, -9.5, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Sneaking / Idle clasped mischievous goblin hands
    ctx.strokeStyle = '#4a772b';
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5.5, -8.5);
    ctx.lineTo(-9.5, -2.5);
    ctx.lineTo(-2 - armSway * 0.3, -4.5);
    ctx.stroke();

    ctx.strokeStyle = '#669d3c';
    ctx.lineWidth = 4.0;
    ctx.beginPath();
    ctx.moveTo(5.5, -8.5);
    ctx.lineTo(10.5, -2);
    ctx.lineTo(4.5 + armSway * 0.35, -5.5);
    ctx.stroke();

    const handX = 3.5 + armSway * 0.25;
    const handY = -5.5;
    ctx.fillStyle = '#6da641';
    ctx.beginPath();
    ctx.ellipse(handX, handY, 3.6, 3.0, -0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d9b08c';
    for (let f = -1; f <= 1; f += 1) {
      ctx.beginPath();
      ctx.ellipse(handX + 2.8, handY - 1.5 + f * 1.7, 1.5, 0.9, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ---- BIG ICONIC GOBLIN HEAD, POINTED EARS, LONG NOSE & GRIN ----
  const headX = 1;
  const headY = -17.5;

  // Back hair tuft on neck
  ctx.fillStyle = '#4e7c2d';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(headX - 8, headY + 2 + i * 2);
    ctx.lineTo(headX - 13.5, headY + 4 + i * 2);
    ctx.lineTo(headX - 7, headY + 5 + i * 2);
    ctx.closePath();
    ctx.fill();
  }

  // Back (right-side) long pointed ear
  ctx.fillStyle = '#4d7a2b';
  ctx.beginPath();
  ctx.moveTo(headX + 6, headY - 3);
  ctx.quadraticCurveTo(headX + 16, headY - 8, headX + 23, headY - 6);
  ctx.quadraticCurveTo(headX + 15, headY + 2, headX + 7, headY + 2);
  ctx.closePath();
  ctx.fill();

  // Main big round goblin head
  const headGrad = ctx.createRadialGradient(headX + 2, headY - 4, 2, headX, headY, 13);
  headGrad.addColorStop(0, '#80b852');
  headGrad.addColorStop(0.7, '#5c9035');
  headGrad.addColorStop(1, '#3f6822');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(headX, headY, 11.8, 10.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Top spiky hair tuft
  ctx.fillStyle = '#6da641';
  ctx.beginPath();
  ctx.moveTo(headX - 2.5, headY - 10);
  ctx.lineTo(headX - 0.5, headY - 16);
  ctx.lineTo(headX + 1.5, headY - 10.5);
  ctx.lineTo(headX + 3.8, headY - 14.5);
  ctx.lineTo(headX + 4.5, headY - 9.5);
  ctx.closePath();
  ctx.fill();

  // Optional Reindeer Antler Headband
  if (equippedAntlers) {
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(headX - 5, headY - 9);
    ctx.lineTo(headX - 9, headY - 19);
    ctx.moveTo(headX - 7, headY - 14);
    ctx.lineTo(headX - 12, headY - 16);
    ctx.moveTo(headX + 5, headY - 9);
    ctx.lineTo(headX + 9, headY - 19);
    ctx.moveTo(headX + 7, headY - 14);
    ctx.lineTo(headX + 12, headY - 16);
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(headX, headY - 10, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Optional Santa Thief Cap
  if (equippedHat) {
    ctx.fillStyle = '#D62828';
    ctx.beginPath();
    ctx.moveTo(headX - 10, headY - 6);
    ctx.lineTo(headX - 2, headY - 21);
    ctx.lineTo(headX + 10, headY - 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(headX - 11, headY - 8, 22, 4);
    ctx.beginPath();
    ctx.arc(headX - 2, headY - 21, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Huge front (left-side) pointed goblin ear with warm inner shading
  ctx.fillStyle = '#609638';
  ctx.beginPath();
  ctx.moveTo(headX - 8, headY - 3);
  ctx.quadraticCurveTo(headX - 19, headY - 10, headX - 27, headY - 7.5);
  ctx.quadraticCurveTo(headX - 18, headY + 4, headX - 7.5, headY + 3.5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#b4c96b';
  ctx.beginPath();
  ctx.moveTo(headX - 9.5, headY - 1.5);
  ctx.quadraticCurveTo(headX - 17.5, headY - 6.5, headX - 22.5, headY - 5.5);
  ctx.quadraticCurveTo(headX - 16, headY + 2, headX - 9, headY + 1.5);
  ctx.closePath();
  ctx.fill();

  // Expressive Eyes: blink occasionally, dizzy X eyes when beaten, intense focus when sprinting
  const eyeShiftX = Math.max(-1.4, Math.min(1.4, dirX * flipX * 1.2));
  const eyeShiftY = Math.max(-1.2, Math.min(1.2, dirY * 1.1));
  const isBlinking = mode === 'idle' && Math.sin(timeSec * 1.6) > 0.96;

  const drawGoblinEye = (ex: number, ey: number, rx: number, ry: number) => {
    if (isBlinking) {
      ctx.strokeStyle = '#243d12';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(ex - rx, ey);
      ctx.lineTo(ex + rx, ey);
      ctx.stroke();
      return;
    }

    // Yellow-cream sclera
    ctx.fillStyle = '#fff0a6';
    ctx.strokeStyle = '#33531b';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.ellipse(ex, ey, rx, ry, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (mode === 'beaten') {
      ctx.strokeStyle = '#8f1d24';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(ex - 2, ey - 1.8);
      ctx.lineTo(ex + 2, ey + 1.8);
      ctx.moveTo(ex + 2, ey - 1.8);
      ctx.lineTo(ex - 2, ey + 1.8);
      ctx.stroke();
      return;
    }

    // Reddish-brown iris
    ctx.fillStyle = '#8f1d24';
    ctx.beginPath();
    ctx.arc(ex + 0.5 + eyeShiftX * 0.6, ey + eyeShiftY * 0.6, rx * 0.56, 0, Math.PI * 2);
    ctx.fill();

    // Dark pupil
    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.arc(ex + 0.7 + eyeShiftX * 0.7, ey + eyeShiftY * 0.7, rx * 0.28, 0, Math.PI * 2);
    ctx.fill();

    // Catchlight glint
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + 0.1 + eyeShiftX * 0.4, ey - 0.7 + eyeShiftY * 0.4, 0.85, 0, Math.PI * 2);
    ctx.fill();
  };

  drawGoblinEye(headX + 1.6, headY - 2.6, 3.6, 2.8);
  drawGoblinEye(headX + 8.0, headY - 2.8, 3.1, 2.5);

  // Flying sweat drops when sprinting
  if (mode === 'sprint') {
    const dropOff = (timeSec * 22) % 8;
    ctx.fillStyle = '#bde0fe';
    ctx.beginPath();
    ctx.arc(headX - 8 - dropOff, headY - 8 - dropOff * 0.4, 2.0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle brow crease
  ctx.strokeStyle = '#35571c';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(headX - 1.5, headY - 5.8);
  ctx.quadraticCurveTo(headX + 2, headY - 6.8, headX + 4.8, headY - 5.4);
  ctx.stroke();

  // Long pointed goblin nose jutting forward!
  ctx.fillStyle = '#6da641';
  ctx.strokeStyle = '#3f6822';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(headX + 5.2, headY - 1.2);
  ctx.quadraticCurveTo(headX + 13.5, headY - 0.5, headX + 14.8, headY + 1.8);
  ctx.quadraticCurveTo(headX + 10.2, headY + 3.0, headX + 4.8, headY + 2.0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Wide cheeky toothy grin
  ctx.strokeStyle = '#243d12';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(headX - 2.5, headY + 3.5);
  ctx.quadraticCurveTo(headX + 4.5, headY + 7.2, headX + 10.5, headY + 4.0);
  ctx.stroke();

  // Tiny teeth glints
  ctx.fillStyle = '#f8f5dc';
  for (let t = 0; t < 4; t += 1) {
    ctx.fillRect(headX + 0.5 + t * 2.2, headY + 4.5, 1.3, 1.1);
  }

  ctx.restore();

  // Dizzy orbiting stars over goblin head when Santa is beating him
  if (mode === 'beaten') {
    for (let i = 0; i < 3; i += 1) {
      const ang = timeSec * 7 + (i * Math.PI * 2) / 3;
      const sx = Math.cos(ang) * 15;
      const sy = -34 + Math.sin(ang) * 5;
      ctx.fillStyle = '#FFD166';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let p = 0; p < 10; p += 1) {
        const r = p % 2 === 0 ? 4.8 : 2.1;
        const a = (p * Math.PI) / 5 - Math.PI / 2;
        const px = sx + Math.cos(a) * r;
        const py = sy + Math.sin(a) * r;
        if (p === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  if (isInvisible) {
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = '#72efdd';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(0, -6, 24 + Math.sin(timeSec * 8) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 4; i += 1) {
      const ang = timeSec * 4 + (i * Math.PI) / 2;
      const sx = Math.cos(ang) * 22;
      const sy = -6 + Math.sin(ang) * 19;
      ctx.fillStyle = i % 2 === 0 ? '#72efdd' : '#FFD166';
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

export function drawSantaBeatingGoblin(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  beatTime: number
): void {
  const swingCycle = beatTime * 11;
  const whackPeak = Math.sin(swingCycle);
  const santaHop = Math.abs(Math.cos(swingCycle * 0.5)) * -6;

  // First draw the dazed, beaten goblin getting bonked
  drawFurryGreenCreature(ctx, x - 6, y + 4, 0, beatTime * 14, false, false, false, false, beatTime, false, 'beaten');

  // Cartoon fight-dust clouds around them
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 5; i += 1) {
    const ang = beatTime * 5 + (i * Math.PI * 2) / 5;
    const dist = 16 + Math.sin(beatTime * 10 + i) * 5;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.72)' : 'rgba(254, 240, 138, 0.65)';
    ctx.beginPath();
    ctx.arc(Math.cos(ang) * dist, 4 + Math.sin(ang) * 9, 8 + Math.sin(beatTime * 14 + i) * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Angry Santa Claus jumping beside goblin & swinging giant red toy sack / candy-cane!
  ctx.save();
  ctx.translate(22, santaHop);

  // Santa shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 18 - santaHop, 16, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boots
  ctx.fillStyle = '#111827';
  ctx.fillRect(-10, 11, 7, 7);
  ctx.fillRect(3, 11, 7, 7);

  // Big round red Santa coat + belt
  ctx.fillStyle = '#D62828';
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-14, -7, 28, 21, 9);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1f2937';
  ctx.fillRect(-14, 3, 28, 4.5);
  ctx.fillStyle = '#FFD166';
  ctx.fillRect(-4, 2.5, 8, 5.5);

  // White fluffy beard & angry Santa face
  ctx.fillStyle = '#ffd8be';
  ctx.beginPath();
  ctx.arc(0, -14, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, -8, 10, 0, Math.PI);
  ctx.fill();

  // Angry brows
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-6, -18);
  ctx.lineTo(-1, -15);
  ctx.moveTo(6, -18);
  ctx.lineTo(1, -15);
  ctx.stroke();

  // Santa Hat
  ctx.fillStyle = '#D62828';
  ctx.beginPath();
  ctx.moveTo(-10, -19);
  ctx.lineTo(2, -33);
  ctx.lineTo(11, -19);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-11, -21, 22, 4);
  ctx.beginPath();
  ctx.arc(2, -33, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Swinging Giant Red Sack / Candy Cane whacking down toward goblin!
  ctx.save();
  ctx.translate(-9, -4);
  ctx.rotate(-0.8 + whackPeak * 1.15);
  // Candy cane handle + big stuffed gift sack
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-18, -10);
  ctx.stroke();
  ctx.fillStyle = '#b91c1c';
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(-22, -13, 12, 9, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFD166';
  ctx.fillRect(-15, -16, 4, 8);
  ctx.restore();

  ctx.restore();

  // Impact comic starburst + BONK / WHACK text on down-swing!
  if (whackPeak > 0.25) {
    ctx.fillStyle = '#FFD166';
    ctx.strokeStyle = '#D62828';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let p = 0; p < 12; p += 1) {
      const r = p % 2 === 0 ? 17 : 8;
      const a = (p * Math.PI) / 6 + beatTime * 4;
      const sx = -4 + Math.cos(a) * r;
      const sy = -10 + Math.sin(a) * r;
      if (p === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const words = ['BONK!', 'WHACK!', 'POW!', 'HO-HO-NO!'];
    const word = words[Math.floor(beatTime * 3.5) % words.length];
    ctx.font = 'bold 14px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 3.5;
    ctx.strokeText(word, 2, -38 - whackPeak * 6);
    ctx.fillStyle = '#FFD166';
    ctx.fillText(word, 2, -38 - whackPeak * 6);
  }

  ctx.restore();
}

export function drawChristmasGuard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  kind: GuardKind,
  facingRad: number,
  state: 'patrol' | 'suspicious' | 'chase' | 'returning',
  walkPhase: number
): void {
  ctx.save();
  ctx.translate(x, y);

  const dirX = Math.cos(facingRad);
  const dirY = Math.sin(facingRad);
  const bob = Math.sin(walkPhase * 2) * (state === 'chase' ? 2.4 : 1.4);
  const footSwing = Math.sin(walkPhase) * (state === 'chase' ? 5.5 : 3.8);
  const lean = state === 'chase' ? dirX * 0.14 : 0;

  // Shadow centered directly over the dot path!
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 13.5, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Animated walking boots aligned to facing direction & right over the path dots!
  ctx.fillStyle = '#111827';
  if (Math.abs(dirX) >= Math.abs(dirY)) {
    // Horizontal stride (left / right)
    ctx.beginPath();
    ctx.ellipse(-3 + footSwing * 0.8, 5, 4.4, 2.7, 0, 0, Math.PI * 2);
    ctx.ellipse(3 - footSwing * 0.8, 5, 4.4, 2.7, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Vertical stride (up / down)
    ctx.beginPath();
    ctx.ellipse(-4.5, 4 + footSwing * 0.7, 3.6, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(4.5, 4 - footSwing * 0.7, 3.6, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.translate(0, bob - 8);
  ctx.rotate(lean);

  // Extended arm & directional 3D Christmas Torch pointing strictly along facingRad!
  ctx.save();
  ctx.translate(0, 2);
  ctx.rotate(facingRad);
  // Arm sleeve
  ctx.fillStyle =
    kind === 'grandma'
      ? '#6b21a8'
      : kind === 'elf'
      ? '#146B45'
      : kind === 'nutcracker'
      ? '#b91c1c'
      : '#7f4f24';
  ctx.beginPath();
  ctx.roundRect(4, -2.5, 11, 5, 2.5);
  ctx.fill();
  // Torch / Flashlight handle & flared lens tip
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(12, -2.6, 7.5, 5.2, 1.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.roundRect(18, -3.5, 3.2, 7, 1);
  ctx.fill();
  // Bright glowing torch emitter beam root
  ctx.fillStyle = 'rgba(255, 232, 128, 0.52)';
  ctx.beginPath();
  ctx.arc(22.5, 0, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(21.5, 0, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (kind === 'elf') {
    // Elf Security Guard
    ctx.fillStyle = '#146B45';
    ctx.beginPath();
    ctx.roundRect(-10, -4, 20, 17, 6);
    ctx.fill();
    ctx.fillStyle = '#D62828';
    ctx.fillRect(-10, 4, 20, 3.8);
    ctx.fillStyle = '#ffd8be';
    ctx.beginPath();
    ctx.arc(0, -11, 9, 0, Math.PI * 2);
    ctx.fill();
    // Eyes looking in facing direction (hidden when facing straight up)
    if (dirY > -0.45) {
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(dirX * 3.5 - 2.5, -11 + dirY * 1.6, 1.3, 0, Math.PI * 2);
      ctx.arc(dirX * 3.5 + 2.5, -11 + dirY * 1.6, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#D62828';
    ctx.beginPath();
    ctx.moveTo(-10, -15);
    ctx.lineTo(dirX * -3, -29);
    ctx.lineTo(10, -15);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFD166';
    ctx.beginPath();
    ctx.arc(dirX * -3, -29, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'nutcracker') {
    // Nutcracker Sentry
    ctx.fillStyle = '#D62828';
    ctx.beginPath();
    ctx.roundRect(-11, -5, 22, 18, 4);
    ctx.fill();
    ctx.fillStyle = '#FFD166';
    ctx.fillRect(-13, -5, 26, 4);
    ctx.fillRect(-3, -2, 6, 14);
    ctx.fillStyle = '#ffe5d9';
    ctx.beginPath();
    ctx.arc(0, -12, 8.5, 0, Math.PI * 2);
    ctx.fill();
    if (dirY > -0.45) {
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(dirX * 3 - 2.3, -12 + dirY * 1.4, 1.2, 0, Math.PI * 2);
      ctx.arc(dirX * 3 + 2.3, -12 + dirY * 1.4, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#14213D';
    ctx.fillRect(-8, -32, 16, 16);
    ctx.fillStyle = '#FFD166';
    ctx.fillRect(-9, -18, 18, 3);
  } else if (kind === 'grandma') {
    // Festive Christmas Grandma — full 4-way orientation proportional to her torch direction!
    const facingUp = dirY < -0.45;
    const facingSide = !facingUp && Math.abs(dirX) >= 0.38;
    const sideSign = dirX >= 0 ? 1 : -1;

    // Quilted purple cardigan & crimson apron trim
    ctx.fillStyle = '#7e22ce';
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-10.5, -5, 21, 17, 8);
    ctx.fill();
    ctx.stroke();

    // Cream shawl (back/collar) + apron facing forward/side
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.roundRect(-8.5, -6, 17, facingUp ? 7 : 8.5, 4);
    ctx.fill();
    if (!facingUp) {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(facingSide ? sideSign * -2 : -7, 5.5, facingSide ? 9 : 14, 3.8);
    }

    // Head base
    ctx.fillStyle = facingUp ? '#e2e8f0' : '#fde2d2';
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0, -13, 9.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Silver-white Grandma hair & directional hair bun!
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.2;
    if (facingUp) {
      // Back of head: full silver hair + low centered bun + red holly bow
      ctx.beginPath();
      ctx.arc(0, -13, 9.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -21.5, 5.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#D62828';
      ctx.beginPath();
      ctx.moveTo(0, -20.5);
      ctx.lineTo(-5.5, -23.5);
      ctx.lineTo(-5.5, -17.5);
      ctx.closePath();
      ctx.moveTo(0, -20.5);
      ctx.lineTo(5.5, -23.5);
      ctx.lineTo(5.5, -17.5);
      ctx.closePath();
      ctx.fill();
    } else if (facingSide) {
      // Left/Right side profile: hair sweeps to back side, bun sits at back, glasses & nose point toward sideSign!
      ctx.beginPath();
      ctx.arc(-sideSign * 1.5, -14.5, 8.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Exposed face side facing direction of torch
      ctx.fillStyle = '#fde2d2';
      ctx.beginPath();
      ctx.arc(sideSign * 2.8, -12.2, 6.2, 0, Math.PI * 2);
      ctx.fill();
      // Hair bun behind head opposite facing direction
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(-sideSign * 8.5, -17.5, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Red holly bow on bun
      ctx.fillStyle = '#D62828';
      ctx.beginPath();
      ctx.arc(-sideSign * 6.5, -21.5, 2.4, 0, Math.PI * 2);
      ctx.fill();
      // Profile spectacles + pupil + rosy cheek facing torch direction
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(sideSign * 5.2, -12.5, 2.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#1f2937';
      ctx.beginPath();
      ctx.arc(sideSign * 6.0, -12.5, 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(sideSign * 4.2, -9.2, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Facing down: top curly hair arch + top bun + both glasses
      ctx.beginPath();
      ctx.arc(0, -15, 9.0, Math.PI * 0.85, Math.PI * 2.15);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -23.2, 5.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#D62828';
      ctx.beginPath();
      ctx.moveTo(0, -21.8);
      ctx.lineTo(-5.2, -24.5);
      ctx.lineTo(-5.2, -19.0);
      ctx.closePath();
      ctx.moveTo(0, -21.8);
      ctx.lineTo(5.2, -24.5);
      ctx.lineTo(5.2, -19.0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.arc(0, -21.8, 1.7, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(-3.5, -11.5, 2.4, 0, Math.PI * 2);
      ctx.arc(3.5, -11.5, 2.4, 0, Math.PI * 2);
      ctx.moveTo(-1.1, -11.5);
      ctx.lineTo(1.1, -11.5);
      ctx.stroke();
      ctx.fillStyle = '#1f2937';
      ctx.beginPath();
      ctx.arc(-3.3, -11.2, 0.9, 0, Math.PI * 2);
      ctx.arc(3.7, -11.2, 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(-5.4, -8.4, 1.5, 0, Math.PI * 2);
      ctx.arc(5.4, -8.4, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Reindeer Enforcer
    ctx.fillStyle = '#7f4f24';
    ctx.beginPath();
    ctx.roundRect(-11, -4, 22, 17, 7);
    ctx.fill();
    ctx.fillStyle = '#D62828';
    ctx.fillRect(-8, -3, 16, 11);
    ctx.fillStyle = '#9c6644';
    ctx.beginPath();
    ctx.arc(0, -12, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d4a373';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-5, -20);
    ctx.lineTo(-11, -30);
    ctx.moveTo(5, -20);
    ctx.lineTo(11, -30);
    ctx.stroke();
    ctx.fillStyle = '#ff2a2a';
    ctx.beginPath();
    ctx.arc(dirX * 6, -11 + dirY * 3, 3.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // State Indicator (! or ?)
  if (state === 'chase') {
    ctx.fillStyle = '#ff1e2d';
    ctx.font = 'bold 20px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, -37);
  } else if (state === 'suspicious') {
    ctx.fillStyle = '#FFD166';
    ctx.font = 'bold 19px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', 0, -37);
  }

  ctx.restore();
}

export function drawLootIcon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  kind: LootKind,
  timeSec: number
): void {
  const floatY = y + Math.sin(timeSec * 3.8 + x * 0.1) * 2.5;
  ctx.save();
  ctx.translate(x, floatY);

  // Subtle Robbery Bob golden glow halo
  ctx.fillStyle = 'rgba(255, 224, 102, 0.28)';
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fill();

  switch (kind) {
    case 'cookies': {
      // Plate + 2 chocolate-chip Christmas cookies
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 1, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c68b59';
      ctx.beginPath();
      ctx.arc(-3, -1, 5.5, 0, Math.PI * 2);
      ctx.arc(4, 3, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4a2c18';
      ctx.fillRect(-5, -3, 2, 2);
      ctx.fillRect(-2, 0, 2, 2);
      ctx.fillRect(3, 2, 2, 2);
      ctx.fillRect(5, 4, 2, 2);
      break;
    }

    case 'gingerbread': {
      // Gingerbread man with white icing & red buttons
      ctx.fillStyle = '#b5651d';
      ctx.strokeStyle = '#6f3708';
      ctx.lineWidth = 1;
      // Head
      ctx.beginPath();
      ctx.arc(0, -6, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Arms & body
      ctx.beginPath();
      ctx.roundRect(-8, -2, 16, 4.5, 2);
      ctx.roundRect(-4.2, -2, 8.4, 10, 3);
      ctx.fill();
      // Legs
      ctx.beginPath();
      ctx.roundRect(-5, 6, 4, 6, 2);
      ctx.roundRect(1, 6, 4, 6, 2);
      ctx.fill();
      // Icing & buttons
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-2, -7.5, 1.5, 1.5);
      ctx.fillRect(0.8, -7.5, 1.5, 1.5);
      ctx.fillStyle = '#D62828';
      ctx.beginPath();
      ctx.arc(0, 1.5, 1.3, 0, Math.PI * 2);
      ctx.arc(0, 4.8, 1.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'lollipop': {
      // Swirl peppermint Christmas lollipop
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(0, 12);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#D62828';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -3, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, -3, 5, 0, Math.PI * 1.4);
      ctx.stroke();
      ctx.fillStyle = '#146B45';
      ctx.beginPath();
      ctx.arc(0, -3, 2.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'candy_cane': {
      // Santa's hooked peppermint stick (candy cane)
      ctx.save();
      ctx.rotate(-0.25);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(2, 10);
      ctx.lineTo(2, -4);
      ctx.arc(-3, -4, 5, 0, Math.PI, true);
      ctx.stroke();

      ctx.strokeStyle = '#D62828';
      ctx.lineWidth = 5.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(2, 10);
      ctx.lineTo(2, -4);
      ctx.arc(-3, -4, 5, 0, Math.PI, true);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      break;
    }

    case 'santa_hat': {
      // Fluffy red Santa Hat with white trim & pom-pom
      ctx.fillStyle = '#D62828';
      ctx.beginPath();
      ctx.moveTo(-10, 5);
      ctx.quadraticCurveTo(-2, -12, 9, -8);
      ctx.lineTo(8, 5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(-11, 3, 21, 5.5, 3);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(10, -7, 3.6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'stocking': {
      // Christmas Stocking / Sock
      ctx.fillStyle = '#D62828';
      ctx.beginPath();
      ctx.roundRect(-5, -8, 10, 14, 3);
      ctx.roundRect(-5, 1, 14, 8, 4);
      ctx.fill();
      ctx.fillStyle = '#146B45';
      ctx.fillRect(3, 2, 5, 6);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(-6.5, -10, 13, 4.5, 2);
      ctx.fill();
      break;
    }

    case 'present': {
      // Wrapped Christmas Gift Box
      ctx.fillStyle = '#D62828';
      ctx.beginPath();
      ctx.roundRect(-10, -9, 20, 19, 3);
      ctx.fill();
      ctx.fillStyle = '#FFD166';
      ctx.fillRect(-2.5, -9, 5, 19);
      ctx.fillRect(-10, -2, 20, 4.5);
      ctx.beginPath();
      ctx.arc(-3, -10.5, 3, 0, Math.PI * 2);
      ctx.arc(3, -10.5, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'gold_star': {
      ctx.fillStyle = '#FFD166';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const r = i % 2 === 0 ? 11.5 : 5;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'diamond_flake': {
      ctx.fillStyle = '#72efdd';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(9, 0);
      ctx.lineTo(0, 11);
      ctx.lineTo(-9, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'crown':
    default: {
      ctx.fillStyle = '#FFD166';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-10, 6);
      ctx.lineTo(-10, -6);
      ctx.lineTo(-4, 0);
      ctx.lineTo(0, -9);
      ctx.lineTo(4, 0);
      ctx.lineTo(10, -6);
      ctx.lineTo(10, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#D62828';
      ctx.beginPath();
      ctx.arc(0, 2, 2.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  // Twinkling white treasure glint (like Image 1 & 4)
  if (Math.sin(timeSec * 6 + x) > 0.3) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(8, -8, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
