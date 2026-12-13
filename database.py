import hashlib
import hmac
import secrets
import sqlite3
import time
from pathlib import Path
from security import validate_username

DB_PATH = Path(__file__).resolve().parent / "sonicbat.db"
SESSION_TTL_SEC = 7 * 24 * 3600  # 7 gün


def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH, timeout=15)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    return conn


def init_db():
    with get_conn() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                salt TEXT NOT NULL,
                daw TEXT DEFAULT 'FL Studio',
                role TEXT DEFAULT 'Producer',
                avatar TEXT DEFAULT '',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                username TEXT NOT NULL,
                expires_at REAL NOT NULL DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS friendships (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                requester TEXT NOT NULL,
                addressee TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(requester, addressee)
            );

            CREATE TABLE IF NOT EXISTS direct_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                sender TEXT NOT NULL,
                receiver TEXT NOT NULL,
                text TEXT NOT NULL,
                track_tag TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS analysis_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL,
                filename TEXT NOT NULL,
                bpm REAL,
                key_name TEXT,
                camelot TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            """
        )
        for alter_sql in (
            "ALTER TABLE users ADD COLUMN avatar TEXT DEFAULT ''",
            "ALTER TABLE sessions ADD COLUMN expires_at REAL NOT NULL DEFAULT 0",
        ):
            try:
                conn.execute(alter_sql)
            except sqlite3.OperationalError:
                pass


def _hash_password(password: str, salt: str, iterations: int = 200_000) -> str:
    return hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), iterations).hex()


def register_user(username: str, password: str, daw: str, role: str) -> dict:
    clean_user = validate_username(username)
    if len(password) < 6 or len(password) > 128:
        raise ValueError("Şifre en az 6 karakter olmalıdır.")
    salt = secrets.token_hex(16)
    pw_hash = _hash_password(password, salt)
    try:
        with get_conn() as conn:
            conn.execute(
                "INSERT INTO users (username, password_hash, salt, daw, role, avatar) VALUES (?, ?, ?, ?, ?, '')",
                (clean_user, pw_hash, salt, daw[:30], role[:30]),
            )
    except sqlite3.IntegrityError:
        raise ValueError("Bu kullanıcı adı zaten alınmış.")
    return create_session(clean_user)


def login_user(username: str, password: str) -> dict:
    with get_conn() as conn:
        row = conn.execute("SELECT * FROM users WHERE username = ?", (username.strip(),)).fetchone()
    if not row:
        raise ValueError("Kullanıcı adı veya şifre hatalı.")

    stored = row["password_hash"]
    if hmac.compare_digest(_hash_password(password, row["salt"], 200_000), stored):
        return create_session(row["username"])

    # Eski sürümde (120.000 tur) açılan hesapları kabul et ve otomatik 200.000 tura yükselt
    if hmac.compare_digest(_hash_password(password, row["salt"], 120_000), stored):
        new_hash = _hash_password(password, row["salt"], 200_000)
        with get_conn() as conn:
            conn.execute("UPDATE users SET password_hash = ? WHERE username = ?", (new_hash, row["username"]))
        return create_session(row["username"])

    raise ValueError("Kullanıcı adı veya şifre hatalı.")


def create_session(username: str) -> dict:
    token = secrets.token_urlsafe(32)
    expires_at = time.time() + SESSION_TTL_SEC
    with get_conn() as conn:
        conn.execute("DELETE FROM sessions WHERE expires_at > 0 AND expires_at < ?", (time.time(),))
        conn.execute("INSERT INTO sessions (token, username, expires_at) VALUES (?, ?, ?)", (token, username, expires_at))
        user = conn.execute(
            "SELECT username, daw, role, COALESCE(avatar, '') AS avatar FROM users WHERE username = ?",
            (username,),
        ).fetchone()
    return {"token": token, "user": dict(user)}


def get_user_by_token(token: str | None) -> dict | None:
    if not token:
        return None
    now = time.time()
    with get_conn() as conn:
        row = conn.execute(
            """
            SELECT u.username, u.daw, u.role, COALESCE(u.avatar, '') AS avatar, s.expires_at
            FROM sessions s JOIN users u ON u.username = s.username
            WHERE s.token = ?
            """,
            (token,),
        ).fetchone()
        if not row:
            return None
        if row["expires_at"] and row["expires_at"] < now:
            conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
            return None
    return {"username": row["username"], "daw": row["daw"], "role": row["role"], "avatar": row["avatar"]}


def update_user_avatar(username: str, avatar_url: str):
    with get_conn() as conn:
        conn.execute("UPDATE users SET avatar = ? WHERE username = ?", (avatar_url, username))


def delete_session(token: str):
    with get_conn() as conn:
        conn.execute("DELETE FROM sessions WHERE token = ?", (token,))


def send_friend_request(requester: str, addressee: str) -> str:
    if requester == addressee:
        raise ValueError("Kendini arkadaş olarak ekleyemezsin.")
    with get_conn() as conn:
        target = conn.execute("SELECT username FROM users WHERE username = ?", (addressee,)).fetchone()
        if not target:
            raise ValueError("Kullanıcı bulunamadı.")
        existing = conn.execute(
            "SELECT * FROM friendships WHERE (requester = ? AND addressee = ?) OR (requester = ? AND addressee = ?)",
            (requester, addressee, addressee, requester),
        ).fetchone()
        if existing:
            if existing["status"] == "accepted":
                return "already_friends"
            if existing["requester"] == addressee:
                conn.execute("UPDATE friendships SET status = 'accepted' WHERE id = ?", (existing["id"],))
                return "accepted"
            return "pending"
        conn.execute("INSERT INTO friendships (requester, addressee, status) VALUES (?, ?, 'pending')", (requester, addressee))
        return "sent"


def respond_friend_request(me: str, requester: str, accept: bool):
    with get_conn() as conn:
        if accept:
            conn.execute(
                "UPDATE friendships SET status = 'accepted' WHERE requester = ? AND addressee = ? AND status = 'pending'",
                (requester, me),
            )
        else:
            conn.execute(
                "DELETE FROM friendships WHERE requester = ? AND addressee = ? AND status = 'pending'",
                (requester, me),
            )


def remove_friend(me: str, other: str):
    with get_conn() as conn:
        conn.execute(
            "DELETE FROM friendships WHERE (requester = ? AND addressee = ?) OR (requester = ? AND addressee = ?)",
            (me, other, other, me),
        )


def get_social_overview(me: str) -> dict:
    with get_conn() as conn:
        all_users = {
            r["username"]: dict(r)
            for r in conn.execute(
                "SELECT username, daw, role, COALESCE(avatar, '') AS avatar FROM users WHERE username != ? ORDER BY username ASC",
                (me,),
            ).fetchall()
        }
        rows = conn.execute("SELECT requester, addressee, status FROM friendships WHERE requester = ? OR addressee = ?", (me, me)).fetchall()

    friends_set, incoming_set, outgoing_set = set(), set(), set()
    for r in rows:
        if r["status"] == "accepted":
            friends_set.add(r["addressee"] if r["requester"] == me else r["requester"])
        elif r["addressee"] == me:
            incoming_set.add(r["requester"])
        else:
            outgoing_set.add(r["addressee"])

    friends = [all_users[u] for u in sorted(friends_set) if u in all_users]
    incoming = [all_users[u] for u in sorted(incoming_set) if u in all_users]
    discover = [dict(udata, pending_sent=(uname in outgoing_set)) for uname, udata in all_users.items() if uname not in friends_set and uname not in incoming_set]
    return {"friends": friends, "incoming": incoming, "discover": discover}


def save_dm(sender: str, receiver: str, text: str, track_tag_json: str | None = None):
    with get_conn() as conn:
        conn.execute(
            "INSERT INTO direct_messages (sender, receiver, text, track_tag) VALUES (?, ?, ?, ?)",
            (sender, receiver, text[:1000], track_tag_json),
        )


def get_dm_history(user_a: str, user_b: str, limit: int = 60) -> list[dict]:
    with get_conn() as conn:
        rows = conn.execute(
            """
            SELECT dm.sender, dm.receiver, dm.text, dm.track_tag, dm.created_at,
                   COALESCE(u.avatar, '') AS sender_avatar
            FROM direct_messages dm LEFT JOIN users u ON u.username = dm.sender
            WHERE (dm.sender = ? AND dm.receiver = ?) OR (dm.sender = ? AND dm.receiver = ?)
            ORDER BY dm.id DESC LIMIT ?
            """,
            (user_a, user_b, user_b, user_a, limit),
        ).fetchall()
    return [dict(r) for r in reversed(rows)]


def save_history(username: str, filename: str, bpm: float, key_name: str, camelot: str):
    with get_conn() as conn:
        conn.execute(
            "INSERT INTO analysis_history (username, filename, bpm, key_name, camelot) VALUES (?, ?, ?, ?, ?)",
            (username, filename[:140], bpm, key_name, camelot),
        )


def get_history(username: str, limit: int = 15) -> list[dict]:
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT filename, bpm, key_name, camelot, created_at FROM analysis_history WHERE username = ? ORDER BY id DESC LIMIT ?",
            (username, limit),
        ).fetchall()
    return [dict(r) for r in rows]