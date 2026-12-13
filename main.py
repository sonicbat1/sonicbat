import json
import os
import shutil
import time
import uuid
from pathlib import Path
from fastapi import FastAPI, Request, UploadFile, File, Form, Header, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, Response
from pydantic import BaseModel

from analyzer import analyze_audio
from processor import (
    process_pitch_tempo, split_stems, master_and_fx,
    trim_audio_slice, process_video_speed, extract_audio_from_video,
)
from midi_export import build_chords_midi
from security import (
    SecurityHeadersMiddleware, rate_limiter, get_client_ip,
    save_upload_safely, cleanup_old_files,
)
import database as db

IS_PROD = os.getenv("ENV", "development").lower() == "production"
ALLOWED_ORIGINS = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "http://127.0.0.1:8000,http://localhost:8000").split(",") if o.strip()]

AUDIO_EXTS = {".mp3", ".wav", ".flac", ".ogg", ".m4a", ".aac", ".webm"}
VIDEO_EXTS = {".mp4", ".webm", ".mov", ".mkv"}
IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".gif"}

db.init_db()
app = FastAPI(
    title="SonicBat Studio API",
    docs_url=None if IS_PROD else "/docs",
    redoc_url=None if IS_PROD else "/redoc",
    openapi_url=None if IS_PROD else "/openapi.json",
)

app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR.parent / "frontend"
OUTPUTS_DIR = BASE_DIR / "outputs"
OUTPUTS_DIR.mkdir(exist_ok=True)
AVATARS_DIR = BASE_DIR / "avatars"
AVATARS_DIR.mkdir(exist_ok=True)


class RegisterReq(BaseModel):
    username: str
    password: str
    daw: str = "FL Studio"
    role: str = "Producer"


class LoginReq(BaseModel):
    username: str
    password: str


class MidiExportReq(BaseModel):
    bpm: float = 120.0
    chords: list[dict]
    filename: str = "chords"


class FriendReq(BaseModel):
    username: str


class FriendRespondReq(BaseModel):
    username: str
    action: str


class ConnectionManager:
    def __init__(self):
        self.user_sockets: dict[str, list[WebSocket]] = {}

    async def connect(self, username: str, websocket: WebSocket):
        await websocket.accept()
        self.user_sockets.setdefault(username, []).append(websocket)

    def disconnect(self, username: str, websocket: WebSocket):
        if username in self.user_sockets:
            if websocket in self.user_sockets[username]:
                self.user_sockets[username].remove(websocket)
            if not self.user_sockets[username]:
                del self.user_sockets[username]

    def online_users(self) -> list[str]:
        return list(self.user_sockets.keys())

    async def broadcast_all(self, payload: dict):
        for sockets in list(self.user_sockets.values()):
            for ws in sockets:
                try:
                    await ws.send_json(payload)
                except Exception:
                    pass

    async def send_to_user(self, username: str, payload: dict):
        for ws in self.user_sockets.get(username, []):
            try:
                await ws.send_json(payload)
            except Exception:
                pass


manager = ConnectionManager()


def _require_user(authorization: str | None) -> dict:
    token = authorization.replace("Bearer ", "").strip() if authorization else None
    user = db.get_user_by_token(token)
    if not user:
        raise HTTPException(status_code=401, detail="Oturum geçersiz veya süresi dolmuş.")
    return user


# --- Sağlık Kontrolü (Render / Uptime için) ---
@app.get("/health")
async def health():
    return {"status": "ok"}


# --- Auth & Profil (Brute-Force Korumalı) ---
@app.post("/api/auth/register")
async def api_register(req: RegisterReq, request: Request):
    rate_limiter.check(get_client_ip(request), "register", max_req=5, window_sec=300)
    try:
        return db.register_user(req.username, req.password, req.daw, req.role)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/auth/login")
async def api_login(req: LoginReq, request: Request):
    rate_limiter.check(get_client_ip(request), "login", max_req=8, window_sec=60)
    try:
        return db.login_user(req.username, req.password)
    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))


@app.get("/api/auth/me")
async def api_me(authorization: str | None = Header(default=None)):
    return {"user": _require_user(authorization)}


