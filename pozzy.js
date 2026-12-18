// Pozzytivite şablon motoru. Tasarım: claude.ai "Instagram haber sayfası layout" (Main, SonDakika, Ozet, Karusel 1-3, Story, Logo).
// Fontlar: başlıklar Baloo 2, metin Nunito, logo Fredoka.
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const FONTS = `<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Fredoka:wght@500;600;700&family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">`;
const RAYS = c => `<g stroke="${c}" stroke-width="7" stroke-linecap="round"><path d="M89 50H96"/><path d="M77.6 77.6L82.5 82.5"/><path d="M50 89V96"/><path d="M22.4 77.6L17.5 82.5"/><path d="M11 50H4"/><path d="M22.4 22.4L17.5 17.5"/><path d="M50 11V4"/><path d="M77.6 22.4L82.5 17.5"/></g>`;
const FACE = cheeks => `<circle cx="50" cy="50" r="28" fill="#FF9F1C" stroke="#2A2620" stroke-width="5"/><circle cx="41" cy="46" r="3.8" fill="#2A2620"/><circle cx="59" cy="46" r="3.8" fill="#2A2620"/><path d="M40 56Q50 66 60 56" fill="none" stroke="#2A2620" stroke-width="4.5" stroke-linecap="round"/>${cheeks ? '<circle cx="33" cy="56" r="4" fill="#E8574A"/><circle cx="67" cy="56" r="4" fill="#E8574A"/>' : ''}`;
const sun = (px, { cheeks = false, ray = '#2A2620' } = {}) => `<svg aria-hidden="true" viewBox="0 0 100 100" style="width:${px}px;height:${px}px;flex-shrink:0">${RAYS(ray)}${FACE(cheeks)}</svg>`;

// Logo bileşeni: tone = cream | dark | green | yellow
function logo(tone = 'cream', size = 34) {
  const onYellow = tone === 'yellow';
  const words = { cream: '#1F7A4D', dark: '#FFF8EC', green: '#FFFFFF', yellow: '#2A2620' };
  const pillBg = onYellow ? '#1F7A4D' : '#FFC83D', pillText = onYellow ? '#FFF8EC' : '#2A2620';
  const pillBorder = tone === 'dark' ? '#FFF8EC' : '#2A2620', pillShadow = tone === 'dark' ? 'none' : '0.05em 0.06em 0 #2A2620';
  const ray = onYellow ? '#FFC83D' : '#2A2620';
  return `<div style="display:inline-flex;align-items:center;gap:0.16em;padding:0.14em 0.08em;font-family:'Fredoka',sans-serif;font-size:${size}px;font-weight:700;line-height:1;white-space:nowrap;color:${words[tone] || words.cream}"><span style="display:inline-block;padding:0.04em 0.38em 0.12em 0.3em;background:${pillBg};color:${pillText};border:0.035em solid ${pillBorder};border-radius:999px;box-shadow:${pillShadow};transform:rotate(-6deg)">p<svg role="img" aria-label="o" viewBox="0 0 100 100" style="width:0.85em;height:0.85em;vertical-align:-0.17em">${RAYS(ray)}${FACE(true)}</svg>zzy</span><span style="font-weight:600">tivite</span></div>`;
}

const photo = (img, extra = '') => `background:#EFE6D2${img ? ` url('${img}') center/cover no-repeat` : ''};${extra}`;
const creditPill = (credit, pos = 'right:24px;bottom:20px') => credit ? `<span style="position:absolute;${pos};padding:6px 14px;background:rgba(42,38,32,.72);color:#FFF8EC;border-radius:999px;font-size:20px;font-weight:700">${esc(credit)}</span>` : '';
// data-fit="min" olan öğeler sığana kadar küçültülür.
const fit = min => `data-fit="${min}"`;

