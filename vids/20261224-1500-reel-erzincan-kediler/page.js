// Pozzy · İÇİNİ ISITAN REEL — KISA ŞABLON (~16 sn: klip ~13 sn + kapanış ~3.4 sn). 1080×1920.
// Her video için yalnızca CFG'yi ve NV/CUT'u değiştir (NV = f916.py'nin ürettiği kare sayısı = round(CUT*30)).
// IG güvenli alan: yazı/grafik y=270–1260, x<940. Yüzler üstteyse etiketler alt bantta (label_y ≈ 1000–1240).
const NS = 'http://www.w3.org/2000/svg';
const CUT = 12.95, DUR = CUT + 3.45, NV = 389;
const CFG = {
  chip: 'İçini ısıtan · Erzincan',          // köşe chip'i
  title: ['Adlarını duyan', 'kediler koştu'],   // 2 satırlık başlık kartı (2. satır mercan)
  label_y: 1000,                           // chip'in y'si; kart +72 altında
  label_out: 5.2,                          // etiketlerin kaybolduğu an (aksiyon başlamadan)
  stamp: 'HELAL OLSUN!', stamp_t: 2.0, stamp_x: 340, stamp_y: 470, stamp_rot: -8, stamp_out: 7.5,
  outro: ['Bir kap mama', 'bir can kurtarır.'],
};
const W = 1080, H = 1920, FPS = 30;
const C = { paper: '#F6EDDA', ink: '#2A2620', navy: '#2A2620', yellow: '#FFC83D', red: '#E8574A', orange: '#FF9F1C', cream: '#FFF8EC' };
const F = { head: "'Baloo 2'", num: "'Fredoka'", sans: "'Nunito'", mono: "'JetBrains Mono'" };
const radialF = (cx, cy, R, pw = 1.2) => (x, y) => Math.pow(clamp(1 - Math.hypot(x - cx, y - cy) / R), pw);
const edgeF = (R = 1150, pw = 1.6) => (x, y) => Math.pow(clamp(Math.hypot((x - 540) * 1.5, y - 960) / R - 0.5), pw);
const SUBS = [];
const world = document.getElementById('world'), cam = document.getElementById('cam'), hud = document.getElementById('hud'), wipe = document.getElementById('wipe');
const scenes = [];
function scene(t0, t1, build) { const g = el('g', {}, world); const s = { t0, t1, g }; s.update = build(g, s) || (() => {}); scenes.push(s); show(g, false); return s; }
function head(parent, str, o) { return chars(parent, str, { family: F.head, weight: 800, fill: C.ink, shadow: { dx: 6, dy: 6, fill: C.yellow }, ...o }); }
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
function caption(parent, str) {
  const g = el('g', {}, parent), inner = el('g', {}, g);
  const words = []; let hl = false;
  str.split(/(\*)/).forEach(p => { if (p === '*') { hl = !hl; return; } p.split(/(\s+)/).forEach(w => { if (w.trim()) words.push({ w, hl }); else if (w && words.length) words[words.length - 1].sp = true; }); });
  let size = 46;
  const wOf = arr => arr.reduce((a, o, i) => a + measure(o.w, size, F.sans, 900) + (i < arr.length - 1 && o.sp ? measure(' ', size, F.sans, 900) : 0), 0);
  let lines = [words];
  if (wOf(words) > 900) {
    let best = null;
    for (let k = 1; k < words.length; k++) { const m = Math.max(wOf(words.slice(0, k)), wOf(words.slice(k))); if (!best || m < best.m) best = { k, m }; }
    lines = [words.slice(0, best.k), words.slice(best.k)];
  }
  const lw = Math.max(...lines.map(wOf)), lh = size * 1.32, padX = 34, padY = size * 0.42;
  const hgt = lines.length * lh + padY * 2 - size * 0.32;
  el('rect', { x: -lw / 2 - padX + 9, y: -hgt / 2 + 9, width: lw + padX * 2, height: hgt, rx: 18, fill: C.red }, inner);
  el('rect', { x: -lw / 2 - padX, y: -hgt / 2, width: lw + padX * 2, height: hgt, rx: 18, fill: C.ink }, inner);
  lines.forEach((ln, li) => {
    const tw = wOf(ln);
    const t = el('text', { x: -tw / 2, y: -hgt / 2 + padY + size * 0.78 + li * lh, 'font-size': size, 'font-family': F.sans, 'font-weight': 900 }, inner);
    ln.forEach((o, i) => { const sp = el('tspan', { fill: o.hl ? C.yellow : C.cream }, t); sp.textContent = o.w + (i < ln.length - 1 && o.sp ? ' ' : ''); });
    t.setAttribute('xml:space', 'preserve');
  });
  return { g, hgt };
}

