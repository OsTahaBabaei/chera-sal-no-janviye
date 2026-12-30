// debug probe: node scripts/probe.mjs <t> <layerId...>
import puppeteer from 'puppeteer-core';
import path from 'path'; import fs from 'fs'; import http from 'http'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]); const f = path.join(root, 'video', u === '/' ? 'index.html' : u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-gl=angle', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--no-sandbox', '--allow-file-access-from-files'] });
const page = await browser.newPage(); await page.setViewport({ width: 1080, height: 1920 });
await page.goto(`http://127.0.0.1:${server.address().port}/index.html`, { waitUntil: 'networkidle0' });
await page.waitForFunction('window.__ready===true', { timeout: 60000 });
const t = parseFloat(process.argv[2]); const ids = process.argv.slice(3);
const out = await page.evaluate((tt, ids) => { const p = window.DirectorTimeline.setTime(tt); const st = window.__stage; const o = {}; for (const L of st.layers) { if (!ids.length || ids.includes(L.id)) o[L.id] = { vis: L.mesh.visible, op: +L.mat.opacity.toFixed(3), x: +L.mesh.position.x.toFixed(1), y: +L.mesh.position.y.toFixed(1), sx: +L.mesh.scale.x.toFixed(3), z: L.z, w: L.canvas.width, h: L.canvas.height }; } return o; }, t, ids);
console.log(JSON.stringify(out, null, 1));
await browser.close(); server.close();
