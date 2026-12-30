// topic/deco.js — painted canvas decorations for this episode (sun, clouds, blossoms, arch gate, seals, stamps, snowflakes).
// Each is a die-cut sticker built with the fixed makeSticker (outline + soft shadow).
import { makeSticker } from '../style/sticker.js';
import { makeCanvas, rng, clamp, lerp, smooth, easeOut, easeOutBack, hash2, rgba, mix } from '../style/util.js';
import { PAL, drawCloud, glow } from '../style/paint.js';
import { fitPx, inkText, goldText, textW } from './kit.js';

// ---------- sun disc ----------
export function sunSt(r = 150, opt = {}) {
  const { c0 = '#fff6d0', c1 = '#f3b53e', c2 = '#9a5716', rays = 16, ring = '#5a3410' } = opt;
  return makeSticker(r * 2 + 24, r * 2 + 24, g => {
    if (rays > 0) {
      for (let i = 0; i < rays; i++) {
        const a = i / rays * Math.PI * 2, w = 0.085;
        g.beginPath(); g.moveTo(Math.cos(a - w) * r * 0.92, Math.sin(a - w) * r * 0.92); g.lineTo(Math.cos(a) * r * 1.16, Math.sin(a) * r * 1.16); g.lineTo(Math.cos(a + w) * r * 0.92, Math.sin(a + w) * r * 0.92); g.closePath();
        g.fillStyle = i % 2 ? c1 : '#f8d36a'; g.fill(); g.lineWidth = 4; g.strokeStyle = ring; g.lineJoin = 'round'; g.stroke();
      }
    }
    const gr = g.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.1, 0, 0, r);
    gr.addColorStop(0, c0); gr.addColorStop(0.65, c1); gr.addColorStop(1, c2);
    g.beginPath(); g.arc(0, 0, r * 0.9, 0, 7); g.fillStyle = gr; g.fill(); g.lineWidth = 5; g.strokeStyle = ring; g.stroke();
    g.beginPath(); g.arc(0, 0, r * 0.72, 0, 7); g.lineWidth = 3; g.strokeStyle = 'rgba(90,42,10,0.5)'; g.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.035, 0, 7); g.fillStyle = 'rgba(110,54,12,0.55)'; g.fill(); }
  }, { outline: 14, blur: 24, offsetY: 14, doubleOutline: 5 });
}

// ---------- cloud ----------
export function cloudSt(s = 1.1, opt = {}) {
  const { color = '#fbf6ea', line = '#3a4a5e', flip = 1 } = opt;
  const W = Math.round(400 * s), H = Math.round(190 * s);
  return makeSticker(W, H, g => drawCloud(g, 0, 0, s, { color, line, flip }), { outline: 13, blur: 20, offsetY: 12 });
}

// ---------- snowflake ----------
export function drawSnowflake(g, x, y, r, opt = {}) {
  const { color = '#ffffff', lw = 6, alpha = 1 } = opt;
  g.save(); g.translate(x, y); g.globalAlpha *= alpha; g.lineCap = 'round'; g.strokeStyle = color; g.lineWidth = lw;
  for (let i = 0; i < 6; i++) {
    g.save(); g.rotate(i * Math.PI / 3);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r); g.stroke();
    for (const [f, l] of [[0.42, 0.26], [0.68, 0.2], [0.88, 0.12]]) {
      g.beginPath(); g.moveTo(0, -r * f); g.lineTo(-r * l, -r * (f + l * 0.75)); g.moveTo(0, -r * f); g.lineTo(r * l, -r * (f + l * 0.75)); g.stroke();
    }
    g.restore();
  }
  g.beginPath(); g.arc(0, 0, r * 0.1, 0, 7); g.fillStyle = color; g.fill();
  g.restore();
}
export function snowflakeSt(r = 120, opt = {}) {
  const { color = '#eaf6ff', lw = 14, line = '#2f5f96' } = opt;
  return makeSticker(r * 2.3, r * 2.3, g => {
    drawSnowflake(g, 0, 0, r, { color: line, lw: lw + 8 });
    drawSnowflake(g, 0, 0, r, { color, lw });
  }, { outline: 13, blur: 22, offsetY: 12, doubleOutline: 4 });
}

