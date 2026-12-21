// Pozzytivite ek post stilleri (queue "style"): poster, polaroid, rakam (stat ister), alinti (quote ister), manset.
// Kimlik pozzy.js ile aynı: krem/sarı/yeşil/mercan, Baloo 2 başlık + Nunito metin, Fredoka logo, sert gölge, eğik sticker.
const { logo, sun } = require('./pozzy');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const photo = (img, extra = '') => `background:#EFE6D2${img ? ` url('${img}') center/cover no-repeat` : ''};${extra}`;
const creditPill = (credit, pos = 'right:24px;bottom:20px') => credit ? `<span style="position:absolute;${pos};padding:6px 14px;background:rgba(42,38,32,.72);color:#FFF8EC;border-radius:999px;font-size:20px;font-weight:700">${esc(credit)}</span>` : '';
const fit = min => `data-fit="${min}"`;
const INK = '#2A2620', CREAM = '#FFF8EC', YEL = '#FFC83D', GRN = '#1F7A4D', COR = '#E8574A', ORG = '#FF9F1C';
const sticker = (txt, { bg = YEL, color = INK, size = 30, rot = -4, icon = true } = {}) => `<span style="display:inline-flex;align-items:center;gap:10px;padding:6px 26px 8px ${icon ? 10 : 24}px;background:${bg};color:${color};border:4px solid ${INK};border-radius:999px;box-shadow:5px 6px 0 ${INK};transform:rotate(${rot}deg);font-family:'Baloo 2',sans-serif;font-weight:700;font-size:${size}px;line-height:1;white-space:nowrap">${icon ? sun(size * 1.5) : ''}${txt}</span>`;
const dots = (color, op = 0.35, step = 26) => `background-image:radial-gradient(${color} 22%, transparent 24%);background-size:${step}px ${step}px;opacity:${op}`;

// poster: tam ekran fotoğraf, alttan koyu geçiş, krem başlık (koyu zeminde yeşil yok: vurgu sarı)
function poster(d) {
  return { w: 1080, h: 1350, html: `
<div style="position:relative;width:1080px;height:1350px;overflow:hidden;font-family:'Nunito',sans-serif;color:${CREAM};${photo(d.img)}">
  <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(42,38,32,.35) 0%,rgba(42,38,32,0) 22%,rgba(42,38,32,0) 40%,rgba(42,38,32,.88) 72%,rgba(42,38,32,.96) 100%)"></div>
  <div style="position:absolute;left:48px;right:48px;top:44px;display:flex;align-items:center;justify-content:space-between">
    <span style="padding:8px 18px;background:${CREAM};border-radius:999px">${logo('cream', 30)}</span>${sticker('İyi haber', { rot: 4 })}
  </div>
  <div style="position:absolute;left:56px;right:56px;bottom:56px;display:flex;flex-direction:column;align-items:flex-start;gap:24px">
    <span style="padding:10px 24px 12px;background:${YEL};color:${INK};border-radius:999px;font-family:'Baloo 2',sans-serif;font-weight:700;font-size:26px;line-height:1">${esc(d.category)}</span>
    <h1 ${fit(52)} style="margin:0;font-family:'Baloo 2',sans-serif;font-weight:800;font-size:78px;line-height:1.05;text-shadow:0 3px 18px rgba(0,0,0,.35)">${esc(d.headline)}</h1>
    <p ${fit(24)} style="margin:0;font-size:30px;line-height:1.4;font-weight:600;color:#F2E8D6">${esc(d.spot)}</p>
    <div style="align-self:stretch;display:flex;justify-content:space-between;align-items:center;padding-top:18px;border-top:2px solid rgba(255,248,236,.25);font-size:22px;font-weight:700;color:#E6DCC8"><span>${esc(d.credit)}</span><span>${esc(d.date)}</span></div>
  </div>
</div>` };
}

