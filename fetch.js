// type "fetch": video kaynaklarını indirir → cards/dl/<id>-<name>.mp4
// q.items: [{ name, url, sections?: ["*60-90", ...] }]
const { execSync } = require('child_process');
const fs = require('fs');

function sh(cmd, log) {
  try { const out = execSync(cmd, { stdio: 'pipe', timeout: 600000 }).toString(); log.push(out.slice(-400)); return true; }
  catch (e) { log.push(`HATA: ${cmd}\n${String(e.stderr || e.message).slice(-800)}`); return false; }
}

module.exports = function (q, id) {
  const log = [];
  fs.mkdirSync('cards/dl', { recursive: true });
  if (!sh('ffmpeg -version | head -1', log)) sh('sudo apt-get install -y -qq ffmpeg', log);
  sh('python3 -m pip install -q -U yt-dlp', log);
  const files = [];
  for (const it of q.items || []) {
    const out = `cards/dl/${id}-${it.name}.mp4`;
    let ok = false;
    if (/\.mp4(\?|$)/.test(it.url)) {
      ok = sh(`curl -sL -m 300 -A "Mozilla/5.0" -o "${out}" "${it.url}"`, log);
    } else {
      const sec = (it.sections || []).map(s => `--download-sections "${s}"`).join(' ');
      for (const client of ['default', 'tv', 'web_safari', 'mweb', 'android_vr']) {
        const ea = client === 'default' ? '' : `--extractor-args "youtube:player_client=${client}"`;
        ok = sh(`python3 -m yt_dlp -q --no-playlist ${ea} -f "bv*[height<=1080][ext=mp4]+ba[ext=m4a]/b[ext=mp4]/b" --merge-output-format mp4 ${sec} --force-keyframes-at-cuts -o "${out}" "${it.url}"`, log);
        if (ok && fs.existsSync(out)) break;
      }
    }
    if (ok && fs.existsSync(out) && fs.statSync(out).size > 10000) files.push(out.replace('cards/', ''));
  }
  fs.writeFileSync(`cards/dl/${id}.log.txt`, log.join('\n---\n'));
  if (!files.length) throw new Error('hiçbir video inmedi; ayrıntı cards/dl/' + id + '.log.txt');
  return files;
};
