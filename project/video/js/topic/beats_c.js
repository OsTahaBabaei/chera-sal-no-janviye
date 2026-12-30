// topic/beats_c.js — B6 153 BC (25.30–33.56), B7 Caesar 45 BC (33.56–38.78), B8 25 March / medieval (38.78–45.00),
// B9 1582 Gregory (45.00–50.66), B10 England 1752 (50.66–54.70), B11 night finale + loop (54.70–58.98).
import { stage, beat, addFull } from '../style/core.js';
import { W, H, CAM_Z } from '../style/engine.js';
import { makeCanvas, rng, clamp, lerp, smooth, easeInOut, easeOut, easeIn, easeOutBack, key, mix, rgba, shade, frac, hash2 } from '../style/util.js';
import { PAL, glow, drawCloud } from '../style/paint.js';
import { addSticker, placeSticker, popState, peelState, smT, smJitter, drawShamseh, SM_FPS, drawGoldText } from '../style/sticker.js';
import { FW, FH, FX0, FY0 } from '../style/scenery.js';
import { addPaper, addTaz, lazy, addChar, placeChar, timelineBase, addTimeline, TL, ramp, sm, hideLayer } from './common.js';
import { charSt } from './chars.js';
import { fitPx, inkText, goldText, textW, paperNote, photoCard, cutoutSt, makeStickerFromCanvas, windowPlace } from './kit.js';
import { sunSt, cloudSt, snowflakeSt, ribbonSt, sealSt, stampSt, plaqueTextSt, blossomBranchSt, drawBlossom } from './deco.js';

// timeline badge that pops on a node (node index 0 = 153 ق.م … 3 = 1752)
function badgeFor(idx, label, opt = {}) {
  const w = Math.max(150, Math.round(textW(label, 54) + 70)), h = 78;
  return plaqueTextSt(label, { px: 54, W: w, H: h, rim: opt.rim || '#f6cf5a', c0: opt.c0 || '#6a1a12', c1: opt.c1 || '#2e0a06' });
}