// ---------- Tek görsel haber (Main) ----------
function main(d) {
  return { w: 1080, h: 1350, html: `
<div style="width:1080px;height:1350px;box-sizing:border-box;padding:48px;overflow:hidden;background:#FFF8EC;color:#2A2620;font-family:'Nunito',sans-serif;display:flex;flex-direction:column">
  <div style="position:relative;width:984px;height:700px;flex-shrink:0">
    <div style="position:absolute;inset:0;border-radius:40px;${photo(d.img)}"></div>
    <span style="position:absolute;left:32px;top:32px;display:flex;align-items:center;gap:10px;padding:6px 26px 8px 10px;background:#FFC83D;border:4px solid #2A2620;border-radius:999px;box-shadow:5px 6px 0 #2A2620;transform:rotate(-4deg);font-family:'Baloo 2',sans-serif;font-weight:700;font-size:30px;line-height:1">${sun(46)}İyi haber</span>
    ${creditPill(d.credit)}
    <span style="position:absolute;left:40px;bottom:-30px;padding:12px 28px 14px;background:#1F7A4D;color:#FFF8EC;border:4px solid #FFF8EC;border-radius:999px;font-family:'Baloo 2',sans-serif;font-weight:700;font-size:28px;line-height:1">${esc(d.category)}</span>
  </div>
  <div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:72px 16px 8px">
    <div style="display:flex;flex-direction:column;gap:22px">
      <h1 ${fit(50)} style="margin:0;font-family:'Baloo 2',sans-serif;font-weight:700;font-size:68px;line-height:1.1">${esc(d.headline)}</h1>
      <p ${fit(24)} style="margin:0;font-size:30px;line-height:1.45;color:#5A5248">${esc(d.spot)}</p>
    </div>
    <div style="display:flex;align-items:center;justify-content:space-between;gap:24px;padding-top:20px;border-top:2px solid #EADFC8">${logo('cream', 34)}<span style="font-size:24px;font-weight:700;color:#5A5248">${esc(d.date)}</span></div>
  </div>
</div>` };
}

// ---------- İyi haber kartı (SonDakika, sarı) ----------
function sari(d) {
  return { w: 1080, h: 1350, html: `
<div style="width:1080px;height:1350px;box-sizing:border-box;padding:64px;overflow:hidden;background:#FFC83D;color:#2A2620;font-family:'Nunito',sans-serif;display:flex;flex-direction:column;justify-content:space-between">
  <div style="display:flex;align-items:center;justify-content:space-between;gap:24px">${logo('yellow', 34)}<span style="font-size:26px;font-weight:800">${esc(d.date)}</span></div>
  <div style="display:flex;flex-direction:column;align-items:flex-start;gap:44px">
    <div style="display:flex;align-items:center;gap:20px">${sun(150)}<span style="font-family:'Baloo 2',sans-serif;font-weight:800;font-size:140px;line-height:1">İyi haber!</span></div>
    <h1 ${fit(56)} style="margin:0;font-family:'Baloo 2',sans-serif;font-weight:700;font-size:88px;line-height:1.08">${esc(d.headline)}</h1>
  </div>
  <div style="display:flex;align-items:center;gap:18px;padding:24px 30px;background:#FFF8EC;border:4px solid #2A2620;border-radius:28px;box-shadow:6px 7px 0 #2A2620">${sun(56)}<span style="font-size:32px;font-weight:800;line-height:1.3">Bugün de güzel bir şey oldu. Kaydet, birine gönder.</span></div>
</div>` };
}

