// Aether Drift — tuning and the catalogue of the Kepler Verge.
// Every number the game balances on lives here, in one place.

export const VIEW_W = 1280;
export const VIEW_H = 800;

// The chart is one big star system; the camera follows the ship across it.
export const WORLD_W = 4200;
export const WORLD_H = 3000;

export const SHIP = {
  thrust: 260,          // px / s^2 of main-engine acceleration
  boostMultiplier: 2.1,  // shift-boost multiplies thrust, and the fuel bill
  turnRate: 3.4,         // radians / s the nose can swing
  drag: 0.12,            // gentle space drag so drift stays readable
  radius: 13,
  maxHull: 100,
  maxFuel: 100,
  fuelPerSecond: 2.6,    // cruising burn
  boostFuelPerSecond: 7.5,
  scanFuelCost: 3,
};

export const STAR = { x: WORLD_W / 2, y: WORLD_H / 2, radius: 92, corona: 190 };

// The seven worlds of the Verge. Each hides one discovery: fly close, scan it
// (E or click), and the log records what the scan finds. Scanning every world
// completes the chart and wins the run; some worlds also give something back.
export const PLANET_KINDS = [
  { kind: 'verdant',  name: 'Sylva Prime',   color: '#57d977', deep: '#1d7a44', ring: false,
    find: 'Canopy seas and breathable air. A garden world, unclaimed.',
    gift: 'fuel', giftText: '+18 fuel siphoned from its skimming tanker wreck' },
  { kind: 'desert',   name: 'Cinderfall',    color: '#e8a558', deep: '#9c5a24', ring: false,
    find: 'Glass dunes over a buried arcology. Its beacon still pulses.',
    gift: 'hull', giftText: '+25 hull patched with arcology plate' },
  { kind: 'ocean',    name: 'Pelagia',       color: '#4fa8e8', deep: '#1c4f8a', ring: false,
    find: 'A world-ocean 40 km deep. Something vast moved below the swell.',
    gift: 'fuel', giftText: '+18 fuel refined from its hydrogen shoals' },
  { kind: 'ringed',   name: 'Halo Verge',    color: '#d8c98a', deep: '#8a7a3d', ring: true,
    find: 'A ring of shepherd moons herding a frozen giant. Textbook-perfect.',
    gift: 'data', giftText: '+2 data cores charted from the ring plane' },
  { kind: 'crimson',  name: 'Rustmother',    color: '#e86a5a', deep: '#8a2c20', ring: false,
    find: 'Iron storms, red lightning — and an ore seam rich enough to retire on.',
    gift: 'data', giftText: '+2 data cores sold to the assay satellite' },
  { kind: 'frozen',   name: 'Whitetomb',     color: '#cfe8f5', deep: '#6f9ab5', ring: false,
    find: 'A cryovolcano field over a warm, dark, inhabited-looking sea.',
    gift: 'hull', giftText: '+25 hull sealed with cryo-resin' },
  { kind: 'violet',   name: 'Amaranth',      color: '#b48ae8', deep: '#5d3494', ring: false,
    find: 'Violet jungles breathing spores of light. The last world on the chart.',
    gift: 'data', giftText: '+2 data cores — the Verge is fully charted!' },
];

export const ASTEROID_COUNT = 46;   // drifting rocks: bump them and the hull pays
export const NEBULA_COUNT = 5;       // ion clouds: drift through one to scoop fuel
export const STAR_COUNT = 340;       // background stars, three parallax depths

export const SCAN_RANGE = 190;       // how close a world must be to scan it
export const WIN_SCORE_PER_WORLD = 100;
