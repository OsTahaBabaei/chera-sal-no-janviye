// topic/kit.js — this video's sticker builders (photo cards, plaques, calendar sheets) + small placement helpers.
// Everything is turned into a die-cut sticker with the fixed makeSticker (white outline + soft shadow) from style/sticker.js.
import { makeSticker, placeSticker, popState, peelState } from '../style/sticker.js';
import { makeCanvas, rng, clamp, lerp, smooth, easeOut, easeOutBack, hash2 } from '../style/util.js';
import { img } from './assets.js';

// ---------- text helpers ----------
const _mc = makeCanvas(8, 8).getContext('2d');
export function fitPx(txt, maxW, px, weight = 900) { _mc.font = `${weight} ${px}px Vazirmatn`; const w = _mc.measureText(txt).width; return w <= maxW ? px : Math.floor(px * maxW / w); }
export function textW(txt, px, weight = 900) { _mc.font = `${weight} ${px}px Vazirmatn`; return _mc.measureText(txt).width; }
export function inkText(g, txt, x, y, px, opt = {}) {
  const { fill = '#1a120e', stroke = '#fffdf6', sw = 0, weight = 900, align = 'center', base = 'middle', dir = 'rtl' } = opt;
  g.save(); g.direction = dir; g.textAlign = align; g.textBaseline = base; g.font = `${weight} ${px}px Vazirmatn`; g.lineJoin = 'round';
  if (sw > 0) { g.lineWidth = sw; g.strokeStyle = stroke; g.strokeText(txt, x, y); }
  g.fillStyle = fill; g.fillText(txt, x, y); g.restore();
}
export function goldText(g, txt, x, y, px, opt = {}) {
  const { dir = 'rtl', align = 'center', shadow = true, edge = '#2a1206', top = '#fff4bc', mid = '#f6cf5a', low = '#d99425', deep = '#a8621a', rim = '#ffe9a2' } = opt;
  g.save(); g.direction = dir; g.textAlign = align; g.textBaseline = 'middle'; g.font = `900 ${px}px Vazirmatn`; g.lineJoin = 'round';
  if (shadow) { g.save(); g.shadowColor = 'rgba(8,3,1,0.6)'; g.shadowBlur = px * 0.08; g.shadowOffsetY = px * 0.045; g.fillStyle = edge; g.strokeStyle = edge; g.lineWidth = px * 0.10; g.strokeText(txt, x, y); g.fillText(txt, x, y); g.restore(); }
  g.lineWidth = px * 0.055; g.strokeStyle = edge; g.strokeText(txt, x, y);
  const top_ = y - px * 0.56, bot_ = y + px * 0.56;
  const gr = g.createLinearGradient(0, top_, 0, bot_);
  gr.addColorStop(0, top); gr.addColorStop(0.22, mid); gr.addColorStop(0.45, low); gr.addColorStop(0.58, deep); gr.addColorStop(0.74, '#f2bf45'); gr.addColorStop(0.9, rim); gr.addColorStop(1, '#c9831f');
  g.fillStyle = gr; g.fillText(txt, x, y);
  g.restore();
}
// gold plaque strip (rounded, dark ink fill + gold rim) — reads like an engraved plate
export function plaqueSt(W, H, draw, opt = {}) {
  return makeSticker(W, H, g => {
    g.beginPath(); g.roundRect(-W / 2, -H / 2, W, H, opt.r ?? Math.min(46, H * 0.32));
    const gr = g.createLinearGradient(0, -H / 2, 0, H / 2);
    gr.addColorStop(0, opt.c0 || '#3a2410'); gr.addColorStop(1, opt.c1 || '#1c0f06');
    g.fillStyle = gr; g.fill();
    g.lineWidth = 5; g.strokeStyle = opt.rim || '#e9b847'; g.stroke();
    g.beginPath(); g.roundRect(-W / 2 + 10, -H / 2 + 10, W - 20, H - 20, opt.r ? opt.r - 8 : Math.min(38, H * 0.26));
    g.lineWidth = 2; g.strokeStyle = 'rgba(255,226,150,0.45)'; g.stroke();
    draw(g);
  }, { outline: opt.outline ?? 12, blur: opt.blur ?? 20, offsetY: opt.offsetY ?? 12, doubleOutline: 0 });
}

