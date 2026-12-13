import os
import re
import time
import tempfile
from collections import defaultdict, deque
from pathlib import Path
from fastapi import HTTPException, Request, UploadFile
from starlette.middleware.base import BaseHTTPMiddleware

USERNAME_RE = re.compile(r"^[a-zA-Z0-9_]{3,20}$")

# Dosya imza (Magic Bytes) doğrulamaları
IMAGE_SIGNATURES = (b"\x89PNG\r\n\x1a\n", b"\xff\xd8\xff", b"GIF87a", b"GIF89a", b"RIFF")


def validate_username(username: str) -> str:
    clean = username.strip()
    if not USERNAME_RE.fullmatch(clean):
        raise ValueError("Kullanıcı adı 3-20 karakter olmalı; yalnızca harf, rakam ve '_' içerebilir.")
    return clean


def get_client_ip(request: Request) -> str:
    fwd = request.headers.get("cf-connecting-ip") or request.headers.get("x-forwarded-for")
    if fwd:
        return fwd.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


class RateLimiter:
    """IP bazlı kayan pencere (sliding window) hız sınırlayıcı."""
    def __init__(self):
        self.hits: dict[tuple[str, str], deque[float]] = defaultdict(deque)

    def check(self, key_ip: str, bucket: str, max_req: int, window_sec: int):
        now = time.monotonic()
        q = self.hits[(key_ip, bucket)]
        while q and now - q[0] > window_sec:
            q.popleft()
        if len(q) >= max_req:
            raise HTTPException(
                status_code=429,
                detail=f"Çok fazla istek gönderdin. Lütfen {window_sec} saniye sonra tekrar dene.",
            )
        q.append(now)


rate_limiter = RateLimiter()


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """XSS, Clickjacking, MIME-Sniffing ve veri sızıntısına karşı HTTP güvenlik başlıkları."""
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(), geolocation=(), microphone=(self)"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; "
            "script-src 'self' https://unpkg.com; "
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
            "font-src 'self' https://fonts.gstatic.com; "
            "img-src 'self' data: blob:; "
            "media-src 'self' blob: data:; "
            "connect-src 'self' ws: wss: blob:; "
            "frame-ancestors 'none';"
        )
        return response


async def save_upload_safely(
    upload: UploadFile,
    allowed_exts: set[str],
    max_mb: int,
    check_image_magic: bool = False,
) -> str:
    ext = Path(upload.filename or "").suffix.lower()
    if ext not in allowed_exts:
        raise HTTPException(status_code=400, detail=f"Desteklenmeyen dosya türü: {ext or 'yok'}")

    max_bytes = max_mb * 1024 * 1024
    total = 0
    first_chunk = b""

    with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
        tmp_path = tmp.name
        try:
            while True:
                chunk = await upload.read(1024 * 1024)  # 1 MB parçalar halinde oku
                if not chunk:
                    break
                if not first_chunk:
                    first_chunk = chunk[:16]
                    if check_image_magic and not any(first_chunk.startswith(sig) for sig in IMAGE_SIGNATURES):
                        raise HTTPException(status_code=400, detail="Geçersiz veya bozuk görsel dosyası.")
                total += len(chunk)
                if total > max_bytes:
                    raise HTTPException(status_code=413, detail=f"Dosya boyutu çok büyük (Maksimum {max_mb} MB).")
                tmp.write(chunk)
        except Exception:
            tmp.close()
            if os.path.exists(tmp_path):
                os.remove(tmp_path)
            raise

    if total == 0:
        os.remove(tmp_path)
        raise HTTPException(status_code=400, detail="Boş dosya yüklenemez.")
    return tmp_path


def cleanup_old_files(directory: Path, max_age_sec: int = 1800):
    """30 dakikadan eski işlenmiş ses/video çıktılarını silerek disk dolmasını (DoS) önler."""
    now = time.time()
    for item in directory.glob("*"):
        try:
            if item.is_file() and (now - item.stat().st_mtime) > max_age_sec:
                item.unlink(missing_ok=True)
        except Exception:
            pass