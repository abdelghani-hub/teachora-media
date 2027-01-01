// THE FILM — Valentine mailbox mystery (TS-0013 Valentine's Day Math Centers K).
// Hook (sunshine yellow, drifting hearts): a coral mailbox slams down, the flag springs up with the question, three love
// letters shoot out and fan above it. Round 1 (teal, heart stripes): letter #1 flips open, the real card 2 + 1 slides up,
// the letters on the card light up 1-2-3, a clothespin bites "3". Round 2 (blue dots): "COUNT ON!" card 2 + 2, a big 2
// on the first group hops to 3, 4, clip bites "4". Your turn (purple, heartbeat rings): card 5 + 3, candy hearts pop
// 3-2-1, wax seal stamps TIME! -> comment your answer + tag a teacher friend. Product (coral), end card (cream).
// Transitions: heart iris, mail-slot squash, heart-confetti burst, perforated stamp tear, card flip.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { ev, C, T, hook, r1, r2, turn, BEAT, CARD1, CARD4, CARD5 } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H, FAM = 'Baloo 2', CX = 540, TAU = Math.PI * 2;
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
  function pill(ctx, s, x, y, size, fill, col, { pad = 34, h = size * 1.45 } = {}) {
    const w = G.measure(ctx, s, size, FAM, 800) + pad * 2; box(ctx, x - w / 2, y - h / 2, w, h, h / 2, fill, { lw: 6, sh: 8 }); txt(ctx, s, x, y + size * 0.06, size, col);
  }
  // camera: a heartbeat pulse on every beat + punches on the hits + a slight tilt that settles
  function cam(ctx, t, t0, hits) {
    const beatK = (t - S.clock.offset) / BEAT, ph = beatK - Math.floor(beatK);
    const p = 1 + 0.012 * Math.exp(-ph * 6) + hits.reduce((a, h) => a + 0.045 * decay(t, h, 9), 0);
    const tilt = 0.03 * Math.exp(-Math.max(0, t - t0) * 3) * Math.cos((t - t0) * 9);
    ctx.translate(CX, 900); ctx.rotate(tilt); ctx.scale(p, p); ctx.translate(-CX, -900);
  }

  // ---------- shapes ----------
  function heartPath(ctx, x, y, s) {
    ctx.moveTo(x, y + s * 0.35);
    ctx.bezierCurveTo(x - s * 1.05, y - s * 0.35, x - s * 0.5, y - s * 1.05, x, y - s * 0.5);
    ctx.bezierCurveTo(x + s * 0.5, y - s * 1.05, x + s * 1.05, y - s * 0.35, x, y + s * 0.35);
    ctx.closePath();
  }
  function heart(ctx, x, y, s, fill, { lw = 0, stroke = C.ink, rot = 0 } = {}) {
    at(ctx, x, y, 1, rot, () => { ctx.beginPath(); heartPath(ctx, 0, s * 0.15, s); ctx.fillStyle = fill; ctx.fill(); if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); } });
  }
  // little love letter icon (like the card pictures): pink envelope + red heart
  function envIcon(ctx, x, y, w, glow = 0) {
    const h = w * 0.68;
    if (glow > 0.01) { ctx.save(); ctx.globalAlpha = glow; ctx.fillStyle = C.sun; rr(ctx, x - w / 2 - 12, y - h / 2 - 12, w + 24, h + 24, 16); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = C.env; rr(ctx, x - w / 2, y - h / 2, w, h, 5); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#B88A96'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - w / 2 + 3, y - h / 2 + 3); ctx.lineTo(x, y + h * 0.08); ctx.lineTo(x + w / 2 - 3, y - h / 2 + 3); ctx.stroke();
    heart(ctx, x, y - h * 0.05, w * 0.26, C.heart);
  }
  // big envelope for the rounds: open = 0 closed .. 1 flap fully flipped up
  function bigEnvelope(ctx, x, y, w, open, label, frontOnly = false) {
    const h = w * 0.64, x0 = x - w / 2, y0 = y - h / 2;
    if (!frontOnly) {
      box(ctx, x0, y0, w, h, 22, C.env, { lw: 7, sh: 12 });
      if (open > 0.5) { // flap pointing up behind
        const k = (open - 0.5) * 2; ctx.fillStyle = '#F6C6D0'; ctx.beginPath(); ctx.moveTo(x0 + 8, y0 + 4); ctx.lineTo(x, y0 - h * 0.55 * k); ctx.lineTo(x0 + w - 8, y0 + 4); ctx.closePath(); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
      }
      return;
    }
    // front pocket (drawn over the card)
    ctx.fillStyle = C.env; ctx.beginPath(); ctx.moveTo(x0, y0 + h * 0.3); ctx.lineTo(x, y0 + h * 0.62); ctx.lineTo(x0 + w, y0 + h * 0.3); ctx.lineTo(x0 + w, y0 + h - 22); ctx.quadraticCurveTo(x0 + w, y0 + h, x0 + w - 22, y0 + h); ctx.lineTo(x0 + 22, y0 + h); ctx.quadraticCurveTo(x0, y0 + h, x0, y0 + h - 22); ctx.closePath(); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
    if (open <= 0.5) { // flap folded down over the front, flipping up
      const k = 1 - open * 2; ctx.fillStyle = '#F6C6D0'; ctx.beginPath(); ctx.moveTo(x0 + 8, y0 + 4); ctx.lineTo(x, y0 + h * 0.6 * k); ctx.lineTo(x0 + w - 8, y0 + 4); ctx.closePath(); ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
    }
    // wax seal heart
    if (open < 0.2) { ctx.save(); ctx.globalAlpha = 1 - open * 5; heart(ctx, x, y0 + h * 0.58, 46, C.heart, { lw: 6 }); ctx.restore(); }
    if (label) txt(ctx, label, x0 + w - 70, y0 + h - 50, 48, C.coral);
  }
  // a REAL card of the "Love Letter Addition" center: returns envelope positions + choice positions (local coords)
  const CW = 760, CH = 600;
  function cardLayout(card) {
    const icon = 92, gap = 14, rowH = icon * 0.68 + 18, cy = -95;
    const group = (n, xc) => { const P = [], rows = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const r = Math.floor(i / 3), inRow = Math.min(3, n - r * 3), c = i - r * 3; P.push({ x: xc + (c - (inRow - 1) / 2) * (icon + gap), y: cy + (r - (rows - 1) / 2) * rowH }); } return P; };
    const wa = Math.min(3, card.a) * (icon + gap), wb = Math.min(3, card.b) * (icon + gap), tot = wa + wb + 70;
    const A = group(card.a, -tot / 2 + wa / 2), B = group(card.b, tot / 2 - wb / 2);
    const plusX = -tot / 2 + wa + 35;
    const ch = card.ch.map((v, i) => ({ v, x: (i - 1) * 230, y: 205 }));
    return { A, B, plusX, ch, icon };
  }
  function drawCard(ctx, card, L, { glow = [], clip = null, ring = null, overlay = null, t = 0 } = {}) {
    box(ctx, -CW / 2, -CH / 2, CW, CH, 26, '#FFFFFF', { lw: 7, sh: 12 });
    ctx.save(); rr(ctx, -CW / 2, -CH / 2, CW, CH, 26); ctx.clip(); ctx.fillStyle = C.blue; ctx.fillRect(-CW / 2, -CH / 2, CW, 82); ctx.restore();
    ctx.lineWidth = 7; ctx.strokeStyle = C.ink; rr(ctx, -CW / 2, -CH / 2, CW, CH, 26); ctx.stroke();
    txt(ctx, 'Love Letter Addition', -CW / 2 + 34, -CH / 2 + 43, 40, '#FFFFFF', { align: 'left' });
    txt(ctx, '#' + card.n, CW / 2 - 34, -CH / 2 + 43, 40, '#FFFFFF', { align: 'right' });
    [...L.A, ...L.B].forEach((p, i) => envIcon(ctx, p.x, p.y, L.icon, glow[i] || 0));
    txt(ctx, '+', L.plusX, -95, 70, C.ink);
    txt(ctx, `${card.a} + ${card.b} = ?`, 0, 70, 84, C.ink);
    L.ch.forEach((c) => { ctx.fillStyle = '#E5ECF6'; ctx.beginPath(); ctx.ellipse(c.x, c.y, 78, 44, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); txt(ctx, String(c.v), c.x, c.y + 4, 58, C.ink); });
    if (ring) { const c = L.ch.find((q) => q.v === ring.v); at(ctx, c.x, c.y, ring.s, 0, () => { ctx.lineWidth = 9; ctx.strokeStyle = C.green; ctx.beginPath(); ctx.ellipse(0, 0, 100, 64, 0, 0, TAU); ctx.stroke(); }); }
    if (overlay) overlay();
    if (clip) clothespin(ctx, L.ch.find((q) => q.v === clip.v), clip, t);
  }
  // wooden clothespin dropping onto a choice and biting it
  function clothespin(ctx, c, clip, t) {
    if (t < clip.t - 0.3) return;
    const u = clamp((t - (clip.t - 0.3)) / 0.3), y = lerp(560, 0, ease.inCubic(u)), sq = t >= clip.t ? 0.18 * decay(t, clip.t, 12) : 0, open = t < clip.t ? 0.22 : 0;
    at(ctx, c.x + 6, c.y + 72 + y, 1, Math.PI - 0.12, () => {
      for (const d of [-1, 1]) { ctx.save(); ctx.rotate(d * open); ctx.fillStyle = '#E9B872'; rr(ctx, d > 0 ? 2 : -30, -150, 28, 190, 10); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
      ctx.fillStyle = '#B7C2CC'; rr(ctx, -36, -95, 72, 22, 8); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    }, 1 - sq);
  }
  function checkBadge(ctx, x, y, t, t0) {
    if (t < t0) return;
    at(ctx, x, y, lerp(2.2, 1, ease.outCubic(clamp((t - t0) / 0.14))), -0.12, () => {
      heart(ctx, 8, 8, 92, C.ink); heart(ctx, 0, 0, 92, C.green, { lw: 7 });
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-30, -8); ctx.lineTo(-8, 16); ctx.lineTo(32, -30); ctx.stroke();
    });
  }
  // the classroom mailbox (side view), flag angle 0 = down, 1 = up
  function mailbox(ctx, x, y, s, flag) {
    at(ctx, x, y, s, 0, () => {
      ctx.lineWidth = 8; ctx.strokeStyle = C.ink;
      box(ctx, -26, 60, 52, 330, 8, '#8B5E3C', { lw: 7, sh: 0 });
      ctx.fillStyle = C.coral; ctx.beginPath(); ctx.moveTo(-200, 80); ctx.lineTo(-200, -40); ctx.arc(-80, -40, 120, Math.PI, Math.PI * 1.5); ctx.lineTo(120, -160); ctx.arc(120, -40, 120, -Math.PI / 2, 0); ctx.lineTo(240, 80); ctx.closePath();
      ctx.save(); ctx.translate(10, 10); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore(); ctx.fillStyle = C.coral; ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; rr(ctx, -150, -120, 260, 22, 11); ctx.fill();
      // door (right end)
      ctx.fillStyle = '#D94A4A'; ctx.beginPath(); ctx.moveTo(200, 80); ctx.lineTo(200, -40); ctx.arc(220, -40, 20, Math.PI, Math.PI * 1.5); ctx.lineTo(240, -60); ctx.lineTo(240, 80); ctx.closePath(); ctx.fill(); ctx.stroke();
      heart(ctx, 20, -10, 60, '#FFFFFF', { lw: 6 });
      // flag
      at(ctx, -150, 0, 1, lerp(0, -Math.PI / 2, flag), () => { ctx.fillStyle = C.ink; rr(ctx, -10, -6, 150, 14, 6); ctx.fill(); box(ctx, 110, -6, 70, 56, 8, C.sun, { lw: 6, sh: 0 }); });
    });
  }

  // ---------- backgrounds ----------
  function hearts(ctx, t, n, seed, col, speed = 50) {
    for (let i = 0; i < n; i++) { const s = 16 + 26 * H1(i, seed + 3), x = (H1(i, seed) * W + 30 * Math.sin(t * 1.1 + i)) % W, y = H + 40 - (((H1(i, seed + 1) * H + t * (speed + 60 * H1(i, seed + 2))) % (H + 80))); heart(ctx, x, y, s, col, { rot: (H1(i, seed + 4) - 0.5) * 0.6 }); }
  }
  function solid(ctx, col) { ctx.fillStyle = col; ctx.fillRect(-200, -200, W + 400, H + 400); }
  function stripes(ctx, col, t) {
    solid(ctx, col); ctx.save(); ctx.rotate(-0.35); ctx.fillStyle = 'rgba(255,255,255,0.10)'; const off = (t * 30) % 160;
    for (let x = -900; x < W + 900; x += 160) ctx.fillRect(x + off, -600, 70, H + 1400); ctx.restore();
  }
  function dotsBg(ctx, col, dot) {
    solid(ctx, col); ctx.fillStyle = dot;
    for (let y = 30; y < H; y += 70) for (let x = (y / 70 % 2) * 35 + 20; x < W; x += 70) { ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill(); }
  }
  function pulseRings(ctx, col, t, beats) {
    solid(ctx, col);
    for (const b of beats) { if (t < b) continue; const u = (t - b) / 1.2; if (u > 1) continue; ctx.lineWidth = 16 * (1 - u); ctx.strokeStyle = `rgba(255,255,255,${0.25 * (1 - u)})`; ctx.beginPath(); heartPath(ctx, CX, 900, 200 + u * 900); ctx.stroke(); }
  }

  // ---------- scene 1: hook ----------
  const SHOT_POS = [[290, 830, -0.18], [540, 760, 0], [790, 830, 0.18]];
  function hookScene(ctx, t) {
    solid(ctx, C.sun); hearts(ctx, t, 18, 3, 'rgba(239,91,91,0.35)');
    ctx.save(); cam(ctx, t, 0, [hook.ask, hook.shots[2]]);
    // mailbox slams down on the first kick
    const u = clamp((t - (hook.slam - 0.15)) / 0.15), my = t < hook.slam ? lerp(-500, 1150, u * u) : 1150, sq = 0.14 * decay(t, hook.slam, 12);
    const flag = t < hook.ask ? 0 : ease.outBack(clamp((t - hook.ask) / 0.25), 2.5);
    at(ctx, CX - 40, my, 1, 0, () => mailbox(ctx, 0, 0, 1.05, flag), 1 - sq);
    if (t >= hook.slam && t < hook.slam + 0.3) { ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (const d of [-1, 1]) for (let k = 0; k < 3; k++) { const x = CX - 40 + d * (300 + k * 30); ctx.beginPath(); ctx.moveTo(x, 1500 - k * 40); ctx.lineTo(x + d * 50, 1480 - k * 50); ctx.stroke(); } }
    // three love letters shoot out of the door and fan out
    hook.shots.forEach((ts, k) => {
      if (t < ts - 0.3) return; const [tx, ty, rot] = SHOT_POS[k], v = clamp((t - (ts - 0.3)) / 0.3), e = ease.outCubic(v);
      const x = lerp(CX + 210, tx, e), y = lerp(1130, ty, e) - Math.sin(Math.PI * v) * 160, bob = t > ts ? 10 * Math.sin(t * 4 + k) : 0, sq2 = 0.15 * decay(t, ts, 13);
      at(ctx, x, y + bob, 1, lerp(2.5, rot, e), () => { envIcon(ctx, 0, 0, 200); txt(ctx, ['#1', '#4', '#5'][k], 0, 92, 46, C.ink); }, 1 - sq2);
    });
    if (t >= hook.ask) {
      at(ctx, CX, 330, pop(t, hook.ask, 0.25), -0.03, () => big(ctx, 'Can your kinders', 0, 0, 88, '#FFFFFF'));
      at(ctx, CX, 465, pop(t, hook.ask + 0.06, 0.25, 2.4), 0.02, () => pill(ctx, 'solve these LOVE LETTERS?', 0, 0, 62, C.coral, '#FFFFFF', { pad: 34 }));
    }
    if (t >= hook.pause) at(ctx, 300, 1420, pop(t, hook.pause, 0.25), -0.06, () => pill(ctx, 'pause & solve along!', 0, 0, 44, '#FFFFFF', C.ink, { pad: 24 }));
    ctx.restore();
    flash(ctx, t, hook.ask, 0.45); flash(ctx, t, hook.shots[2], 0.3);
  }

  // ---------- rounds: an envelope opens and a real card slides out ----------
  const CY = 840, CS = 1.05;
  function openCard(ctx, t, card, L, o, cardOpts) {
    // envelope enters, flap flips at o.open, card rises at o.card, envelope drops away
    const ein = o.enter ? ease.outBack(clamp((t - o.enter) / 0.3), 1.4) : 1, ex = lerp(-700, 0, ein);
    const open = clamp((t - o.open) / 0.22), rise = ease.outCubic(clamp((t - o.card) / 0.4)), away = ease.inCubic(clamp((t - o.card - 0.25) / 0.35));
    const ey = CY + 140 + away * 1600;
    if (away < 1) at(ctx, CX + ex, ey, CS, 0, () => bigEnvelope(ctx, 0, 0, 820, open, '', false));
    const cy = lerp(ey + 160, CY, rise);
    if (rise > 0) at(ctx, CX, cy, CS * lerp(0.86, 1, rise), 0, () => drawCard(ctx, card, L, cardOpts));
    if (away < 1) at(ctx, CX + ex, ey, CS, 0, () => bigEnvelope(ctx, 0, 0, 820, open, o.label, true));
  }
  const L1 = cardLayout(CARD1), L4 = cardLayout(CARD4), L5 = cardLayout(CARD5);
  function round1(ctx, t) {
    stripes(ctx, C.teal, t); hearts(ctx, t, 10, 17, 'rgba(255,255,255,0.18)', 40);
    ctx.save(); cam(ctx, t, T(2), [r1.open, r1.clip]);
    at(ctx, CX, 290, pop(t, T(2) - 0.05, 0.25), -0.02, () => pill(ctx, 'Open letter #1!', 0, 0, 66, C.sun, C.ink));
    const n = countPassed(t, r1.counts), all = [...L1.A, ...L1.B];
    const glow = all.map((_, i) => (i < n ? 0.85 : 0));
    openCard(ctx, t, CARD1, L1, { open: r1.open, card: r1.card, label: '#1' }, {
      glow, t, clip: { v: CARD1.ans, t: r1.clip }, ring: t >= r1.check ? { v: CARD1.ans, s: pop(t, r1.check, 0.25) } : null,
      overlay: () => all.forEach((p, i) => { if (i < n) at(ctx, p.x, p.y - 62, pop(t, r1.counts[i], 0.2, 2.6), 0, () => { ctx.fillStyle = C.coral; ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); txt(ctx, String(i + 1), 0, 3, 38, '#FFFFFF'); }); }),
    });
    if (t >= r1.counts[0]) at(ctx, CX, 1425, pop(t, r1.counts[0], 0.22), 0.02, () => hand(ctx, 'count them all...', 0, 0, 78, '#FFFFFF'));
    checkBadge(ctx, 860, 1290, t, r1.check);
    ctx.restore();
    flash(ctx, t, r1.open, 0.35); flash(ctx, t, r1.clip, 0.4);
  }
  function round2(ctx, t) {
    dotsBg(ctx, C.blue, 'rgba(255,255,255,0.12)');
    ctx.save(); cam(ctx, t, T(4), [r2.clip]);
    at(ctx, CX, 290, pop(t, r2.label, 0.25, 2.4), 0.03, () => pill(ctx, 'COUNT ON!', 0, 0, 78, C.coral, '#FFFFFF'));
    const B = L4.B, n = countPassed(t, r2.hops);
    openCard(ctx, t, CARD4, L4, { open: r2.open, card: r2.card, label: '#4' }, {
      t, glow: [...L4.A.map(() => (t >= r2.big ? 0.85 : 0)), ...B.map((_, i) => (i < n ? 0.85 : 0))],
      clip: { v: CARD4.ans, t: r2.clip }, ring: t >= r2.check ? { v: CARD4.ans, s: pop(t, r2.check, 0.25) } : null,
      overlay: () => {
        const ga = L4.A, gx = (ga[0].x + ga[ga.length - 1].x) / 2, gy = ga[0].y - 78;
        if (t >= r2.big) at(ctx, gx, gy, pop(t, r2.big, 0.22, 2.6), 0, () => { ctx.fillStyle = C.sun; ctx.beginPath(); ctx.arc(0, 0, 44, 0, TAU); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); txt(ctx, '2', 0, 4, 60, C.ink); });
        // hop arcs: from the "2" to letter 3, then to letter 4
        const pts = [{ x: gx, y: gy }, ...B.map((p) => ({ x: p.x, y: p.y - 66 }))];
        r2.hops.forEach((th, k) => {
          if (t < th - 0.35) return; const a = pts[k], b = pts[k + 1], u = clamp((t - (th - 0.35)) / 0.35);
          ctx.save(); ctx.setLineDash([12, 10]); ctx.lineWidth = 6; ctx.strokeStyle = C.coral; ctx.beginPath();
          for (let i = 0; i <= 20 * u; i++) { const s = i / 20, x = lerp(a.x, b.x, s), y = lerp(a.y, b.y, s) - Math.sin(Math.PI * s) * 70; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
          if (t >= th) at(ctx, b.x, b.y, pop(t, th, 0.2, 2.6), 0, () => { ctx.fillStyle = C.coral; ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); txt(ctx, String(3 + k), 0, 3, 38, '#FFFFFF'); });
        });
      },
    });
    if (t >= r2.big) at(ctx, CX, 1425, pop(t, r2.big, 0.22), -0.02, () => hand(ctx, 'start at 2... 3, 4!', 0, 0, 78, '#FFFFFF'));
    checkBadge(ctx, 860, 1290, t, r2.check);
    ctx.restore();
    flash(ctx, t, r2.clip, 0.4);
  }

  // ---------- scene 4: your turn (purple) ----------
  function turnScene(ctx, t) {
    const beats = [turn.ask, ...turn.hearts], frozen = t >= turn.time;
    pulseRings(ctx, C.purple, t, beats);
    ctx.save(); cam(ctx, t, T(6), [turn.time]);
    at(ctx, CX, 285, pop(t, turn.start, 0.25), -0.03, () => pill(ctx, 'YOUR TURN!', 0, 0, 78, C.sun, C.ink));
    // the card slides in from the right (no envelope this time: straight to the challenge)
    const u = ease.outBack(clamp((t - (turn.card - 0.2)) / 0.35), 1.3);
    at(ctx, lerp(1500, CX, u), CY - 10, CS, lerp(0.3, 0, u), () => drawCard(ctx, CARD5, L5, { t, overlay: frozen ? () => {
      const s = 0.7 * lerp(2.6, 1, ease.outCubic(clamp((t - turn.time) / 0.12)));
      at(ctx, 288, 62, s, -0.2, () => { ctx.fillStyle = 'rgba(27,47,67,0.9)'; ctx.beginPath(); ctx.arc(8, 8, 120, 0, TAU); ctx.fill(); ctx.fillStyle = '#C8283C'; ctx.beginPath(); for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, r = i % 2 ? 112 : 124; i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 88, 0, TAU); ctx.stroke(); txt(ctx, 'TIME!', 0, 6, 58, '#FFFFFF'); });
    } : null }));
    if (t >= turn.ask && t < turn.comment) at(ctx, CX, 415, pop(t, turn.ask, 0.22), 0.02, () => hand(ctx, 'solve it before the hearts pop!', 0, 0, 62, '#FFFFFF'));
    // candy-heart timer: 3 hearts, each pops on its beat
    if (t >= turn.ask && t < turn.comment) {
      [3, 2, 1].forEach((lab, k) => {
        const tp = turn.hearts[k], x = 330 + k * 210, y = 1285;
        if (t < tp) { const s = pop(t, turn.ask + k * 0.06, 0.25) * (1 + 0.08 * Math.exp(-(((t - S.clock.offset) / BEAT) % 1) * 6)); at(ctx, x, y, s, (k - 1) * 0.12, () => { heart(ctx, 6, 6, 82, C.ink); heart(ctx, 0, 0, 82, [C.pink, '#FFE3A3', '#CFEFE6'][k], { lw: 6 }); txt(ctx, String(lab), 0, 0, 64, C.ink); }); }
        else if (t < tp + 0.3) { const v = (t - tp) / 0.3; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; heart(ctx, x + Math.cos(a) * v * 110, y + Math.sin(a) * v * 110, 18 * (1 - v), C.heart); } }
      });
    }
    if (t >= turn.comment) at(ctx, CX, 1270, pop(t, turn.comment, 0.22), 0.03, () => { hand(ctx, 'comment your answer:', 0, -40, 70, '#FFFFFF'); big(ctx, '7, 8 or 9?', 0, 40, 72, C.sun, 5); });
    if (t >= turn.tag) at(ctx, CX, 1440, pop(t, turn.tag, 0.25), -0.02, () => pill(ctx, 'tag a teacher friend!', 0, 0, 46, '#FFFFFF', C.ink, { pad: 26 }));
    ctx.restore();
    flash(ctx, t, turn.time, 0.55, '255,227,163');
  }

  // ---------- scene 5: product (coral) ----------
  function productScene(ctx, t) {
    dotsBg(ctx, C.coral, 'rgba(255,255,255,0.14)'); hearts(ctx, t, 10, 41, 'rgba(255,255,255,0.22)', 40);
    const u = ease.outBack(clamp((t - ev.product) / 0.4), 1.4), y = lerp(1600, 680, u);
    at(ctx, CX, y, 1, -0.025 + 0.012 * Math.sin(t * 2), () => { ctx.fillStyle = C.ink; ctx.fillRect(-350, -350, 720, 720); ctx.drawImage(IMG.cover, -360, -360, 720, 720); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.strokeRect(-360, -360, 720, 720); });
    const P = [['8 centers', 300, 1145, C.sun], ['96 task cards', 760, 1145, C.sun], ['color + B&W', 300, 1255, '#FFFFFF'], ['answer keys', 760, 1255, '#FFFFFF']];
    P.forEach(([s, x, yy, f], k) => at(ctx, x, yy, pop(t, ev.pills[k], 0.22), 0, () => pill(ctx, s, 0, 0, 44, f, C.ink, { pad: 24 })));
    if (t >= ev.stamp) at(ctx, 770, 960, lerp(2.4, 1, ease.outCubic(clamp((t - ev.stamp) / 0.12))), -0.14, () => pill(ctx, 'NEW ON TPT', 0, 0, 64, C.teal, '#FFFFFF', { pad: 30 }));
    if (t >= ev.bio) hand(ctx, 'tap the link in bio', CX, 1395, 80, '#FFFFFF', clamp((t - ev.bio) / 0.15));
    flash(ctx, t, ev.stamp, 0.45);
  }

  // ---------- scene 6: end card (cream) ----------
  function sun(ctx, x, y, r, t) {
    ctx.save(); ctx.translate(x, y); ctx.save(); ctx.rotate(t * 0.5);
    for (let i = 0; i < 10; i++) { ctx.rotate(TAU / 10); ctx.fillStyle = C.sun; ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(3, r * 0.08); rr(ctx, -r * 0.11, -r * 1.42, r * 0.22, r * 0.34, r * 0.08); ctx.fill(); ctx.stroke(); }
    ctx.restore(); ctx.fillStyle = C.sun; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.lineWidth = Math.max(4, r * 0.1); ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  }
  function letterBlock(ctx, x, y, s, ch, fill, rot) { at(ctx, x, y, 1, rot, () => { box(ctx, -s / 2, -s / 2, s, s, s * 0.16, fill, { lw: 7, sh: 10 }); txt(ctx, ch, 0, s * 0.06, s * 0.66, '#FFFFFF'); }); }
  function endScene(ctx, t) {
    solid(ctx, C.cream); hearts(ctx, t, 16, 61, 'rgba(239,91,91,0.22)', 35);
    at(ctx, CX, 720, 1 + 0.3 * decay(t, ev.end, 9), 0, () => {
      const fs = 70, a = G.measure(ctx, 'TEACHORA ', fs, FAM, 800), b = G.measure(ctx, 'STUDIO', fs, FAM, 800), inner = 100 + a + b, x0 = -inner / 2;
      box(ctx, x0 - 45, -70, inner + 90, 140, 70, '#FFFFFF', { lw: 7, sh: 10, stroke: C.ink }); sun(ctx, x0 + 36, 0, 36, t);
      txt(ctx, 'TEACHORA', x0 + 100, 5, fs, C.ink, { align: 'left' }); txt(ctx, 'STUDIO', x0 + 100 + a, 5, fs, C.teal, { align: 'left' });
    });
    at(ctx, CX, 930, pop(t, ev.end + 0.15), 0, () => { txt(ctx, "Valentine's Day Math Centers", 0, 0, 54, C.ink); big(ctx, 'NEW ON TPT', 0, 95, 82, C.coral, 6); });
    [['2', C.blue, 380], ['+', C.teal, 540], ['1', C.coral, 700]].forEach(([ch, f, x], k) => letterBlock(ctx, x, 1330 + 10 * Math.sin(t * 4 + k), 120, ch, f, (k - 1) * 0.1));
    if (t >= ev.endBio) hand(ctx, 'tap the link in bio', CX, 1160, 84, C.ink, clamp((t - ev.endBio) / 0.15));
    flash(ctx, t, ev.end, 0.7, '255,201,60');
  }

  // ---------- transitions ----------
  // 1. heart iris: B appears inside a growing heart
  function heartIris(ctx, t, t0, t1, A, B) {
    A(ctx, t); const u = ease.inCubic(clamp((t - t0) / (t1 - t0))), s = u * 1500;
    if (s < 1) return; ctx.save(); ctx.beginPath(); heartPath(ctx, CX, 960 + s * 0.15, s); ctx.clip(); B(ctx, t); ctx.restore();
    ctx.beginPath(); heartPath(ctx, CX, 960 + s * 0.15, s); ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.stroke();
  }
  // 2. mail slot: A squashes into a thin slot, B springs out of it
  function slot(ctx, t, t0, t1, A, B) {
    const mid = (t0 + t1) / 2, first = t < mid, u = first ? ease.inCubic(clamp((t - t0) / (mid - t0))) : 1 - ease.outBack(clamp((t - mid) / (t1 - mid)), 1.2);
    solid(ctx, C.ink); ctx.save(); ctx.translate(0, 900); ctx.scale(1, Math.max(0.01, 1 - u)); ctx.translate(0, -900); (first ? A : B)(ctx, t); ctx.restore();
  }
  // 3. heart confetti burst: hearts swell over A, then shrink away to reveal B
  function burst(ctx, t, t0, t1, A, B) {
    const mid = (t0 + t1) / 2, on = t < mid, u = on ? ease.inCubic(clamp((t - t0) / (mid - t0))) : 1 - ease.outCubic(clamp((t - mid) / (t1 - mid)));
    (on ? A : B)(ctx, t); const cols = [C.coral, C.pink, C.sun, '#FFFFFF', C.purple];
    for (let i = 0; i < 30; i++) { const x = H1(i, 81) * W, y = H1(i, 82) * H, s = u * (190 + 160 * H1(i, 83)); if (s > 1) heart(ctx, x, y, s, cols[i % 5], { rot: (H1(i, 84) - 0.5) * 0.8 + t * (i % 2 ? 1 : -1) }); }
  }
  // 4. perforated stamp tear: B slides in from the right with a zigzag stamp edge
  function tear(ctx, t, t0, t1, A, B) {
    A(ctx, t); const u = ease.inOutCubic(clamp((t - t0) / (t1 - t0))), x0 = lerp(W + 60, -60, u);
    ctx.save(); ctx.beginPath(); ctx.moveTo(W + 100, -50); ctx.lineTo(x0, -50);
    for (let y = -50, i = 0; y <= H + 50; y += 30, i++) ctx.lineTo(x0 + (i % 2 ? -22 : 0), y);
    ctx.lineTo(W + 100, H + 50); ctx.closePath(); ctx.clip(); B(ctx, t); ctx.restore();
  }
  // 5. card flip: A turns away on its vertical axis, B turns in
  function flip(ctx, t, t0, t1, A, B) {
    // A turns away and is gone just before t1; B turns in on the beat (in the draw loop) with its flash
    const u = clamp((t - t0) / (t1 - t0 - 0.07)), k = Math.cos(u * Math.PI / 2);
    solid(ctx, C.ink); if (k < 0.02) return; ctx.save(); ctx.translate(CX, 0); ctx.scale(k, 1); ctx.translate(-CX, 0); A(ctx, t); ctx.restore();
  }

  Studio.film({
    async init() { await Studio.loadFont(FAM, 'assets/Baloo2.ttf', '400 800'); IMG.cover = await Studio.loadImage('assets/cover.png'); },
    draw(ctx, t) {
      const w1 = [T(2) - 0.4, T(2) - 0.02], w2 = [T(4) - 0.3, T(4) + 0.05], w3 = [T(6) - 0.35, T(6) + 0.15], w4 = [T(8) - 0.32, T(8)], w5 = [ev.end - 0.3, ev.end];
      if (t < w1[0]) return hookScene(ctx, t);
      if (t < w1[1]) return heartIris(ctx, t, w1[0], w1[1], hookScene, round1);
      if (t < w2[0]) return round1(ctx, t);
      if (t < w2[1]) return slot(ctx, t, w2[0], w2[1], round1, round2);
      if (t < w3[0]) return round2(ctx, t);
      if (t < w3[1]) return burst(ctx, t, w3[0], w3[1], round2, turnScene);
      if (t < w4[0]) return turnScene(ctx, t);
      if (t < w4[1]) return tear(ctx, t, w4[0], w4[1], turnScene, productScene);
      if (t < w5[0]) return productScene(ctx, t);
      if (t < w5[1]) return flip(ctx, t, w5[0], w5[1], productScene, endScene);
      if (t < ev.end + 0.12) { const k = ease.outBack(clamp((t - ev.end) / 0.12), 1.6); solid(ctx, C.ink); ctx.save(); ctx.translate(CX, 0); ctx.scale(Math.max(0.35, k), 1); ctx.translate(-CX, 0); endScene(ctx, t); ctx.restore(); return; }
      return endScene(ctx, t);
    },
    post: { paper: 0, vignette: 0, grain: 0 }, fadeOut: 0.4,
  });
})();
