// topic/beats_b.js — B3 ten months + nameless winter (10.00–14.66), B4 January & February + Janus (14.66–25.30).
import { stage, beat, addFull } from '../style/core.js';
import { W, H, CAM_Z } from '../style/engine.js';
import { makeCanvas, rng, clamp, lerp, smooth, easeInOut, easeOut, easeIn, easeOutBack, key, mix, rgba, shade, frac, hash2 } from '../style/util.js';
import { PAL, glow } from '../style/paint.js';
import { addSticker, placeSticker, popState, peelState, smT, smJitter, drawShamseh, SM_FPS } from '../style/sticker.js';
import { FW, FH, FX0, FY0 } from '../style/scenery.js';
import { addPaper, addTaz, lazy, addChar, placeChar, timelineBase, addTimeline, TL, ramp, sm, hideLayer } from './common.js';
import { charSt } from './chars.js';
import { fitPx, inkText, goldText, textW, paperNote, photoCard, cutoutSt, makeStickerFromCanvas, windowPlace, plaqueSt } from './kit.js';
import { drawBlossom } from './deco.js';
import { sunSt, cloudSt, snowflakeSt, drawSnowflake, ribbonSt, sealSt, stampSt, plaqueTextSt, archSt, blossomBranchSt } from './deco.js';