// ---------------- the film ----------------
let vid = null;
function buildAll() {
  // S1 · the clip, full-bleed 9:16 — graphics only as small corner labels
  scene(0, CUT, g => {
    const im = el('image', { x: 0, y: 0, width: W, height: H, preserveAspectRatio: 'none' }, g);
    vid = { im, last: -1 };
    // soft bottom shade so labels read on bright snow (labels sit in the lower safe band)
    const df = el('defs', {}, g);
    const lg = el('linearGradient', { id: 'shBot', x1: 0, y1: 0, x2: 0, y2: 1 }, df);
    el('stop', { offset: 0, 'stop-color': '#2A2620', 'stop-opacity': 0 }, lg); el('stop', { offset: 1, 'stop-color': '#2A2620', 'stop-opacity': 0.4 }, lg);
    el('rect', { x: 0, y: 860, width: W, height: 1060, fill: 'url(#shBot)' }, g);
    // corner label: chip + headline card
    const st = el('g', {}, g);
    const ch = chip(st, CFG.chip, { fill: C.yellow, size: 34, padX: 22 }); tf(ch.g, 50, 0);
    const sun = sunEl(st, 23); tf(sun.g, 28, ch.h / 2);
    const card = el('g', {}, g);
    const hw = Math.max(measure(CFG.title[0], 64, F.head, 800), measure(CFG.title[1], 64, F.head, 800)) + 56;
    el('rect', { x: 9, y: 10, width: hw, height: 168, rx: 20, fill: C.red }, card);
    el('rect', { x: 0, y: 0, width: hw, height: 168, rx: 20, fill: C.cream, stroke: C.ink, 'stroke-width': 5 }, card);
    const h1 = chars(card, CFG.title[0], { x: 28, y: 72, size: 64, family: F.head, weight: 800, fill: C.ink });
    const h2 = chars(card, CFG.title[1], { x: 28, y: 146, size: 64, family: F.head, weight: 800, fill: C.red });
    const stamp = stampL(g, CFG.stamp, { size: 74, color: C.red, family: F.sans, padX: 30, padY: 14, border: 8 });
    return t => {
      popAt(st, t, 0.1, 56, CFG.label_y, -2); // IG güvenli alan: üst ~270px, alt ~650px, sağ ~140px kapalı · yüzler üstte, etiketler alt bantta
      popAt(card, t, 0.25, 56, CFG.label_y + 72, -1.5, 0.45);
      charsPop(h1, t, 0.35, 0.02, 0.28, 30); charsPop(h2, t, 0.6, 0.02, 0.28, 30);
      if (t > CFG.label_out) { const p = seg(t, CFG.label_out, CFG.label_out + 0.4); op(st, 1 - p); op(card, 1 - p); }
      stampAnim(stamp, t, CFG.stamp_t, CFG.stamp_x, CFG.stamp_y, CFG.stamp_rot);
      if (t > CFG.stamp_out) op(stamp.g, 0.93 * (1 - seg(t, CFG.stamp_out, CFG.stamp_out + 0.4)));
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
    const [o1, o2] = CFG.outro;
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
  // captions
  const capG = el('g', {}, hud);
  const caps = SUBS.map(s => ({ s, c: caption(capG, s[2]) }));
  capUpdate = t => caps.forEach(({ s, c }, i) => {
    const next = i + 1 < caps.length ? caps[i + 1].s[0] : CUT;
    const on = t >= s[0] && t < Math.min(next, s[1] + 0.6, CUT); show(c.g, on); if (!on) return;
    const p = seg(t, s[0], s[0] + 0.3); op(c.g, seg(t, s[0], s[0] + 0.1));
    tf(c.g, 540, 1500 + 30 * (1 - E.out(p)), lerp(0.88, 1, E.back(p)), -0.6);
  });
  // dot wipe into the end card
  const dotsG = el('g', { fill: C.yellow }, wipe), dots = [], STEP = 90;
  for (let y = 0; y <= H + STEP; y += STEP) for (let x = 0; x <= W + STEP; x += STEP) dots.push({ e: el('circle', { cx: x, cy: y, r: 0 }, dotsG), x, y });
  wipeUpdate = t => {
    const on = t > CUT - 0.25 && t < CUT + 0.3; show(dotsG, on); if (!on) return;
    const u = (t - CUT + 0.25) / 0.5;
    dots.forEach(d => { const dl = (d.x / W * 0.4 + d.y / H * 0.6) * 0.2; d.e.setAttribute('r', (70 * E.out(clamp((u - dl) / 0.3)) * (1 - E.in(clamp((u - 0.55 - dl) / 0.3)))).toFixed(1)); });
  };
}
let wipeUpdate = () => {}, capUpdate = () => {};
async function footage(t) {
  const i = clamp(Math.floor(t * FPS), 0, NV - 1);
  if (i === vid.last) return; vid.last = i;
  await new Promise(r => { vid.im.addEventListener('load', r, { once: true }); vid.im.setAttribute('href', `vf/v${String(i).padStart(5, '0')}.jpg`); setTimeout(r, 1500); });
}
function buildPaper() {
  const cv = document.getElementById('paper'), ctx = cv.getContext('2d'), r = rng(3);
  const small = document.createElement('canvas'); small.width = 54; small.height = 96;
  const sctx = small.getContext('2d'), sim = sctx.createImageData(54, 96);
  for (let i = 0; i < sim.data.length; i += 4) { const v = 244 + r() * 11; sim.data[i] = sim.data[i + 1] = sim.data[i + 2] = v; sim.data[i + 3] = 255; }
  sctx.putImageData(sim, 0, 0); ctx.drawImage(small, 0, 0, W, H);
  const gr = ctx.createRadialGradient(540, 960, 500, 540, 960, 1250);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(120,100,80,0.16)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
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
  const jobs = t < CUT ? [footage(t)] : [];
  cam.setAttribute('transform', '');
  document.getElementById('fade').style.opacity = (0.85 * seg(t, DUR - 0.3, DUR)).toFixed(3);
  capUpdate(t); wipeUpdate(t); drawFx(Math.round(t * FPS));
  await Promise.all(jobs);
  await new Promise(r => requestAnimationFrame(() => r()));
};
window.ready = (async () => {
    const sample = SUBS.map(s => s[2]).join(' ') + ` ${CFG.chip} ${CFG.title.join(' ')} ${CFG.stamp} ${CFG.outro.join(' ')} Takip et → @pozzytivite`;
  await Promise.all(['800 50px "Baloo 2"', '700 50px "Fredoka"', '600 50px "Fredoka"', '900 50px "Nunito"', '800 50px "JetBrains Mono"'].map(f => document.fonts.load(f, sample)));
  await document.fonts.ready;
  buildPaper(); buildAll();
  return true;
})();
