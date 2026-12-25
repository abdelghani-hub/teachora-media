// THE SCORE — Winter Teen Numbers "Ten and some more!" Reel (Teachora Studio, TS-0010).
// Concept: STORY MINI-SCENE + COUNT-ALONG. Pip the penguin skates onto a night rink and kicks snowballs into two
// ten frames (the Snowball Puzzles layout from the product: blue = the ten, red = the extras). Every snowball that
// lands plays the next vibraphone note (the count IS the melody); the full frame shouts TEN!, the extras count on,
// and the puzzle pieces snap into "14 = 10 + 4". Round 2 is faster (a whole ten slides in at once, + 7).
// Your turn: 10 + 6 on the frames, Pip skates a 4-beat timer track, the ice cracks on TIME! -> comment the number.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;
  const FPS = 30, FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H), WIDE = W / H > 1.2, STYLE = 'flat';
  const clock = makeClock({ bpm: 112, offset: 0 }); // 1 beat = 0.536 s, 1 bar = 2.143 s
  const { T, BEAT } = clock;
  const DURATION = T(10) + 0.3; // ~21.7 s
  const C = {
    ink: '#1B2F43', cream: '#FFF6E7', sun: '#FFC93C', coral: '#EF5B5B', teal: '#1A9A8C',
    blue: '#306DB6', green: '#3D9E50', purple: '#6A4C94', ice: '#DCEFFA',
  };
  const { chords, chordAt } = makeChords(clock, {
    F6: { notes: ['A3', 'C4', 'D4', 'F4'], bass: 'F2' }, D7: { notes: ['F#3', 'C4', 'D4', 'A4'], bass: 'D2' },
    Gm7: { notes: ['F3', 'Bb3', 'D4', 'G4'], bass: 'G2' }, C7: { notes: ['E3', 'Bb3', 'D4', 'G4'], bass: 'C2' },
    Bbmaj7: { notes: ['A3', 'D4', 'F4', 'Bb4'], bass: 'Bb1' },
  }, [[0, 0, 4, 'F6'], [1, 0, 4, 'D7'], [2, 0, 4, 'Gm7'], [3, 0, 4, 'C7'], [4, 0, 4, 'F6'],
    [5, 0, 4, 'D7'], [6, 0, 4, 'Gm7'], [7, 0, 4, 'C7'], [8, 0, 4, 'Bbmaj7'], [9, 0, 4, 'F6']]);
  // Facts from the TS-0010 launch sheet: Snowball Puzzles 11-20 = numeral + word | two ten frames | 10 + n;
  // Snowball Cover-Up draw cards = ten frames + 10 + n. 44 pages, 4 centers, color + B&W, answer key. Paid ($5).
  const eighths = (b0, bt0, n) => Array.from({ length: n }, (_, k) => T(b0, bt0 + k * 0.5));
  const r1 = {
    n: 14, word: 'fourteen',
    tens: eighths(1, 0, 10),            // 10 blue snowballs on the 8ths: bar 1 (8) + 2:0, 2:0.5
    ten: T(2, 1),                       // TEN! (frame full)
    ones: eighths(2, 1.5, 4),           // 11 12 13 14
    snap: T(3, 0),                      // puzzle snaps: 14 = 10 + 4
  };
  const r2 = {
    n: 17, word: 'seventeen',
    start: T(3, 1.5), ten: T(3, 2),     // "FASTER!" -> the whole ten slides in at once
    ones: eighths(3, 2.5, 7),           // 11 .. 17
    snap: T(4, 2),                      // 17 = 10 + 7
  };
  const turn = { start: T(5, 0), go: T(5, 1), ticks: [T(5, 1), T(5, 2), T(5, 3), T(6, 0)], time: T(6, 1), comment: T(6, 2), tag: T(6, 3) };
  const ev = {
    skate: 0, ask: T(0, 1), pip: T(0, 2.5),
    wipe1: T(1, 0) - 0.3,
    product: T(7, 0), pills: [T(7, 1), T(7, 1.5), T(7, 2)], stamp: T(8, 0), bio: T(8, 2),
    end: T(9, 0), endBio: T(9, 1.5),
  };
  const markers = {
    ask: { t: ev.ask, sync: 'av' },
    ten1: { t: r1.ten, sync: 'av' }, snap1: { t: r1.snap, sync: 'av' },
    ten2: { t: r2.ten, sync: 'av' }, snap2: { t: r2.snap, sync: 'av' },
    time: { t: turn.time, sync: 'av' }, stamp: { t: ev.stamp, sync: 'av' }, end: { t: ev.end, sync: 'av' },
    first: r1.tens[0], turn: turn.start, product: ev.product, comment: turn.comment, tag: turn.tag, bio: ev.bio,
  };
  const S = { hook: [0, T(1)], r1: [T(1), r2.start], r2: [r2.start, T(5)], turn: [T(5), T(7)], product: [T(7), T(9)], end: [T(9), DURATION] };
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, m, C, S, chords, chordAt, r1, r2, turn, ev, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
