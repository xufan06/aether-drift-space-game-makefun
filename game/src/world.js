// Aether Drift — builds the Kepler Verge from a seed:
// seven worlds on wide orbits, drifting asteroids, fuel-scoop nebulae and
// three depths of background stars. Pure data; rendering lives in render.js.

import { WORLD_W, WORLD_H, STAR, PLANET_KINDS, ASTEROID_COUNT, NEBULA_COUNT, STAR_COUNT } from './config.js';
import { mulberry32, range } from './random.js';

export function buildWorld(seed) {
  const rng = mulberry32(seed);

  // Worlds sit on a ring of orbits around the star, spaced so a route
  // between neighbours is always a real decision about fuel.
  const planets = PLANET_KINDS.map((def, i) => {
    const angle = (i / PLANET_KINDS.length) * Math.PI * 2 + range(rng, -0.22, 0.22);
    const orbit = 480 + i * 195 + range(rng, -50, 50);
    return {
      ...def,
      id: i,
      x: STAR.x + Math.cos(angle) * orbit,
      y: STAR.y + Math.sin(angle) * orbit * 0.82,
      radius: range(rng, 40, 58),
      scanned: false,
      pulse: range(rng, 0, Math.PI * 2),
      craters: Array.from({ length: 5 }, () => ({
        dx: range(rng, -0.55, 0.55), dy: range(rng, -0.55, 0.55), r: range(rng, 0.1, 0.24),
      })),
      bands: Array.from({ length: 3 }, () => range(rng, -0.6, 0.6)),
    };
  });

  const asteroids = Array.from({ length: ASTEROID_COUNT }, () => ({
    x: range(rng, 120, WORLD_W - 120),
    y: range(rng, 120, WORLD_H - 120),
    vx: range(rng, -16, 16),
    vy: range(rng, -16, 16),
    radius: range(rng, 9, 24),
    spin: range(rng, -1.2, 1.2),
    angle: range(rng, 0, Math.PI * 2),
    jag: Array.from({ length: 8 }, () => range(rng, 0.72, 1.18)),
  }));

  const nebulae = Array.from({ length: NEBULA_COUNT }, (_, i) => ({
    x: range(rng, 300, WORLD_W - 300),
    y: range(rng, 300, WORLD_H - 300),
    radius: range(rng, 150, 230),
    hue: ['#3d6fe8', '#8a4fe8', '#2fbfae', '#e86ab0', '#4f8ae8'][i % 5],
    drift: range(rng, 0, Math.PI * 2),
  }));

  const stars = Array.from({ length: STAR_COUNT }, () => ({
    x: range(rng, 0, WORLD_W),
    y: range(rng, 0, WORLD_H),
    depth: [0.25, 0.55, 1][Math.floor(rng() * 3)],
    size: range(rng, 0.7, 2.1),
    twinkle: range(rng, 0, Math.PI * 2),
  }));

  return { seed, planets, asteroids, nebulae, stars };
}

// The spawn point: a quiet berth on the inner orbit, facing the star.
export function spawnPoint() {
  return { x: STAR.x, y: STAR.y - 330, angle: Math.PI };
}