@app.post("/api/auth/logout")
async def api_logout(authorization: str | None = Header(default=None)):
    if authorization:
        db.delete_session(authorization.replace("Bearer ", "").strip())
    return {"ok": True}


@app.post("/api/user/avatar")
async def api_upload_avatar(
    request: Request,
    file: UploadFile = File(...),
    authorization: str | None = Header(default=None),
):
    rate_limiter.check(get_client_ip(request), "avatar", max_req=6, window_sec=60)
    me = _require_user(authorization)
    tmp_path = await save_upload_safely(file, IMAGE_EXTS, max_mb=2, check_image_magic=True)
    ext = Path(tmp_path).suffix.lower()
    fname = f"{me['username']}_{uuid.uuid4().hex[:8]}{ext}"
    shutil.move(tmp_path, AVATARS_DIR / fname)
    avatar_url = f"/avatars/{fname}"
    db.update_user_avatar(me["username"], avatar_url)
    await manager.broadcast_all({"type": "presence", "online": manager.online_users()})
    return {"avatar": avatar_url}


# --- Arkadaşlık & DM ---
@app.get("/api/friends")
async def api_friends(authorization: str | None = Header(default=None)):
    me = _require_user(authorization)
    social = db.get_social_overview(me["username"])
    online = set(manager.online_users())
    for group in ("friends", "incoming", "discover"):
        for u in social[group]:
            u["online"] = u["username"] in online
    return social


@app.post("/api/friends/request")
async def api_friend_request(req: FriendReq, request: Request, authorization: str | None = Header(default=None)):
    rate_limiter.check(get_client_ip(request), "friend_req", max_req=15, window_sec=60)
    me = _require_user(authorization)
    try:
        status = db.send_friend_request(me["username"], req.username.strip())
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    await manager.send_to_user(req.username.strip(), {"type": "friend_update", "from": me["username"], "status": status})
    await manager.send_to_user(me["username"], {"type": "friend_update"})
    return {"status": status}


@app.post("/api/friends/respond")
async def api_friend_respond(req: FriendRespondReq, authorization: str | None = Header(default=None)):
    me = _require_user(authorization)
    db.respond_friend_request(me["username"], req.username.strip(), req.action == "accept")
    await manager.send_to_user(req.username.strip(), {"type": "friend_update", "from": me["username"], "status": req.action})
    await manager.send_to_user(me["username"], {"type": "friend_update"})
    return {"ok": True}


@app.delete("/api/friends/{other_username}")
async def api_friend_remove(other_username: str, authorization: str | None = Header(default=None)):
    me = _require_user(authorization)
    db.remove_friend(me["username"], other_username)
    await manager.send_to_user(other_username, {"type": "friend_update"})
    return {"ok": True}


@app.get("/api/dm/{other_username}")
async def api_dm_history(other_username: str, authorization: str | None = Header(default=None)):
    me = _require_user(authorization)
    msgs = db.get_dm_history(me["username"], other_username)
    for m in msgs:
        if m["track_tag"]:
            m["track_tag"] = json.loads(m["track_tag"])
    return {"messages": msgs}


@app.get("/api/history")
async def api_history(authorization: str | None = Header(default=None)):
    me = _require_user(authorization)
    return {"history": db.get_history(me["username"])}


# --- Ses & Video İşleme (Oturum + Boyut + Hız Korumalı) ---
@app.post("/api/analyze")
async def api_analyze_audio(
    request: Request,
    file: UploadFile = File(...),
    authorization: str | None = Header(default=None),
):
    rate_limiter.check(get_client_ip(request), "analyze", max_req=20, window_sec=60)
    me = _require_user(authorization)
    tmp_path = await save_upload_safely(file, AUDIO_EXTS, max_mb=25)
    try:
        result = analyze_audio(tmp_path)
        result["filename"] = Path(file.filename or "audio.wav").name[:120]
        db.save_history(me["username"], result["filename"], result["bpm"], result["key"], result["camelot"])
        return result
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)


@app.post("/api/export-midi")
async def api_export_midi(req: MidiExportReq, authorization: str | None = Header(default=None)):
    _require_user(authorization)
    midi_bytes = build_chords_midi(req.chords[:64], req.bpm)
    safe_stem = re.sub(r"[^a-zA-Z0-9_-]", "_", Path(req.filename).stem)[:40] or "chords"
    return Response(content=midi_bytes, media_type="audio/midi", headers={"Content-Disposition": f'attachment; filename="{safe_stem}_chords.mid"'})


