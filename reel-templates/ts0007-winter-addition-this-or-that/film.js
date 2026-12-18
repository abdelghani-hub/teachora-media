// THE FILM — Winter Addition "This or That?". A real card hangs over a snowy clothesline; two mittens = two answers.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio, Shots = globalThis.Shots;
  const { ev, C, T } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H, FAM = 'Baloo 2', CX = 500, TAU = Math.PI * 2;
  const IMG = {};
  const LY = 1010, MX = [300, 700];
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  function box(ctx, x, y, w, h, r, fill, { lw = 7, sh = 10, stroke = C.ink } = {}) {
    if (sh) { ctx.fillStyle = C.ink; rr(ctx, x + sh, y + sh, w, h, r); ctx.fill(); }
    ctx.fillStyle = fill; rr(ctx, x, y, w, h, r); ctx.fill();
    if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  const txt = (ctx, s, x, y, size, color, o = {}) => G.text(ctx, s, x, y, { size, fam: o.fam || FAM, weight: o.weight || 800, color, align: o.align || 'center', baseline: 'middle', boil: 0, alpha: o.alpha == null ? 1 : o.alpha });
  const hand = (ctx, s, x, y, size, color, alpha = 1) => txt(ctx, s, x, y, size, color, { fam: 'Caveat', weight: 700, alpha });
  const big = (ctx, s, x, y, size, color, d = 8) => { txt(ctx, s, x + d, y + d, size, C.ink); txt(ctx, s, x, y, size, color); };
  const at = (ctx, x, y, s, rot, fn) => { if (s <= 0.001) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); fn(); ctx.restore(); };
  const pop = (t, t0, d = 0.22, k = 1.8) => (t < t0 ? 0 : ease.outBack(clamp((t - t0) / d), k));
  const H1 = (i, s = 1) => U.hash(i * 7.31 + s * 13.7);
  // ---------- background: sky + falling snow + snow banks ----------
  function sky(ctx, bg, t, { flake = 'rgba(255,255,255,0.85)', n = 70, bank = '#FFFFFF' } = {}) {
    ctx.fillStyle = bg; ctx.fillRect(-200, -200, W + 400, H + 400);
    ctx.fillStyle = flake;
    for (let i = 0; i < n; i++) {
      const r = 5 + H1(i, 2) * 11, sp = 60 + r * 9, x = H1(i, 1) * (W + 100) - 50 + Math.sin(t * 0.9 + i) * 28;
      const y = ((H1(i, 3) * (H + 100) + t * sp) % (H + 100)) - 50;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = bank; ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-50, H + 50); ctx.lineTo(-50, 1640);
    for (let x = -50; x <= W + 50; x += 20) ctx.lineTo(x, 1640 - 42 * Math.sin(x / 190) - 26 * Math.sin(x / 77 + 1));
    ctx.lineTo(W + 50, H + 50); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  function sun(ctx, x, y, r, t) {
    ctx.save(); ctx.translate(x, y); ctx.save(); ctx.rotate(t * 0.4);
    for (let i = 0; i < 10; i++) { ctx.rotate(TAU / 10); ctx.fillStyle = C.sun; ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(3, r * 0.08); rr(ctx, -r * 0.11, -r * 1.42, r * 0.22, r * 0.34, r * 0.08); ctx.fill(); ctx.stroke(); }
    ctx.restore(); ctx.fillStyle = C.sun; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.lineWidth = Math.max(4, r * 0.1); ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  }
  function pin(ctx, x, y, open = 0, s = 1) { // clothespin, jaws DOWN, tip at (x, y)
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    for (const k of [-1, 1]) { ctx.save(); ctx.rotate(-k * (0.02 + open * 0.18)); box(ctx, k < 0 ? -31 : 3, -170, 28, 170, 11, C.sun, { lw: 6, sh: 0 }); ctx.restore(); }
    box(ctx, -38, -104, 76, 24, 8, '#9AA7B2', { lw: 6, sh: 0 }); ctx.restore();
  }
  // ---------- the card (true to the PDF: code pill, question, two groups, equation, 3 answer circles) ----------
  const CW = 800, CH = 540, CY = 330;
  const SPOTS = { 1: [[0.5, 0.5]], 2: [[0.27, 0.5], [0.73, 0.5]], 3: [[0.27, 0.3], [0.73, 0.3], [0.5, 0.72]], 4: [[0.27, 0.3], [0.73, 0.3], [0.27, 0.72], [0.73, 0.72]] };
  const SZ = { 1: 120, 2: 100, 3: 86, 4: 86 };
  function group(ctx, img, n, x, y) {
    box(ctx, x, y, 250, 200, 22, '#EEF3FA', { lw: 5, sh: 0 });
    SPOTS[n].forEach(([u, v]) => { const s = SZ[n]; ctx.drawImage(img, x + u * 250 - s / 2, y + v * 200 - s / 2, s, s); });
  }
  function card(ctx, c, t, tc) {
    const lc = c.lv === 'A' ? C.teal : C.purple;
    box(ctx, 0, 0, CW, CH, 40, '#FFFFFF', { lw: 11, sh: 14, stroke: lc });
    box(ctx, 28, 24, 132, 58, 18, lc, { lw: 0, sh: 0 }); txt(ctx, c.code, 94, 55, 40, '#FFFFFF');
    txt(ctx, 'How many in all?', CW - 40, 55, 44, C.ink, { align: 'right' });
    group(ctx, IMG[c.pic], c.a, 90, 106); group(ctx, IMG[c.pic], c.b, 460, 106);
    txt(ctx, '+', 400, 204, 90, C.ink);
    txt(ctx, `${c.a} + ${c.b} = ?`, 400, 370, 76, C.ink);
    c.choices.forEach((v, i) => {
      const x = 240 + i * 160, good = v === c.ans && t >= tc, s = good ? 1 + 0.3 * Math.exp(-(t - tc) * 9) : 1;
      at(ctx, x, 462, s, 0, () => { ctx.fillStyle = good ? C.green : '#FFFFFF'; ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 46, 0, TAU); ctx.fill(); ctx.stroke(); txt(ctx, String(v), 0, 4, 58, good ? '#FFFFFF' : C.ink); });
    });
  }
  function hangCard(ctx, c, t, t0, tc) { // drops in on two strings, sways
    const u = clamp((t - t0) / 0.45), y = lerp(-CH - 200, CY, ease.outBack(u, 1.1)), rot = 0.025 * Math.sin(t * 1.7) * (u >= 1 ? 1 : u);
    ctx.save(); ctx.translate(CX, y); ctx.rotate(rot);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * 300, 10); ctx.lineTo(k * 330, -y - 50); ctx.stroke(); }
    ctx.translate(-CW / 2, 0); card(ctx, c, t, tc); ctx.restore();
  }
  // ---------- clothesline + mittens ----------
  const sag = (x) => LY + 46 * Math.sin(Math.PI * clamp(x / W));
  function line(ctx) { ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.beginPath(); for (let x = -20; x <= W + 20; x += 20) x === -20 ? ctx.moveTo(x, sag(x)) : ctx.lineTo(x, sag(x)); ctx.stroke(); }
  function mitten(ctx, n, col, flip, glow) {
    ctx.save(); if (flip) ctx.scale(-1, 1);
    if (glow > 0) { ctx.fillStyle = `rgba(255,255,255,${0.6 * glow})`; ctx.beginPath(); ctx.arc(0, 175, 190, 0, TAU); ctx.fill(); }
    ctx.fillStyle = col; ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.ellipse(-104, 160, 42, 70, -0.5, 0, TAU); ctx.fill(); ctx.stroke(); // thumb
    rr(ctx, -100, 60, 200, 250, [30, 30, 100, 100]); ctx.fill(); ctx.stroke();
    box(ctx, -110, 0, 220, 76, 22, '#FFFFFF', { lw: 9, sh: 0 }); // cuff
    ctx.fillStyle = col; for (let i = 0; i < 4; i++) { ctx.globalAlpha = 0.45; ctx.fillRect(-88 + i * 52, 12, 22, 52); } ctx.globalAlpha = 1;
    ctx.restore();
    txt(ctx, String(n), 6, 196, 150, C.ink); txt(ctx, String(n), 0, 190, 150, '#FFFFFF');
  }
  // one hanging mitten: drop-in, wind sway, knocked off by a snowball, clothespin bite
  function hangMitten(ctx, t, i, n, col, o) {
    const x = MX[i], y0 = sag(x) - 4, inT = o.ask + i * 0.08;
    if (t < inT) return;
    const u = clamp((t - inT) / 0.35);
    let x1 = lerp(i ? W + 260 : -260, x, ease.outBack(u, 1.3)), y1 = y0, rot = (1 - u) * (i ? 0.9 : -0.9) + 0.07 * Math.sin(t * 2.3 + i * 1.7);
    let s = 1, glow = 0;
    if (o.wrong === i && t >= o.hit) { // knocked off: flies away spinning
      const a = t - o.hit; x1 += (i ? 1 : -1) * 520 * a; y1 += -380 * a + 1700 * a * a; rot += (i ? 1 : -1) * 7 * a;
    }
    if (o.wrong !== i && o.clip != null && t >= o.clip) { const a = t - o.clip; s = 1 + 0.16 * Math.exp(-a * 8) * Math.cos(a * 30); glow = Math.exp(-a * 3) * 0.6 + 0.4; }
    at(ctx, x1, y1, s, rot, () => mitten(ctx, n, col, i === 1, glow));
    if (o.wrong !== i && o.clip != null && t > o.clip - 0.28) { // the clothespin drops and bites on the beat
      const e = ease.inCubic(clamp((t - o.clip + 0.28) / 0.28)), a = t - o.clip;
      pin(ctx, x, lerp(-180, y0 + 40, e) + (a > 0 ? Math.sin(a * 42) * 10 * Math.exp(-a * 12) : 0), t < o.clip ? 1 : 0, 0.9);
    }
  }
  // snowball on an arc from the bottom right into the wrong mitten, then a poof
  function snowball(ctx, t, tx, ty, th) {
    if (t > th - 0.45 && t < th) {
      const u = clamp((t - th + 0.45) / 0.45), x = lerp(W + 80, tx, u), y = lerp(1760, ty, u) - 380 * Math.sin(Math.PI * u), r = lerp(70, 52, u);
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#DCE7F2'; ctx.beginPath(); ctx.arc(x + r * 0.25, y + r * 0.25, r * 0.4, 0, TAU); ctx.fill();
    }
    if (t >= th && t < th + 0.6) {
      const a = t - th;
      for (let k = 0; k < 16; k++) {
        const ang = (k / 16) * TAU + H1(k, 9), d = (140 + 160 * H1(k, 4)) * ease.outCubic(clamp(a / 0.5)), r = (18 + 22 * H1(k, 5)) * (1 - a / 0.6);
        ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(tx + Math.cos(ang) * d, ty + Math.sin(ang) * d, Math.max(1, r), 0, TAU); ctx.fill(); ctx.stroke();
      }
      const f = 0.9 * Math.exp(-a * 10); ctx.fillStyle = `rgba(255,255,255,${f})`; ctx.beginPath(); ctx.arc(tx, ty, 200 * (0.6 + a), 0, TAU); ctx.fill();
    }
  }
  // tape-style strip label
  function strip(ctx, s, x, y, size, fill, color, t, t0, { rot = -0.03, fam = FAM } = {}) {
    if (t < t0) return;
    const w = G.measure(ctx, s, size, fam, fam === FAM ? 800 : 700) + size * 0.9, h = size * 1.35, u = ease.outBack(clamp((t - t0) / 0.22), 2);
    at(ctx, x, y, u, rot, () => { box(ctx, -w / 2, -h / 2, w, h, h / 2, fill, { lw: 7, sh: 9 }); txt(ctx, s, 0, size * 0.05, size, color, { fam, weight: fam === FAM ? 800 : 700 }); });
  }
  // melting snowflake countdown
  function melt(ctx, t, ticks, y) {
    const n = ticks.length;
    ticks.forEach((tk, i) => {
      const x = CX + 150 + (i - (n - 1) / 2) * 110, gone = clamp((t - tk) / 0.3), s = (1 - gone) * (1 + 0.1 * Math.sin(t * 6 + i));
      if (s > 0.02) ctx.drawImage(IMG.snowflake, x - 46 * s, y - 46 * s, 92 * s, 92 * s);
      if (gone > 0) { ctx.fillStyle = C.blue; ctx.globalAlpha = 1 - clamp((t - tk - 0.6) / 0.3); ctx.beginPath(); const dy = y + 20 + 40 * gone; ctx.arc(x, dy, 13, 0, Math.PI); ctx.lineTo(x, dy - 30); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; }
    });
    hand(ctx, 'pause & pick!', CX - 150 - (n - 3) * 50, y, 84, C.ink);
  }
  function shake(t, hits) { let d = 0; for (const h of hits) if (t >= h) d += 18 * Math.exp(-(t - h) * 14) * Math.cos((t - h) * 70); return d; }
  function round(ctx, t, o) {
    const sw = shake(t, [o.hit, o.clip].filter((x) => x != null));
    ctx.save(); ctx.translate(sw, sw * 0.5); ctx.translate(CX, H / 2); ctx.rotate(0.01 * Math.sin(t * 1.1)); ctx.translate(-CX, -H / 2);
    sky(ctx, o.bg, o.frozen != null ? Math.min(t, o.frozen) : t, { flake: o.flake });
    hangCard(ctx, o.card, t, o.t0, o.clip == null ? 999 : o.clip);
    line(ctx);
    const c = o.card, wrong = o.wrong;
    [c.left, c.right].forEach((n, i) => hangMitten(ctx, t, i, n, o.mit[i], { ask: o.ask, hit: o.hit == null ? 999 : o.hit, clip: o.clip, wrong }));
    if (o.hit != null) snowball(ctx, t, MX[wrong], LY + 190, o.hit);
    ctx.restore();
    strip(ctx, o.title, CX, 262, 66, o.tfill, o.tcol, t, o.t0, { rot: -0.025 });
    for (const h of [o.hit, o.clip]) if (h != null && t >= h) { const f = 0.55 * Math.exp(-(t - h) * 22); if (f > 0.01) { ctx.fillStyle = `rgba(255,255,255,${f})`; ctx.fillRect(0, 0, W, H); } }
  }
  const R1 = { t0: -0.3, ask: ev.ask1, bg: C.ice, flake: 'rgba(48,109,182,0.25)', card: S.cards.cocoa, mit: [C.coral, C.purple], wrong: 1, hit: ev.hit1, clip: ev.clip1, title: 'THIS or THAT?', tfill: C.sun, tcol: C.ink };
  const R2 = { t0: ev.s2, ask: ev.ask2, bg: C.green, card: S.cards.penguin, mit: [C.sun, C.blue], wrong: 0, hit: ev.hit2, clip: ev.clip2, title: 'ROUND 2: FASTER!', tfill: C.coral, tcol: '#FFFFFF' };
  const R3 = { t0: ev.s3, ask: ev.ask3, bg: C.blue, card: S.cards.gloves, mit: [C.teal, C.coral], wrong: -1, hit: null, clip: null, frozen: ev.freeze, title: 'LAST ONE...', tfill: C.cream, tcol: C.ink };
  function one(ctx, t) {
    round(ctx, t, R1);
    if (t < ev.hit1) {
      at(ctx, CX, 935, pop(t, ev.ask1 + 0.15), -0.03, () => big(ctx, '5 or 6?', 0, 0, 96, C.coral, 6));
      if (t >= ev.tick1[0] - 0.3) melt(ctx, t, ev.tick1, 1420);
    } else if (t >= ev.clip1) strip(ctx, '2 + 3 = 5', CX, 1420, 92, C.green, '#FFFFFF', t, ev.clip1 + 0.02, { rot: 0.02 });
  }
  function two(ctx, t) {
    round(ctx, t, R2);
    if (t < ev.hit2) {
      at(ctx, CX, 935, pop(t, ev.ask2 + 0.15), 0.03, () => big(ctx, '6 or 7?', 0, 0, 96, C.sun, 6));
      if (t >= ev.tick2[0] - 0.3) melt(ctx, t, ev.tick2, 1420);
    } else if (t >= ev.clip2) strip(ctx, '3 + 3 = 6', CX, 1420, 92, C.sun, C.ink, t, ev.clip2 + 0.02, { rot: -0.02 });
  }
  function three(ctx, t) {
    round(ctx, t, R3);
    if (t < ev.freeze) { at(ctx, CX, 935, pop(t, ev.ask3 + 0.15), -0.03, () => big(ctx, '7 or 8?', 0, 0, 96, '#FFFFFF', 6)); return; }
    const a = t - ev.freeze;
    // frost freeze-frame
    const g = ctx.createRadialGradient(CX, 900, 380, CX, 900, 1150); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(225,240,252,0.85)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const f = 0.85 * Math.exp(-a * 12); if (f > 0.01) { ctx.fillStyle = `rgba(255,255,255,${f})`; ctx.fillRect(0, 0, W, H); }
    at(ctx, CX, 930, 1 + 0.6 * Math.exp(-a * 11), -0.07, () => { box(ctx, -300, -72, 600, 144, 26, C.sun, { lw: 9, sh: 12 }); txt(ctx, 'YOUR TURN!', 0, 6, 104, C.ink); });
    if (t >= ev.comment) {
      strip(ctx, 'COMMENT 7 OR 8', CX, 1385, 80, C.coral, '#FFFFFF', t, ev.comment, { rot: 0.02 });
      hand(ctx, '+ tag a teacher friend!', CX, 1475, 64, C.ink, clamp((t - ev.comment - 0.25) / 0.2));
    }
  }
  function splat(ctx, t, t0) { // a snowball hits the lens, then slides off
    const a = t - t0; if (a < 0 || a > 0.55) return;
    const u = ease.inCubic(clamp(a / 0.55)), oy = u * 1400;
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = C.ink; ctx.lineWidth = 10; ctx.beginPath();
    for (let k = 0; k <= 40; k++) { const ang = (k / 40) * TAU, r = 900 * (1 + 0.18 * Math.sin(ang * 7 + 1) + 0.1 * Math.sin(ang * 13)); const x = CX + Math.cos(ang) * r, y = 900 + oy + Math.sin(ang) * r * 1.2; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  function product(ctx, t) {
    sky(ctx, C.cream, t, { flake: 'rgba(26,154,140,0.25)' });
    const k = t - ev.open;
    at(ctx, CX, 300, 1, -0.02, () => { big(ctx, 'WINTER ADDITION', 0, -20, 104, C.coral, 7); hand(ctx, 'Count both groups. Clip it!', 0, 80, 80, C.ink); });
    at(ctx, CX, 860, lerp(1.08, 1, ease.outCubic(clamp(k / 1.2))), -0.02 + 0.015 * Math.sin(t * 1.6), () => {
      const z = 760; ctx.fillStyle = C.ink; ctx.fillRect(-z / 2 + 16, -z / 2 + 16, z, z); ctx.drawImage(IMG.cover, -z / 2, -z / 2, z, z); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.strokeRect(-z / 2, -z / 2, z, z);
    });
    [['18 CARDS', C.teal], ['2 LEVELS', C.purple], ['17 PAGES', C.blue]].forEach(([s, col], i) => at(ctx, 215 + i * 285, 1405, pop(t, ev.pills[i], 0.2, 2.2), 0, () => { box(ctx, -132, -50, 264, 100, 50, col, { lw: 7, sh: 8 }); txt(ctx, s, 0, 4, 46, '#FFFFFF'); }));
    splat(ctx, t, ev.open);
  }
  function end(ctx, t) {
    sky(ctx, C.teal, t, { flake: 'rgba(255,255,255,0.5)' });
    const k = t - ev.free;
    'FREE'.split('').forEach((ch, i) => { // four snowballs fall and land on the beat
      const a = k + 0.25 - i * 0.0, u = clamp(a / 0.25), y = lerp(-200, 470, ease.inQuad(u)), land = Math.max(0, k), sq = 1 + 0.25 * Math.exp(-land * 10) * Math.cos(land * 30);
      ctx.save(); ctx.translate(155 + i * 230, y + 95); ctx.scale(sq, 2 - sq); ctx.translate(0, -95);
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = C.ink; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 98, 0, TAU); ctx.fill(); ctx.stroke();
      txt(ctx, ch, 0, 8, 140, C.coral); ctx.restore();
    });
    at(ctx, CX, 720, pop(t, ev.on), 0, () => big(ctx, 'ON TPT', 0, 0, 140, C.sun));
    at(ctx, CX, 880, pop(t, ev.name), 0, () => { txt(ctx, 'Winter Addition Within 10', 0, 0, 64, '#FFFFFF'); txt(ctx, 'Clip Cards · K-1st', 0, 74, 54, C.ink); });
    at(ctx, CX, 1130, pop(t, ev.sign), 0, () => {
      const fs = 66, a = G.measure(ctx, 'TEACHORA ', fs, FAM, 800), b = G.measure(ctx, 'STUDIO', fs, FAM, 800), inner = 96 + a + b, x0 = -inner / 2;
      box(ctx, x0 - 45, -66, inner + 90, 132, 66, C.cream, { lw: 7, sh: 10 }); sun(ctx, x0 + 34, 0, 34, t);
      txt(ctx, 'TEACHORA', x0 + 96, 5, fs, C.ink, { align: 'left' }); txt(ctx, 'STUDIO', x0 + 96 + a, 5, fs, C.coral, { align: 'left' });
    });
    if (t >= ev.bio) hand(ctx, 'tap the link in bio', CX, 1360, 96, '#FFFFFF', clamp((t - ev.bio) / 0.15));
    const f = 0.7 * Math.exp(-Math.max(0, k) * 14); if (k >= 0 && f > 0.01) { ctx.fillStyle = `rgba(255,250,235,${f})`; ctx.fillRect(0, 0, W, H); }
  }
  const film = Shots.film([
    { at: 0, draw: one },
    { at: ev.s2, draw: two, in: { type: 'paper', dur: 0.4 } },
    { at: ev.s3, draw: three, in: { type: 'zoom', dur: 0.35 } },
    { at: ev.open, draw: product, in: 'cut' },
    { at: ev.free, draw: end, in: 'cut' },
  ]);
  Studio.film({
    async init() { await Studio.loadFont(FAM, 'assets/Baloo2.ttf', '400 800'); IMG.cover = await Studio.loadImage('assets/cover.png'); for (const k of ['cocoa', 'penguin', 'gloves', 'snowflake']) IMG[k] = await Studio.loadImage(`assets/${k}.svg`); },
    draw(ctx, t) { film(ctx, t); },
    post: { paper: 0, vignette: 0, grain: 0 }, fadeOut: 0.5,
  });
})();