// ============================================================================================
// B3 — «تو قدیمی‌ترین تقویمشون فقط ده تا ماه بود و زمستون اصلاً اسم نداشت!»
// 10.00 – 14.66   (winter-blue; the new-year timeline appears, starting in spring)
// ============================================================================================
{
  const MONTHS = ['مارس', 'آپریل', 'مه', 'ژوئن', 'ژوئیه', 'اوت', 'سپتامبر', 'اکتبر', 'نوامبر', 'دسامبر'];
  const noteCols = [['#bfe0f5', '#8fc3e6'], ['#c9f0d2', '#8fd6a0'], ['#ffe6a8', '#f6c45a'], ['#ffd0c2', '#f2a08a'], ['#ffe9a0', '#f2c84a'],
    ['#ffc98a', '#f29b4a'], ['#d9d4f5', '#a9a0e0'], ['#f5c6c0', '#e08a80'], ['#cfe6c0', '#9cc47e'], ['#cde3f0', '#8fb8d6']];
  const cardSt = (i) => {
    const name = MONTHS[i]; const [c0, c1] = noteCols[i];
    const Wc = 250, Hc = 250;
    const c = makeCanvas(Wc, Hc), g = c.getContext('2d');
    g.beginPath(); g.roundRect(0, 0, Wc, Hc, 26); const gr = g.createLinearGradient(0, 0, 0, Hc); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fill();
    g.lineWidth = 6; g.strokeStyle = '#2a1a0e'; g.beginPath(); g.roundRect(3, 3, Wc - 6, Hc - 6, 24); g.stroke();
    g.beginPath(); g.arc(Wc / 2, 92, 56, 0, 7); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#2a1a0e'; g.stroke();
    goldText(g, String(i + 1), Wc / 2, 96, 88, { dir: 'ltr', shadow: false, edge: '#4a2c10', top: '#fff4bc', mid: '#f6cf5a', low: '#d99425', deep: '#a8621a', rim: '#ffe9a2' });
    inkText(g, name, Wc / 2, 196, fitPx(name, Wc - 30, 50), { fill: '#2a1a0e' });
    return makeStickerFromCanvas(c, { outline: 12, blur: 20, offsetY: 10, doubleOutline: 4 });
  };
  const St = MONTHS.map((_, i) => lazy(() => cardSt(i)));
  const POS = (i) => { // two rows of five, reading right → left
    const row = i < 5 ? 0 : 1, k = i % 5; return { x: 886 - k * 186, y: 556 + row * 252 };
  };
  const bonusLabel = lazy(() => plaqueTextSt('+۲ ماه', { px: 92, W: 380, H: 150, rim: '#f6cf5a', c0: '#1f4a66', c1: '#0e2438' }));
  const qSeal = lazy(() => sealSt('؟', { r: 120, px: 150, c0: '#4a7fb5', c1: '#1f4a78', line: '#0e2a52', ink: '#e8f4ff' }));
  const snowL = lazy(() => stampSt('زمستون: بی‌اسم!', { px: 78, W: 760, H: 176, color: '#24538a' }));
  const snowSt = lazy(() => snowflakeSt(120, { color: '#f2f9ff', line: '#2f5f96' }));
  const ribbon = lazy(() => ribbonSt('تقویم رومی: از بهار شروع می‌شد', { px: 54, fill: '#fbf3df', fill2: '#e9d7ac', stroke: '#2f4a66', ink: '#1a2a3a' }));

  beat({
    id: 'b3_tenmonths', start: 10.00, end: 14.66,
    build() {
      addPaper('b3_paper', { base: '#efe6d2', seed: 23, wash: [[0, '#1c4470', 0.62], [0.45, '#4a7fb0', 0.42], [1, '#cfe2f0', 0.30]], watermark: [540, 700, 440, 0.09, 'cold'], stars: 40 });
      addTaz('b3_taz', 'cold');
      addTimeline(-150);
      for (let i = 0; i < 10; i++) { this['m' + i] = addSticker('b3_m' + i, St[i](), -60 + (i % 3) * 3, { renderOrder: 1 }); }
      this.rib = addSticker('b3_rib', ribbon(), 35, { renderOrder: 5 });
      this.snowL = addSticker('b3_snowL', snowL(), 30, { renderOrder: 3 });
      this.snowA = addSticker('b3_snowA', snowSt(), 40, { renderOrder: 4 });
      this.q = addSticker('b3_q', qSeal(), 45, { renderOrder: 4 });
      this.plus = addSticker('b3_plus', bonusLabel(), 45, { renderOrder: 5 });
      this.ch = addChar('b3_char', 'explain', 580, 10); this.ch.hc = 580;
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 4.66, u = t / D, j = smJitter(gt, 3, 1.0);
      stage.setCamera({ x: lerp(12, -10, smooth(u)) + j.dx * 0.5, y: lerp(14, -8, smooth(u)) + j.dy * 0.5, dz: lerp(0, 90, smooth(u)), zoom: lerp(1.0, 1.07, smooth(u)), roll: lerp(-0.008, 0.008, u) + j.rot * 0.3 });
      // ten month cards stick one after another
      for (let i = 0; i < 10; i++) {
        const p = POS(i); const t0 = 0.1 + i * 0.155;
        windowPlace(this['m' + i], p.x + j.dx, p.y + j.dy, t, t0, null, { scale: 0.68, rot: (hash2(i, 5, 2) - 0.5) * 0.14, seed: i + 3, rotAmp: 0.35, dur: 0.32, bounce: 0.1 });
      }
      // ribbon above the strip
      const pr = popState(t, 0.22, { dur: 0.36, seed: 6, rotAmp: 0.2 });
      if (pr) placeSticker(this.rib, 540 + j.dx, 1010 + j.dy, { scale: 0.8 * pr.sx, rot: -0.02 + pr.rot, alpha: pr.alpha * clamp((3.3 - t) / 0.2) });
      else { this.rib.mesh.visible = false; }
      // «و زمستون اصلاً اسم نداشت!» local 2.72 → the empty winter gap gets a stamp, a «؟» seal and a snowflake; a «+۲ ماه» tag pops when the gap fills later
      const tW = 2.72;
      if (t >= tW) {
        const ps = popState(t, tW + 0.22, { dur: 0.34, seed: 5, rotAmp: 0.35, bounce: 0.1 });
        if (ps) placeSticker(this.snowL, 500 + j.dx, 1170 + j.dy, { scale: 0.8 * ps.sx, rot: -0.03 + ps.rot, alpha: ps.alpha }); else this.snowL.mesh.visible = false;
        const pq = popState(t, tW + 0.58, { dur: 0.34, seed: 9, rotAmp: 0.4, bounce: 0.1 });
        if (pq) placeSticker(this.q, 880 + j.dx, 1170 + j.dy, { scale: 0.74 * pq.sx, rot: 0.14 + pq.rot, alpha: pq.alpha }); else this.q.mesh.visible = false;
        hideLayer(this.plus);
        placeSticker(this.snowA, 150 + Math.sin(t * 1.2) * 12, 1420 + Math.sin(t * 1.5) * 8, { scale: 0.62, rot: t * 0.6 + j.rot * 2, alpha: 0.95 });
      } else { for (const k of [this.snowL, this.q, this.plus, this.snowA]) { k.mesh.visible = false; k.mat.opacity = 0; } }
      placeChar(this.ch, 885, 1800, t, -0.2, { bob: 4, seed: 2, gt, scale: 0.7 });
      ctx.ov.snow = { n: 40, density: 0.65, alpha: 0.7, size: [2, 6], wind: -50, fall: 130, seed: 61 };
      ctx.ov.tint = ['#2a5a8c', 0.16, 'soft-light'];
      ctx.ov.vignette = 0.48;
    }
  });
}