@app.post("/api/analyze-batch")
async def api_analyze_batch(
    request: Request,
    files: list[UploadFile] = File(...),
    authorization: str | None = Header(default=None),
):
    rate_limiter.check(get_client_ip(request), "batch", max_req=5, window_sec=60)
    _require_user(authorization)
    if len(files) > 20:
        raise HTTPException(status_code=400, detail="Tek seferde en fazla 20 dosya analiz edebilirsin.")
    results = []
    for file in files:
        tmp_path = None
        try:
            tmp_path = await save_upload_safely(file, AUDIO_EXTS, max_mb=20)
            r = analyze_audio(tmp_path)
            safe_name = Path(file.filename or "sample.wav").name[:100]
            stem, ext = Path(safe_name).stem, Path(safe_name).suffix or ".wav"
            clean_key = r["key"].replace(" Major", "maj").replace(" Minor", "m").replace(" ", "")
            r["filename"] = safe_name
            r["suggested_name"] = f"{stem}_{int(round(r['bpm']))}BPM_{clean_key}_{r['camelot']}{ext}"
            results.append(r)
        except Exception as e:
            results.append({"filename": Path(file.filename or "file").name, "error": str(e)})
        finally:
            if tmp_path and os.path.exists(tmp_path):
                os.remove(tmp_path)
    return {"results": results}


@app.post("/api/process")
async def api_process_audio(
    request: Request,
    file: UploadFile = File(...), semitones: float = Form(0.0), speed: float = Form(1.0), reverb: bool = Form(False),
    authorization: str | None = Header(default=None),
):
    rate_limiter.check(get_client_ip(request), "heavy", max_req=8, window_sec=60)
    _require_user(authorization)
    cleanup_old_files(OUTPUTS_DIR)
    tmp_path = await save_upload_safely(file, AUDIO_EXTS, max_mb=25)
    job_id = uuid.uuid4().hex[:10]
    try:
        out_path = process_pitch_tempo(tmp_path, OUTPUTS_DIR, job_id, max(-12, min(12, semitones)), max(0.25, min(4.0, speed)), reverb)
        return {"url": f"/outputs/{out_path.name}", "filename": out_path.name}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)


@app.post("/api/master")
async def api_master_audio(
    request: Request,
    file: UploadFile = File(...), preset: str = Form("spotify"), bass_db: float = Form(0.0),
    high_db: float = Form(0.0), trim_silence: bool = Form(False), reverse: bool = Form(False),
    audio_8d: bool = Form(False), out_format: str = Form("wav"),
    authorization: str | None = Header(default=None),
):
    rate_limiter.check(get_client_ip(request), "heavy", max_req=8, window_sec=60)
    _require_user(authorization)
    cleanup_old_files(OUTPUTS_DIR)
    tmp_path = await save_upload_safely(file, AUDIO_EXTS, max_mb=25)
    job_id = uuid.uuid4().hex[:10]
    try:
        out_path = master_and_fx(tmp_path, OUTPUTS_DIR, job_id, preset, bass_db, high_db, trim_silence, reverse, audio_8d, out_format)
        return {"url": f"/outputs/{out_path.name}", "filename": out_path.name}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)


@app.post("/api/trim")
async def api_trim_audio(
    request: Request,
    file: UploadFile = File(...), start_sec: float = Form(0.0), end_sec: float = Form(10.0),
    authorization: str | None = Header(default=None),
):
    rate_limiter.check(get_client_ip(request), "heavy", max_req=12, window_sec=60)
    _require_user(authorization)
    cleanup_old_files(OUTPUTS_DIR)
    tmp_path = await save_upload_safely(file, AUDIO_EXTS, max_mb=25)
    job_id = uuid.uuid4().hex[:10]
    try:
        out_path = trim_audio_slice(tmp_path, OUTPUTS_DIR, job_id, start_sec, end_sec)
        return {"url": f"/outputs/{out_path.name}", "filename": out_path.name}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)


