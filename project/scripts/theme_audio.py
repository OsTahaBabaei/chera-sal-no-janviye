"""theme_audio.py — TOPIC audio arrangement for «چرا سال نو از اول ژانویه شروع می‌شه؟»
The attached music.mp3 IS the background music (no other music is synthesized): cut to voice length, 2 s fade-out at the end,
ducked in dB under narration (≈20 dB below voice while speaking, ≈14 dB in pauses, smooth 30 ms / 350 ms ramps).
SFX + paper / stop-motion sounds come from the fixed numpy library audio_synth.py and stay under the narration.
usage: python theme_audio.py <voice_48k.wav> <music.mp3> <out_mix.wav> [duration=58.98]
"""
import sys, math, subprocess
import numpy as np
from audio_synth import *

DUR = float(sys.argv[4]) if len(sys.argv) > 4 else 58.98
N = int(DUR * SR)

# ---------- voice ----------
def read_wav_stereo(path):
    w = wave.open(path, 'rb')
    assert w.getframerate() == SR
    d = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    return d.reshape(-1, 2) if w.getnchannels() == 2 else np.stack([d, d], axis=1)

voice = read_wav_stereo(sys.argv[1])[:N]
if len(voice) < N: voice = np.pad(voice, ((0, N - len(voice)), (0, 0)))
vm = voice.mean(axis=1)

# ---------- music (attached mp3 → 48k stereo float) ----------
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[2], '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
mus = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)[:N]
if len(mus) < N: mus = np.pad(mus, ((0, N - len(mus)), (0, 0)))
mus = mus.copy()

# ---------- narration activity envelope (same detector as audio_synth.mix_with_voice) ----------
win = int(0.04 * SR)
env = np.sqrt(np.convolve(vm.astype(np.float64) ** 2, np.ones(win) / win, mode='same') + 1e-10)
env_db = 20 * np.log10(env + 1e-9)
active = np.clip((env_db + 42) / 14, 0, 1)
dk = np.empty(N); d = 0.0
att = 1 - math.exp(-1 / (0.03 * SR)); rel = 1 - math.exp(-1 / (0.35 * SR))
for i in range(N):
    tgt = active[i]; d += (tgt - d) * (att if tgt > d else rel); dk[i] = d

rms_db = lambda x: 10 * np.log10(np.mean(x ** 2) + 1e-12)
speech = active > 0.7; pause = active < 0.10   # steady speech / true pause samples (the ducked envelope never reaches the bottom of short pauses)
v_speech_db = rms_db(vm[speech])
m_speech_db = rms_db(mus.mean(axis=1)[speech])
m_pause_db = rms_db(mus.mean(axis=1)[pause])
# target: music RMS = voice speech RMS − 20 dB in speech, − 14 dB in pauses
g_speech = v_speech_db - 20.0 - m_speech_db
g_pause = v_speech_db - 14.0 - m_pause_db
print(f'voice speech RMS {v_speech_db:.2f} dB | music speech-window {m_speech_db:.2f} dB, pause-window {m_pause_db:.2f} dB')
print(f'music gain: speech {g_speech:.2f} dB, pause {g_pause:.2f} dB  (pause is {g_pause - g_speech:+.2f} dB vs speech)')
g_db = g_pause + (g_speech - g_pause) * dk
g_lin = 10 ** (g_db / 20)
# 2.0 s fade-out on the music at the end (cosine), then apply gain
fo = int(2.0 * SR)
fade = np.ones(N); fade[-fo:] = 0.5 * (1 + np.cos(np.linspace(0, np.pi, fo)))
mus_out = mus * (g_lin * fade)[:, None]

# ---------- SFX + paper stems (fixed synth library) ----------
sfx = np.zeros(N)    # whooshes for the feather wipes / ink dissolves + a few stamps
paper = np.zeros(N)  # sticker pops / peels / 12 fps paper ticks

CUTS = [4.26, 10.00, 14.66, 17.30, 25.30, 33.56, 38.78, 45.00, 50.66, 54.70]
for tc in CUTS:
    place(sfx, tc - 0.2, whoosh(0.55, 380, 3200, True, 0.26), 1.0)
    place(paper, tc - 0.25, paper_peel(0.4, 0.34), 1.0)
