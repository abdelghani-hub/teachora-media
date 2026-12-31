// THE SONG — cozy cocoa bossa nova, 104 BPM: nylon-string guitar comping in bossa syncopation, a soft surdo-style
// kick, rim-click bossa clave (3-2), brushed shaker 8ths, a walking-ish root/fifth bass, warm e-piano chords, and a
// vibraphone that plays one rising note for every word tile that lands in its slot (building the sentence IS the
// melody). SFX palette = the kitchen table: wooden tile drops, magnetic clicks, small swishes, check chimes,
// marshmallow plops, a spoon clinking the mug (TIME!), a steam hiss, a rubber stamp.
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m, hook, r1, r2, turn, ev, chordAt } = sc;
const mm = (n) => (typeof n === 'number' ? n : m(n));
const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), perc = bus(), bass = bus(), gtr = bus(), keys = bus(), vibes = bus(), fx = bus(), verb = bus(), dly = bus();
const hz = (n) => 440 * Math.pow(2, (mm(n) - 69) / 12);
const vibe = (t, n, g = 0.3, d = 0.9) => { vibes.addMono(I.bell(hz(n), d, 0.7, 4), t, g); vibes.addMono(I.bell(hz(n) * 2, d * 0.4, 0.3, 3), t, g * 0.12); verb.addMono(I.bell(hz(n), d * 0.8, 0.6, 4), t, g * 0.35); dly.addMono(I.bell(hz(n), 0.4, 0.5, 4), t, g * 0.25); };

// ---------- the band ----------
const CLAVE = [0, 3, 6, 10, 13]; // 8th-note positions over 2 bars (bossa clave 3-2)
const GTR_A = [0, 1.5, 2.5], GTR_B = [0.5, 1.5, 2, 3]; // beats: two alternating comping bars
function band(b0, b1, { kick = true, clave = true, shk = true, bs = true, gt = true, ep = true } = {}) {
  for (let b = b0; b < b1; b++) {
    for (let bt = 0; bt < 4; bt += 0.5) {
      const c = chordAt(T(b, bt)); if (!c) continue;
      const t = T(b, bt);
      if (kick && (bt === 0 || bt === 2)) drums.addMono(I.kick({ punch: 0.6, tail: 0.22 }), t, bt === 0 ? 0.45 : 0.32);
      if (kick && (bt === 1.5 || bt === 3.5)) drums.addMono(I.kick({ punch: 0.4, tail: 0.15 }), t, 0.16);
      if (shk) perc.addMono(I.shaker(bt % 1 === 0 ? 0.9 : 0.55, 40 + bt * 2), t, 0.22);
      if (clave && CLAVE.includes((b % 2) * 8 + bt * 2)) perc.addMono(I.rim(1.25, 7 + b), t, 0.34);
      if (bs && (bt === 0 || bt === 2)) { const n = mm(c.bass) + 12 + (bt === 2 ? 7 : 0); bass.addMono(I.bass(n, BEAT * 1.6, { bright: 0.35, sub: 0.8 }), t, 0.5); }
      const pat = b % 2 ? GTR_B : GTR_A;
      if (gt && pat.includes(bt)) [mm(c.bass) + 24, ...c.notes.map(mm)].forEach((n, k) => gtr.addMono(I.guitar(n, BEAT * 0.45, { bright: 0.42, seed: 3 + k + b }), t + k * 0.012, k ? 0.2 : 0.16));
    }
    const c0 = chordAt(T(b, 0));
    if (ep && c0) c0.notes.forEach((n) => keys.addMono(I.epiano(mm(n) - 12, BEAT * 3.6, { index: 0.8, decay: 1.6 }), T(b, 0), 0.12));
  }
}
band(0, 1, { kick: false, bs: false }); band(1, 3); band(3, 5); band(5, 6, { gt: false }); band(6, 7, { gt: false, clave: false, shk: false });
band(7, 8); band(8, 9, { kick: false, clave: false });

// ---------- SFX ----------
const tok = (t, p = 1, g = 0.6) => { fx.addMono(I.woodTick(p), t, g); fx.addMono(I.thud(170 * p, 0.05), t, g * 0.7); };
const click = (t, p = 1, g = 0.55) => { fx.addMono(I.woodTick(1.7 * p), t, g); fx.addMono(I.rim(1.6 * p, 3), t, g * 0.6); drums.addMono(I.kick({ punch: 1.2, tail: 0.08 }), t, 0.35); };
const swish = (t, len = 0.22, g = 0.12) => fx.addMono(I.noiseSweep(len, 1200, 5200, { q: 1.3, pink: true }), t - len, g);
const chime = (t, notes, g = 0.25) => { notes.forEach((n, k) => vibe(t + k * 0.03, n, g, 1.3)); fx.addMono(I.ting(91), t, 0.22); drums.addMono(I.kick({ punch: 1.6 }), t, 0.75); };

// hook: four scrambled tiles drop on 8ths (a note each), the question lands with a chord stab + steam hiss
['E5', 'G5', 'B5', 'D6'].forEach((n, k) => { tok(hook.drops[k], 0.9 + k * 0.12, 0.65); vibe(hook.drops[k], n, 0.2, 0.6); });
drums.addMono(I.kick({ punch: 1.7 }), hook.ask, 0.95); fx.addMono(I.thwack(), hook.ask, 0.42);
['C4', 'E4', 'G4', 'B4'].forEach((n, k) => gtr.addMono(I.guitar(mm(n), 0.8, { bright: 0.6, seed: 60 + k }), hook.ask + k * 0.01, 0.3));
fx.addMono(I.noiseSweep(0.9, 5000, 7000, { q: 0.8, pink: false, shape: (x) => Math.min(1, x * 6) * (1 - x) }), hook.ask + 0.1, 0.05);
fx.addMono(I.pop(1700), hook.kids, 0.35);
// fog transition: soft steam whoosh
fx.addMono(I.noiseSweep(0.5, 600, 3000, { q: 0.7, pink: true }), T(1) - 0.5, 0.18);

