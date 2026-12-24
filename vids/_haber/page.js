// Pozzy · HABER REEL — haber kartını ~9-10 sn'lik reel'e çevirir. 1080×1920.
// Veri video.js'in yazdığı data.js'den gelir: window.DATA = { category, headline, stat:{value,label}|null, photo:bool, outro:[satır1, satır2], cut, dur }
// card.images ile birden çok foto: D.nphotos adet foto, D.photo_cuts (yoksa eşit aralık) anlarında kesme + zoom vuruşu.
// card.stickers: _kurgu şablonundaki gibi [{ t, type: text|stamp|heart|paw|star|sparkle|sun, text, x, y, rot, size, dur }]
// Seslendirme video.js'te karışır (q.vo); cut = seslendirme bitişi + ~0.4 sn, dur = cut + 3.
// IG güvenli alan: bütün yazı/grafik y=270–1260, x<940 içinde.
const NS = 'http://www.w3.org/2000/svg';
const D = window.DATA || {};
const W = 1080, H = 1920, FPS = 30, CUT = D.cut || 6.6, DUR = D.dur || 9.6;
const C = { paper: '#F6EDDA', ink: '#2A2620', navy: '#2A2620', yellow: '#FFC83D', red: '#E8574A', orange: '#FF9F1C', cream: '#FFF8EC' };
const F = { head: "'Baloo 2'", num: "'Fredoka'", sans: "'Nunito'", mono: "'JetBrains Mono'" };
const radialF = (cx, cy, R, pw = 1.2) => (x, y) => Math.pow(clamp(1 - Math.hypot(x - cx, y - cy) / R), pw);
const edgeF = (R = 1150, pw = 1.6) => (x, y) => Math.pow(clamp(Math.hypot((x - 540) * 1.5, y - 960) / R - 0.5), pw);
const world = document.getElementById('world'), cam = document.getElementById('cam'), hud = document.getElementById('hud'), wipe = document.getElementById('wipe');
const scenes = [];
function scene(t0, t1, build) { const g = el('g', {}, world); const s = { t0, t1, g }; s.update = build(g, s) || (() => {}); scenes.push(s); show(g, false); return s; }
function chip(parent, str, { fill = C.cream, color = C.ink, size = 44, family = F.head, shadow = C.red, padX = 26 }) {
  const g = el('g', {}, parent);
  const w = measure(str, size, family, 800) + padX * 2, h = size * 1.45;
  if (shadow) el('rect', { x: 6, y: 7, width: w, height: h, rx: h / 2, fill: shadow }, g);
  el('rect', { x: 0, y: 0, width: w, height: h, rx: h / 2, fill, stroke: C.ink, 'stroke-width': 5 }, g);
  txt(g, str, { x: w / 2, y: h * 0.7, 'font-size': size, 'font-family': family, 'font-weight': 800, fill: color, 'text-anchor': 'middle' });
  return { g, w, h };
}
function stampL(parent, str, o) {
  const s = stampEl(parent, str, o);
  const pad = el('rect', { x: -s.w / 2 - 14, y: -s.h / 2 - 14, width: s.w + 28, height: s.h + 28, rx: 24, fill: C.cream, stroke: C.ink, 'stroke-width': 4 });
  const sh = el('rect', { x: -s.w / 2 - 14 + 8, y: -s.h / 2 - 14 + 9, width: s.w + 28, height: s.h + 28, rx: 24, fill: C.ink, opacity: 0.35 });
  s.g.insertBefore(pad, s.g.firstChild); s.g.insertBefore(sh, pad);
  return s;
}
function popAt(g, t, t0, x, y, rot = 0, d = 0.4) { if (t < t0) { op(g, 0); return; } op(g, 1); tf(g, x, y, E.back(seg(t, t0, t0 + d)), rot); }
function sunEl(parent, R = 120) {
  const g = el('g', {}, parent);
  const rays = el('g', { filter: 'url(#boil)' }, g);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, r0 = R * 1.08, r1 = R * 1.5;
    const pts = [[Math.cos(a - 0.13) * r0, Math.sin(a - 0.13) * r0], [Math.cos(a) * r1, Math.sin(a) * r1], [Math.cos(a + 0.13) * r0, Math.sin(a + 0.13) * r0]];
    el('path', { d: `M${pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}Z`, fill: C.yellow, stroke: C.ink, 'stroke-width': Math.max(3, R * 0.06), 'stroke-linejoin': 'round' }, rays);
  }
  const body = el('g', { filter: 'url(#boil)' }, g);
  el('circle', { cx: 0, cy: 0, r: R, fill: C.orange, stroke: C.ink, 'stroke-width': Math.max(3, R * 0.066) }, body);
  el('ellipse', { cx: -R * 0.12, cy: R * 0.22, rx: R * 0.62, ry: R * 0.5, fill: '#FFB547' }, body);
  for (const s of [-1, 1]) {
    el('path', { d: `M${s * R * 0.3 - R * 0.13} ${-R * 0.08}Q${s * R * 0.3} ${-R * 0.3} ${s * R * 0.3 + R * 0.13} ${-R * 0.08}`, fill: 'none', stroke: C.ink, 'stroke-width': Math.max(3, R * 0.066), 'stroke-linecap': 'round' }, body);
    el('circle', { cx: s * R * 0.55, cy: R * 0.18, r: R * 0.1, fill: C.red, opacity: 0.85 }, body);
  }
  el('path', { d: `M${-R * 0.3} ${R * 0.18}Q0 ${R * 0.55} ${R * 0.3} ${R * 0.18}Z`, fill: C.ink, stroke: C.ink, 'stroke-width': R * 0.05, 'stroke-linejoin': 'round' }, body);
  return { g, rays };
}
// kelime kelime satıra böl (en fazla maxW genişlik)
function wrap(str, size, family, weight, maxW) {
  const words = String(str).split(/\s+/).filter(Boolean), lines = [];
  let cur = '';
  for (const w of words) {
    const tryL = cur ? cur + ' ' + w : w;
    if (!cur || measure(tryL, size, family, weight) <= maxW) cur = tryL; else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}

// ---------------- sticker'lar (kesik kenarlı, beyaz konturlu) ----------------
const ICON = {
  heart: 'M0 26 C-34 2 -46 -18 -30 -34 C-18 -46 -4 -40 0 -28 C4 -40 18 -46 30 -34 C46 -18 34 2 0 26Z',
  star: 'M0 -44 L12 -14 L44 -12 L19 8 L28 40 L0 22 L-28 40 L-19 8 L-44 -12 L-12 -14Z',
  sparkle: 'M0 -46 Q7 -7 46 0 Q7 7 0 46 Q-7 7 -46 0 Q-7 -7 0 -46Z',
};
function dieCut(g, d, fill, sw = 16) {
  el('path', { d, fill: C.ink, opacity: 0.35, transform: 'translate(6 8)', stroke: C.ink, 'stroke-width': sw, 'stroke-linejoin': 'round' }, g);
  el('path', { d, fill: '#FFFFFF', stroke: '#FFFFFF', 'stroke-width': sw, 'stroke-linejoin': 'round' }, g);
  el('path', { d, fill, stroke: C.ink, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }, g);
}
function stickerEl(parent, o) {
  const g = el('g', {}, parent), inner = el('g', {}, g);
  const sz = o.size || 1;
  if (o.type === 'stamp') { const s = stampL(inner, o.text, { size: 74, color: C.red, family: F.sans, padX: 30, padY: 14, border: 8 }); return { g, inner, stamp: s }; }
  if (o.type === 'text') {
    const fs_ = o.fs || 62, fam = F.head, w = measure(o.text, fs_, fam, 800) + 56, h = fs_ * 1.5;
    const d = `M${-w / 2 + 22} ${-h / 2}H${w / 2 - 22}Q${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 22}V${h / 2 - 22}Q${w / 2} ${h / 2} ${w / 2 - 22} ${h / 2}H${-w / 2 + 22}Q${-w / 2} ${h / 2} ${-w / 2} ${h / 2 - 22}V${-h / 2 + 22}Q${-w / 2} ${-h / 2} ${-w / 2 + 22} ${-h / 2}Z`;
    dieCut(inner, d, o.fill || C.yellow, 18);
    txt(inner, o.text, { x: 0, y: fs_ * 0.36, 'font-size': fs_, 'font-family': fam, 'font-weight': 800, fill: o.color || C.ink, 'text-anchor': 'middle' });
  } else if (o.type === 'paw') {
    const pg = el('g', {}, inner);
    const parts = [['ellipse', { cx: 0, cy: 14, rx: 30, ry: 26 }], ['ellipse', { cx: -34, cy: -18, rx: 13, ry: 17 }], ['ellipse', { cx: -12, cy: -38, rx: 13, ry: 17 }], ['ellipse', { cx: 12, cy: -38, rx: 13, ry: 17 }], ['ellipse', { cx: 34, cy: -18, rx: 13, ry: 17 }]];
    for (const [pass, attrs] of [[0, { fill: '#FFFFFF', stroke: '#FFFFFF', 'stroke-width': 18 }], [1, { fill: o.fill || C.orange, stroke: C.ink, 'stroke-width': 4.5 }]])
      parts.forEach(([tag, a]) => el(tag, { ...a, ...attrs }, pg));
  } else if (o.type === 'sun') {
    sunEl(inner, 46);
  } else {
    dieCut(inner, ICON[o.type] || ICON.star, o.fill || (o.type === 'heart' ? C.red : C.yellow));
  }
  inner.setAttribute('transform', `scale(${(o.type === 'text' ? sz : sz * 1.7).toFixed(3)})`);
  return { g, inner };
}
function stickerAnim(s, o, t) {
  const t1 = o.t + (o.dur || 2.4);
  if (s.stamp) {
    stampAnim(s.stamp, t, o.t, 0, 0, 0); tf(s.g, o.x, o.y, 1, o.rot || 0);
    if (t > t1 - 0.3) op(s.g, 1 - seg(t, t1 - 0.3, t1)); else op(s.g, 1);
    return;
  }
  if (t < o.t || t > t1) { op(s.g, 0); return; }
  op(s.g, 1);
  const p = seg(t, o.t, o.t + 0.38), out = seg(t, t1 - 0.22, t1);
  const sc = E.back(p) * (1 - E.in(out)) * (1 + 0.04 * Math.sin((t - o.t) * 6));
  tf(s.g, o.x, o.y + 4 * Math.sin((t - o.t) * 3), sc, (o.rot || 0) + 3 * Math.sin((t - o.t) * 4));
}

let PH = null; // fotoğrafın doğal boyutu (window.ready'de okunur)
const NPH = Math.max(1, D.nphotos || 1);
const PCUTS = D.photo_cuts || Array.from({ length: NPH - 1 }, (_, i) => +(((i + 1) * CUT) / NPH).toFixed(2));
function buildAll() {
  // S1 · haber
  scene(0, CUT, g => {
    const df = el('defs', {}, g);
    const blur = el('filter', { id: 'bgBlur', x: '-10%', y: '-10%', width: '120%', height: '120%' }, df);
    el('feGaussianBlur', { stdDeviation: 38 }, blur);
    const cp = el('clipPath', { id: 'phClip' }, df);
    let bgImg = null, phG = null, phImg = null, phImgs = [], flash = null, frame = null, sunBig = null;
    // ölçüler
    const FX = 70, FW = 800;
    const HS = 64, LH = 74, maxW = FW - 64;
    const lines = wrap(D.headline || '', HS, F.head, 800, maxW).slice(0, 4);
    const cardH = lines.length * LH + 58;
    const CARD_BOTTOM = 1245;
    const cardTop = CARD_BOTTOM - cardH;
    let phTop = 390, phH = 0;
    if (PH) {
      el('rect', { width: W, height: H, fill: C.ink }, g);
      bgImg = el('g', { filter: 'url(#bgBlur)', opacity: 0.85 }, g);
      var bgImgs = Array.from({ length: NPH }, (_, k) => el('image', { href: k ? `photo${k + 1}.jpg` : 'photo.jpg', x: -60, y: -60, width: W + 120, height: H + 120, preserveAspectRatio: 'xMidYMid slice' }, bgImg));
      el('rect', { width: W, height: H, fill: C.ink, opacity: 0.32 }, g);
      phH = Math.min(FW * PH.h / PH.w, cardTop + 40 - phTop);
      phH = Math.max(phH, 360);
      phTop = Math.min(phTop, cardTop + 40 - phH);
      el('rect', { x: 0, y: 0, width: FW, height: phH }, cp);
      frame = el('g', {}, g);
      el('rect', { x: -14 + 10, y: -14 + 12, width: FW + 28, height: phH + 28, rx: 10, fill: C.ink, opacity: 0.45 }, frame);
      el('rect', { x: -14, y: -14, width: FW + 28, height: phH + 28, rx: 10, fill: C.cream }, frame);
      phG = el('g', { 'clip-path': 'url(#phClip)' }, frame);
      phImg = el('g', {}, phG);
      phImgs = Array.from({ length: NPH }, (_, k) => el('image', { href: k ? `photo${k + 1}.jpg` : 'photo.jpg', x: 0, y: 0, width: FW, height: phH, preserveAspectRatio: 'xMidYMid slice' }, phImg));
      flash = el('rect', { x: 0, y: 0, width: FW, height: phH, fill: C.cream, opacity: 0 }, phG);
    } else {
      el('rect', { width: W, height: H, fill: C.yellow }, g);
      halftone(g, { w: W, h: H, step: 24, angle: 45, color: C.orange, f: edgeF(1050), maxK: 0.6 }).setAttribute('class', 'mul');
      sunBig = sunEl(g, 120);
    }
    // köşe chip'i
    const st = el('g', {}, g);
    const ch = chip(st, `İyi haber · ${D.category || 'Gündem'}`, { fill: C.yellow, size: 36, padX: 22 }); tf(ch.g, 50, 0);
    const sn = sunEl(st, 24); tf(sn.g, 28, ch.h / 2);
    // başlık kartı
    const card = el('g', {}, g);
    el('rect', { x: 10, y: 12, width: FW, height: cardH, rx: 22, fill: C.red }, card);
    el('rect', { x: 0, y: 0, width: FW, height: cardH, rx: 22, fill: C.cream, stroke: C.ink, 'stroke-width': 5 }, card);
    const hl = lines.map((ln, i) => chars(card, ln, { x: 32, y: 74 + i * LH, size: HS, family: F.head, weight: 800, fill: i === lines.length - 1 && lines.length > 1 ? C.red : C.ink }));
    // rakam sticker'ı ya da damga
    let stat = null, stamp = null;
    if (D.stat && D.stat.value) {
      stat = el('g', {}, g);
      const vs = String(D.stat.value).length > 5 ? 96 : 118;
      const vw = Math.max(measure(String(D.stat.value), vs, F.num, 700), measure(String(D.stat.label || ''), 34, F.sans, 900)) + 70;
      const vh = vs + 92;
      el('rect', { x: -vw / 2 + 9, y: -vh / 2 + 10, width: vw, height: vh, rx: 28, fill: C.ink, opacity: 0.5 }, stat);
      el('rect', { x: -vw / 2, y: -vh / 2, width: vw, height: vh, rx: 28, fill: C.yellow, stroke: C.ink, 'stroke-width': 6 }, stat);
      txt(stat, String(D.stat.value), { x: 0, y: -vh / 2 + vs * 0.92, 'font-size': vs, 'font-family': F.num, 'font-weight': 700, fill: C.ink, 'text-anchor': 'middle' });
      txt(stat, String(D.stat.label || ''), { x: 0, y: vh / 2 - 26, 'font-size': 34, 'font-family': F.sans, 'font-weight': 900, fill: C.ink, 'text-anchor': 'middle' });
      stat.sw = vw; stat.sh = vh;
    } else {
      stamp = stampL(g, D.stamp || 'GÜZEL HABER!', { size: 56, color: C.red, family: F.sans, padX: 26, padY: 12, border: 7 });
    }
    const stk = (D.stickers || []).map(o => ({ o, s: stickerEl(g, o) }));
    const sx = stat ? 900 - stat.sw / 2 : 640, sy = stat ? cardTop - stat.sh / 2 - 8 : cardTop - 66;
    const sunY = stat ? Math.min(560, cardTop - stat.sh - 200) : Math.min(640, cardTop - 230);
    return t => {
      if (bgImg) { const k = 1 + 0.06 * seg(t, 0, CUT); bgImg.setAttribute('transform', `translate(540 960) scale(${k.toFixed(4)}) translate(-540 -960)`); }
      if (frame) {
        const p = E.out(seg(t, 0, 0.45));
        tf(frame, FX, phTop + 80 * (1 - p), 0.92 + 0.08 * E.back(seg(t, 0, 0.45)), -1.2 * p);
        op(frame, p);
        const idx = PCUTS.filter(c => t >= c).length, c0 = idx ? PCUTS[idx - 1] : 0, c1 = idx < PCUTS.length ? PCUTS[idx] : CUT;
        phImgs.forEach((im, j) => show(im, j === idx)); bgImgs.forEach((im, j) => show(im, j === idx));
        let k = 1.0 + 0.1 * seg(t, c0, c1);
        if (idx && t < c0 + 0.35) k += 0.09 * (1 - E.out(seg(t, c0, c0 + 0.35)));
        op(flash, idx && t < c0 + 0.12 ? 0.6 * (1 - seg(t, c0, c0 + 0.12)) : 0);
        phImg.setAttribute('transform', `translate(${FW / 2} ${phH / 2}) scale(${k.toFixed(4)}) translate(${-FW / 2} ${-phH / 2})`);
      }
      if (sunBig) { popAt(sunBig.g, t, 0.05, 540, sunY, Math.sin(t * 1.8) * 5, 0.5); sunBig.rays.setAttribute('transform', `rotate(${(t * 30).toFixed(1)})`); }
      popAt(st, t, 0.1, 64, 292, -2);
      sn.rays.setAttribute('transform', `rotate(${(t * 40).toFixed(1)})`);
      popAt(card, t, 0.3, FX, cardTop, -1, 0.45);
      hl.forEach((c, i) => charsPop(c, t, 0.42 + i * 0.32, 0.016, 0.28, 26));
      if (stat) popAt(stat, t, 1.7, sx, sy, -5, 0.45);
      if (stamp) stampAnim(stamp, t, D.stamp_t || 1.7, sx, sy, -7);
      stk.forEach(({ o, s }) => stickerAnim(s, o, t));
    };
  });
  // S2 · kısa kapanış: marka güneşi
  scene(CUT, 99, g => {
    el('rect', { width: W, height: H, fill: C.yellow }, g);
    halftone(g, { w: W, h: H, step: 24, angle: 45, color: C.orange, f: edgeF(1050), maxK: 0.6 }).setAttribute('class', 'mul');
    halftone(g, { x0: 0, y0: 200, w: W, h: 760, step: 22, angle: 15, color: C.cream, f: radialF(540, 470, 420, 1.1), maxK: 0.55 });
    const SX = 540, SY = 470, K = 4.4;
    const sunG = el('g', {}, g), inner = el('g', {}, sunG);
    const glint = el('circle', { cx: 0, cy: 0, r: 30, fill: 'none', stroke: C.cream, 'stroke-width': 4 }, inner);
    const rays = el('g', { 'stroke-linecap': 'round' }, inner);
    const RAYS = ['M39 0H46', 'M27.6 27.6L32.5 32.5', 'M0 39V46', 'M-27.6 27.6L-32.5 32.5', 'M-39 0H-46', 'M-27.6 -27.6L-32.5 -32.5', 'M0 -39V-46', 'M27.6 -27.6L32.5 -32.5'];
    RAYS.forEach(d => el('path', { d, stroke: C.ink, 'stroke-width': 11 }, rays));
    RAYS.forEach(d => el('path', { d, stroke: C.orange, 'stroke-width': 5.5 }, rays));
    const face = el('g', {}, inner);
    el('circle', { cx: 3, cy: 3, r: 28, fill: C.ink, opacity: 0.35 }, face);
    el('circle', { cx: 0, cy: 0, r: 28, fill: C.orange, stroke: C.ink, 'stroke-width': 5 }, face);
    const eyes = el('g', {}, face);
    el('circle', { cx: -9, cy: -4, r: 3.8, fill: C.ink }, eyes); el('circle', { cx: 9, cy: -4, r: 3.8, fill: C.ink }, eyes);
    el('path', { d: 'M-10 6Q0 16 10 6', fill: 'none', stroke: C.ink, 'stroke-width': 4.5, 'stroke-linecap': 'round' }, face);
    el('circle', { cx: -17, cy: 6, r: 4, fill: C.red }, face); el('circle', { cx: 17, cy: 6, r: 4, fill: C.red }, face);
    const spk = [];
    for (const [x, y, s] of [[200, 310, 1], [880, 290, 0.8], [890, 630, 0.6], [180, 640, 0.7]]) {
      const sg = el('g', {}, g);
      el('path', { d: 'M0 -40 Q6 -6 40 0 Q6 6 0 40 Q-6 6 -40 0 Q-6 -6 0 -40Z', fill: C.cream, stroke: C.ink, 'stroke-width': 5, 'stroke-linejoin': 'round' }, sg);
      spk.push({ g: sg, x, y, s });
    }
    const [o1, o2] = D.outro || ['Her gün', 'bir iyi haber.'];
    const h1 = chars(g, o1, { x: 540, y: 845, size: 96, family: F.head, weight: 800, fill: C.ink, anchor: 'middle', shadow: { dx: 6, dy: 6, fill: C.cream } });
    const h2 = chars(g, o2, { x: 540, y: 950, size: 84, family: F.head, weight: 800, fill: C.red, anchor: 'middle', stroke: C.ink, sw: 10, shadow: { dx: 7, dy: 7, fill: C.ink } });
    const fol = el('g', {}, g);
    const ch = chip(fol, 'Takip et → @pozzytivite', { fill: C.cream, size: 50, padX: 32, shadow: C.ink }); tf(ch.g, -ch.w / 2, 0);
    const end = document.getElementById('end');
    end.innerHTML = `<div id="logoWrap" style="position:absolute;left:0;top:985px;width:1080px;display:flex;justify-content:center;opacity:0">${window.POZZY_LOGO}</div>`;
    const lw = document.getElementById('logoWrap');
    return t => {
      const t0 = CUT + 0.1, a = t - t0;
      if (t < t0) op(sunG, 0); else {
        op(sunG, 1);
        const drop = E.out(seg(t, t0, t0 + 0.32));
        const y = SY - 700 * (1 - drop) - (a > 0.32 ? Math.abs(Math.sin((a - 0.32) * 7)) * 70 * Math.exp(-(a - 0.32) * 4.5) : 0);
        const land = a > 0.32 ? 0.18 * Math.exp(-(a - 0.32) * 7) * Math.cos((a - 0.32) * 22) : 0;
        const rot = 8 * Math.exp(-a * 3) * Math.sin(a * 14) + Math.sin(t * 1.9) * 3;
        tf(sunG, SX, y, K * (1 + land), rot, K * (1 - land));
      }
      rays.setAttribute('transform', `rotate(${(t * 30).toFixed(1)}) scale(${(1 + 0.06 * Math.sin(t * 5)).toFixed(3)})`);
      const bl = t > CUT + 2.3 && t < CUT + 2.44;
      eyes.setAttribute('transform', bl ? 'scale(1 0.15) translate(0 -26)' : '');
      const gp = seg(t, CUT + 0.8, CUT + 1.4) * (t < CUT + 1.4 ? 1 : 0);
      op(glint, gp > 0 ? 1 - gp : 0); glint.setAttribute('r', (30 + 26 * E.out(gp)).toFixed(1));
      spk.forEach((s, i) => { const ts = CUT + 0.8 + i * 0.07, b = seg(t, ts, ts + 0.7); const v = Math.sin(b * Math.PI); op(s.g, v > 0.01 ? 1 : 0); tf(s.g, s.x, s.y, v * s.s * 1.1, b * 90); });
      charsPop(h1, t, CUT + 0.45, 0.025); charsPop(h2, t, CUT + 0.9, 0.025);
      const lp = seg(t, CUT + 1.5, CUT + 1.85); lw.style.opacity = t < CUT + 1.5 ? 0 : 1; lw.style.transform = `translateY(${(60 * (1 - E.out(lp))).toFixed(1)}px) scale(${(0.6 + 0.4 * E.back(lp)).toFixed(3)})`;
      popAt(fol, t, CUT + 2.0, 540, 1190, -2);
    };
  });
  // nokta geçişi
  const dotsG = el('g', { fill: C.yellow }, wipe), dots = [], STEP = 90;
  for (let y = 0; y <= H + STEP; y += STEP) for (let x = 0; x <= W + STEP; x += STEP) dots.push({ e: el('circle', { cx: x, cy: y, r: 0 }, dotsG), x, y });
  wipeUpdate = t => {
    const on = t > CUT - 0.25 && t < CUT + 0.3; show(dotsG, on); if (!on) return;
    const u = (t - CUT + 0.25) / 0.5;
    dots.forEach(d => { const dl = (d.x / W * 0.4 + d.y / H * 0.6) * 0.2; d.e.setAttribute('r', (70 * E.out(clamp((u - dl) / 0.3)) * (1 - E.in(clamp((u - 0.55 - dl) / 0.3)))).toFixed(1)); });
  };
}
let wipeUpdate = () => {};
function buildPaper() {
  const cv = document.getElementById('paper'), ctx = cv.getContext('2d'), r = rng(3);
  const small = document.createElement('canvas'); small.width = 54; small.height = 96;
  const sctx = small.getContext('2d'), sim = sctx.createImageData(54, 96);
  for (let i = 0; i < sim.data.length; i += 4) { const v = 244 + r() * 11; sim.data[i] = sim.data[i + 1] = sim.data[i + 2] = v; sim.data[i + 3] = 255; }
  sctx.putImageData(sim, 0, 0); ctx.drawImage(small, 0, 0, W, H);
}
function drawFx(frame) {
  const ctx = document.getElementById('fx').getContext('2d'); ctx.clearRect(0, 0, W, H);
  const r = rng(1000 + Math.floor(frame / 2));
  ctx.fillStyle = 'rgba(42,38,32,0.18)';
  for (let i = 0; i < 30; i++) { const x = r() * W, y = r() * H; ctx.beginPath(); ctx.arc(x, y, 0.6 + r() * 1.3, 0, 7); ctx.fill(); }
}
const boilT = document.getElementById('boilT');
window.render = async t => {
  boilT.setAttribute('seed', 1 + (Math.floor(t * 10) % 40));
  for (const s of scenes) { const on = t >= s.t0 && t < s.t1; show(s.g, on); if (on) s.update(t); }
  cam.setAttribute('transform', '');
  document.getElementById('fade').style.opacity = (0.85 * seg(t, DUR - 0.3, DUR)).toFixed(3);
  wipeUpdate(t); drawFx(Math.round(t * FPS));
  await new Promise(r => requestAnimationFrame(() => r()));
};
window.ready = (async () => {
  const st = D.stat ? `${D.stat.value} ${D.stat.label}` : '';
  const sample = `İyi haber · ${D.category || ''} ${D.headline || ''} ${st} ${(D.outro || []).join(' ')} ${(D.stickers || []).map(o => o.text || '').join(' ')} GÜZEL HABER! Her gün bir iyi haber. Takip et → @pozzytivite`;
  await Promise.all(['800 50px "Baloo 2"', '700 50px "Fredoka"', '900 50px "Nunito"'].map(f => document.fonts.load(f, sample)));
  await document.fonts.ready;
  if (D.photo !== false) PH = await new Promise(r => { const im = new Image(); im.onload = () => r(im.naturalWidth > 10 ? { w: im.naturalWidth, h: im.naturalHeight } : null); im.onerror = () => r(null); im.src = 'photo.jpg'; });
  if (PH) await new Promise(r => setTimeout(r, 300));
  buildPaper(); buildAll();
  return true;
})();
