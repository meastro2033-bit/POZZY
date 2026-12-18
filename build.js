// queue/*.json içindeki her haber için cards/<id>.jpg yoksa kartı üretir.
// queue dosyası: {"id","headline","spot","category","date","image_url","credit"}
// image_url boşsa sarı "İyi haber!" kartı, doluysa fotoğraflı kart.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
fs.mkdirSync('cards',{recursive:true});fs.mkdirSync('/tmp/pozzy-img',{recursive:true});
(async()=>{
 let fail=0;
 for(const f of fs.readdirSync('queue').filter(f=>f.endsWith('.json')).sort()){
  const q=JSON.parse(fs.readFileSync(path.join('queue',f),'utf8'));
  const id=q.id||f.replace(/\.json$/,''); const out=`cards/${id}.jpg`;
  if(fs.existsSync(out)) continue;
  const job={headline:q.headline,spot:q.spot||'',category:q.category||'İyi haber',date:q.date,credit:q.credit||''};
  let script='card.js';
  if(q.image_url){
   try{
    const r=await fetch(q.image_url,{headers:{'User-Agent':'PozzyCardBot/1.0 (github.com/meastro2033-bit/POZZY)'}});
    const ct=r.headers.get('content-type')||'';
    if(!r.ok||!ct.startsWith('image/')) throw new Error(`indirme: ${r.status} ${ct}`);
    const ext=ct.includes('png')?'png':ct.includes('webp')?'webp':'jpg';
    const img=`/tmp/pozzy-img/${id}.${ext}`; fs.writeFileSync(img,Buffer.from(await r.arrayBuffer()));
    job.image=img; script='render.js';
   }catch(e){console.error(`[${id}] fotoğraf alınamadı, sarı karta düşülüyor: ${e.message}`)}
  }
  const tmp=`/tmp/pozzy-${id}.json`; fs.writeFileSync(tmp,JSON.stringify(job));
  try{execFileSync('node',[script,tmp,out],{stdio:'inherit'});console.log(`[${id}] ${script} → ${out}`)}
  catch(e){console.error(`[${id}] kart üretilemedi`);fail++}
 }
 process.exit(fail?1:0);
})();
