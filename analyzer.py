import librosa
import numpy as np

PITCH_CLASSES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
MAJOR_PROFILE = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
MINOR_PROFILE = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
MAJOR_INTERVALS = [0, 2, 4, 5, 7, 9, 11]
MINOR_INTERVALS = [0, 2, 3, 5, 7, 8, 10]

CAMELOT_MAP = {
    'C Major': '8B',  'C# Major': '3B',  'D Major': '10B', 'D# Major': '5B',
    'E Major': '12B', 'F Major': '7B',   'F# Major': '2B', 'G Major': '9B',
    'G# Major': '4B', 'A Major': '11B',  'A# Major': '6B', 'B Major': '1B',
    'C Minor': '5A',  'C# Minor': '12A', 'D Minor': '7A',  'D# Minor': '2A',
    'E Minor': '9A',  'F Minor': '4A',   'F# Minor': '11A','G Minor': '6A',
    'G# Minor': '1A', 'A Minor': '8A',   'A# Minor': '3A', 'B Minor': '10A',
}


def get_compatible_camelot(code: str) -> list[str]:
    num, letter = int(code[:-1]), code[-1]
    prev_n = 12 if num == 1 else num - 1
    next_n = 1 if num == 12 else num + 1
    other = 'B' if letter == 'A' else 'A'
    return [f"{prev_n}{letter}", f"{next_n}{letter}", f"{num}{other}"]


def get_scale_notes(key_name: str) -> list[str]:
    root, mode = key_name.split(" ")
    idx = PITCH_CLASSES.index(root)
    steps = MAJOR_INTERVALS if mode == "Major" else MINOR_INTERVALS
    return [PITCH_CLASSES[(idx + s) % 12] for s in steps]


def detect_chords(chroma: np.ndarray, sr: int, hop_length: int = 512, step_sec: float = 2.0) -> list[dict]:
    templates = {}
    for i, note in enumerate(PITCH_CLASSES):
        maj = np.zeros(12)
        maj[[i, (i + 4) % 12, (i + 7) % 12]] = [1.0, 0.85, 0.9]
        templates[note] = maj / np.linalg.norm(maj)
        minor = np.zeros(12)
        minor[[i, (i + 3) % 12, (i + 7) % 12]] = [1.0, 0.85, 0.9]
        templates[f"{note}m"] = minor / np.linalg.norm(minor)

    frames_per_step = max(1, int(round(step_sec * sr / hop_length)))
    total_frames = chroma.shape[1]
    raw = []
    for f0 in range(0, total_frames, frames_per_step):
        f1 = min(total_frames, f0 + frames_per_step)
        seg = np.mean(chroma[:, f0:f1], axis=1)
        nrm = np.linalg.norm(seg)
        if nrm < 1e-6:
            continue
        seg /= nrm
        best = max(templates.keys(), key=lambda k: float(np.dot(seg, templates[k])))
        ts, te = round(f0 * hop_length / sr, 1), round(f1 * hop_length / sr, 1)
        if raw and raw[-1]["chord"] == best:
            raw[-1]["end"] = te
        else:
            raw.append({"chord": best, "start": ts, "end": te})
    return raw[:24]


