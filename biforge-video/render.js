// Rendu déterministe image par image : la timeline GSAP est positionnée (seek) à t = frame/FPS,
// puis chaque image est capturée par Chromium et assemblée par FFmpeg.
// Usage : node render.js [--fps 60] [--workers 4] [--start 0] [--end <s>] [--out BiForge_Motion_Design.mp4] [--keep]
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > -1 ? process.argv[i + 1] : d; };
const FPS = +arg('fps', 60);
const WORKERS = +arg('workers', 4);
const START = +arg('start', 0);
const OUT = arg('out', 'BiForge_Motion_Design.mp4');
const FRAMES_DIR = path.join(__dirname, 'frames');
let URL;

(async () => {
  const srv = await require('./server')(); URL = srv.url;
  // durée totale lue depuis la timeline
  const b0 = await chromium.launch();
  const p0 = await b0.newPage({ viewport: { width: 1920, height: 1080 } });
  await p0.goto(URL); await p0.evaluate(() => document.fonts.ready);
  const DURATION = await p0.evaluate(() => window.DURATION);
  await b0.close();
  const END = +arg('end', DURATION);
  const first = Math.round(START * FPS), last = Math.round(END * FPS); // [first,last)
  console.log(`Durée ${DURATION}s — images ${first}..${last} @${FPS}fps, ${WORKERS} workers`);
  if (!process.argv.includes('--resume')) fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
  fs.mkdirSync(FRAMES_DIR, { recursive: true });

  const total = last - first;
  const chunk = Math.ceil(total / WORKERS);
  let done = 0; const t0 = Date.now();
  await Promise.all(Array.from({ length: WORKERS }, async (_, w) => {
    const a = first + w * chunk, z = Math.min(last, a + chunk);
    if (a >= z) return;
    const b = await chromium.launch({ args: ['--font-render-hinting=none', '--disable-lcd-text'] });
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
    await p.goto(URL); await p.evaluate(() => document.fonts.ready);
    await p.evaluate(() => window.__ready());
    for (let f = a; f < z; f++) {
      const file = path.join(FRAMES_DIR, `f_${String(f).padStart(6, '0')}.jpg`);
      if (process.argv.includes('--resume') && fs.existsSync(file)) { done++; continue; }
      await p.evaluate(t => window.seek(t), f / FPS);
      await p.screenshot({ path: file, type: 'jpeg', quality: 96 });
      if (++done % 120 === 0) {
        const el = (Date.now() - t0) / 1000;
        console.log(`${done}/${total}  ${(done / el).toFixed(1)} img/s  reste ~${Math.round((total - done) / (done / el))}s`);
      }
    }
    await b.close();
  }));

  console.log('Assemblage FFmpeg…');
  execFileSync('ffmpeg', ['-y', '-framerate', String(FPS), '-start_number', String(first), '-i', path.join(FRAMES_DIR, 'f_%06d.jpg'),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-r', String(FPS),
    '-movflags', '+faststart', path.join(__dirname, OUT)], { stdio: 'inherit' });
  if (!process.argv.includes('--keep')) fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
  srv.close(); console.log('OK →', OUT);
})();
