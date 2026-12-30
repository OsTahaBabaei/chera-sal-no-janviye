// topic/beats_a.js — B1 hook (Sept 7 → 9), B2 March / Nowruz, B3 ten months + missing winter, B4 Jan & Feb + Janus.
import { stage, beat, addFull } from '../style/core.js';
import { W, H, CAM_Z } from '../style/engine.js';
import { makeCanvas, rng, clamp, lerp, smooth, easeInOut, easeOut, easeIn, easeOutBack, key, mix, rgba, shade, frac, hash2 } from '../style/util.js';
import { PAL, glow } from '../style/paint.js';
import { addSticker, placeSticker, popState, peelState, smT, smJitter, drawShamseh, SM_FPS } from '../style/sticker.js';
import { windowPlace } from './kit.js';
import { FW, FH, FX0, FY0 } from '../style/scenery.js';
import { addPaper, addTaz, lazy, addChar, placeChar, timelineBase, addTimeline, TL, ramp, sm, hideLayer } from './common.js';
import { charSt } from './chars.js';
import { fitPx, inkText, goldText, textW, paperNote, photoCard, cutoutSt, makeStickerFromCanvas } from './kit.js';
import { sunSt, cloudSt, snowflakeSt, drawSnowflake, blossomBranchSt, drawBlossom, ribbonSt, sealSt, stampSt, plaqueTextSt, archSt } from './deco.js';

