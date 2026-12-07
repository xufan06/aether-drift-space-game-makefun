// Aether Drift — tiny WebAudio synth. No audio files: every sound is an
// oscillator the game generates, so the entry stays fully offline.

export function createAudio() {
  let ctx = null;
  const ensure = () => {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  };

  const blip = (freq, dur, type = 'sine', gain = 0.06, slide = 0) => {
    const ac = ensure();
    if (!ac) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur);
  };

  return {
    unlock: ensure,
    scan: () => { blip(660, 0.12, 'sine', 0.05); setTimeout(() => blip(990, 0.18, 'sine', 0.05), 90); },
    discovery: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, 0.22, 'triangle', 0.06), i * 85)); },
    bump: () => blip(140, 0.16, 'sawtooth', 0.07, -70),
    scoop: () => blip(320, 0.3, 'sine', 0.04, 260),
    win: () => { [392, 523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => blip(f, 0.3, 'triangle', 0.06), i * 110)); },
    lose: () => blip(220, 0.7, 'sawtooth', 0.05, -160),
  };
}