def detect_sections(y: np.ndarray, sr: int, duration: float) -> list[dict]:
    num_blocks = min(8, max(4, int(duration // 12)))
    block_len = max(1, len(y) // num_blocks)
    energies = [
        float(np.sqrt(np.mean(y[i * block_len : (i + 1) * block_len] ** 2)))
        for i in range(num_blocks)
    ]
    max_e = max(energies) or 1e-6
    sections = []
    sec_step = len(y) / sr / num_blocks
    for i, e in enumerate(energies):
        ratio = e / max_e
        if i == 0:
            label = "Intro"
        elif i == num_blocks - 1:
            label = "Outro"
        elif ratio >= 0.82:
            label = "Drop"
        elif ratio >= 0.58:
            label = "Build"
        else:
            label = "Verse"
        sections.append({
            "label": label,
            "start": round(i * sec_step, 1),
            "end": round((i + 1) * sec_step, 1),
            "energy": int(round(ratio * 100)),
        })
    return sections


def compute_freq_bands(y: np.ndarray, sr: int) -> dict:
    spec = np.abs(np.fft.rfft(y))
    freqs = np.fft.rfftfreq(len(y), 1.0 / sr)

    def band_energy(lo, hi):
        mask = (freqs >= lo) & (freqs < hi)
        return float(np.sum(spec[mask] ** 2)) if np.any(mask) else 0.0

    sub = band_energy(20, 60)
    bass = band_energy(60, 250)
    mid = band_energy(250, 4000)
    high = band_energy(4000, sr / 2)
    total = sub + bass + mid + high + 1e-9

    pcts = {
        "sub": int(round(sub / total * 100)),
        "bass": int(round(bass / total * 100)),
        "mid": int(round(mid / total * 100)),
        "high": int(round(high / total * 100)),
    }
    if pcts["bass"] > 48:
        tip = "muddy_lows"
    elif pcts["high"] > 30:
        tip = "harsh_highs"
    elif pcts["sub"] < 5 and pcts["bass"] < 15:
        tip = "thin_lows"
    else:
        tip = "balanced"
    pcts["tip_key"] = tip
    return pcts


def analyze_audio(file_path: str) -> dict:
    y_raw, sr = librosa.load(file_path, sr=22050, mono=False, duration=90.0)
    duration = librosa.get_duration(path=file_path)

    # Stereo korelasyon ve genişlik hesabı
    if y_raw.ndim == 2 and y_raw.shape[0] >= 2:
        l_ch, r_ch = y_raw[0], y_raw[1]
        corr = float(np.corrcoef(l_ch, r_ch)[0, 1]) if np.std(l_ch) > 1e-6 and np.std(r_ch) > 1e-6 else 1.0
        stereo_corr = round(float(np.nan_to_num(corr, nan=1.0)), 2)
        stereo_width = int(np.clip(round((1.0 - max(0.0, stereo_corr)) * 140), 0, 100))
        y = librosa.to_mono(y_raw)
    else:
        stereo_corr = 1.0
        stereo_width = 0
        y = y_raw

    tempo, _ = librosa.beat.beat_track(y=y, sr=sr)
    bpm = round(float(np.atleast_1d(tempo)[0]), 1)

    chroma = librosa.feature.chroma_cqt(y=y, sr=sr)
    chroma_mean = np.mean(chroma, axis=1)

    best_score, best_key = -1.0, "C Major"
    for i, note in enumerate(PITCH_CLASSES):
        maj_c = np.corrcoef(chroma_mean, np.roll(MAJOR_PROFILE, i))[0, 1]
        min_c = np.corrcoef(chroma_mean, np.roll(MINOR_PROFILE, i))[0, 1]
        if maj_c > best_score:
            best_score, best_key = maj_c, f"{note} Major"
        if min_c > best_score:
            best_score, best_key = min_c, f"{note} Minor"

    camelot = CAMELOT_MAP.get(best_key, "8B")
    compatible = get_compatible_camelot(camelot)
    scale_notes = get_scale_notes(best_key)
    chords = detect_chords(chroma, sr)
    sections = detect_sections(y, sr, duration)
    freq_bands = compute_freq_bands(y, sr)

    rms = float(np.sqrt(np.mean(y ** 2)))
    peak = float(np.max(np.abs(y)))
    loudness_db = round(20 * np.log10(rms + 1e-9), 1)
    peak_db = round(20 * np.log10(peak + 1e-9), 1)
    dynamic_range = round(peak_db - loudness_db, 1)

    # Platform Loudness Penalty tahmini
    penalties = {
        "spotify": round(min(0.0, -14.0 - loudness_db), 1),
        "youtube": round(min(0.0, -14.0 - loudness_db), 1),
        "apple": round(min(0.0, -16.0 - loudness_db), 1),
    }

    energy_score = int(np.clip((loudness_db + 30) / 24 * 100, 5, 99))
    onset_env = librosa.onset.onset_strength(y=y, sr=sr)
    dance_score = int(np.clip(float(np.mean(onset_env)) * 38 + (15 if 95 <= bpm <= 135 else 0), 10, 98))
    centroid = float(np.mean(librosa.feature.spectral_centroid(y=y, sr=sr)))
    brightness_score = int(np.clip((centroid - 600) / 3400 * 100, 5, 99))
    is_major = "Major" in best_key
    valence_score = int(np.clip((62 if is_major else 34) + (brightness_score - 50) * 0.35 + (bpm - 110) * 0.15, 8, 97))

    q_ms = round(60000 / max(bpm, 1.0), 1)
    bar_sec = round((60.0 / max(bpm, 1.0)) * 4.0, 2)

    return {
        "bpm": bpm,
        "key": best_key,
        "camelot": camelot,
        "compatible_camelot": compatible,
        "scale_notes": scale_notes,
        "chords": chords,
        "sections": sections,
        "freq_bands": freq_bands,
        "mood": {
            "energy": energy_score,
            "danceability": dance_score,
            "valence": valence_score,
            "brightness": brightness_score,
        },
        "loudness_db": loudness_db,
        "peak_db": peak_db,
        "dynamic_range": dynamic_range,
        "stereo": {"correlation": stereo_corr, "width": stereo_width},
        "penalties": penalties,
        "duration_sec": round(duration, 2),
        "sample_rate": sr,
        "bar_sec": bar_sec,
        "delay_ms": {
            "1/4": q_ms,
            "1/8": round(q_ms / 2, 1),
            "1/8D": round(q_ms * 0.75, 1),
            "1/16": round(q_ms / 4, 1),
        },
    }