// ---------- paper notes (colored torn notes used in the hook / 10-month beat) ----------
export function paperNote(w, h, opt = {}) {
  const { fill = '#fbf3df', line = 'rgba(120,90,50,0.25)', torn = false, seed = 1, r = 14 } = opt;
  return makeSticker(w, h, g => {
    g.beginPath();
    if (torn) {
      const rr = rng(seed); const n = 14;
      g.moveTo(-w / 2 + r, -h / 2);
      for (let i = 1; i <= n; i++) g.lineTo(-w / 2 + (i / n) * w, -h / 2 + (i % 2 ? 6 : -4) * (0.6 + rr() * 0.6));
      g.lineTo(w / 2, -h / 2 + r); g.lineTo(w / 2, h / 2 - r); g.lineTo(w / 2 - r, h / 2);
      for (let i = n - 1; i >= 0; i--) g.lineTo(-w / 2 + (i / n) * w, h / 2 + (i % 2 ? -6 : 4) * (0.6 + rr() * 0.6));
      g.closePath();
    } else g.roundRect(-w / 2, -h / 2, w, h, r);
    const gr = g.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, fill); gr.addColorStop(1, opt.fill2 || fill);
    g.fillStyle = gr; g.fill();
    g.lineWidth = opt.lw ?? 4; g.strokeStyle = opt.stroke || line; g.stroke();
    if (opt.rules) { g.strokeStyle = line; g.lineWidth = 2; for (let y = -h / 2 + 46; y < h / 2 - 20; y += opt.rules) { g.beginPath(); g.moveTo(-w / 2 + 20, y); g.lineTo(w / 2 - 20, y); g.stroke(); } }
    if (opt.tape) { // washi tape strip across the top edge
      g.save(); g.translate(0, -h / 2 + 2); g.rotate(opt.tapeRot ?? -0.05); g.fillStyle = opt.tape; g.globalAlpha = 0.85; g.fillRect(-w * 0.2, -15, w * 0.4, 30); g.restore();
    }
  }, { outline: opt.outline ?? 10, blur: opt.blur ?? 18, offsetY: opt.offsetY ?? 10, doubleOutline: opt.doubleOutline ?? 0 });
}

// ---------- photo cards: a real photo trimmed into a paper card with a white mat, torn-paper caption strip, tape ----------
// imgKey: asset key; w,h: card size in design px (image area), caption: optional text under the photo
export function photoCard(imgKey, w, h, opt = {}) {
  const { mat = 16, caption = '', capH = caption ? 74 : 0, capColor = '#fbf3df', seed = 1, fit = 'cover', tone = null, tape = null } = opt;
  const W = w + mat * 2, H = h + mat * 2 + capH;
  const src = img(imgKey);
  return makeSticker(W, H, g => {
    g.save();
    g.shadowColor = 'rgba(20,12,6,0.35)'; g.shadowBlur = 8; g.shadowOffsetY = 3;
    g.fillStyle = '#fbf6ea'; g.beginPath(); g.roundRect(-W / 2, -H / 2, W, H, 8); g.fill();
    g.restore();
    // photo area
    g.save(); g.beginPath(); g.rect(-W / 2 + mat, -H / 2 + mat, w, h); g.clip();
    const sc = fit === 'cover' ? Math.max(w / src.width, h / src.height) : Math.min(w / src.width, h / src.height);
    const dw = src.width * sc, dh = src.height * sc;
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(src, -W / 2 + mat + (w - dw) / 2, -H / 2 + mat + (h - dh) / 2, dw, dh);
    if (tone) { g.globalCompositeOperation = 'soft-light'; g.fillStyle = tone; g.fillRect(-W / 2 + mat, -H / 2 + mat, w, h); }
    g.restore();
    g.lineWidth = 1.5; g.strokeStyle = 'rgba(80,60,30,0.35)'; g.strokeRect(-W / 2 + mat, -H / 2 + mat, w, h);
    if (caption) {
      const cy = H / 2 - capH / 2;
      const px = fitPx(caption, W - 28, Math.min(52, capH * 0.62));
      inkText(g, caption, 0, cy + 2, px, { fill: '#2a1a0e' });
      g.strokeStyle = 'rgba(143,95,23,0.5)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-W / 2 + 26, cy + capH / 2 - 12); g.lineTo(W / 2 - 26, cy + capH / 2 - 12); g.stroke();
    }
    if (tape) { g.save(); g.translate(0, -H / 2 + 4); g.rotate(opt.tapeRot ?? 0.04); g.globalAlpha = 0.88; g.fillStyle = tape; g.fillRect(-W * 0.17, -16, W * 0.34, 32); g.globalAlpha = 1; g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 2; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * W * 0.05 - 10, -16); g.lineTo(i * W * 0.05 + 10, 16); g.stroke(); } g.restore(); }
  }, { outline: 12, blur: 22, offsetY: 12, doubleOutline: 4 });
}
// a cut-out photo sticker (transparent PNG with outline) — e.g. Janus herm, Caesar bust
export function cutoutSt(imgKey, w, opt = {}) {
  const src = img(imgKey); const h = Math.round(w * src.height / src.width);
  return makeSticker(w, h, g => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(src, -w / 2, -h / 2, w, h); }, { outline: opt.outline ?? 12, blur: opt.blur ?? 22, offsetY: opt.offsetY ?? 12, doubleOutline: opt.doubleOutline ?? 4 });
}