// round 1: four tiles arc into their slots, one per beat: magnetic click + rising vibraphone
const UP1 = ['A4', 'C5', 'E5', 'G5'];
r1.hops.forEach((t, k) => { swish(t); click(t, 1 + k * 0.05); vibe(t, UP1[k], 0.34); });
vibe(r1.cap, 'C6', 0.22, 0.6); vibe(r1.dot, 'E6', 0.22, 0.6);
chime(r1.check, ['C5', 'E5', 'G5', 'B5']); fx.addMono(I.thwack(), r1.check, 0.35);
fx.addMono(I.pop(1500), r1.level, 0.3);
// cocoa pour transition: a low liquid glug sweep
fx.addMono(I.noiseSweep(0.45, 250, 900, { q: 2.5, pink: true }), T(3) - 0.45, 0.22);

// round 2: 2x speed, tiles hop on 8ths
const UP2 = ['B4', 'D5', 'E5', 'G5', 'B5'];
fx.addMono(I.pop(2100), r2.title, 0.35);
r2.hops.forEach((t, k) => { swish(t, 0.14, 0.09); click(t, 1.1 + k * 0.05, 0.5); vibe(t, UP2[k], 0.3, 0.6); });
chime(r2.check, ['A4', 'C#5', 'E5', 'G5']); fx.addMono(I.thwack(), r2.check, 0.35);
fx.addMono(I.pop(1500), r2.level, 0.3);
// row-slide transition: two whooshes
fx.addMono(I.noiseSweep(0.3, 900, 4000, { q: 1 }), T(5) - 0.32, 0.15); fx.addMono(I.noiseSweep(0.3, 4000, 900, { q: 1 }), T(5) - 0.18, 0.12);

// your turn: tiles drop on 16ths, question, marshmallow plops 3-2-1, spoon clink TIME!
fx.addMono(I.pop(2400), turn.start, 0.32);
turn.drops.forEach((t, k) => tok(t, 1.2 - k * 0.06, 0.5));
fx.addMono(I.pop(1800), turn.ask, 0.38);
turn.melts.forEach((t, k) => { fx.addMono(I.pop(420 - k * 40, 30 + k), t, 0.6); fx.addMono(I.thud(140 - k * 15, 0.12), t, 0.5); vibe(t, ['G4', 'F4', 'D4'][k], 0.22, 0.5); });
fx.addMono(I.ting(96), turn.time, 0.6); fx.addMono(I.glass(5), turn.time, 0.4); drums.addMono(I.kick({ punch: 1.8 }), turn.time, 0.9); vibe(turn.time, 'G5', 0.3, 1.2);
fx.addMono(I.pop(2300), turn.comment, 0.36); fx.addMono(I.pop(2700), turn.save, 0.32);
// polka-dot transition: little pops
for (let k = 0; k < 4; k++) fx.addMono(I.pop(1500 + k * 300, 50 + k), T(7) - 0.32 + k * 0.07, 0.14);

// product: pills pop, a little vibraphone tune, stamp
ev.pills.forEach((t, k) => { fx.addMono(I.pop(1400 + k * 250), t, 0.34); vibe(t, ['E5', 'G5', 'A5', 'B5'][k], 0.16, 0.5); });
drums.addMono(I.kick({ punch: 1.8 }), ev.stamp, 1); fx.addMono(I.thwack(), ev.stamp, 0.7); fx.addMono(I.thud(80, 0.12), ev.stamp, 0.6);
fx.addMono(I.pop(2000), ev.bio, 0.32);
fx.addMono(I.noiseSweep(0.3, 3000, 800, { q: 0.9 }), ev.end - 0.3, 0.13);

// end: signature, held Cmaj9 on guitar + vibes
drums.addMono(I.kick({ punch: 1.5 }), ev.end, 0.85); fx.addMono(I.glass(12), ev.end, 0.35);
['C3', 'G3', 'E4', 'B4', 'D5'].forEach((n, k) => gtr.addMono(I.guitar(mm(n), 1.6, { bright: 0.5, seed: 90 + k }), ev.end + k * 0.03, 0.24));
['G5', 'B5', 'D6'].forEach((n, k) => vibe(ev.end + k * BEAT * 0.5, n, 0.22, 1.2));
fx.addMono(I.pop(1900), ev.endBio, 0.3);

const stems = { drums, perc, bass, gtr, keys, vibes, fx, verb: reverb(verb, { room: 0.6, damp: 0.45 }), dly: pingpong(dly, BEAT * 0.75, 0.28, 4500) };
const GAIN = { drums: 0.55, perc: 1.6, bass: 0.45, gtr: 2.6, keys: 1.2, vibes: 0.8, fx: 0.85, verb: 1.1, dly: 0.7 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 30);
for (const t of [hook.drops[3], hook.ask, r1.hops[0], r1.check, r2.check, turn.time, ev.stamp, ev.end]) MIX.gate(mix, t - BEAT * 0.14, t);
MIX.fadeOut(mix, DURATION - 0.7, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${M.lufs} LUFS)`);
