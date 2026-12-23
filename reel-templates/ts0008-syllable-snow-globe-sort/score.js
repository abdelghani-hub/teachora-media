// THE SCORE — Winter Syllables "Clap it & Sort it" Reel (Teachora Studio, TS-0008).
// Concept: SORT IT. Three snow globes = 1, 2, 3 claps. A card picture drops in, we clap its syllables
// (each clap is a real handclap in the music), then it is tossed into the matching snow globe, which shakes.
// Your turn: "snowboarder" — pause, clap it, comment which globe. Then the product and the end card.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;
  const FPS = 30, FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H), WIDE = W / H > 1.2, STYLE = 'flat';
  const clock = makeClock({ bpm: 104, offset: 0 }); // 1 beat = 0.577 s, 1 bar = 2.308 s
  const { T, BEAT } = clock;
  const DURATION = T(9) + 0.5;
  const C = {
    ink: '#1B2F43', cream: '#FFF6E7', sun: '#FFC93C', coral: '#EF5B5B', teal: '#1A9A8C',
    blue: '#306DB6', green: '#3D9E50', purple: '#6A4C94', glass: '#DDEFFC',
  };
  const { chords, chordAt } = makeChords(clock, {
    G: { notes: ['G3', 'B3', 'D4', 'G4'], bass: 'G2' }, D: { notes: ['F#3', 'A3', 'D4'], bass: 'D2' },
    Em: { notes: ['E3', 'G3', 'B3', 'E4'], bass: 'E2' }, C: { notes: ['E3', 'G3', 'C4', 'G4'], bass: 'C2' },
    Am: { notes: ['E3', 'A3', 'C4'], bass: 'A1' },
  }, [[0, 0, 4, 'G'], [1, 0, 2, 'G'], [1, 2, 2, 'D'], [2, 0, 2, 'Em'], [2, 2, 2, 'C'], [3, 0, 2, 'G'], [3, 2, 2, 'D'],
    [4, 0, 4, 'Am'], [5, 0, 4, 'D'], [6, 0, 2, 'C'], [6, 2, 2, 'G'], [7, 0, 2, 'Am'], [7, 2, 2, 'D'], [8, 0, 4, 'G']]);
  // real cards from the product (launch sheet): A2 snowman (2), A1 sled (1), B1 polar bear (3); B5 snowboarder (3) left for the comments
  const items = [
    { pic: 'snowman', code: '★A2', word: 'snowman', parts: ['snow', 'man'], bar: 1 },
    { pic: 'sled', code: '★A1', word: 'sled', parts: ['sled'], bar: 2 },
    { pic: 'polarbear', code: '★B1', word: 'polar bear', parts: ['po', 'lar', 'bear'], bar: 3 },
  ].map((it) => ({ ...it, n: it.parts.length, drop: T(it.bar, 0), claps: it.parts.map((_, k) => T(it.bar, 1 + k * 0.5)), toss: T(it.bar, 2.5), land: T(it.bar, 3) }));
  items[0].drop = T(0, 2.5); // the first picture arrives right after the hook question
  const ev = {
    ask: T(0, 0.5), globes: [T(0, 1), T(0, 1.5), T(0, 2)],
    turn: T(4, 0), turnAsk: T(4, 0.5), count: [T(4, 2), T(4, 3), T(5, 0)], comment: T(5, 1), tag: T(5, 2.5),
    flurry: T(6, 0), pills: [T(6, 1), T(6, 2), T(6, 3)], free: T(7, 0), save: T(7, 2),
    end: T(8, 0), bio: T(8, 1.5),
  };
  const markers = {
    land1: { t: items[0].land, sync: 'av' }, land2: { t: items[1].land, sync: 'av' }, land3: { t: items[2].land, sync: 'av' },
    comment: { t: ev.comment, sync: 'av' }, free: { t: ev.free, sync: 'av' }, end: { t: ev.end, sync: 'av' },
    ask: ev.ask, clap1: items[0].claps[0], turn: ev.turn, flurry: ev.flurry, tag: ev.tag, bio: ev.bio,
  };
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, m, C, chords, chordAt, items, ev, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
