// Gobble Dash — configuration: canvas, palette, stages, tuning.
// One job: every number the game balances on lives here, so tuning
// never means hunting through draw code or physics code.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const GROUND_Y = 560;
export const TURKEY_HOME_X = 300;

export const PALETTE = {
  skyFarm: '#f7c873',
  skyKitchen: '#e8a04c',
  skyForest: '#7fb069',
  grass: '#8aab4f',
  dirt: '#b5763a',
  barnRed: '#a63a2e',
  wood: '#7a4a21',
  hay: '#e8c15a',
  pumpkin: '#e07820',
  cream: '#fff3d6',
  ink: '#3a2415',
  ovenSteel: '#5c6470',
  flame: '#ff7a1a',
  knifeSteel: '#d7dee8',
  danger: '#c0392b',
  hudBg: 'rgba(58,36,21,0.82)',
};

// The run crosses three places. Distance (metres) decides the stage.
export const STAGES = [
  {
    id: 'farmyard',
    name: 'THE FARMYARD',
    from: 0,
    to: 400,
    sky: '#f7c873',
    ground: '#8aab4f',
    banner: 'STAGE 1 — THE FARMYARD',
    hint: 'Jump the fences! Grab the corn!',
  },
  {
    id: 'kitchen',
    name: 'THE KITCHEN',
    from: 400,
    to: 800,
    sky: '#e8a04c',
    ground: '#9c5a2e',
    banner: 'STAGE 2 — THE KITCHEN',
    hint: 'The oven is lit! Mind the carving knife!',
  },
  {
    id: 'forest',
    name: 'FREEDOM FOREST',
    from: 800,
    to: 1000,
    sky: '#7fb069',
    ground: '#5e8c46',
    banner: 'FINAL STRETCH — FREEDOM FOREST',
    hint: 'Almost free! Reach the gate!',
  },
];

export const ESCAPE_DISTANCE = 1000;

export const TUNING = {
  baseSpeed: 260, // px per second of world scroll at the start
  maxSpeed: 520, // px per second at full ramp
  speedRampPerMetre: 0.22,
  jumpVelocity: -880,
  gravity: 2600,
  turkeyLives: 3,
  invulnerableSeconds: 2,
  farmerBaseSpeed: 235,
  farmerCatchUp: 0.9, // extra px/s per metre of gap when turkey pulls away
  farmerSearchSeconds: 2.5,
  cornScore: 10,
  goldenCornScore: 50,
  metreScore: 1,
  obstacleGapMin: 260,
  obstacleGapMax: 520,
  pickupGapMin: 180,
  pickupGapMax: 420,
};

export function stageForDistance(distance) {
  for (const stage of STAGES) {
    if (distance < stage.to) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export function speedForDistance(distance) {
  const speed = TUNING.baseSpeed + distance * TUNING.speedRampPerMetre;
  return Math.min(speed, TUNING.maxSpeed);
}
