// Gobble Dash — rendering. Backgrounds for farmyard, kitchen and
// forest, the HUD (score, distance, lives, stage), the title and end
// screens, and the drawing of every obstacle and pickup. Nothing here
// changes game state; it only paints what the loop hands it.
import { CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, PALETTE, stageForDistance } from './config.js';
import { obstacleBounds } from './world.js';

export function drawBackground(ctx, stage, distance, time) {
  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  sky.addColorStop(0, stage.sky);
  sky.addColorStop(0.65, '#fbe3a1');
  sky.addColorStop(1, '#f7c873');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Sun with a sleepy Thanksgiving face.
  ctx.fillStyle = '#fff0b0';
  ctx.beginPath();
  ctx.arc(1120, 110, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2415';
  ctx.beginPath();
  ctx.arc(1104, 104, 4, 0, Math.PI * 2);
  ctx.arc(1136, 104, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2415';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(1120, 116, 14, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  if (stage.id === 'farmyard') drawFarmyard(ctx, distance, time);
  else if (stage.id === 'kitchen') drawKitchen(ctx, distance, time);
  else drawForest(ctx, distance, time);

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 6);
  // Dirt dashes rushing past.
  ctx.fillStyle = 'rgba(58,36,21,0.25)';
  const offset = (distance * 40) % 90;
  for (let x = -offset; x < CANVAS_WIDTH; x += 90) {
    ctx.fillRect(x, GROUND_Y + 46, 44, 5);
  }
}

function drawFarmyard(ctx, distance, time) {
  // Rolling hills.
  ctx.fillStyle = '#7d9c46';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.quadraticCurveTo(320, 430, 640, GROUND_Y);
  ctx.quadraticCurveTo(960, 470, 1280, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  // Barn.
  ctx.fillStyle = PALETTE.barnRed;
  ctx.fillRect(60, 330, 190, 230);
  ctx.fillStyle = '#7a2a20';
  ctx.beginPath();
  ctx.moveTo(40, 330);
  ctx.lineTo(155, 250);
  ctx.lineTo(270, 330);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 5;
  ctx.strokeRect(125, 430, 60, 130);
  ctx.beginPath();
  ctx.moveTo(125, 430);
  ctx.lineTo(185, 560);
  ctx.moveTo(185, 430);
  ctx.lineTo(125, 560);
  ctx.stroke();
  // Fence line.
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 6;
  for (let x = 320; x < CANVAS_WIDTH; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y - 34);
    ctx.lineTo(x, GROUND_Y);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(320, GROUND_Y - 30);
  ctx.lineTo(CANVAS_WIDTH, GROUND_Y - 30);
  ctx.moveTo(320, GROUND_Y - 14);
  ctx.lineTo(CANVAS_WIDTH, GROUND_Y - 14);
  ctx.stroke();
  // Pumpkins by the fence.
  for (const px of [700, 760, 1010]) {
    ctx.fillStyle = PALETTE.pumpkin;
    ctx.beginPath();
    ctx.ellipse(px, GROUND_Y - 16, 26, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px, GROUND_Y - 32);
    ctx.lineTo(px + 4, GROUND_Y - 42);
    ctx.stroke();
  }
  // "THANKSGIVING DINNER — TONIGHT!" banner on the barn.
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(70, 360, 170, 34);
  ctx.fillStyle = '#a63a2e';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DINNER — TONIGHT!', 155, 378);
}

function drawKitchen(ctx, distance, time) {
  // Checkered wall.
  const tile = 64;
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 20; col++) {
      ctx.fillStyle = (row + col) % 2 === 0 ? '#f3e3c2' : '#d9b98a';
      ctx.fillRect(col * tile, row * tile, tile, tile);
    }
  }
  // Window with the farm outside.
  ctx.fillStyle = '#9fc7e8';
  ctx.fillRect(90, 90, 220, 160);
  ctx.fillStyle = '#8aab4f';
  ctx.fillRect(90, 190, 220, 60);
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 8;
  ctx.strokeRect(90, 90, 220, 160);
  ctx.beginPath();
  ctx.moveTo(200, 90);
  ctx.lineTo(200, 250);
  ctx.moveTo(90, 170);
  ctx.lineTo(310, 170);
  ctx.stroke();
  // Hanging pots and a pie on the sill.
  for (const px of [520, 600, 680]) {
    ctx.strokeStyle = '#3a2415';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px, 60);
    ctx.lineTo(px, 110);
    ctx.stroke();
    ctx.fillStyle = '#5c6470';
    ctx.beginPath();
    ctx.arc(px, 140, 26, 0, Math.PI);
    ctx.fill();
  }
  ctx.fillStyle = '#c98a3a';
  ctx.beginPath();
  ctx.ellipse(1040, 490, 60, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a63a2e';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PIE — DO NOT TOUCH', 1040, 468);
  // Counter along the ground.
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(0, GROUND_Y - 60, CANVAS_WIDTH, 60);
  ctx.fillStyle = '#a9713d';
  ctx.fillRect(0, GROUND_Y - 60, CANVAS_WIDTH, 10);
}