// wrap an already-painted content canvas (W×H, anchor at centre) as a die-cut sticker
export function makeStickerFromCanvas(canvas, opt = {}) {
  const W = canvas.width, H = canvas.height;
  const o = { outline: 12, blur: 22, offsetY: 12, doubleOutline: 4, ...(typeof opt === 'number' ? { outline: opt } : opt) };
  return makeSticker(W, H, g => g.drawImage(canvas, -W / 2, -H / 2), o);
}

// ---------- placement helper: apply pop/peel state to a placed sticker ----------
// returns the pop state (or null when still hidden)
export function popPlace(L, x, y, t, t0, pos = {}) {
  const pop = popState(t, t0, { dur: pos.dur ?? 0.38, seed: pos.seed ?? 1, rotAmp: pos.rotAmp ?? 0.16, bounce: pos.bounce ?? 0.07 });
  if (!pop) { L.mesh.visible = false; L.mat.opacity = 0; L.vis = false; return null; }
  placeSticker(L, x, y, { scale: (pos.scale ?? 1) * pop.sx, rot: (pos.rot ?? 0) + pop.rot, alpha: (pos.alpha ?? 1) * pop.alpha });
  return pop;
}
// place a sticker that pops in at t0, stays while visible, and peels off at t1 (all local beat times).
// popDur lets the pop finish slightly before you call it; peel brings rotation/scale lift.
export function windowPlace(L, x, y, t, t0, t1, pos = {}) {
  if (t < t0) { L.mesh.visible = false; L.mat.opacity = 0; L.vis = false; return 0; }
  const pop = popState(t, t0, { dur: pos.dur ?? 0.38, seed: pos.seed ?? 1, rotAmp: pos.rotAmp ?? 0.16, bounce: pos.bounce ?? 0.07 });
  if (!pop) { L.mesh.visible = false; L.mat.opacity = 0; L.vis = false; return 0; }
  const pe = t1 != null ? peelState(t, t1, { dur: pos.peelDur ?? 0.28, dir: pos.peelDir ?? 1 }) : null;
  const peA = pe ? pe.alpha : 1;
  if (peA <= 0.01) { L.mesh.visible = false; L.mat.opacity = 0; L.vis = false; return 0; }
  const sc = (pos.scale ?? 1) * pop.sx * (pe ? pe.scale : 1);
  const rot = (pos.rot ?? 0) + pop.rot + (pe ? pe.rot : 0);
  placeSticker(L, x, y + (pe ? pe.dy : 0), { scale: sc, rot, alpha: (pos.alpha ?? 1) * pop.alpha * peA });
  return peA;
}
