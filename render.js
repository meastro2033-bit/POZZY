// Kullanım: node render.js post.json out.png
// post.json: {"headline","spot","category","date","image"(yerel dosya yolu),"credit"(ör. "Fotoğraf: AA")}
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const [,,inFile,outFile]=process.argv;const d=JSON.parse(fs.readFileSync(inFile,'utf8'));
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const img=d.image?`data:image/${path.extname(d.image).slice(1).replace('jpg','jpeg')||'png'};base64,${fs.readFileSync(d.image).toString('base64')}`:'';
const sun=(cheeks)=>`<svg aria-hidden="true" viewBox="0 0 100 100" style="width:46px;height:46px"><g stroke="#2A2620" stroke-width="7" stroke-linecap="round"><path d="M89 50H96"/><path d="M77.6 77.6L82.5 82.5"/><path d="M50 89V96"/><path d="M22.4 77.6L17.5 82.5"/><path d="M11 50H4"/><path d="M22.4 22.4L17.5 17.5"/><path d="M50 11V4"/><path d="M77.6 22.4L82.5 17.5"/></g><circle cx="50" cy="50" r="28" fill="#FF9F1C" stroke="#2A2620" stroke-width="5"/><circle cx="41" cy="46" r="3.8" fill="#2A2620"/><circle cx="59" cy="46" r="3.8" fill="#2A2620"/><path d="M40 56Q50 66 60 56" fill="none" stroke="#2A2620" stroke-width="4.5" stroke-linecap="round"/>${cheeks?'<circle cx="33" cy="56" r="4" fill="#E8574A"/><circle cx="67" cy="56" r="4" fill="#E8574A"/>':''}</svg>`;
const logo=`<div style="display:inline-flex;align-items:center;gap:.16em;padding:.14em .08em;font-family:'Fredoka',sans-serif;font-size:34px;font-weight:700;line-height:1;white-space:nowrap;color:#1F7A4D"><span style="display:inline-block;padding:.04em .38em .12em .3em;background:#FFC83D;color:#2A2620;border:.035em solid #2A2620;border-radius:999px;box-shadow:.05em .06em 0 #2A2620;transform:rotate(-6deg)">p${sun(true).replace('style="width:46px;height:46px"','role="img" aria-label="o" style="width:.85em;height:.85em;vertical-align:-.17em"')}zzy</span><span style="font-weight:600">tivite</span></div>`;
const h=d.headline.length>70?56:d.headline.length>50?62:68;
const html=`<!doctype html><html lang="tr"><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet"><style>body{margin:0}</style></head><body>
<div style="width:1080px;height:1350px;box-sizing:border-box;padding:48px;overflow:hidden;background:#FFF8EC;color:#2A2620;font-family:'Nunito',sans-serif;display:flex;flex-direction:column">
 <div style="position:relative;width:984px;height:700px;flex-shrink:0">
  <div style="position:absolute;inset:0;border-radius:40px;background:#EFE6D2 ${img?`url('${img}') center/cover no-repeat`:''}"></div>
  <span style="position:absolute;left:32px;top:32px;display:flex;align-items:center;gap:10px;padding:6px 26px 8px 10px;background:#FFC83D;border:4px solid #2A2620;border-radius:999px;box-shadow:5px 6px 0 #2A2620;transform:rotate(-4deg);font-family:'Fredoka',sans-serif;font-weight:600;font-size:30px;line-height:1">${sun(false)}İyi haber</span>
  ${d.credit?`<span style="position:absolute;right:24px;bottom:20px;padding:6px 14px;background:rgba(42,38,32,.72);color:#FFF8EC;border-radius:999px;font-size:20px;font-weight:700">${esc(d.credit)}</span>`:''}
  <span style="position:absolute;left:40px;bottom:-30px;padding:12px 28px 14px;background:#1F7A4D;color:#FFF8EC;border:4px solid #FFF8EC;border-radius:999px;font-family:'Fredoka',sans-serif;font-weight:600;font-size:28px;line-height:1">${esc(d.category)}</span>
 </div>
 <div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:72px 16px 8px">
  <div style="display:flex;flex-direction:column;gap:22px">
   <h1 style="margin:0;font-family:'Fredoka',sans-serif;font-weight:600;font-size:${h}px;line-height:1.1">${esc(d.headline)}</h1>
   <p style="margin:0;font-size:30px;line-height:1.45;color:#5A5248">${esc(d.spot)}</p>
  </div>
  <div style="display:flex;align-items:center;justify-content:space-between;gap:24px;padding-top:20px;border-top:2px solid #EADFC8">${logo}<span style="font-size:24px;font-weight:700;color:#5A5248">${esc(d.date)}</span></div>
 </div>
</div></body></html>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:1});await p.setContent(html,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);const over=await p.evaluate(()=>document.body.firstElementChild.scrollHeight>1350);if(over){console.error('TASMA: başlık/spot çok uzun, kısalt');process.exit(2)}await p.screenshot({path:outFile,type:outFile.endsWith('.jpg')?'jpeg':'png',quality:outFile.endsWith('.jpg')?92:undefined});await b.close();
})();
