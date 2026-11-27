// Gobble Dash — the turkey. Physics (run, jump, crouch, hide) and
// the turkey's own drawn art: fanned tail, wattle, beak, flapping
// wings, and a scared face when the farmer closes in.
import { GROUND_Y, TUNING } from './config.js';

export function makeTurkey() {
  return {
    x: 300,
    y: GROUND_Y,
    vy: 0,
    onGround: true,
    crouching: false,
    hidden: false,
    hideTimer: 0,
    runPhase: 0,
    flap: 0,
    scared: 0,
    invulnerable: 0,
    stumble: 0,
  };
}

export function updateTurkey(turkey, input, dt, speed) {
  const jumpKeys = ['ArrowUp', 'KeyW', 'Space'];
  const downKeys = ['ArrowDown', 'KeyS'];
  turkey.scared = Math.max(0, turkey.scared - dt);
  turkey.invulnerable = Math.max(0, turkey.invulnerable - dt);
  turkey.stumble = Math.max(0, turkey.stumble - dt);
  turkey.runPhase += dt * (6 + speed / 60);
  turkey.flap += dt * 9;

  // Left / right nudge inside the running lane.
  if (input.isDown('ArrowLeft', 'KeyA')) turkey.x -= 260 * dt;
  if (input.isDown('ArrowRight', 'KeyD')) turkey.x += 260 * dt;
  turkey.x = Math.max(150, Math.min(460, turkey.x));

  // Jump, only from the ground.
  if (input.wasPressed(...jumpKeys) && turkey.onGround) {
    turkey.vy = TUNING.jumpVelocity;
    turkey.onGround = false;
    turkey.crouching = false;
    turkey.hidden = false;
    return 'jump';
  }

  // Crouch / hide: only works while standing in a haystack, which the
  // world reports through turkey.nearHay. Holding down elsewhere just
  // ducks low (still hittable).
  turkey.crouching = input.isDown(...downKeys) && turkey.onGround;
  if (turkey.crouching && turkey.nearHay) {
    turkey.hideTimer += dt;
    if (turkey.hideTimer > 0.35) turkey.hidden = true;
  } else {
    turkey.hideTimer = 0;
    turkey.hidden = false;
  }

  // Gravity.
  turkey.vy += TUNING.gravity * dt;
  turkey.y += turkey.vy * dt;
  if (turkey.y >= GROUND_Y) {
    turkey.y = GROUND_Y;
    turkey.vy = 0;
    turkey.onGround = true;
  }
  return null;
}

export function turkeyBounds(turkey) {
  const h = turkey.crouching ? 52 : 84;
  const w = turkey.hidden ? 30 : 62;
  return { x: turkey.x - w / 2, y: turkey.y - h, w, h };
}

export function drawTurkey(ctx, turkey, time) {
  const x = turkey.x;
  const y = turkey.y;
  const bob = turkey.onGround ? Math.sin(turkey.runPhase) * 3 : 0;
  const blink = turkey.invulnerable > 0 && Math.floor(time * 12) % 2 === 0;
  ctx.save();
  ctx.translate(x, y + bob);
  if (blink) ctx.globalAlpha = 0.35;
  if (turkey.hidden) ctx.globalAlpha = 0.25;

  // Fanned tail: five feathers behind the body.
  const featherColors = ['#c0392b', '#e07820', '#d4a017', '#a63a2e', '#7a4a21'];
  for (let i = 0; i < 5; i++) {
    const angle = -Math.PI / 2 + (i - 2) * 0.38;
    const len = 52 + (i === 2 ? 8 : 0);
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = featherColors[i];
    ctx.beginPath();
    ctx.ellipse(0, -len / 2 - 18, 13, len / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.ellipse(0, -len - 8, 5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body: plump brown oval.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(0, -38, 34, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a9713d';
  ctx.beginPath();
  ctx.ellipse(0, -30, 26, 28, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing, flapping as it runs.
  const wingSwing = Math.sin(turkey.flap) * 10;
  ctx.fillStyle = '#6e4520';
  ctx.beginPath();
  ctx.ellipse(-8, -38 + wingSwing * 0.4, 20, 12, -0.5 + wingSwing * 0.02, 0, Math.PI * 2);
  ctx.fill();

  // Head and neck.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(16, -72, 10, 20, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b5763a';
  ctx.beginPath();
  ctx.arc(24, -92, 15, 0, Math.PI * 2);
  ctx.fill();

  // Beak.
  ctx.fillStyle = '#e8a020';
  ctx.beginPath();
  ctx.moveTo(36, -94);
  ctx.lineTo(52, -89);
  ctx.lineTo(36, -84);
  ctx.closePath();
  ctx.fill();

  // Wattle: the red dangly bit.
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(34, -80, 5, 9, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Eye: wide and scared when the farmer is near, calm otherwise.
  const eyeR = turkey.scared > 0 ? 5.5 : 4;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(28, -96, eyeR + 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(30, -96, eyeR * 0.6, 0, Math.PI * 2);
  ctx.fill();

  // Legs, running.
  const legSwing = Math.sin(turkey.runPhase) * 12;
  ctx.strokeStyle = '#e8a020';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -6);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -6);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();

  ctx.restore();
}
