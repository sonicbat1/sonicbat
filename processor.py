import importlib.util
import shutil
import subprocess
import sys
from pathlib import Path
import librosa
import numpy as np
from scipy.signal import butter, sosfilt
import soundfile as sf


def apply_simple_reverb(y: np.ndarray, sr: int, mix: float = 0.28) -> np.ndarray:
    delays_ms = [29, 37, 43, 53, 71, 97]
    decays = [0.45, 0.38, 0.32, 0.26, 0.20, 0.14]
    wet = np.zeros_like(y)
    for d_ms, decay in zip(delays_ms, decays):
        shift = int(sr * d_ms / 1000.0)
        if shift < y.shape[-1]:
            if y.ndim == 2:
                wet[:, shift:] += y[:, :-shift] * decay
            else:
                wet[shift:] += y[:-shift] * decay
    return (1.0 - mix) * y + mix * wet


def _apply_eq(y: np.ndarray, sr: int, bass_db: float = 0.0, high_db: float = 0.0, highpass_hz: float = 0.0) -> np.ndarray:
    out = y.copy()
    axis = -1
    if highpass_hz > 10:
        sos_hp = butter(2, highpass_hz, btype="highpass", fs=sr, output="sos")
        out = sosfilt(sos_hp, out, axis=axis)
    if abs(bass_db) > 0.2:
        sos_lo = butter(2, 220, btype="lowpass", fs=sr, output="sos")
        low_band = sosfilt(sos_lo, out, axis=axis)
        gain = (10 ** (bass_db / 20.0)) - 1.0
        out = out + low_band * gain
    if abs(high_db) > 0.2:
        sos_hi = butter(2, 4500, btype="highpass", fs=sr, output="sos")
        hi_band = sosfilt(sos_hi, out, axis=axis)
        gain = (10 ** (high_db / 20.0)) - 1.0
        out = out + hi_band * gain
    return out


def _apply_8d_panning(y: np.ndarray, sr: int, rate_hz: float = 0.18) -> np.ndarray:
    if y.ndim == 1:
        y = np.vstack([y, y])
    t = np.arange(y.shape[1]) / float(sr)
    pan = 0.5 * (1.0 + np.sin(2.0 * np.pi * rate_hz * t))
    left_gain = np.sqrt(1.0 - pan * 0.85)
    right_gain = np.sqrt(0.15 + pan * 0.85)
    return np.vstack([y[0] * left_gain, y[1] * right_gain])


def _soft_limit_normalize(y: np.ndarray, target_rms_db: float = -12.0) -> np.ndarray:
    rms = float(np.sqrt(np.mean(y ** 2))) + 1e-9
    target_rms = 10 ** (target_rms_db / 20.0)
    y = y * min(6.0, target_rms / rms)
    y = np.tanh(y * 1.15) / np.tanh(1.15)
    peak = float(np.max(np.abs(y))) + 1e-9
    return y * (0.95 / peak)


def process_pitch_tempo(
    file_path: str,
    out_dir: Path,
    job_id: str,
    semitones: float = 0.0,
    speed: float = 1.0,
    reverb: bool = False,
) -> Path:
    y, sr = librosa.load(file_path, sr=44100, mono=False)

    def _xf(ch: np.ndarray) -> np.ndarray:
        out = ch
        if abs(speed - 1.0) > 0.005:
            out = librosa.effects.time_stretch(out, rate=speed)
        if abs(semitones) > 0.05:
            out = librosa.effects.pitch_shift(out, sr=sr, n_steps=semitones)
        return out

    processed = np.vstack([_xf(y[0]), _xf(y[1])]) if y.ndim == 2 else _xf(y)
    if reverb:
        processed = apply_simple_reverb(processed, sr)

    peak = np.max(np.abs(processed))
    if peak > 0:
        processed = processed * (0.94 / peak)

    out_path = out_dir / f"{job_id}_processed.wav"
    sf.write(str(out_path), processed.T if processed.ndim == 2 else processed, sr)
    return out_path