// ---------- Story (1080×1920, üst/alt ~250 px boş) ----------
function story(d) {
  const slot = d.img
    ? `<div style="position:absolute;left:48px;top:200px;width:984px;height:960px;border-radius:48px;${photo(d.img)}"></div>${creditPill(d.credit, 'right:72px;top:1100px')}`
    : `<div style="position:absolute;left:48px;top:200px;width:984px;height:960px;border-radius:48px;background:#FFC83D;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px">${sun(360, { cheeks: true })}<span style="font-family:'Baloo 2',sans-serif;font-weight:800;font-size:130px;line-height:1">İyi haber!</span></div>`;
  return { w: 1080, h: 1920, safeBottom: 1670, html: `
<div style="position:relative;width:1080px;height:1920px;overflow:hidden;background:#FFF8EC;color:#2A2620;font-family:'Nunito',sans-serif">
  ${slot}
  <div style="position:absolute;left:80px;top:236px;padding:8px 18px;background:#FFF8EC;border-radius:999px">${logo('cream', 36)}</div>
  <div style="position:absolute;left:0;top:1160px;width:1080px;box-sizing:border-box;padding:88px 64px 0;display:flex;flex-direction:column;align-items:flex-start;gap:44px">
    <h1 ${fit(52)} data-safe style="margin:0;font-family:'Baloo 2',sans-serif;font-weight:700;font-size:80px;line-height:1.08">${esc(d.headline)}</h1>
    <div data-safe style="height:112px;box-sizing:border-box;padding:0 40px;border:3px dashed #B9AC92;border-radius:56px;display:flex;align-items:center;gap:16px;color:#5A5248;font-size:28px;font-weight:700">${sun(48)}Ayrıntılar profilde · @pozzytivite</div>
  </div>
  <span style="position:absolute;left:80px;top:1122px;display:flex;align-items:center;gap:10px;padding:6px 28px 8px 10px;background:#FFC83D;border:4px solid #2A2620;border-radius:999px;box-shadow:5px 6px 0 #2A2620;transform:rotate(-4deg);font-family:'Baloo 2',sans-serif;font-weight:700;font-size:32px;line-height:1">${sun(48)}İyi haber · ${esc(d.category)}</span>
</div>` };
}

// ---------- Bugünün N iyi haberi (Ozet) ----------
function ozet(d) {
  const items = (d.items || []).slice(0, 5);
  const li = (it, i) => `<li style="flex:1;display:flex;align-items:center;gap:28px;${i < items.length - 1 ? 'border-bottom:2px solid #EADFC8' : ''}">
      <span style="width:72px;height:72px;flex-shrink:0;box-sizing:border-box;border-radius:50%;background:#FFC83D;border:3px solid #2A2620;box-shadow:3px 4px 0 #2A2620;display:flex;align-items:center;justify-content:center;font-family:'Baloo 2',sans-serif;font-weight:800;font-size:36px">${i + 1}</span>
      <div style="display:flex;flex-direction:column;gap:6px">
        <span style="font-size:22px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#1F7A4D">${esc(it.category)}</span>
        <span ${fit(24)} style="font-size:32px;font-weight:700;line-height:1.25">${esc(it.title)}</span>
      </div></li>`;
  return { w: 1080, h: 1350, html: `
<div style="width:1080px;height:1350px;box-sizing:border-box;padding:48px;overflow:hidden;background:#FFF8EC;color:#2A2620;font-family:'Nunito',sans-serif;display:flex;flex-direction:column;gap:24px">
  <div style="background:#1F7A4D;color:#FFF8EC;border-radius:40px;padding:44px 48px 40px;display:flex;align-items:center;justify-content:space-between;gap:24px">
    <div style="display:flex;flex-direction:column;gap:12px">
      <span style="font-size:26px;font-weight:800;letter-spacing:1px;color:#FFC83D">${esc(d.day_label)}</span>
      <h1 style="margin:0;font-family:'Baloo 2',sans-serif;font-weight:800;font-size:80px;line-height:1.02">Bugünün ${items.length}<br>iyi haberi</h1>
    </div>
    <span style="width:150px;height:150px;flex-shrink:0;box-sizing:border-box;border-radius:50%;background:#FFC83D;border:5px solid #2A2620;box-shadow:5px 6px 0 #2A2620;display:flex;align-items:center;justify-content:center;transform:rotate(-6deg)">${sun(110)}</span>
  </div>
  <ol style="list-style:none;margin:0;padding:0 8px;flex:1;display:flex;flex-direction:column">${items.map(li).join('')}</ol>
  <div style="display:flex;align-items:center;justify-content:space-between;gap:24px;padding:20px 8px 0;border-top:2px solid #EADFC8">${logo('cream', 30)}<span style="font-size:24px;font-weight:700;color:#5A5248">Ayrıntılar profildeki postlarda</span></div>
</div>` };
}