// ============================================================================================
// B6 — «سال 153 قبل از میلاد، روم گفت رئیسای جدید از اول ژانویه کارشونو شروع کنن. دلیلش سیاست بود، نه ستاره‌ها!»
// 25.30 – 33.56   (Roman red & gold)
// ============================================================================================
{
  const b153 = lazy(() => badgeFor(0, '153 ق.م'));
  const forum = lazy(() => photoCard('forum', 600, 390, { caption: 'فروم روم', capH: 74, tape: '#b03a2a', tapeRot: -0.04, seed: 4 }));
  const arch2 = lazy(() => plaqueTextSt('اول ژانویه', { px: 104, W: 600, H: 200, rim: '#f6cf5a', c0: '#6a1a12', c1: '#2e0a06' }));
  const calJan = lazy(() => { // a January page with day 1 circled
    const Wc = 380, Hc = 420, c = makeCanvas(Wc, Hc), g = c.getContext('2d');
    g.beginPath(); g.roundRect(0, 0, Wc, Hc, 26); const gr = g.createLinearGradient(0, 0, 0, Hc); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(1, '#f1e3c4'); g.fillStyle = gr; g.fill();
    g.save(); g.beginPath(); g.roundRect(0, 0, Wc, 112, [26, 26, 0, 0]); g.clip(); const hg = g.createLinearGradient(0, 0, 0, 112); hg.addColorStop(0, '#c9382c'); hg.addColorStop(1, '#8f1c16'); g.fillStyle = hg; g.fill(); g.restore();
    inkText(g, 'ژانویه', Wc / 2, 62, 74, { fill: '#fff8e6' });
    g.beginPath(); g.arc(Wc / 2, 262, 112, 0, 7); g.lineWidth = 14; g.strokeStyle = '#c62828'; g.stroke();
    goldText(g, '۱', Wc / 2, 266, 190, { shadow: false, edge: '#4a2d10', top: '#fff4bc', mid: '#f6cf5a', low: '#d99425', deep: '#a8621a', rim: '#ffe9a2' });
    g.lineWidth = 6; g.strokeStyle = '#2a1a0e'; g.beginPath(); g.roundRect(3, 3, Wc - 6, Hc - 6, 26); g.stroke();
    return makeStickerFromCanvas(c, { outline: 13, blur: 22, offsetY: 12, doubleOutline: 4 });
  });
  const daf = lazy(() => sealSt('سیاست', { r: 112, px: 82, c0: '#d24a3a', c1: '#8f1c16', ink: '#fff0c8' }));
  const starX = lazy(() => { // a crossed-out star: «نه ستاره‌ها!»
    const c = makeCanvas(220, 220), g = c.getContext('2d'); g.translate(110, 110);
    g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 34 : 84; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = '#f6cf5a'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#6a3a10'; g.lineJoin = 'round'; g.stroke();
    g.lineCap = 'round'; g.lineWidth = 22; g.strokeStyle = '#b0201c'; g.beginPath(); g.moveTo(-70, -70); g.lineTo(70, 70); g.moveTo(70, -70); g.lineTo(-70, 70); g.stroke();
    return makeStickerFromCanvas(c, { outline: 12, blur: 20, offsetY: 10, doubleOutline: 4 });
  });
  const ribbonPol = lazy(() => ribbonSt('نه ستاره‌ها!', { px: 66, fill: '#fbf3df', fill2: '#e9d7ac', stroke: '#5a1a10', ink: '#3a1408' }));

  beat({
    id: 'b6_153bc', start: 25.30, end: 33.56,
    build() {
      addPaper('b6_paper', { base: '#f1e2c4', seed: 41, wash: [[0, '#7a1410', 0.62], [0.45, '#b03a24', 0.46], [1, '#f2b84a', 0.38]], watermark: [540, 720, 440, 0.10, 'fire'] });
      addTaz('b6_taz', 'gold');
      addTimeline(-150);
      this.badge = addSticker('b6_badge', b153(), 70, { renderOrder: 8 });
      this.forum = addSticker('b6_forum', forum(), -50, { renderOrder: 1 });
      this.cal = addSticker('b6_cal', calJan(), 20, { renderOrder: 4 });
      this.rib = addSticker('b6_rib', arch2(), 40, { renderOrder: 5 });
      this.daf = addSticker('b6_daf', daf(), 55, { renderOrder: 6 });
      this.starX = addSticker('b6_starX', starX(), 60, { renderOrder: 6 });
      this.pol = addSticker('b6_pol', ribbonPol(), 60, { renderOrder: 7 });
      this.ch = addChar('b6_char', 'explain', 580, 12); this.ch.hc = 580;
      this.ch2 = addChar('b6_char2', 'side', 580, 12); this.ch2.hc = 580;
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 8.26, u = t / D, j = smJitter(gt, 6, 1.0);
      stage.setCamera({ x: lerp(10, -10, smooth(u)) + j.dx * 0.5, y: lerp(8, -10, smooth(u)) + j.dy * 0.5, dz: lerp(0, 100, smooth(u)), zoom: lerp(1.0, 1.07, smooth(u)), roll: lerp(-0.006, 0.006, u) + j.rot * 0.3 });
      // badge pops on the 153 BC node when «سال 153 قبل از میلاد» lands (local 0.26)
      windowPlace(this.badge, TL.xs[0] + j.dx, TL.y - 34 + j.dy, t, 0.26, null, { scale: 1.0, rot: 0.0, seed: 3, rotAmp: 0.3, dur: 0.34, bounce: 0.12 });
      // forum card (part 1: «روم گفت…» local 2.35)
      windowPlace(this.forum, 650 + j.dx, 800 + j.dy, t, 2.2, 5.2, { scale: 0.78, rot: 0.03, seed: 4, rotAmp: 0.2, peelDir: 1 });
      // January-1 page pops at «از اول ژانویه» local 4.07
      windowPlace(this.cal, 800 + j.dx, 800 + j.dy, t, 4.05, 7.15, { scale: 0.7, rot: 0.05, seed: 6, rotAmp: 0.3, peelDir: -1 });
      // «رئیسای جدید» plaque + ribbon «اول ژانویه» pops at local 4.1
      windowPlace(this.rib, 540 + j.dx, 520 + j.dy, t, 4.1, null, { scale: 0.8, rot: -0.02, seed: 8, rotAmp: 0.22, dur: 0.4 });
      // «دلیلش سیاست بود» local 5.9 → «سیاست» seal stamps down; «نه ستاره‌ها!» local 7.28 → crossed star + ribbon
      const pD = popState(t, 5.95, { dur: 0.32, seed: 9, rotAmp: 0.4, bounce: 0.1 });
      if (pD) placeSticker(this.daf, 850 + j.dx, 1000 + j.dy, { scale: 0.9 * pD.sx, rot: -0.16 + pD.rot, alpha: pD.alpha }); else this.daf.mesh.visible = false;
      const pX = popState(t, 7.28, { dur: 0.34, seed: 11, rotAmp: 0.4, bounce: 0.1 });
      if (pX) placeSticker(this.starX, 470 + j.dx, 1190 + j.dy, { scale: 0.78 * pX.sx, rot: 0.12 + pX.rot, alpha: pX.alpha }); else this.starX.mesh.visible = false;
      const pR = popState(t, 7.42, { dur: 0.34, seed: 13, rotAmp: 0.25 });
      if (pR) placeSticker(this.pol, 760 + j.dx, 1190 + j.dy, { scale: 0.78 * pR.sx, rot: 0.02 + pR.rot, alpha: pR.alpha }); else this.pol.mesh.visible = false;
      // narrator: explaining during part 1; side-look during «سیاست» part; back to explain at the end
      if (t < 2.2) { placeChar(this.ch, 160, 1790, t, -0.3, { bob: 4, seed: 1, gt, scale: 0.8 }); hideLayer(this.ch2); }
      else if (t < 5.4) { hideLayer(this.ch); placeChar(this.ch2, 150, 1790, t, 2.2, { bob: 4, seed: 2, gt, scale: 0.8, showAt: 2.2 }); }
      else { hideLayer(this.ch2); placeChar(this.ch, 140, 1800, t, 5.4, { bob: 4, seed: 3, gt, scale: 0.74, showAt: 5.4 }); }
      ctx.ov.motes = { n: 40, color: '#ffe08a', speed: 1.0, seed: 31, alpha: 0.8, drift: 46 };
      ctx.ov.tint = ['#c8641a', 0.10, 'soft-light'];
      ctx.ov.vignette = 0.5;
      ctx.ov.flash = t > 7.3 && t < 7.9 ? [Math.max(0, 0.35 - (t - 7.3) * 0.8), '#fff3c4'] : null;
    }
  });
}