// polaroid: sarı benekli zemin, eğik krem çerçeveli fotoğraf + bant, altta başlık
function polaroid(d) {
  return { w: 1080, h: 1350, html: `
<div style="position:relative;width:1080px;height:1350px;box-sizing:border-box;padding:56px;overflow:hidden;background:${YEL};color:${INK};font-family:'Nunito',sans-serif;display:flex;flex-direction:column">
  <div style="position:absolute;inset:0;${dots(ORG, 0.45, 28)}"></div>
  <div style="position:relative;display:flex;align-items:center;justify-content:space-between">${logo('yellow', 32)}<span style="font-size:24px;font-weight:800">${esc(d.date)}</span></div>
  <div style="position:relative;margin:44px auto 0;width:860px;transform:rotate(-2.5deg);background:${CREAM};border:4px solid ${INK};border-radius:18px;box-shadow:10px 12px 0 ${INK};padding:26px 26px 30px">
    <div style="position:relative;height:560px;border-radius:10px;${photo(d.img)}">${creditPill(d.credit, 'right:16px;bottom:14px')}</div>
    <div style="display:flex;align-items:center;justify-content:space-between;padding:22px 6px 0;font-family:'Baloo 2',sans-serif;font-weight:700;font-size:30px"><span style="color:${COR}">${esc(d.category)}</span>${sun(46, { cheeks: true })}</div>
    <span style="position:absolute;left:330px;top:-22px;width:200px;height:46px;background:rgba(255,248,236,.75);border:2px dashed #B9AC92;transform:rotate(3deg)"></span>
  </div>
  <div style="position:relative;flex:1;display:flex;flex-direction:column;justify-content:center;gap:18px;padding:30px 8px 0">
    <h1 ${fit(48)} style="margin:0;font-family:'Baloo 2',sans-serif;font-weight:800;font-size:70px;line-height:1.06">${esc(d.headline)}</h1>
    <p ${fit(22)} style="margin:0;font-size:29px;line-height:1.4;font-weight:700;color:#4A4238">${esc(d.spot)}</p>
  </div>
</div>` };
}

// rakam: haberi tek rakamla anlatır (d.stat = {value, label}); fotoğraf yuvarlak sticker
function rakam(d) {
  const st = d.stat || {};
  const pic = d.img ? `<div style="width:330px;height:330px;flex-shrink:0;border-radius:50%;border:6px solid ${INK};box-shadow:8px 9px 0 ${INK};transform:rotate(5deg);${photo(d.img)}"></div>` : `<div style="transform:rotate(8deg)">${sun(300, { cheeks: true })}</div>`;
  return { w: 1080, h: 1350, html: `
<div style="position:relative;width:1080px;height:1350px;box-sizing:border-box;padding:56px;overflow:hidden;background:${CREAM};color:${INK};font-family:'Nunito',sans-serif;display:flex;flex-direction:column">
  <div style="position:absolute;inset:0;overflow:hidden"><div style="position:absolute;right:-180px;top:120px;width:760px;height:760px;border-radius:50%;background:${YEL};opacity:.6"></div><div style="position:absolute;inset:0;${dots(ORG, 0.18, 26)};clip-path:circle(380px at 940px 500px)"></div></div>
  <div style="position:relative;display:flex;align-items:center;justify-content:space-between">${logo('cream', 32)}${sticker(esc(d.category), { bg: COR, color: CREAM, size: 28, rot: 3 })}</div>
  <div style="position:relative;flex:1;display:flex;align-items:center;justify-content:space-between;gap:20px">
    <div style="display:flex;flex-direction:column;gap:14px;min-width:0">
      <span ${fit(120)} style="font-family:'Baloo 2',sans-serif;font-weight:800;font-size:250px;line-height:.9;color:${GRN};letter-spacing:-6px;white-space:nowrap">${esc(st.value)}</span>
      <span style="align-self:flex-start;padding:8px 22px 10px;background:${YEL};border:4px solid ${INK};border-radius:16px;box-shadow:5px 6px 0 ${INK};font-family:'Baloo 2',sans-serif;font-weight:700;font-size:40px;line-height:1.1;transform:rotate(-2deg)">${esc(st.label)}</span>
    </div>
    ${pic}
  </div>
  <div style="position:relative;display:flex;flex-direction:column;gap:18px;padding:30px 0 26px;border-top:4px solid ${INK}">
    <h1 ${fit(46)} style="margin:0;font-family:'Baloo 2',sans-serif;font-weight:800;font-size:66px;line-height:1.06">${esc(d.headline)}</h1>
    <p ${fit(22)} style="margin:0;font-size:29px;line-height:1.42;color:#5A5248">${esc(d.spot)}</p>
  </div>
  <div style="position:relative;display:flex;justify-content:space-between;align-items:center;font-size:22px;font-weight:700;color:#5A5248"><span>${esc(d.credit)}</span><span>${esc(d.date)}</span></div>
</div>` };
}