// ---------- Karusel: kapak + detay slaytları + kapanış ----------
function karusel(d) {
  const k = d.karusel || {}, details = (k.slides || []).slice(0, 3), N = details.length + 2;
  const page = (n, c = '#5A5248') => `<span style="font-size:24px;font-weight:800;letter-spacing:2px;color:${c}">${n} / ${N}</span>`;
  const kapak = { w: 1080, h: 1350, html: `
<div style="width:1080px;height:1350px;box-sizing:border-box;padding:48px;overflow:hidden;background:#FFF8EC;color:#2A2620;font-family:'Nunito',sans-serif;display:flex;flex-direction:column;gap:40px">
  <div style="display:flex;flex-direction:column;gap:40px;padding:16px 16px 0">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:24px">${logo('cream', 34)}${page(1)}</div>
    <div style="display:flex;flex-direction:column;align-items:flex-start;gap:22px">
      <span style="padding:10px 26px 12px;border-radius:999px;background:#1F7A4D;color:#FFF8EC;font-family:'Baloo 2',sans-serif;font-weight:700;font-size:26px;line-height:1">${esc(k.label || ('Dosya · ' + (d.category || 'İyi haber')))}</span>
      <h1 ${fit(56)} style="margin:0;font-family:'Baloo 2',sans-serif;font-weight:800;font-size:84px;line-height:1.05">${esc(k.cover_title || d.headline)}</h1>
    </div>
  </div>
  <div style="position:relative;flex:1;min-height:420px">
    <div style="position:absolute;inset:0;border-radius:40px;${d.img ? photo(d.img) : 'background:#FFC83D;display:flex;align-items:center;justify-content:center'}">${d.img ? '' : sun(300, { cheeks: true })}</div>
    ${creditPill(d.credit, 'left:24px;bottom:24px')}
    <span style="position:absolute;right:32px;bottom:32px;display:flex;align-items:center;gap:12px;padding:14px 24px 16px 32px;background:#FFC83D;color:#2A2620;border:4px solid #2A2620;border-radius:999px;box-shadow:5px 6px 0 #2A2620;transform:rotate(-4deg);font-family:'Baloo 2',sans-serif;font-weight:700;font-size:32px;line-height:1">Kaydır
      <svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#2A2620" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg></span>
  </div>
</div>` };
  const detay = (s, i) => ({ w: 1080, h: 1350, html: `
<div style="width:1080px;height:1350px;box-sizing:border-box;padding:64px;overflow:hidden;background:#FFF8EC;color:#2A2620;font-family:'Nunito',sans-serif;display:flex;flex-direction:column;justify-content:space-between;gap:28px">
  <div style="display:flex;align-items:center;justify-content:space-between;gap:24px">${logo('cream', 34)}${page(i + 2)}</div>
  <div style="display:flex;flex-direction:column;gap:30px">
    <h2 style="margin:0;font-family:'Baloo 2',sans-serif;font-weight:800;font-size:80px;line-height:1.05">${esc(s.title)}</h2>
    <div ${fit(26)} style="display:flex;flex-direction:column;gap:22px;font-size:34px;line-height:1.45;color:#3D372E">${(s.paragraphs || []).map(p => `<p style="margin:0">${esc(p)}</p>`).join('')}</div>
  </div>
  ${s.stat && s.stat.value ? `<div style="background:#1F7A4D;color:#FFF8EC;border-radius:36px;padding:40px 48px;display:flex;align-items:center;gap:40px">
    <span style="flex-shrink:0;font-family:'Baloo 2',sans-serif;font-weight:800;font-size:116px;line-height:1;color:#FFC83D">${esc(s.stat.value)}</span>
    <span style="font-size:32px;font-weight:700;line-height:1.35">${esc(s.stat.label)}</span></div>` : ''}
  <span style="font-size:24px;font-weight:600;color:#5A5248">${s.source ? 'Kaynak: ' + esc(s.source) : '&nbsp;'}</span>
</div>` });
  const icon = p => `<span style="width:96px;height:96px;box-sizing:border-box;border:3px solid #FFF8EC;border-radius:50%;display:flex;align-items:center;justify-content:center"><svg aria-hidden="true" width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#FFF8EC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg></span>`;
  const kapanis = { w: 1080, h: 1350, html: `
<div style="width:1080px;height:1350px;box-sizing:border-box;padding:64px;overflow:hidden;background:#1F7A4D;color:#FFF8EC;font-family:'Nunito',sans-serif;display:flex;flex-direction:column;justify-content:space-between">
  <div style="display:flex;align-items:center;justify-content:space-between;gap:24px">${logo('green', 34)}${page(N, '#EAF6EE')}</div>
  <div style="display:flex;flex-direction:column;align-items:flex-start;gap:28px">
    <span style="width:150px;height:150px;box-sizing:border-box;border-radius:50%;background:#FFC83D;border:5px solid #2A2620;box-shadow:5px 6px 0 #2A2620;display:flex;align-items:center;justify-content:center;transform:rotate(-6deg)">${sun(110)}</span>
    <h2 style="margin:0;font-family:'Baloo 2',sans-serif;font-weight:800;font-size:104px;line-height:1.04">Bugün de güzel şeyler oldu.</h2>
    <p style="margin:0;font-size:36px;font-weight:600;line-height:1.4;color:#EAF6EE">Her gün bir iyi haber, kısa ve net.</p>
    <div style="align-self:stretch;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;margin-top:20px">
      <div style="display:flex;flex-direction:column;align-items:flex-start;gap:16px">${icon('<path d="M6 3h12v18l-6-4-6 4z"/>')}<span style="font-size:30px;font-weight:800">Kaydet</span></div>
      <div style="display:flex;flex-direction:column;align-items:flex-start;gap:16px">${icon('<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>')}<span style="font-size:30px;font-weight:800">Birine gönder</span></div>
      <div style="display:flex;flex-direction:column;align-items:flex-start;gap:16px">${icon('<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6"/><path d="M19 8v6"/><path d="M16 11h6"/>')}<span style="font-size:30px;font-weight:800">Takip et</span></div>
    </div>
  </div>
  <div style="background:#FFC83D;color:#2A2620;border:4px solid #2A2620;border-radius:32px;box-shadow:6px 7px 0 #2A2620;padding:28px 40px 30px;display:flex;flex-direction:column;gap:6px">
    <span style="font-size:24px;font-weight:800;letter-spacing:2px;text-transform:uppercase">Takipte kal</span>
    <span style="font-family:'Baloo 2',sans-serif;font-weight:800;font-size:68px;line-height:1.1">@pozzytivite</span>
  </div>
</div>` };
  return [kapak, ...details.map(detay), kapanis];
}

