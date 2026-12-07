// Aether Drift — keyboard and mouse input.
// Keys are held-state (thrust is continuous); clicks and scan presses are
// one-shot events the game loop consumes.

export function createInput(canvas) {
  const held = new Set();
  const events = { scanPressed: false, restartPressed: false, anyPressed: false, click: null };

  const down = (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (!held.has(k)) events.anyPressed = true;
    held.add(k);
    if (k === 'e' || k === ' ') events.scanPressed = true;
    if (k === 'r') events.restartPressed = true;
  };
  const up = (e) => held.delete(e.key.toLowerCase());

  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    events.click = {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
    events.anyPressed = true;
  });

  return {
    held,
    events,
    thrusting: () => held.has('w') || held.has('arrowup'),
    braking: () => held.has('s') || held.has('arrowdown'),
    turning: () => (held.has('a') || held.has('arrowleft') ? -1 : 0) + (held.has('d') || held.has('arrowright') ? 1 : 0),
    boosting: () => held.has('shift'),
    consume() {
      const out = { ...events, click: events.click };
      events.scanPressed = false;
      events.restartPressed = false;
      events.anyPressed = false;
      events.click = null;
      return out;
    },
  };
}