// ---------- blossom branch ----------
export function drawBlossom(g, x, y, r, rot = 0, c = '#ffb7c8', cd = '#e2678a', cc = '#ffe08a') {
  g.save(); g.translate(x, y); g.rotate(rot);
  for (let i = 0; i < 5; i++) {
    g.save(); g.rotate(i * Math.PI * 2 / 5);
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-r * 0.62, -r * 0.35, -r * 0.5, -r * 1.05, 0, -r); g.bezierCurveTo(r * 0.5, -r * 1.05, r * 0.62, -r * 0.35, 0, 0); g.closePath();
    g.fillStyle = c; g.fill(); g.lineWidth = Math.max(2, r * 0.09); g.strokeStyle = cd; g.lineJoin = 'round'; g.stroke();
    g.restore();
  }
  g.beginPath(); g.arc(0, 0, r * 0.24, 0, 7); g.fillStyle = cc; g.fill(); g.lineWidth = Math.max(2, r * 0.08); g.strokeStyle = cd; g.stroke();
  g.restore();
}
export function blossomBranchSt(W = 460, H = 340, opt = {}) {
  const { seed = 5, c = '#ffb7c8', cd = '#d9557c', leaf = '#6fae52', leafline = '#2f5a2a', bark = '#6b4426', barkline = '#2e1c0e' } = opt;
  return makeSticker(W, H, g => {
    const r = rng(seed);
    const stroke = (pts, lw) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0], pts[1]); g.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]); g.lineWidth = lw + 10; g.strokeStyle = barkline; g.stroke(); g.beginPath(); g.moveTo(pts[0], pts[1]); g.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]); g.lineWidth = lw; g.strokeStyle = bark; g.stroke(); };
    stroke([-W * 0.46, H * 0.3, -W * 0.2, -H * 0.05, 0, -H * 0.1, W * 0.34, -H * 0.3], 22);
    stroke([-W * 0.18, H * 0.06, -W * 0.1, H * 0.25, W * 0.05, H * 0.28, W * 0.2, H * 0.2], 13);
    stroke([W * 0.05, -H * 0.16, W * 0.14, -H * 0.32, W * 0.24, -H * 0.34, W * 0.3, -H * 0.42], 12);
    // leaves
    const leafD = (x, y, a, s) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 0.55, -s * 0.5, s, 0); g.quadraticCurveTo(s * 0.55, s * 0.5, 0, 0); g.closePath(); g.fillStyle = leaf; g.fill(); g.lineWidth = 4; g.strokeStyle = leafline; g.stroke(); g.beginPath(); g.moveTo(s * 0.1, 0); g.lineTo(s * 0.85, 0); g.lineWidth = 2.5; g.stroke(); g.restore(); };
    for (const [lx, ly, a, s] of [[-W * 0.3, H * 0.12, -0.5, 62], [-W * 0.06, -H * 0.12, -1.4, 56], [W * 0.16, -H * 0.24, -0.2, 58], [W * 0.3, -H * 0.12, 0.9, 50], [W * 0.1, H * 0.26, 0.5, 54], [-W * 0.04, H * 0.2, 2.4, 48], [W * 0.22, -H * 0.38, -0.9, 48]]) leafD(lx + (r() - 0.5) * 10, ly + (r() - 0.5) * 10, a, s);
    // blossoms
    for (const [bx, by, br, rot] of [[-W * 0.34, H * 0.04, 44, 0.3], [-W * 0.12, -H * 0.2, 52, 1.1], [W * 0.1, -H * 0.06, 50, 0.2], [W * 0.26, -H * 0.34, 46, 0.8], [W * 0.04, H * 0.3, 42, 0.5], [W * 0.3, -H * 0.06, 38, 1.6], [-W * 0.24, H * 0.22, 34, 0.9]]) {
      // soft ink halo for contrast then bloom
      g.beginPath(); g.arc(bx, by, br * 0.3, 0, 7); g.fillStyle = cd; g.fill();
      drawBlossom(g, bx, by, br, rot, c, cd);
    }
  }, { outline: 12, blur: 22, offsetY: 12, doubleOutline: 4 });
}

