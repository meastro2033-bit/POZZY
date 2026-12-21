// queue/<id>.json → cards/ altında Pozzytivite görselleri. Bitince cards/<id>.done.json yazar.
// Ortak alanlar: id, type ("post" | "karusel" | "ozet" | "fetch"), date "GG.AA.YYYY", story (post/karusel için varsayılan true)
//  post    : headline, spot, category, image_url, credit       → cards/<id>.jpg (+ cards/<id>-story.jpg)
//            style: main | poster | polaroid | manset | rakam (+ stat:{value,label}) | alinti (+ quote:{text,by})
//            image_url boşsa ya da inmezse sarı "İyi haber!" kartı
//  karusel : headline, category, image_url, credit,
//            karusel: {label, cover_title, slides:[{title, paragraphs:[..], stat:{value,label}, source}]} (1-3 detay)
//                                                               → cards/<id>-1.jpg … -N.jpg (+ story)
//  ozet    : day_label ("18 Aralık 2026 · Cuma"), items:[{category,title}] (3-5) → cards/<id>.jpg
//  fetch   : items:[{name,url,sections}] → cards/dl/<id>-<name>.mp4 (fetch.js)
//  video   : dir, src:{url,ss,t}, dur, amb_vol → cards/<id>.mp4 (video.js; motor video/ klasöründe)
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), P = require('./pozzy'), S = require('./stiller');
const UA = 'PozzyCardBot/1.0 (github.com/meastro2033-bit/POZZY)';
fs.mkdirSync('cards', { recursive: true });

async function fetchImg(url) {
  const r = await fetch(url, { headers: { 'User-Agent': UA } });
  const ct = (r.headers.get('content-type') || '').split(';')[0];
  if (!r.ok || !ct.startsWith('image/')) throw new Error(`indirme: ${r.status} ${ct}`);
  return `data:${ct};base64,${Buffer.from(await r.arrayBuffer()).toString('base64')}`;
}

// post stili: q.style = main | poster | polaroid | rakam | alinti | manset (gerekli veri yoksa main/sari'ye düşer)
function pick(q, d) {
  const st = q.style || 'main';
  if (st === 'rakam' && q.stat && q.stat.value) return S.rakam;
  if (st === 'alinti' && q.quote && q.quote.text) return S.alinti;
  if (!d.img) return P.sari;
  return ({ main: P.main, poster: S.poster, polaroid: S.polaroid, manset: S.manset })[st] || P.main;
}
// story: sarı zeminli stillerde (polaroid, rakam) story de sarı zeminli olsun
function storyOf(q, d) {
  const pg = P.story(d);
  if (d.img && ['polaroid', 'rakam'].includes(q.style)) pg.html = pg.html.replace('background:#FFF8EC;color:#2A2620', 'background:#FFC83D;color:#2A2620');
  return pg;
}

(async () => {
  const browser = await chromium.launch();
  let fail = 0;
  for (const f of fs.readdirSync('queue').filter(f => f.endsWith('.json')).sort()) {
    let q; try { q = JSON.parse(fs.readFileSync(path.join('queue', f), 'utf8')); } catch (e) { console.error(`[${f}] JSON bozuk`); fail++; continue; }
    const id = q.id || f.replace(/\.json$/, ''), type = q.type || 'post';
    const done = `cards/${id}.done.json`;
    if (fs.existsSync(done) || (!q.type && fs.existsSync(`cards/${id}.jpg`))) continue; // önceden üretilmiş
    if (type === 'fetch') { // video kaynaklarını indir (fetch.js)
      try { const files = require('./fetch.js')(q, id); fs.writeFileSync(done, JSON.stringify({ id, type, files }, null, 1)); }
      catch (e) { fail++; fs.writeFileSync(done, JSON.stringify({ id, type, error: String(e.message).slice(0, 1500) }, null, 1)); }
      continue;
    }
    if (type === 'video') { // içini ısıtan reel (video.js) → cards/<id>.mp4
      try { const files = await require('./video.js')(q, id); fs.writeFileSync(done, JSON.stringify({ id, type, files }, null, 1)); console.log(`[${id}] video → ${files}`); }
      catch (e) { fail++; console.error(`[${id}] video üretilemedi: ${e.message}`); fs.writeFileSync(done, JSON.stringify({ id, type, error: String(e.message).slice(0, 1500) }, null, 1)); }
      continue;
    }
    const d = { ...q, category: q.category || 'İyi haber', spot: q.spot || '', credit: q.credit || '' };
    if (q.image_url && type !== 'ozet') {
      try { d.img = await fetchImg(q.image_url); }
      catch (e) { console.error(`[${id}] fotoğraf alınamadı, fotoğrafsız şablona düşülüyor: ${e.message}`); d.credit = ''; }
    }
    if (!d.img) d.credit = '';
    const files = [];
    try {
      if (type === 'ozet') {
        await P.shoot(browser, P.ozet(d), `cards/${id}.jpg`); files.push(`${id}.jpg`);
      } else if (type === 'karusel') {
        const pages = P.karusel(d);
        for (let i = 0; i < pages.length; i++) { await P.shoot(browser, pages[i], `cards/${id}-${i + 1}.jpg`); files.push(`${id}-${i + 1}.jpg`); }
      } else {
        await P.shoot(browser, pick(q, d)(d), `cards/${id}.jpg`); files.push(`${id}.jpg`);
      }
      if (type !== 'ozet' && q.story !== false) { await P.shoot(browser, storyOf(q, d), `cards/${id}-story.jpg`); files.push(`${id}-story.jpg`); }
      fs.writeFileSync(done, JSON.stringify({ id, type, style: type === 'post' ? (q.style || 'main') : undefined, photo: !!d.img, files }, null, 1));
      console.log(`[${id}] ${type} → ${files.join(', ')}`);
    } catch (e) {
      console.error(`[${id}] üretilemedi: ${e.message}`);
      fs.writeFileSync(done, JSON.stringify({ id, type, error: e.message, files }, null, 1));
      fail++;
    }
  }
  await browser.close();
  console.log(fail ? `${fail} hata (done.json içinde)` : "tamam"); process.exit(0);
})();