// ============================================================================================
// B1 — HOOK: torn calendar sheet «سپتامبر / 7» where the 7 becomes a 9; narrator peeks, then shrugs
// 0.00 – 3.70   (blue, winter)
// ============================================================================================
{
  const PX = 960, PH = 900, RING_Y = 56;
  // ---- calendar sheet (content), digits drawn separately so the 7→9 flip is animated ----
  const sheet = makeCanvas(PX, PH), sg = sheet.getContext('2d');
  (() => {
    const g = sg, w = PX, h = PH;
    g.beginPath(); g.roundRect(0, 0, w, h, 30);
    const pg = g.createLinearGradient(0, 0, 0, h); pg.addColorStop(0, '#fffaf0'); pg.addColorStop(1, '#f1e3c4'); g.fillStyle = pg; g.fill();
    // header band
    g.save(); g.beginPath(); g.roundRect(0, 0, w, 260, [30, 30, 0, 0]); g.clip(); const hg = g.createLinearGradient(0, 0, 0, 260); hg.addColorStop(0, '#2f6fb5'); hg.addColorStop(1, '#1d4a86'); g.fillStyle = hg; g.fill(); g.restore();
    // binding rings
    for (let i = 0; i < 9; i++) { const x = 110 + i * (w - 220) / 8; g.beginPath(); g.roundRect(x - 22, RING_Y - 46, 44, 92, 22); g.fillStyle = '#2a2a2e'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#0c0c10'; g.stroke(); g.beginPath(); g.roundRect(x - 10, RING_Y - 40, 12, 58, 6); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fill(); }
    // month name
    inkText(g, 'سپتامبر', w / 2, 166, 150, { fill: '#fff8e6' });
    // paper texture lines
    g.strokeStyle = 'rgba(120,90,50,0.18)'; g.lineWidth = 3; g.beginPath(); g.moveTo(50, h - 110); g.lineTo(w - 50, h - 110); g.stroke();
    inkText(g, 'September', w / 2, h - 60, 54, { fill: '#1d4a86', weight: 700, dir: 'ltr' });
    g.lineWidth = 6; g.strokeStyle = '#2a1a0e'; g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, 28); g.stroke();
  })();
  const sheetSt = makeStickerFromCanvas(sheet, 14);
  // ---- the 7 sheet (blue) and the 9 sheet (red) ----
  const numSheet = (digit, col0, col1, ink) => {
    const c = makeCanvas(520, 520), g = c.getContext('2d');
    g.beginPath(); g.roundRect(0, 0, 520, 520, 46); const gr = g.createLinearGradient(0, 0, 0, 520); gr.addColorStop(0, col0); gr.addColorStop(1, col1); g.fillStyle = gr; g.fill();
    g.lineWidth = 8; g.strokeStyle = '#2a1a0e'; g.beginPath(); g.roundRect(4, 4, 512, 512, 44); g.stroke();
    goldText(g, digit, 260, 270, 400, { dir: 'ltr', shadow: false, edge: ink, top: '#ffffff', mid: '#ffe9a8', low: '#f2c45a', deep: '#c98a2a', rim: '#fff6d0' });
    return makeStickerFromCanvas(c, 14);
  };
  const sevenSt = numSheet('7', '#2f6fb5', '#173e74', '#0e2a52');
  const nineSt = numSheet('9', '#d23c30', '#8f1c16', '#4a0d0a');
  const peeking = lazy(() => charSt('peek', 600));
  const shrug = lazy(() => charSt('shrug', 700));
  const snowA = lazy(() => snowflakeSt(100)); const snowB = lazy(() => snowflakeSt(70));
  const cloudA = lazy(() => cloudSt(1.25, { color: '#eef5fb', line: '#33516f' })); const cloudB = lazy(() => cloudSt(1.0, { color: '#dfeaf5', line: '#33516f', flip: -1 }));
  const seal = lazy(() => sealSt('؟!', { r: 118, px: 120, c0: '#d24a3a', c1: '#8f1c16' }));

  beat({
    id: 'b1_hook', start: 0.0, end: 3.70,
    build() {
      addPaper('b1_paper', { base: '#efe6d2', seed: 11, wash: [[0, '#17365e', 0.66], [0.5, '#3a6c9c', 0.44], [1, '#bcd4e8', 0.26]], watermark: [540, 700, 440, 0.09, 'cold'] });
      addTaz('b1_taz', 'cold');
      // far clouds
      addSticker('b1_cA', cloudA(), -140); addSticker('b1_cB', cloudB(), -125);
      // calendar body + number sheets
      this.body = addSticker('b1_sheet', sheetSt, -40, { renderOrder: 1 });
      this.n7 = addSticker('b1_n7', sevenSt, -20, { renderOrder: 2 });
      this.n9 = addSticker('b1_n9', nineSt, -18, { renderOrder: 3 });
      this.seal = addSticker('b1_seal', seal(), 40, { renderOrder: 5 });
      this.snow1 = addSticker('b1_snow1', snowA(), 60, { renderOrder: 4 }); this.snow2 = addSticker('b1_snow2', snowB(), 80, { renderOrder: 4 });
      this.pk = addSticker('b1_peek', peeking(), 30, { renderOrder: 6 });
      this.sh = addSticker('b1_shrug', shrug(), 35, { renderOrder: 6 }); this.sh.hc = 700;
      this.sh.st.padR = 110; // the shrug pose is wider; its PNG includes empty padding on the right; anchor nudge handled in placeChar
    },
    update(t, ctx) {
      const gt = ctx.gt, D = 3.70, u = t / D, j = smJitter(gt, 1, 1.1);
      const T = 1.56; // «هفتم» is spoken ~1.51-2.17 → flip starts at 1.62
      stage.setCamera({ x: lerp(18, -14, smooth(u)) + j.dx * 0.5, y: lerp(10, -18, smooth(u)) + j.dy * 0.5, dz: lerp(0, 110, smooth(u)), zoom: lerp(1.0, 1.1, smooth(u)), roll: lerp(-0.014, 0.010, u) + j.rot * 0.3 });
      // clouds drift
      placeSticker(stage.layer('b1_cA'), 150 + t * 16, 560 + Math.sin(t * 0.9) * 8, { scale: 1.0, rot: j.rot });
      placeSticker(stage.layer('b1_cB'), 900 - t * 12, 1330 + Math.sin(t * 0.7 + 1) * 8, { scale: 1.0, rot: j.rot });
      // calendar: pops in, then gets shaken twice when the «7» flips
      const shakeAmt = (t > T && t < T + 0.5) ? Math.exp(-(t - T) * 7) * 14 : 0;
      const pop = popState(t, -0.15, { dur: 0.42, seed: 3, rotAmp: 0.12 });
      const bx = 540 + Math.sin(gt * 57) * shakeAmt * 0.7 + j.dx, by = 690 - lerp(0, 22, smooth(u)) + Math.cos(gt * 49) * shakeAmt * 0.6 + j.dy;
      const bs = 0.76 * pop.sx;
      placeSticker(this.body, bx, by, { scale: bs, rot: -0.045 + Math.sin(t * 2.2) * 0.006 + j.rot + pop.rot, alpha: pop.alpha });
      // the 7 sheet sits in the lower field of the calendar
      const nx = bx - 130, ny = by + 150; // design offset of the digit window inside the sheet (scaled)
      const nScale = 0.60 * bs;
      // 7: pops in with the sheet, peels off when flipped
      const pe7 = peelState(t, T, { dur: 0.34, dir: 1 });
      if (pe7) { placeSticker(this.n7, nx, ny + pe7.dy - 10, { scale: nScale * pe7.scale, rot: -0.03 + pe7.rot, alpha: pe7.alpha }); }
      else placeSticker(this.n7, nx, ny, { scale: nScale, rot: -0.03 + j.rot * 0.6, alpha: pop.alpha });
      // 9: drops in after the 7 peels (flip feel: comes from the top edge, slightly larger, lands with a bounce)
      const p9 = popState(t, T + 0.22, { dur: 0.36, seed: 9, rotAmp: 0.5, bounce: 0.12 });
      if (p9) placeSticker(this.n9, nx, ny + 8 - (1 - smooth(clamp((t - T - 0.22) / 0.22))) * -30, { scale: nScale * p9.sx * 1.02, rot: 0.03 + p9.rot, alpha: p9.alpha });
      else { this.n9.mesh.visible = false; }
      // red «؟!» seal stamps onto the corner once the 9 lands
      const ps = popState(t, T + 0.42, { dur: 0.3, seed: 4, rotAmp: 0.3, bounce: 0.1 });
      if (ps) placeSticker(this.seal, 858, 420 + (1 - ps.sx) * 40, { scale: 0.8 * ps.sx, rot: 0.16 + ps.rot, alpha: ps.alpha });
      else { this.seal.mesh.visible = false; }
      // snowflakes floating in front
      placeSticker(this.snow1, 120 + Math.sin(t * 0.8) * 26 + t * 10, 420 + t * 34, { scale: 0.9, rot: t * 0.5 + j.rot * 2 });
      placeSticker(this.snow2, 980 - t * 8, 1300 - ((t * 60) % 120), { scale: 0.85, rot: -t * 0.4 + j.rot * 2 });
      // narrator: peeks from the right edge (head + hand on the frame edge), then at «چرا ماه نهمه؟!» swaps to the shrug at centre-bottom
      const tSwap = 2.66;
      if (t < tSwap) {
        const pp = popState(t, -0.1, { dur: 0.42, seed: 5, rotAmp: 0.08 });
        const pkL = this.pk; const hc = 600; pkL.hc = hc; const x = lerp(1010, 905, easeOut(clamp(t / 0.45))) - (t > tSwap - 0.22 ? 260 * smooth((t - (tSwap - 0.22)) / 0.22) : 0);
        placeSticker(pkL, x + j.dx, 1560 - hc / 2 + j.dy + Math.sin(gt * 2.2) * 4, { scale: 0.9 * pp.sx, rot: -0.04 + j.rot, alpha: pp.alpha });
        hideLayer(this.sh);
      } else {
        hideLayer(this.pk);
        placeChar(this.sh, 360, 1716, t, tSwap, { bob: 5, seed: 2, gt, scale: 0.86, showAt: tSwap });
      }
      // overlays: winter blue, soft snow, bokeh
      ctx.ov.snow = { n: 42, density: 0.7, alpha: 0.7, size: [2, 6], wind: -50, fall: 130, seed: 51 };
      ctx.ov.tint = ['#1b4a86', 0.26, 'soft-light'];
      ctx.ov.vignette = 0.46;
    }
  });
}

