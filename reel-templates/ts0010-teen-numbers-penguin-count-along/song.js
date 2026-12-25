// THE SONG — ice-rink swing jazz 112 BPM: walking upright bass, swung ride cymbal, finger snaps on 2 & 4,
// Rhodes comping on the swung "and", a vibraphone that plays one rising note for every snowball that lands
// (the count is the melody). SFX palette = the rink: skate scrape, snowball plop, a glockenspiel "TEN!" chord,
// a wooden puzzle snap, skate ticks on the timer, an ice CRACK on TIME!, a rubber stamp thump.
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, r1, r2, turn, chordAt } = sc;
const mm = (n) => (typeof n === 'number' ? n : m(n));
const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const ride = bus(), snaps = bus(), bass = bus(), keys = bus(), vibes = bus(), fx = bus(), verb = bus(), dly = bus(), kit = bus();
const hz = (n) => 440 * Math.pow(2, (mm(n) - 69) / 12);
const SW = 2 / 3; // swung 8th position inside a beat

// ---------- the band ----------
const ROOT = { F6: 'F2', D7: 'D2', Gm7: 'G2', C7: 'C2', Bbmaj7: 'Bb1' };
const WALK = { F6: [0, 4, 7, 9], D7: [0, 4, 7, 6], Gm7: [0, 3, 7, 5], C7: [0, 4, 7, 4], Bbmaj7: [0, 4, 7, 9] };
const ridePing = (t, a = 1) => { ride.addMono(I.hat(true, 3), t, 0.12 * a); ride.addMono(I.bell(5100, 0.35, 3, 2.71), t, 0.08 * a); };
function band(b0, b1, { rideOn = true, snapOn = true, bassOn = true, keysOn = true } = {}) {
  for (let b = b0; b < b1; b++) {
    const c = chordAt(T(b, 0)); if (!c) continue;
    const name = Object.keys(ROOT).find((k) => mm(ROOT[k]) === mm(c.bass)) || 'F6';
    for (let bt = 0; bt < 4; bt++) {
      if (rideOn) { ridePing(T(b, bt), bt % 2 ? 0.8 : 1); if (bt % 2) ridePing(T(b, bt - 1 + SW), 0.55); }
      if (snapOn && bt % 2) { snaps.addMono(I.clap({ decay: 0.07, spread: 0.002, seed: 5 + bt }), T(b, bt), 0.42); verb.addMono(I.clap({ decay: 0.06 }), T(b, bt), 0.1); }
      if (bassOn) bass.addMono(I.bass(mm(c.bass) + WALK[name][bt], BEAT * 0.85, { bright: 0.6, sub: 0.8, seed: 9 + bt }), T(b, bt), 0.72);
    }
    if (keysOn) for (const [bt, d, g] of [[0, 0.5, 0.15], [1 + SW, 0.35, 0.17], [3 + SW, 0.3, 0.13]]) c.notes.forEach((n) => keys.addMono(I.epiano(mm(n) + 12, BEAT * d, { index: 1.3, decay: 0.9 }), T(b, bt), g));
    kit.addMono(I.kick({ punch: 0.7, tail: 0.18 }), T(b, 0), 0.35); kit.addMono(I.kick({ punch: 0.6, tail: 0.18 }), T(b, 2 + SW), 0.22);
  }
}
band(0, 1, { snapOn: false }); band(1, 5); band(5, 6, { keysOn: false }); band(6, 7, { rideOn: false });
band(7, 9); band(9, 10, { rideOn: false, snapOn: false, bassOn: false, keysOn: false });

// ---------- the rink SFX + vibes ----------
const vib = (n, t, g = 0.32, dec = 0.9) => { const f = hz(n); vibes.addMono(I.bell(f, dec, 0.9, 1), t, g); vibes.addMono(I.bell(f * 4, dec * 0.25, 0.5, 1), t, g * 0.12); dly.addMono(I.bell(f, dec * 0.6, 0.9, 1), t, g * 0.25); };
const plop = (t, g = 0.5) => { fx.addMono(I.thud(150, 0.07), t, g); fx.addMono(I.pop(900, 3), t, g * 0.5); fx.addMono(I.noiseSweep(0.08, 3000, 800, { q: 1 }), t, g * 0.3); };
const scrape = (t, len = 0.45, g = 0.16) => fx.addMono(I.noiseSweep(len, 6000, 1800, { q: 2.5, pink: true }), t, g);
const glock = (t, notes, g = 0.3) => notes.forEach((n) => { fx.addMono(I.bell(hz(n), 1.2, 2.4, 3.5), t, g); verb.addMono(I.bell(hz(n), 1), t, g * 0.35); });
const snap = (t) => { fx.addMono(I.woodTick(1.3), t, 0.9); fx.addMono(I.thwack(), t, 0.45); fx.addMono(I.thud(120, 0.06), t, 0.4); kit.addMono(I.kick({ punch: 1.4 }), t, 0.8); };

