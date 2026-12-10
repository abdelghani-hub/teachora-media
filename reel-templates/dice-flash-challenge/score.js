// THE SCORE — Dice Dots "Flash Challenge" Reel (Teachora Studio). Concept: a subitizing game show.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;

  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = W / H > 1.2;
  const STYLE = 'flat';
  const clock = makeClock({ bpm: 140, offset: 0 }); // 1 beat ≈ 0.43 s, 1 bar ≈ 1.71 s
  const { T, BEAT } = clock;
  const DURATION = T(12) + 1.4;

  const C = {
    ink: '#1B2F43', cream: '#FFF6E7', dot: '#E1DBCB', sun: '#FFC93C',
    coral: '#EF5B5B', teal: '#1A9A8C', blue: '#306DB6', green: '#3D9E50', purple: '#6A4C94', wood: '#F2D9B2',
  };

  const { chords, chordAt } = makeChords(clock, {
    Am: { notes: ['A3', 'C4', 'E4'], bass: 'A1' },
    F: { notes: ['F3', 'A3', 'C4'], bass: 'F1' },
    C: { notes: ['E3', 'G3', 'C4'], bass: 'C2' },
    G: { notes: ['D3', 'G3', 'B3'], bass: 'G1' },
  }, [
    [0, 0, 4, 'Am'], [1, 0, 4, 'F'], [2, 0, 4, 'G'],
    [3, 0, 4, 'Am'], [4, 0, 4, 'F'], [5, 0, 4, 'C'], [6, 0, 4, 'G'], [7, 0, 4, 'Am'], [8, 0, 4, 'F'],
    [9, 0, 4, 'C'], [10, 0, 4, 'G'], [11, 0, 4, 'C'], [12, 0, 4, 'C'],
  ]);

  // ---------- hook: one phrase per half bar ----------
  const hook = [
    { w: 'CAN YOUR CLASS', t: T(0, 0) },
    { w: 'SAY IT IN', t: T(0, 2) },
    { w: '1 SECOND?', t: T(1, 0), big: true },
  ];
  const countdown = [
    { w: '3', t: T(2, 0), color: C.teal, midi: m('A4') },
    { w: '2', t: T(2, 1), color: C.blue, midi: m('C5') },
    { w: '1', t: T(2, 2), color: C.coral, midi: m('E5') },
    { w: 'GO!', t: T(2, 3), color: C.sun, midi: m('A5') },
  ];

  // ---------- 3 rounds, 2 bars each: flash · cover + timer · reveal ----------
  const ROUND_DICE = [[5], [3, 4], [6, 6]];
  const rounds = ROUND_DICE.map((dice, i) => {
    const b = 3 + i * 2;
    return {
      i, dice, total: dice.reduce((a, x) => a + x, 0), bonus: i === 2,
      show: T(b, 0), cover: T(b, 2),
      ticks: [T(b, 2), T(b, 3), T(b + 1, 0), T(b + 1, 1)],
      reveal: T(b + 1, 2), end: T(b + 2, 0),
    };
  });

  const ev = {
    go: countdown[3].t,
    board: T(3),
    turn: T(9, 0), turnLine: T(9, 2),
    productIn: T(10, 0), pills: [T(10, 1), T(10, 2), T(10, 3)],
    stamp: T(11, 0), sign: T(11, 2), bio: T(12, 0),
  };

  const markers = {
    go: { t: ev.go, sync: 'av' },
    show1: { t: rounds[0].show, sync: 'av' }, reveal1: { t: rounds[0].reveal, sync: 'av' },
    show2: { t: rounds[1].show, sync: 'av' }, reveal2: { t: rounds[1].reveal, sync: 'av' },
    show3: { t: rounds[2].show, sync: 'av' }, reveal3: { t: rounds[2].reveal, sync: 'av' },
    product: { t: ev.productIn, sync: 'av' },
    stamp: { t: ev.stamp, sync: 'av' },
    turn: ev.turn,
  };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, m, C, chords, chordAt, hook, countdown, rounds, ev, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