// ---------- Roman arch gate ----------
export function archSt(opt = {}) {
  const { w = 520, h = 560, stone = '#e2c48e', stone2 = '#b98b4e', line = '#3a2410', accent = '#b03a2a' } = opt;
  return makeSticker(w, h, g => {
    const hw = w / 2, hh = h / 2;
    const colW = w * 0.16, entH = h * 0.16, baseH = h * 0.06;
    // wall slab
    g.beginPath(); g.rect(-hw, -hh + entH * 0.9, w, h - entH * 0.9); g.closePath();
    const wg = g.createLinearGradient(0, -hh, 0, hh); wg.addColorStop(0, stone); wg.addColorStop(1, stone2);
    g.fillStyle = wg; g.fill(); g.lineWidth = 6; g.strokeStyle = line; g.lineJoin = 'round'; g.stroke();
    // stone blocks
    g.save(); g.beginPath(); g.rect(-hw, -hh + entH * 0.9, w, h - entH * 0.9); g.clip();
    g.strokeStyle = 'rgba(90,60,25,0.35)'; g.lineWidth = 3;
    for (let y = -hh + entH * 1.6; y < hh; y += h * 0.09) { g.beginPath(); g.moveTo(-hw, y); g.lineTo(hw, y); g.stroke(); }
    for (let i = 0; i < 5; i++) { const y = -hh + entH * 1.6 + i * h * 0.09; for (let x = -hw + (i % 2) * 40; x < hw; x += 88) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h * 0.09); g.stroke(); } }
    g.restore();
    // opening: arch (rect + semicircle)
    const ow = w * 0.42, oh = h * 0.62, oy = hh - baseH; const top = oy - oh;
    g.beginPath(); g.moveTo(-ow / 2, oy); g.lineTo(-ow / 2, top + ow / 2); g.arc(0, top + ow / 2, ow / 2, Math.PI, 0); g.lineTo(ow / 2, oy); g.closePath();
    const og = g.createLinearGradient(0, top, 0, oy); og.addColorStop(0, '#2a1208'); og.addColorStop(0.55, '#6a3418'); og.addColorStop(1, '#c9831f');
    g.fillStyle = og; g.fill(); g.lineWidth = 8; g.strokeStyle = line; g.stroke();
    // voussoirs around the arch
    g.save(); g.lineWidth = 4; g.strokeStyle = 'rgba(60,34,10,0.75)';
    for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI; const r0 = ow / 2 + 6, r1 = ow / 2 + 46; g.beginPath(); g.moveTo(Math.cos(a) * r0, top + ow / 2 + Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, top + ow / 2 + Math.sin(a) * r1); g.stroke(); }
    g.beginPath(); g.arc(0, top + ow / 2, ow / 2 + 46, Math.PI, 0); g.stroke(); g.restore();
    // keystone
    g.beginPath(); g.moveTo(-26, top - 46); g.lineTo(26, top - 46); g.lineTo(36, top - 2); g.lineTo(-36, top - 2); g.closePath(); g.fillStyle = accent; g.fill(); g.lineWidth = 5; g.strokeStyle = line; g.stroke();
    // columns
    for (const sx of [-1, 1]) {
      const cx = sx * (ow / 2 + 44);
      g.beginPath(); g.rect(cx - colW / 2, top + ow / 2 - 10, colW, oy - (top + ow / 2 - 10)); g.fillStyle = '#efd9a8'; g.fill(); g.lineWidth = 5; g.strokeStyle = line; g.stroke();
      g.strokeStyle = 'rgba(90,60,25,0.5)'; g.lineWidth = 3; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(cx + k * colW * 0.22, top + ow / 2 + 2); g.lineTo(cx + k * colW * 0.22, oy - 6); g.stroke(); }
      g.beginPath(); g.rect(cx - colW / 2 - 8, top + ow / 2 - 24, colW + 16, 22); g.fillStyle = accent; g.fill(); g.lineWidth = 4; g.strokeStyle = line; g.stroke();
      g.beginPath(); g.rect(cx - colW / 2 - 10, oy - 22, colW + 20, 22); g.fillStyle = accent; g.fill(); g.stroke();
    }
    // entablature / pediment top
    g.beginPath(); g.moveTo(-hw + 6, -hh + entH * 0.9); g.lineTo(-hw + 6, -hh + 20); g.lineTo(hw - 6, -hh + 20); g.lineTo(hw - 6, -hh + entH * 0.9); g.closePath(); g.fillStyle = stone; g.fill(); g.lineWidth = 6; g.strokeStyle = line; g.stroke();
    g.fillStyle = accent; g.fillRect(-hw + 14, -hh + entH * 0.9 - 18, w - 28, 16); g.strokeRect(-hw + 14, -hh + entH * 0.9 - 18, w - 28, 16);
    // pediment triangle
    g.beginPath(); g.moveTo(-hw + 14, -hh + 20); g.lineTo(0, -hh - 4); g.lineTo(hw - 14, -hh + 20); g.closePath(); g.fillStyle = '#f3dcab'; g.fill(); g.lineWidth = 6; g.strokeStyle = line; g.stroke();
    g.beginPath(); g.arc(0, -hh + 8, 16, 0, 7); g.fillStyle = '#d8a640'; g.fill(); g.lineWidth = 4; g.strokeStyle = line; g.stroke();
  }, { outline: 13, blur: 24, offsetY: 12, doubleOutline: 4 });
}

