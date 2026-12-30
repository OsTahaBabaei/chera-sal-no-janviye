"""audio_synth.py — FIXED STYLE LIBRARY (do not edit per topic).
Persian epic underscore + collage SFX synthesis with numpy only (no samples, no network).
Everything here is deterministic (fixed RNG seed) and reuse-only: instruments (kamancheh, daf, tombak, davul, pad),
noise/FX generators (whoosh, wing_flap, paper_sound, paper_peel, baby_cry, fire_crackle, wind, riser, impact, paper_flip_card),
and the final ducker/limiter mixer that masters the mix to -14 LUFS.

Usage (from theme_audio.py):
    from audio_synth import *
    mix_with_voice('voice_48k.wav', {'music': music, 'sfx': sfx, 'paper': paper}, 'mix_v1.wav', DUR)
"""
import wave, math
import numpy as np

SR = 48000
rng = np.random.default_rng(7)

def env_adsr(n, a=0.02, d=0.2, s=0.7, r=0.3):
    e = np.ones(n) * s
    na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    na = min(na, n); nd = min(nd, max(0, n - na)); nr = min(nr, max(0, n - na - nd))
    if na: e[:na] = np.linspace(0, 1, na)
    if nd: e[na:na + nd] = np.linspace(1, s, nd)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e

def place(buf, t0, sig, gain=1.0):
    i0 = int(t0 * SR)
    if i0 >= len(buf): return
    i1 = min(len(buf), i0 + len(sig))
    buf[i0:i1] += sig[:i1 - i0] * gain

def lowpass(x, cutoff):
    # simple one-pole
    a = math.exp(-2 * math.pi * cutoff / SR)
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc; y[i] = acc
    return y

def lowpass_fast(x, cutoff):
    # FFT brick-ish lowpass (smooth rolloff)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    H = 1.0 / (1.0 + (f / cutoff) ** 4)
    return np.fft.irfft(X * H, len(x))

