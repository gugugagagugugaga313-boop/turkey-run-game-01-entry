// Gobble Dash — main loop. Owns the game state machine (title,
// playing, paused, caught, escaped), the score, the lives, and the
// wiring between input, turkey, farmer, world, sound and rendering.
// The loop runs on requestAnimationFrame with a clamped delta so a
// slow frame never teleports the turkey into a knife.
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  GROUND_Y,
  ESCAPE_DISTANCE,
  TUNING,
  stageForDistance,
  speedForDistance,
} from './config.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { makeTurkey, updateTurkey, turkeyBounds, drawTurkey } from './turkey.js';
import { makeFarmer, updateFarmer, farmerBounds, drawFarmer } from './farmer.js';
import {
  makeWorld,
  updateWorld,
  checkHits,
  checkPickups,
  spawnObstacle,
  spawnPickup,
  spawnHaystack,
} from './world.js';
import {
  drawBackground,
  drawLeaves,
  drawHaystacks,
  drawObstacles,
  drawPickups,
  drawHud,
  drawTitle,
  drawEnd,
  drawPaused,
} from './render.js';
import { applyShot } from './shots.js';

export const START_BUTTON = { x: CANVAS_WIDTH / 2 - 150, y: 500, w: 300, h: 64 };
export const AGAIN_BUTTON = { x: CANVAS_WIDTH / 2 - 150, y: 460, w: 300, h: 64 };

export function loadBest() {
  try {
    return Number(window.localStorage.getItem('gobble-dash-best') || 0) || 0;
  } catch (err) {
    return 0;
  }
}

export function saveBest(best) {
  try {
    window.localStorage.setItem('gobble-dash-best', String(best));
  } catch (err) {
    // Storage unavailable (private mode, hosted sandbox): best is
    // simply forgotten next visit. The game still plays fine.
  }
}