// ---------- ribbon label / arrow banner ----------
export function ribbonSt(text, opt = {}) {
  const { px = 74, fill = '#fbf3df', fill2 = '#e9d7ac', stroke = '#5a3410', ink = '#2a1a0e', arrow = 0, w = null, h = null, dir = 'rtl', arrowCol = '#b03a2a', weight = 900 } = opt;
  const tw = textW(text, px, weight);
  const aw = arrow ? px * 1.25 : 0;
  const W = w ?? Math.round(tw + aw + px * 1.1); const H = h ?? Math.round(px * 1.62);
  return makeSticker(W, H, g => {
    // pointed banner ends
    const hw = W / 2, hh = H / 2, notch = H * 0.28;
    g.beginPath(); g.moveTo(-hw + notch, -hh); g.lineTo(hw - notch, -hh); g.lineTo(hw, 0); g.lineTo(hw - notch, hh); g.lineTo(-hw + notch, hh); g.lineTo(-hw, 0); g.closePath();
    const gr = g.createLinearGradient(0, -hh, 0, hh); gr.addColorStop(0, fill); gr.addColorStop(1, fill2);
    g.fillStyle = gr; g.fill(); g.lineWidth = 5; g.strokeStyle = stroke; g.lineJoin = 'round'; g.stroke();
    // folded ends
    g.beginPath(); g.moveTo(-hw + notch, -hh); g.lineTo(-hw + notch + 16, -hh + 12); g.lineTo(-hw + notch + 16, hh - 12); g.lineTo(-hw + notch, hh); g.closePath(); g.fillStyle = 'rgba(90,52,16,0.18)'; g.fill();
    g.beginPath(); g.moveTo(hw - notch, -hh); g.lineTo(hw - notch - 16, -hh + 12); g.lineTo(hw - notch - 16, hh - 12); g.lineTo(hw - notch, hh); g.closePath(); g.fill();
    // text + arrow (arrow sits on the left for RTL text)
    const tx = arrow ? (arrow > 0 ? -aw / 2 : aw / 2) : 0; // arrow>0: arrow on left side of the text (pointing left)
    inkText(g, text, tx, 2, px, { fill: ink, dir });
    if (arrow) {
      const ax = arrow > 0 ? tx - tw / 2 - aw * 0.62 : tx + tw / 2 + aw * 0.62, ay = 0, s = hh * 0.52, d = arrow > 0 ? -1 : 1;
      g.beginPath(); g.moveTo(ax + d * s * 1.0, ay); g.lineTo(ax - d * s * 0.15, ay - s); g.lineTo(ax - d * s * 0.15, ay - s * 0.34); g.lineTo(ax - d * s * 1.05, ay - s * 0.34); g.lineTo(ax - d * s * 1.05, ay + s * 0.34); g.lineTo(ax - d * s * 0.15, ay + s * 0.34); g.lineTo(ax - d * s * 0.15, ay + s); g.closePath();
      g.fillStyle = arrowCol; g.fill(); g.lineWidth = 4; g.strokeStyle = stroke; g.lineJoin = 'round'; g.stroke();
    }
  }, { outline: 12, blur: 20, offsetY: 10, doubleOutline: 4 });
}