// ============================================================================================
// B7 — «بعد ژولیوس سزار تقویمو اصلاح کرد و اول ژانویه رو اول سال نگه داشت.»
// 33.56 – 38.78   (Roman red & gold)
// ============================================================================================
{
  const b45 = lazy(() => badgeFor(1, '45 ق.م'));
  const caesar = lazy(() => cutoutSt('caesar', 360, { outline: 14, blur: 26, offsetY: 14, doubleOutline: 5 }));
  const nameP = lazy(() => plaqueTextSt('ژولیوس سزار', { px: 96, W: 620, H: 176, rim: '#f6cf5a', c0: '#6a1a12', c1: '#2e0a06' }));
  const fixRib = lazy(() => ribbonSt('اصلاح تقویم', { px: 62, fill: '#fbf3df', fill2: '#e9d7ac', stroke: '#5a1a10', ink: '#3a1408' }));
  const janP = lazy(() => plaqueTextSt('اول ژانویه = اول سال', { px: 70, W: 720, H: 160, rim: '#f6cf5a', c0: '#7a2414', c1: '#3a0e08' }));
  const check = lazy(() => { const c = makeCanvas(240, 240), g = c.getContext('2d'); g.translate(120, 120); g.beginPath(); g.arc(0, 0, 96, 0, 7); const gr = g.createRadialGradient(-30, -34, 10, 0, 0, 100); gr.addColorStop(0, '#e25a48'); gr.addColorStop(1, '#8f1c16'); g.fillStyle = gr; g.fill(); g.lineWidth = 8; g.strokeStyle = '#3e0c08'; g.stroke(); g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-44, 2); g.lineTo(-10, 36); g.lineTo(52, -36); g.lineWidth = 26; g.strokeStyle = '#ffe9a8'; g.stroke(); return makeStickerFromCanvas(c, { outline: 12, blur: 20, offsetY: 10, doubleOutline: 4 }); });
  const laur = lazy(() => { // laurel corners
    const c = makeCanvas(420, 160), g = c.getContext('2d');
    for (const s of [1, -1]) { g.save(); g.scale(s, 1); for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.2, x = 30 + i * 42, y = 80 - Math.sin(i * 0.35) * 26; g.save(); g.translate(x, y); g.rotate(a + (i % 2 ? 0.5 : -0.5)); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(24, -16, 56, 0); g.quadraticCurveTo(24, 16, 0, 0); g.closePath(); g.fillStyle = i % 2 ? '#7fae3a' : '#a8c84a'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = '#2f4a14'; g.stroke(); g.restore(); } g.restore(); }
    return makeStickerFromCanvas(c, { outline: 10, blur: 16, offsetY: 8, doubleOutline: 0 });
  });

  beat({
    id: 'b7_caesar', start: 33.56, end: 38.78,
    build() {
      addPaper('b7_paper', { base: '#f1e2c4', seed: 43, wash: [[0, '#7a1410', 0.62], [0.45, '#b03a24', 0.46], [1, '#f2b84a', 0.38]], watermark: [540, 720, 440, 0.10, 'fire'] });
      addTaz('b7_taz', 'gold');
      addTimeline(-150);
      this.badge = addSticker('b7_badge', b45(), 70, { renderOrder: 8 });
      this.cae = addSticker('b7_cae', caesar(), 0, { renderOrder: 3 });
      this.name = addSticker('b7_name', nameP(), 40, { renderOrder: 5 });
      this.fix = addSticker('b7_fix', fixRib(), 45, { renderOrder: 5 });
      this.janP = addSticker('b7_janP', janP(), 50, { renderOrder: 6 });
      this.chk = addSticker('b7_chk', check(), 62, { renderOrder: 7 });
      this.laur = addSticker('b7_laur', laur(), 30, { renderOrder: 4 });
      this.ch = addChar('b7_char', 'point', 560, 12); this.ch.hc = 560;
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 5.22, u = t / D, j = smJitter(gt, 7, 1.0);
      stage.setCamera({ x: lerp(8, -10, smooth(u)) + j.dx * 0.5, y: lerp(8, -10, smooth(u)) + j.dy * 0.5, dz: lerp(0, 90, smooth(u)), zoom: lerp(1.0, 1.08, smooth(u)), roll: lerp(-0.006, 0.006, u) + j.rot * 0.3 });
      // badge pops on the 45 BC node when «جولیوس سزار» is spoken (local 0.58)
      windowPlace(this.badge, TL.xs[1] + j.dx, TL.y - 34 + j.dy, t, 0.55, null, { scale: 1.0, rot: 0.0, seed: 4, rotAmp: 0.3, dur: 0.34, bounce: 0.12 });
      // Caesar bust pops in at «سزار» (local 0.95)
      windowPlace(this.cae, 680 + j.dx, 800 + j.dy, t, 0.55, null, { scale: 0.8, rot: 0.02 + 0.015 * Math.sin(t * 1.4), seed: 6, rotAmp: 0.2, dur: 0.42 });
      windowPlace(this.laur, 680 + j.dx, 480 + j.dy, t, 1.0, null, { scale: 0.88, rot: 0, seed: 8, rotAmp: 0.2 });
      windowPlace(this.name, 680 + j.dx, 1290 + j.dy, t, 0.95, null, { scale: 0.78, rot: -0.02, seed: 9, rotAmp: 0.25 });
      // «تقویمو اصلاح کرد» local 1.37 → ribbon; «اول ژانویه رو اول سال نگه داشت» local 2.86 → big plaque + check seal
      windowPlace(this.fix, 350 + j.dx, 560 + j.dy, t, 1.37, 2.75, { scale: 0.84, rot: 0.04, seed: 10, rotAmp: 0.25, peelDir: -1 });
      windowPlace(this.janP, 290 + j.dx, 720 + j.dy, t, 2.86, null, { scale: 0.78, rot: -0.03, seed: 11, rotAmp: 0.22 });
      const pC = popState(t, 4.35, { dur: 0.3, seed: 13, rotAmp: 0.4, bounce: 0.12 });
      if (pC) placeSticker(this.chk, 700 + j.dx, 1000 + j.dy, { scale: 0.9 * pC.sx, rot: 0.1 + pC.rot, alpha: pC.alpha }); else this.chk.mesh.visible = false;
      placeChar(this.ch, 150, 1790, t, -0.3, { bob: 4, seed: 1, gt, scale: 0.78 });
      ctx.ov.motes = { n: 40, color: '#ffe08a', speed: 1.0, seed: 33, alpha: 0.8, drift: 46 };
      ctx.ov.tint = ['#c8641a', 0.10, 'soft-light'];
      ctx.ov.vignette = 0.5;
      ctx.ov.flash = t > 4.3 && t < 4.9 ? [Math.max(0, 0.3 - (t - 4.3) * 0.8), '#fff3c4'] : null;
    }
  });
}

