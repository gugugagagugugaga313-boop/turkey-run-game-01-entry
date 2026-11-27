// Gobble Dash — the farmer. A three-mood chaser: CHASE when he can
// see the turkey, SEARCH when it hides in the hay (he slows, looks
// around, suspicion drains), CORNER when he gets close (a burst of
// speed and a shout). He never teleports: his speed is honest, so a
// narrow escape is always fair.
import { GROUND_Y, TUNING } from './config.js';

export function makeFarmer() {
  return {
    x: 40,
    y: GROUND_Y,
    state: 'chase', // chase | search | corner
    searchTimer: 0,
    suspicion: 0.4, // 0..1 — how sure he is where the turkey is
    runPhase: 0,
    shout: '',
    shoutTimer: 0,
  };
}

export function updateFarmer(farmer, turkey, dt, distance) {
  farmer.runPhase += dt * 10;
  farmer.shoutTimer = Math.max(0, farmer.shoutTimer - dt);
  const gap = turkey.x - farmer.x;
  const canSee = !turkey.hidden && turkey.y > GROUND_Y - 120;

  if (turkey.hidden) {
    // Lost the bird: search where he last saw it.
    if (farmer.state !== 'search') {
      farmer.state = 'search';
      farmer.searchTimer = TUNING.farmerSearchSeconds;
      farmer.shout = 'WHERE DID IT GO?!';
      farmer.shoutTimer = 1.6;
    }
    farmer.searchTimer -= dt;
    farmer.suspicion = Math.max(0, farmer.suspicion - dt * 0.35);
    farmer.x += 60 * dt; // shuffles forward, peering into haystacks
    if (farmer.searchTimer <= 0) {
      farmer.state = 'chase';
      farmer.suspicion = 0.5;
    }
    return;
  }

  if (canSee) farmer.suspicion = Math.min(1, farmer.suspicion + dt * 0.5);
  else farmer.suspicion = Math.max(0.2, farmer.suspicion - dt * 0.2);

  // Cornering burst: close in and he lunges.
  if (gap < 130 && farmer.suspicion > 0.6) {
    if (farmer.state !== 'corner') {
      farmer.state = 'corner';
      farmer.shout = 'GOTCHA, DINNER!';
      farmer.shoutTimer = 1.2;
    }
  } else if (farmer.state === 'corner' && gap > 220) {
    farmer.state = 'chase';
  }

  let speed = TUNING.farmerBaseSpeed + distance * 0.06;
  if (farmer.state === 'corner') speed *= 1.55;
  speed += Math.max(0, gap - 200) * TUNING.farmerCatchUp * 0.12;
  // He caps out just below the turkey's top speed, so skill wins.
  speed = Math.min(speed, 500);
  farmer.x += speed * dt;
  if (farmer.x > turkey.x + 40) farmer.x = turkey.x + 40;
}

export function farmerBounds(farmer) {
  return { x: farmer.x - 30, y: farmer.y - 118, w: 60, h: 118 };
}

export function drawFarmer(ctx, farmer, time) {
  const x = farmer.x;
  const y = farmer.y;
  const bob = Math.sin(farmer.runPhase) * 3;
  ctx.save();
  ctx.translate(x, y + bob);

  // Legs in overalls, pumping.
  const swing = Math.sin(farmer.runPhase) * 14;
  ctx.strokeStyle = '#2e4a7a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -52);
  ctx.lineTo(-8 + swing, 0);
  ctx.moveTo(8, -52);
  ctx.lineTo(8 - swing, 0);
  ctx.stroke();

  // Overalls body.
  ctx.fillStyle = '#2e4a7a';
  ctx.fillRect(-20, -104, 40, 56);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-20, -104, 40, 12);
  // Shirt sleeves.
  ctx.fillStyle = '#e8e0c8';
  ctx.beginPath();
  ctx.ellipse(-24, -88, 9, 16, 0.4, 0, Math.PI * 2);
  ctx.ellipse(24, -88, 9, 16, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // Arms reaching forward, clutching the pitchfork.
  ctx.strokeStyle = '#e8e0c8';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(20, -92);
  ctx.lineTo(44, -70);
  ctx.stroke();

  // Pitchfork.
  ctx.strokeStyle = '#8a6a3b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(44, -116);
  ctx.lineTo(52, -40);
  ctx.stroke();
  ctx.strokeStyle = '#d7dee8';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(44 + i * 7, -116);
    ctx.lineTo(44 + i * 9, -132);
    ctx.stroke();
  }

  // Head with beard.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -122, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0f0f0';
  ctx.beginPath();
  ctx.ellipse(0, -106, 14, 10, 0, 0, Math.PI);
  ctx.fill();
  // Angry eyes under the hat brim.
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(-11, -128, 7, 4);
  ctx.fillRect(4, -128, 7, 4);
  // Straw hat.
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath();
  ctx.ellipse(0, -134, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-14, -152, 28, 18);
  ctx.fillStyle = '#a63a2e';
  ctx.fillRect(-14, -138, 28, 5);

  // Shout bubble.
  if (farmer.shoutTimer > 0 && farmer.shout) {
    ctx.font = 'bold 20px Georgia, serif';
    const w = ctx.measureText(farmer.shout).width + 20;
    ctx.fillStyle = '#fff3d6';
    ctx.strokeStyle = '#3a2415';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 30, -205, w, 32, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3a2415';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(farmer.shout, 30, -189);
  }
  ctx.restore();
}