// ============================================================================================
// B4 — «بعدها ژانویه و فوریه هم اضافه شدن.»  two new cards stick next to the ten-month grid
// 14.66 – 17.30   (winter blue → violet)
// ============================================================================================
{
  function makeMonth2(name, c0, c1, idx) {
    const Wc = 300, Hc = 330, c = makeCanvas(Wc, Hc), g = c.getContext('2d');
    g.beginPath(); g.roundRect(0, 0, Wc, Hc, 28); const gr = g.createLinearGradient(0, 0, 0, Hc); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fill();
    g.lineWidth = 6; g.strokeStyle = '#1a2a3a'; g.beginPath(); g.roundRect(3, 3, Wc - 6, Hc - 6, 26); g.stroke();
    g.beginPath(); g.arc(Wc / 2, 104, 58, 0, 7); g.fillStyle = '#fffaf0'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#1a2a3a'; g.stroke();
    goldText(g, idx, Wc / 2, 108, 84, { dir: 'ltr', shadow: false, edge: '#4a2c10', top: '#fff4bc', mid: '#f6cf5a', low: '#d99425', deep: '#a8621a', rim: '#ffe9a2' });
    goldText(g, name, Wc / 2, 232, fitPx(name, Wc - 30, 74), { shadow: false, edge: '#10202e' });
    return makeStickerFromCanvas(c, { outline: 13, blur: 22, offsetY: 12, doubleOutline: 4 });
  }
  const janS = lazy(() => makeMonth2('ژانویه', '#3aa0c9', '#1f6e98', '11'));
  const febS = lazy(() => makeMonth2('فوریه', '#e07a9a', '#a83a66', '12'));
  const plusL = lazy(() => plaqueTextSt('+ ۲ ماه', { px: 96, W: 420, H: 160, rim: '#f6cf5a', c0: '#4b2a82', c1: '#241040' }));
  const clockC = makeCanvas(360, 360), cg = clockC.getContext('2d');
  (() => { const g = cg; g.beginPath(); g.arc(180, 180, 150, 0, 7); const gr = g.createRadialGradient(140, 130, 20, 180, 180, 160); gr.addColorStop(0, '#fff6d8'); gr.addColorStop(1, '#e2b04a'); g.fillStyle = gr; g.fill(); g.lineWidth = 12; g.strokeStyle = '#3a2410'; g.stroke();
    g.lineWidth = 5; g.strokeStyle = '#3a2410'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(180 + Math.cos(a) * 122, 180 + Math.sin(a) * 122); g.lineTo(180 + Math.cos(a) * (i % 3 ? 106 : 96), 180 + Math.sin(a) * (i % 3 ? 106 : 96)); g.stroke(); }
    g.lineCap = 'round'; g.lineWidth = 14; g.beginPath(); g.moveTo(180, 180); g.lineTo(180, 92); g.stroke(); g.lineWidth = 10; g.beginPath(); g.moveTo(180, 180); g.lineTo(252, 212); g.stroke();
    g.beginPath(); g.arc(180, 180, 14, 0, 7); g.fillStyle = '#b03a2a'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#3a2410'; g.stroke();
    // small spring blossom and winter snowflake on the rim: the year rotates from March (spring)
    drawBlossom(g, 180 + Math.cos(-Math.PI / 2) * 0, 180 - 168 - 2, 26, 0.3, '#ffb7c8', '#d9557c');
  })();
  const clockSt = lazy(() => makeStickerFromCanvas(clockC, { outline: 13, blur: 22, offsetY: 12, doubleOutline: 4 }));

  beat({
    id: 'b4_addmonths', start: 14.66, end: 17.30,
    build() {
      addPaper('b4_paper', { base: '#efe6d2', seed: 31, wash: [[0, '#2a3a7a', 0.60], [0.5, '#5a4a9a', 0.42], [1, '#c8b0e0', 0.28]], watermark: [540, 720, 440, 0.09, 'turq'], stars: 36 });
      addTaz('b4_taz', 'turq');
      addTimeline(-150);
      this.clock = addSticker('b4_clock', clockSt(), -70, { renderOrder: 0 });
      this.jan = addSticker('b4_jan', janS(), -50, { renderOrder: 1 });
      this.feb = addSticker('b4_feb', febS(), -45, { renderOrder: 1 });
      this.plus = addSticker('b4_plus', plusL(), 30, { renderOrder: 2 });
      this.ch = addChar('b4_char', 'explain', 580, 12); this.ch.hc = 580;
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 2.64, u = t / D, j = smJitter(gt, 14, 1.0);
      stage.setCamera({ x: lerp(8, -8, smooth(u)) + j.dx * 0.5, y: lerp(8, -8, smooth(u)) + j.dy * 0.5, dz: lerp(0, 70, smooth(u)), zoom: lerp(1.0, 1.06, smooth(u)), roll: lerp(-0.006, 0.006, u) + j.rot * 0.3 });
      // the clock (old ten-month year) glows behind while the two new months stick in front
      const pc = popState(t, -0.15, { dur: 0.42, seed: 2, rotAmp: 0.1 });
      placeSticker(this.clock, 540 + j.dx, 720 + j.dy, { scale: 0.86 * pc.sx, rot: 0.05 * Math.sin(gt * 1.2) + j.rot, alpha: 0.92 * pc.alpha });
      windowPlace(this.jan, 730 + j.dx, 900 + j.dy, t, 0.02, null, { scale: 0.9, rot: 0.05, seed: 3, rotAmp: 0.3 });
      windowPlace(this.feb, 330 + j.dx, 940 + j.dy, t, 0.66, null, { scale: 0.9, rot: -0.05, seed: 5, rotAmp: 0.3 });
      windowPlace(this.plus, 540 + j.dx, 520 + j.dy, t, 1.25, null, { scale: 0.84, rot: 0.05, seed: 7, rotAmp: 0.3 });
      placeChar(this.ch, 190, 1760, t, -0.2, { bob: 4, seed: 1, gt, scale: 0.86 });
      ctx.ov.motes = { n: 34, color: '#ffe08a', speed: 0.9, seed: 22, alpha: 0.75, drift: 40 };
      ctx.ov.tint = ['#5a4a9a', 0.14, 'soft-light'];
      ctx.ov.vignette = 0.48;
    }
  });
}

