// Gobble Dash — the world. Spawns fences, haystacks, ovens, knives
// and corn, scrolls them past the turkey, and answers the only two
// questions the game loop asks: did the turkey hit something, and
// did it grab something? Spawning uses a seeded RNG so a screenshot
// setup can rebuild the exact same scene.
import { CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, TUNING, stageForDistance } from './config.js';

// mulberry32: small deterministic RNG.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeWorld(seed) {
  return {
    seed: seed || 1,
    rng: makeRng(seed || 1),
    distance: 0,
    obstacles: [], // {kind, x, y, w, h, passed, phase}
    pickups: [], // {kind, x, y, taken, bob}
    haystacks: [], // {x, w} — hiding spots
    nextObstacleAt: 500,
    nextPickupAt: 260,
    nextHayAt: 700,
    leaves: [],
    sizzleTimer: 0,
  };
}

function pickObstacleKind(world, stage) {
  const r = world.rng();
  if (stage.id === 'farmyard') {
    return r < 0.55 ? 'fence' : r < 0.85 ? 'haybale' : 'pumpkin';
  }
  if (stage.id === 'kitchen') {
    if (r < 0.4) return 'oven';
    if (r < 0.75) return 'knife';
    return 'pot';
  }
  return r < 0.5 ? 'fence' : r < 0.8 ? 'knife' : 'pumpkin';
}

function obstacleSize(kind) {
  if (kind === 'fence') return { w: 26, h: 74 };
  if (kind === 'haybale') return { w: 64, h: 64 };
  if (kind === 'pumpkin') return { w: 52, h: 44 };
  if (kind === 'oven') return { w: 96, h: 110 };
  if (kind === 'knife') return { w: 90, h: 26 };
  return { w: 56, h: 48 }; // pot
}

export function spawnObstacle(world, x) {
  const stage = stageForDistance(world.distance);
  const kind = pickObstacleKind(world, stage);
  const size = obstacleSize(kind);
  const y = kind === 'knife' ? GROUND_Y - 150 - world.rng() * 90 : GROUND_Y - size.h;
  world.obstacles.push({
    kind,
    x,
    y,
    w: size.w,
    h: size.h,
    passed: false,
    phase: world.rng() * Math.PI * 2,
    swing: kind === 'knife' ? 1 : 0,
  });
}

export function spawnPickup(world, x, forceGolden) {
  const golden = forceGolden || world.rng() < 0.12;
  world.pickups.push({
    kind: golden ? 'golden' : 'corn',
    x,
    y: GROUND_Y - 90 - world.rng() * 110,
    taken: false,
    bob: world.rng() * Math.PI * 2,
  });
}

export function spawnHaystack(world, x) {
  world.haystacks.push({ x, w: 110 });
}

export function updateWorld(world, dt, speed, turkey) {
  world.distance += (speed * dt) / 40; // ~40 px per metre
  const scroll = speed * dt;
  const stage = stageForDistance(world.distance);

  // Spawning ahead of the right edge.
  world.nextObstacleAt -= scroll;
  if (world.nextObstacleAt <= 0) {
    spawnObstacle(world, CANVAS_WIDTH + 60);
    const gap = TUNING.obstacleGapMin + world.rng() * (TUNING.obstacleGapMax - TUNING.obstacleGapMin);
    world.nextObstacleAt = gap * (stage.id === 'kitchen' ? 0.85 : 1);
  }
  world.nextPickupAt -= scroll;
  if (world.nextPickupAt <= 0) {
    spawnPickup(world, CANVAS_WIDTH + 40, false);
    world.nextPickupAt = TUNING.pickupGapMin + world.rng() * (TUNING.pickupGapMax - TUNING.pickupGapMin);
  }
  world.nextHayAt -= scroll;
  if (world.nextHayAt <= 0) {
    spawnHaystack(world, CANVAS_WIDTH + 80);
    world.nextHayAt = 900 + world.rng() * 700;
  }

  // Scroll everything left.
  for (const o of world.obstacles) {
    o.x -= scroll;
    if (o.kind === 'knife') o.phase += dt * 3.2;
  }
  for (const p of world.pickups) {
    p.x -= scroll;
    p.bob += dt * 4;
  }
  for (const h of world.haystacks) h.x -= scroll;

  // Falling autumn leaves for atmosphere.
  if (world.rng() < dt * 6) {
    world.leaves.push({
      x: CANVAS_WIDTH + 20,
      y: world.rng() * 300,
      vx: 40 + world.rng() * 40,
      vy: 30 + world.rng() * 40,
      rot: world.rng() * Math.PI * 2,
      color: ['#e07820', '#d4a017', '#c0392b'][Math.floor(world.rng() * 3)],
    });
  }
  for (const leaf of world.leaves) {
    leaf.x -= (scroll * 0.4 + leaf.vx) * dt;
    leaf.y += leaf.vy * dt;
    leaf.rot += dt * 2;
  }
  world.leaves = world.leaves.filter((l) => l.x > -30 && l.y < CANVAS_HEIGHT + 30);

  // Prune what scrolled off.
  world.obstacles = world.obstacles.filter((o) => o.x + o.w > -80);
  world.pickups = world.pickups.filter((p) => p.x > -40 && !p.taken);
  world.haystacks = world.haystacks.filter((h) => h.x + h.w > -40);

  // Is the turkey standing in a haystack? Hiding only works there.
  turkey.nearHay = false;
  for (const h of world.haystacks) {
    if (Math.abs(turkey.x - (h.x + h.w / 2)) < h.w / 2 + 20 && turkey.onGround) {
      turkey.nearHay = true;
    }
  }

  // Oven sizzle timer (sound hook for the loop).
  world.sizzleTimer -= dt;
  return stage;
}

export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// Knife hitbox swings: the blade dips down as it spins.
export function obstacleBounds(o) {
  if (o.kind === 'knife') {
    const dip = Math.sin(o.phase) * 46;
    return { x: o.x, y: o.y + dip, w: o.w, h: o.h };
  }
  return { x: o.x, y: o.y, w: o.w, h: o.h };
}

export function checkHits(world, turkeyBox) {
  const hits = [];
  for (const o of world.obstacles) {
    if (!o.passed && rectsOverlap(turkeyBox, obstacleBounds(o))) {
      o.passed = true;
      hits.push(o.kind);
    } else if (!o.passed && o.x + o.w < turkeyBox.x) {
      o.passed = true; // cleared cleanly
    }
  }
  return hits;
}

export function checkPickups(world, turkeyBox) {
  const got = [];
  for (const p of world.pickups) {
    if (p.taken) continue;
    const box = { x: p.x - 20, y: p.y - 20, w: 40, h: 40 };
    if (rectsOverlap(turkeyBox, box)) {
      p.taken = true;
      got.push(p.kind);
    }
  }
  return got;
}
