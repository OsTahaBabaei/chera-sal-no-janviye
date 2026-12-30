// COVER (topic file): 1080x1920 sticker-collage poster for «چرا سال نو ژانویه‌ست؟»
// Usage: node scripts/cover.mjs <out.png>
import puppeteer from 'puppeteer-core';
import path from 'path'; import fs from 'fs'; import http from 'http'; import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url)); const root = path.resolve(__dirname, '..');
const out = process.argv[2];
const html = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><style>
@font-face{font-family:'Vazirmatn';src:url('Vazirmatn-Black.woff2') format('woff2');font-weight:900;font-display:block}
body{margin:0;background:#000}canvas{display:block;width:1080px;height:1920px}
</style></head><body><canvas id="c" width="1080" height="1920"></canvas>
<script type="module">
import { drawFeather, drawCloud, glow } from './js/style/paint.js';
import { paperTexture } from './js/style/paint.js';
import { makeSticker, paperBg, drawShamseh, fullCanvasOf, drawTazhibFrame } from './js/style/sticker.js';
const c = document.getElementById('c'), g = c.getContext('2d');
await document.fonts.load('900 60px Vazirmatn'); await document.fonts.ready;
const load = (src) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.src = src; });
const [peek, smug, herm, caesar, greg] = await Promise.all([load('assets/char/05_peeking.png'), load('assets/char/10_smug.png'), load('assets/janus_herm.png'), load('assets/caesar_bust.png'), load('assets/gregory_card.jpg')]);
// background paper + wash: winter blue top → Roman red → night indigo bottom
paperTexture(g, 1080, 1920, { base: '#efe2c4', seed: 12 });
const gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, 'rgba(22,58,104,0.78)'); gr.addColorStop(0.36, 'rgba(52,104,156,0.56)'); gr.addColorStop(0.62, 'rgba(160,60,40,0.48)'); gr.addColorStop(0.84, 'rgba(84,44,120,0.55)'); gr.addColorStop(1, 'rgba(22,26,84,0.62)');
g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
g.save(); g.globalAlpha = 0.10; drawShamseh(g, 540, 880, 520, { tone: 'gold', petals: 28, lw: 4 }); g.restore();
const frame = fullCanvasOf(gg => drawTazhibFrame(gg, { tone: 'gold' }));
g.drawImage(frame, -160, -200);
const stamp = (st, cx, cy, sc, rot = 0) => { g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(sc, sc); g.drawImage(st.canvas, -st.cx, -st.cy); g.restore(); };
// stickers: calendar «ژانویه» sheet (drawn), Janus herm cut-out, Caesar bust, Gregory portrait card, narrator peeking
const janSt = makeSticker(760, 700, gg => {
  gg.beginPath(); gg.roundRect(-380, -350, 760, 700, 30); const pg = gg.createLinearGradient(0, -350, 0, 350); pg.addColorStop(0, '#fffaf0'); pg.addColorStop(1, '#f1e3c4'); gg.fillStyle = pg; gg.fill();
  gg.save(); gg.beginPath(); gg.roundRect(-380, -350, 760, 210, [30, 30, 0, 0]); gg.clip(); const hg = gg.createLinearGradient(0, -350, 0, -140); hg.addColorStop(0, '#c9382c'); hg.addColorStop(1, '#8f1c16'); gg.fillStyle = hg; gg.fill(); gg.restore();
  for (let i = 0; i < 7; i++) { const x = -300 + i * 100; gg.beginPath(); gg.roundRect(x - 20, -372, 40, 78, 20); gg.fillStyle = '#2a2a2e'; gg.fill(); gg.lineWidth = 4; gg.strokeStyle = '#0c0c10'; gg.stroke(); }
  gg.direction = 'rtl'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.font = '900 120px Vazirmatn'; gg.fillStyle = '#fff8e6'; gg.fillText('ژانویه', 0, -228);
  gg.beginPath(); gg.arc(0, 75, 190, 0, 7); gg.lineWidth = 26; gg.strokeStyle = '#c62828'; gg.stroke();
  gg.font = '900 300px Vazirmatn'; gg.lineJoin = 'round'; gg.lineWidth = 22; gg.strokeStyle = '#2a1206'; gg.strokeText('1', 0, 82);
  const tg = gg.createLinearGradient(0, -70, 0, 220); tg.addColorStop(0, '#fff4bc'); tg.addColorStop(0.3, '#f6cf5a'); tg.addColorStop(0.6, '#d99425'); tg.addColorStop(0.8, '#ffe08a'); tg.addColorStop(1, '#c9831f'); gg.fillStyle = tg; gg.fillText('1', 0, 82);
  gg.lineWidth = 6; gg.strokeStyle = '#2a1a0e'; gg.beginPath(); gg.roundRect(-377, -347, 754, 694, 28); gg.stroke();
}, { outline: 14, blur: 26, offsetY: 14, doubleOutline: 5 });
const hermSt = makeSticker(300, 348, gg => { gg.imageSmoothingEnabled = true; gg.imageSmoothingQuality = 'high'; gg.drawImage(herm, -150, -174, 300, 348); }, { outline: 13, blur: 22, offsetY: 12, doubleOutline: 4 });
const caeSt = makeSticker(250, 470, gg => { gg.imageSmoothingEnabled = true; gg.imageSmoothingQuality = 'high'; gg.drawImage(caesar, -125, -235, 250, 470); }, { outline: 13, blur: 22, offsetY: 12, doubleOutline: 4 });
const grSt = makeSticker(300, 376, gg => { gg.beginPath(); gg.roundRect(-158, -196, 316, 392, 10); gg.fillStyle = '#fbf6ea'; gg.fill(); gg.save(); gg.beginPath(); gg.rect(-146, -184, 292, 330); gg.clip(); gg.drawImage(greg, 0, 0, greg.width, greg.height, -146, -184, 292, 330); gg.restore(); }, { outline: 12, blur: 20, offsetY: 10, doubleOutline: 4 });
const peekSt = makeSticker(300, 600, gg => { gg.imageSmoothingEnabled = true; gg.imageSmoothingQuality = 'high'; gg.drawImage(peek, -150, -300, 300, 600); }, { outline: 14, blur: 26, offsetY: 14, doubleOutline: 5 });
// layout
stamp(hermSt, 235, 690, 0.78, -0.06);
stamp(caeSt, 880, 640, 0.68, 0.05);
stamp(grSt, 165, 1110, 0.72, -0.08);
stamp(janSt, 560, 1080, 0.82, 0.03);
stamp(peekSt, 845, 1560, 0.98, 0.02);
// title block: «چرا سال نو / ژانویه‌ست؟» — gold with strong ink outline
g.save(); g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
const drawTitleLine = (txt, y, px) => {
  g.font = '900 ' + px + 'px Vazirmatn'; g.lineJoin = 'round';
  const w = g.measureText(txt).width;
  g.save(); g.fillStyle = 'rgba(10,7,14,0.80)'; const rx = 540 - w / 2 - 40, ry = y - px * 0.70, rw = w + 80, rh = px * 1.40; g.beginPath(); g.roundRect(rx, ry, rw, rh, 40); g.fill(); g.lineWidth = 5; g.strokeStyle = 'rgba(249,226,154,0.9)'; g.stroke(); g.restore();
  g.save(); g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 16; g.shadowOffsetY = 8; g.strokeStyle = '#1a0f08'; g.lineWidth = px * 0.16; g.strokeText(txt, 540, y); g.shadowColor = 'transparent'; g.restore();
  g.fillStyle = '#1a0f08'; g.strokeText(txt, 540, y);
  const tg = g.createLinearGradient(0, y - px * 0.55, 0, y + px * 0.55); tg.addColorStop(0, '#fff6c4'); tg.addColorStop(0.35, '#ffd24a'); tg.addColorStop(0.62, '#e89a22'); tg.addColorStop(0.82, '#ffe08a'); tg.addColorStop(1, '#c57a1a');
  g.fillStyle = tg; g.fillText(txt, 540, y);
};
drawTitleLine('چرا سال نو', 196, 112);
drawTitleLine('ژانویه‌ست؟', 338, 140);
g.restore();
// small footer
g.save(); g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 44px Vazirmatn';
g.save(); g.fillStyle = 'rgba(10,7,14,0.80)'; g.beginPath(); g.roundRect(540-330, 1790, 660, 72, 32); g.fill(); g.strokeStyle = 'rgba(249,226,154,0.9)'; g.lineWidth = 4; g.stroke(); g.restore(); g.lineJoin = 'round'; g.strokeStyle = 'rgba(20,10,6,0.9)'; g.lineWidth = 8; g.strokeText('از مارس تا ژانویه · یک قصه‌ی تقویم', 540, 1827); g.fillStyle = '#ffe9a8'; g.fillText('از مارس تا ژانویه · یک قصه‌ی تقویم', 540, 1827); g.restore();
window.__done = true;
</script></body></html>`;
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]); if (u === '/cover.html') { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(html); return; } const f = path.join(root, 'video', u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
await new Promise(r => server.listen(0, '127.0.0.1', r)); const port = server.address().port;
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--no-sandbox', '--hide-scrollbars', '--allow-file-access-from-files'] });
const page = await browser.newPage(); await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
page.on('pageerror', e => console.log('[pageerror]', e.message.slice(0, 400)));
await page.goto(`http://127.0.0.1:${port}/cover.html`, { waitUntil: 'networkidle0' });
await page.waitForFunction('window.__done === true', { timeout: 60000 });
await page.screenshot({ path: out, type: 'png' });
console.log('cover saved', out);
await browser.close(); server.close();
