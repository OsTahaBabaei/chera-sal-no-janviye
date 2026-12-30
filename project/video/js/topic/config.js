// topic/config.js — timing config for «چرا سال نو از اول ژانویه شروع می‌شه؟» (duration = voice = 58.98 s)
// Beat boundaries sit on the narration pauses measured from the voice track.
export const TRANSITIONS = [
  { t0: 4.26 - 0.22, t1: 4.26 + 0.34, kind: 'feather', dir: 1 },    // B1 hook -> B2 March
  { t0: 10.00 - 0.24, t1: 10.00 + 0.34, kind: 'feather', dir: -1 },  // B2 -> B3 ten months
  { t0: 14.66 - 0.22, t1: 14.66 + 0.34, kind: 'feather', dir: 1 },   // B3 -> B4 Jan & Feb added
  { t0: 17.30 - 0.22, t1: 17.30 + 0.34, kind: 'feather', dir: -1 },  // B4 -> B5 Janus (Roman red/gold)
  { t0: 25.30 - 0.26, t1: 25.30 + 0.38, kind: 'feather', dir: 1 },   // B5 -> B6 153 BC
  { t0: 33.56 - 0.22, t1: 33.56 + 0.34, kind: 'feather', dir: -1 },  // B6 -> B7 Caesar
  { t0: 38.78 - 0.22, t1: 38.78 + 0.34, kind: 'feather', dir: 1 },   // B7 -> B8 story not over (25 March, medieval purple)
  { t0: 45.00 - 0.22, t1: 45.00 + 0.34, kind: 'ink', dir: -1 },      // B8 -> B9 1582 (ink in water, night ink)
  { t0: 50.66 - 0.24, t1: 50.66 + 0.38, kind: 'feather', dir: 1 },   // B9 -> B10 England 1752
  { t0: 54.70 - 0.26, t1: 54.70 + 0.40, kind: 'ink', dir: -1 },      // B10 -> B11 night finale (loops to the hook)
];
// ink-wash seeds for kind:'ink' transitions (indigo night ink)
export const INK_SEEDS = [
  { x: 540, y: 900, r: 1500, delay: 0.0, seed: 2, a: 0.95, color: '#141238' },
  { x: 260, y: 520, r: 800, delay: 0.1, seed: 5, a: 0.85, color: '#2a2466' },
  { x: 830, y: 1340, r: 840, delay: 0.12, seed: 7, a: 0.85, color: '#1c1a4a' },
];
export const INK_COLOR = '#12102e';
export const FADE_IN = 0.35, FADE_OUT = 0.55;
export const WIPE_COLORS = { core: '#fff3c9', mid: '#e9b847', edge: '#8a5a14', sparkle: '#fff3c9' };
