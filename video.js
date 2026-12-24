// type "video": içini ısıtan reel'i Actions içinde üretir → cards/<id>.mp4 (Higgs yok, her şey Git'te)
// q: { id, type:"video", dir:"vids/<klasör>" (page.js + f916.py, istersen music.py/film.html),
//      src:{ url:"<haber sitesinin mp4'ü>", ss:<başlangıç sn>, t:<klip süresi sn> }, dur:<toplam sn, 24.6>, amb_vol:1.0, music_vol:0.25, stamp_t:<damga sn> }
// HABER REEL (kaynak videosuz): src yerine card verilir → { id, type:"video", dir:"vids/_haber", cut:6.6, dur:9.6, stamp_t:1.7,
//      card:{ category, headline, image_url, stat:{value,label}|null, outro:["Her gün","bir iyi haber."] } }
// Ortak motor video/ klasöründe (film.html, helpers.js, logo.js, render.js, music.py); dir içindekiler üstüne yazılır.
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
  const cut = s ? s.t : (q.cut || 6.6);
  if (q.card) { // haber reel: veriyi ve fotoğrafı sayfaya ver
    const c = q.card;
    let photo = false;
    if (c.image_url) {
      photo = ok(`cd ${JSON.stringify(W)} && curl -sSL --fail -m 60 -A "Mozilla/5.0" -o photo.dl ${JSON.stringify(c.image_url)}`)
        && ok(`cd ${JSON.stringify(W)} && ffmpeg -v error -y -i photo.dl -vf "scale='min(1600,iw)':-2" -q:v 2 photo.jpg`);
    }
    fs.writeFileSync(path.join(W, 'data.js'), 'window.DATA = ' + JSON.stringify({ ...c, photo, cut, dur, stamp_t: q.stamp_t }) + ';\n');
  }
  if (s) {
    sh(`curl -sSL --fail -A "Mozilla/5.0" -o src.mp4 ${JSON.stringify(s.url)}`, W);
    sh(`ffmpeg -v error -ss ${s.ss} -i src.mp4 -t ${s.t} -vf fps=30 -q:v 2 raw/r%05d.jpg`, W);
    sh('python3 f916.py', W);
  }
  sh(`STAMP_T=${q.stamp_t ?? 10} VDUR=${dur} VCUT=${cut} python3 music.py music.wav`, W);
  const amb = !!s && ok(`cd ${JSON.stringify(W)} && ffmpeg -v error -y -ss ${s.ss} -t ${s.t} -i src.mp4 -vn -ac 2 -ar 44100 amb.wav`);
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
  const vol = q.amb_vol ?? 1.0, mv = q.music_vol ?? 0.25, fst = Math.max(0, cut - 0.55).toFixed(2);
  const af = amb
    ? `-i amb.wav -filter_complex "[1:a]volume='if(lt(t,${cut}),${mv},1)':eval=frame[m];[2:a]volume=${vol},afade=t=out:st=${fst}:d=0.55,apad[a2];[m][a2]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]" -map 0:v -map "[a]"`
    : `-filter_complex "[1:a]loudnorm=I=-14:TP=-1.5:LRA=11[a]" -map 0:v -map "[a]"`;
  sh(`ffmpeg -v error -y -framerate 30 -i frames/f%05d.jpg -i music.wav ${af} -c:v libx264 -crf ${q.crf || 22} -preset medium -pix_fmt yuv420p -c:a aac -b:a 160k -ar 44100 -movflags +faststart -shortest ${JSON.stringify(out)}`, W);
  fs.rmSync(W, { recursive: true, force: true });
  return [`${id}.mp4`];
};