// ============================================================================================
// B8 — «ولی قصه تموم نشد. قرن‌ها خیلی از اروپایی‌ها سال نو رو 25 مارس جشن می‌گرفتن.»
// 38.78 – 45.00   (medieval purple & gold)
// ============================================================================================
{
  const bnd = lazy(() => { // banner «قصه تموم نشد»
    return plaqueTextSt('قصه تموم نشد…', { px: 92, W: 620, H: 190, rim: '#f6cf5a', c0: '#4b2a72', c1: '#22103a' });
  });
  const annunc = lazy(() => photoCard('annunciation', 660, 400, { caption: '۲۵ مارس · بشارت', capH: 76, tape: '#7a4aa0', tapeRot: 0.04, seed: 6 }));
  const big25 = lazy(() => { // a calendar page showing 25 March
    const Wc = 420, Hc = 500, c = makeCanvas(Wc, Hc), g = c.getContext('2d');
    g.beginPath(); g.roundRect(0, 0, Wc, Hc, 28); const gr = g.createLinearGradient(0, 0, 0, Hc); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(1, '#efe0c0'); g.fillStyle = gr; g.fill();
    g.save(); g.beginPath(); g.roundRect(0, 0, Wc, 126, [28, 28, 0, 0]); g.clip(); const hg = g.createLinearGradient(0, 0, 0, 126); hg.addColorStop(0, '#7a3fa0'); hg.addColorStop(1, '#4b2a72'); g.fillStyle = hg; g.fill(); g.restore();
    inkText(g, 'مارس', Wc / 2, 70, 84, { fill: '#fff8e6' });
    g.beginPath(); g.arc(Wc / 2, 300, 140, 0, 7); g.lineWidth = 16; g.strokeStyle = '#b03a9a'; g.stroke();
    goldText(g, '25', Wc / 2, 304, 190, { dir: 'ltr', shadow: false, edge: '#3a1a4a', top: '#fff4bc', mid: '#f6cf5a', low: '#d99425', deep: '#a8621a', rim: '#ffe9a2' });
    g.lineWidth = 6; g.strokeStyle = '#2a1a0e'; g.beginPath(); g.roundRect(3, 3, Wc - 6, Hc - 6, 28); g.stroke();
    return makeStickerFromCanvas(c, { outline: 13, blur: 22, offsetY: 12, doubleOutline: 4 });
  });
  const seal25 = lazy(() => plaqueTextSt('سال نو در بهار!', { px: 76, W: 620, H: 170, rim: '#f6cf5a', c0: '#4b2a72', c1: '#22103a' }));
  const blos = lazy(() => blossomBranchSt(420, 310, { seed: 31 }));

  beat({
    id: 'b8_25march', start: 38.78, end: 45.00,
    build() {
      addPaper('b8_paper', { base: '#efe2cc', seed: 47, wash: [[0, '#3a1f5e', 0.66], [0.45, '#6a3a8a', 0.48], [1, '#c9a0c8', 0.30]], watermark: [540, 720, 440, 0.10, 'gold'], stars: 30, starColor: '#ffe9c0' });
      addTaz('b8_taz', 'gold');
      addTimeline(-150);
      this.bnd = addSticker('b8_bnd', bnd(), 40, { renderOrder: 4 });
      this.ann = addSticker('b8_ann', annunc(), -40, { renderOrder: 1 });
      this.big25 = addSticker('b8_25', big25(), 10, { renderOrder: 3 });
      this.seal = addSticker('b8_seal', seal25(), 45, { renderOrder: 5 });
      this.blos = addSticker('b8_blos', blos(), 50, { renderOrder: 4 });
      this.ch = addChar('b8_char', 'shush', 620, 12); this.ch.hc = 620;
      this.ch2 = addChar('b8_char2', 'side', 580, 12); this.ch2.hc = 580;
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 6.22, u = t / D, j = smJitter(gt, 8, 1.0);
      stage.setCamera({ x: lerp(10, -10, smooth(u)) + j.dx * 0.5, y: lerp(8, -10, smooth(u)) + j.dy * 0.5, dz: lerp(0, 100, smooth(u)), zoom: lerp(1.0, 1.08, smooth(u)), roll: lerp(-0.006, 0.006, u) + j.rot * 0.3 });
      // «ولی قصه تموم نشد» (local 0.34–1.37): the shush narrator + banner; then the banner peels and the story continues
      windowPlace(this.bnd, 540 + j.dx, 560 + j.dy, t, 0.30, 1.45, { scale: 0.86, rot: -0.02, seed: 3, rotAmp: 0.25, peelDir: 1 });
      // «سال نو رو 25 مارس» local 4.55 → calendar page 25 March pops; «جشن می‌گرفتن» local 5.15 → annunciation card + seal + blossoms
      windowPlace(this.big25, 290 + j.dx, 780 + j.dy, t, 4.45, null, { scale: 0.66, rot: -0.05, seed: 5, rotAmp: 0.3 });
      windowPlace(this.ann, 665 + j.dx, 960 + j.dy, t, 5.05, null, { scale: 0.72, rot: 0.04 + 0.01 * Math.sin(t * 1.3), seed: 7, rotAmp: 0.3, dur: 0.42 });
      windowPlace(this.seal, 700 + j.dx, 1340 + j.dy, t, 5.45, null, { scale: 0.72, rot: -0.04, seed: 9, rotAmp: 0.25 });
      windowPlace(this.blos, 880 + j.dx, 500 + j.dy, t, 5.25, null, { scale: 0.72, rot: 0.14 + 0.03 * Math.sin(t * 1.5), seed: 11, rotAmp: 0.3 });
      if (t < 1.6) { placeChar(this.ch, 860, 1790, t, 0.05, { bob: 4, seed: 1, gt, scale: 0.8 }); hideLayer(this.ch2); }
      else { hideLayer(this.ch); placeChar(this.ch2, 150, 1790, t, 1.6, { bob: 4, seed: 3, gt, scale: 0.76, showAt: 1.6 }); }
      ctx.ov.motes = { n: 44, color: '#ffd9e8', speed: 0.9, seed: 41, alpha: 0.8, drift: 40 };
      ctx.ov.tint = ['#6a3a9a', 0.14, 'soft-light'];
      ctx.ov.vignette = 0.5;
    }
  });
}

