// Aether Drift — the game itself: ship physics with real drift, scanning,
// asteroid collisions, nebula fuel-scooping, the discovery log, and the
// win / lose states. Rendering is render.js; the world is world.js.

import { VIEW_W, VIEW_H, WORLD_W, WORLD_H, STAR, SHIP, SCAN_RANGE, WIN_SCORE_PER_WORLD } from './config.js';
import { buildWorld, spawnPoint } from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { drawWorld } from './render.js';
import { setupShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7) || 7;

function newRun() {
  const world = buildWorld(seed);
  const spawn = spawnPoint();
  return {
    world,
    mode: 'title', // title -> play -> won | lost
    ship: {
      x: spawn.x, y: spawn.y, vx: 0, vy: 0, angle: spawn.angle,
      fuel: SHIP.maxFuel, hull: SHIP.maxHull, flash: 0,
    },
    cam: { x: 0, y: 0 },
    particles: [],
    log: ['Charting run begun. Seven worlds await their first scan.'],
    charted: 0,
    cores: 1,
    score: 0,
    thrustVisual: 0,
    nearest: null,
    lostReason: '',
    bumpCooldown: 0,
    time: 0,
  };
}

let state = newRun();

function logLine(text) {
  state.log.push(text);
  if (state.log.length > 40) state.log.shift();
}

function nearestUnscanned() {
  let best = null;
  for (const p of state.world.planets) {
    if (p.scanned) continue;
    const dist = Math.hypot(p.x - state.ship.x, p.y - state.ship.y);
    if (!best || dist < best.dist) best = { ...p, dist };
  }
  return best;
}

function tryScan(clickWorld) {
  const ship = state.ship;
  let target = clickWorld ?? null;
  if (!target) {
    let best = Infinity;
    for (const p of state.world.planets) {
      if (p.scanned) continue;
      const d = Math.hypot(p.x - ship.x, p.y - ship.y) - p.radius;
      if (d < best) { best = d; target = p; }
    }
    if (best > SCAN_RANGE) target = null;
  }
  if (!target) {
    logLine('Scan pulsed — no unscanned world in range. Fly closer.');
    audio.scan();
    return;
  }
  if (ship.fuel < SHIP.scanFuelCost) {
    logLine('Scan failed — not enough fuel to power the array.');
    return;
  }
  ship.fuel -= SHIP.scanFuelCost;
  target.scanned = true;
  state.charted += 1;
  state.score += WIN_SCORE_PER_WORLD;
  logLine(`◈ ${target.name}: ${target.find}`);
  if (target.gift === 'fuel') {
    ship.fuel = Math.min(SHIP.maxFuel, ship.fuel + 18);
    logLine(`  ${target.giftText}.`);
  } else if (target.gift === 'hull') {
    ship.hull = Math.min(SHIP.maxHull, ship.hull + 25);
    logLine(`  ${target.giftText}.`);
  } else {
    state.cores += 2;
    state.score += 50;
    logLine(`  ${target.giftText}.`);
  }
  audio.discovery();
  burst(target.x, target.y, '#ffd76a', 26);
  if (state.charted >= state.world.planets.length) {
    state.mode = 'won';
    state.score += Math.round(ship.fuel + ship.hull);
    audio.win();
  }
}

function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 30 + Math.random() * 130;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: 0.9, maxLife: 0.9, size: 2 + Math.random() * 2.5, color,
    });
  }
}

