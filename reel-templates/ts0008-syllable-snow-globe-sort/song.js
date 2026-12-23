// THE SONG — stomp-clap folk 104 BPM: strummed acoustic guitar, foot stomps, upright-ish bass,
// glockenspiel hook, a "hey!" gang shout. Every syllable is a big layered HANDCLAP (no groove claps,
// so the claps you hear are the syllables). Globe landings = glass clink + snow-shaker swirl.
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, items, chordAt } = sc;
const mm = (n) => (typeof n === 'number' ? n : m(n));
const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const stomp = bus(), gtr = bus(), bass = bus(), glock = bus(), claps = bus(), fx = bus(), verb = bus(), dly = bus(), voc = bus();

// strummed guitar: down/up 8ths, notes staggered like a real strum
const strum = (t, notes, down, g) => (down ? notes : [...notes].reverse()).forEach((n, k) => { const x = I.guitar(mm(n), 0.7, { bright: down ? 0.6 : 0.75, seed: k + 3 }); gtr.addMono(x, t + k * 0.012, g * (down ? 1 : 0.7)); verb.addMono(x, t + k * 0.012, g * 0.12); });
const groove = (b0, b1, { stomps = true, gtrG = 0.32, pattern = [0, 1, 1.5, 2.5, 3, 3.5] } = {}) => {
  for (let b = b0; b < b1; b++) {
    for (const bt of pattern) { const c = chordAt(T(b, bt)); if (c) strum(T(b, bt), c.notes, bt % 1 === 0, gtrG); }
    for (const bt of [0, 2]) { const c = chordAt(T(b, bt)); if (c) bass.addMono(I.bass(mm(c.bass), BEAT * 0.9, { bright: 0.5 }), T(b, bt), 0.55); }
    if (stomps) for (const bt of [0, 1, 2, 3]) { stomp.addMono(I.kick({ punch: 0.8, tail: 0.25 }), T(b, bt), bt % 2 ? 0.55 : 0.8); stomp.addMono(I.thud(70, 0.1), T(b, bt), 0.6); }
    for (let s = 0; s < 8; s++) stomp.addMono(I.shaker(s % 2 ? 0.5 : 0.8, 40 + s), T(b, s / 2), 0.1);
  }
};
groove(0, 4); groove(4, 6, { stomps: false, gtrG: 0.2, pattern: [0, 2] }); groove(6, 8); groove(8, 9, { pattern: [0] });

// glockenspiel hook
const gl = (notes, b) => notes.forEach(([n, bt]) => { const x = I.bell(440 * Math.pow(2, (m(n) - 69) / 12), 0.35, 1.4, 3.5); glock.addMono(x, T(b, bt), 0.22); dly.addMono(x, T(b, bt), 0.08); });
gl([['D6', 0], ['B5', 0.5], ['G5', 1], ['A5', 1.5], ['B5', 2], ['D6', 3]], 0);
gl([['E6', 3.5]], 1); gl([['D6', 3.5]], 2); gl([['G6', 3.5]], 3);
gl([['A5', 0], ['C6', 0.5], ['E6', 1]], 4); gl([['F#6', 2], ['D6', 2.5], ['A5', 3]], 5);
gl([['E6', 0], ['D6', 0.5], ['C6', 1], ['B5', 1.5], ['G5', 2], ['A5', 3], ['B5', 3.5]], 6);
gl([['C6', 0], ['E6', 0.5], ['D6', 2], ['F#6', 3]], 7); gl([['G6', 0], ['D6', 0], ['B5', 0]], 8);

