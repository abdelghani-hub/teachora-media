// THE SONG — snowy lo-fi 90 BPM: swung e-piano chords, music-box melody, sleigh-bell shaker,
// melting music-box countdown, snowball whoosh + poof, wooden clothespin snap + glass ting -> out/music.wav
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const Genre = require('./engine/audio/genres');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock } = sc;
const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), keys = bus(), lead = bus(), bells = bus(), fx = bus(), verb = bus(), dly = bus();
const buses = { drums, bass, keys };
const play = (from, to, o = {}) => Genre.play('lofi', { clock, from, to, chordAt: sc.chordAt, buses, ...o });
play(0, 1); play(1, 2, { drums: false, gain: 0.6 }); play(2, 3);
play(3, 4, { drums: false, gain: 0.7 }); play(4, 5); play(5, 6, { drums: false, gain: 0.6 }); play(6, 8);

// sleigh bells: shaker 16ths + a tiny high bell on the off-beats (only where the groove plays)
const sleigh = (b0, b1) => { for (let b = b0; b < b1; b++) for (let s = 0; s < 16; s++) { const t = T(b, s / 4); bells.addMono(I.shaker(s % 4 === 0 ? 1 : 0.6, 8 + s), t, 0.16); if (s % 4 === 2) bells.addMono(I.bell(2600 + (s % 8) * 40, 0.05, 1.8, 2.76), t, 0.05); } };
sleigh(0, 1); sleigh(2, 3); sleigh(4, 5); sleigh(6, 8);

// music-box melody (the questions rise, the answers resolve)
const mb = (notes, b) => notes.forEach(([n, bt]) => { const x = I.musicBox(m(n)); lead.addMono(x, T(b, bt), 0.42); dly.addMono(x, T(b, bt), 0.16); verb.addMono(x, T(b, bt), 0.12); });
mb([['E5', 0], ['G5', 0.5], ['A5', 1], ['C6', 1.5], ['B5', 2.5], ['A5', 3], ['G5', 3.5]], 0);
mb([['E5', 0.5], ['D5', 1], ['C5', 1.5], ['D5', 2.5], ['E5', 3]], 2);
mb([['A5', 0], ['C6', 0.5], ['B5', 1], ['G5', 1.5]], 3);
mb([['G5', 0.5], ['E5', 1], ['C5', 1.5], ['E5', 2.5], ['G5', 3]], 4);
mb([['A5', 0], ['C6', 0.5], ['E6', 1]], 5);
mb([['B5', 0.5], ['G5', 1], ['E5', 1.5], ['A5', 2.5], ['C6', 3], ['E6', 3.5]], 6);
mb([['C6', 0.5], ['A5', 1], ['F5', 1.5], ['G5', 2.5], ['B5', 3]], 7);
mb([['C6', 0], ['G5', 0], ['E5', 0]], 8);

// melting countdown: high music-box notes stepping down + a soft triangle ding
const tick = (t, k) => { lead.addMono(I.musicBox(m(['E6', 'C6', 'A5'][k]), { decay: 0.5 }), t, 0.5); fx.addMono(I.bell(1800 - k * 250, 0.12, 1.4, 3.5), t, 0.18); };
ev.tick1.forEach(tick); ev.tick2.forEach((t, k) => tick(t, k + 1));
fx.addMono(I.pop(1700), ev.ask1, 0.45); fx.addMono(I.pop(1900), ev.ask2, 0.4); fx.addMono(I.pop(2100), ev.ask3, 0.4);
fx.addMono(I.paperFwip(0.8), 0.02, 0.45);

// snowball: whoosh into the hit, then a dull thump + snow poof
const snowball = (t) => {
  fx.addMono(I.noiseSweep(0.42, 700, 5200, { q: 2 }), t - 0.46, 0.22);
  fx.addMono(I.kick({ punch: 1.5 }), t, 1); fx.addMono(I.thud(85, 0.12), t, 1.1); fx.addMono(I.snare({ snap: 1.3, tone: 0.2 }), t, 0.5);
  fx.addMono(I.noiseSweep(0.5, 6000, 900, { q: 0.7, shape: (x) => Math.exp(-x * 6) }), t, 0.5);
  verb.addMono(I.noiseSweep(0.3, 5000, 1200), t, 0.15);
};
snowball(ev.hit1); snowball(ev.hit2);
// clothespin snap: wood + a glass ting + chord
const strings = (notes, t, d, g) => notes.forEach((n) => { const s = I.strings(m(n), d, { attack: 0.02 }); const a = s.L || s; lead.addMono(a, t, g); verb.addMono(a, t, g * 0.4); });
const clipIt = (t, notes) => { fx.addMono(I.woodTick(1.2), t, 1); fx.addMono(I.thwack(), t, 0.5); fx.addMono(I.clap(), t, 0.35); fx.addMono(I.glass(3, { size: 0.7 }), t, 0.3); fx.addMono(I.ting(93), t + 0.05, 0.22); strings(notes, t, BEAT * 1.5, 0.2); };
clipIt(ev.clip1, ['E4', 'G4', 'C5']); clipIt(ev.clip2, ['A4', 'C5', 'E5']);
// freeze: everything stops on a big glassy hit
fx.addMono(I.glass(5, { size: 1.3 }), ev.freeze, 0.6); fx.addMono(I.kick({ punch: 1.3 }), ev.freeze, 0.9); fx.addMono(I.subBoom(1.2), ev.freeze, 0.4); fx.addMono(I.crash(), ev.freeze, 0.22);
fx.addMono(I.boing(), ev.comment, 0.25); fx.addMono(I.pop(2300), ev.comment, 0.35);
// product: a snowball splats the camera
snowball(ev.open); strings(['F4', 'A4', 'C5', 'E5'], ev.open, BEAT * 2, 0.22);
ev.pills.forEach((t, k) => { fx.addMono(I.pop(1400 + k * 300), t, 0.4); fx.addMono(I.bell(2000 + k * 300, 0.1, 1.5, 3.5), t, 0.12); });
// end: FREE stamp
fx.addMono(I.kick({ punch: 1.4 }), ev.free, 1); fx.addMono(I.thwack(), ev.free, 0.6); fx.addMono(I.crash(), ev.free, 0.3); fx.addMono(I.glass(7), ev.free, 0.35); strings(['F4', 'A4', 'C5', 'F5'], ev.free, BEAT * 1.6, 0.24);
fx.addMono(I.paperFwip(1.2, 5), ev.sign, 0.3);

const stems = { drums, bass, keys, lead, bells, fx, verb: reverb(verb, { room: 0.7, damp: 0.4 }), dly: pingpong(dly, BEAT * 0.75, 0.32, 4000) };
const GAIN = { drums: 0.85, bass: 0.75, keys: 0.9, lead: 0.85, bells: 0.8, fx: 0.85, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 28);
for (const t of [ev.hit1, ev.hit2, ev.freeze, ev.open]) MIX.gate(mix, t - BEAT * 0.12, t); // a breath before each hit (whoosh ends early)
for (const t of [ev.clip1, ev.clip2, ev.free]) MIX.gate(mix, t - BEAT / 4, t);
MIX.fadeOut(mix, DURATION - 0.9, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${M.lufs} LUFS)`);