// ============================================================================================
// B9 — «تا اینکه سال 1582، تقویم پاپ گریگوری دوباره ژانویه رو جا انداخت.»
// 45.00 – 50.66   (purple → indigo night)
// ============================================================================================
{
  const b1582 = lazy(() => badgeFor(2, '1582', { c0: '#3a2a7a', c1: '#1a1240' }));
  const greg = lazy(() => photoCard('gregory', 470, 590, { caption: 'پاپ گریگوری', capH: 76, tape: '#6a4aa0', tapeRot: -0.04, seed: 8 }));
  const bull = lazy(() => photoCard('calendarium', 520, 450, { caption: 'فرمان ۱۵۸۲', capH: 74, tape: '#c8a24a', tapeRot: 0.05, seed: 9 }));
  const jan2 = lazy(() => { const c = makeCanvas(360, 400), g = c.getContext('2d');
    g.beginPath(); g.roundRect(0, 0, 360, 400, 26); const gr = g.createLinearGradient(0, 0, 0, 400); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(1, '#efe0c0'); g.fillStyle = gr; g.fill();
    g.save(); g.beginPath(); g.roundRect(0, 0, 360, 108, [26, 26, 0, 0]); g.clip(); const hg = g.createLinearGradient(0, 0, 0, 108); hg.addColorStop(0, '#3a7fc0'); hg.addColorStop(1, '#1f4a86'); g.fillStyle = hg; g.fill(); g.restore();
    inkText(g, 'ژانویه', 180, 58, 70, { fill: '#fff8e6' });
    goldText(g, '1', 180, 250, 200, { dir: 'ltr', shadow: false, edge: '#4a2d10', top: '#fff4bc', mid: '#f6cf5a', low: '#d99425', deep: '#a8621a', rim: '#ffe9a2' });
    g.lineWidth = 6; g.strokeStyle = '#2a1a0e'; g.beginPath(); g.roundRect(3, 3, 354, 394, 26); g.stroke();
    return makeStickerFromCanvas(c, { outline: 13, blur: 22, offsetY: 12, doubleOutline: 4 }); });
  const backArrow = lazy(() => ribbonSt('ژانویه برگشت', { px: 62, fill: '#e8e2ff', fill2: '#b8a8f0', stroke: '#2a1a52', ink: '#1a1240', arrow: -1, arrowCol: '#4b3a9a', w: 520, h: 124 }));
  const flag = lazy(() => sunSt(120, { c0: '#fff8d8', c1: '#f6c04a', c2: '#b0691a', rays: 12 }));

  beat({
    id: 'b9_1582', start: 45.00, end: 50.66,
    build() {
      addPaper('b9_paper', { base: '#efe2cc', seed: 53, wash: [[0, '#2a1f5a', 0.66], [0.45, '#5a3a8a', 0.48], [1, '#9a7ab8', 0.30]], watermark: [540, 720, 440, 0.10, 'gold'], stars: 60, starColor: '#ffe9c0' });
      addTaz('b9_taz', 'gold');
      addTimeline(-150);
      this.badge = addSticker('b9_badge', b1582(), 70, { renderOrder: 8 });
      this.greg = addSticker('b9_greg', greg(), -40, { renderOrder: 1 });
      this.bull = addSticker('b9_bull', bull(), -30, { renderOrder: 2 });
      this.jan = addSticker('b9_jan', jan2(), 20, { renderOrder: 4 });
      this.arr = addSticker('b9_arr', backArrow(), 45, { renderOrder: 5 });
      this.ch = addChar('b9_char', 'surprise', 560, 12); this.ch.hc = 560;
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 5.66, u = t / D, j = smJitter(gt, 9, 1.0);
      stage.setCamera({ x: lerp(10, -8, smooth(u)) + j.dx * 0.5, y: lerp(8, -8, smooth(u)) + j.dy * 0.5, dz: lerp(0, 90, smooth(u)), zoom: lerp(1.0, 1.08, smooth(u)), roll: lerp(-0.006, 0.006, u) + j.rot * 0.3 });
      // badge «1582» pops on the 1582 node when the year is spoken (local 1.2)
      windowPlace(this.badge, TL.xs[2] + j.dx, TL.y - 34 + j.dy, t, 1.15, null, { scale: 1.0, rot: 0.0, seed: 4, rotAmp: 0.3, dur: 0.34, bounce: 0.12 });
      // Gregory portrait pops at «پاپ گریگوری» local 2.8; bull card at «تقویم پاپ» local 2.1
      windowPlace(this.bull, 300 + j.dx, 700 + j.dy, t, 2.05, 4.15, { scale: 0.74, rot: -0.05, seed: 6, rotAmp: 0.25, peelDir: 1 });
      windowPlace(this.greg, 690 + j.dx, 880 + j.dy, t, 2.75, null, { scale: 0.74, rot: 0.04 + 0.01 * Math.sin(t * 1.3), seed: 7, rotAmp: 0.3, dur: 0.44 });
      // «دوباره ژانویه رو جا انداخت» local 3.86 → January page pops and the arrow ribbon lands
      windowPlace(this.jan, 300 + j.dx, 1060 + j.dy, t, 3.85, null, { scale: 0.78, rot: -0.05, seed: 9, rotAmp: 0.3 });
      windowPlace(this.arr, 700 + j.dx, 1330 + j.dy, t, 4.15, null, { scale: 0.84, rot: -0.02, seed: 11, rotAmp: 0.2 });
      placeChar(this.ch, 150, 1800, t, -0.2, { bob: 4, seed: 1, gt, scale: 0.76 });
      ctx.ov.motes = { n: 50, color: '#ffe08a', speed: 1.1, seed: 51, alpha: 0.85, drift: 52 };
      ctx.ov.tint = ['#4a3a9a', 0.14, 'soft-light'];
      ctx.ov.vignette = 0.5;
    }
  });
}

