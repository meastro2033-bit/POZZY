const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const D = __dirname, FPS = 30, DUR = parseFloat(process.env.VDUR || "24.6");
(async () => {
  const mode = process.argv[2] || 'preview';
  const [from, to] = [parseInt(process.argv[3] || '0'), parseInt(process.argv[4] || String(Math.round(DUR * FPS)))];
  const out = path.join(D, mode === 'preview' ? 'prev' : 'frames'); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('console', m => console.log('page:', m.text())); pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('http://127.0.0.1:8765/film.html', { waitUntil: 'networkidle' });
  await pg.evaluate(() => window.ready);
  const times = mode === 'preview' ? (process.argv[3] ? process.argv.slice(3).map(Number) : [1.0, 4.5, 8.0, 10.2, 13.0, 16.0, 17.0, 18.5, 21.5, 23.5])
    : Array.from({ length: to - from }, (_, i) => (from + i) / FPS);
  for (let i = 0; i < times.length; i++) {
    await pg.evaluate(t => window.render(t), times[i]);
    const name = mode === 'preview' ? `p_${times[i]}.jpg` : `f${String(from + i).padStart(5, '0')}.jpg`;
    await pg.screenshot({ path: path.join(out, name), type: 'jpeg', quality: 92 });
  }
  await b.close(); console.log('ok', times.length);
})();
