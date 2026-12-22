// Usage: node render.js <scene.html> <seconds> <out.mp4> [frame,frame,...]
// With a frame list it saves preview JPGs instead of a video. ANG=<radians> sets the statue's facing angle.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const [scene, dur, out, list] = process.argv.slice(2), FPS = 30, N = Math.round(FPS * dur);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg' };
(async () => {
  const srv = http.createServer((q, s) => {
    const f = path.join(__dirname, path.normalize(decodeURIComponent(q.url.split('?')[0])));
    fs.readFile(f, (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); s.end(d); });
  }).listen(0, '127.0.0.1');
  await new Promise(r => srv.once('listening', r));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async () => {
    const p = await b.newPage(); p.on('pageerror', e => console.error(e.message));
    await p.goto(`http://127.0.0.1:${srv.address().port}/${scene}?a=${process.env.ANG || 0}&${process.env.OPT || ""}`);
    await p.waitForFunction('window.ready', null, { timeout: 90000 }); if (process.env.OPT) console.log(await p.evaluate("JSON.stringify(window.info||{})")); return p;
  };
  const shot = async (p, i) => Buffer.from((await p.evaluate(t => window.frame(t), i / FPS)).split(',')[1], 'base64');
  if (list) { const p = await open(); for (const i of list.split(',').map(Number)) fs.writeFileSync(`preview-${i}.jpg`, await shot(p, i)); }
  else {
    const pages = await Promise.all([open(), open(), open()]), frames = []; let n = 0;
    await Promise.all(pages.map(async p => { while (n < N) { const i = n++; frames[i] = await shot(p, i); } }));
    const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (const f of frames) if (!ff.stdin.write(f)) await new Promise(r => ff.stdin.once('drain', r));
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