// ============================================================================================
// B10 — «انگلیس؟ تا 1752 زیر بار نرفت!»
// 50.66 – 54.70   (purple & gold, stubborn England)
// ============================================================================================
{
  const b1752 = lazy(() => badgeFor(3, '1752', { c0: '#6a1a12', c1: '#2e0a06' }));
  const george = lazy(() => photoCard('george', 420, 560, { caption: 'انگلیس', capH: 80, tape: '#b03a2a', tapeRot: 0.05, seed: 10 }));
  const hog = lazy(() => photoCard('hogarth', 560, 360, { caption: 'جشن انتخاباتی', capH: 74, tape: '#d8a640', tapeRot: -0.05, seed: 11 }));
  const noStamp = lazy(() => stampSt('زیر بار نرفت!', { px: 88, W: 680, H: 170, color: '#c62828' }));
  const hmm = lazy(() => sealSt('؟', { r: 120, px: 150, c0: '#3a7fc0', c1: '#1f4a86', line: '#0e2a52', ink: '#e8f4ff' }));
  const crown = lazy(() => { const c = makeCanvas(320, 240), g = c.getContext('2d'); g.translate(160, 150);
    g.beginPath(); g.moveTo(-120, 70); g.lineTo(-130, -30); g.lineTo(-62, 10); g.lineTo(0, -78); g.lineTo(62, 10); g.lineTo(130, -30); g.lineTo(120, 70); g.closePath(); const gr = g.createLinearGradient(0, -80, 0, 70); gr.addColorStop(0, '#ffe98a'); gr.addColorStop(1, '#c98a1f'); g.fillStyle = gr; g.fill(); g.lineWidth = 7; g.strokeStyle = '#3a1e08'; g.lineJoin = 'round'; g.stroke();
    g.fillStyle = '#b03a2a'; g.beginPath(); g.roundRect(-122, 70, 244, 30, 10); g.fill(); g.lineWidth = 6; g.strokeStyle = '#3a1e08'; g.stroke();
    for (const [x, y, cc] of [[-130, -30, '#b03a2a'], [0, -78, '#2fa3a0'], [130, -30, '#b03a2a']]) { g.beginPath(); g.arc(x, y, 14, 0, 7); g.fillStyle = cc; g.fill(); g.lineWidth = 5; g.strokeStyle = '#3a1e08'; g.stroke(); }
    return makeStickerFromCanvas(c, { outline: 12, blur: 20, offsetY: 10, doubleOutline: 4 }); });

  beat({
    id: 'b10_england', start: 50.66, end: 54.70,
    build() {
      addPaper('b10_paper', { base: '#efe2cc', seed: 59, wash: [[0, '#3a1f5e', 0.64], [0.45, '#7a3a7a', 0.46], [1, '#d8a070', 0.30]], watermark: [540, 720, 440, 0.10, 'gold'], stars: 40, starColor: '#ffe9c0' });
      addTaz('b10_taz', 'gold');
      addTimeline(-150);
      this.badge = addSticker('b10_badge', b1752(), 70, { renderOrder: 8 });
      this.george = addSticker('b10_george', george(), -30, { renderOrder: 2 });
      this.crown = addSticker('b10_crown', crown(), 30, { renderOrder: 4 });
      this.hog = addSticker('b10_hog', hog(), -20, { renderOrder: 3 });
      this.stamp = addSticker('b10_stamp', noStamp(), 50, { renderOrder: 6 });
      this.q = addSticker('b10_q', hmm(), 55, { renderOrder: 6 });
      this.ch = addChar('b10_char', 'smug', 580, 12); this.ch.hc = 580;
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 4.04, u = t / D, j = smJitter(gt, 10, 1.0);
      stage.setCamera({ x: lerp(8, -10, smooth(u)) + j.dx * 0.5, y: lerp(8, -8, smooth(u)) + j.dy * 0.5, dz: lerp(0, 90, smooth(u)), zoom: lerp(1.0, 1.08, smooth(u)), roll: lerp(-0.006, 0.006, u) + j.rot * 0.3 });
      // «انگلیس؟» local 0.40 → George II card pops; «تا 1752» local 1.3 → badge on the 1752 node; «زیر بار نرفت!» local 2.9 → stamp slams + hogarth card
      windowPlace(this.george, 720 + j.dx, 760 + j.dy, t, 0.38, null, { scale: 0.66, rot: 0.04, seed: 3, rotAmp: 0.25, dur: 0.42 });
      windowPlace(this.crown, 720 + j.dx, 520 + j.dy, t, 0.62, null, { scale: 0.7, rot: 0.06 + 0.04 * Math.sin(t * 2.2), seed: 5, rotAmp: 0.3 });
      windowPlace(this.badge, TL.xs[3] + j.dx, TL.y - 34 + j.dy, t, 1.3, null, { scale: 1.0, rot: 0.0, seed: 6, rotAmp: 0.3, dur: 0.34, bounce: 0.12 });
      windowPlace(this.hog, 330 + j.dx, 1010 + j.dy, t, 2.35, null, { scale: 0.62, rot: -0.05, seed: 8, rotAmp: 0.25 });
      const pS = popState(t, 2.95, { dur: 0.26, seed: 10, rotAmp: 0.3, bounce: 0.14 });
      if (pS) { const land = 1 - pS.sx; placeSticker(this.stamp, 680 + j.dx + land * 30, 1210 + j.dy - land * 60, { scale: 0.7 * (1.5 - 0.5 * pS.sx), rot: -0.08 + pS.rot, alpha: pS.alpha }); } else this.stamp.mesh.visible = false;
      const pQ = popState(t, 0.9, { dur: 0.32, seed: 12, rotAmp: 0.4 });
      if (pQ) placeSticker(this.q, 230 + j.dx, 560 + j.dy, { scale: 0.7 * pQ.sx, rot: -0.12 + pQ.rot, alpha: pQ.alpha }); else this.q.mesh.visible = false;
      placeChar(this.ch, 140, 1800, t, -0.2, { bob: 4, seed: 1, gt, scale: 0.76 });
      ctx.ov.motes = { n: 40, color: '#ffe08a', speed: 1.0, seed: 61, alpha: 0.8, drift: 44 };
      ctx.ov.tint = ['#8a3a6a', 0.12, 'soft-light'];
      ctx.ov.vignette = 0.5;
      ctx.ov.flash = t > 2.95 && t < 3.5 ? [Math.max(0, 0.3 - (t - 2.95) * 0.9), '#fff3c4'] : null;
    }
  });
}

