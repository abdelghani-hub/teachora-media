// THE SCORE — "100th Day Parade: count to 100 by tens!" Reel (Teachora Studio, TS-0011).
// Concept: MARCHING-BAND COUNT-UP + YOUR TURN. Three number blocks 1-0-0 drop in on the drum (hook question),
// then ten "marching tens" rods (10 cubes each, little legs, band hats) march in one per beat; every arrival is the
// next bell-lyre note and the counter flips 10, 20 ... 100. At 100 confetti cannons fire and a crown drops.
// Your turn: seven rods march in, a big bass drum counts 3-2-1, the drum major's whistle stops the band on "?"
// -> comment your answer + tag a teacher friend. Product (purple, like the cover), end card.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;
  const FPS = 30, FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H), WIDE = W / H > 1.2, STYLE = 'flat';
  const clock = makeClock({ bpm: 126, offset: 0.25 }); // 1 beat = 0.476 s, 1 bar = 1.905 s
  const { T, BEAT } = clock;
  const DURATION = T(10) + 0.3; // ~19.6 s
  const C = {
    ink: '#1B2F43', cream: '#FFF6E7', sun: '#FFC93C', coral: '#EF5B5B', teal: '#1A9A8C',
    blue: '#306DB6', green: '#3D9E50', purple: '#6A4C94',
  };
  const { chords, chordAt } = makeChords(clock, {
    Bb: { notes: ['D4', 'F4', 'Bb4'], bass: 'Bb1' }, Eb: { notes: ['Eb4', 'G4', 'Bb4'], bass: 'Eb2' },
    F: { notes: ['C4', 'F4', 'A4'], bass: 'F1' }, Gm: { notes: ['D4', 'G4', 'Bb4'], bass: 'G1' },
  }, [[0, 0, 4, 'Bb'], [1, 0, 4, 'Bb'], [2, 0, 4, 'Eb'], [3, 0, 4, 'F'], [4, 0, 4, 'Gm'],
    [5, 0, 4, 'Eb'], [6, 0, 4, 'F'], [7, 0, 4, 'Bb'], [8, 0, 2, 'Eb'], [8, 2, 2, 'F'], [9, 0, 4, 'Bb']]);
  // Facts from the TS-0011 launch sheet: Count by 10s to 100, Count the Tens (30/70/50/100/20/90), 18 printables
  // (9 math + 4 literacy + word wall + crown & certificate), 29 pages, K-1, answer key. Paid ($4.50) -> NEW ON TPT.
  const hook = { blocks: [T(0, 0), T(0, 0.5), T(0, 1)], ask: T(0, 2), tens: T(0, 2.5) };
  const r1 = {
    rods: Array.from({ length: 10 }, (_, k) => T(1, k)), // one rod per beat: 1:0 .. 3:1
    hundred: T(3, 2), crown: T(3, 2.5),
  };
  const turn = {
    start: T(4, 0), rods: Array.from({ length: 7 }, (_, k) => T(4, 1 + k * 0.5)), // 4:1 .. 5:0 on 8ths
    ask: T(5, 1), counts: [T(5, 2), T(5, 3), T(6, 0)], whistle: T(6, 1), comment: T(6, 2), tag: T(6, 3),
  };
  const ev = {
    product: T(7, 0), pills: [T(7, 1), T(7, 1.5), T(7, 2), T(7, 2.5)], stamp: T(8, 0), bio: T(8, 2),
    end: T(9, 0), endBio: T(9, 1.5),
  };
  const markers = {
    block3: { t: hook.blocks[2], sync: 'av' }, ask: { t: hook.ask, sync: 'av' },
    rod1: { t: r1.rods[0], sync: 'av' }, hundred: { t: r1.hundred, sync: 'av' },
    whistle: { t: turn.whistle, sync: 'av' }, stamp: { t: ev.stamp, sync: 'av' }, end: { t: ev.end, sync: 'av' },
    rod5: r1.rods[4], turn: turn.start, turnAsk: turn.ask, comment: turn.comment, tag: turn.tag, product: ev.product, bio: ev.bio,
  };
  const S = { hook: [0, T(1)], r1: [T(1), T(4)], turn: [T(4), T(7)], product: [T(7), T(9)], end: [T(9), DURATION] };
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, m, C, S, chords, chordAt, hook, r1, turn, ev, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