// alinti: insan hikâyeleri için büyük alıntı (d.quote = {text, by}); yeşil zemin, krem metin
function alinti(d) {
  const q = d.quote || {};
  return { w: 1080, h: 1350, html: `
<div style="position:relative;width:1080px;height:1350px;box-sizing:border-box;padding:56px;overflow:hidden;background:${GRN};color:${CREAM};font-family:'Nunito',sans-serif;display:flex;flex-direction:column">
  <div style="position:absolute;inset:0;${dots('#FFF8EC', 0.07, 30)}"></div>
  <div style="position:relative;display:flex;align-items:center;justify-content:space-between">${logo('green', 32)}${sticker(esc(d.category), { size: 28, rot: 3 })}</div>
  <div style="position:relative;flex:1;display:flex;gap:36px;padding:20px 0 40px;align-items:center">
    ${d.img ? `<div style="flex-shrink:0;width:300px;height:380px;border-radius:28px;border:5px solid ${CREAM};box-shadow:8px 9px 0 ${INK};transform:rotate(-3deg);${photo(d.img)}"></div>` : ''}
    <div style="display:flex;flex-direction:column;gap:6px;padding-top:4px">
      <span style="font-family:'Baloo 2',sans-serif;font-weight:800;font-size:200px;line-height:.7;color:${YEL}">“</span>
      <p ${fit(40)} style="margin:0;font-family:'Baloo 2',sans-serif;font-weight:700;font-size:62px;line-height:1.12">${esc(q.text)}</p>
      <span style="margin-top:14px;font-size:28px;font-weight:800;color:${YEL}">— ${esc(q.by)}</span>
    </div>
  </div>
  <div style="position:relative;display:flex;flex-direction:column;gap:18px">
    <div style="background:${CREAM};color:${INK};border:4px solid ${INK};border-radius:28px;box-shadow:7px 8px 0 ${INK};padding:30px 36px 32px;display:flex;flex-direction:column;gap:12px">
      <h1 ${fit(40)} style="margin:0;font-family:'Baloo 2',sans-serif;font-weight:800;font-size:54px;line-height:1.08">${esc(d.headline)}</h1>
      <p ${fit(20)} style="margin:0;font-size:26px;line-height:1.4;color:#5A5248">${esc(d.spot)}</p>
    </div>
    <div style="display:flex;justify-content:space-between;font-size:22px;font-weight:700;color:#D6EBDD"><span>${esc(d.credit)}</span><span>${esc(d.date)}</span></div>
  </div>
</div>` };
}

// manset: gazete manşeti havası — üstte koca başlık, altta yatay fotoğraf şeridi, mercan vurgu
function manset(d) {
  return { w: 1080, h: 1350, html: `
<div style="position:relative;width:1080px;height:1350px;box-sizing:border-box;padding:56px;overflow:hidden;background:${CREAM};color:${INK};font-family:'Nunito',sans-serif;display:flex;flex-direction:column;gap:30px">
  <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:22px;border-bottom:6px solid ${INK}">${logo('cream', 32)}<span style="font-family:'Baloo 2',sans-serif;font-weight:700;font-size:28px">${esc(d.date)}</span></div>
  <div style="display:flex;align-items:center;gap:16px"><span style="width:22px;height:22px;border-radius:50%;background:${COR}"></span><span style="font-size:26px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:${COR}">İyi haber · ${esc(d.category)}</span></div>
  <h1 ${fit(56)} style="margin:0;font-family:'Baloo 2',sans-serif;font-weight:800;font-size:96px;line-height:1.0;letter-spacing:-1px">${esc(d.headline)}</h1>
  <div style="position:relative;flex:1;min-height:360px">
    <div style="position:absolute;inset:0;border-radius:32px;border:4px solid ${INK};box-shadow:8px 9px 0 ${INK};${photo(d.img)}"></div>
    ${creditPill(d.credit, 'right:22px;bottom:18px')}
    <div style="position:absolute;left:-12px;top:-26px">${sticker('Güzel haber', { rot: -5 })}</div>
  </div>
  <p ${fit(22)} style="margin:0;font-size:30px;line-height:1.4;font-weight:700;color:#4A4238">${esc(d.spot)}</p>
</div>` };
}

module.exports = { poster, polaroid, rakam, alinti, manset };