// syllable handclaps: three claps layered + a tiny "tock" so each one is a sharp transient
const bigClap = (t, k) => { claps.addMono(I.clap({ seed: 3 + k }), t, 0.9); claps.addMono(I.clap({ seed: 11 + k, spread: 0.006 }), t + 0.004, 0.6); claps.addMono(I.snare({ snap: 1.4, tone: 0.15, decay: 0.08 }), t, 0.35); verb.addMono(I.clap({ seed: 7 }), t, 0.25); };
items.forEach((it) => {
  fx.addMono(I.pop(1300 + it.n * 200), it.drop, 0.4); fx.addMono(I.thud(120, 0.08), it.drop + 0.12, 0.5);
  it.claps.forEach((t, k) => bigClap(t, k));
  fx.addMono(I.noiseSweep(0.4, 600, 4200, { q: 2 }), it.toss + 0.02, 0.18); // toss whoosh, ends before the landing
  // landing in the globe: glass clink + boom + snow swirl + "hey!"
  fx.addMono(I.glass(it.n + 2, { size: 0.8 }), it.land, 0.5); fx.addMono(I.kick({ punch: 1.4 }), it.land, 0.9); fx.addMono(I.crash(), it.land, 0.12);
  for (let s = 0; s < 6; s++) fx.addMono(I.shaker(1 - s * 0.12, 60 + s), it.land + 0.05 + s * 0.07, 0.22);
  voc.addMono(I.voice(m('D4'), 0.22, { syl: 'e', type: 'tenor', shout: 1.6 }), it.land + 0.01, 0.35); voc.addMono(I.voice(m('A4'), 0.22, { syl: 'e', type: 'alto', shout: 1.6, seed: 4 }), it.land + 0.015, 0.3);
});
// hook: question pop + three globes plink in
fx.addMono(I.noiseSweep(0.3, 3000, 800), 0.0, 0.2); fx.addMono(I.pop(1800), ev.ask, 0.5);
ev.globes.forEach((t, k) => { fx.addMono(I.glass(k + 1, { size: 0.5 }), t, 0.3); fx.addMono(I.pop(1500 + k * 300), t, 0.3); });
// your turn: record-free stop, ticking countdown with silent beats for clapping, comment pop
fx.addMono(I.boing(), ev.turn, 0.3); fx.addMono(I.pop(2200), ev.turnAsk, 0.45);
ev.count.forEach((t, k) => { fx.addMono(I.woodTick(1.3 - k * 0.15), t, 0.8); fx.addMono(I.bell(1600 - k * 200, 0.1, 1.2, 2), t, 0.15); });
fx.addMono(I.kick({ punch: 1.3 }), ev.comment, 0.85); fx.addMono(I.pop(2400), ev.comment, 0.6); fx.addMono(I.glass(9, { size: 0.9 }), ev.comment, 0.35); bigClap(ev.comment, 2);
fx.addMono(I.pop(2000), ev.tag, 0.35);
// product: snow flurry wipe, pills, FREE stamp
fx.addMono(I.noiseSweep(0.6, 900, 7000, { q: 0.8 }), ev.flurry - 0.3, 0.25);
ev.pills.forEach((t, k) => { fx.addMono(I.pop(1400 + k * 300), t, 0.4); });
fx.addMono(I.kick({ punch: 1.5 }), ev.free, 1); fx.addMono(I.thwack(), ev.free, 0.6); fx.addMono(I.crash(), ev.free, 0.25); bigClap(ev.free, 1);
voc.addMono(I.voice(m('G4'), 0.3, { syl: 'e', type: 'tenor', shout: 1.6 }), ev.free + 0.01, 0.35);
fx.addMono(I.paperFwip(1.1, 4), ev.save, 0.3);
// end: sun signature
fx.addMono(I.kick({ punch: 1.3 }), ev.end, 0.9); fx.addMono(I.glass(12), ev.end, 0.4); strum(ev.end, ['G3', 'B3', 'D4', 'G4', 'B4'], true, 0.4);
fx.addMono(I.pop(1900), ev.bio, 0.3);

const stems = { stomp, gtr, bass, glock, claps, fx, voc, verb: reverb(verb, { room: 0.6, damp: 0.45 }), dly: pingpong(dly, BEAT * 0.75, 0.3, 4500) };
const GAIN = { stomp: 0.38, gtr: 1.1, bass: 0.75, glock: 1.0, claps: 1.7, fx: 0.8, voc: 0.9, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 28);
for (const it of items) MIX.gate(mix, it.land - BEAT * 0.12, it.land); // a breath before each landing
for (const t of [ev.comment, ev.free, ev.end]) MIX.gate(mix, t - BEAT * 0.15, t);
MIX.fadeOut(mix, DURATION - 0.8, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${M.lufs} LUFS)`);
