// THE SONG — 100th-day marching band, 126 BPM in Bb: bass drum on every step, a snare cadence (16th rudiments,
// rim clicks), sousaphone oom-pah on 1 & 3, brass afterbeats on 2 & 4, a trumpet fanfare hook, and a bell lyre
// that plays one rising note for every marching ten (the count IS the melody). SFX palette = the parade: block
// drops (wood thunk), drum-major whistle, party-popper confetti cannons + crowd cheer, crown ding, big bass-drum
// countdown, the stop whistle, a rubber stamp.
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const U = require('./engine/util');
const sc = require('./score');
const { T, BEAT, DURATION, m, hook, r1, turn, ev, chordAt } = sc;
const mm = (n) => (typeof n === 'number' ? n : m(n));
const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), snare = bus(), tuba = bus(), horns = bus(), lead = bus(), lyre = bus(), fx = bus(), crowd = bus(), verb = bus(), dly = bus();
const hz = (n) => 440 * Math.pow(2, (mm(n) - 69) / 12);
const brass = (b, n, t, d, g, o = {}) => { const x = I.brassNote(mm(n), d, o); b.addStereo(x.L, x.R, t, g); };

// ---------- the band ----------
// snare cadence: 16th grid, 1 = hit, 2 = accent, 3 = rim click
const CAD = [2, 0, 1, 1, 3, 0, 1, 0, 2, 0, 1, 1, 3, 0, 1, 1];
function band(b0, b1, { snr = true, sou = true, after = true, bd = true } = {}) {
  for (let b = b0; b < b1; b++) {
    const c = chordAt(T(b, 0)); if (!c) continue;
    for (let bt = 0; bt < 4; bt++) {
      const t = T(b, bt);
      if (bd) { drums.addMono(I.tom(62, 0.32, 3 + bt), t, bt === 0 ? 0.75 : 0.5); drums.addMono(I.kick({ punch: 0.8, tail: 0.15 }), t, bt === 0 ? 0.35 : 0.2); }
      if (sou && bt % 2 === 0) { const n = mm(c.bass) + 12 + (bt === 2 ? 7 : 0); brass(tuba, n, t, BEAT * 0.7, 0.42, { bright: 0.45, seed: 3 + bt }); tuba.addMono(I.bass(n - 12, BEAT * 0.7, { bright: 0.3, sub: 0.9 }), t, 0.4); }
      if (after && bt % 2 === 1) c.notes.forEach((n, k) => brass(horns, mm(n), t, BEAT * 0.32, 0.12, { stab: true, seed: 20 + k, bright: 0.8 }));
    }
    if (snr) for (let k = 0; k < 16; k++) {
      const v = CAD[k]; if (!v) continue; const t = T(b, k / 4);
      if (v === 3) snare.addMono(I.rim(1.1, k), t, 0.35);
      else snare.addMono(I.snare({ tone: 0.7, snap: 1.3, decay: v === 2 ? 0.14 : 0.07, seed: 30 + k }), t, v === 2 ? 0.55 : 0.22);
    }
    if (b % 2 === 1) fx.addMono(I.crash(), T(b, 0), 0.06);
  }
}
band(0, 1, { snr: false, after: false }); band(1, 4); band(4, 5, { after: false }); band(5, 6, { snr: false }); band(6, 7, { snr: false, sou: false, after: false });
band(7, 9); band(9, 10, { snr: false, sou: false, after: false, bd: false });

// ---------- fanfare hook (trumpet) ----------
const fan = (bar, notes, g = 0.2) => notes.forEach(([n, b8, d8]) => { brass(lead, n, T(bar, b8 / 2), BEAT * 0.5 * d8 * 0.9, g, { bright: 1.1, seed: 50 + b8 }); dly.addMono(I.bell(hz(n), 0.2, 1.2, 1), T(bar, b8 / 2), g * 0.0); });
fan(0, [['F4', 0, 1], ['Bb4', 1, 1], ['D5', 2, 1], ['F5', 4, 2], ['D5', 6, 1], ['F5', 7, 1]], 0.16);
fan(7, [['F5', 0, 2], ['D5', 2, 1], ['Bb4', 3, 1], ['C5', 4, 1], ['D5', 5, 1], ['Eb5', 6, 1], ['F5', 7, 1]]);
fan(8, [['G5', 0, 2], ['F5', 2, 1], ['Eb5', 3, 1], ['D5', 4, 2], ['C5', 6, 2]]);

// ---------- the parade SFX ----------
const ding = (t, notes, g = 0.3) => notes.forEach((n) => { lyre.addMono(I.bell(hz(n), 1.1, 2.4, 3.5), t, g); verb.addMono(I.bell(hz(n), 0.9), t, g * 0.3); });
const thunk = (t, p = 1, g = 0.7) => { fx.addMono(I.woodTick(p), t, g); fx.addMono(I.thud(120 * p, 0.08), t, g * 0.8); drums.addMono(I.kick({ punch: 1.4 }), t, 0.7); };
const cheer = (t, len = 1.6, g = 0.2) => {
  for (let k = 0; k < 4; k++) crowd.addMono(I.noiseSweep(len, 900 + k * 500, 1500 + k * 700, { q: 3, pink: true, seed: 60 + k, shape: (x) => Math.min(1, x * 8) * (1 - x) }), t + k * 0.02, g);
  const r = U.mulberry32(7); for (let k = 0; k < 26; k++) crowd.addMono(I.clap({ decay: 0.05, seed: 70 + k, spread: 0.003 }), t + 0.08 + r() * (len - 0.3), 0.12);
};
const popper = (t, g = 0.6) => { fx.addMono(I.pop(1300, 41), t, g); fx.addMono(I.noiseSweep(0.5, 6000, 2500, { q: 0.8, pink: true }), t + 0.01, g * 0.3); };