# soft impacts on the stamps / key reveals (B1 flip 1.78, B5 Janus 17.55, B6 «سیاست» 31.25, B7 check 37.9, B10 «زیر بار نرفت» 53.6, B11 first burst 54.85)
for (t0, a) in [(1.80, 0.22), (17.60, 0.28), (31.25, 0.26), (37.90, 0.28), (53.60, 0.3), (54.85, 0.34)]:
    place(sfx, t0, impact(a), 1.0)
# sticker pops: hook card + 7→9 + seal, B3 ten months (10 cards), B4 two cards + tag, B5 arch/janus/name, B6 badge/cal, B7 badge/bust, B8 25/annunciation, B9 badge, B10 badge/stamp, B11 two choices
POPS = [0.0, 1.56, 1.78, 2.0, 2.9, 3.1, 3.3, 3.5, 3.7, 3.9, 4.1, 4.3, 14.68, 15.32, 15.9, 17.37, 17.62, 18.3, 25.56, 29.35, 29.85, 33.9, 34.12, 36.42, 43.23, 43.83, 45.85, 46.8, 48.1, 51.04, 52.3, 53.6, 57.48, 58.0]
for k, t0 in enumerate(POPS):
    place(paper, t0, paper_flip_card(0.30 * (1.0 if k % 2 == 0 else 0.85)), 1.0)
# peels just before the interims inside beats
for t0 in [7.0, 16.9, 21.0, 32.65, 36.3, 43.1, 49.4, 55.8]:
    place(paper, t0, paper_peel(0.28, 0.26), 1.0)
# gentle paper texture through the whole video at 12 fps (stop-motion feel)
step = 1.0 / 12.0
for k in range(int(DUR / step)):
    if rng.random() < 0.55:
        place(paper, k * step, paper_sound(0.05, 0.8 + rng.random() * 0.6, 0.035 + 0.045 * rng.random()), 1.0)

# ---------- stem trims (same idea as reference: each stem peak-normalised, then ducked a little under speech) ----------
def norm_peak(x, peak):
    x = x[:N] if len(x) >= N else np.pad(x, (0, N - len(x)))
    return x / (np.max(np.abs(x)) + 1e-9) * peak
sfx_n = norm_peak(sfx, 0.5)
pap_n = norm_peak(paper, 0.42)
duck_s = 1.0 - 0.38 * dk   # −4.2 dB under narration
duck_p = 1.0 - 0.35 * dk   # −3.7 dB under narration
mix = voice.astype(np.float64) + mus_out + (sfx_n * 0.85 * duck_s)[:, None] + (pap_n * 0.90 * duck_p)[:, None]

# gentle soft-clip limiter (same formula as the fixed mixer) + micro fades at the very ends
mix = np.tanh(mix * 1.05) / 1.05
fi, fo2 = int(0.06 * SR), int(0.4 * SR)
mix[:fi] *= np.linspace(0, 1, fi)[:, None]
mix[-fo2:] *= np.linspace(1, 0, fo2)[:, None]

pcm = np.clip(mix * 32767.0, -32767, 32767).astype(np.int16)
wf = wave.open(sys.argv[3], 'wb'); wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(pcm.tobytes()); wf.close()
# diagnostics: music-only level during speech / pauses
m_only_db = 20 * np.log10(np.sqrt(np.mean((mus_out.mean(axis=1)[speech]) ** 2)) + 1e-12)
p_only_db = 20 * np.log10(np.sqrt(np.mean((mus_out.mean(axis=1)[pause]) ** 2)) + 1e-12)
print(f'after gains: music in speech {m_only_db:.2f} dB RMS (voice {v_speech_db:.2f} → {v_speech_db - m_only_db:.1f} dB below), in pauses {p_only_db:.2f} dB ({v_speech_db - p_only_db:.1f} dB below)')
print('mix written', sys.argv[3], 'len', DUR)