function drawForest(ctx, distance, time) {
  // Pine trees marching past.
  for (let i = 0; i < 8; i++) {
    const tx = ((i * 190 - distance * 40) % 1520 + 1520) % 1520 - 120;
    ctx.fillStyle = '#2e6b34';
    ctx.beginPath();
    ctx.moveTo(tx, 300);
    ctx.lineTo(tx - 55, 470);
    ctx.lineTo(tx + 55, 470);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(tx, 360);
    ctx.lineTo(tx - 45, 520);
    ctx.lineTo(tx + 45, 520);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(tx - 10, 520, 20, 40);
  }
  // The freedom gate ahead: a wooden arch with a star.
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(1060, 380, 18, 180);
  ctx.fillRect(1142, 380, 18, 180);
  ctx.fillRect(1050, 362, 120, 22);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  const gateText = '★ FREEDOM ★';
  const gw = ctx.measureText(gateText).width + 28;
  ctx.fillStyle = 'rgba(58,36,21,0.82)';
  ctx.beginPath();
  ctx.roundRect(1110 - gw / 2, 328, gw, 32, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(gateText, 1110, 350);
}

export function drawLeaves(ctx, leaves) {
  for (const leaf of leaves) {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(leaf.rot);
    ctx.fillStyle = leaf.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawHaystacks(ctx, haystacks) {
  for (const h of haystacks) {
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath();
    ctx.moveTo(h.x, GROUND_Y);
    ctx.quadraticCurveTo(h.x + h.w / 2, GROUND_Y - 110, h.x + h.w, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b8922e';
    ctx.lineWidth = 3;
    for (let i = 1; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(h.x + (h.w * i) / 5, GROUND_Y - 8);
      ctx.quadraticCurveTo(h.x + (h.w * i) / 5 - 8, GROUND_Y - 60, h.x + (h.w * i) / 5, GROUND_Y - 96);
      ctx.stroke();
    }
    ctx.fillStyle = '#3a2415';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDE HERE — HOLD DOWN', h.x + h.w / 2, GROUND_Y - 118);
  }
}

export function drawObstacles(ctx, obstacles, time) {
  for (const o of obstacles) {
    if (o.kind === 'fence') {
      ctx.strokeStyle = PALETTE.wood;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(o.x, o.y);
      ctx.lineTo(o.x, o.y + o.h);
      ctx.moveTo(o.x + o.w, o.y);
      ctx.lineTo(o.x + o.w, o.y + o.h);
      ctx.moveTo(o.x - 8, o.y + 16);
      ctx.lineTo(o.x + o.w + 8, o.y + 16);
      ctx.moveTo(o.x - 8, o.y + 44);
      ctx.lineTo(o.x + o.w + 8, o.y + 44);
      ctx.stroke();
    } else if (o.kind === 'haybale') {
      ctx.fillStyle = PALETTE.hay;
      ctx.beginPath();
      ctx.arc(o.x + o.w / 2, o.y + o.h / 2, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b8922e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(o.x + o.w / 2, o.y + o.h / 2, 20, 0, Math.PI * 2);
      ctx.stroke();
    } else if (o.kind === 'pumpkin') {
      ctx.fillStyle = PALETTE.pumpkin;
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, 26, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a2415';
      ctx.beginPath();
      ctx.arc(o.x + o.w / 2 - 8, o.y + o.h / 2 - 4, 3, 0, Math.PI * 2);
      ctx.arc(o.x + o.w / 2 + 8, o.y + o.h / 2 - 4, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3a2415';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(o.x + o.w / 2, o.y + o.h / 2 + 4, 8, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
    } else if (o.kind === 'oven') {
      // A roaring oven, door open, flames licking out.
      ctx.fillStyle = PALETTE.ovenSteel;
      ctx.fillRect(o.x, o.y, o.w, o.h);
      ctx.fillStyle = '#2e3238';
      ctx.fillRect(o.x + 10, o.y + 30, o.w - 20, o.h - 44);
      const flick = Math.sin(time * 14 + o.phase) * 6;
      ctx.fillStyle = PALETTE.flame;
      ctx.beginPath();
      ctx.moveTo(o.x + 16, o.y + o.h - 14);
      ctx.quadraticCurveTo(o.x + 30, o.y + 34 + flick, o.x + 44, o.y + o.h - 14);
      ctx.quadraticCurveTo(o.x + 58, o.y + 44 - flick, o.x + 72, o.y + o.h - 14);
      ctx.quadraticCurveTo(o.x + 82, o.y + 60, o.x + o.w - 12, o.y + o.h - 14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff3d6';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('OVEN 450°F', o.x + o.w / 2, o.y + 20);
      ctx.fillStyle = '#ff7a1a';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.fillText('TOO HOT!', o.x + o.w / 2, o.y - 10);
    } else if (o.kind === 'knife') {
      const b = obstacleBounds(o);
      ctx.save();
      ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
      ctx.rotate(Math.sin(o.phase) * 0.35);
      // Carving knife: wooden handle, gleaming blade.
      ctx.fillStyle = '#5c3a1e';
      ctx.fillRect(-46, -7, 26, 14);
      ctx.fillStyle = PALETTE.knifeSteel;
      ctx.beginPath();
      ctx.moveTo(-20, -10);
      ctx.lineTo(40, -10);
      ctx.lineTo(48, 0);
      ctx.lineTo(40, 10);
      ctx.lineTo(-20, 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillRect(-14, -7, 44, 3);
      ctx.restore();
      ctx.fillStyle = '#c0392b';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('CARVING KNIFE!', b.x + b.w / 2, b.y - 12);
    } else if (o.kind === 'pot') {
      ctx.fillStyle = '#3a3f47';
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, 30, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8e0c8';
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2 - 6, 24, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawPickups(ctx, pickups) {
  for (const p of pickups) {
    if (p.taken) continue;
    const bobY = Math.sin(p.bob) * 6;
    ctx.save();
    ctx.translate(p.x, p.y + bobY);
    if (p.kind === 'golden') {
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3d6';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('+50', 0, 5);
    }
    // Corn cob.
    ctx.fillStyle = '#e8c15a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 18, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c98a2e';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(i * 6, -6, 2.5, 0, Math.PI * 2);
      ctx.arc(i * 6, 4, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5e8c46';
    ctx.beginPath();
    ctx.ellipse(0, 20, 8, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawHud(ctx, game) {
  const { score, distance, lives, best } = game;
  const stage = stageForDistance(distance);
  ctx.fillStyle = PALETTE.hudBg;
  ctx.beginPath();
  ctx.roundRect(16, 14, 560, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(`SCORE ${Math.floor(score)}`, 32, 36);
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`${Math.floor(distance)} m`, 32, 62);
  // Lives as little hearts.
  for (let i = 0; i < 3; i++) {
    const hx = 330 + i * 36;
    const hy = 46;
    ctx.fillStyle = i < lives ? '#e84a5f' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 8);
    ctx.bezierCurveTo(hx - 14, hy - 4, hx - 8, hy - 14, hx, hy - 5);
    ctx.bezierCurveTo(hx + 8, hy - 14, hx + 14, hy - 4, hx, hy + 8);
    ctx.fill();
  }
  // Stage badge, right side.
  ctx.fillStyle = PALETTE.hudBg;
  ctx.beginPath();
  ctx.roundRect(CANVAS_WIDTH - 316, 14, 300, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(stage.name, CANVAS_WIDTH - 166, 36);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`BEST ${best} m`, CANVAS_WIDTH - 166, 62);

  // Farmer proximity warning.
  const gap = game.turkey.x - game.farmer.x;
  if (gap < 220 && game.state === 'playing') {
    const flash = Math.floor(game.time * 6) % 2 === 0;
    ctx.fillStyle = flash ? '#c0392b' : '#e07820';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚠ THE FARMER IS RIGHT BEHIND YOU! ⚠', CANVAS_WIDTH / 2, 116);
  }
  // "SPOTTED!" feedback when the farmer corners.
  if (game.farmer.state === 'corner' && game.state === 'playing') {
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SPOTTED!', CANVAS_WIDTH / 2, 160);
  }
  // Hide hint.
  if (game.turkey.nearHay && game.state === 'playing' && !game.turkey.hidden) {
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOLD DOWN TO HIDE IN THE HAY!', CANVAS_WIDTH / 2, 660);
  }
  if (game.turkey.hidden) {
    ctx.fillStyle = '#7fb069';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('HIDDEN! He is searching… stay still!', CANVAS_WIDTH / 2, 660);
  }
}

export function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(58,36,21,0.45)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#fff3d6';
  ctx.textAlign = 'center';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText('GOBBLE DASH', CANVAS_WIDTH / 2, 190);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText("THE TURKEY'S GREAT ESCAPE", CANVAS_WIDTH / 2, 248);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '22px Georgia, serif';
  ctx.fillText('Thanksgiving is TONIGHT. The farmer wants you for dinner.', CANVAS_WIDTH / 2, 300);
  ctx.fillText('Outrun him through the farmyard and the kitchen —', CANVAS_WIDTH / 2, 332);
  ctx.fillText('dodge the oven and the carving knife, and reach Freedom Forest!', CANVAS_WIDTH / 2, 364);
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillStyle = '#ffd94d';
  ctx.fillText('↑ / W / SPACE — jump      ↓ / S — hide in hay      ← → — nudge', CANVAS_WIDTH / 2, 424);
  ctx.fillText('Grab corn for points. 3 lives. 1000 m to freedom.', CANVAS_WIDTH / 2, 458);
  // Start button.
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.roundRect(CANVAS_WIDTH / 2 - 150, 500, 300, 64, 14);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('▶  START THE RUN', CANVAS_WIDTH / 2, 533);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '17px Georgia, serif';
  ctx.fillText('or press ENTER — sound on (M to mute) — best distance saved', CANVAS_WIDTH / 2, 600);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText('A complete turkey escape game — title, run, HUD, caught & escaped endings.', CANVAS_WIDTH / 2, 660);
}

export function drawEnd(ctx, game) {
  const escaped = game.state === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(46,107,52,0.55)' : 'rgba(58,36,21,0.6)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#ffd94d' : '#ff8a7a';
  ctx.font = 'bold 76px Georgia, serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', CANVAS_WIDTH / 2, 200);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '26px Georgia, serif';
  ctx.fillText(
    escaped
      ? 'You made it to Freedom Forest. No turkey dinner tonight!'
      : 'The farmer got you… Thanksgiving dinner is served. Gobble. Gobble?',
    CANVAS_WIDTH / 2,
    260,
  );
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`SCORE ${Math.floor(game.score)}    •    DISTANCE ${Math.floor(game.distance)} m`, CANVAS_WIDTH / 2, 330);
  ctx.font = '22px Georgia, serif';
  ctx.fillText(`Best distance: ${game.best} m   •   Corn grabbed: ${game.corn}`, CANVAS_WIDTH / 2, 372);
  if (game.newBest) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('★ NEW BEST DISTANCE! ★', CANVAS_WIDTH / 2, 412);
  }
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.roundRect(CANVAS_WIDTH / 2 - 150, 460, 300, 64, 14);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('↻  RUN AGAIN', CANVAS_WIDTH / 2, 493);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('press ENTER or click — the farmer is already sharpening his knife…', CANVAS_WIDTH / 2, 560);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(58,36,21,0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#fff3d6';
  ctx.textAlign = 'center';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('PAUSED', CANVAS_WIDTH / 2, 340);
  ctx.font = '22px Georgia, serif';
  ctx.fillText('Press P to keep running — the turkey is holding its breath.', CANVAS_WIDTH / 2, 390);
}
