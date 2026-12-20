// Instagram API ile doğrudan paylaşım. publish/<id>.json işlerini okur, sonucu publish/<id>.result.json'a yazar.
// İş biçimi: {"id", "kind": "ping"|"post"|"carousel"|"story"|"reel", "media": [url...], "caption": "...",
//             "story_media": url (opsiyonel; feed'den sonra aynı işte story atar), "story_delay_sec": 120, "thumb_offset_ms": 0}
const fs = require('fs'), path = require('path');
const TOKEN = (process.env.IG_TOKEN || '').trim();
const UID = (process.env.IG_USER_ID || '').trim();
const HOST = TOKEN.startsWith('IG') ? 'https://graph.instagram.com' : 'https://graph.facebook.com';
const VER = process.env.IG_API_VERSION || 'v24.0';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clean = s => String(s).split(TOKEN || '\u0000').join('***');

async function api(method, p, params = {}) {
  const url = new URL(`${HOST}/${VER}/${p}`);
  const body = new URLSearchParams({ ...params, access_token: TOKEN });
  let res;
  if (method === 'GET') { for (const [k, v] of body) url.searchParams.set(k, v); res = await fetch(url); }
  else res = await fetch(url, { method, body });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || j.error) throw new Error(clean(`${method} ${p}: ${res.status} ${JSON.stringify(j.error || j)}`));
  return j;
}
async function waitReady(id, maxSec = 600) {
  for (let t = 0; t < maxSec; t += 5) {
    const s = await api('GET', id, { fields: 'status_code,status' });
    if (s.status_code === 'FINISHED') return;
    if (s.status_code === 'ERROR' || s.status_code === 'EXPIRED') throw new Error(`container ${id}: ${s.status_code} ${s.status || ''}`);
    await sleep(5000);
  }
  throw new Error(`container ${id}: zaman aşımı`);
}
async function publish(creation) {
  await waitReady(creation);
  const m = await api('POST', `${UID}/media_publish`, { creation_id: creation });
  let permalink = null;
  try { permalink = (await api('GET', m.id, { fields: 'permalink' })).permalink; } catch (e) {}
  return { media_id: m.id, permalink };
}
const isVideo = u => /\.(mp4|mov)(\?|$)/i.test(u);
async function single(url, extra) {
  const p = isVideo(url) ? { video_url: url } : { image_url: url };
  return (await api('POST', `${UID}/media`, { ...p, ...extra })).id;
}
async function run(job) {
  if (job.kind === 'ping') {
    const me = await api('GET', UID, { fields: 'id,username,media_count' });
    let limit = null;
    try { limit = await api('GET', `${UID}/content_publishing_limit`, { fields: 'quota_usage,config' }); } catch (e) { limit = { error: e.message }; }
    return { ok: true, host: HOST, me, limit };
  }
  const out = { ok: true, host: HOST };
  const cap = job.caption || '';
  if (job.kind === 'post') out.feed = await publish(await single(job.media[0], { caption: cap }));
  else if (job.kind === 'carousel') {
    const kids = [];
    for (const u of job.media) kids.push(await single(u, { is_carousel_item: 'true' }));
    for (const k of kids) await waitReady(k);
    out.feed = await publish((await api('POST', `${UID}/media`, { media_type: 'CAROUSEL', children: kids.join(','), caption: cap })).id);
  } else if (job.kind === 'reel') {
    const extra = { media_type: 'REELS', video_url: job.media[0], caption: cap, share_to_feed: 'true' };
    if (job.thumb_offset_ms != null) extra.thumb_offset = String(job.thumb_offset_ms);
    out.feed = await publish((await api('POST', `${UID}/media`, extra)).id);
  } else if (job.kind === 'story') {
    out.story = await publish(await single(job.media[0], { media_type: 'STORIES' }));
  } else throw new Error(`bilinmeyen kind: ${job.kind}`);
  if (job.story_media) {
    await sleep((job.story_delay_sec ?? 120) * 1000);
    try { out.story = await publish(await single(job.story_media, { media_type: 'STORIES' })); }
    catch (e) { out.story_error = clean(e.message); }
  }
  return out;
}
(async () => {
  if (!TOKEN || !UID) { console.log('IG_TOKEN / IG_USER_ID secret eksik'); }
  const dir = 'publish';
  if (!fs.existsSync(dir)) return;
  const jobs = fs.readdirSync(dir).filter(f => f.endsWith('.json') && !f.endsWith('.result.json'))
    .filter(f => !fs.existsSync(path.join(dir, f.replace(/\.json$/, '.result.json'))));
  for (const f of jobs) {
    const resFile = path.join(dir, f.replace(/\.json$/, '.result.json'));
    let result;
    try {
      if (!TOKEN || !UID) throw new Error('IG_TOKEN / IG_USER_ID secret eksik');
      const job = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      result = await run(job);
    } catch (e) { result = { ok: false, error: clean(e.message) }; }
    result.at = new Date().toISOString();
    fs.writeFileSync(resFile, JSON.stringify(result, null, 1));
    console.log(f, result.ok ? 'OK' : 'HATA', clean(JSON.stringify(result)).slice(0, 500));
  }
})();
