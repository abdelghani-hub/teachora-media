// THE FILM — Winter Teen Numbers "Ten and some more!". Pip the penguin skates onto a night rink, then kicks
// snowballs into two ten frames (blue = the ten, red = the extras, as on the Snowball Puzzles). The full frame
// flashes TEN!, the extras count on, the three puzzle pieces snap into "14 = 10 + 4". Round 2 is faster (a whole ten
// skids in, + 7). Your turn: 10 + 6, Pip skates a 4-beat timer track, the ice cracks on TIME! Product, end card.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { ev, C, T, r1, r2, turn, BEAT } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H, FAM = 'Baloo 2', CX = 500, TAU = Math.PI * 2;
  const IMG = {};
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  function box(ctx, x, y, w, h, r, fill, { lw = 7, sh = 10, stroke = C.ink } = {}) {
    if (sh) { ctx.fillStyle = C.ink; rr(ctx, x + sh, y + sh, w, h, r); ctx.fill(); }
    ctx.fillStyle = fill; rr(ctx, x, y, w, h, r); ctx.fill();
    if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  const txt = (ctx, s, x, y, size, color, o = {}) => G.text(ctx, s, x, y, { size, fam: o.fam || FAM, weight: o.weight || 800, color, align: o.align || 'center', baseline: 'middle', boil: 0, alpha: o.alpha == null ? 1 : o.alpha });
  const hand = (ctx, s, x, y, size, color, alpha = 1) => txt(ctx, s, x, y, size, color, { fam: 'Caveat', weight: 700, alpha });
  const big = (ctx, s, x, y, size, color, d = 7) => { txt(ctx, s, x + d, y + d, size, C.ink); txt(ctx, s, x, y, size, color); };
  const at = (ctx, x, y, s, rot, fn, sy) => { if (s <= 0.001) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, sy == null ? s : sy); fn(); ctx.restore(); };
  const pop = (t, t0, d = 0.22, k = 1.8) => (t < t0 ? 0 : ease.outBack(clamp((t - t0) / d), k));
  const H1 = (i, s = 1) => U.hash(i * 7.31 + s * 13.7);
  const decay = (t, t0, k = 8) => (t < t0 ? 0 : Math.exp(-(t - t0) * k));
  const flash = (ctx, t, t0, a = 0.5, col = '255,255,255') => { const f = a * decay(t, t0, 14); if (f > 0.01) { ctx.fillStyle = `rgba(${col},${f})`; ctx.fillRect(-50, -50, W + 100, H + 100); } };
  const countPassed = (t, list) => list.filter((x) => t >= x).length;

  // ---------- backgrounds: sky colour + falling snow + an ice rink floor with skate marks ----------
  const FLOOR = 1300;
  function sky(ctx, col, t, { stars = false } = {}) {
    ctx.fillStyle = col; ctx.fillRect(-200, -200, W + 400, H + 400);
    if (stars) for (let i = 0; i < 26; i++) { const x = H1(i, 4) * W, y = 40 + H1(i, 5) * 1100, s = 0.5 + 0.5 * Math.sin(t * 4 + i * 1.7); ctx.fillStyle = `rgba(255,246,231,${0.35 + 0.5 * s})`; ctx.beginPath(); ctx.arc(x, y, 3 + 3 * s, 0, TAU); ctx.fill(); }
    for (let i = 0; i < 34; i++) {
      const sp = 70 + 90 * H1(i, 2), x = H1(i, 1) * (W + 100) - 50 + 30 * Math.sin(t * 1.3 + i), y = ((H1(i, 3) * (H + 100) + t * sp) % (H + 100)) - 50, r = 4 + 7 * H1(i, 6);
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
  }
  function floor(ctx, t, tint = C.ice) {
    ctx.fillStyle = tint; ctx.beginPath(); ctx.moveTo(-100, FLOOR + 40); ctx.quadraticCurveTo(CX, FLOOR - 50, W + 100, FLOOR + 40); ctx.lineTo(W + 100, H + 100); ctx.lineTo(-100, H + 100); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.strokeStyle = 'rgba(48,109,182,0.22)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const y = FLOOR + 90 + i * 70, off = (t * 160 + i * 140) % 500; ctx.beginPath(); ctx.ellipse(off + 60, y, 160, 16, 0, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke(); }
  }
  // ---------- Pip ----------
  function pip(ctx, x, y, size, t, { tilt = 0, flip = false, squash = 0 } = {}) {
    const bob = Math.sin(t / BEAT * Math.PI) * 6;
    ctx.save(); ctx.translate(x, y + bob); ctx.rotate(tilt); ctx.scale((flip ? -1 : 1) * (1 + squash), 1 - squash);
    ctx.fillStyle = 'rgba(27,47,67,0.18)'; ctx.beginPath(); ctx.ellipse(0, size * 0.48 - bob, size * 0.42, size * 0.07, 0, 0, TAU); ctx.fill();
    ctx.drawImage(IMG.penguin, -size / 2, -size / 2, size, size);
    // a red scarf so Pip is "ours"
    ctx.fillStyle = C.coral; ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(3, size * 0.02);
    rr(ctx, -size * 0.27, size * 0.02, size * 0.54, size * 0.1, size * 0.05); ctx.fill(); ctx.stroke();
    rr(ctx, size * 0.12, size * 0.06, size * 0.1, size * 0.22, size * 0.04); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  // ---------- ten frames + snowballs ----------
  const CELL = 104, FX = CX - CELL * 2.5, FA = 560, FB = 800;
  const cellPos = (frameY, k) => ({ x: FX + CELL * (k % 5) + CELL / 2, y: frameY + CELL * Math.floor(k / 5) + CELL / 2 });
  function frame(ctx, x, y, glow = 0) {
    box(ctx, x, y, CELL * 5, CELL * 2, 16, '#FFFFFF', { lw: 8, sh: 10 });
    if (glow > 0.01) { ctx.fillStyle = `rgba(255,201,60,${0.75 * glow})`; rr(ctx, x, y, CELL * 5, CELL * 2, 16); ctx.fill(); }
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath();
    for (let i = 1; i < 5; i++) { ctx.moveTo(x + CELL * i, y); ctx.lineTo(x + CELL * i, y + CELL * 2); }
    ctx.moveTo(x, y + CELL); ctx.lineTo(x + CELL * 5, y + CELL); ctx.stroke();
  }
  function ball(ctx, x, y, col, r = 38, sq = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1 + sq, 1 - sq);
    ctx.fillStyle = col; ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(-r * 0.32, -r * 0.34, r * 0.24, 0, TAU); ctx.fill();
    ctx.restore();
  }
  const FLY = 0.32;
  // a snowball kicked from (sx, sy) that lands in its cell exactly at tl
  function kicked(ctx, t, tl, target, col, sx, sy) {
    if (t < tl - FLY) return;
    if (t < tl) { const u = (t - tl + FLY) / FLY, x = lerp(sx, target.x, u), y = lerp(sy, target.y, u) - 300 * Math.sin(Math.PI * u); ball(ctx, x, y, col, 34 + 4 * u); return; }
    const sq = 0.3 * decay(t, tl, 12) * Math.cos((t - tl) * 30);
    ball(ctx, target.x, target.y, col, 38, sq);
  }
  // ---------- the puzzle strip (numeral + word | mini frames | 10 + n), pieces snap together ----------
  function puzzle(ctx, t, snapT, n, word, { q = false } = {}) {
    const y = 1180, h = 124, a = clamp((t - snapT + 0.28) / 0.28), u = ease.inQuad(a);
    if (a <= 0) return;
    const shake = 10 * decay(t, snapT, 12) * Math.sin((t - snapT) * 50);
    const piece = (x0, x1, dx, fill, draw) => { ctx.save(); ctx.translate(dx, shake); box(ctx, x0, y - h / 2, x1 - x0, h, 20, fill, { lw: 7, sh: 8 }); draw((x0 + x1) / 2); ctx.restore(); };
    const off = (1 - u) * 700;
    piece(80, 340, -off, '#FFFFFF', (mx) => { txt(ctx, q ? '?' : String(n), mx, y - 12, 74, C.coral); hand(ctx, q ? 'what number?' : word, mx, y + 40, 34, C.ink); });
    ctx.save(); ctx.globalAlpha = a; piece(352, 648, 0, '#FFFFFF', (mx) => {
      const cs = 22, x0 = mx - cs * 2.5;
      for (const [fy, cnt, col] of [[y - 50, 10, C.blue], [y + 6, q ? 6 : n - 10, C.coral]]) {
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x0, fy, cs * 5, cs * 2); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath();
        for (let i = 0; i <= 5; i++) { ctx.moveTo(x0 + cs * i, fy); ctx.lineTo(x0 + cs * i, fy + cs * 2); }
        for (let j = 0; j <= 2; j++) { ctx.moveTo(x0, fy + cs * j); ctx.lineTo(x0 + cs * 5, fy + cs * j); } ctx.stroke();
        for (let k = 0; k < cnt; k++) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x0 + cs * (k % 5) + cs / 2, fy + cs * Math.floor(k / 5) + cs / 2, 8, 0, TAU); ctx.fill(); }
      }
    }); ctx.restore();
    piece(660, 920, off, '#FFFFFF', (mx) => txt(ctx, q ? '10 + 6' : `10 + ${n - 10}`, mx, y + 4, 66, C.teal));
    if (t >= snapT) { const g = decay(t, snapT, 5); if (g > 0.02) { ctx.strokeStyle = `rgba(255,201,60,${g})`; ctx.lineWidth = 14; rr(ctx, 64, y - h / 2 - 16, 872, h + 32, 30); ctx.stroke(); } }
  }
  function stripText(ctx, s, y, size, fill, color, t, t0, { rot = -0.03, slam = false } = {}) {
    if (t < t0) return;
    const w = G.measure(ctx, s, size, FAM, 800) + size * 0.9, h = size * 1.35;
    const u = slam ? lerp(2.4, 1, ease.outCubic(clamp((t - t0) / 0.16))) + 0.08 * decay(t, t0 + 0.16, 9) : ease.outBack(clamp((t - t0) / 0.22), 2);
    at(ctx, CX, y, u, rot, () => { box(ctx, -w / 2, -h / 2, w, h, h / 2, fill, { lw: 7, sh: 9 }); txt(ctx, s, 0, size * 0.05, size, color); });
  }
  function counter(ctx, t, s, last, col = '#FFFFFF') { at(ctx, CX, 440, 1 + 0.35 * decay(t, last, 10), 0, () => big(ctx, s, 0, 0, 104, col, 7)); }
  // camera: a slow skating sway + a punch on every hit
  function camera(ctx, t, hits, fn) {
    let z = 1, sh = 0; for (const h of hits) { z += 0.045 * decay(t, h, 9); sh += 12 * decay(t, h, 14); }
    const sx = 10 * Math.sin(t * Math.PI / (2 * BEAT)) + sh * Math.sin(t * 90), sy = sh * Math.cos(t * 77);
    ctx.save(); ctx.translate(CX + sx, 900 + sy); ctx.scale(z, z); ctx.translate(-CX, -900); fn(); ctx.restore();
  }

  // ---------- scene 0: hook (navy night rink) ----------
  function hookScene(ctx, t) {
    sky(ctx, C.ink, t, { stars: true }); floor(ctx, t);
    camera(ctx, t, [ev.ask], () => {
      // Pip skates in from the left and skids to a stop exactly on the question
      const u = clamp(t / ev.ask), x = lerp(40, CX, ease.outCubic(u)), skid = t >= ev.ask ? 0.18 * decay(t, ev.ask, 6) * Math.sin((t - ev.ask) * 18) : -0.18 * (1 - u);
      if (t < ev.ask) { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (const dy of [0, 26]) { ctx.beginPath(); ctx.moveTo(x - 320, 1395 + dy); ctx.lineTo(x - 80, 1395 + dy); ctx.stroke(); } }
      if (t >= ev.ask) for (let i = 0; i < 10; i++) { const a = t - ev.ask, ang = Math.PI + (H1(i, 9) - 0.5) * 1.4, v = 380 + 300 * H1(i, 8); if (a < 0.6) { ctx.fillStyle = `rgba(255,255,255,${1 - a / 0.6})`; ctx.beginPath(); ctx.arc(x - 60 + Math.cos(ang) * v * a, 1400 + Math.sin(ang) * v * a * 0.4 + 300 * a * a, 9, 0, TAU); ctx.fill(); } }
      pip(ctx, x, 1060, 600, t, { tilt: skid, squash: t >= ev.ask ? 0.1 * decay(t, ev.ask, 10) : 0 });
    });
    stripText(ctx, 'IS 14 TEN AND 4 MORE?', 300, 60, C.sun, C.ink, t, ev.ask, { rot: -0.03, slam: true });
    if (t >= ev.pip) at(ctx, CX, 420, pop(t, ev.pip), 0.02, () => hand(ctx, 'Count it with Pip!', 0, 0, 84, '#FFFFFF'));
    flash(ctx, t, ev.ask, 0.45);
  }
  // ---------- scene 1: round 1 (blue) ----------
  const KICK = { x: 255, y: 1330 };
  function pipKicker(ctx, t, lands) {
    let tilt = 0; for (const tl of lands) { const a = t - (tl - FLY); if (a >= 0 && a < 0.25) tilt = -0.22 * Math.sin(Math.PI * a / 0.25); }
    pip(ctx, 175, 1390, 230, t, { tilt });
  }
  function round1(ctx, t) {
    sky(ctx, C.blue, t); floor(ctx, t);
    const nT = countPassed(t, r1.tens), nO = countPassed(t, r1.ones);
    camera(ctx, t, [r1.ten, r1.snap], () => {
      frame(ctx, FX, FA, decay(t, r1.ten, 4)); frame(ctx, FX, FB);
      r1.tens.forEach((tl, k) => kicked(ctx, t, tl, cellPos(FA, k), C.blue, KICK.x, KICK.y));
      r1.ones.forEach((tl, k) => kicked(ctx, t, tl, cellPos(FB, k), C.coral, KICK.x, KICK.y));
      pipKicker(ctx, t, [...r1.tens, ...r1.ones]);
      puzzle(ctx, t, r1.snap, 14, 'fourteen');
    });
    stripText(ctx, 'ROUND 1 · COUNT WITH PIP!', 290, 50, C.sun, C.ink, t, T(1, 0) - 0.3, { rot: 0.02 });
    if (t >= r1.ten && nO === 0) counter(ctx, t, 'TEN!', r1.ten, C.sun);
    else if (nO > 0) counter(ctx, t, String(10 + nO), r1.ones[nO - 1]);
    else if (nT > 0) counter(ctx, t, String(nT), r1.tens[nT - 1]);
    if (t >= r1.snap) at(ctx, CX + 300, 440, pop(t, r1.snap, 0.25), 0.1, () => hand(ctx, 'yes!', 0, 0, 80, C.sun));
    flash(ctx, t, r1.ten, 0.4); flash(ctx, t, r1.snap, 0.35);
  }
  // ---------- scene 2: round 2 (purple, faster) ----------
  function round2(ctx, t) {
    sky(ctx, C.purple, t); floor(ctx, t);
    const nO = countPassed(t, r2.ones);
    camera(ctx, t, [r2.ten, r2.snap], () => {
      // the whole ten skids in from the left, lands on the beat
      const a = clamp((t - r2.ten + 0.3) / 0.3), x = lerp(-700, FX, ease.inQuad(a)) + (t >= r2.ten ? 30 * decay(t, r2.ten, 9) * Math.sin((t - r2.ten) * 30) : 0);
      frame(ctx, FX, FB);
      if (t < r2.ten) { ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 10; for (const dy of [30, 100, 170]) { ctx.beginPath(); ctx.moveTo(x - 260, FA + dy); ctx.lineTo(x - 30, FA + dy); ctx.stroke(); } }
      ctx.save(); ctx.translate(x - FX, 0); frame(ctx, FX, FA, decay(t, r2.ten, 4)); for (let k = 0; k < 10; k++) { const p = cellPos(FA, k); ball(ctx, p.x, p.y, C.blue); } ctx.restore();
      r2.ones.forEach((tl, k) => kicked(ctx, t, tl, cellPos(FB, k), C.coral, KICK.x, KICK.y));
      pipKicker(ctx, t, r2.ones);
      puzzle(ctx, t, r2.snap, 17, 'seventeen');
    });
    stripText(ctx, 'ROUND 2 · FASTER!', 290, 58, C.coral, '#FFFFFF', t, r2.start, { rot: -0.03, slam: true });
    if (t >= r2.ten && nO === 0) counter(ctx, t, 'TEN!', r2.ten, C.sun);
    else if (nO > 0) counter(ctx, t, String(10 + nO), r2.ones[nO - 1]);
    if (t >= r2.snap) at(ctx, CX - 300, 440, pop(t, r2.snap, 0.25), -0.1, () => hand(ctx, 'wow!', 0, 0, 80, C.sun));
    flash(ctx, t, r2.ten, 0.4); flash(ctx, t, r2.snap, 0.35);
  }
  // ---------- scene 3: your turn (coral) ----------
  const TRK = { x0: 140, x1: 860, y: 1185 };
  function turnScene(ctx, t) {
    sky(ctx, C.coral, t); floor(ctx, t);
    const done = t >= turn.time;
    camera(ctx, t, [turn.time], () => {
      frame(ctx, FX, FA); frame(ctx, FX, FB);
      for (let k = 0; k < 10; k++) { const p = cellPos(FA, k); ball(ctx, p.x, p.y, C.blue); }
      for (let k = 0; k < 6; k++) { const p = cellPos(FB, k); ball(ctx, p.x, p.y, C.coral); }
      if (!done) {
        // the timer track: Pip skates from flag to flag, one flag per beat
        box(ctx, TRK.x0 - 40, TRK.y - 36, TRK.x1 - TRK.x0 + 80, 72, 36, '#FFFFFF', { lw: 7, sh: 8 });
        const u = clamp((t - turn.go) / (turn.time - turn.go));
        ctx.fillStyle = C.sun; rr(ctx, TRK.x0 - 28, TRK.y - 24, Math.max(48, (TRK.x1 - TRK.x0 + 56) * u), 48, 24); ctx.fill();
        turn.ticks.forEach((tk, i) => { const fx = lerp(TRK.x0, TRK.x1, (i + 1) / 4), on = t >= tk; at(ctx, fx, TRK.y, 1 + 0.4 * decay(t, tk, 10), 0, () => { ctx.fillStyle = on ? C.ink : '#c9d3dd'; ctx.beginPath(); ctx.arc(0, 0, 16, 0, TAU); ctx.fill(); }); });
        pip(ctx, lerp(TRK.x0, TRK.x1, ease.inOutSine ? ease.inOutSine(u) : u), TRK.y - 70, 130, t, { tilt: -0.12 });
        // beat number above the frames
        const i = countPassed(t, turn.ticks);
        if (i > 0) at(ctx, CX, 440, 1 + 0.35 * decay(t, turn.ticks[i - 1], 10), 0, () => { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(6, 6, 58, 0, TAU); ctx.fill(); ctx.fillStyle = C.sun; ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 58, 0, TAU); ctx.fill(); ctx.stroke(); txt(ctx, String(5 - i), 0, 5, 80, C.ink); });
        else at(ctx, CX, 440, pop(t, turn.start + 0.1), 0, () => big(ctx, 'What number?', 0, 0, 84, '#FFFFFF', 6));
      } else {
        puzzle(ctx, t, turn.time, 16, '', { q: true });
        pip(ctx, 820, 1400, 200, t, { tilt: 0.12 * Math.sin(t * 6) });
      }
    });
    if (!done) stripText(ctx, 'YOUR TURN · PAUSE & COUNT!', 290, 52, C.sun, C.ink, t, turn.start + 0.05, { rot: 0.025 });
    if (done) {
      // the ice cracks: jagged lines from the centre of the track
      const a = t - turn.time;
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 7; ctx.lineJoin = 'round';
      for (let i = 0; i < 9; i++) { const ang = (i / 9) * TAU + H1(i, 12) * 0.5, L = Math.min(1, a / 0.12) * (380 + 420 * H1(i, 13)); ctx.beginPath(); ctx.moveTo(CX, TRK.y); let px = CX, py = TRK.y; for (let s = 1; s <= 5; s++) { const d = L * s / 5, j = (H1(i * 7 + s, 14) - 0.5) * 70; px = CX + Math.cos(ang) * d - Math.sin(ang) * j; py = TRK.y + Math.sin(ang) * d + Math.cos(ang) * j; ctx.lineTo(px, py); } ctx.globalAlpha = Math.max(0, 1 - a / 0.9); ctx.stroke(); }
      ctx.restore();
      at(ctx, CX, 300, 1 + 0.4 * decay(t, turn.time, 10), -0.03, () => { box(ctx, -360, -54, 720, 108, 28, C.purple, { lw: 7, sh: 9 }); txt(ctx, 'COMMENT THE NUMBER!', 0, 4, 60, '#FFFFFF'); });
      if (t >= turn.time && t < turn.comment) at(ctx, CX, 475, 1 + 0.5 * decay(t, turn.time, 9), 0.05, () => big(ctx, 'TIME!', 0, 0, 110, C.sun, 7));
      if (t >= turn.comment) at(ctx, CX, 440, pop(t, turn.comment), 0.02, () => { box(ctx, -250, -46, 500, 92, 46, C.cream, { lw: 6, sh: 7 }); txt(ctx, '10 + 6 = ?', 0, 3, 60, C.ink); });
      if (t >= turn.tag) at(ctx, 420, 1380, pop(t, turn.tag), -0.03, () => { hand(ctx, '+ tag a teacher friend', 0, 0, 62, '#FFFFFF'); });
    }
    flash(ctx, t, turn.time, 0.6);
  }
  // ---------- scene 4: product (green) ----------
  function productScene(ctx, t) {
    ctx.fillStyle = C.green; ctx.fillRect(-100, -100, W + 200, H + 200);
    // ice-blue polka snow drifting up
    for (let i = 0; i < 22; i++) { const x = H1(i, 30) * W, y = H - (((H1(i, 31) * H) + (t - ev.product) * (90 + 80 * H1(i, 32))) % (H + 80)), r = 10 + 14 * H1(i, 33); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
    at(ctx, CX, 290, pop(t, ev.product + 0.05, 0.3), -0.02, () => big(ctx, 'TEEN NUMBERS 11-20', 0, 0, 84, '#FFFFFF', 7));
    hand(ctx, 'Ten and some more!', CX, 385, 62, C.cream, clamp((t - ev.product - 0.25) / 0.2));
    at(ctx, CX, 790, 1, -0.025 + 0.012 * Math.sin(t * 1.5), () => {
      const z = 640; ctx.fillStyle = C.ink; ctx.fillRect(-z / 2 + 16, -z / 2 + 16, z, z); ctx.drawImage(IMG.cover, -z / 2, -z / 2, z, z); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.strokeRect(-z / 2, -z / 2, z, z);
    });
    // pills skate in from alternating sides
    [['4 CENTERS', C.blue], ['44 PAGES', C.purple], ['COLOR + B&W', C.coral]].forEach(([s, col], i) => {
      const t0 = ev.pills[i]; if (t < t0 - 0.15) return;
      const u = clamp((t - t0 + 0.15) / 0.15), side = i % 2 ? 1 : -1, x = lerp(CX + side * 900, CX, ease.outCubic(u)), y = 1190 + i * 0;
      const px = [205, 500, 790][i];
      at(ctx, lerp(px + side * 900, px, ease.outCubic(u)), 1235, 1, side * 0.1 * decay(t, t0, 8), () => { box(ctx, -140, -44, 280, 88, 44, col, { lw: 7, sh: 8 }); txt(ctx, s, 0, 4, 42, '#FFFFFF'); });
    });
    if (t >= ev.stamp) {
      const k = t - ev.stamp, s = lerp(3, 1, ease.outCubic(clamp(k / 0.12)));
      at(ctx, 790, 590, s, 0.2, () => { ctx.fillStyle = C.sun; ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, 122, 0, TAU); ctx.fill(); ctx.stroke(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); ctx.stroke(); txt(ctx, 'NEW', 0, -22, 70, C.ink); txt(ctx, 'ON TPT', 0, 40, 40, C.coral); });
      flash(ctx, t, ev.stamp, 0.5);
    }
    if (t >= ev.bio) at(ctx, CX, 1375, pop(t, ev.bio), 0, () => { box(ctx, -300, -46, 600, 92, 46, C.ink, { lw: 0, sh: 0 }); txt(ctx, 'Tap the link in bio', 0, 3, 52, C.sun); });
  }
  // ---------- scene 5: end card (yellow) ----------
  function sun(ctx, x, y, r, t) {
    ctx.save(); ctx.translate(x, y); ctx.save(); ctx.rotate(t * 0.5);
    for (let i = 0; i < 10; i++) { ctx.rotate(TAU / 10); ctx.fillStyle = C.sun; ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(3, r * 0.08); rr(ctx, -r * 0.11, -r * 1.42, r * 0.22, r * 0.34, r * 0.08); ctx.fill(); ctx.stroke(); }
    ctx.restore(); ctx.fillStyle = C.sun; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.lineWidth = Math.max(4, r * 0.1); ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  }
  function endScene(ctx, t) {
    ctx.fillStyle = C.sun; ctx.fillRect(-100, -100, W + 200, H + 200);
    for (let i = 0; i < 18; i++) { const x = H1(i, 21) * W, y = ((H1(i, 22) * H + (t - ev.end) * (140 + 160 * H1(i, 23))) % (H + 100)) - 50, sz = 46 + 24 * H1(i, 24); at(ctx, x, y, 1, t * 0.8 + i, () => { ctx.globalAlpha = 0.85; ctx.drawImage(IMG.snowflake, -sz / 2, -sz / 2, sz, sz); ctx.globalAlpha = 1; }); }
    at(ctx, CX, 720, 1 + 0.3 * decay(t, ev.end, 9), 0, () => {
      const fs = 70, a = G.measure(ctx, 'TEACHORA ', fs, FAM, 800), b = G.measure(ctx, 'STUDIO', fs, FAM, 800), inner = 100 + a + b, x0 = -inner / 2;
      box(ctx, x0 - 45, -70, inner + 90, 140, 70, '#FFFFFF', { lw: 7, sh: 10, stroke: C.ink }); sun(ctx, x0 + 36, 0, 36, t);
      txt(ctx, 'TEACHORA', x0 + 100, 5, fs, C.ink, { align: 'left' }); txt(ctx, 'STUDIO', x0 + 100 + a, 5, fs, C.coral, { align: 'left' });
    });
    at(ctx, CX, 930, pop(t, ev.end + 0.15), 0, () => { txt(ctx, 'Winter Teen Numbers Centers', 0, 0, 58, C.ink); big(ctx, 'NEW ON TPT', 0, 95, 82, '#FFFFFF', 6); });
    pip(ctx, 790, 1240, 230, t, { tilt: 0.1 * Math.sin(t * 5) });
    if (t >= ev.endBio) hand(ctx, 'tap the link in bio', 400, 1250, 84, C.ink, clamp((t - ev.endBio) / 0.15));
    flash(ctx, t, ev.end, 0.7, '27,47,67');
  }
  // ---------- transitions ----------
  // 1. Pip streaks across and drags the new colour behind him (hook -> round 1)
  function skateWipe(ctx, t, t0, t1, A, B) {
    const u = clamp((t - t0) / (t1 - t0)), x = lerp(-200, W + 200, ease.inOutCubic(u));
    A(ctx, t); ctx.save(); ctx.beginPath(); ctx.rect(-100, -100, x + 100, H + 200); ctx.clip(); B(ctx, t); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 10; for (const dy of [-200, 0, 200]) { ctx.beginPath(); ctx.moveTo(x - 300, 950 + dy); ctx.lineTo(x - 60, 950 + dy); ctx.stroke(); }
    pip(ctx, x, 950, 320, t, { tilt: 0.35 });
  }
  // 2. diamond reveal from the centre (round 1 -> round 2)
  function diamond(ctx, t, t0, t1, A, B) {
    const u = ease.inCubic(clamp((t - t0) / (t1 - t0))), R = 2200 * u;
    A(ctx, t); ctx.save(); ctx.beginPath(); ctx.moveTo(CX, 900 - R); ctx.lineTo(CX + R, 900); ctx.lineTo(CX, 900 + R); ctx.lineTo(CX - R, 900); ctx.closePath(); ctx.clip(); B(ctx, t); ctx.restore();
    ctx.save(); ctx.strokeStyle = C.sun; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(CX, 900 - R); ctx.lineTo(CX + R, 900); ctx.lineTo(CX, 900 + R); ctx.lineTo(CX - R, 900); ctx.closePath(); ctx.stroke(); ctx.restore();
  }
  // 3. camera tilts up: the old scene slides up, the new rises from below (round 2 -> your turn)
  function tiltUp(ctx, t, t0, t1, A, B) {
    const u = ease.inOutCubic(clamp((t - t0) / (t1 - t0))), dy = u * H;
    ctx.save(); ctx.translate(0, -dy); A(ctx, t); ctx.restore(); ctx.save(); ctx.translate(0, H - dy); B(ctx, t); ctx.restore();
  }
  // 4. zoom through an empty ten-frame cell (your turn -> product)
  function cellZoom(ctx, t, t0, t1, A, B) {
    const p = cellPos(FB, 9);
    if (t < (t0 + t1) / 2) { const u = ease.inCubic(clamp((t - t0) / ((t1 - t0) / 2))), z = 1 + 14 * u; ctx.save(); ctx.translate(p.x, p.y); ctx.scale(z, z); ctx.rotate(u * 0.3); ctx.translate(-p.x, -p.y); A(ctx, t); ctx.restore(); }
    else { const u = ease.outCubic(clamp((t - (t0 + t1) / 2) / ((t1 - t0) / 2))), z = lerp(0.6, 1, u); ctx.save(); ctx.translate(CX, 900); ctx.scale(z, z); ctx.rotate((1 - u) * -0.2); ctx.translate(-CX, -900); B(ctx, t); ctx.restore(); }
  }
  // 5. venetian blinds close onto the end card (product -> end)
  function blinds(ctx, t, t0, t1, A, B) {
    const u = ease.inOutQuad(clamp((t - t0) / (t1 - t0))), n = 12, bh = H / n;
    A(ctx, t); ctx.save(); ctx.beginPath(); for (let i = 0; i < n; i++) ctx.rect(-100, i * bh, W + 200, bh * u); ctx.clip(); B(ctx, t); ctx.restore();
  }
  Studio.film({
    async init() { await Studio.loadFont(FAM, 'assets/Baloo2.ttf', '400 800'); IMG.cover = await Studio.loadImage('assets/cover.png'); for (const k of ['penguin', 'snowflake']) IMG[k] = await Studio.loadImage(`assets/${k}.svg`); },
    draw(ctx, t) {
      const w1 = [T(1) - 0.42, T(1) - 0.08], w2 = [r2.start - 0.2, r2.start + 0.05], w3 = [T(5) - 0.28, T(5) + 0.02], w4 = [T(7) - 0.3, T(7) + 0.12], w5 = [T(9) - 0.26, T(9)];
      if (t < w1[0]) return hookScene(ctx, t);
      if (t < w1[1]) return skateWipe(ctx, t, w1[0], w1[1], hookScene, round1);
      if (t < w2[0]) return round1(ctx, t);
      if (t < w2[1]) return diamond(ctx, t, w2[0], w2[1], round1, round2);
      if (t < w3[0]) return round2(ctx, t);
      if (t < w3[1]) return tiltUp(ctx, t, w3[0], w3[1], round2, turnScene);
      if (t < w4[0]) return turnScene(ctx, t);
      if (t < w4[1]) return cellZoom(ctx, t, w4[0], w4[1], turnScene, productScene);
      if (t < w5[0]) return productScene(ctx, t);
      if (t < w5[1]) return blinds(ctx, t, w5[0], w5[1], productScene, endScene);
      return endScene(ctx, t);
    },
    post: { paper: 0, vignette: 0, grain: 0 }, fadeOut: 0.4,
  });
})();