// ============================================================================================
// B11 — «حالا تو بگو: سال نو باید وسط زمستون باشه یا اول بهار؟»  night indigo, fireworks, two choices, loop back to the hook
// 54.70 – 58.98
// ============================================================================================
{
  // firework burst sticker: radial sparks
  const burstSt = (seed = 1, c1 = '#ffd24a', c2 = '#ff8a3a', c3 = '#fff3c4', n = 22, R = 190) => makeStickerFromCanvas((() => {
    const c = makeCanvas(R * 2 + 60, R * 2 + 60), g = c.getContext('2d'); g.translate(R + 30, R + 30); const r = rng(seed);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + (r() - 0.5) * 0.12, l = R * (0.72 + r() * 0.3);
      const gr = g.createLinearGradient(0, 0, Math.cos(a) * l, Math.sin(a) * l); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.3, c1); gr.addColorStop(0.7, c2); gr.addColorStop(1, 'rgba(255,120,40,0)');
      g.strokeStyle = gr; g.lineWidth = 6 + r() * 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(Math.cos(a) * R * 0.12, Math.sin(a) * R * 0.12); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); g.stroke();
      g.fillStyle = c3; g.beginPath(); g.arc(Math.cos(a) * l, Math.sin(a) * l, 6 + r() * 3, 0, 7); g.fill();
    }
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2, l = R * 0.5; const gr = g.createRadialGradient(0, 0, 0, 0, 0, R * 0.36); gr.addColorStop(0, 'rgba(255,240,190,0.7)'); gr.addColorStop(1, 'rgba(255,180,60,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R * 0.36, 0, 7); g.fill(); }
    return c;
  })(), { outline: 8, blur: 14, offsetY: 6, doubleOutline: 0, shadow: 'rgba(10,6,30,0.3)' });
  const fwA = lazy(() => burstSt(3, '#ffd24a', '#ff7a3a', '#fff3c4', 26, 200));
  const fwB = lazy(() => burstSt(9, '#9fe8ff', '#3a8aff', '#ffffff', 22, 170));
  const fwC = lazy(() => burstSt(5, '#ffb0e0', '#c04aff', '#fff0ff', 22, 160));
  const nightBg = lazy(() => { // indigo night sky with stars + moon
    const c = makeCanvas(FW, FH), g = c.getContext('2d'); g.translate(-FX0, -FY0);
    // crescent moon
    g.save(); g.beginPath(); g.arc(540, 300, 130, 0, 7); g.fillStyle = '#fff3c4'; g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(590, 270, 118, 0, 7); g.fill(); g.restore();
    return c;
  });
  const snowN = lazy(() => snowflakeSt(90, { color: '#eaf6ff', line: '#2f5f96' }));
  const fireT = lazy(() => snowflakeSt(90, { color: '#fff3d0', line: '#c8641a' }));
  const lblW = lazy(() => plaqueTextSt('زمستون', { px: 100, W: 380, H: 176, rim: '#9fd8ff', c0: '#1f4a86', c1: '#0e2248' }));
  const lblS = lazy(() => plaqueTextSt('بهار', { px: 100, W: 320, H: 176, rim: '#f6cf5a', c0: '#3a7a3a', c1: '#16301a' }));
  const fireTxt = lazy(() => sealSt('آتش‌بازی', { r: 1, px: 1 }));

  beat({
    id: 'b11_finale', start: 54.70, end: 58.98,
    build() {
      addPaper('b11_paper', { base: '#1a1c46', seed: 67, wash: [[0, '#0e1038', 0.80], [0.45, '#1c1f52', 0.62], [1, '#3a2a6a', 0.56]], watermark: [540, 760, 460, 0.10, 'gold'], stars: 120, starColor: '#fff3cf' });
      addTaz('b11_taz', 'gold');
      this.moon = addFull('b11_moon', 140, nightBg(), { additive: false, alpha: 0.95 });
      this.fwA = addSticker('b11_fwA', fwA(), -140, { renderOrder: 0 }); this.fwB = addSticker('b11_fwB', fwB(), -135, { renderOrder: 0 }); this.fwC = addSticker('b11_fwC', fwC(), -130, { renderOrder: 0 });
      this.snowC = addSticker('b11_snowC', snowN(), 20, { renderOrder: 2 });
      this.fireC = addSticker('b11_fireC', fireT(), 20, { renderOrder: 2 });
      this.lw = addSticker('b11_lw', lblW(), 40, { renderOrder: 4 });
      this.ls = addSticker('b11_ls', lblS(), 40, { renderOrder: 4 });
      this.ch = addChar('b11_char', 'point', 580, 12); this.ch.hc = 580;
      this.ch2 = addChar('b11_char2', 'smug', 580, 12); this.ch2.hc = 580;
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 4.28, u = t / D, j = smJitter(gt, 11, 1.0);
      stage.setCamera({ x: lerp(8, -8, smooth(u)) + j.dx * 0.5, y: lerp(10, -6, smooth(u)) + j.dy * 0.5, dz: lerp(0, 80, smooth(u)), zoom: lerp(1.0, 1.06, smooth(u)), roll: lerp(-0.006, 0.006, u) + j.rot * 0.3 });
      // fireworks burst at the drop of the ink (t≈0.2 ) and again every ~1.1s; they expand and fade
      const fws = [[0.05, this.fwA, 330, 520, 0.62], [0.55, this.fwB, 800, 600, 0.55], [1.35, this.fwC, 250, 760, 0.5], [2.05, this.fwA, 820, 420, 0.6], [2.9, this.fwB, 540, 520, 0.5], [3.5, this.fwC, 760, 820, 0.46]];
      for (const [t0, L, x, y, s] of fws) {
        const dt = t - t0; if (dt < 0 || dt > 1.3) { L.mesh.visible = false; continue; }
        const e = easeOut(clamp(dt / 0.55)); const a = clamp(1 - (dt - 0.35) / 0.9);
        placeSticker(L, x, y, { scale: s * (0.25 + 0.75 * e), rot: 0.2 * dt, alpha: a });
      }
      // moon floats in
      const pm = popState(t, -0.2, { dur: 0.5, seed: 3, rotAmp: 0.05 });
      this.moon.mat.opacity = 0.95 * pm.alpha;
      // «وسط زمستون باشه یا اول بهار؟» local 2.8 .. 3.7 → two choice cards pop left/right
      const pW = popState(t, 2.78, { dur: 0.38, seed: 4, rotAmp: 0.3, bounce: 0.1 });
      if (pW) placeSticker(this.lw, 285 + j.dx, 1010 + j.dy, { scale: 0.8 * pW.sx, rot: 0.05 + pW.rot, alpha: pW.alpha }); else this.lw.mesh.visible = false;
      const pS = popState(t, 3.28, { dur: 0.38, seed: 6, rotAmp: 0.3, bounce: 0.1 });
      if (pS) placeSticker(this.ls, 800 + j.dx, 1010 + j.dy, { scale: 0.8 * pS.sx, rot: -0.05 + pS.rot, alpha: pS.alpha }); else this.ls.mesh.visible = false;
      placeSticker(this.snowC, 285 + Math.sin(t * 1.5) * 10, 800, { scale: 0.74, rot: t * 0.7 + j.rot * 2, alpha: pW ? pW.alpha : 0 });
      placeSticker(this.fireC, 800 + Math.sin(t * 1.5 + 1) * 10, 800, { scale: 0.74, rot: -t * 0.7 + j.rot * 2, alpha: pS ? pS.alpha : 0 });
      // narrator: pointing at the question («حالا تو بگو») then smug while the viewer answers; at the very end slides back toward the right edge (hand-off to the peeking hook)
      if (t < 2.4) { placeChar(this.ch, 160, 1750, t, -0.25, { bob: 4, seed: 1, gt, scale: 0.8 }); hideLayer(this.ch2); }
      else { hideLayer(this.ch); placeChar(this.ch2, 400, 1690, t, 2.4, { bob: 4, seed: 3, gt, scale: 0.8, xOff: ramp(t, 3.85, 4.28) * 260, showAt: 2.4 }); }
      ctx.ov.motes = { n: 70, color: '#ffe27a', speed: 1.4, seed: 71, alpha: 0.9, drift: 60, size: [1.5, 5.5] };
      ctx.ov.tint = ['#2a2a7a', 0.14, 'soft-light'];
      ctx.ov.vignette = 0.5;
    }
  });
}
