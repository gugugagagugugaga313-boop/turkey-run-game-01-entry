// Gobble Dash — screenshot setups. `?shot=title|play|kitchen|end`
// arranges a fixed, readable scene with the game's own update and
// render code, then freezes the frame so a headless browser can
// capture exactly what a player sees. Nothing here edits the game:
// it only places the turkey, the farmer, the hazards and the corn.
import { GROUND_Y, TUNING } from './config.js';
import { makeWorld, spawnObstacle, spawnPickup, spawnHaystack } from './world.js';

function placeScene(game, setup) {
  game.frozen = true;
  setup(game);
  game.render();
}

export function applyShot(game, shot) {
  if (shot === 'title') {
    placeScene(game, (g) => {
      g.state = 'title';
      g.world = makeWorld(7);
      g.world.distance = 0;
    });
    return;
  }

  if (shot === 'play') {
    placeScene(game, (g) => {
      g.state = 'playing';
      g.world = makeWorld(42);
      g.world.distance = 132;
      g.score = 1840;
      g.lives = 3;
      g.best = 412;
      g.turkey.x = 330;
      g.turkey.y = GROUND_Y - 10;
      g.turkey.scared = 1;
      g.farmer.x = 150;
      g.farmer.state = 'corner';
      g.farmer.shout = 'GOTCHA, DINNER!';
      g.farmer.shoutTimer = 5;
      g.farmer.suspicion = 0.9;
      spawnObstacle(g.world, 620);
      spawnObstacle(g.world, 880);
      spawnPickup(g.world, 520, false);
      spawnPickup(g.world, 760, true);
      spawnHaystack(g.world, 1020);
      g.stageBanner = '';
      g.stageBannerTimer = 0;
    });
    return;
  }

  if (shot === 'kitchen') {
    placeScene(game, (g) => {
      g.state = 'playing';
      g.world = makeWorld(99);
      g.world.distance = 512;
      g.score = 5310;
      g.lives = 2;
      g.best = 640;
      g.turkey.x = 340;
      g.turkey.y = GROUND_Y - 150;
      g.turkey.scared = 1;
      g.farmer.x = 120;
      g.farmer.state = 'chase';
      g.farmer.suspicion = 0.8;
      // One oven and one swinging knife, placed by hand.
      g.world.obstacles.push({
        kind: 'oven', x: 700, y: GROUND_Y - 110, w: 96, h: 110,
        passed: false, phase: 0.6, swing: 0,
      });
      g.world.obstacles.push({
        kind: 'knife', x: 980, y: GROUND_Y - 200, w: 90, h: 26,
        passed: false, phase: 1.2, swing: 1,
      });
      g.world.obstacles.push({
        kind: 'pot', x: 520, y: GROUND_Y - 48, w: 56, h: 48,
        passed: false, phase: 0, swing: 0,
      });
      spawnPickup(g.world, 620, false);
      spawnPickup(g.world, 860, true);
      g.stageBanner = 'STAGE 2 — THE KITCHEN';
      g.stageBannerTimer = 99;
    });
    return;
  }

  if (shot === 'end') {
    placeScene(game, (g) => {
      g.state = 'escaped';
      g.world = makeWorld(5);
      g.world.distance = 1000;
      g.score = 12480;
      g.lives = 2;
      g.best = 1000;
      g.newBest = true;
      g.corn = 23;
      g.turkey.x = 980;
      g.turkey.y = GROUND_Y;
      g.farmer.x = 180;
      g.farmer.state = 'search';
      g.farmer.shout = 'WHERE DID IT GO?!';
      g.farmer.shoutTimer = 5;
    });
    return;
  }

  if (shot === 'caught') {
    placeScene(game, (g) => {
      g.state = 'caught';
      g.world = makeWorld(5);
      g.world.distance = 640;
      g.score = 6120;
      g.lives = 0;
      g.best = 640;
      g.corn = 14;
      g.turkey.x = 420;
      g.turkey.y = GROUND_Y;
      g.farmer.x = 360;
      g.farmer.state = 'corner';
      g.farmer.shout = 'GOTCHA!';
      g.farmer.shoutTimer = 5;
    });
    return;
  }
}
