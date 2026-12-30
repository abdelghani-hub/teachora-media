// THE FILM — 100th Day Parade. Hook: blocks 1-0-0 drop on the drum, "Can your class count to 100 BY TENS?".
// Round 1 (cream): ten marching tens (10 cubes, legs, band hats) march in from the right, one per beat; the
// counter flips 10..100, confetti cannons + crown at 100. Your turn (green): seven rods march in from the left,
// a bass drum counts 3-2-1, the whistle stops them on "?" -> comment + tag a teacher. Product (purple), end (coral).
// Transitions: ribbon sweep, barn-door curtains, checkerboard flip, clock wipe.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { ev, C, T, hook, r1, turn, BEAT } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H, FAM = 'Baloo 2', CX = 500, TAU = Math.PI * 2;
  const IMG = {};
  const PAL = [C.coral, C.teal, C.blue, C.green, C.purple, C.sun];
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
  const step = (t) => Math.abs(Math.sin((t - S.T(0)) / BEAT * Math.PI)); // 0 on every beat
  function pill(ctx, s, x, y, size, fill, col, { pad = 34, h = size * 1.45 } = {}) {
    const w = G.measure(ctx, s, size, FAM, 800) + pad * 2; box(ctx, x - w / 2, y - h / 2, w, h, h / 2, fill, { lw: 6, sh: 8 }); txt(ctx, s, x, y + size * 0.06, size, col);
  }

  // ---------- backgrounds ----------
  function stripes(ctx, col, t, alt = 'rgba(255,255,255,0.08)') {
    ctx.fillStyle = col; ctx.fillRect(-200, -200, W + 400, H + 400);
    ctx.save(); ctx.fillStyle = alt; const off = (t * 120) % 160;
    for (let x = -H; x < W + H; x += 160) { ctx.beginPath(); ctx.moveTo(x + off, -50); ctx.lineTo(x + off + 70, -50); ctx.lineTo(x + off + 70 - H, H + 50); ctx.lineTo(x + off - H, H + 50); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  function dots(ctx, col, dot) {
    ctx.fillStyle = col; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.fillStyle = dot;
    for (let y = 20; y < H; y += 48) for (let x = 20; x < W; x += 48) { ctx.beginPath(); ctx.arc(x, y, 3.5, 0, TAU); ctx.fill(); }
  }
  // ---------- a marching ten: 10 cubes, legs, eyes, a band hat with a plume ----------
  function rod(ctx, x, yb, cw, ch, col, t, { moving = true, phase = 0, sq = 0, eyes = true } = {}) {
    const lift = moving ? step(t + phase) : 0, hh = ch * 10;
    ctx.save(); ctx.translate(x, yb - lift * 10); ctx.scale(1 + sq, 1 - sq);
    // legs (alternate steps)
    const sw = moving ? Math.sin((t + phase) / BEAT * Math.PI) : 0;
    ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (const [dx, s] of [[-cw * 0.22, 1], [cw * 0.22, -1]]) { ctx.beginPath(); ctx.moveTo(dx, -4); ctx.lineTo(dx + s * sw * 10, 26 - Math.max(0, s * sw) * 10); ctx.stroke(); }
    // cubes
    for (let k = 0; k < 10; k++) { const y = -hh + k * ch; ctx.fillStyle = col; ctx.strokeStyle = C.ink; ctx.lineWidth = 5; rr(ctx, -cw / 2, y, cw, ch, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.28)'; rr(ctx, -cw / 2 + 7, y + 6, cw * 0.32, ch * 0.22, 3); ctx.fill(); }
    if (eyes) { ctx.fillStyle = C.ink; for (const dx of [-cw * 0.18, cw * 0.18]) { ctx.beginPath(); ctx.arc(dx, -hh + ch * 0.52, cw * 0.075, 0, TAU); ctx.fill(); } }
    // hat
    ctx.fillStyle = C.ink; rr(ctx, -cw * 0.38, -hh - ch * 0.85, cw * 0.76, ch * 0.85, 5); ctx.fill();
    ctx.fillStyle = C.sun; rr(ctx, -cw * 0.48, -hh - ch * 0.18, cw * 0.96, ch * 0.24, 4); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = C.coral; ctx.beginPath(); ctx.ellipse(0, -hh - ch * 1.15, cw * 0.12, ch * 0.42, 0.15 * sw, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  // ---------- confetti cannon: particles from (ox, oy) fired at t0, gravity, spin ----------
  function confetti(ctx, t, t0, ox, oy, dir, n, seed) {
    const dt = t - t0; if (dt < 0 || dt > 2.4) return;
    for (let i = 0; i < n; i++) {
      const a = dir + (H1(i, seed) - 0.5) * 0.9, sp = 1300 + 1100 * H1(i, seed + 1), drag = Math.exp(-dt * 1.6);
      const d = sp * (1 - drag) / 1.6, x = ox + Math.cos(a) * d + Math.sin(dt * 3 + i) * 20, y = oy + Math.sin(a) * d + 380 * dt * dt;
      at(ctx, x, y, 1, dt * (4 + 6 * H1(i, seed + 2)) + i, () => { ctx.globalAlpha = clamp(2.4 - dt); ctx.fillStyle = PAL[i % 6]; ctx.fillRect(-11, -6, 22, 12); ctx.globalAlpha = 1; }, Math.cos(dt * 9 + i));
    }
  }
  function fallingConfetti(ctx, t, t0, n, seed) {
    for (let i = 0; i < n; i++) { const x = H1(i, seed) * W + 40 * Math.sin(t * 2 + i), y = ((H1(i, seed + 1) * H + (t - t0) * (160 + 140 * H1(i, seed + 2))) % (H + 80)) - 40; at(ctx, x, y, 1, t * 3 + i, () => { ctx.fillStyle = PAL[i % 6]; ctx.fillRect(-10, -6, 20, 12); }, Math.cos(t * 6 + i)); }
  }
  function crown(ctx, x, y, s) {
    at(ctx, x, y, s, 0, () => {
      ctx.fillStyle = C.sun; ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-120, 50); ctx.lineTo(-120, -20); ctx.lineTo(-70, 15); ctx.lineTo(0, -60); ctx.lineTo(70, 15); ctx.lineTo(120, -20); ctx.lineTo(120, 50); ctx.closePath(); ctx.fill(); ctx.stroke();
      for (const [cx, cy] of [[-120, -28], [0, -68], [120, -28]]) { ctx.fillStyle = C.coral; ctx.beginPath(); ctx.arc(cx, cy, 16, 0, TAU); ctx.fill(); ctx.stroke(); }
    });
  }
  function block(ctx, x, y, s, ch, fill, rot) {
    at(ctx, x, y, 1, rot, () => { box(ctx, -s / 2, -s / 2, s, s, s * 0.16, fill, { lw: 8, sh: 12 }); txt(ctx, ch, 0, s * 0.06, s * 0.66, '#FFFFFF'); });
  }

  // ---------- scene 1: hook (blue, moving stripes) ----------
  const BX = [300, 500, 700], BCOL = [C.coral, C.teal, C.blue];
  function hookScene(ctx, t) {
    stripes(ctx, C.blue, t);
    const camS = 1 + 0.05 * decay(t, hook.ask, 7);
    ctx.save(); ctx.translate(CX, 900); ctx.scale(camS, camS); ctx.translate(-CX, -900);
    if (t >= hook.ask) { const a = pop(t, hook.ask, 0.25); at(ctx, CX, 330, a, -0.03, () => { big(ctx, 'CAN YOUR CLASS', 0, 0, 92, '#FFFFFF'); big(ctx, 'COUNT TO', 0, 105, 92, '#FFFFFF'); }); }
    hook.blocks.forEach((tl, k) => {
      const t0 = tl - 0.36, Y = 720; if (t < t0) return;
      let y, sq = 0;
      if (t < tl) { const u = (t - t0) / 0.36; y = lerp(-220, Y, u * u); }
      else { y = Y - step(t) * 14 * (t > hook.ask ? 1 : 0); sq = 0.18 * decay(t, tl, 12); }
      at(ctx, BX[k], y, 1, 0, () => block(ctx, 0, 0, 180, ['1', '0', '0'][k], BCOL[k], (k - 1) * 0.06), 1);
      if (sq > 0.01) { ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(BX[k] + d * 100, Y + 80); ctx.lineTo(BX[k] + d * (100 + 60 * (1 - sq * 4)), Y + 100); ctx.stroke(); } }
    });
    if (t >= hook.tens) at(ctx, CX, 960, pop(t, hook.tens, 0.25, 2.4), 0.04, () => pill(ctx, 'BY TENS?', 0, 0, 104, C.sun, C.ink, { pad: 50 }));
    // a little marching ten peeks in at the bottom from the start
    const px = lerp(1180, 820, ease.outCubic(clamp(t / 0.9)));
    rod(ctx, px, 1460, 52, 26, C.coral, t, { eyes: true });
    rod(ctx, px - 110, 1460, 52, 26, C.teal, t, { phase: 0.2 });
    ctx.restore();
    flash(ctx, t, hook.ask, 0.55);
    flash(ctx, t, hook.blocks[2], 0.3);
  }

  // ---------- scene 2: round 1, count by 10s (cream) ----------
  const RX = (k) => 108 + k * 86, RB = 1330, RW = 66, RH = 50;
  const RCOL = [C.coral, C.teal, C.blue, C.green, C.purple, C.coral, C.teal, C.blue, C.green, C.purple];
  function round1(ctx, t) {
    dots(ctx, C.cream, 'rgba(27,47,67,0.12)');
    const n = countPassed(t, r1.rods), hit = n ? r1.rods[n - 1] : -9;
    const punch = 1 + 0.025 * decay(t, hit, 10) + 0.06 * decay(t, r1.hundred, 6);
    ctx.save(); ctx.translate(CX, 900); ctx.scale(punch, punch); ctx.translate(-CX, -900 + step(t) * 5);
    if (t < r1.hundred) pill(ctx, 'COUNT BY 10s!', CX, 270, 74, C.teal, '#FFFFFF');
    // floor
    ctx.fillStyle = 'rgba(27,47,67,0.12)'; rr(ctx, 40, RB + 18, 920, 16, 8); ctx.fill();
    for (let k = 0; k < 10; k++) {
      const tl = r1.rods[k], t0 = tl - 0.5; if (t < t0) continue;
      const x = t < tl ? lerp(W + 80, RX(k), ease.outQuad((t - t0) / 0.5)) : RX(k);
      rod(ctx, x, RB, RW, RH, RCOL[k], t, { phase: k * 0.07, sq: 0.15 * decay(t, tl, 12) });
      if (t >= tl) at(ctx, RX(k), RB + 80, pop(t, tl, 0.2), 0, () => hand(ctx, String((k + 1) * 10), 0, 0, 52, C.ink));
    }
    // counter
    const val = n * 10;
    if (t < r1.hundred) { if (n) at(ctx, CX, 500, 1 + 0.25 * decay(t, hit, 10), 0, () => big(ctx, String(val), 0, 0, 200, C.blue, 9)); }
    else {
      at(ctx, CX, 560, pop(t, r1.hundred, 0.3, 2.6), Math.sin((t - r1.hundred) * 6) * 0.04 * decay(t, r1.hundred, 2), () => big(ctx, '100!', 0, 0, 230, C.sun, 10));
      const cy = t < r1.crown + 0.2 ? lerp(-150, 400, ease.outBounce(clamp((t - r1.crown) / 0.2 + 0))) : 400;
      if (t >= r1.crown - 0.0) crown(ctx, CX, t < r1.crown ? -200 : cy, 0.75);
    }
    ctx.restore();
    confetti(ctx, t, r1.hundred, 30, 1500, -1.15, 70, 3);
    confetti(ctx, t, r1.hundred, 970, 1500, -2.0, 70, 9);
    flash(ctx, t, r1.hundred, 0.55);
    flash(ctx, t, r1.rods[0], 0.5, '255,201,60');
  }

  // ---------- scene 3: your turn (green) ----------
  const TX = (k) => 170 + k * 110, TB = 1060, TW = 74, TH = 48;
  function drum(ctx, x, y, r, label, hitT, t) {
    const sq = 0.08 * decay(t, hitT, 14);
    at(ctx, x, y, 1, 0, () => {
      box(ctx, -r * 1.05, -r * 0.2, r * 2.1, r * 0.9, 20, C.coral, { lw: 7, sh: 10 });
      ctx.strokeStyle = C.sun; ctx.lineWidth = 8; ctx.beginPath(); for (let i = 0; i <= 6; i++) { const xx = -r + i * r / 3; ctx.moveTo(xx, -r * 0.15); ctx.lineTo(xx + (i % 2 ? -r / 3 : r / 3), r * 0.65); } ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(0, -r * 0.2, r * 1.05 * (1 + sq), r * 0.42 * (1 - sq), 0, 0, TAU); ctx.fill(); ctx.stroke();
      if (label) at(ctx, 0, -r * 0.22, 1 + 0.4 * decay(t, hitT, 10), 0, () => txt(ctx, label, 0, 4, r * 0.62, label === '?' ? C.coral : C.ink));
    });
  }
  function turnScene(ctx, t) {
    stripes(ctx, C.green, t, 'rgba(255,255,255,0.07)');
    const stopped = t >= turn.whistle;
    ctx.save(); ctx.translate(0, stopped ? 0 : step(t) * 5);
    at(ctx, CX, 270, pop(t, turn.start + 0.08, 0.25), -0.03, () => pill(ctx, 'YOUR TURN!', 0, 0, 84, C.sun, C.ink));
    if (t >= turn.ask && t < turn.tag) at(ctx, CX, 410, pop(t, turn.ask, 0.22), 0, () => big(ctx, 'How many cubes?', 0, 0, 76, '#FFFFFF', 5));
    if (t >= turn.tag) at(ctx, CX, 410, pop(t, turn.tag, 0.25), 0.02, () => pill(ctx, 'tag a teacher friend!', 0, 0, 56, '#FFFFFF', C.ink));
    for (let k = 0; k < 7; k++) {
      const tl = turn.rods[k], t0 = tl - 0.42; if (t < t0) continue;
      const x = t < tl ? lerp(-90, TX(k), ease.outQuad((t - t0) / 0.42)) : TX(k);
      rod(ctx, x, TB, TW, TH, RCOL[k + 2], stopped ? turn.whistle : t, { moving: !stopped, phase: k * 0.05, sq: 0.14 * decay(t, tl, 12) + 0.1 * decay(t, turn.whistle, 10) });
    }
    // bass drum countdown
    if (t >= turn.ask) {
      const ci = countPassed(t, turn.counts), label = stopped ? '?' : ci ? String(3 - ci + 1) : '', hitT = stopped ? turn.whistle : ci ? turn.counts[ci - 1] : -9;
      at(ctx, CX, 1270, pop(t, turn.ask, 0.25), 0, () => drum(ctx, 0, 0, 115, label, hitT, t));
      // mallet
      if (!stopped && ci) { const a = -0.9 + 0.9 * (1 - decay(t, hitT, 9)); at(ctx, CX + 190, 1150, 1, a, () => { ctx.strokeStyle = C.ink; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-110, 40); ctx.stroke(); ctx.fillStyle = C.cream; ctx.beginPath(); ctx.arc(-115, 42, 24, 0, TAU); ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); }); }
    }
    if (stopped) at(ctx, 815, 640, pop(t, turn.whistle, 0.2, 2.4), 0.12, () => pill(ctx, 'STOP!', 0, 0, 60, C.coral, '#FFFFFF'));
    if (t >= turn.comment) hand(ctx, 'comment your answer!', CX, 1450, 76, '#FFFFFF', clamp((t - turn.comment) / 0.12));
    ctx.restore();
    flash(ctx, t, turn.whistle, 0.6);
  }

  // ---------- scene 4: product (purple) ----------
  function productScene(ctx, t) {
    dots(ctx, C.purple, 'rgba(255,255,255,0.12)');
    fallingConfetti(ctx, t, ev.product, 16, 31);
    const u = ease.outBack(clamp((t - ev.product) / 0.4), 1.4), y = lerp(1500, 690, u);
    at(ctx, CX, y, 1, -0.025 + 0.012 * Math.sin(t * 2), () => { ctx.fillStyle = C.ink; ctx.fillRect(-350, -350, 720, 720); ctx.drawImage(IMG.cover, -360, -360, 720, 720); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.strokeRect(-360, -360, 720, 720); });
    const P = [['18 printables', 290, 1150, C.sun], ['29 pages', 710, 1150, C.sun], ['math + literacy', 290, 1260, '#FFFFFF'], ['crown + certificate', 710, 1260, '#FFFFFF']];
    P.forEach(([s, x, yy, f], k) => at(ctx, x, yy, pop(t, ev.pills[k], 0.22), 0, () => pill(ctx, s, 0, 0, 42, f, C.ink, { pad: 22 })));
    if (t >= ev.stamp) at(ctx, 720, 960, lerp(2.4, 1, ease.outCubic(clamp((t - ev.stamp) / 0.12))), -0.16, () => pill(ctx, 'NEW ON TPT', 0, 0, 64, C.coral, '#FFFFFF', { pad: 30 }));
    if (t >= ev.bio) hand(ctx, 'tap the link in bio', CX, 1400, 80, '#FFFFFF', clamp((t - ev.bio) / 0.15));
    flash(ctx, t, ev.stamp, 0.45);
  }

  // ---------- scene 5: end card (coral) ----------
  function sun(ctx, x, y, r, t) {
    ctx.save(); ctx.translate(x, y); ctx.save(); ctx.rotate(t * 0.5);
    for (let i = 0; i < 10; i++) { ctx.rotate(TAU / 10); ctx.fillStyle = C.sun; ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(3, r * 0.08); rr(ctx, -r * 0.11, -r * 1.42, r * 0.22, r * 0.34, r * 0.08); ctx.fill(); ctx.stroke(); }
    ctx.restore(); ctx.fillStyle = C.sun; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.lineWidth = Math.max(4, r * 0.1); ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  }
  function endScene(ctx, t) {
    ctx.fillStyle = C.coral; ctx.fillRect(-100, -100, W + 200, H + 200);
    fallingConfetti(ctx, t, ev.end - 1, 24, 51);
    at(ctx, CX, 720, 1 + 0.3 * decay(t, ev.end, 9), 0, () => {
      const fs = 70, a = G.measure(ctx, 'TEACHORA ', fs, FAM, 800), b = G.measure(ctx, 'STUDIO', fs, FAM, 800), inner = 100 + a + b, x0 = -inner / 2;
      box(ctx, x0 - 45, -70, inner + 90, 140, 70, '#FFFFFF', { lw: 7, sh: 10, stroke: C.ink }); sun(ctx, x0 + 36, 0, 36, t);
      txt(ctx, 'TEACHORA', x0 + 100, 5, fs, C.ink, { align: 'left' }); txt(ctx, 'STUDIO', x0 + 100 + a, 5, fs, C.coral, { align: 'left' });
    });
    at(ctx, CX, 930, pop(t, ev.end + 0.15), 0, () => { txt(ctx, '100th Day of School Activities', 0, 0, 52, C.ink); big(ctx, 'NEW ON TPT', 0, 95, 82, '#FFFFFF', 6); });
    rod(ctx, 170, 1490, 48, 20, C.sun, t); rod(ctx, 830, 1490, 48, 20, C.teal, t, { phase: 0.2 });
    if (t >= ev.endBio) hand(ctx, 'tap the link in bio', CX, 1170, 84, C.ink, clamp((t - ev.endBio) / 0.15));
    flash(ctx, t, ev.end, 0.7, '255,246,231');
  }

  // ---------- transitions ----------
  // 1. a yellow parade ribbon sweeps diagonally, the new scene behind it (hook -> round 1)
  function ribbon(ctx, t, t0, t1, A, B) {
    const u = ease.inOutCubic(clamp((t - t0) / (t1 - t0))), x = lerp(-700, W + 700, u), sl = 500;
    A(ctx, t); ctx.save(); ctx.beginPath(); ctx.moveTo(-200, -100); ctx.lineTo(x + sl, -100); ctx.lineTo(x - sl, H + 100); ctx.lineTo(-200, H + 100); ctx.closePath(); ctx.clip(); B(ctx, t); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.moveTo(x + sl - 70, -100); ctx.lineTo(x + sl + 70, -100); ctx.lineTo(x - sl + 70, H + 100); ctx.lineTo(x - sl - 70, H + 100); ctx.closePath(); ctx.fillStyle = C.sun; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  }
  // 2. barn-door curtains close on A and open on B (round 1 -> your turn)
  function curtains(ctx, t, t0, t1, A, B) {
    const mid = (t0 + t1) / 2, closing = t < mid, u = closing ? ease.inCubic(clamp((t - t0) / (mid - t0))) : 1 - ease.outCubic(clamp((t - mid) / (t1 - mid)));
    (closing ? A : B)(ctx, t);
    const w = (W / 2 + 20) * u;
    for (const side of [0, 1]) {
      const x0 = side ? W - w : 0; ctx.fillStyle = C.purple; ctx.fillRect(x0, -50, w, H + 100);
      ctx.strokeStyle = 'rgba(27,47,67,0.35)'; ctx.lineWidth = 6; for (let i = 1; i < 6; i++) { const xx = x0 + (w * i) / 6; ctx.beginPath(); ctx.moveTo(xx, -50); ctx.lineTo(xx, H + 50); ctx.stroke(); }
      ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(side ? x0 : w, -50); ctx.lineTo(side ? x0 : w, H + 50); ctx.stroke();
    }
  }
  // 3. checkerboard tiles flip diagonally (your turn -> product)
  function checker(ctx, t, t0, t1, A, B) {
    const u = clamp((t - t0) / (t1 - t0)), n = 6, m = 11, cw = W / n, chh = H / m;
    A(ctx, t); ctx.save(); ctx.beginPath();
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const d = (i + j) / (n + m - 2), k = clamp((u - d * 0.6) / 0.4); if (k > 0) { const s = ease.outCubic(k); ctx.rect(i * cw + cw * (1 - s) / 2, j * chh, cw * s, chh); } }
    ctx.clip(); B(ctx, t); ctx.restore();
  }
  // 4. clock wipe from 12 o'clock (product -> end)
  function clockWipe(ctx, t, t0, t1, A, B) {
    const u = ease.inOutQuad(clamp((t - t0) / (t1 - t0)));
    A(ctx, t); ctx.save(); ctx.beginPath(); ctx.moveTo(CX, 900); ctx.arc(CX, 900, 2000, -Math.PI / 2, -Math.PI / 2 + TAU * u); ctx.closePath(); ctx.clip(); B(ctx, t); ctx.restore();
    ctx.save(); ctx.translate(CX, 900); ctx.rotate(TAU * u); ctx.fillStyle = C.sun; ctx.fillRect(-8, -2000, 16, 2000); ctx.restore();
  }
  Studio.film({
    async init() { await Studio.loadFont(FAM, 'assets/Baloo2.ttf', '400 800'); IMG.cover = await Studio.loadImage('assets/cover.png'); },
    draw(ctx, t) {
      const w1 = [T(1) - 0.6, T(1) - 0.26], w2 = [T(4) - 0.3, T(4) + 0.08], w3 = [T(7) - 0.32, T(7)], w4 = [T(9) - 0.3, T(9)];
      if (t < w1[0]) return hookScene(ctx, t);
      if (t < w1[1]) return ribbon(ctx, t, w1[0], w1[1], hookScene, round1);
      if (t < w2[0]) return round1(ctx, t);
      if (t < w2[1]) return curtains(ctx, t, w2[0], w2[1], round1, turnScene);
      if (t < w3[0]) return turnScene(ctx, t);
      if (t < w3[1]) return checker(ctx, t, w3[0], w3[1], turnScene, productScene);
      if (t < w4[0]) return productScene(ctx, t);
      if (t < w4[1]) return clockWipe(ctx, t, w4[0], w4[1], productScene, endScene);
      return endScene(ctx, t);
    },
    post: { paper: 0, vignette: 0, grain: 0 }, fadeOut: 0.4,
  });
})();