// hook: whistle, three blocks thunk down, the question slams, "by TENS" stab
fx.addMono(I.whistle(0.25), 0.0, 0.18);
hook.blocks.forEach((t, k) => { thunk(t, 0.9 + k * 0.2, 0.75); ding(t, [['Bb4', 'D5', 'F5'][k]], 0.2); });
drums.addMono(I.kick({ punch: 1.7 }), hook.ask, 1); fx.addMono(I.crash(), hook.ask, 0.3); fx.addMono(I.thwack(), hook.ask, 0.5);
hook.blocks.forEach(() => 0); brass(lead, 'Bb4', hook.ask, BEAT * 0.4, 0.2, { stab: true }); brass(lead, 'D5', hook.ask, BEAT * 0.4, 0.16, { stab: true });
fx.addMono(I.pop(2100), hook.tens, 0.4);
fx.addMono(I.noiseSweep(0.32, 700, 5200), T(1) - 0.6, 0.16);

// round 1: ten marching rods, a rising bell-lyre note on each arrival, 100! with confetti + cheer + crown ding
const UP = ['Bb4', 'C5', 'D5', 'Eb5', 'F5', 'G5', 'A5', 'Bb5', 'C6', 'D6'];
r1.rods.forEach((t, k) => { ding(t, [UP[k]], 0.36); fx.addMono(I.thud(140, 0.05), t, 0.45); });
drums.addMono(I.kick({ punch: 1.8 }), r1.rods[0], 0.9); fx.addMono(I.thwack(), r1.rods[0], 0.35);
drums.addMono(I.kick({ punch: 1.8 }), r1.hundred, 1); fx.addMono(I.crash(), r1.hundred, 0.35); popper(r1.hundred, 0.7); popper(r1.hundred + 0.03, 0.5);
['Bb4', 'D5', 'F5', 'Bb5'].forEach((n) => brass(lead, n, r1.hundred, BEAT * 1.3, 0.14, { bright: 1.2 }));
cheer(r1.hundred + 0.05, 1.5, 0.16); ding(r1.crown, ['F6', 'Bb6'], 0.22);
// curtains (barn doors) swish
fx.addMono(I.noiseSweep(0.3, 4000, 900, { q: 1 }), T(4) - 0.3, 0.16);

// your turn: seven rods stomp in on 8ths, question, BIG bass-drum countdown, stop whistle
turn.rods.forEach((t, k) => { fx.addMono(I.thud(110 + k * 8, 0.06), t, 0.5); snare.addMono(I.rim(1 + k * 0.05, k), t, 0.25); });
fx.addMono(I.pop(1800), turn.ask, 0.4);
turn.counts.forEach((t, k) => { drums.addMono(I.timpani(mm('Bb1') + k * 2), t, 0.6); drums.addMono(I.tom(55, 0.5, 9 + k), t, 0.9); drums.addMono(I.kick({ punch: 1.4 }), t, 0.6); });
fx.addMono(I.whistle(0.4), turn.whistle, 0.55); fx.addMono(I.crash(), turn.whistle, 0.25); drums.addMono(I.kick({ punch: 1.8 }), turn.whistle, 0.9);
fx.addMono(I.pop(2300), turn.comment, 0.42); fx.addMono(I.pop(2700), turn.tag, 0.36);
// checkerboard flips
for (let k = 0; k < 4; k++) fx.addMono(I.paperFwip(1 + k * 0.1, k), T(7) - 0.3 + k * 0.07, 0.15);

// product: pills pop, stamp
ev.pills.forEach((t, k) => fx.addMono(I.pop(1400 + k * 250), t, 0.36));
drums.addMono(I.kick({ punch: 1.8 }), ev.stamp, 1); fx.addMono(I.thwack(), ev.stamp, 0.7); fx.addMono(I.thud(80, 0.12), ev.stamp, 0.6); ding(ev.stamp, ['Bb4', 'D5', 'F5'], 0.22);
fx.addMono(I.pop(2000), ev.bio, 0.34);
fx.addMono(I.noiseSweep(0.3, 900, 4800), T(9) - 0.3, 0.14);

// end: signature, held Bb chord on horns + lyre
drums.addMono(I.kick({ punch: 1.5 }), ev.end, 0.9); fx.addMono(I.glass(12), ev.end, 0.35); fx.addMono(I.crash(), ev.end, 0.18);
['Bb3', 'D4', 'F4', 'Bb4'].forEach((n, k) => brass(horns, n, ev.end, 1.4, 0.13, { seed: 80 + k, bright: 0.9 }));
['D6', 'F6', 'Bb6'].forEach((n, k) => ding(ev.end + k * BEAT * 0.5, [n], 0.22));
fx.addMono(I.pop(1900), ev.endBio, 0.3);

const stems = { drums, snare, tuba, horns, lead, lyre, fx, crowd, verb: reverb(verb, { room: 0.6, damp: 0.4 }), dly: pingpong(dly, BEAT * 0.75, 0.3, 5000) };
const GAIN = { drums: 0.45, snare: 1.3, tuba: 0.9, horns: 3, lead: 2.3, lyre: 0.85, fx: 0.85, crowd: 3, verb: 1.2, dly: 0.8 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 30);
for (const t of [hook.blocks[2], hook.ask, r1.rods[0], r1.hundred, turn.whistle, ev.stamp, ev.end]) MIX.gate(mix, t - BEAT * 0.14, t);
MIX.fadeOut(mix, DURATION - 0.7, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${M.lufs} LUFS)`);