// Sayfayı çizer; taşarsa data-fit öğelerini küçültür, yine taşarsa hata verir.
async function shoot(browser, page, outFile) {
  const p = await browser.newPage({ viewport: { width: page.w, height: page.h }, deviceScaleFactor: 1 });
  await p.setContent(`<!doctype html><html lang="tr"><head><meta charset="utf-8">${FONTS}<style>body{margin:0}</style></head><body>${page.html}</body></html>`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const ok = await p.evaluate(({ H, safe }) => {
    const root = document.body.firstElementChild;
    const over = () => root.scrollHeight > H + 1 || (safe && [...document.querySelectorAll('[data-safe]')].some(e => e.getBoundingClientRect().bottom > safe));
    const els = [...document.querySelectorAll('[data-fit]')];
    for (let guard = 0; over() && guard < 60; guard++) {
      let changed = false;
      for (const e of els) {
        const cur = parseFloat(getComputedStyle(e).fontSize), min = +e.dataset.fit;
        if (cur - 2 >= min) { e.style.fontSize = (cur - 2) + 'px'; changed = true; }
      }
      if (!changed) break;
    }
    return !over();
  }, { H: page.h, safe: page.safeBottom || 0 });
  if (!ok) { await p.close(); throw new Error('TASMA: metin çok uzun, kısalt'); }
  await p.screenshot({ path: outFile, type: 'jpeg', quality: 92 });
  await p.close();
}

module.exports = { main, sari, story, ozet, karusel, shoot, logo, sun };