def master_and_fx(
    file_path: str,
    out_dir: Path,
    job_id: str,
    preset: str = "spotify",
    bass_db: float = 0.0,
    high_db: float = 0.0,
    trim_silence: bool = False,
    reverse: bool = False,
    audio_8d: bool = False,
    out_format: str = "wav",
) -> Path:
    y, sr = librosa.load(file_path, sr=44100, mono=False)

    if trim_silence:
        if y.ndim == 2:
            _, idx = librosa.effects.trim(librosa.to_mono(y), top_db=28)
            y = y[:, idx[0]:idx[1]]
        else:
            y, _ = librosa.effects.trim(y, top_db=28)

    if reverse:
        y = y[:, ::-1] if y.ndim == 2 else y[::-1]

    presets = {
        "spotify": (-14.0, 0.5, 0.8, 30.0),
        "club": (-8.5, 3.0, 1.5, 32.0),
        "vocal": (-12.5, -1.5, 2.5, 85.0),
        "warm": (-13.0, 2.2, -1.0, 30.0),
        "custom": (-12.0, 0.0, 0.0, 25.0),
    }
    target_db, p_bass, p_high, hp_hz = presets.get(preset, presets["spotify"])
    y = _apply_eq(y, sr, bass_db=p_bass + bass_db, high_db=p_high + high_db, highpass_hz=hp_hz)

    if audio_8d:
        y = _apply_8d_panning(y, sr)

    y = _soft_limit_normalize(y, target_rms_db=target_db)

    ext = out_format.lower() if out_format.lower() in {"wav", "flac", "ogg"} else "wav"
    out_path = out_dir / f"{job_id}_master.{ext}"
    sf.write(str(out_path), y.T if y.ndim == 2 else y, sr)
    return out_path


def trim_audio_slice(file_path: str, out_dir: Path, job_id: str, start_sec: float, end_sec: float) -> Path:
    y, sr = librosa.load(file_path, sr=44100, mono=False)
    s_idx = max(0, int(start_sec * sr))
    e_idx = int(end_sec * sr) if end_sec > start_sec else y.shape[-1]
    e_idx = min(y.shape[-1], max(s_idx + sr // 4, e_idx))
    sliced = y[:, s_idx:e_idx] if y.ndim == 2 else y[s_idx:e_idx]
    out_path = out_dir / f"{job_id}_clip.wav"
    sf.write(str(out_path), sliced.T if sliced.ndim == 2 else sliced, sr)
    return out_path


def split_stems(file_path: str, out_dir: Path, job_id: str) -> dict[str, str]:
    if importlib.util.find_spec("demucs") is None:
        raise RuntimeError("Demucs kurulu değil (Python 3.12 + pip install demucs gerekir).")
    job_dir = out_dir / job_id
    job_dir.mkdir(parents=True, exist_ok=True)
    cmd = [sys.executable, "-m", "demucs", "-n", "htdemucs", "-o", str(job_dir), str(file_path)]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Demucs hatası: {res.stderr[-300:]}")
    stem_folder = job_dir / "htdemucs" / Path(file_path).stem
    stems = {}
    for name in ["vocals", "drums", "bass", "other"]:
        wav_file = stem_folder / f"{name}.wav"
        if wav_file.exists():
            stems[name] = f"/outputs/{wav_file.relative_to(out_dir).as_posix()}"
    if not stems:
        raise RuntimeError("Stem dosyaları üretilemedi.")
    return stems


def _atempo_chain(speed: float) -> str:
    """FFmpeg atempo filtresi 0.5-2.0 arası çalışır; 0.25x ve 3x/4x için zincirler."""
    filters = []
    rem = max(0.25, min(4.0, float(speed)))
    while rem > 2.0:
        filters.append("atempo=2.0")
        rem /= 2.0
    while rem < 0.5:
        filters.append("atempo=0.5")
        rem /= 0.5
    filters.append(f"atempo={rem:.4f}")
    return ",".join(filters)


def process_video_speed(file_path: str, out_dir: Path, job_id: str, speed: float = 1.0) -> Path:
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        raise RuntimeError("FFmpeg bulunamadı. Terminale 'winget install Gyan.FFmpeg' yazıp VS Code'u yeniden başlat.")
    speed = max(0.25, min(4.0, float(speed)))
    pts_factor = 1.0 / speed
    out_path = out_dir / f"{job_id}_{speed:.2f}x.mp4"

    cmd = [
        ffmpeg, "-y", "-i", str(file_path),
        "-vf", f"setpts={pts_factor:.5f}*PTS",
        "-af", _atempo_chain(speed),
        "-c:v", "libx264", "-preset", "veryfast", "-c:a", "aac",
        str(out_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        cmd_no_audio = [
            ffmpeg, "-y", "-i", str(file_path),
            "-vf", f"setpts={pts_factor:.5f}*PTS",
            "-an", "-c:v", "libx264", "-preset", "veryfast",
            str(out_path),
        ]
        res2 = subprocess.run(cmd_no_audio, capture_output=True, text=True)
        if res2.returncode != 0:
            raise RuntimeError(f"Video işleme hatası: {res2.stderr[-240:]}")
    return out_path


def extract_audio_from_video(file_path: str, out_dir: Path, job_id: str) -> Path:
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        raise RuntimeError("FFmpeg bulunamadı. Terminale 'winget install Gyan.FFmpeg' yazıp VS Code'u yeniden başlat.")
    out_path = out_dir / f"{job_id}_extracted.wav"
    cmd = [ffmpeg, "-y", "-i", str(file_path), "-vn", "-acodec", "pcm_s16le", "-ar", "44100", str(out_path)]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Ses çıkarma hatası: {res.stderr[-240:]}")
    return out_path