@app.post("/api/video-speed")
async def api_video_speed(
    request: Request,
    file: UploadFile = File(...), speed: float = Form(2.0),
    authorization: str | None = Header(default=None),
):
    rate_limiter.check(get_client_ip(request), "video", max_req=4, window_sec=120)
    _require_user(authorization)
    cleanup_old_files(OUTPUTS_DIR)
    tmp_path = await save_upload_safely(file, VIDEO_EXTS, max_mb=50)
    job_id = uuid.uuid4().hex[:10]
    try:
        out_path = process_video_speed(tmp_path, OUTPUTS_DIR, job_id, speed)
        return {"url": f"/outputs/{out_path.name}", "filename": out_path.name}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)


@app.post("/api/video-extract-audio")
async def api_video_extract_audio(
    request: Request,
    file: UploadFile = File(...),
    authorization: str | None = Header(default=None),
):
    rate_limiter.check(get_client_ip(request), "video", max_req=6, window_sec=120)
    _require_user(authorization)
    cleanup_old_files(OUTPUTS_DIR)
    tmp_path = await save_upload_safely(file, VIDEO_EXTS, max_mb=50)
    job_id = uuid.uuid4().hex[:10]
    try:
        out_path = extract_audio_from_video(tmp_path, OUTPUTS_DIR, job_id)
        return {"url": f"/outputs/{out_path.name}", "filename": out_path.name}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)


@app.post("/api/stems")
async def api_split_stems(
    request: Request,
    file: UploadFile = File(...),
    authorization: str | None = Header(default=None),
):
    rate_limiter.check(get_client_ip(request), "stems", max_req=3, window_sec=300)
    _require_user(authorization)
    cleanup_old_files(OUTPUTS_DIR)
    tmp_path = await save_upload_safely(file, AUDIO_EXTS, max_mb=20)
    job_id = uuid.uuid4().hex[:10]
    try:
        stems = split_stems(tmp_path, OUTPUTS_DIR, job_id)
        return {"job_id": job_id, "stems": stems}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)


# --- WebSocket (Spam & Mesaj Boyutu Korumalı) ---
@app.websocket("/ws/chat")
async def websocket_chat(websocket: WebSocket, token: str = ""):
    user = db.get_user_by_token(token)
    if not user:
        await websocket.close(code=4001)
        return

    username = user["username"]
    await manager.connect(username, websocket)
    await manager.broadcast_all({"type": "presence", "online": manager.online_users()})

    last_msg_ts = 0.0
    try:
        while True:
            data = await websocket.receive_json()
            now = time.monotonic()
            if now - last_msg_ts < 0.35:  # Spam engeli (saniyede en fazla ~3 mesaj)
                continue
            last_msg_ts = now

            msg_type = data.get("type", "lobby")
            text = str(data.get("text") or "").strip()[:1000]
            if not text and not data.get("track_tag"):
                continue
            track_tag = data.get("track_tag") if isinstance(data.get("track_tag"), dict) else None

            current_u = db.get_user_by_token(token) or user
            current_avatar = current_u.get("avatar", "")

            if msg_type == "dm":
                to_user = str(data.get("to") or "").strip()
                if not to_user:
                    continue
                db.save_dm(username, to_user, text, json.dumps(track_tag) if track_tag else None)
                payload = {
                    "type": "dm", "sender": username, "sender_avatar": current_avatar,
                    "receiver": to_user, "text": text, "track_tag": track_tag,
                }
                await manager.send_to_user(username, payload)
                if to_user != username:
                    await manager.send_to_user(to_user, payload)
            else:
                await manager.broadcast_all({
                    "type": "lobby", "sender": username, "sender_avatar": current_avatar,
                    "text": text, "track_tag": track_tag,
                })
    except WebSocketDisconnect:
        manager.disconnect(username, websocket)
        await manager.broadcast_all({"type": "presence", "online": manager.online_users()})


app.mount("/outputs", StaticFiles(directory=OUTPUTS_DIR), name="outputs")
app.mount("/avatars", StaticFiles(directory=AVATARS_DIR), name="avatars")
app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")


@app.get("/")
async def serve_home():
    return FileResponse(FRONTEND_DIR / "index.html")