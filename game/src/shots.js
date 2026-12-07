// Aether Drift — screenshot scenes. With ?shot=<name> the game composes one
// deterministic frame instead of running: start (the title over the star
// system), play (mid-run beside an unscanned world, log entries showing),
// end (the chart complete). These are the maker's renders for screenshots/.

export function setupShot(state, name) {
  const { world, ship } = state;
  const sylva = world.planets[0];
  const cinder = world.planets[1];

  if (name === 'start') {
    state.mode = 'title';
    ship.x = sylva.x - 260;
    ship.y = sylva.y + 150;
    ship.angle = -0.5;
    state.cam.x = Math.max(0, ship.x - 640);
    state.cam.y = Math.max(0, ship.y - 400);
    return;
  }

  if (name === 'play') {
    state.mode = 'play';
    sylva.scanned = true;
    cinder.scanned = true;
    state.charted = 2;
    state.cores = 5;
    state.score = 350;
    ship.fuel = 64;
    ship.hull = 82;
    ship.x = world.planets[2].x - 215; // closing on Pelagia, inside scan range
    ship.y = world.planets[2].y + 96;
    ship.angle = 0.45;
    state.thrustVisual = 1.2;
    state.log = [
      'Charting run begun. Seven worlds await their first scan.',
      '◈ Sylva Prime: Canopy seas and breathable air. A garden world, unclaimed.',
      '  +18 fuel siphoned from its skimming tanker wreck.',
      '◈ Cinderfall: Glass dunes over a buried arcology. Its beacon still pulses.',
      '  +25 hull patched with arcology plate.',
      'Closing on Pelagia — scan range in 40 m…',
    ];
    state.nearest = { ...world.planets[2], dist: 168 };
    state.cam.x = Math.max(0, ship.x - 430); // off-centre: keeps the ringed world clear of the HUD
    state.cam.y = Math.max(0, ship.y - 400);
    for (let i = 0; i < 16; i++) {
      state.particles.push({
        x: ship.x - 20 - i * 7, y: ship.y + 8 + Math.sin(i) * 3,
        vx: 0, vy: 0, life: 0.9 - i * 0.04, maxLife: 0.9, size: 2.6, color: '#ffb35c',
      });
    }
    return;
  }

  // end: the whole chart gold, the win card over the star.
  state.mode = 'won';
  for (const p of world.planets) p.scanned = true;
  state.charted = 7;
  state.cores = 13;
  state.score = 1042;
  ship.fuel = 41;
  ship.hull = 76;
  ship.x = world.planets[6].x - 190;
  ship.y = world.planets[6].y + 130;
  ship.angle = -0.9;
  state.log = [
    '◈ Whitetomb: A cryovolcano field over a warm, dark, inhabited-looking sea.',
    '◈ Amaranth: Violet jungles breathing spores of light. The last world on the chart.',
    '  +2 data cores — the Verge is fully charted!',
  ];
  state.cam.x = Math.max(0, ship.x - 640);
  state.cam.y = Math.max(0, ship.y - 400);
}
