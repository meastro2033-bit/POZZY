// type "video": reel'i Actions içinde üretir → cards/<id>.mp4 (render Git'te; seslendirme varsa Higgsfield Faye mp3 linki)
// q: { id, type:"video", dir:"vids/<klasör>" (page.js + f916.py, istersen music.py/film.html),
//      src:{ url:"<haber sitesinin mp4'ü>", ss:<başlangıç sn>, t:<klip süresi sn> }, dur:<toplam sn, 24.6>, amb_vol:1.0, music_vol:0.25, stamp_t:<damga sn> }
// HABER REEL (kaynak videosuz): src yerine card verilir → { id, type:"video", dir:"vids/_haber", cut:6.6, dur:9.6, stamp_t:1.7,
//      card:{ category, headline, image_url, stat:{value,label}|null, outro:["Her gün","bir iyi haber."] } }
// PARÇALI KURGU: src.cuts = [[ss, t], ...] → parçalar uç uca eklenir (src.ss/src.t yerine). tmap.json = her karenin kaynak saniyesi (f916.py okur).
// SESLENDİRME: vo = { url: "<mp3>", start: 0.25, gain: 1.0 } → klipte müzik vo_music (0.12), video sesi vo_amb (0.35); kapanışta müzik tam ses.
// KURGU AYARI KUYRUKTA: q.cfg → sayfanın CFG'sinin üstüne yazılır (vids/_kurgu: chip,title,stickers,subs,outro...), q.f916 → f916.json (T0,CW,P,STATIC,FACES).
// data.js her zaman yazılır: window.DATA = { cut, dur, nv, cut_times, vo_start, ...card }
// Ortak motor video/ klasöründe (film.html, helpers.js, logo.js, render.js, music.py); dir içindekiler üstüne yazılır.
// KAYNAK: src.url .m3u8 ise (ör. TRT HLS cdn-v.pr.trt.com.tr/.../1080p.m3u8) ffmpeg ile kopyalanır; büyük .mov/.mp4 yavaş inerse HLS'yi kullan.
const { execSync, spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const sh = (c, cwd) => execSync(c, { cwd, stdio: 'inherit', timeout: 1200000 });
const ok = c => { try { execSync(c, { stdio: 'ignore' }); return true; } catch (e) { return false; } };

module.exports = async function (q, id) {
  const W = path.resolve('work', id);
  fs.rmSync(W, { recursive: true, force: true }); fs.mkdirSync(path.join(W, 'raw'), { recursive: true }); fs.mkdirSync(path.join(W, 'vf'));
  for (const d of ['video', q.dir]) for (const f of fs.readdirSync(d)) if (fs.statSync(path.join(d, f)).isFile()) fs.copyFileSync(path.join(d, f), path.join(W, f));
  if (!ok('ffmpeg -version')) sh('sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg');
  if (!ok('python3 -c "import PIL, numpy, scipy"')) sh('python3 -m pip install -q --break-system-packages pillow numpy scipy || python3 -m pip install -q pillow numpy scipy');
  const s = q.src, dur = q.dur || 24.6, N = Math.round(dur * 30);
  const segs = s ? (s.cuts || [[s.ss, s.t]]) : [];
  let cut = s ? segs.reduce((a, g) => a + g[1], 0) : (q.cut || 6.6);
  const cutTimes = []; { let acc = 0; for (const g of segs.slice(0, -1)) { acc += g[1]; cutTimes.push(+acc.toFixed(3)); } }
  let meta = { cut, dur, cut_times: cutTimes, stamp_t: q.stamp_t };
  if (q.cfg) meta.cfg = q.cfg;
  if (q.f916) fs.writeFileSync(path.join(W, 'f916.json'), JSON.stringify(q.f916));
  if (q.card) { // haber reel: veriyi ve fotoğrafı sayfaya ver
    const c = q.card;
    // card.images: [url, ...] birden çok foto → aralarında kesme (yoksa card.image_url tek foto)
    const imgs = (c.images && c.images.length) ? c.images : (c.image_url ? [c.image_url] : []);
    let nph = 0;
    for (const u of imgs) {
      const name = nph ? `photo${nph + 1}.jpg` : 'photo.jpg';
      if (ok(`cd ${JSON.stringify(W)} && curl -sSL --fail -m 60 -A "Mozilla/5.0" -o photo.dl ${JSON.stringify(u)}`)
        && ok(`cd ${JSON.stringify(W)} && ffmpeg -v error -y -i photo.dl -vf "scale='min(1600,iw)':-2" -q:v 2 ${name}`)) nph++;
    }
    meta = { ...c, photo: nph > 0, nphotos: nph, ...meta };
  }
  let amb = false;
  if (s) {
    sh(/\.m3u8(\?|$)/.test(s.url) ? `ffmpeg -v error -y -user_agent "Mozilla/5.0" -i ${JSON.stringify(s.url)} -c copy -bsf:a aac_adtstoasc src.mp4` : `curl -sSL --fail --connect-timeout 30 -m 900 -A "Mozilla/5.0" -o src.mp4 ${JSON.stringify(s.url)}`, W);
    const tmap = []; let n = 0;
    segs.forEach(([ss, t], k) => {
      const d = path.join(W, `seg${k}`); fs.mkdirSync(d);
      sh(`ffmpeg -v error -ss ${ss} -i src.mp4 -t ${t} -vf fps=30 -q:v 2 seg${k}/r%05d.jpg`, W);
      fs.readdirSync(d).sort().forEach((f, j) => { fs.renameSync(path.join(d, f), path.join(W, 'raw', `r${String(++n).padStart(5, '0')}.jpg`)); tmap.push(+(ss + j / 30).toFixed(3)); });
    });
    meta.nv = n;
    fs.writeFileSync(path.join(W, 'tmap.json'), JSON.stringify(tmap));
    sh('python3 f916.py', W);
    amb = segs.every(([ss, t], k) => ok(`cd ${JSON.stringify(W)} && ffmpeg -v error -y -ss ${ss} -t ${t} -i src.mp4 -vn -ac 2 -ar 44100 a${k}.wav`))
      && ok(`cd ${JSON.stringify(W)} && ffmpeg -v error -y ${segs.map((_, k) => `-i a${k}.wav`).join(' ')} -filter_complex "concat=n=${segs.length}:v=0:a=1" amb.wav`);
  }
  let vo = false;
  if (q.vo && q.vo.url) {
    vo = ok(`cd ${JSON.stringify(W)} && curl -sSL --fail -m 60 -A "Mozilla/5.0" -o vo.dl ${JSON.stringify(q.vo.url)} && ffmpeg -v error -y -i vo.dl -ac 2 -ar 44100 vo.wav`);
    if (!vo) throw new Error('seslendirme indirilemedi: ' + q.vo.url);
    meta.vo_start = q.vo.start ?? 0.25;
  }
  fs.writeFileSync(path.join(W, 'data.js'), 'window.DATA = ' + JSON.stringify(meta) + ';\n');
  sh(`STAMP_T=${q.stamp_t ?? -1} VDUR=${dur} VCUT=${cut} VCUTS=${cutTimes.join(',')} python3 music.py music.wav`, W);
  const srv = spawn('python3', ['-m', 'http.server', '8765'], { cwd: W, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 2000));
  const run = (a, b) => new Promise((res, rej) => {
    const p = spawn('node', ['render.js', 'full', String(a), String(b)], { cwd: W, stdio: 'inherit', env: { ...process.env, VDUR: String(dur) } });
    p.on('exit', c => c ? rej(new Error(`render ${a}-${b} çıkış ${c}`)) : res());
  });
  const half = Math.ceil(N / 2);
  try { await Promise.all([run(0, half), run(half, N)]); } finally { srv.kill(); }
  const out = path.resolve('cards', `${id}.mp4`);
  // ses dengesi (hesap sahibi): klip boyunca müzik %20 / video sesi %80; kapanışta müzik tam ses
  // seslendirme varken: müzik %12, video sesi %35, ses önde
  const vol = vo ? (q.vo_amb ?? 0.35) : (q.amb_vol ?? 1.0), mv = vo ? (q.vo_music ?? 0.12) : (q.music_vol ?? 0.25), fst = Math.max(0, cut - 0.55).toFixed(2);
  const ins = ['-i music.wav'], fc = [`[1:a]volume='if(lt(t,${cut}),${mv},1)':eval=frame[m]`], mixin = ['[m]'];
  if (amb) { ins.push('-i amb.wav'); fc.push(`[${ins.length}:a]volume=${vol},afade=t=out:st=${fst}:d=0.55,apad[a2]`); mixin.push('[a2]'); }
  if (vo) { const ms = Math.round(meta.vo_start * 1000); ins.push('-i vo.wav'); fc.push(`[${ins.length}:a]adelay=${ms}|${ms},volume=${q.vo.gain ?? 1.0},apad[v]`); mixin.push('[v]'); }
  fc.push(`${mixin.join('')}amix=inputs=${mixin.length}:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]`);
  const af = `-filter_complex "${fc.join(';')}" -map 0:v -map "[a]"`;
  sh(`ffmpeg -v error -y -framerate 30 -i frames/f%05d.jpg ${ins.join(' ')} ${af} -c:v libx264 -crf ${q.crf || 22} -preset medium -pix_fmt yuv420p -c:a aac -b:a 160k -ar 44100 -movflags +faststart -shortest ${JSON.stringify(out)}`, W);
  fs.rmSync(W, { recursive: true, force: true });
  return [`${id}.mp4`];
};