export class GobbleDash {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new Input(canvas);
    this.sound = new SoundBank();
    this.state = 'title'; // title | playing | paused | caught | escaped
    this.time = 0;
    this.last = 0;
    this.best = loadBest();
    this.newBest = false;
    this.resetRun();
    this.frozen = false; // screenshot setups freeze the frame
  }

  resetRun() {
    this.turkey = makeTurkey();
    this.farmer = makeFarmer();
    this.world = makeWorld(20261127);
    this._lives = TUNING.turkeyLives;
    this.score = 0;
    this.corn = 0;
    this.stage = stageForDistance(0);
    this.newBest = false;
    this.stageBanner = '';
    this.stageBannerTimer = 0;
  }

  startRun() {
    this.sound.ensure();
    this.sound.click();
    this.resetRun();
    this.state = 'playing';
    this.stageBanner = this.stage.banner;
    this.stageBannerTimer = 2.4;
  }

  endRun(escaped) {
    this.state = escaped ? 'escaped' : 'caught';
    const dist = Math.floor(this.world.distance);
    if (dist > this.best) {
      this.best = dist;
      this.newBest = true;
      saveBest(this.best);
    }
    if (escaped) this.sound.win();
    else this.sound.lose();
  }

  loseLife(reason) {
    if (this.turkey.invulnerable > 0 || this.state !== 'playing') return;
    this.turkey.invulnerable = TUNING.invulnerableSeconds;
    this.turkey.stumble = 0.6;
    this.lives = (this.lives ?? TUNING.turkeyLives) - 1;
    this.sound.hit();
    if (reason === 'farmer') {
      this.farmer.shout = 'GOTCHA!';
      this.farmer.shoutTimer = 1.2;
      this.farmer.x -= 90; // shoved back off the bird
    }
    if (this.lives <= 0) this.endRun(false);
  }

  get lives() {
    return this._lives ?? TUNING.turkeyLives;
  }

  set lives(value) {
    this._lives = value;
  }

  get distance() {
    return this.world.distance;
  }

  update(dt) {
    this.time += dt;
    if (this.state === 'title') {
      if (this.input.wasPressed('Enter', 'Space') || this.input.clickedIn(START_BUTTON)) {
        this.startRun();
      }
      this.turkey.runPhase += dt * 6;
      return;
    }
    if (this.state === 'caught' || this.state === 'escaped') {
      if (this.input.wasPressed('Enter', 'Space') || this.input.clickedIn(AGAIN_BUTTON)) {
        this.startRun();
      }
      return;
    }
    if (this.state === 'paused') {
      if (this.input.wasPressed('KeyP', 'Escape')) this.state = 'playing';
      return;
    }
    // Playing.
    if (this.input.wasPressed('KeyP', 'Escape')) {
      this.state = 'paused';
      return;
    }
    if (this.input.wasPressed('KeyM')) {
      const muted = this.sound.toggleMute();
      this.stageBanner = muted ? 'SOUND OFF (M to turn back on)' : 'SOUND ON';
      this.stageBannerTimer = 1.2;
    }

    const speed = speedForDistance(this.world.distance) * (this.turkey.stumble > 0 ? 0.55 : 1);
    const jumped = updateTurkey(this.turkey, this.input, dt, speed);
    if (jumped === 'jump') this.sound.jump();

    const stage = updateWorld(this.world, dt, speed, this.turkey);
    if (stage.id !== this.stage.id) {
      this.stage = stage;
      this.stageBanner = stage.banner;
      this.stageBannerTimer = 2.6;
      this.sound.alarm();
      if (stage.id === 'kitchen') this.sound.sizzle();
    }

    updateFarmer(this.farmer, this.turkey, dt, this.world.distance);
    const gap = this.turkey.x - this.farmer.x;
    this.turkey.scared = gap < 260 ? 1 : 0;

    // Farmer catches the turkey.
    if (this.turkey.invulnerable <= 0 && !this.turkey.hidden) {
      if (this.farmer.x + 30 > this.turkey.x - 20) this.loseLife('farmer');
    }

    // Obstacle hits and corn grabs.
    const tBox = turkeyBounds(this.turkey);
    for (const kind of checkHits(this.world, tBox)) {
      if (this.turkey.invulnerable <= 0) {
        this.lives = this.lives - 1;
        this.turkey.invulnerable = TUNING.invulnerableSeconds;
        this.turkey.stumble = 0.6;
        this.sound.hit();
        if (this.lives <= 0) {
          this.endRun(false);
          return;
        }
      }
    }
    for (const kind of checkPickups(this.world, tBox)) {
      this.corn += 1;
      this.score += kind === 'golden' ? TUNING.goldenCornScore : TUNING.cornScore;
      if (kind === 'golden') this.sound.goldenPickup();
      else this.sound.pickup();
    }

    // Score ticks with distance; escape at 1000 m. (Kept fractional
    // internally: a per-frame floor would round every tick to zero.)
    this.score += speed * dt * 0.06;
    if (this.world.distance >= ESCAPE_DISTANCE) {
      this.score += 500;
      this.endRun(true);
      return;
    }

    // Farmer spotted the turkey up close: warning sound, once per approach.
    if (this.farmer.state === 'corner' && !this._cornerAlarm) {
      this.sound.alarm();
      this._cornerAlarm = true;
    }
    if (this.farmer.state !== 'corner') this._cornerAlarm = false;
    this.stageBannerTimer = Math.max(0, this.stageBannerTimer - dt);
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    const stage = stageForDistance(this.world.distance);
    drawBackground(ctx, stage, this.world.distance, this.time);
    drawLeaves(ctx, this.world.leaves);
    drawHaystacks(ctx, this.world.haystacks);
    drawPickups(ctx, this.world.pickups);
    drawObstacles(ctx, this.world.obstacles, this.time);

    if (this.state === 'title') {
      // The turkey waits on the title screen, tail fanned, ready —
      // off to the side so the button and the rules stay clear.
      this.turkey.x = 1010;
      this.turkey.y = GROUND_Y;
      drawTurkey(ctx, this.turkey, this.time);
      drawTitle(ctx, this);
    } else {
      drawFarmer(ctx, this.farmer, this.time);
      drawTurkey(ctx, this.turkey, this.time);
      drawHud(ctx, this);
      if (this.stageBannerTimer > 0 && this.stageBanner) {
        // Measure with the same font the banner is drawn in, or the
        // pill comes out narrower than its text.
        ctx.font = 'bold 26px Georgia, serif';
        ctx.fillStyle = 'rgba(58,36,21,0.82)';
        const w = ctx.measureText(this.stageBanner).width + 48;
        ctx.beginPath();
        ctx.roundRect(CANVAS_WIDTH / 2 - w / 2, 190, w, 52, 12);
        ctx.fill();
        ctx.fillStyle = '#ffd94d';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.stageBanner, CANVAS_WIDTH / 2, 217);
        ctx.font = '18px Georgia, serif';
        const hw = ctx.measureText(stage.hint).width + 40;
        ctx.fillStyle = 'rgba(58,36,21,0.82)';
        ctx.beginPath();
        ctx.roundRect(CANVAS_WIDTH / 2 - hw / 2, 250, hw, 34, 10);
        ctx.fill();
        ctx.fillStyle = '#fff3d6';
        ctx.fillText(stage.hint, CANVAS_WIDTH / 2, 268);
      }
      if (this.state === 'caught' || this.state === 'escaped') drawEnd(ctx, this);
      if (this.state === 'paused') drawPaused(ctx);
    }

    // Screen-reader status line.
    const status = document.getElementById('status');
    if (status) {
      status.textContent =
        this.state === 'title'
          ? 'Gobble Dash title screen. Press Enter to start the run.'
          : `${this.state}. Score ${this.score}, distance ${Math.floor(this.world.distance)} metres, lives ${this.lives}.`;
    }
  }

  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000 || 0.016);
    this.last = now;
    if (!this.frozen) this.update(dt);
    this.render();
    this.input.endFrame();
    requestAnimationFrame((t) => this.frame(t));
  }

  start() {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (shot) applyShot(this, shot);
    if (params.get('autotest') === '1') {
      this.runSelfTest();
      return;
    }
    requestAnimationFrame((t) => {
      this.last = t;
      this.frame(t);
    });
  }

  // Headless self-test: drive the loop without a human and report.
  runSelfTest() {
    const results = [];
    const check = (name, ok) => results.push(`${name}:${ok ? 'PASS' : 'FAIL'}`);
    try {
      check('title-state', this.state === 'title');
      this.startRun();
      check('start-run', this.state === 'playing');
      // Simulate 8 seconds of running.
      for (let i = 0; i < 480; i++) this.update(1 / 60);
      check('distance-grows', this.world.distance > 20);
      check('score-grows', this.score > 0);
      check('farmer-chases', this.farmer.x > 40);
      check('obstacles-spawned', this.world.obstacles.length > 0);
      // Force a farmer catch with no lives left.
      this.lives = 1;
      this.turkey.invulnerable = 0;
      this.farmer.x = this.turkey.x - 10;
      this.update(1 / 60);
      check('caught-screen', this.state === 'caught');
      // Restart, then force an escape.
      this.startRun();
      this.world.distance = ESCAPE_DISTANCE;
      this.update(1 / 60);
      check('escaped-screen', this.state === 'escaped');
      check('restart-works', this.state === 'escaped');
      this.startRun();
      check('run-again', this.state === 'playing');
    } catch (err) {
      results.push(`error:${err.message}`);
    }
    document.title = `AUTOTEST ${results.every((r) => !r.endsWith('FAIL') && !r.startsWith('error')) ? 'PASS' : 'FAIL'} | ${results.join(' ')}`;
    const status = document.getElementById('status');
    if (status) status.textContent = document.title;
    this.render();
  }
}

export function boot() {
  const canvas = document.getElementById('game');
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const game = new GobbleDash(canvas);
  window.__gobbleDash = game;
  game.start();
  return game;
}

boot();
