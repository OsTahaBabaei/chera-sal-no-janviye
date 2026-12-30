// topic/common.js — helpers shared by all beats of this episode (paper/tazhib layers, timeline widget, character placement).
import { stage, addFull } from '../style/core.js';
import { W, H, CAM_Z } from '../style/engine.js';
import { makeCanvas, rng, clamp, lerp, smooth, easeOut, hash2 } from '../style/util.js';
import { paperBg, drawTazhibFrame, fullCanvasOf, addSticker, placeSticker, popState, smJitter, drawShamseh } from '../style/sticker.js';
import { FW, FH, FX0, FY0 } from '../style/scenery.js';
import { charSt, CHAR_H } from './chars.js';
import { inkText, textW, fitPx } from './kit.js';

// paper layer (aged paper + colour wash + optional shamseh watermark / stars)
export function addPaper(id, opt = {}) {
  return addFull(id, opt.z ?? -250, fullCanvasOf(g => paperBg(g, { base: opt.base || '#efe2c4', seed: opt.seed ?? 11, wash: opt.wash, watermark: opt.watermark || null, stars: opt.stars || 0, starSeed: opt.starSeed ?? 3, starColor: opt.starColor || '#fff3cf' })));
}
export function tazCanvas(tone = 'gold') { return fullCanvasOf(g => drawTazhibFrame(g, { tone })); }
export function addTaz(id, tone, z = -180) { return addFull(id, z, tazCanvas(tone)); }

// lazy sticker memo (stickers with text are built on first use, i.e. after fonts are ready)
export function lazy(fn) { let v = null; return () => (v || (v = fn())); }

// character layer (narrator PNG -> sticker). Returns the layer.
export function addChar(id, key, Hc = 640, z = 0) { const L = addSticker(id, charSt(key, Hc), z, { renderOrder: 6 }); L.hc = Hc; return L; }
// place character by anchor x and bottom y (design px) with optional pop-in.
// hideFrom / showAt solve the popState quirk (it returns a state for any t >= t0): the sticker stays hidden until showAt.
export function placeChar(L, x, yBottom, t, t0 = -0.3, opt = {}) {
  const { bob = 4, seed = 1, gt = 0, alpha = 1, xOff = 0, scale = 1, showAt = null } = opt;
  if (showAt != null && t < showAt) { L.mesh.visible = false; L.mat.opacity = 0; L.vis = false; return null; }
  const y = yBottom - (L.hc || L.st.H) / 2;
  const pop = popState(t, t0, { dur: opt.dur ?? 0.4, seed, rotAmp: opt.rotAmp ?? 0.1, bounce: 0.05 });
  if (!pop) { L.mesh.visible = false; L.mat.opacity = 0; return null; }
  const b = Math.sin(gt * 2.1 + seed) * bob;
  placeSticker(L, x + xOff, y + b, { scale: scale * pop.sx, rot: (opt.rot ?? 0) + pop.rot, alpha: alpha * pop.alpha });
  return pop;
}
export function hideLayer(L) { if (L) { L.mesh.visible = false; L.mat.opacity = 0; L.vis = false; } }

// ---------- timeline strip (top of B5..B9): 153 ق.م ← 45 ق.م ← 1582 ← 1752 (right → left reading order) ----------
export const TL = { y: 306, xs: [884, 656, 428, 200], labels: ['153 ق.م', '45 ق.م', '1582', '1752'] };
export const timelineBase = lazy(() => {
  const c = makeCanvas(FW, FH), g = c.getContext('2d'); g.translate(-FX0, -FY0);
  const y = TL.y;
  // soft paper ribbon behind the strip for legibility
  g.save(); g.fillStyle = 'rgba(246,236,208,0.80)'; g.beginPath(); g.roundRect(92, y - 78, 896, 170, 44); g.fill(); g.lineWidth = 4; g.strokeStyle = '#b8862c'; g.stroke();
  g.beginPath(); g.roundRect(102, y - 68, 876, 150, 36); g.lineWidth = 2; g.strokeStyle = 'rgba(143,95,23,0.55)'; g.stroke(); g.restore();
  // line
  g.save(); g.lineCap = 'round';
  g.beginPath(); g.moveTo(948, y); g.lineTo(136, y); g.lineWidth = 12; g.strokeStyle = '#3a2410'; g.stroke();
  g.beginPath(); g.moveTo(948, y); g.lineTo(136, y); g.lineWidth = 7; g.strokeStyle = '#e2b04a'; g.stroke();
  // arrow heads pointing left (direction of the story)
  for (let i = 0; i < 3; i++) {
    const ax = (TL.xs[i] + TL.xs[i + 1]) / 2 + 26;
    g.beginPath(); g.moveTo(ax - 22, y); g.lineTo(ax + 14, y - 15); g.lineTo(ax + 14, y + 15); g.closePath(); g.fillStyle = '#3a2410'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#3a2410'; g.stroke();
    g.beginPath(); g.moveTo(ax - 17, y); g.lineTo(ax + 10, y - 9); g.lineTo(ax + 10, y + 9); g.closePath(); g.fillStyle = '#f2c45a'; g.fill();
  }
  g.restore();
  // nodes + muted labels below the line
  TL.xs.forEach((x, i) => {
    g.beginPath(); g.arc(x, y, 21, 0, 7); g.fillStyle = '#fbf3df'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#b8862c'; g.stroke();
    g.beginPath(); g.arc(x, y, 7, 0, 7); g.fillStyle = '#b03a2a'; g.fill();
    const px = i === 0 ? 40 : 44; const txt = TL.labels[i];
    inkText(g, txt, x, y + 48, px, { fill: '#4a2c10' });
  });
  return c;
});
export function addTimeline(z = -150) { return addFull('timeline', z, timelineBase()); }
// gold badge that pops on the active node
export function badgeSt(label) {
  const w = Math.max(150, Math.round(textW(label, 62) + 74)), h = 86;
  return lazy(() => null); // placeholder never used; badges are built by kit.plaqueTextSt
}
// generic counter: fades a sticker in with a small overshoot at t0 and out (fade) at t1
export function showWindow(t, t0, t1, fin = 0.18, fout = 0.18) {
  if (t < t0 || t > t1 + fout) return 0;
  const a = clamp((t - t0) / fin), b = clamp((t1 + fout - t) / fout);
  return Math.min(a, b);
}

// stop-motion jitter shortcut
export function sm(gt, seed = 1, amp = 1) { return smJitter(gt, seed, amp); }

// smooth-step window: 0 → 1 between a and b
export const ramp = (t, a, b) => smooth(clamp((t - a) / Math.max(1e-6, b - a)));
