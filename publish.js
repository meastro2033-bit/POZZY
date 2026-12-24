// Instagram API ile doğrudan paylaşım. publish/<id>.json işlerini okur, sonucu publish/<id>.result.json'a yazar.
// İş biçimi: {"id", "kind": "ping"|"diag"|"post"|"carousel"|"story"|"reel", "media": [url...], "caption": "...",
//             "story_media": url (opsiyonel; feed'den sonra aynı işte story atar), "story_delay_sec": 120, "thumb_offset_ms": 0}
const fs = require('fs'), path = require('path');
const TOKEN = (process.env.IG_TOKEN || '').trim();
let UID = (process.env.IG_USER_ID || '').trim();
const VER = process.env.IG_API_VERSION || 'v24.0';
const IGH = 'https://graph.instagram.com', FBH = 'https://graph.facebook.com';
let HOST = null;
const WANT = (process.env.IG_USERNAME || 'pozzytivite').toLowerCase(); // yanlış hesaba ASLA paylaşma
const isWant = d => d && String(d.username || '').toLowerCase() === WANT;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clean = s => String(s).split(TOKEN || '\u0000').join('***');

async function call(host, method, p, params = {}) {
  const url = new URL(`${host}/${VER}/${p}`);
  const body = new URLSearchParams({ ...params, access_token: TOKEN });
  let res;
  if (method === 'GET') { for (const [k, v] of body) url.searchParams.set(k, v); res = await fetch(url); }
  else res = await fetch(url, { method, body });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || j.error) throw new Error(clean(`${method} ${host.replace('https://', '')}/${p}: ${res.status} ${JSON.stringify(j.error || j)}`));
  return j;
}
const api = (m, p, params) => call(HOST, m, p, params);
const tryCall = async (...a) => { try { return { ok: true, data: await call(...a) }; } catch (e) { return { ok: false, error: e.message.slice(0, 400) }; } };