// ---------- wax seal ----------
export function sealSt(text, opt = {}) {
  const { r = 110, px = 56, c0 = '#d24a3a', c1 = '#8f1c16', line = '#4a0d0a', ink = '#ffe9a8' } = opt;
  return makeSticker(r * 2.5, r * 2.5, g => {
    // scalloped wax blob
    g.beginPath();
    for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2; const rr = r * (1.0 + 0.07 * Math.sin(a * 9 + 1) + 0.04 * Math.sin(a * 17)); const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.closePath();
    const gr = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r * 1.1); gr.addColorStop(0, c0); gr.addColorStop(0.7, c1); gr.addColorStop(1, '#5a0f0c');
    g.fillStyle = gr; g.fill(); g.lineWidth = 6; g.strokeStyle = line; g.stroke();
    g.beginPath(); g.arc(0, 0, r * 0.74, 0, 7); g.lineWidth = 5; g.strokeStyle = 'rgba(255,220,170,0.55)'; g.stroke();
    g.beginPath(); g.arc(0, 0, r * 0.68, 0, 7); g.lineWidth = 3; g.strokeStyle = 'rgba(60,8,6,0.6)'; g.stroke();
    if (text) inkText(g, text, 0, 2, fitPx(text, r * 1.24, px), { fill: ink });
    else { // check mark
      g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-r * 0.34, 0); g.lineTo(-r * 0.08, r * 0.28); g.lineTo(r * 0.4, -r * 0.3); g.lineWidth = r * 0.2; g.strokeStyle = ink; g.stroke();
    }
  }, { outline: 12, blur: 22, offsetY: 12, doubleOutline: 4 });
}

// ---------- rubber stamp ----------
export function stampSt(text, opt = {}) {
  const { px = 92, color = '#c62828', W = 520, H = 190 } = opt;
  return makeSticker(W, H, g => {
    const p = fitPx(text, W - 90, px);
    g.beginPath(); g.roundRect(-W / 2 + 8, -H / 2 + 8, W - 16, H - 16, 22); g.lineWidth = 11; g.strokeStyle = color; g.stroke();
    g.beginPath(); g.roundRect(-W / 2 + 24, -H / 2 + 24, W - 48, H - 48, 12); g.lineWidth = 3.5; g.strokeStyle = color; g.stroke();
    inkText(g, text, 0, 3, p, { fill: color });
  }, { outline: 10, blur: 16, offsetY: 8, doubleOutline: 0, shadow: 'rgba(20,12,6,0.3)' });
}

// ---------- big gold number plaque (engraved gold text on dark lacquer plate) ----------
export function plaqueTextSt(text, opt = {}) {
  const { px = 120, W = 560, H = 200, rim = '#e9b847', c0 = '#3a2410', c1 = '#1c0f06', shadow = true, sub = null } = opt;
  return makeSticker(W, H, g => {
    g.beginPath(); g.roundRect(-W / 2, -H / 2, W, H, Math.min(48, H * 0.3));
    const gr = g.createLinearGradient(0, -H / 2, 0, H / 2); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
    g.fillStyle = gr; g.fill(); g.lineWidth = 6; g.strokeStyle = rim; g.stroke();
    g.beginPath(); g.roundRect(-W / 2 + 12, -H / 2 + 12, W - 24, H - 24, Math.min(38, H * 0.24)); g.lineWidth = 2.5; g.strokeStyle = 'rgba(255,226,150,0.5)'; g.stroke();
    const p = fitPx(text, W - 90, px);
    goldText(g, text, 0, sub ? -H * 0.06 : 2, p, { shadow });
    if (sub) inkText(g, sub, 0, H * 0.3, Math.round(p * 0.36), { fill: '#ffe9a8' });
  }, { outline: 12, blur: 22, offsetY: 12, doubleOutline: 4 });
}
