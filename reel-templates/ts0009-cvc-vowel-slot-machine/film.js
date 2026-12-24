// THE FILM — CVC Words "Vowel Slot Machine". The consonant reels land, the lever is pulled, the vowel reel spins
// against a fuse timer, stops with a DING, and a clothespin clips the matching word on the real ★B card (coins!).
// Your turn: f ? x with a 3-2-1 countdown; the bell freezes the reel on "?" → comment the word. Product, end card.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { ev, C, T, rounds, turn, BEAT } = S;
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
  const flash = (ctx, t, t0, a = 0.5, col = '255,255,255') => { const f = a * decay(t, t0, 16); if (f > 0.01) { ctx.fillStyle = `rgba(${col},${f})`; ctx.fillRect(-50, -50, W + 100, H + 100); } };
  // ---------- background: moving marquee stripes + twinkles ----------
  function bg(ctx, col, t, stripe = 'rgba(255,255,255,0.10)') {
    ctx.fillStyle = col; ctx.fillRect(-200, -200, W + 400, H + 400);
    ctx.save(); ctx.fillStyle = stripe; const off = (t * 120) % 160;
    for (let x = -H - 200 + off; x < W + 200; x += 160) { ctx.beginPath(); ctx.moveTo(x, -50); ctx.lineTo(x + 70, -50); ctx.lineTo(x + 70 + H, H + 50); ctx.lineTo(x + H, H + 50); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    for (let i = 0; i < 14; i++) { const x = 40 + H1(i, 2) * (W - 80), y = 60 + H1(i, 3) * (H - 120), s = 0.5 + 0.5 * Math.sin(t * 5 + i * 2); star(ctx, x, y, 10 + 12 * s, 'rgba(255,255,255,0.8)'); }
  }
  function star(ctx, x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, d = k % 2 ? r * 0.3 : r; ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } ctx.closePath(); ctx.fill(); }
  function sun(ctx, x, y, r, t) {
    ctx.save(); ctx.translate(x, y); ctx.save(); ctx.rotate(t * 0.5);
    for (let i = 0; i < 10; i++) { ctx.rotate(TAU / 10); ctx.fillStyle = C.sun; ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(3, r * 0.08); rr(ctx, -r * 0.11, -r * 1.42, r * 0.22, r * 0.34, r * 0.08); ctx.fill(); ctx.stroke(); }
    ctx.restore(); ctx.fillStyle = C.sun; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.lineWidth = Math.max(4, r * 0.1); ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  }
  function strip(ctx, s, x, y, size, fill, color, t, t0, { rot = -0.03, slam = false } = {}) {
    if (t < t0) return;
    const w = G.measure(ctx, s, size, FAM, 800) + size * 0.9, h = size * 1.35;
    const u = slam ? lerp(2.4, 1, ease.outCubic(clamp((t - t0) / 0.2))) + 0.08 * decay(t, t0 + 0.2, 9) : ease.outBack(clamp((t - t0) / 0.22), 2);
    at(ctx, x, y, u, rot, () => { box(ctx, -w / 2, -h / 2, w, h, h / 2, fill, { lw: 7, sh: 9 }); txt(ctx, s, 0, size * 0.05, size, color); });
  }
  // ---------- reels ----------
  const CONS = ['p', 'h', 'f', 'b', 'n', 't', 'x', 'g', 'd', 'm', 's', 'c'];
  const MID = ['a', 'e', 'i', 'o', 'u', '?'];
  // consonant reel segments: spin from s0, land on letter at s1
  const segs = (col) => [
    { s0: -0.5, s1: rounds[0].cardIn, l: col ? rounds[0].c3 : rounds[0].c1 },
    { s0: rounds[1].cardIn - 0.45, s1: rounds[1].cardIn, l: col ? rounds[1].c3 : rounds[1].c1 },
    { s0: turn.cardIn - 0.45, s1: turn.cardIn + 0.25, l: col ? turn.c3 : turn.c1 },
  ];
  function consPos(t, col) {
    const sg = segs(col); let prev = CONS.indexOf(col ? 'n' : 'p') + 6, cur = null;
    for (const s of sg) { if (t >= s.s0) cur = s; }
    if (!cur) return { pos: t * 14 + col * 3, v: 14 };
    const target = CONS.indexOf(cur.l) + CONS.length * (6 + sg.indexOf(cur) * 4);
    const start = target - (cur.s1 - cur.s0) * 14 * (cur.s0 < 0 ? 1 : 1);
    if (t >= cur.s1) return { pos: target + 0.18 * Math.sin((t - cur.s1) * 30) * decay(t, cur.s1, 9), v: 0 };
    const u = (t - cur.s0) / (cur.s1 - cur.s0), f = 1 - Math.pow(1 - u, 1.6);
    return { pos: start + (target - start) * f, v: 14 * (1 - u) + 2 };
  }
  // vowel reel: "?" until the pull, spins, lands on the vowel exactly at the stop (turn: lands on "?" at the bell)
  function midPos(t) {
    const segsV = [
      ...rounds.map((r) => ({ a: r.pull, b: r.stop, l: r.v })),
      { a: turn.pull, b: turn.bell, l: '?' },
    ];
    let cur = null, k = 0; segsV.forEach((s, i) => { if (t >= s.a) { cur = s; k = i; } });
    const q = MID.indexOf('?');
    if (!cur) return { pos: q, v: 0 };
    const target = MID.indexOf(cur.l) + MID.length * (8 + k * 8), start = q + MID.length * k * 8;
    // between rounds the reel goes back to "?" when the next card arrives
    const nextIn = k < rounds.length - 1 ? rounds[k + 1].cardIn : k === rounds.length - 1 ? turn.cardIn : 1e9;
    if (t >= nextIn) return { pos: q + MID.length * (k + 1) * 8, v: 0 };
    if (t >= cur.b) return { pos: target + 0.22 * Math.sin((t - cur.b) * 32) * decay(t, cur.b, 8), v: 0 };
    const u = (t - cur.a) / (cur.b - cur.a), f = 1 - Math.pow(1 - u, 2.2);
    return { pos: start + (target - start) * f, v: 2.2 * (target - start) * Math.pow(1 - u, 1.2) / (cur.b - cur.a) };
  }
  function reel(ctx, x, y, w, h, list, p, hit, color = C.ink) {
    ctx.save(); box(ctx, x, y, w, h, 22, '#FFFFFF', { lw: 7, sh: 0 }); rr(ctx, x, y, w, h, 22); ctx.clip();
    const sp = h * 0.72, n = list.length, base = Math.floor(p.pos), blur = clamp(p.v / 25);
    for (let k = base - 2; k <= base + 2; k++) {
      const s = list[((k % n) + n) % n], dy = (k - p.pos) * sp, cy = y + h / 2 + dy;
      const isQ = s === '?';
      if (blur > 0.2) for (let g = -2; g <= 2; g++) txt(ctx, s, x + w / 2, cy + g * 18 * blur, 150, isQ ? C.purple : color, { alpha: 0.22 });
      else txt(ctx, s, x + w / 2, cy + 4, 150, isQ ? C.purple : color);
    }
    const sh = ctx.createLinearGradient(0, y, 0, y + h); sh.addColorStop(0, 'rgba(27,47,67,0.35)'); sh.addColorStop(0.22, 'rgba(27,47,67,0)'); sh.addColorStop(0.78, 'rgba(27,47,67,0)'); sh.addColorStop(1, 'rgba(27,47,67,0.35)');
    ctx.fillStyle = sh; ctx.fillRect(x, y, w, h);
    if (hit > 0.01) { ctx.fillStyle = `rgba(255,201,60,${0.6 * hit})`; ctx.fillRect(x, y, w, h); }
    ctx.restore(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; rr(ctx, x, y, w, h, 22); ctx.stroke();
  }
  // ---------- the machine ----------
  const MX = 150, MY = 452, MW = 680, MH = 400;
  function machine(ctx, t, { sign, pullT, lockT, fuse, bellT, bellHit }) {
    // body
    box(ctx, MX, MY, MW, MH, 50, C.ink, { lw: 8, sh: 14 });
    box(ctx, MX + 22, MY + 22, MW - 44, MH - 44, 34, C.teal, { lw: 6, sh: 0 });
    // chasing bulbs around the body: the lit one moves every 8th; all flash on a hit
    const step = Math.floor(t / (BEAT / 2)), per = 2 * (MW + MH), nb = 30, all = lockT != null && t >= lockT && t < lockT + 0.5;
    for (let i = 0; i < nb; i++) {
      let d = (i / nb) * per, x, y;
      if (d < MW) { x = MX + d; y = MY; } else if ((d -= MW) < MH) { x = MX + MW; y = MY + d; } else if ((d -= MH) < MW) { x = MX + MW - d; y = MY + MH; } else { d -= MW; x = MX; y = MY + MH - d; }
      const on = all ? Math.floor(t * 12) % 2 === 0 : (i + step) % 3 === 0;
      ctx.fillStyle = on ? C.sun : '#7c8a99'; ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 13, 0, TAU); ctx.fill(); ctx.stroke();
      if (on) { ctx.fillStyle = 'rgba(255,201,60,0.25)'; ctx.beginPath(); ctx.arc(x, y, 24, 0, TAU); ctx.fill(); }
    }
    // sign
    box(ctx, CX - 170, MY - 34, 340, 78, 39, C.sun, { lw: 7, sh: 7 }); txt(ctx, sign, CX, MY + 6, 48, C.ink);
    // reels
    const hit = lockT != null ? decay(t, lockT, 6) : 0;
    reel(ctx, MX + 55, MY + 75, 175, 240, CONS, consPos(t, 0), 0);
    reel(ctx, MX + 252, MY + 75, 175, 240, MID, midPos(t), hit, C.coral);
    reel(ctx, MX + 449, MY + 75, 175, 240, CONS, consPos(t, 1), 0);
    // fuse timer + bell
    const fx0 = MX + 60, fw = MW - 200, fy = MY + 342;
    box(ctx, fx0, fy - 18, fw, 36, 18, '#FFFFFF', { lw: 5, sh: 0 });
    if (fuse > 0) { ctx.fillStyle = fuse > 0.3 ? C.sun : C.coral; rr(ctx, fx0 + 5, fy - 13, Math.max(26, (fw - 10) * fuse), 26, 13); ctx.fill(); }
    const ring = bellT != null ? (bellHit ? 0.5 : 0.25) * decay(t, bellT, 5) * Math.sin((t - bellT) * 40) : 0;
    at(ctx, fx0 + fw + 70, fy - 6, 1 + (bellHit ? 0.4 * decay(t, bellT, 7) : 0), ring, () => ctx.drawImage(IMG.bell, -55, -55, 110, 110));
    // lever on the right side: pulled down at pullT, springs back
    const lp = pullT == null ? 0 : (t < pullT ? 0 : t < pullT + 0.12 ? (t - pullT) / 0.12 : Math.max(0, 1 - (t - pullT - 0.12) / 0.35));
    const ang = lerp(-0.35, 1.1, ease.inOutQuad(lp));
    ctx.save(); ctx.translate(MX + MW + 14, MY + 250); ctx.fillStyle = C.ink; rr(ctx, -16, -40, 32, 80, 12); ctx.fill();
    ctx.rotate(ang); ctx.strokeStyle = C.ink; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(28, -190); ctx.stroke();
    ctx.strokeStyle = '#c5ced8'; ctx.lineWidth = 10; ctx.stroke();
    ctx.fillStyle = C.coral; ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(28, -200, 38, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(16, -212, 10, 0, TAU); ctx.fill(); ctx.restore();
  }
  // ---------- the ★B card (as in the PDF: teal frame, code pill, "Read and clip.", picture, 3 word ovals) ----------
  const CW = 640, CH = 420, CY = 1092;
  const OX = [-205, 0, 205], OY = 140;
  function card(ctx, o, t) {
    box(ctx, -CW / 2, -CH / 2, CW, CH, 34, '#FFFFFF', { lw: 11, sh: 14, stroke: C.teal });
    const pw = G.measure(ctx, o.code, 36, FAM, 800) + 40;
    box(ctx, -CW / 2 + 26, -CH / 2 + 24, pw, 54, 27, C.teal, { lw: 0, sh: 0 }); txt(ctx, o.code, -CW / 2 + 26 + pw / 2, -CH / 2 + 53, 36, '#FFFFFF');
    txt(ctx, 'Read and clip.', CW / 2 - 34, -CH / 2 + 52, 36, C.ink, { align: 'right' });
    ctx.drawImage(IMG[o.pic], -95, -125, 190, 190);
    o.words.forEach((w, i) => {
      const good = o.ans === i && o.ansT != null && t >= o.ansT, s = good ? 1 + 0.25 * decay(t, o.ansT, 9) : 1;
      at(ctx, OX[i], OY, s, 0, () => { ctx.fillStyle = good ? C.sun : '#FFFFFF'; ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, 0, 88, 52, 0, 0, TAU); ctx.fill(); ctx.stroke(); txt(ctx, w, 0, -2, 66, C.ink); });
    });
  }
  function clothespin(ctx, x, y, rot) {
    at(ctx, x, y, 1, rot, () => {
      for (const dx of [-17, 17]) { ctx.fillStyle = C.sun; ctx.strokeStyle = C.ink; ctx.lineWidth = 6; rr(ctx, dx - 15, 0, 30, 210, 15); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = '#d3d9e0'; ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 112, 20, 0, TAU); ctx.fill(); ctx.stroke();
    });
  }
  function coinBurst(ctx, t, t0, x0, y0, n = 16, seed = 1) {
    const a = t - t0; if (a < 0 || a > 1.4) return;
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + (H1(i, seed) - 0.5) * 2.6, v = 700 + 600 * H1(i, seed + 3);
      const x = x0 + Math.cos(ang) * v * a, y = y0 + Math.sin(ang) * v * a + 1400 * a * a, sz = 56 + 20 * H1(i, seed + 5);
      at(ctx, x, y, 1, a * (4 + 6 * H1(i, seed + 7)), () => ctx.drawImage(IMG.coin, -sz / 2, -sz / 2, sz, sz), Math.abs(Math.cos(a * 9 + i)) * 0.8 + 0.2);
    }
  }
  // camera: a dutch rock on the beat + punch-ins on every hit
  function camera(ctx, t, hits, fn) {
    const ph = (t / BEAT) % 2, rock = 0.012 * Math.sin(ph * Math.PI);
    let z = 1; for (const h of hits) z += 0.05 * decay(t, h, 10);
    ctx.save(); ctx.translate(CX, 860); ctx.rotate(rock); ctx.scale(z, z); ctx.translate(-CX, -860); fn(); ctx.restore();
  }
  // ---------- scene 1: hook + rounds (bars 0-4) ----------
  function roundAt(t) { let k = -1; rounds.forEach((r, i) => { if (t >= r.cardIn - 0.3) k = i; }); return k; }
  function slotScene(ctx, t) {
    const k = roundAt(t), r = rounds[k];
    bg(ctx, k >= 1 && t >= rounds[1].cardIn ? C.green : C.coral, t);
    // diagonal colour wipe into round 2
    const wq = clamp((t - (rounds[1].cardIn - 0.3)) / 0.3);
    if (wq > 0 && wq < 1) { ctx.save(); ctx.beginPath(); ctx.rect(-100, -100, (W + 400) * wq - 200, H + 200); ctx.clip(); bg(ctx, C.green, t); ctx.restore(); }
    const hits = rounds.flatMap((q) => [q.stop, q.clip]);
    camera(ctx, t, hits, () => {
      const drop = clamp((t + 0.25 - ev.slam) / 0.25), my = lerp(-1100, 0, ease.inQuad(drop)), sq = t >= ev.slam ? 1 - 0.06 * decay(t, ev.slam, 10) * Math.cos((t - ev.slam) * 30) : 1;
      ctx.save(); ctx.translate(CX, 860 + my); ctx.scale(1 / sq, sq); ctx.translate(-CX, -860);
      let fuse = 0; if (r && t >= r.pull) fuse = 1 - clamp((t - r.pull) / (r.stop - r.pull));
      machine(ctx, t, { sign: r ? `ROUND ${k + 1}` : 'CVC SLOTS', pullT: r ? r.pull : null, lockT: r ? r.stop : null, fuse, bellT: r ? r.stop : null, bellHit: false });
      ctx.restore();
      // card slides in from the right, leaves to the left
      if (r) {
        const ain = ease.outBack(clamp((t - r.cardIn + 0.3) / 0.35), 1.3), aout = ease.inCubic(clamp((t - r.out + 0.3) / 0.3));
        const x = lerp(1500, CX, ain) - 1500 * aout;
        let cy = CY; if (t >= r.clip) cy += 18 * decay(t, r.clip, 9) * Math.sin((t - r.clip) * 40);
        at(ctx, x, cy, 1, -0.015 + 0.01 * Math.sin(t * 2.4), () => {
          card(ctx, { code: r.code, pic: r.pic, words: r.words, ans: r.ans, ansT: r.clip }, t);
          // clothespin rises from below and bites the right word on the clip
          if (t >= r.clip - 0.25) {
            const u = clamp((t - r.clip + 0.25) / 0.25), py = lerp(700, OY + 8, ease.outCubic(u)), bite = t >= r.clip ? 0.12 * decay(t, r.clip, 12) * Math.sin((t - r.clip) * 40) : 0;
            clothespin(ctx, OX[r.ans], py, 0.04 + bite);
          }
        });
        if (t >= r.clip) coinBurst(ctx, t, r.clip, x + OX[r.ans], cy + OY, 16, k * 9 + 1);
      }
    });
    // texts (outside the camera so they stay crisp in the safe area)
    strip(ctx, 'READ IT BEFORE THE BELL!', CX, 285, 56, C.sun, C.ink, t, 0.05, { rot: -0.025, slam: true });
    if (!r || t < r.cardIn) { if (t >= ev.ask) at(ctx, CX, 370, pop(t, ev.ask), 0.02, () => big(ctx, 'Can you read it?', 0, 0, 70, '#FFFFFF', 6)); }
    else if (t >= r.stop) at(ctx, CX, 372, pop(t, r.stop, 0.25, 2.4), -0.02, () => big(ctx, `${r.word}!`, 0, 0, 84, '#FFFFFF', 6));
    else if (t >= r.pull) hand(ctx, 'Read it fast...', CX, 372, 76, '#FFFFFF', clamp((t - r.pull) / 0.2));
    for (const q of rounds) flash(ctx, t, q.stop, 0.35);
  }
  // ---------- scene 2: your turn (bars 5-6) ----------
  function turnScene(ctx, t) {
    bg(ctx, C.teal, t, 'rgba(255,255,255,0.08)');
    camera(ctx, t, [turn.bell], () => {
      const fuse = t >= turn.pull ? 1 - clamp((t - turn.pull) / (turn.bell - turn.pull)) : 1;
      machine(ctx, t, { sign: 'YOUR TURN!', pullT: turn.pull, lockT: null, fuse, bellT: turn.bell, bellHit: true });
      const ain = ease.outBack(clamp((t - turn.cardIn) / 0.4), 1.3);
      at(ctx, CX, lerp(1900, CY, ain), 1, 0.015 * Math.sin(t * 2.2), () => card(ctx, { code: turn.code, pic: turn.pic, words: turn.words }, t));
    });
    if (t < turn.bell) strip(ctx, 'PAUSE & READ IT!', CX, 285, 60, C.coral, '#FFFFFF', t, turn.cardIn + 0.05, { rot: 0.025, slam: true });
    if (t < turn.bell) {
      turn.count.forEach((tk, i) => { if (t >= tk && t < tk + BEAT) at(ctx, CX, 372, 1 + 0.4 * decay(t, tk, 9), 0, () => { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(5, 5, 44, 0, TAU); ctx.fill(); ctx.fillStyle = C.sun; ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 44, 0, TAU); ctx.fill(); ctx.stroke(); txt(ctx, String(3 - i), 0, 4, 64, C.ink); }); });
      return;
    }
    at(ctx, CX, 300, 1 + 0.4 * decay(t, turn.bell, 10), -0.03, () => { box(ctx, -330, -52, 660, 104, 26, C.purple, { lw: 7, sh: 9 }); txt(ctx, 'COMMENT THE WORD!', 0, 4, 58, '#FFFFFF'); });
    if (t >= turn.comment) at(ctx, CX, 1372, pop(t, turn.comment), 0.02, () => { box(ctx, -300, -45, 600, 90, 45, C.cream, { lw: 6, sh: 7 }); txt(ctx, 'fix, fox or fax?', 0, 3, 56, C.ink); });
    if (t >= turn.save) hand(ctx, '+ save this for Monday', CX, 1458, 56, '#FFFFFF', clamp((t - turn.save) / 0.2));
    flash(ctx, t, turn.bell, 0.55);
  }
  // ---------- scene 3: product (bars 7-8) ----------
  function productScene(ctx, t) {
    ctx.fillStyle = C.sun; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(CX, 820); ctx.rotate(t * 0.25); ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-90, -1600); ctx.lineTo(90, -1600); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    const a = t - ev.whip;
    at(ctx, CX, 290, pop(t, ev.whip + 0.05, 0.3), -0.02, () => big(ctx, 'CVC WORDS', 0, 0, 104, '#FFFFFF', 8));
    hand(ctx, 'Read the words. Clip the match!', CX, 385, 66, C.ink, clamp((a - 0.25) / 0.2));
    at(ctx, CX, 800, 1, -0.025 + 0.012 * Math.sin(t * 1.5), () => {
      const z = 660; ctx.fillStyle = C.ink; ctx.fillRect(-z / 2 + 16, -z / 2 + 16, z, z); ctx.drawImage(IMG.cover, -z / 2, -z / 2, z, z); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.strokeRect(-z / 2, -z / 2, z, z);
    });
    [['18 CARDS', C.teal], ['2 LEVELS', C.purple], ['17 PAGES', C.coral]].forEach(([s, col], i) => at(ctx, 215 + i * 285, 1235, pop(t, ev.pills[i], 0.2, 2.2), 0, () => { box(ctx, -132, -46, 264, 92, 46, col, { lw: 7, sh: 8 }); txt(ctx, s, 0, 4, 46, '#FFFFFF'); }));
    if (t >= ev.free) {
      const k = t - ev.free, s = lerp(3, 1, ease.outCubic(clamp(k / 0.12)));
      at(ctx, 760, 520, s, 0.22, () => { ctx.fillStyle = C.green; ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, 118, 0, TAU); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 98, 0, TAU); ctx.stroke(); txt(ctx, 'FREE', 0, -12, 74, '#FFFFFF'); txt(ctx, 'on TpT', 0, 48, 38, C.sun); });
      coinBurst(ctx, t, ev.free, 760, 520, 18, 41);
      flash(ctx, t, ev.free, 0.5);
    }
    if (t >= ev.bio) at(ctx, CX, 1375, pop(t, ev.bio), 0, () => { box(ctx, -300, -46, 600, 92, 46, C.ink, { lw: 0, sh: 0 }); txt(ctx, 'Tap the link in bio', 0, 3, 52, C.sun); });
  }
  // ---------- scene 4: end card ----------
  function endScene(ctx, t) {
    ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(27,47,67,0.07)'; for (let y = 30; y < H; y += 60) for (let x = 30; x < W; x += 60) { ctx.beginPath(); ctx.arc(x, y, 4, 0, TAU); ctx.fill(); }
    for (let i = 0; i < 18; i++) { const x = H1(i, 21) * W, y = ((H1(i, 22) * H + (t - ev.end) * (180 + 200 * H1(i, 23))) % (H + 100)) - 50, sz = 40 + 20 * H1(i, 24); at(ctx, x, y, 1, t * 2 + i, () => ctx.drawImage(IMG.coin, -sz / 2, -sz / 2, sz, sz), Math.abs(Math.cos(t * 3 + i)) * 0.8 + 0.2); }
    at(ctx, CX, 720, 1 + 0.3 * decay(t, ev.end, 9), 0, () => {
      const fs = 70, a = G.measure(ctx, 'TEACHORA ', fs, FAM, 800), b = G.measure(ctx, 'STUDIO', fs, FAM, 800), inner = 100 + a + b, x0 = -inner / 2;
      box(ctx, x0 - 45, -70, inner + 90, 140, 70, '#FFFFFF', { lw: 7, sh: 10, stroke: C.ink }); sun(ctx, x0 + 36, 0, 36, t);
      txt(ctx, 'TEACHORA', x0 + 100, 5, fs, C.ink, { align: 'left' }); txt(ctx, 'STUDIO', x0 + 100 + a, 5, fs, C.coral, { align: 'left' });
    });
    at(ctx, CX, 920, pop(t, ev.end + 0.15), 0, () => { txt(ctx, 'CVC Words Clip Cards', 0, 0, 62, C.ink); big(ctx, 'FREE on TpT', 0, 92, 78, C.sun, 5); });
    if (t >= ev.endBio) hand(ctx, 'tap the link in bio', CX, 1250, 92, C.coral, clamp((t - ev.endBio) / 0.15));
    flash(ctx, t, ev.end, 0.7, '27,47,67');
  }
  // ---------- transitions: iris (slots -> your turn), whip pan (-> product) ----------
  function iris(ctx, t, t0, A, B, d = 0.28) {
    const a = t - t0; if (a < -d) return A(ctx, t); if (a >= d) return B(ctx, t);
    const ox = MX + MW + 40, oy = MY + 60, R = 2100;
    if (a < 0) { A(ctx, t); const r = R * (-a / d); ctx.save(); ctx.beginPath(); ctx.rect(-50, -50, W + 100, H + 100); ctx.arc(ox, oy, Math.max(1, r), 0, TAU, true); ctx.fillStyle = C.ink; ctx.fill('evenodd'); ctx.restore(); return; }
    B(ctx, t); const r = R * (a / d); ctx.save(); ctx.beginPath(); ctx.rect(-50, -50, W + 100, H + 100); ctx.arc(CX, 860, Math.max(1, r), 0, TAU, true); ctx.fillStyle = C.ink; ctx.fill('evenodd'); ctx.restore();
  }
  function whip(ctx, t, t0, A, B, d = 0.2) {
    const a = t - t0; if (a < -d) return A(ctx, t); if (a >= d) return B(ctx, t);
    const u = (a + d) / (2 * d), off = ease.inOutCubic(u) * W * 1.15;
    ctx.save(); ctx.translate(-off, 0); A(ctx, t); ctx.restore();
    ctx.save(); ctx.translate(W * 1.15 - off, 0); B(ctx, t); ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; for (let i = 0; i < 24; i++) { const y = H1(i, 31) * H; ctx.fillRect(0, y, W, 6 + 18 * H1(i, 32)); }
  }
  Studio.film({
    async init() { await Studio.loadFont(FAM, 'assets/Baloo2.ttf', '400 800'); IMG.cover = await Studio.loadImage('assets/cover.png'); for (const k of ['pushpin', 'hut', 'fox', 'bell', 'coin']) IMG[k] = await Studio.loadImage(`assets/${k}.svg`); },
    draw(ctx, t) {
      if (t < ev.iris + 0.3) iris(ctx, t, ev.iris, slotScene, turnScene);
      else if (t < ev.whip + 0.25) whip(ctx, t, ev.whip, turnScene, productScene);
      else if (t < ev.end) productScene(ctx, t);
      else endScene(ctx, t);
    },
    post: { paper: 0, vignette: 0, grain: 0 }, fadeOut: 0.4,
  });
})();
