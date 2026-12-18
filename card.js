// Kullanım: node card.js post.json out.png   post.json: {"headline","date"}
const fs=require('fs'),{chromium}=require('playwright');
const [,,inFile,outFile]=process.argv;const d=JSON.parse(fs.readFileSync(inFile,'utf8'));
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rays=c=>`<g stroke="${c}" stroke-width="7" stroke-linecap="round"><path d="M89 50H96"/><path d="M77.6 77.6L82.5 82.5"/><path d="M50 89V96"/><path d="M22.4 77.6L17.5 82.5"/><path d="M11 50H4"/><path d="M22.4 22.4L17.5 17.5"/><path d="M50 11V4"/><path d="M77.6 22.4L82.5 17.5"/></g>`;
const face=`<circle cx="50" cy="50" r="28" fill="#FF9F1C" stroke="#2A2620" stroke-width="5"/><circle cx="41" cy="46" r="3.8" fill="#2A2620"/><circle cx="59" cy="46" r="3.8" fill="#2A2620"/><path d="M40 56Q50 66 60 56" fill="none" stroke="#2A2620" stroke-width="4.5" stroke-linecap="round"/><circle cx="33" cy="56" r="4" fill="#E8574A"/><circle cx="67" cy="56" r="4" fill="#E8574A"/>`;
// Logo, sarı zemin tonu (yellow): yeşil çıkartma
const logo=`<div style="display:inline-flex;align-items:center;gap:.16em;padding:.14em .08em;font-family:'Fredoka',sans-serif;font-size:34px;font-weight:700;line-height:1;white-space:nowrap;color:#2A2620"><span style="display:inline-block;padding:.04em .38em .12em .3em;background:#1F7A4D;color:#FFF8EC;border:.035em solid #2A2620;border-radius:999px;box-shadow:.05em .06em 0 #2A2620;transform:rotate(-6deg)">p<svg viewBox="0 0 100 100" style="width:.85em;height:.85em;vertical-align:-.17em">${rays('#FFC83D')}${face}</svg>zzy</span><span style="font-weight:600">tivite</span></div>`;
const L=d.headline.length, fs1=L>110?64:L>85?72:L>60?80:88;
const html=`<!doctype html><html lang="tr"><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet"><style>body{margin:0}</style></head><body>
<div style="width:1080px;height:1350px;box-sizing:border-box;padding:64px;overflow:hidden;background:#FFC83D;color:#2A2620;font-family:'Nunito',sans-serif;display:flex;flex-direction:column;justify-content:space-between">
 <div style="display:flex;align-items:center;justify-content:space-between;gap:24px">${logo}<span style="font-size:26px;font-weight:800">${esc(d.date)}</span></div>
 <div style="display:flex;flex-direction:column;align-items:flex-start;gap:44px">
  <div style="display:flex;align-items:center;gap:20px"><svg viewBox="0 0 100 100" style="width:150px;height:150px;flex-shrink:0">${rays('#2A2620')}${face}</svg><span style="font-family:'Fredoka',sans-serif;font-weight:700;font-size:140px;line-height:1">İyi haber!</span></div>
  <h1 id="h" style="margin:0;font-family:'Fredoka',sans-serif;font-weight:600;font-size:${fs1}px;line-height:1.08">${esc(d.headline)}</h1>
 </div>
 <div style="display:flex;align-items:center;gap:18px;padding:24px 30px;background:#FFF8EC;border:4px solid #2A2620;border-radius:28px;box-shadow:6px 7px 0 #2A2620"><svg viewBox="0 0 24 24" style="width:38px;height:38px;flex-shrink:0"><path d="M12 0C13 7 17 11 24 12C17 13 13 17 12 24C11 17 7 13 0 12C7 11 11 7 12 0Z" fill="#1F7A4D"/></svg><span style="font-size:32px;font-weight:800;line-height:1.3">Bugün de güzel bir şey oldu. Kaydet, birine gönder.</span></div>
</div></body></html>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:1});await p.setContent(html,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
const over=await p.evaluate(()=>document.body.firstElementChild.scrollHeight>1350);if(over){console.error('TASMA: başlık çok uzun, kısalt');process.exit(2)}
await p.screenshot({path:outFile,type:outFile.endsWith('.jpg')?'jpeg':'png',quality:outFile.endsWith('.jpg')?92:undefined});await b.close();})();
