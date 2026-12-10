// THE FILM — Ten Frames 0-20 Reel. Every visual is a pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { BEAT, ev, C, T } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const FAM = 'Baloo 2';
  let COVER = null;

  // ---------- crisp brand drawing helpers ----------
  function rrPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function box(ctx, x, y, w, h, r, fill, { lw = 7, sh = 10, stroke = C.ink } = {}) {
    if (sh) { ctx.fillStyle = C.ink; rrPath(ctx, x + sh, y + sh, w, h, r); ctx.fill(); }
    ctx.fillStyle = fill; rrPath(ctx, x, y, w, h, r); ctx.fill();
    if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function circle(ctx, x, y, r, fill, { lw = 7, sh = 8 } = {}) {
    if (sh) { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(x + sh, y + sh, r, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = C.ink; ctx.stroke(); }
  }
  const txt = (ctx, s, x, y, size, color, o = {}) => G.text(ctx, s, x, y, { size, fam: o.fam || FAM, weight: o.weight || 800, color, align: o.align || 'center', baseline: 'middle', boil: 0, alpha: o.alpha == null ? 1 : o.alpha });
  const pop = (t, t0, d = 0.22) => ease.outBack(clamp((t - t0) / d), 2.2);
  const scaled = (ctx, x, y, s, fn) => { if (s <= 0.001) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); fn(); ctx.restore(); };

  function dotPaper(ctx, bg, dot) {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = dot;
    for (let x = 28; x < W; x += 56) for (let y = 28; y < H; y += 56) { ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill(); }
  }

  function sun(ctx, x, y, r, t) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.4);
    for (let i = 0; i < 10; i++) {
      ctx.save(); ctx.rotate((i / 10) * Math.PI * 2);
      ctx.fillStyle = C.sun; ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(3, r * 0.08);
      rrPath(ctx, -r * 0.11, -r * 1.42, r * 0.22, r * 0.34, r * 0.08); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    circle(ctx, x, y, r, C.sun, { lw: Math.max(4, r * 0.1), sh: 0 });
  }

  // ---------- layout ----------
  const CARD = { x: 90, y: 520, w: 900, h: 690 };
  const CELL = 80, FX = W / 2 - CELL * 2.5, FY = [CARD.y + 140, CARD.y + 330];
  const CY = CARD.y + 590; // choice row
  const choiceX = (c) => CARD.x + CARD.w * c.x;
  const dotXY = (d) => [FX + (d.cell % 5 + 0.5) * CELL, FY[d.frame] + (Math.floor(d.cell / 5) + 0.5) * CELL];

  // ---------- 1. the hook: IS IT / 14 / OR / 4? ----------
  function hook(ctx, t) {
    const out = clamp((t - (T(1) - 0.12)) / 0.25); // shrink away into the header
    if (out >= 1) return;
    const rows = [[640, 130], [850, 330], [1050, 130], [1250, 330]];
    S.hookWords.forEach((w, i) => {
      const [y, size] = rows[i];
      const s = (t >= w.t ? 1 + 0.22 * Math.exp(-(t - w.t) * 12) : 0) * (1 - out);
      scaled(ctx, W / 2, y, s, () => txt(ctx, w.w, 0, 0, size, w.color));
    });
  }

  // ---------- header "IS IT 14 OR 4?" ----------
  function header(ctx, t) {
    if (t < T(1) || t >= ev.productIn) return;
    const k = ease.outBack(clamp((t - T(1)) / 0.35), 1.6);
    const parts = [['IS IT ', C.ink], ['14', C.teal], [' OR ', C.ink], ['4?', C.coral]];
    const size = 104;
    const total = parts.reduce((a, [s]) => a + G.measure(ctx, s, size, FAM, 800), 0);
    let x = W / 2 - total / 2;
    const y = lerp(150, 360, k);
    for (const [s, col] of parts) { txt(ctx, s, x, y, size, col, { align: 'left' }); x += G.measure(ctx, s, size, FAM, 800); }
  }

  // ---------- 2. the clip card ----------
  function card(ctx, t) {
    if (t < ev.cardIn - 0.05) return;
    const inK = ease.outBack(clamp((t - ev.cardIn) / 0.45), 1.3);
    const outK = ease.inCubic(clamp((t - ev.productIn) / 0.3));
    if (outK >= 1) return;
    ctx.save();
    ctx.translate(lerp(0, -W * 1.2, outK), lerp(H, 0, inK));
    box(ctx, CARD.x, CARD.y, CARD.w, CARD.h, 38, '#FFFFFF', { lw: 8, sh: 12 });
    // header band
    ctx.save(); rrPath(ctx, CARD.x, CARD.y, CARD.w, CARD.h, 38); ctx.clip();
    ctx.fillStyle = '#E7E2F1'; ctx.fillRect(CARD.x, CARD.y, CARD.w, 96);
    ctx.fillStyle = C.ink; ctx.fillRect(CARD.x, CARD.y + 96, CARD.w, 5);
    ctx.restore();
    txt(ctx, '★B', CARD.x + 40, CARD.y + 50, 46, C.ink, { align: 'left' });
    txt(ctx, 'Count & Clip', W / 2, CARD.y + 50, 50, C.ink);
    txt(ctx, 'B2', CARD.x + CARD.w - 40, CARD.y + 50, 46, C.ink, { align: 'right' });
    // two ten frames
    for (const fy of FY) {
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(FX, fy, CELL * 5, CELL * 2);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.strokeRect(FX, fy, CELL * 5, CELL * 2);
      ctx.lineWidth = 4;
      for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(FX + i * CELL, fy); ctx.lineTo(FX + i * CELL, fy + CELL * 2); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(FX, fy + CELL); ctx.lineTo(FX + CELL * 5, fy + CELL); ctx.stroke();
    }
    // the dots, one per note
    for (const d of S.dots) {
      const a = t - d.t;
      if (a < 0) continue;
      const [x, y] = dotXY(d);
      if (a < 0.35) { ctx.strokeStyle = `rgba(106,76,148,${0.6 * (1 - a / 0.35)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, 30 + a * 90, 0, Math.PI * 2); ctx.stroke(); }
      scaled(ctx, x, y, pop(t, d.t, 0.16), () => { circle(ctx, 0, 0, 29, C.purple, { lw: 5, sh: 0 }); });
    }
    // the three choices
    const won = t >= ev.snap;
    for (const c of S.choices) {
      const x = choiceX(c);
      const isWin = won && c.v === '14';
      if (isWin) G.rays(ctx, x, CY, { n: 14, r0: 85, r1: 150 + 25 * Math.sin((t - ev.snap) * 9), color: C.green, lw: 10, alpha: clamp(1 - (t - ev.snap) / 1.6), spin: (t - ev.snap) * 0.8 });
      scaled(ctx, x, CY, pop(t, c.t, 0.22) * (isWin ? 1 + 0.18 * Math.exp(-(t - ev.snap) * 7) : 1), () => {
        circle(ctx, 0, 0, 70, isWin ? C.green : C.sun, { lw: 7, sh: 7 });
        txt(ctx, c.v, 0, 4, 76, isWin ? '#FFFFFF' : C.ink);
      });
    }
    ctx.restore();
  }

  // ---------- running count in a sun badge ----------
  function counter(ctx, t) {
    if (t < S.dots[0].t || t >= ev.productIn) return;
    const n = S.dots.filter((d) => d.t <= t).length;
    const last = S.dots[n - 1];
    const bump = last ? 1 + 0.18 * Math.exp(-(t - last.t) * 14) : 1;
    const s = pop(t, S.dots[0].t, 0.25) * bump;
    scaled(ctx, CARD.x + CARD.w - 40, CARD.y - 10, s, () => { sun(ctx, 0, 0, 66, t); txt(ctx, String(n), 0, 6, 70, C.ink); });
  }

  // ---------- the clothespin ----------
  function clip(ctx, t) {
    const t0 = T(3, 3);
    if (t < t0 || t >= ev.productIn) return;
    const c = Object.fromEntries(S.choices.map((ch) => [ch.v, choiceX(ch)]));
    const KF = [
      [t0, W + 120, CY - 240, 0.4],
      [ev.hover4, c['4'] + 58, CY - 150, -0.08],
      [ev.hover15, c['15'] + 58, CY - 150, 0.08],
      [ev.lift, c['14'] + 84, CY - 250, 0.05],
    ];
    let x, y, rot;
    if (t >= ev.snap) { x = c['14'] + 84; y = CY + 6; rot = 0.12; }
    else if (t >= ev.lift) { [, x, y, rot] = KF[3]; y += Math.sin((t - ev.lift) * 40) * (t >= ev.breath ? 3 : 0); }
    else {
      let i = 0; while (i < KF.length - 2 && t >= KF[i + 1][0]) i++;
      const a = KF[i], b = KF[i + 1];
      const u = ease.inOutCubic(clamp((t - a[0]) / Math.min(0.42, b[0] - a[0])));
      x = lerp(a[1], b[1], u); y = lerp(a[2], b[2], u) - 30 * Math.sin(Math.PI * u); rot = lerp(a[3], b[3], u);
    }
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    const w = 30, h = 170;
    ctx.fillStyle = C.ink; rrPath(ctx, -w - 2 + 7, -h / 2 + 7, w * 2 + 4, h, 10); ctx.fill();
    for (const side of [-1, 1]) {
      ctx.fillStyle = C.wood; ctx.strokeStyle = C.ink; ctx.lineWidth = 6;
      rrPath(ctx, side < 0 ? -w - 2 : 2, -h / 2, w, h, 10); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#9AA3AD'; ctx.strokeStyle = C.ink; ctx.lineWidth = 5;
    rrPath(ctx, -w - 8, -14, w * 2 + 16, 26, 8); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // ---------- handwritten captions under the card ----------
  const CAPS = [
    { t: S.dots[0].t, end: T(3), lines: ['Count the dots...'] },
    { t: T(3), end: ev.breath, lines: ['Clip the right number!'] },
    { t: ev.snap + BEAT, end: ev.productIn, lines: ['Picked 4? Now you know', 'who needs help.'] },
  ];
  function captions(ctx, t) {
    for (const c of CAPS) {
      if (t < c.t || t >= c.end) continue;
      const a = clamp((t - c.t) / 0.2) * clamp((c.end - t) / 0.15);
      c.lines.forEach((l, i) => txt(ctx, l, W / 2, 1300 + i * 78, 70, C.ink, { fam: 'Caveat', weight: 700, alpha: a }));
    }
  }

  // ---------- 3. the product: cover + pills ----------
  function product(ctx, t) {
    if (t < ev.productIn || t >= ev.stamp) return;
    const k = ease.outBack(clamp((t - ev.productIn) / 0.3), 1.4);
    // header pill
    scaled(ctx, W / 2, 330, k, () => {
      const s = 'KINDERGARTEN · MATH CENTER', size = 46, w = G.measure(ctx, s, size, FAM, 800) + 80;
      box(ctx, -w / 2, -42, w, 84, 42, C.sun, { lw: 6, sh: 8 });
      txt(ctx, s, 0, 3, size, C.ink);
    });
    if (COVER) {
      const sz = 780, cx = W / 2, cy = 880;
      ctx.save(); ctx.translate(cx, lerp(cy + 600, cy, k)); ctx.rotate(-0.035);
      ctx.fillStyle = C.ink; ctx.fillRect(-sz / 2 + 14, -sz / 2 + 14, sz, sz);
      ctx.drawImage(COVER, -sz / 2, -sz / 2, sz, sz);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
      ctx.restore();
    }
    const pills = [['21 CARDS', C.coral], ['2 LEVELS', C.blue], ['18 PAGES', C.green]];
    pills.forEach(([s, col], i) => {
      const x = 90 + 150 + i * 300, y = 1385;
      scaled(ctx, x, y, pop(t, ev.pills[i], 0.22), () => { box(ctx, -138, -46, 276, 92, 46, col, { lw: 6, sh: 8 }); txt(ctx, s, 0, 4, 46, '#FFFFFF'); });
    });
  }

  // ---------- 4. the end card: FREE on TPT ----------
  function endCard(ctx, t) {
    if (t < ev.stamp) return;
    dotPaper(ctx, C.teal, 'rgba(255,255,255,0.08)');
    // FREE stamp
    const k = t - ev.stamp;
    const s = k < 0.14 ? lerp(1.7, 0.94, ease.inQuad(k / 0.14)) : 1 - 0.06 * Math.exp(-(k - 0.14) * 10) * Math.cos((k - 0.14) * 30);
    ctx.save(); ctx.translate(W / 2, 700); ctx.rotate(-0.07); ctx.scale(s, s);
    box(ctx, -300, -140, 600, 280, 140, C.sun, { lw: 10, sh: 16 });
    txt(ctx, 'FREE', 0, 14, 230, C.ink);
    ctx.restore();
    scaled(ctx, W / 2, 960, pop(t, ev.stamp + BEAT, 0.25), () => txt(ctx, 'on TPT', 0, 0, 120, '#FFFFFF'));
    scaled(ctx, W / 2, 1085, pop(t, T(7, 1.5), 0.25), () => txt(ctx, 'Ten Frame Clip Cards 0-20', 0, 0, 58, C.cream));
    // signature pill
    scaled(ctx, W / 2, 1230, pop(t, ev.sign, 0.25), () => {
      const fs = 62, wT = G.measure(ctx, 'TEACHORA ', fs, FAM, 800), wS = G.measure(ctx, 'STUDIO', fs, FAM, 800);
      const inner = 90 + wT + wS, pw = inner + 90, x0 = -inner / 2;
      box(ctx, -pw / 2, -62, pw, 124, 62, C.cream, { lw: 7, sh: 10 });
      sun(ctx, x0 + 32, 0, 32, t);
      txt(ctx, 'TEACHORA', x0 + 90, 5, fs, C.ink, { align: 'left' });
      txt(ctx, 'STUDIO', x0 + 90 + wT, 5, fs, C.coral, { align: 'left' });
    });
    const a = clamp((t - ev.bio) / 0.4);
    if (a > 0) txt(ctx, 'tap the link in bio', W / 2, 1385, 76, '#FFFFFF', { fam: 'Caveat', weight: 700, alpha: a });
    // white flash on the stamp
    const f = 0.7 * Math.exp(-k * 14);
    if (f > 0.01) { ctx.fillStyle = `rgba(255,250,235,${f})`; ctx.fillRect(0, 0, W, H); }
  }

  Studio.film({
    async init() {
      await Studio.loadFont(FAM, 'assets/Baloo2.ttf', '400 800');
      COVER = await Studio.loadImage('assets/cover.png');
    },
    draw(ctx, t) {
      if (t < ev.stamp) {
        dotPaper(ctx, C.cream, C.dot);
        hook(ctx, t);
        header(ctx, t);
        card(ctx, t);
        counter(ctx, t);
        clip(ctx, t);
        captions(ctx, t);
        product(ctx, t);
        // a small flash on the snap and on the product cut
        for (const [t0, amp] of [[ev.snap, 0.35], [ev.productIn, 0.25]]) {
          const f = amp * Math.exp(-(t - t0) * 16);
          if (t >= t0 && f > 0.01) { ctx.fillStyle = `rgba(255,255,255,${f})`; ctx.fillRect(0, 0, W, H); }
        }
        if (t >= ev.snap && t < ev.snap + 1.5) G.confetti(ctx, t, ev.snap, { n: 90, seed: 5, spawn: 0.6 });
      } else {
        endCard(ctx, t);
        if (t >= ev.stamp && t < ev.stamp + 2) G.confetti(ctx, t, ev.stamp, { n: 120, seed: 9, spawn: 0.8 });
      }
    },
    post: { paper: 0, vignette: 0.06, grain: 0 },
    fadeOut: 0.8,
  });
})();