// ============================================================================================
// B5 — «ژانویه اسمشو از ژانوس گرفت؛ خدای دروازه‌ها و شروع‌ها، با دو تا صورت: یکی رو به گذشته، یکی رو به آینده.»
// 17.30 – 25.30   (Roman red & gold)
// ============================================================================================
{
  const arch = lazy(() => archSt({ w: 560, h: 600, stone: '#f0d79c', stone2: '#c9924e', line: '#3a1a0a', accent: '#b03a2a' }));
  const gateGlow = lazy(() => { const c = makeCanvas(FW, FH), g = c.getContext('2d'); g.translate(-FX0, -FY0); const rg = g.createRadialGradient(540, 800, 30, 540, 800, 560); rg.addColorStop(0, 'rgba(255,226,150,0.9)'); rg.addColorStop(0.45, 'rgba(255,170,70,0.4)'); rg.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = rg; g.fillRect(FX0, FY0, FW, FH); return c; });
  const janus = lazy(() => cutoutSt('janus', 520, { outline: 14, blur: 26, offsetY: 14, doubleOutline: 5 }));
  const namePlaque = lazy(() => plaqueTextSt('ژانوس', { px: 150, W: 520, H: 200, rim: '#f6cf5a', c0: '#6a1a12', c1: '#2e0a06' }));
  const lblPast = lazy(() => ribbonSt('گذشته', { px: 66, fill: '#f3d9a0', fill2: '#d9a04a', stroke: '#3a1a0a', ink: '#3a1408', arrow: 1, arrowCol: '#8f1c16', w: 330, h: 128 }));
  const lblFuture = lazy(() => ribbonSt('آینده', { px: 66, fill: '#ffe6a8', fill2: '#f2b84a', stroke: '#3a1a0a', ink: '#3a1408', arrow: -1, arrowCol: '#c8641a', w: 330, h: 128 }));
  const starA = lazy(() => { const c = makeCanvas(160, 160), g = c.getContext('2d'); g.translate(80, 80); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 30 : 68; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = '#ffe07a'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#8a5a14'; g.lineJoin = 'round'; g.stroke(); return makeStickerFromCanvas(c, { outline: 10, blur: 16, offsetY: 8, doubleOutline: 0 }); });
  const gateLbl = lazy(() => plaqueTextSt('خدای دروازه‌ها', { px: 84, W: 620, H: 170, rim: '#f6cf5a', c0: '#7a2414', c1: '#3a0e08' }));

  beat({
    id: 'b5_janus', start: 17.30, end: 25.30,
    build() {
      addPaper('b5_paper', { base: '#f1e2c4', seed: 37, wash: [[0, '#7a1410', 0.60], [0.45, '#b03a24', 0.44], [1, '#f2b84a', 0.36]], watermark: [540, 720, 440, 0.10, 'fire'], stars: 20, starColor: '#ffe9c0' });
      addTaz('b5_taz', 'gold');
      addTimeline(-150);
      this.glow = addFull('b5_gateGlow', -120, gateGlow(), { additive: true, alpha: 0 });
      this.arch = addSticker('b5_arch', arch(), -90, { renderOrder: 0 });
      this.janus = addSticker('b5_janus', janus(), 10, { renderOrder: 3 });
      this.name = addSticker('b5_name', namePlaque(), 40, { renderOrder: 5 });
      this.gate = addSticker('b5_gateLbl', gateLbl(), 45, { renderOrder: 5 });
      this.past = addSticker('b5_past', lblPast(), 50, { renderOrder: 6 });
      this.fut = addSticker('b5_fut', lblFuture(), 50, { renderOrder: 6 });
      this.sA = addSticker('b5_sA', starA(), 60, { renderOrder: 6 }); this.sB = addSticker('b5_sB', starA(), 60, { renderOrder: 6 });
      this.ch = addChar('b5_char', 'explain', 560, 12); this.ch.hc = 560;
      this.ch2 = addChar('b5_char2', 'think', 560, 12); this.ch2.hc = 560;
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 8.0, u = t / D, j = smJitter(gt, 5, 1.0);
      stage.setCamera({ x: lerp(10, -12, smooth(u)) + j.dx * 0.5, y: lerp(10, -10, smooth(u)) + j.dy * 0.5, dz: lerp(0, 110, smooth(u)), zoom: lerp(1.0, 1.08, smooth(u)), roll: lerp(-0.006, 0.008, u) + j.rot * 0.3 });
      const pg = popState(t, -0.05, { dur: 0.46, seed: 8, rotAmp: 0.08 });
      if (pg) { placeSticker(this.arch, 540 + j.dx, 800 + j.dy, { scale: 0.8 * pg.sx, rot: pg.rot, alpha: pg.alpha }); this.glow.mat.opacity = 0.55 * pg.alpha * (0.8 + 0.2 * Math.sin(gt * 3.1)); } else { this.arch.mesh.visible = false; this.glow.mat.opacity = 0; }
      windowPlace(this.janus, 540 + j.dx, 880 + j.dy, t, 0.25, null, { scale: 0.9, rot: 0.02 + 0.02 * Math.sin(t * 1.3), seed: 9, rotAmp: 0.3, dur: 0.44 });
      windowPlace(this.name, 540 + j.dx, 1290 + j.dy, t, 0.95, null, { scale: 0.8, rot: -0.02, seed: 11, rotAmp: 0.25 });
      windowPlace(this.gate, 540 + j.dx, 520 + j.dy, t, 1.9, 4.3, { scale: 0.82, rot: 0.02, seed: 13, rotAmp: 0.2, peelDir: 1 });
      // «یکی رو به گذشته» local 4.90 → past label on the left; «یکی رو به آینده» local 6.20 → future label on the right
      const pP = popState(t, 4.82, { dur: 0.36, seed: 3, rotAmp: 0.3 });
      if (pP) placeSticker(this.past, 205 + j.dx, 1010 + j.dy, { scale: 0.8 * pP.sx, rot: 0.05 + pP.rot, alpha: pP.alpha }); else this.past.mesh.visible = false;
      const pF = popState(t, 6.15, { dur: 0.36, seed: 5, rotAmp: 0.3 });
      if (pF) placeSticker(this.fut, 875 + j.dx, 1010 + j.dy, { scale: 0.8 * pF.sx, rot: -0.05 + pF.rot, alpha: pF.alpha }); else this.fut.mesh.visible = false;
      // «با دو تا صورت» local 3.70 → two gold stars pop above each face
      const pS = popState(t, 3.70, { dur: 0.32, seed: 7, rotAmp: 0.5 });
      if (pS) { placeSticker(this.sA, 250 + Math.sin(t * 3) * 6, 640, { scale: 0.56 * pS.sx, rot: 0.3 * Math.sin(t * 2) + pS.rot, alpha: pS.alpha }); placeSticker(this.sB, 830 + Math.sin(t * 3 + 1) * 6, 640, { scale: 0.56 * pS.sx, rot: -0.3 * Math.sin(t * 2) + pS.rot, alpha: pS.alpha }); } else { this.sA.mesh.visible = false; this.sB.mesh.visible = false; }
      // narrator: explaining (left-bottom) then thinking while the two faces are named
      if (t < 4.3) { placeChar(this.ch, 190, 1750, t, -0.3, { bob: 4, seed: 1, gt, scale: 0.86 }); hideLayer(this.ch2); }
      else { hideLayer(this.ch); placeChar(this.ch2, 165, 1740, t, 4.3, { bob: 5, seed: 3, gt, scale: 0.82, rot: -0.03, showAt: 4.3 }); }
      ctx.ov.motes = { n: 46, color: '#ffe08a', speed: 1.0, seed: 21, alpha: 0.85, drift: 48 };
      ctx.ov.tint = ['#c8641a', 0.10, 'soft-light'];
      ctx.ov.vignette = 0.5;
    }
  });
}