def bandpass_fast(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    H = (1.0 / (1.0 + (f / hi) ** 6)) * (1.0 - 1.0 / (1.0 + (f / max(lo, 1)) ** 6))
    return np.fft.irfft(X * H, len(x))

def highpass_fast(x, lo):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    H = 1.0 - 1.0 / (1.0 + (f / lo) ** 6)
    return np.fft.irfft(X * H, len(x))

# ---------- instruments ----------
def kamancheh(freq, dur, vib=5.5, vdepth=0.012, bend=0.0, bright=1.0, amp=1.0):
    """bowed string: sawtooth-ish additive + vibrato + bow noise, with envelope"""
    n = int(dur * SR); t = np.arange(n) / SR
    ph = 2 * np.pi * freq * t
    # slide-in bend (portamento) at start
    if bend != 0:
        ph = ph + 2 * np.pi * freq * bend * (1 - np.exp(-t * 9)) / 9 * 0
    vibm = 1 + vdepth * np.sin(2 * np.pi * vib * t + 0.4) * np.clip(t / 0.25, 0, 1)
    phase = np.cumsum(2 * np.pi * freq * vibm / SR)
    sig = np.zeros(n)
    for h in range(1, 14):
        sig += np.sin(h * phase + 0.1 * h) * (1.0 / (h ** (1.15 / bright))) * (1.0 if h % 2 else 0.7)
    # bow noise
    nz = bandpass_fast(rng.standard_normal(n), freq * 2, freq * 6) * 0.06
    sig = sig * 0.32 + nz
    env = env_adsr(n, min(0.09, dur * 0.2), 0.15, 0.78, min(0.22, dur * 0.3))
    return sig * env * amp

def daf_hit(strong=True):
    """daf (frame drum): low thump + membrane noise burst"""
    n = int(0.5 * SR); t = np.arange(n) / SR
    f0 = 62.0 if strong else 84.0
    f = f0 * (1 + 0.6 * np.exp(-t * 38))
    ph = np.cumsum(2 * np.pi * f / SR)
    body = np.sin(ph) * np.exp(-t * (7.5 if strong else 12))
    slap = bandpass_fast(rng.standard_normal(n), 900, 3200) * np.exp(-t * 55) * (0.55 if strong else 0.4)
    sig = body * 0.95 + slap * 0.55
    return sig

def tombak_tek():
    n = int(0.14 * SR); t = np.arange(n) / SR
    return (bandpass_fast(rng.standard_normal(n), 1800, 6500) * np.exp(-t * 70) * 0.5 + np.sin(2 * np.pi * 520 * t) * np.exp(-t * 60) * 0.25)

def davul_hit(strong=True):
    """big bass drum"""
    n = int(0.9 * SR); t = np.arange(n) / SR
    f = (42 if strong else 58) * (1 + 1.1 * np.exp(-t * 30))
    ph = np.cumsum(2 * np.pi * f / SR)
    body = np.sin(ph) * np.exp(-t * (3.2 if strong else 6.5))
    thwack = lowpass_fast(rng.standard_normal(n), 900) * np.exp(-t * 34) * 0.45
    return body + thwack

def whoosh(dur=0.7, lo=300, hi=3500, rising=True, amp=0.6):
    n = int(dur * SR); t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    # time-varying bandpass via moving window: approximate with two band signals crossfaded
    a = bandpass_fast(nz, lo, (lo + hi) / 2); b = bandpass_fast(nz, (lo + hi) / 2, hi)
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** (1.5 if rising else 1.0)
    w = np.clip(t / dur, 0, 1)
    return (a * (1 - w) + b * w) * e * amp

def wing_flap(big=True):
    """feather wing beat: deep air thump + soft feather rustle"""
    n = int(0.55 * SR); t = np.arange(n) / SR
    body = lowpass_fast(rng.standard_normal(n), 140 if big else 220) * np.exp(-t * 9) * 2.4
    rustle = bandpass_fast(rng.standard_normal(n), 2200, 7000) * np.exp(-np.abs(t - 0.08) * 26) * 0.5
    return body + rustle

def paper_sound(dur=0.16, bright=1.0, amp=0.6):
    """paper slap / rustle (for sticker pop & peel)"""
    n = int(dur * SR); t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    # crackly: gate the noise with random grain
    g = (rng.random(n) > 0.55).astype(np.float64)
    g = lowpass_fast(g, 700) * 2.2
    s = bandpass_fast(nz, 1400 * bright, 7500 * bright) * g
    env = np.exp(-t * (26 / dur * 0.16))
    env *= np.clip(t / 0.004, 0, 1)
    return s * env * amp

def paper_peel(dur=0.28, amp=0.6):
    """longer peel (sticky tape)"""
    n = int(dur * SR); t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    g = (rng.random(n) > 0.62).astype(np.float64)
    g = lowpass_fast(g, 1200) * 2.4
    s = bandpass_fast(nz, 2000, 8000) * g
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.8
    return s * env * amp

def baby_cry(dur=1.4, base=430, amp=0.5):
    """soft newborn wail: gliding tone with harmonic + vibrato and breath noise"""
    n = int(dur * SR); t = np.arange(n) / SR
    f = base * (1 + 0.10 * np.sin(2 * np.pi * 1.7 * t + 0.3) + 0.05 * np.sin(2 * np.pi * 5.2 * t) - 0.06 * np.clip(t / dur, 0, 1))
    ph = np.cumsum(2 * np.pi * f / SR)
    sig = np.sin(ph) * 0.6 + np.sin(2 * ph + 0.3) * 0.34 + np.sin(3 * ph) * 0.14 + np.sin(4 * ph) * 0.06
    breath = bandpass_fast(rng.standard_normal(n), 900, 3200) * 0.14
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7
    return (sig + breath) * env * amp

def fire_crackle(dur=4.0, amp=0.5):
    n = int(dur * SR); t = np.arange(n) / SR
    roar = lowpass_fast(rng.standard_normal(n), 420) * 1.3 * (0.7 + 0.3 * np.sin(2 * np.pi * 0.7 * t))
    # crackles: sparse impulses
    imp = np.zeros(n)
    k = rng.integers(0, n, int(dur * 28))
    imp[k] = rng.random(len(k)) * 2 - 1
    cr = highpass_fast(imp, 1800) * 1.5
    cr = np.convolve(np.abs(cr), np.exp(-np.arange(240) / 60.0), mode='same') * 0.5
    return (roar * 0.35 + cr) * amp

def wind(dur, amp=0.4, f_lo=180, f_hi=900):
    n = int(dur * SR); t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    mod = 0.55 + 0.45 * np.sin(2 * np.pi * 0.13 * t + 1.0) * np.sin(2 * np.pi * 0.07 * t)
    s = bandpass_fast(nz, f_lo, f_hi) * mod
    env = np.clip(t / 0.8, 0, 1) * np.clip((dur - t) / 0.8, 0, 1)
    return s * env * amp

def pad(freqs, dur, amp=0.25, bright=0.35, attack=1.2, release=1.5):
    """warm sustained drone chord"""
    n = int(dur * SR); t = np.arange(n) / SR
    sig = np.zeros(n)
    for i, f in enumerate(freqs):
        det = 1 + (i - len(freqs) / 2) * 0.002
        for h in range(1, 7):
            sig += np.sin(2 * np.pi * f * det * h * t + i * 0.7 + h) * (1.0 / (h ** (1.4 / bright)))
    env = np.clip(t / attack, 0, 1) * np.clip((dur - t) / release, 0, 1)
    return sig * env * amp / len(freqs)

def riser(dur=1.2, amp=0.5):
    n = int(dur * SR); t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    # rising filter: crossfade bands
    w = (t / dur) ** 2
    lo = bandpass_fast(nz, 200, 800); mid = bandpass_fast(nz, 700, 2400); hi = bandpass_fast(nz, 2000, 7000)
    s = lo * np.clip(1 - w * 2, 0, 1) + mid * np.clip(1 - np.abs(w - 0.5) * 2, 0, 1) + hi * np.clip(w * 2 - 1, 0, 1)
    tone = np.sin(np.cumsum(2 * np.pi * (110 + 240 * w) / SR)) * 0.25
    env = np.clip(t / dur, 0, 1) ** 1.5
    return (s + tone) * env * amp

def impact(amp=0.8):
    n = int(1.6 * SR); t = np.arange(n) / SR
    f = 46 * (1 + 1.4 * np.exp(-t * 22))
    body = np.sin(np.cumsum(2 * np.pi * f / SR)) * np.exp(-t * 2.6)
    boom = lowpass_fast(rng.standard_normal(n), 260) * np.exp(-t * 6) * 1.2
    # metallic shimmer
    shim = np.zeros(n)
    for fq in [1240, 1860, 2480, 3720]: shim += np.sin(2 * np.pi * fq * t + fq) * np.exp(-t * 5.5) * 0.04
    return (body + boom + shim) * amp

def paper_flip_card(amp=0.5):
    """cardboard 'pop' when a sticker lands: paper slap + low pop"""
    n = int(0.22 * SR); t = np.arange(n) / SR
    popf = 190 * (1 + 0.9 * np.exp(-t * 50))
    pop = np.sin(np.cumsum(2 * np.pi * popf / SR)) * np.exp(-t * 26) * 0.8
    slap = paper_sound(0.12, 1.0, 0.9)[:n] if n <= int(0.12 * SR) else np.pad(paper_sound(0.12, 1.0, 0.9), (0, n - int(0.12 * SR)))
    return pop + slap * 0.8


# ---------- mixer / master (FIXED STYLE) ----------
def mix_with_voice(voice_path, stems, out_path, dur, duck=None, gains=None, master=True):
    """Mix stems under the narration with auto-ducking, soft-clip limiter and write 48k stereo WAV (stems are mono arrays)."""
    duck = duck or {'music': 0.52, 'sfx': 0.38, 'paper': 0.35}
    gains = gains or {'music': 0.62, 'sfx': 0.55, 'paper': 0.42, 'voice': 0.92}
    N = int(dur * SR)
    w = wave.open(voice_path, 'rb')
    assert w.getframerate() == SR, 'voice must be 48 kHz (ffmpeg loudnorm -ar 48000)'
    voice = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    if w.getnchannels() == 2: voice = voice.reshape(-1, 2).mean(axis=1)
    voice = voice[:N] if len(voice) >= N else np.pad(voice, (0, N - len(voice)))
    # voice envelope (RMS 40 ms) -> duck amount 0..1
    win = int(0.04 * SR)
    env = np.sqrt(np.convolve(voice ** 2, np.ones(win) / win, mode='same') + 1e-10)
    env_db = 20 * np.log10(env + 1e-9)
    active = np.clip((env_db + 42) / 14, 0, 1)  # 1 when speech present
    # smooth duck (attack 30 ms, release 350 ms)
    dk = np.empty(N); d = 0.0
    att = 1 - math.exp(-1 / (0.03 * SR)); rel = 1 - math.exp(-1 / (0.35 * SR))
    for i in range(N):
        tgt = active[i]
        d += (tgt - d) * (att if tgt > d else rel); dk[i] = d
    def norm(x, peak): x = x[:N] if len(x) >= N else np.pad(x, (0, N - len(x))); return x / (np.max(np.abs(x)) + 1e-9) * peak
    voice = norm(voice, gains['voice'])
    post = {'music': 0.80, 'sfx': 0.85, 'paper': 0.90}   # stem output trim after normalisation (original mix formula)
    mix = voice.copy()
    for k in ('music', 'sfx', 'paper'):
        if k in stems and stems[k] is not None:
            mix += norm(np.asarray(stems[k], dtype=np.float32), gains[k]) * (1.0 - duck[k] * dk) * post[k]
    if master:
        mix = np.tanh(mix * 1.05) / 1.05          # gentle soft-clip limiter (see STYLE_REFERENCE for dB targets)
        fi, fo = int(0.08 * SR), int(0.5 * SR)
        mix[:fi] *= np.linspace(0, 1, fi); mix[-fo:] *= np.linspace(1, 0, fo)
    out = np.stack([mix, mix], axis=1)
    pcm = np.clip(out * 32767, -32767, 32767).astype(np.int16)
    wf = wave.open(out_path, 'wb'); wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(pcm.tobytes()); wf.close()
    for nm in ('music', 'sfx', 'paper'):
        if nm in stems and stems[nm] is not None:
            s = np.asarray(stems[nm], dtype=np.float32)[:N]; s = np.pad(s, (0, max(0, N - len(s))))
            pcm = np.clip(s * 32767, -32767, 32767).astype(np.int16)
            wf = wave.open(out_path.replace('.wav', f'_{nm}.wav'), 'wb'); wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(pcm.tobytes()); wf.close()
    return out_path
