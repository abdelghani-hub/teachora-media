// THE SCORE — Dice Dots 1-12 Reel (Teachora Studio). Single source of truth for music AND picture.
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
  const clock = makeClock({ bpm: 120, offset: 0 }); // 1 beat = 0.5 s, 1 bar = 2 s
  const { T, BEAT } = clock;
  const DURATION = T(9) + 1.2; // 19.2 s

  // brand: Teachora Studio "Cubes & Soleil"
  const C = {
    ink: '#1B2F43', cream: '#FFF6E7', dot: '#E1DBCB', sun: '#FFC93C',
    coral: '#EF5B5B', teal: '#1A9A8C', blue: '#306DB6', green: '#3D9E50', purple: '#6A4C94', wood: '#F2D9B2',
  };

  const S = {
    hook: [0, T(1)],
    count: [T(1), T(3)],
    choices: [T(3), T(4)],
    think: [T(4), T(4, 3)],
    breath: [T(4, 3), T(5)],
    win: [T(5), T(6)],
    product: [T(6), T(7)],
    end: [T(7), DURATION],
  };

  const { chords, chordAt } = makeChords(clock, {
    C: { notes: ['E3', 'G3', 'C4'], bass: 'C2' },
    G: { notes: ['D3', 'G3', 'B3'], bass: 'G1' },
    Am: { notes: ['E3', 'A3', 'C4'], bass: 'A1' },
    F: { notes: ['F3', 'A3', 'C4'], bass: 'F1' },
    Cmaj7: { notes: ['E3', 'G3', 'B3', 'C4'], bass: 'C2' },
  }, [
    [0, 0, 4, 'C'], [1, 0, 4, 'G'], [2, 0, 4, 'Am'], [3, 0, 4, 'F'], [4, 0, 3, 'G'],
    [5, 0, 4, 'C'], [6, 0, 4, 'Am'], [7, 0, 2, 'F'], [7, 2, 2, 'G'], [8, 0, 4, 'Cmaj7'], [9, 0, 4, 'Cmaj7'],
  ]);

  // ---------- the hook words, one per beat ----------
  const hookWords = [
    { w: 'IS IT', t: T(0, 0), color: C.ink },
    { w: '10', t: T(0, 1), color: C.teal },
    { w: 'OR', t: T(0, 2), color: C.ink },
    { w: '6?', t: T(0, 3), color: C.coral },
  ];

  // ---------- 10 dice pips: die 1 shows 4, die 2 shows 6; each pip is a note ----------
  const PIP_T = [T(1, 2), T(1, 2.5), T(1, 3), T(1, 3.5), T(2, 1), T(2, 1.5), T(2, 2), T(2, 2.5), T(2, 3), T(2, 3.5)];
  const PIP_N = ['C4', 'E4', 'G4', 'C5', 'D4', 'F4', 'A4', 'C5', 'D5', 'F5'];
  const PIP_POS = [[0, 0], [2, 0], [0, 2], [2, 2], [0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]];
  const strokes = PIP_T.map((t, i) => ({ i, t, midi: m(PIP_N[i]), die: i < 4 ? 0 : 1, pos: PIP_POS[i] }));

  const choices = [
    { v: '10', t: T(3, 0.5), x: 0.28 },
    { v: '6', t: T(3, 1.5), x: 0.5 },
    { v: '11', t: T(3, 2.5), x: 0.72 },
  ];

  const ev = {
    cardIn: T(1, 0),
    hoverA: T(4, 0),
    hoverB: T(4, 1),
    lift: T(4, 2),
    breath: T(4, 3),
    snap: T(5, 0), // the clip snaps onto 14
    productIn: T(6, 0),
    pills: [T(6, 1), T(6, 2), T(6, 3)],
    stamp: T(7, 0), // FREE stamp, hard cut to teal
    sign: T(7, 2),
    bio: T(8, 0),
    end: T(9, 0),
  };

  const markers = {
    
    snap: { t: ev.snap, sync: 'av' },
    product: { t: ev.productIn, sync: 'av' },
    stamp: { t: ev.stamp, sync: 'av' },
    count: strokes[0].t,
    choices: choices[0].t,
    breath: ev.breath,
    sign: ev.sign,
  };

  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, C, chords, chordAt, hookWords, strokes, choices, ev, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
