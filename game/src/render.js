// Aether Drift — all drawing. Canvas 2D, layered back to front:
// parallax stars, nebulae, the star, worlds, rocks, the ship, then the HUD
// (resource bars, chart progress, discovery log and a star-chart minimap).

import { VIEW_W, VIEW_H, WORLD_W, WORLD_H, STAR, SCAN_RANGE } from './config.js';

const FONT = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';

function bar(ctx, x, y, w, h, frac, fill, label, value) {
  ctx.fillStyle = 'rgba(8, 14, 30, 0.78)';
  ctx.fillRect(x - 4, y - 16, w + 8, h + 22);
  ctx.fillStyle = '#8fb4e8';
  ctx.font = `600 11px ${FONT}`;
  ctx.fillText(label, x, y - 5);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, Math.max(0, Math.min(1, frac)) * w, h);
  ctx.fillStyle = '#eaf3ff';
  ctx.font = `700 11px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText(value, x + w, y - 5);
  ctx.textAlign = 'left';
}

export function drawWorld(ctx, state, t) {
  const { world, ship, cam } = state;
  ctx.fillStyle = '#050914';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Parallax starfield: far stars crawl, near stars keep pace with the ship.
  for (const s of world.stars) {
    const sx = s.x - cam.x * s.depth;
    const sy = s.y - cam.y * s.depth;
    if (sx < -4 || sy < -4 || sx > VIEW_W + 4 || sy > VIEW_H + 4) continue;
    const tw = 0.55 + 0.45 * Math.sin(t * 1.7 + s.twinkle);
    ctx.globalAlpha = tw * (0.35 + s.depth * 0.6);
    ctx.fillStyle = '#dbe9ff';
    ctx.fillRect(sx, sy, s.size, s.size);
  }
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.translate(-cam.x, -cam.y);

  // Nebulae: soft ion clouds you can scoop fuel from.
  for (const n of world.nebulae) {
    const g = ctx.createRadialGradient(n.x, n.y, 10, n.x, n.y, n.radius);
    g.addColorStop(0, n.hue + '55');
    g.addColorStop(0.6, n.hue + '26');
    g.addColorStop(1, n.hue + '00');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // The star, with a breathing corona.
  const corona = STAR.corona * (1 + 0.05 * Math.sin(t * 0.9));
  const sg = ctx.createRadialGradient(STAR.x, STAR.y, STAR.radius * 0.4, STAR.x, STAR.y, corona);
  sg.addColorStop(0, 'rgba(255, 236, 170, 0.95)');
  sg.addColorStop(0.35, 'rgba(255, 196, 92, 0.55)');
  sg.addColorStop(1, 'rgba(255, 150, 60, 0)');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(STAR.x, STAR.y, corona, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(STAR.x, STAR.y, STAR.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffedb0';
  ctx.beginPath();
  ctx.arc(STAR.x - 18, STAR.y - 14, STAR.radius * 0.62, 0, Math.PI * 2);
  ctx.fill();

  // Worlds: shaded spheres with bands and craters; a ring for Halo Verge;
  // a pulsing marker until scanned, a gold tick once charted.
  for (const p of world.planets) {
    if (p.ring) {
      ctx.strokeStyle = 'rgba(232, 214, 150, 0.75)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.radius * 1.85, p.radius * 0.52, -0.35, 0, Math.PI * 2);
      ctx.stroke();
    }
    const pg = ctx.createRadialGradient(p.x - p.radius * 0.4, p.y - p.radius * 0.4, p.radius * 0.2, p.x, p.y, p.radius);
    pg.addColorStop(0, p.color);
    pg.addColorStop(1, p.deep);
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#ffffff';
    for (const b of p.bands) ctx.fillRect(p.x - p.radius, p.y + b * p.radius - 3, p.radius * 2, 6);
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = '#10203a';
    for (const c of p.craters) {
      ctx.beginPath();
      ctx.arc(p.x + c.dx * p.radius, p.y + c.dy * p.radius, c.r * p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.font = `700 17px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = p.scanned ? '#ffd76a' : '#eaf3ff';
    ctx.fillText(p.scanned ? `✓ ${p.name}` : p.name, p.x, p.y - p.radius - 16);
    if (!p.scanned) {
      const pulse = 1 + 0.16 * Math.sin(t * 2.4 + p.pulse);
      ctx.strokeStyle = 'rgba(140, 200, 255, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, (p.radius + 14) * pulse, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.textAlign = 'left';
  }

  // Asteroids: jagged grey rocks.
  for (const a of world.asteroids) {
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.angle);
    ctx.fillStyle = '#8d94a6';
    ctx.beginPath();
    for (let i = 0; i < a.jag.length; i++) {
      const ang = (i / a.jag.length) * Math.PI * 2;
      const r = a.radius * a.jag[i];
      if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
      else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6d7484';
    ctx.beginPath();
    ctx.arc(-a.radius * 0.25, -a.radius * 0.2, a.radius * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Scan range ring around the ship, so a scan "answers" visually.
  if (state.mode === 'play') {
    ctx.strokeStyle = 'rgba(110, 190, 255, 0.28)';
    ctx.setLineDash([8, 10]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(ship.x, ship.y, SCAN_RANGE, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Exhaust particles.
  for (const pt of state.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  drawShip(ctx, ship, state, t);
  ctx.restore();

  if (state.mode !== 'title') drawHud(ctx, state, t);
  if (state.mode === 'title') drawTitle(ctx, state, t);
  if (state.mode === 'won') drawEndCard(ctx, state, 'THE VERGE IS CHARTED', '#ffd76a',
    `All seven worlds scanned. Score ${state.score} · Data cores ${state.cores}`,
    'Every world on the chart is yours. Press R to fly it again.');
  if (state.mode === 'lost') drawEndCard(ctx, state, 'THE DRIFT TAKES THE SHIP', '#e86a5a',
    `Worlds charted ${state.charted}/7 · Score ${state.score}`,
    state.lostReason + ' Press R to launch a new ship.');
}

function drawShip(ctx, ship, state, t) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  if (state.thrustVisual > 0) {
    const flick = 16 + Math.random() * 12 * state.thrustVisual;
    const fg = ctx.createLinearGradient(-14, 0, -14 - flick, 0);
    fg.addColorStop(0, 'rgba(255, 220, 130, 0.95)');
    fg.addColorStop(1, 'rgba(255, 120, 40, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-13, -6);
    ctx.lineTo(-14 - flick, 0);
    ctx.lineTo(-13, 6);
    ctx.closePath();
    ctx.fill();
  }
  // Hull: a clean arrow silhouette with a lit canopy — recognisable at a glance.
  ctx.fillStyle = '#dfe9f7';
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-8, -11);
  ctx.lineTo(-14, -5);
  ctx.lineTo(-14, 5);
  ctx.lineTo(-8, 11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3d6fe8';
  ctx.beginPath();
  ctx.arc(6, 0, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e86a5a';
  ctx.fillRect(-13, -11, 5, 4);
  ctx.fillRect(-13, 7, 5, 4);
  ctx.restore();
  if (ship.flash > 0) {
    ctx.strokeStyle = `rgba(255, 90, 70, ${ship.flash})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ship.x, ship.y, 26, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawHud(ctx, state, t) {
  const { ship } = state;
  bar(ctx, 18, 34, 210, 12, ship.fuel / 100, ship.fuel < 25 ? '#e86a5a' : '#4fc3e8', 'FUEL', `${Math.ceil(ship.fuel)}`);
  bar(ctx, 18, 78, 210, 12, ship.hull / 100, ship.hull < 30 ? '#e86a5a' : '#57d977', 'HULL', `${Math.ceil(ship.hull)}`);

  ctx.fillStyle = 'rgba(8, 14, 30, 0.78)';
  ctx.fillRect(252, 14, 300, 42);
  ctx.fillStyle = '#eaf3ff';
  ctx.font = `700 16px ${FONT}`;
  ctx.fillText(`WORLDS CHARTED  ${state.charted} / 7`, 264, 33);
  ctx.fillStyle = '#ffd76a';
  ctx.font = `600 13px ${FONT}`;
  ctx.fillText(`◆ DATA CORES ${state.cores}    SCORE ${state.score}`, 264, 51);

  // Nearest unscanned world: the compass line that makes a route a decision.
  const next = state.nearest;
  if (next && state.mode === 'play') {
    ctx.fillStyle = 'rgba(8, 14, 30, 0.78)';
    ctx.fillRect(252, 62, 300, 26);
    ctx.fillStyle = '#8fd0ff';
    ctx.font = `600 13px ${FONT}`;
    ctx.fillText(`➤ NEAREST UNSCANNED: ${next.name} — ${Math.round(next.dist)} m  (E to scan in range)`, 264, 80);
  }

  drawLog(ctx, state);
  drawMinimap(ctx, state, t);
}

function drawLog(ctx, state) {
  const lines = state.log.slice(-6);
  const h = 30 + lines.length * 19;
  ctx.fillStyle = 'rgba(8, 14, 30, 0.78)';
  ctx.fillRect(14, VIEW_H - h - 12, 520, h);
  ctx.fillStyle = '#ffd76a';
  ctx.font = `700 12px ${FONT}`;
  ctx.fillText('DISCOVERY LOG', 26, VIEW_H - h + 8);
  ctx.font = `13px ${FONT}`;
  lines.forEach((line, i) => {
    ctx.fillStyle = i === lines.length - 1 ? '#eaf3ff' : '#9db6da';
    ctx.fillText(line, 26, VIEW_H - h + 30 + i * 19);
  });
}

function drawMinimap(ctx, state, t) {
  const w = 196, h = 140, x = VIEW_W - w - 16, y = 16;
  ctx.fillStyle = 'rgba(8, 14, 30, 0.82)';
  ctx.fillRect(x - 4, y - 4, w + 8, h + 22);
  ctx.fillStyle = '#8fb4e8';
  ctx.font = `600 11px ${FONT}`;
  ctx.fillText('STAR CHART — THE KEPLER VERGE', x, y - 8 + 12);
  const sx = (wx) => x + (wx / WORLD_W) * w;
  const sy = (wy) => y + 14 + (wy / WORLD_H) * (h - 14);
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(sx(STAR.x), sy(STAR.y), 4, 0, Math.PI * 2);
  ctx.fill();
  for (const p of state.world.planets) {
    ctx.fillStyle = p.scanned ? '#ffd76a' : p.color;
    ctx.beginPath();
    ctx.arc(sx(p.x), sy(p.y), 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  const blink = 0.5 + 0.5 * Math.sin(t * 5);
  ctx.fillStyle = `rgba(255,255,255,${0.5 + blink * 0.5})`;
  ctx.beginPath();
  ctx.arc(sx(state.ship.x), sy(state.ship.y), 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawTitle(ctx, state, t) {
  ctx.fillStyle = 'rgba(3, 6, 16, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.font = `800 64px ${FONT}`;
  ctx.fillText('AETHER DRIFT', VIEW_W / 2, 268);
  ctx.fillStyle = '#8fd0ff';
  ctx.font = `600 24px ${FONT}`;
  ctx.fillText('Chart the Kepler Verge', VIEW_W / 2, 308);
  ctx.fillStyle = '#eaf3ff';
  ctx.font = `17px ${FONT}`;
  const lines = [
    'Seven worlds circle one star. Fly to each, get close, and SCAN it (E or click).',
    'Thrust burns fuel — scoop ion nebulae to refuel, mind the asteroids, watch your hull.',
    'Every world hides a discovery, and some give fuel, plating or data cores back.',
    'Chart all seven before the drift takes your ship.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, VIEW_W / 2, 366 + i * 27));
  ctx.fillStyle = `rgba(255, 215, 106, ${0.65 + 0.35 * Math.sin(t * 3)})`;
  ctx.font = `700 21px ${FONT}`;
  ctx.fillText('PRESS ANY KEY TO LAUNCH', VIEW_W / 2, 522);
  ctx.fillStyle = '#7e97c4';
  ctx.font = `14px ${FONT}`;
  ctx.fillText('W A S D / arrows — fly · SHIFT — boost · E — scan · R — restart', VIEW_W / 2, 556);
  ctx.textAlign = 'left';
}

function drawEndCard(ctx, state, title, color, line1, line2) {
  ctx.fillStyle = 'rgba(3, 6, 16, 0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.font = `800 46px ${FONT}`;
  ctx.fillText(title, VIEW_W / 2, 330);
  ctx.fillStyle = '#eaf3ff';
  ctx.font = `19px ${FONT}`;
  ctx.fillText(line1, VIEW_W / 2, 384);
  ctx.font = `16px ${FONT}`;
  ctx.fillStyle = '#9db6da';
  ctx.fillText(line2, VIEW_W / 2, 418);
  ctx.textAlign = 'left';
}
