// THE SCORE — CVC Words "Vowel Slot Machine" Reel (Teachora Studio, TS-0009).
// Concept: SPEED READ vs THE BELL. A slot machine holds a CVC word: the consonants are fixed, the middle reel
// spins the vowels. Pull the lever, read it before the bell, the reel stops, and a clothespin clips the matching
// word on the real ★B card (only the vowel changes). Your turn: f ? x, the bell rings on "?", comment the word.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;
  const FPS = 30, FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H), WIDE = W / H > 1.2, STYLE = 'flat';
  const clock = makeClock({ bpm: 118, offset: 0 }); // 1 beat = 0.508 s, 1 bar = 2.034 s
  const { T, BEAT } = clock;
  const DURATION = T(10) + 0.4; // ~20.7 s
  const C = {
    ink: '#1B2F43', cream: '#FFF6E7', sun: '#FFC93C', coral: '#EF5B5B', teal: '#1A9A8C',
    blue: '#306DB6', green: '#3D9E50', purple: '#6A4C94', red: '#D84444',
  };
  const { chords, chordAt } = makeChords(clock, {
    Am7: { notes: ['G3', 'C4', 'E4', 'A4'], bass: 'A1' }, D9: { notes: ['F#3', 'C4', 'E4', 'A4'], bass: 'D2' },
    F7: { notes: ['A3', 'C4', 'E4', 'G4'], bass: 'F1' }, E7: { notes: ['G#3', 'D4', 'E4', 'B4'], bass: 'E2' },
    Dm7: { notes: ['F3', 'A3', 'C4', 'E4'], bass: 'D2' }, G7: { notes: ['F3', 'B3', 'D4', 'G4'], bass: 'G1' },
  }, [[0, 0, 4, 'Am7'], [1, 0, 4, 'Am7'], [2, 0, 4, 'D9'], [3, 0, 4, 'F7'], [4, 0, 4, 'E7'],
    [5, 0, 4, 'Am7'], [6, 0, 4, 'E7'], [7, 0, 4, 'Dm7'], [8, 0, 4, 'G7'], [9, 0, 4, 'Am7']]);
  // real ★B cards from the launch sheet (only the vowel changes): B1 pan/pin/pen (word order as on the card),
  // hut/hit/hot; your turn: fox/fix/fax (left for the comments).
  const VOW = ['a', 'e', 'i', 'o', 'u'];
  const rounds = [
    { pic: 'pushpin', code: '★B1', c1: 'p', c3: 'n', v: 'i', words: ['pan', 'pin', 'pen'], bar: 1 },
    { pic: 'hut', code: '★B', c1: 'h', c3: 't', v: 'u', words: ['hit', 'hot', 'hut'], bar: 3 },
  ].map((r) => ({ ...r, word: r.c1 + r.v + r.c3, ans: r.words.indexOf(r.c1 + r.v + r.c3), cardIn: T(r.bar, 0), pull: T(r.bar, 1), stop: T(r.bar, 3), clip: T(r.bar + 1, 0), out: T(r.bar + 2, 0) }));
  const turn = { pic: 'fox', code: '★B', c1: 'f', c3: 'x', words: ['fix', 'fox', 'fax'], cardIn: T(5, 0), pull: T(5, 1), count: [T(5, 2), T(5, 3), T(6, 0)], bell: T(6, 1), comment: T(6, 1.5), save: T(6, 3) };
  const ev = {
    slam: T(0, 0.5), ask: T(0, 1.5),
    iris: T(5, 0), whip: T(7, 0), pills: [T(7, 1), T(7, 1.5), T(7, 2)], free: T(8, 0), bio: T(8, 2),
    end: T(9, 0), endBio: T(9, 1.5),
  };
  const markers = {
    stop1: { t: rounds[0].stop, sync: 'av' }, clip1: { t: rounds[0].clip, sync: 'av' },
    stop2: { t: rounds[1].stop, sync: 'av' }, clip2: { t: rounds[1].clip, sync: 'av' },
    bell: { t: turn.bell, sync: 'av' }, free: { t: ev.free, sync: 'av' }, end: { t: ev.end, sync: 'av' },
    ask: ev.ask, pull1: rounds[0].pull, turn: ev.iris, whip: ev.whip, save: turn.save, bio: ev.bio,
  };
  const S = { hook: [0, T(1)], r1: [T(1), T(3)], r2: [T(3), T(5)], turn: [T(5), T(7)], product: [T(7), T(9)], end: [T(9), DURATION] };
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, m, C, S, chords, chordAt, VOW, rounds, turn, ev, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
