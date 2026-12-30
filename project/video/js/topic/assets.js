// topic/assets.js — every image used by this video (the 10 character PNGs + curated photo cards).
// All of them are fully loaded (decoded) before the timeline reports ready, so no sticker is ever built from a half-loaded image.
const SRC = {
  c01: 'assets/char/01_thinking.png', c02: 'assets/char/02_explaining.png', c03: 'assets/char/03_pointing.png',
  c04: 'assets/char/04_side_look.png', c05: 'assets/char/05_peeking.png', c06: 'assets/char/06_shush.png',
  c07: 'assets/char/07_bored.png', c08: 'assets/char/08_surprised.png', c09: 'assets/char/09_shrug.png', c10: 'assets/char/10_smug.png',
  janus: 'assets/janus_herm.png', caesar: 'assets/caesar_bust.png', gregory: 'assets/gregory_card.jpg', calendarium: 'assets/calendarium_1582.jpg',
  annunciation: 'assets/annunciation.jpg', george: 'assets/george2_card.jpg', haftsin: 'assets/haftsin.jpg', fireworks: 'assets/fireworks.jpg',
  fasti: 'assets/fasti.jpg', hogarth: 'assets/hogarth.jpg', forum: 'assets/forum.jpg',
};
const IMG = {};
const loads = Object.entries(SRC).map(([k, src]) => new Promise((res, rej) => {
  const im = new Image();
  im.onload = () => { IMG[k] = im; res(); };
  im.onerror = () => rej(new Error('asset failed: ' + src));
  im.src = src;
}));
const fontLoads = ['900 60px Vazirmatn', '700 40px Vazirmatn', '400 30px Vazirmatn'].map(f => document.fonts.load(f).catch(() => null));
export const assetsReady = Promise.all([...loads, ...fontLoads]).then(() => document.fonts.ready).then(() => { window.__assetsLoaded = true; return true; });
export function img(k) { const im = IMG[k]; if (!im) throw new Error('asset not loaded: ' + k); return im; }

// main.js (fixed) sets window.__ready = true after fonts. Hold that flag back until every image has loaded.
let realReady = false, requested = false;
Object.defineProperty(window, '__ready', {
  configurable: true,
  get() { return realReady; },
  set(v) {
    if (v === true) { requested = true; assetsReady.then(() => { if (requested) realReady = true; }); }
    else realReady = v;
  },
});