// Token türüne göre doğru host'u ve IG kullanıcı ID'sini bul
async function resolve(diag) {
  const tries = {};
  tries.ig_me = await tryCall(IGH, 'GET', 'me', { fields: 'user_id,username,account_type,media_count' });
  if (tries.ig_me.ok && isWant(tries.ig_me.data)) {
    HOST = IGH;
    UID = String(tries.ig_me.data.user_id || tries.ig_me.data.id || UID);
    if (!diag) return tries;
  }
  if (UID) tries.fb_uid = await tryCall(FBH, 'GET', UID, { fields: 'id,username,media_count' });
  if (!HOST && tries.fb_uid && tries.fb_uid.ok && isWant(tries.fb_uid.data)) { HOST = FBH; if (!diag) return tries; }
  tries.fb_assigned = await tryCall(FBH, 'GET', 'me/assigned_instagram_accounts', {});
  if (!HOST && tries.fb_assigned.ok) {
    for (const a of tries.fb_assigned.data.data || []) {
      const chk = await tryCall(FBH, 'GET', a.id, { fields: 'id,username,media_count' });
      tries['fb_' + a.id] = chk;
      if (chk.ok && isWant(chk.data)) { HOST = FBH; UID = a.id; break; }
    }
    if (HOST && !diag) return tries;
  }
  tries.fb_me = await tryCall(FBH, 'GET', 'me', { fields: 'id,name' });
  tries.fb_accounts = await tryCall(FBH, 'GET', 'me/accounts', { fields: 'name,instagram_business_account{id,username}' });
  if (!HOST && tries.fb_accounts.ok) {
    const acc = (tries.fb_accounts.data.data || []).find(a => isWant(a.instagram_business_account));
    if (acc) { HOST = FBH; UID = acc.instagram_business_account.id; }
  }
  return tries;
}
async function waitReady(id, maxSec = 600) {
  for (let t = 0; t < maxSec; t += 60) {
    const s = await api('GET', id, { fields: 'status_code,status' });
    if (s.status_code === 'FINISHED') return;
    if (s.status_code === 'ERROR' || s.status_code === 'EXPIRED') throw new Error(`container ${id}: ${s.status_code} ${s.status || ''}`);
    await sleep(60000);
  }
  throw new Error(`container ${id}: zaman aşımı`);
}
// Instagram bazen media_publish'e hata döndürüp (ör. 403 code 4 / 2207051) paylaşımı YİNE DE yapıyor.
// Bu yüzden hata gelince son paylaşımlara bakıyoruz: bulduysak başarılı say, asla yeniden deneme.
const tsec = t => Date.parse(String(t).replace(/([+-]\d\d)(\d\d)$/, '$1:$2')) / 1000;
async function findRecent(since, edge, cap) {
  try {
    const fields = edge === 'stories' ? 'id,timestamp,permalink' : 'id,caption,timestamp,permalink';
    const r = await api('GET', `${UID}/${edge}`, { fields, limit: '10' });
    const head = c => String(c || '').slice(0, 80);
    return (r.data || []).find(x => tsec(x.timestamp) >= since && (cap == null || head(x.caption) === head(cap))) || null;
  } catch (e) { return null; }
}
async function publish(creation, { cap = null, edge = 'media' } = {}) {
  await waitReady(creation);
  const since = Math.floor(Date.now() / 1000) - 90;
  let m;
  try { m = await api('POST', `${UID}/media_publish`, { creation_id: creation }); }
  catch (e) {
    for (const wait of [15000, 45000]) {
      await sleep(wait);
      const f = await findRecent(since, edge, cap);
      if (f) return { media_id: f.id, permalink: f.permalink || null, published_despite_error: clean(e.message).slice(0, 300) };
    }
    throw e;
  }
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
  const diag = job.kind === 'diag' || job.kind === 'ping';
  const tries = await resolve(diag);
  const info = { token_prefix: TOKEN.slice(0, 3), token_len: TOKEN.length, host: HOST, uid: UID };
  if (diag) {
    let limit = null;
    if (HOST) limit = await tryCall(HOST, 'GET', `${UID}/content_publishing_limit`, { fields: 'quota_usage,config' });
    return { ok: !!HOST, ...info, tries, limit };
  }
  if (!HOST) throw new Error('Token ile Instagram hesabına erişilemedi: ' + JSON.stringify(tries).slice(0, 600));
  const out = { ok: true, host: HOST };
  const cap = job.caption || '';
  if (job.kind === 'post') out.feed = await publish(await single(job.media[0], { caption: cap }), { cap });
  else if (job.kind === 'carousel') {
    const kids = [];
    for (const u of job.media) kids.push(await single(u, { is_carousel_item: 'true' }));
    for (const k of kids) await waitReady(k);
    out.feed = await publish((await api('POST', `${UID}/media`, { media_type: 'CAROUSEL', children: kids.join(','), caption: cap })).id, { cap });
  } else if (job.kind === 'reel') {
    const extra = { media_type: 'REELS', video_url: job.media[0], caption: cap, share_to_feed: 'true' };
    if (job.thumb_offset_ms != null) extra.thumb_offset = String(job.thumb_offset_ms);
    out.feed = await publish((await api('POST', `${UID}/media`, extra)).id, { cap });
  } else if (job.kind === 'story') {
    out.story = await publish(await single(job.media[0], { media_type: 'STORIES' }), { edge: 'stories' });
  } else throw new Error(`bilinmeyen kind: ${job.kind}`);
  if (job.story_media) {
    await sleep((job.story_delay_sec ?? 120) * 1000);
    try { out.story = await publish(await single(job.story_media, { media_type: 'STORIES' }), { edge: 'stories' }); }
    catch (e) { out.story_error = clean(e.message); }
  }
  return out;
}
(async () => {
  if (!TOKEN) { console.log('IG_TOKEN secret eksik'); }
  const dir = 'publish';
  if (!fs.existsSync(dir)) return;
  const jobs = fs.readdirSync(dir).filter(f => f.endsWith('.json') && !f.endsWith('.result.json'))
    .filter(f => !fs.existsSync(path.join(dir, f.replace(/\.json$/, '.result.json'))));
  for (const f of jobs) {
    const resFile = path.join(dir, f.replace(/\.json$/, '.result.json'));
    let result;
    try {
      if (!TOKEN) throw new Error('IG_TOKEN secret eksik');
      const job = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      result = await run(job);
    } catch (e) { result = { ok: false, error: clean(e.message) }; }
    result.at = new Date().toISOString();
    fs.writeFileSync(resFile, clean(JSON.stringify(result, null, 1)));
    console.log(f, result.ok ? 'OK' : 'HATA', clean(JSON.stringify(result)).slice(0, 500));
  }
})();