// ============================================================================================
// B2 — «سال رومی‌ها از مارس شروع می‌شد؛ نزدیک بهار، تقریباً مثل نوروز خودمون»
// 3.70 – 10.00   (beige→green/gold, spring)
// ============================================================================================
{
  const fastiCard = lazy(() => photoCard('fasti', 640, 330, { caption: 'تقویم رومی', capH: 74, tape: '#7fb069', tapeRot: -0.05, seed: 2 }));
  const haftsinCard = lazy(() => photoCard('haftsin', 560, 520, { caption: 'هفت‌سین نوروز', capH: 76, tape: '#e08a2a', tapeRot: 0.05, seed: 3 }));
  const marchPlaque = lazy(() => plaqueTextSt('مارس', { px: 150, W: 560, H: 220, rim: '#e9b847', c0: '#2f5a2a', c1: '#16301a' }));
  const sun = lazy(() => sunSt(150, { c0: '#fff8d8', c1: '#f6c04a', c2: '#b0691a', rays: 16 }));
  const blos1 = lazy(() => blossomBranchSt(460, 340, { seed: 5 }));
  const blos2 = lazy(() => blossomBranchSt(420, 320, { seed: 12, c: '#ffd1dc', cd: '#d9557c' }));
  const cloud1 = lazy(() => cloudSt(1.15, { color: '#fffaf0', line: '#6b7a4a' }));
  const cloud2 = lazy(() => cloudSt(0.95, { color: '#fff3d6', line: '#8a6a2a', flip: -1 }));
  const eq = lazy(() => plaqueTextSt('تقریباً!', { px: 110, W: 480, H: 180, rim: '#f6cf5a', c0: '#4a5a20', c1: '#222a0e' }));
  const ribbon = lazy(() => ribbonSt('نه، تقریباً', { px: 62, fill: '#fbf3df', fill2: '#e9d7ac', stroke: '#5a3410', ink: '#2a1a0e', arrow: 0 }));
  const bubble = lazy(() => plaqueTextSt('مثل نوروز خودمون', { px: 86, W: 820, H: 200, rim: '#f6cf5a', c0: '#7a3a14', c1: '#3a1a08' }));

  beat({
    id: 'b2_march', start: 3.70, end: 10.00,
    build() {
      addPaper('b2_paper', { base: '#f0e6c8', seed: 17, wash: [[0, '#3a7a3a', 0.50], [0.45, '#7fae52', 0.40], [1, '#f2c45a', 0.42]], watermark: [540, 760, 450, 0.10, 'turq'] });
      addTaz('b2_taz', 'turq');
      addSticker('b2_sun', sun(), -150);
      addSticker('b2_c1', cloud1(), -120); addSticker('b2_c2', cloud2(), -110);
      this.fasti = addSticker('b2_fasti', fastiCard(), -60, { renderOrder: 1 });
      this.march = addSticker('b2_march', marchPlaque(), -40, { renderOrder: 2 });
      this.b1 = addSticker('b2_blos1', blos1(), 30, { renderOrder: 3 });
      
      this.haf = addSticker('b2_haftsin', haftsinCard(), -30, { renderOrder: 5 });
      this.eq = addSticker('b2_eq', eq(), 40, { renderOrder: 6 });
      this.b2 = addSticker('b2_blos2', blos2(), 60, { renderOrder: 7 });
      this.ch = addChar('b2_char', 'explain', 640, 10); this.ch.hc = 640;
    },
    update(t, ctx) {
      const gt = ctx.gt, T = 3.70, D = 6.30, u = t / D, j = smJitter(gt, 2, 1.0);
      stage.setCamera({ x: lerp(-16, 14, smooth(u)) + j.dx * 0.5, y: lerp(6, -18, smooth(u)) + j.dy * 0.5, dz: lerp(0, 100, smooth(u)), zoom: lerp(1.0, 1.08, smooth(u)), roll: lerp(0.010, -0.008, u) + j.rot * 0.3 });
      placeSticker(stage.layer('b2_sun'), 790 + Math.sin(t * 0.5) * 10, 520 + Math.cos(t * 0.4) * 8, { scale: 0.95, rot: 0.08 * Math.sin(t * 0.5) + j.rot, alpha: clamp(t / 0.25) });
      placeSticker(stage.layer('b2_c1'), 190 + t * 14, 640 + Math.sin(t * 0.7) * 8, { scale: 1, rot: j.rot });
      placeSticker(stage.layer('b2_c2'), 880 - t * 10, 1150 + Math.sin(t * 0.6 + 1) * 8, { scale: 1, rot: j.rot });
      // Part 1 (t 0..2.9): Roman calendar card + «مارس» plaque; Part 2 (t ≥ 2.95): spring blossoms + haft-sin card + «تقریباً» ribbon
      const tHaf = 2.95;
      windowPlace(this.fasti, 430 + j.dx, 690 + j.dy, t, 0.25, tHaf + 0.1, { scale: 0.86, rot: -0.07, seed: 4, rotAmp: 0.22, peelDir: -1 });
      windowPlace(this.march, 700 + j.dx, 980 + j.dy, t, 0.95, tHaf + 0.15, { scale: 0.86, rot: 0.05, seed: 7, rotAmp: 0.3 });
      windowPlace(this.b1, 175 + j.dx, 520 + j.dy, t, tHaf - 0.05, null, { scale: 0.95, rot: -0.1 + 0.03 * Math.sin(t * 1.5), seed: 3, rotAmp: 0.3 });
      windowPlace(this.haf, 400 + j.dx, 880 + j.dy, t, tHaf + 0.1, null, { scale: 0.84, rot: 0.03, seed: 8, rotAmp: 0.2 });
      windowPlace(this.eq, 775 + j.dx, 1235 + j.dy, t, 5.25, null, { scale: 0.88, rot: -0.05, seed: 5, rotAmp: 0.3 });
      windowPlace(this.b2, 905 + j.dx, 1500 + j.dy, t, 4.55, null, { scale: 0.82, rot: 0.16 + 0.03 * Math.sin(t * 1.4 + 1), seed: 6, rotAmp: 0.3 });
      // narrator: explaining (left-bottom) during part 1, stays in part 2
      placeChar(this.ch, 190, 1745, t, -0.2, { bob: 4, seed: 1, gt, scale: 0.9 });
      ctx.ov.motes = { n: 34, color: '#fff0a8', speed: 0.9, seed: 12, alpha: 0.75, drift: 40 };
      ctx.ov.tint = ['#7fae52', 0.10, 'soft-light'];
      ctx.ov.vignette = 0.46;
    }
  });
}