function step(dt, ev) {
  const ship = state.ship;
  state.time += dt;

  if (state.mode === 'title') {
    if (ev.anyPressed || ev.click) { state.mode = 'play'; audio.unlock(); }
  } else if ((state.mode === 'won' || state.mode === 'lost') && ev.restartPressed) {
    state = newRun();
    state.mode = 'play';
    return;
  }
  if (state.mode !== 'play') { updateCamera(dt); return; }

  // --- flight: turn, thrust, drift ---
  ship.angle += input.turning() * SHIP.turnRate * dt;
  const boosting = input.boosting();
  let burning = 0;
  if (input.thrusting() && ship.fuel > 0) {
    const power = SHIP.thrust * (boosting ? SHIP.boostMultiplier : 1);
    ship.vx += Math.cos(ship.angle) * power * dt;
    ship.vy += Math.sin(ship.angle) * power * dt;
    burning = boosting ? SHIP.boostFuelPerSecond : SHIP.fuelPerSecond;
    state.thrustVisual = boosting ? 1.4 : 1;
    if (Math.random() < 0.75) {
      state.particles.push({
        x: ship.x - Math.cos(ship.angle) * 16, y: ship.y - Math.sin(ship.angle) * 16,
        vx: -ship.vx * 0.25 + (Math.random() - 0.5) * 24, vy: -ship.vy * 0.25 + (Math.random() - 0.5) * 24,
        life: 0.45, maxLife: 0.45, size: 2.4, color: '#ffb35c',
      });
    }
  } else {
    state.thrustVisual = Math.max(0, state.thrustVisual - dt * 6);
  }
  if (input.braking()) { // retro burn: kills drift, costs a little fuel
    ship.vx *= Math.pow(0.12, dt);
    ship.vy *= Math.pow(0.12, dt);
    burning = Math.max(burning, 1.2);
  }
  ship.fuel = Math.max(0, ship.fuel - burning * dt);
  const dragK = Math.pow(1 - SHIP.drag, dt * 60);
  ship.vx *= dragK;
  ship.vy *= dragK;
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.x = Math.max(30, Math.min(WORLD_W - 30, ship.x));
  ship.y = Math.max(30, Math.min(WORLD_H - 30, ship.y));
  ship.flash = Math.max(0, ship.flash - dt * 2.4);
  state.bumpCooldown = Math.max(0, state.bumpCooldown - dt);

  // The star is not a place to be.
  const dStar = Math.hypot(ship.x - STAR.x, ship.y - STAR.y);
  if (dStar < STAR.radius + SHIP.radius + 26) {
    ship.hull -= 26 * dt;
    if (Math.random() < 0.3) logLine('⚠ Solar corona — hull heating fast. Veer away!');
  }

  // Asteroids drift, wrap at the chart edge, and punish a careless hull.
  for (const a of state.world.asteroids) {
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    a.angle += a.spin * dt;
    if (a.x < -40) a.x = WORLD_W + 40; if (a.x > WORLD_W + 40) a.x = -40;
    if (a.y < -40) a.y = WORLD_H + 40; if (a.y > WORLD_H + 40) a.y = -40;
    const d = Math.hypot(a.x - ship.x, a.y - ship.y);
    if (d < a.radius + SHIP.radius && state.bumpCooldown <= 0) {
      const speed = Math.hypot(ship.vx, ship.vy);
      const dmg = Math.min(24, 6 + speed * 0.05);
      ship.hull -= dmg;
      state.bumpCooldown = 0.8;
      ship.flash = 1;
      const nx = (ship.x - a.x) / (d || 1), ny = (ship.y - a.y) / (d || 1);
      ship.vx = nx * 130; ship.vy = ny * 130;
      logLine(`✖ Hull strike! A drifting rock cost ${Math.round(dmg)} hull.`);
      audio.bump();
      burst(ship.x, ship.y, '#e86a5a', 14);
    }
  }

  // Nebulae: drift inside one and the scoops drink hydrogen.
  for (const n of state.world.nebulae) {
    if (Math.hypot(n.x - ship.x, n.y - ship.y) < n.radius) {
      if (ship.fuel < SHIP.maxFuel) {
        ship.fuel = Math.min(SHIP.maxFuel, ship.fuel + 9 * dt);
        if (Math.random() < dt * 0.7) { logLine('≈ Ion scoop drinking — fuel rising.'); audio.scoop(); }
      }
    }
  }

  // Scanning: E / space, or click a world on screen.
  if (ev.scanPressed) tryScan(null);
  if (ev.click) {
    const wx = ev.click.x + state.cam.x, wy = ev.click.y + state.cam.y;
    const hit = state.world.planets.find((p) => !p.scanned && Math.hypot(p.x - wx, p.y - wy) < p.radius + 26);
    if (hit) {
      const d = Math.hypot(hit.x - ship.x, hit.y - ship.y) - hit.radius;
      if (d <= SCAN_RANGE) tryScan(hit);
      else logLine(`${hit.name} is ${Math.round(d)} m out — too far to scan. Fly closer.`);
    }
  }

  state.nearest = nearestUnscanned();

  // Particles fade.
  for (const pt of state.particles) {
    pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
  }
  state.particles = state.particles.filter((pt) => pt.life > 0);

  // Losing: the hull gives out, or the tanks run dry far from any nebula.
  if (ship.hull <= 0) {
    state.mode = 'lost';
    state.lostReason = 'The hull broke apart among the rocks.';
    audio.lose();
  } else if (ship.fuel <= 0 && Math.hypot(ship.vx, ship.vy) < 4) {
    state.mode = 'lost';
    state.lostReason = 'Tanks dry, the ship coasts to a stop and the Verge keeps its secrets.';
    audio.lose();
  }

  updateCamera(dt);
}

function updateCamera(dt) {
  const tx = Math.max(0, Math.min(WORLD_W - VIEW_W, state.ship.x - VIEW_W / 2));
  const ty = Math.max(0, Math.min(WORLD_H - VIEW_H, state.ship.y - VIEW_H / 2));
  const k = Math.min(1, dt * 5 + 0.2);
  state.cam.x += (tx - state.cam.x) * (state.mode === 'title' ? 1 : k);
  state.cam.y += (ty - state.cam.y) * (state.mode === 'title' ? 1 : k);
}

// Screenshot mode (?shot=start|play|end&seed=n): compose one deterministic
// frame with shots.js and draw it once — the maker's way of taking the
// entry's screenshots in a browser.
const shotName = params.get('shot');
if (shotName) {
  setupShot(state, shotName);
  document.getElementById('hint').style.display = 'none'; // the screenshot is the canvas alone
  drawWorld(ctx, state, 1.2);
  document.title = `Aether Drift — shot ${shotName}`;
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(dt, input.consume());
    drawWorld(ctx, state, now / 1000);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