// hook: Pip skates in (scrape), skids to a stop on the question slam
scrape(0.02, 0.55, 0.2); scrape(ev.ask - 0.2, 0.22, 0.22);
kit.addMono(I.kick({ punch: 1.5 }), ev.ask, 0.95); fx.addMono(I.thwack(), ev.ask, 0.6); fx.addMono(I.crash(), ev.ask, 0.12);
glock(ev.ask, ['F5', 'A5', 'C6'], 0.22); fx.addMono(I.pop(1800), ev.pip, 0.35);
fx.addMono(I.noiseSweep(0.3, 800, 5000), ev.wipe1, 0.15);

// round 1: ten blue snowballs (rising vibes), TEN!, four red ones, snap
const UP10 = ['F4', 'G4', 'A4', 'C5', 'D5', 'F5', 'G5', 'A5', 'C6', 'D6'];
r1.tens.forEach((t, k) => { plop(t, 0.42); vib(UP10[k], t, 0.3); });
kit.addMono(I.kick({ punch: 1.6 }), r1.ten, 1); glock(r1.ten, ['F5', 'A5', 'C6', 'F6'], 0.3); fx.addMono(I.glass(4), r1.ten, 0.3);
const ONES = ['G5', 'A5', 'Bb5', 'C6', 'D6', 'E6', 'F6'];
r1.ones.forEach((t, k) => { plop(t, 0.45); vib(ONES[k], t, 0.32); });
snap(r1.snap); glock(r1.snap, ['C5', 'E5', 'G5', 'Bb5'], 0.18);
// round 2: FASTER! whole ten slides in (long scrape -> hit), seven red ones, snap
fx.addMono(I.whistle(0.35), r2.start - 0.1, 0.12); scrape(r2.ten - 0.35, 0.35, 0.22);
kit.addMono(I.kick({ punch: 1.6 }), r2.ten, 1); fx.addMono(I.thwack(), r2.ten, 0.5); glock(r2.ten, ['F5', 'A5', 'C6', 'F6'], 0.26);
r2.ones.forEach((t, k) => { plop(t, 0.42); vib(ONES[k], t, 0.3); });
snap(r2.snap); glock(r2.snap, ['F5', 'A5', 'C6', 'D6'], 0.2);
// your turn: skate ticks on the timer, the ice CRACKS on TIME!
fx.addMono(I.noiseSweep(0.45, 5000, 600, { q: 1 }), turn.start - 0.35, 0.18);
turn.ticks.forEach((t, k) => { fx.addMono(I.woodTick(0.9 + k * 0.12), t, 0.55); scrape(t, 0.3, 0.12); });
kit.addMono(I.kick({ punch: 1.7 }), turn.time, 1); fx.addMono(I.thwack(), turn.time, 0.7); fx.addMono(I.glass(9, { size: 1.3 }), turn.time, 0.45);
fx.addMono(I.subBoom(1.0, 70, 30), turn.time, 0.35); fx.addMono(I.scratch(0.2), turn.time + 0.04, 0.12);
fx.addMono(I.pop(2300), turn.comment, 0.42); fx.addMono(I.pop(2700), turn.tag, 0.36);
// product: pills skid in, stamp
scrape(ev.product - 0.3, 0.35, 0.2);
ev.pills.forEach((t, k) => { scrape(t - 0.12, 0.14, 0.12); fx.addMono(I.pop(1400 + k * 300), t, 0.38); });
kit.addMono(I.kick({ punch: 1.7 }), ev.stamp, 1); fx.addMono(I.thwack(), ev.stamp, 0.7); fx.addMono(I.thud(80, 0.12), ev.stamp, 0.6); glock(ev.stamp, ['Bb4', 'D5', 'F5', 'A5'], 0.24);
fx.addMono(I.pop(2000), ev.bio, 0.34);
// end: signature, held F6 chord on Rhodes + vibes
kit.addMono(I.kick({ punch: 1.4 }), ev.end, 0.9); fx.addMono(I.glass(12), ev.end, 0.4);
['F3', 'A3', 'C4', 'D4', 'F4'].forEach((n) => keys.addMono(I.epiano(mm(n), 1.8, { index: 1.3, decay: 1.6 }), ev.end, 0.22));
['A5', 'C6', 'F6'].forEach((n, k) => vib(n, ev.end + k * BEAT * 0.5, 0.28, 1.4));
fx.addMono(I.pop(1900), ev.endBio, 0.3);

const stems = { kit, ride, snaps, bass, keys, vibes, fx, verb: reverb(verb, { room: 0.6, damp: 0.4 }), dly: pingpong(dly, BEAT * 0.75, 0.3, 5000) };
const GAIN = { kit: 0.6, ride: 2.2, snaps: 2.6, bass: 0.5, keys: 1.5, vibes: 0.9, fx: 0.8, verb: 1, dly: 0.9 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 30);
for (const t of [ev.ask, r1.ten, r1.snap, r2.ten, r2.snap, turn.time, ev.stamp, ev.end]) MIX.gate(mix, t - BEAT * 0.14, t);
MIX.fadeOut(mix, DURATION - 0.8, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${M.lufs} LUFS)`);
