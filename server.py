#!/usr/bin/env python3
"""
AI for Kids (aiforkids.lk) — Full-Stack Local Server & LMS Portal API
Zero-dependency Python 3 + SQLite server serving:
  - Static website (index.html, curriculum.html, portal.html, css/, js/, assets/)
  - Real Auth (PBKDF2-HMAC-SHA256 + HttpOnly session cookies) for Admin & Students
  - Student Registration & Class Assignment (Grade 6–7 / Grade 8–9 / Unassigned)
  - Monthly Payment Tracking (Unpaid / Pending / Paid) with server-side video gating
  - YouTube Class Recording Management & Embedded Playback
"""

import base64
import csv
import hashlib
import hmac
import http.cookies
import io
import json
import mimetypes
import os
import re
import secrets
import sqlite3
import sys
from datetime import datetime, timedelta, timezone
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
BOOKS_DIR = DATA_DIR / "books"
SUBMISSIONS_DIR = DATA_DIR / "submissions"
SLIPS_DIR = DATA_DIR / "slips"
DB_PATH = DATA_DIR / "portal.db"
ALLOWED_UPLOAD_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".pdf", ".doc", ".docx", ".txt", ".zip", ".ppt", ".pptx"}
ALLOWED_SLIP_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".pdf"}
SESSION_COOKIE = "afk_session"
SESSION_DAYS = 7
DEFAULT_ADMIN_EMAIL = "aidteducation@gmail.com"
DEFAULT_ADMIN_PASS = "Admin@2026"

BOOK_CATALOG = [
    {
        "month_key": "month-01",
        "grade_group": "grade-6-7",
        "subject": "ai",
        "title_en": "Month 01 AI Activity Book · Prompt Pro (Grade 6–7)",
        "title_si": "මාසය 01 AI Activity Book · Prompt Pro (Grade 6–7)",
        "filename": "month-01-grade-6-7.pdf",
        "download_name": "AI_for_Kids_Month01_AI_Activity_Book_Grade_6-7.pdf",
        "cover": "assets/optimized/book-grade-6-7.webp",
        "pages": 41,
    },
    {
        "month_key": "month-01",
        "grade_group": "grade-8-9",
        "subject": "ai",
        "title_en": "Month 01 AI Activity Book · Prompt Pro (Grade 8–9)",
        "title_si": "මාසය 01 AI Activity Book · Prompt Pro (Grade 8–9)",
        "filename": "month-01-grade-8-9.pdf",
        "download_name": "AI_for_Kids_Month01_AI_Activity_Book_Grade_8-9.pdf",
        "cover": "assets/optimized/book-grade-8-9.webp",
        "pages": 41,
    },
    {
        "month_key": "month-01",
        "grade_group": "grade-6-7",
        "subject": "ict",
        "title_en": "Month 01 ICT Activity Book · Grade 6–7 (Demo Preview)",
        "title_si": "මාසය 01 ICT Activity Book · Grade 6–7 (Demo Preview)",
        "filename": "ict-month-01-grade-6-7.pdf",
        "download_name": "ICT_and_AI_Month01_ICT_Activity_Book_Grade_6-7.pdf",
        "cover": "assets/optimized/book-ict-grade-6-7.webp",
        "pages": 32,
    },
    {
        "month_key": "month-01",
        "grade_group": "grade-8-9",
        "subject": "ict",
        "title_en": "Month 01 ICT Activity Book · Grade 8–9 (Demo Preview)",
        "title_si": "මාසය 01 ICT Activity Book · Grade 8–9 (Demo Preview)",
        "filename": "ict-month-01-grade-8-9.pdf",
        "download_name": "ICT_and_AI_Month01_ICT_Activity_Book_Grade_8-9.pdf",
        "cover": "assets/optimized/book-ict-grade-8-9.webp",
        "pages": 32,
    },
    {
        "month_key": "month-01",
        "grade_group": "grade-10-11",
        "subject": "ict",
        "title_en": "Month 01 G.C.E. O/L ICT & AI Book · Grade 10–11 (Demo Preview)",
        "title_si": "මාසය 01 G.C.E. O/L ICT & AI පොත · Grade 10–11 (Demo Preview)",
        "filename": "ol-month-01-grade-10-11.pdf",
        "download_name": "ICT_and_AI_Month01_OL_Activity_Book_Grade_10-11.pdf",
        "cover": "assets/optimized/book-ict-grade-8-9.webp",
        "pages": 36,
    },
]

VALID_DELIVERY_STATUSES = {"not_sent", "preparing", "dispatched", "delivered"}
VALID_SUBJECTS = {"ai", "ict"}

MONTH_SEEDS = [
    ("month-01", "Month 01 · Prompt Pro", "මාසය 01 · Prompt Pro", 1),
    ("month-02", "Month 02 · Content Creation", "මාසය 02 · Content Creation", 2),
    ("month-03", "Month 03 · Games & Logic", "මාසය 03 · Games & Logic", 3),
    ("month-04", "Month 04 · Websites with AI", "මාසය 04 · AI වෙබ් අඩවි", 4),
    ("month-05", "Month 05 · Smart Automation", "මාසය 05 · Automation", 5),
    ("month-06", "Month 06 · Prompt Engineering", "මාසය 06 · Prompt Engineering", 6),
]

VALID_GRADES = {"unassigned", "grade-6-7", "grade-8-9", "grade-10-11"}
VALID_RECORDING_GRADES = {"grade-6-7", "grade-8-9", "grade-10-11", "all"}
VALID_PAYMENT_STATUSES = {"unpaid", "pending", "paid"}


def utc_now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def utc_after_days(days: int) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=days)).strftime("%Y-%m-%dT%H:%M:%SZ")


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 200_000)
    return f"pbkdf2_sha256$200000${salt}${dk.hex()}"


def verify_password(password: str, stored: str) -> bool:
    try:
        algo, iters_s, salt, hex_dk = stored.split("$", 3)
        if algo != "pbkdf2_sha256":
            return False
        dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), int(iters_s))
        return hmac.compare_digest(dk.hex(), hex_dk)
    except Exception:
        return False


def extract_youtube_id(raw: str) -> str:
    """Extract an 11-character YouTube video ID from any standard YouTube URL or raw ID."""
    text = (raw or "").strip()
    if not text:
        return ""
    if re.fullmatch(r"[A-Za-z0-9_-]{11}", text):
        return text

    patterns = [
        r"(?:youtube\.com/watch\?(?:[^#]*&)?v=)([A-Za-z0-9_-]{11})",
        r"(?:youtu\.be/)([A-Za-z0-9_-]{11})",
        r"(?:youtube\.com/embed/)([A-Za-z0-9_-]{11})",
        r"(?:youtube-nocookie\.com/embed/)([A-Za-z0-9_-]{11})",
        r"(?:youtube\.com/live/)([A-Za-z0-9_-]{11})",
        r"(?:youtube\.com/shorts/)([A-Za-z0-9_-]{11})",
    ]
    for pat in patterns:
        m = re.search(pat, text)
        if m:
            return m.group(1)
    return ""


def get_db() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH), timeout=15)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    with get_db() as conn:
        conn.execute("PRAGMA journal_mode = WAL;")
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_code TEXT UNIQUE NOT NULL,
                role TEXT NOT NULL CHECK(role IN ('admin', 'student')),
                full_name TEXT NOT NULL,
                parent_name TEXT NOT NULL DEFAULT '',
                email TEXT UNIQUE NOT NULL,
                phone TEXT NOT NULL DEFAULT '',
                grade_group TEXT NOT NULL DEFAULT 'unassigned'
                    CHECK(grade_group IN ('unassigned', 'grade-6-7', 'grade-8-9', 'grade-10-11')),
                batch_label TEXT NOT NULL DEFAULT '2026 Batch 01',
                password_hash TEXT NOT NULL,
                is_active INTEGER NOT NULL DEFAULT 1,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                expires_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS months (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                month_key TEXT UNIQUE NOT NULL,
                label_en TEXT NOT NULL,
                label_si TEXT NOT NULL,
                sort_order INTEGER NOT NULL DEFAULT 1
            );

            CREATE TABLE IF NOT EXISTS payments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                month_key TEXT NOT NULL REFERENCES months(month_key) ON DELETE CASCADE,
                status TEXT NOT NULL DEFAULT 'unpaid' CHECK(status IN ('unpaid', 'pending', 'paid')),
                amount_note TEXT NOT NULL DEFAULT '',
                paid_at TEXT NOT NULL DEFAULT '',
                updated_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
                updated_at TEXT NOT NULL,
                UNIQUE(student_id, month_key)
            );

            CREATE TABLE IF NOT EXISTS recordings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT NOT NULL DEFAULT '',
                youtube_url TEXT NOT NULL,
                youtube_id TEXT NOT NULL,
                grade_group TEXT NOT NULL CHECK(grade_group IN ('grade-6-7', 'grade-8-9', 'grade-10-11', 'all')),
                month_key TEXT NOT NULL REFERENCES months(month_key) ON DELETE RESTRICT,
                week_label TEXT NOT NULL DEFAULT 'Week 01',
                recorded_date TEXT NOT NULL DEFAULT '',
                is_free INTEGER NOT NULL DEFAULT 0,
                created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS submissions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                month_key TEXT NOT NULL REFERENCES months(month_key) ON DELETE RESTRICT,
                activity_number TEXT NOT NULL,
                title TEXT NOT NULL,
                notes TEXT NOT NULL DEFAULT '',
                attachments_json TEXT NOT NULL DEFAULT '[]',
                status TEXT NOT NULL DEFAULT 'submitted' CHECK(status IN ('submitted', 'reviewed')),
                teacher_feedback TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );
            """
        )

        for mk, en, si, order in MONTH_SEEDS:
            conn.execute(
                """
                INSERT OR IGNORE INTO months (month_key, label_en, label_si, sort_order)
                VALUES (?, ?, ?, ?)
                """,
                (mk, en, si, order),
            )

        # Safe migrations for delivery_status, bank slips, student postal address, and term certificates
        pay_cols = {r["name"] for r in conn.execute("PRAGMA table_info(payments)").fetchall()}
        if "delivery_status" not in pay_cols:
            conn.execute("ALTER TABLE payments ADD COLUMN delivery_status TEXT NOT NULL DEFAULT 'not_sent'")
            conn.execute("UPDATE payments SET delivery_status = 'preparing' WHERE status = 'paid' AND delivery_status = 'not_sent'")
        if "slip_path" not in pay_cols:
            conn.execute("ALTER TABLE payments ADD COLUMN slip_path TEXT NOT NULL DEFAULT ''")
        if "slip_name" not in pay_cols:
            conn.execute("ALTER TABLE payments ADD COLUMN slip_name TEXT NOT NULL DEFAULT ''")

        user_cols = {r["name"] for r in conn.execute("PRAGMA table_info(users)").fetchall()}
        if "address" not in user_cols:
            conn.execute("ALTER TABLE users ADD COLUMN address TEXT NOT NULL DEFAULT ''")
        if "district" not in user_cols:
            conn.execute("ALTER TABLE users ADD COLUMN district TEXT NOT NULL DEFAULT ''")
        if "certificate_term" not in user_cols:
            conn.execute("ALTER TABLE users ADD COLUMN certificate_term TEXT NOT NULL DEFAULT ''")
        if "certificate_code" not in user_cols:
            conn.execute("ALTER TABLE users ADD COLUMN certificate_code TEXT NOT NULL DEFAULT ''")
        if "certificate_issued_at" not in user_cols:
            conn.execute("ALTER TABLE users ADD COLUMN certificate_issued_at TEXT NOT NULL DEFAULT ''")

        rec_cols = {r["name"] for r in conn.execute("PRAGMA table_info(recordings)").fetchall()}
        if "subject" not in rec_cols:
            conn.execute("ALTER TABLE recordings ADD COLUMN subject TEXT NOT NULL DEFAULT 'ai'")

        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS live_links (
                grade_group TEXT PRIMARY KEY CHECK(grade_group IN ('grade-6-7', 'grade-8-9', 'grade-10-11')),
                meeting_url TEXT NOT NULL DEFAULT '',
                session_label TEXT NOT NULL DEFAULT 'Weekly Live AI Class',
                schedule_note TEXT NOT NULL DEFAULT 'English & Sinhala Medium · Live Online',
                updated_at TEXT NOT NULL
            );
            """
        )

        # Safe migration to allow grade-10-11 (G.C.E. O/L) on older SQLite CHECK constraints
        tbl_sqls = {
            r["name"]: (r["sql"] or "")
            for r in conn.execute("SELECT name, sql FROM sqlite_master WHERE type='table' AND name IN ('users','recordings','live_links')").fetchall()
        }
        if any(tbl_sqls.get(t) and "grade-10-11" not in tbl_sqls[t] for t in ("users", "recordings", "live_links")):
            conn.commit()
            conn.execute("PRAGMA foreign_keys = OFF;")
            if tbl_sqls.get("users") and "grade-10-11" not in tbl_sqls["users"]:
                conn.executescript(
                    """
                    CREATE TABLE users_new (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        student_code TEXT UNIQUE NOT NULL,
                        role TEXT NOT NULL CHECK(role IN ('admin', 'student')),
                        full_name TEXT NOT NULL,
                        parent_name TEXT NOT NULL DEFAULT '',
                        email TEXT UNIQUE NOT NULL,
                        phone TEXT NOT NULL DEFAULT '',
                        address TEXT NOT NULL DEFAULT '',
                        district TEXT NOT NULL DEFAULT '',
                        grade_group TEXT NOT NULL DEFAULT 'unassigned'
                            CHECK(grade_group IN ('unassigned', 'grade-6-7', 'grade-8-9', 'grade-10-11')),
                        batch_label TEXT NOT NULL DEFAULT '2026 Batch 01',
                        password_hash TEXT NOT NULL,
                        is_active INTEGER NOT NULL DEFAULT 1,
                        certificate_term TEXT NOT NULL DEFAULT '',
                        certificate_code TEXT NOT NULL DEFAULT '',
                        certificate_issued_at TEXT NOT NULL DEFAULT '',
                        created_at TEXT NOT NULL
                    );
                    INSERT INTO users_new (id, student_code, role, full_name, parent_name, email, phone, address, district, grade_group, batch_label, password_hash, is_active, certificate_term, certificate_code, certificate_issued_at, created_at)
                    SELECT id, student_code, role, full_name, parent_name, email, phone, address, district, grade_group, batch_label, password_hash, is_active, certificate_term, certificate_code, certificate_issued_at, created_at FROM users;
                    DROP TABLE users;
                    ALTER TABLE users_new RENAME TO users;
                    """
                )
            if tbl_sqls.get("recordings") and "grade-10-11" not in tbl_sqls["recordings"]:
                conn.executescript(
                    """
                    CREATE TABLE recordings_new (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        title TEXT NOT NULL,
                        description TEXT NOT NULL DEFAULT '',
                        youtube_url TEXT NOT NULL,
                        youtube_id TEXT NOT NULL,
                        grade_group TEXT NOT NULL CHECK(grade_group IN ('grade-6-7', 'grade-8-9', 'grade-10-11', 'all')),
                        subject TEXT NOT NULL DEFAULT 'ai',
                        month_key TEXT NOT NULL REFERENCES months(month_key) ON DELETE RESTRICT,
                        week_label TEXT NOT NULL DEFAULT 'Week 01',
                        recorded_date TEXT NOT NULL DEFAULT '',
                        is_free INTEGER NOT NULL DEFAULT 0,
                        created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
                        created_at TEXT NOT NULL
                    );
                    INSERT INTO recordings_new (id, title, description, youtube_url, youtube_id, grade_group, subject, month_key, week_label, recorded_date, is_free, created_by, created_at)
                    SELECT id, title, description, youtube_url, youtube_id, grade_group, subject, month_key, week_label, recorded_date, is_free, created_by, created_at FROM recordings;
                    DROP TABLE recordings;
                    ALTER TABLE recordings_new RENAME TO recordings;
                    """
                )
            if tbl_sqls.get("live_links") and "grade-10-11" not in tbl_sqls["live_links"]:
                conn.executescript(
                    """
                    CREATE TABLE live_links_new (
                        grade_group TEXT PRIMARY KEY CHECK(grade_group IN ('grade-6-7', 'grade-8-9', 'grade-10-11')),
                        meeting_url TEXT NOT NULL DEFAULT '',
                        session_label TEXT NOT NULL DEFAULT 'Weekly Live Class',
                        schedule_note TEXT NOT NULL DEFAULT 'English & Sinhala Medium · Live Online',
                        updated_at TEXT NOT NULL
                    );
                    INSERT INTO live_links_new (grade_group, meeting_url, session_label, schedule_note, updated_at)
                    SELECT grade_group, meeting_url, session_label, schedule_note, updated_at FROM live_links;
                    DROP TABLE live_links;
                    ALTER TABLE live_links_new RENAME TO live_links;
                    """
                )
            conn.execute("PRAGMA foreign_keys = ON;")

        for gg in ("grade-6-7", "grade-8-9", "grade-10-11"):
            conn.execute(
                """
                INSERT OR IGNORE INTO live_links (grade_group, meeting_url, session_label, schedule_note, updated_at)
                VALUES (?, '', 'Weekly Live Class', 'English & Sinhala Medium · Live Online', ?)
                """,
                (gg, utc_now()),
            )

        admin_exists = conn.execute("SELECT id FROM users WHERE role = 'admin' LIMIT 1").fetchone()
        if not admin_exists:
            conn.execute(
                """
                INSERT INTO users (
                    student_code, role, full_name, parent_name, email, phone,
                    grade_group, batch_label, password_hash, is_active, created_at
                ) VALUES (?, 'admin', ?, '', ?, '+94 76 141 6114', 'unassigned', 'Admin', ?, 1, ?)
                """,
                (
                    "ADMIN-01",
                    "Deshan & Theekshana",
                    DEFAULT_ADMIN_EMAIL,
                    hash_password(DEFAULT_ADMIN_PASS),
                    utc_now(),
                ),
            )
        conn.commit()


def generate_student_code(conn: sqlite3.Connection) -> str:
    year = datetime.now().year
    row = conn.execute("SELECT COUNT(*) AS cnt FROM users WHERE role = 'student'").fetchone()
    num = (row["cnt"] if row else 0) + 1
    while True:
        code = f"AFK-{year}-{num:03d}"
        exists = conn.execute("SELECT 1 FROM users WHERE student_code = ?", (code,)).fetchone()
        if not exists:
            return code
        num += 1


def serialize_user(row: sqlite3.Row) -> dict:
    keys = row.keys()
    return {
        "id": row["id"],
        "student_code": row["student_code"],
        "role": row["role"],
        "full_name": row["full_name"],
        "parent_name": row["parent_name"],
        "email": row["email"],
        "phone": row["phone"],
        "grade_group": row["grade_group"],
        "batch_label": row["batch_label"],
        "address": row["address"] if "address" in keys else "",
        "district": row["district"] if "district" in keys else "",
        "certificate_term": row["certificate_term"] if "certificate_term" in keys else "",
        "certificate_code": row["certificate_code"] if "certificate_code" in keys else "",
        "certificate_issued_at": row["certificate_issued_at"] if "certificate_issued_at" in keys else "",
        "is_active": bool(row["is_active"]),
        "created_at": row["created_at"],
    }


def get_months(conn: sqlite3.Connection) -> list:
    rows = conn.execute("SELECT month_key, label_en, label_si, sort_order FROM months ORDER BY sort_order ASC").fetchall()
    return [dict(r) for r in rows]


class PortalHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    # Silence verbose per-request noise except errors unless needed
    def log_message(self, format, *args):
        sys.stdout.write("%s - - [%s] %s\n" % (self.address_string(), self.log_date_time_string(), format % args))
        sys.stdout.flush()

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        super().end_headers()

    def _send_json(self, status: int, payload: dict, extra_headers: dict = None):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        if extra_headers:
            for k, v in extra_headers.items():
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self, max_bytes: int = 256 * 1024) -> dict:
        length = int(self.headers.get("Content-Length", "0") or 0)
        if length <= 0:
            return {}
        if length > max_bytes:
            raise ValueError("Payload too large")
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def _get_session_token(self) -> str:
        cookie_hdr = self.headers.get("Cookie", "")
        if not cookie_hdr:
            return ""
        jar = http.cookies.SimpleCookie()
        try:
            jar.load(cookie_hdr)
        except Exception:
            return ""
        morsel = jar.get(SESSION_COOKIE)
        return morsel.value if morsel else ""

    def _get_current_user(self, conn: sqlite3.Connection):
        token = self._get_session_token()
        if not token:
            return None
        row = conn.execute(
            """
            SELECT u.*, s.expires_at
            FROM sessions s
            JOIN users u ON u.id = s.user_id
            WHERE s.token = ?
            """,
            (token,),
        ).fetchone()
        if not row:
            return None
        if row["expires_at"] < utc_now() or not row["is_active"]:
            conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
            conn.commit()
            return None
        return row

    def _create_session_header(self, conn: sqlite3.Connection, user_id: int) -> dict:
        token = secrets.token_urlsafe(32)
        conn.execute(
            "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)",
            (token, user_id, utc_after_days(SESSION_DAYS)),
        )
        conn.commit()
        max_age = SESSION_DAYS * 86400
        return {
            "Set-Cookie": f"{SESSION_COOKIE}={token}; Path=/; HttpOnly; SameSite=Lax; Max-Age={max_age}"
        }

    def _clear_session_header(self) -> dict:
        return {
            "Set-Cookie": f"{SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0"
        }

    def _require_auth(self, conn: sqlite3.Connection, role: str = None):
        user = self._get_current_user(conn)
        if not user:
            self._send_json(HTTPStatus.UNAUTHORIZED, {"error": "Please sign in first."})
            return None
        if role and user["role"] != role:
            self._send_json(HTTPStatus.FORBIDDEN, {"error": "Admin access required."})
            return None
        return user

    # Block direct HTTP access to server.py or data/ database files
    def _is_blocked_static_path(self, path: str) -> bool:
        clean = path.lstrip("/")
        if clean.startswith("data/") or clean == "data" or clean == "server.py" or clean.endswith(".db") or clean.endswith(".db-wal") or clean.endswith(".db-shm"):
            return True
        return False

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if path.startswith("/api/"):
            self._handle_api_get(path, parse_qs(parsed.query))
            return

        if self._is_blocked_static_path(path):
            self.send_error(HTTPStatus.FORBIDDEN, "Access denied")
            return

        super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/"):
            self._handle_api_post(parsed.path)
            return
        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Not found"})

    def do_PUT(self):
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/"):
            self._handle_api_put(parsed.path)
            return
        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Not found"})

    def do_DELETE(self):
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/"):
            self._handle_api_delete(parsed.path)
            return
        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Not found"})

    # ------------------------- API GET -------------------------
    def _handle_api_get(self, path: str, query: dict):
        try:
            with get_db() as conn:
                if path == "/api/me":
                    user = self._get_current_user(conn)
                    self._send_json(
                        HTTPStatus.OK,
                        {
                            "user": serialize_user(user) if user else None,
                            "months": get_months(conn),
                        },
                    )
                    return

                if path == "/api/books/download":
                    user = self._require_auth(conn)
                    if not user:
                        return
                    month_key = (query.get("month") or ["month-01"])[0].strip()
                    subject = (query.get("subject") or ["ai"])[0].strip().lower()
                    if subject not in VALID_SUBJECTS:
                        subject = "ai"
                    if user["role"] == "admin":
                        grade_group = (query.get("grade") or ["grade-6-7"])[0].strip()
                    else:
                        grade_group = user["grade_group"]
                        p_row = conn.execute(
                            "SELECT status FROM payments WHERE student_id = ? AND month_key = ?",
                            (user["id"], month_key),
                        ).fetchone()
                        if not p_row or p_row["status"] != "paid":
                            self._send_json(
                                HTTPStatus.FORBIDDEN,
                                {"error": "Complete your monthly payment to unlock this Activity Book PDF."},
                            )
                            return

                    entry = next(
                        (b for b in BOOK_CATALOG if b["month_key"] == month_key and b["grade_group"] == grade_group and b.get("subject", "ai") == subject),
                        None,
                    )
                    if not entry:
                        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Activity book not available for this month and grade yet."})
                        return
                    file_path = BOOKS_DIR / entry["filename"]
                    if not file_path.is_file():
                        self._send_json(HTTPStatus.NOT_FOUND, {"error": "PDF file not found on server."})
                        return

                    size = file_path.stat().st_size
                    self.send_response(HTTPStatus.OK)
                    self.send_header("Content-Type", "application/pdf")
                    self.send_header("Content-Disposition", f'attachment; filename="{entry["download_name"]}"')
                    self.send_header("Content-Length", str(size))
                    self.send_header("Cache-Control", "private, no-store")
                    self.end_headers()
                    with open(file_path, "rb") as fh:
                        while True:
                            chunk = fh.read(65536)
                            if not chunk:
                                break
                            self.wfile.write(chunk)
                    return

                m_sub_file = re.fullmatch(r"/api/submissions/file/(\d+)/(\d+)", path)
                if m_sub_file:
                    user = self._require_auth(conn)
                    if not user:
                        return
                    sub_id = int(m_sub_file.group(1))
                    file_idx = int(m_sub_file.group(2))
                    sub = conn.execute("SELECT * FROM submissions WHERE id = ?", (sub_id,)).fetchone()
                    if not sub:
                        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Submission not found."})
                        return
                    if user["role"] != "admin" and sub["student_id"] != user["id"]:
                        self._send_json(HTTPStatus.FORBIDDEN, {"error": "Access denied."})
                        return
                    try:
                        atts = json.loads(sub["attachments_json"] or "[]")
                    except Exception:
                        atts = []
                    if file_idx < 0 or file_idx >= len(atts):
                        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Attachment not found."})
                        return
                    att = atts[file_idx]
                    fpath = (SUBMISSIONS_DIR / att["stored_path"]).resolve()
                    if not str(fpath).startswith(str(SUBMISSIONS_DIR.resolve())) or not fpath.is_file():
                        self._send_json(HTTPStatus.NOT_FOUND, {"error": "File missing on server."})
                        return
                    ctype = att.get("mime") or mimetypes.guess_type(att["name"])[0] or "application/octet-stream"
                    disp = "inline" if ctype.startswith("image/") or ctype == "application/pdf" else "attachment"
                    safe_dl = re.sub(r'[^A-Za-z0-9._ -]', '_', att["name"])
                    self.send_response(HTTPStatus.OK)
                    self.send_header("Content-Type", ctype)
                    self.send_header("Content-Disposition", f'{disp}; filename="{safe_dl}"')
                    self.send_header("Content-Length", str(fpath.stat().st_size))
                    self.send_header("Cache-Control", "private, no-store")
                    self.end_headers()
                    with open(fpath, "rb") as fh:
                        while True:
                            chunk = fh.read(65536)
                            if not chunk:
                                break
                            self.wfile.write(chunk)
                    return

                m_slip = re.fullmatch(r"/api/payments/slip/(\d+)/([a-z0-9-]+)", path)
                if m_slip:
                    user = self._require_auth(conn)
                    if not user:
                        return
                    sid = int(m_slip.group(1))
                    mkey = m_slip.group(2)
                    if user["role"] != "admin" and user["id"] != sid:
                        self._send_json(HTTPStatus.FORBIDDEN, {"error": "Access denied."})
                        return
                    prow = conn.execute(
                        "SELECT slip_path, slip_name FROM payments WHERE student_id = ? AND month_key = ?",
                        (sid, mkey),
                    ).fetchone()
                    if not prow or not prow["slip_path"]:
                        self._send_json(HTTPStatus.NOT_FOUND, {"error": "No bank slip uploaded for this month."})
                        return
                    fpath = (SLIPS_DIR / prow["slip_path"]).resolve()
                    if not str(fpath).startswith(str(SLIPS_DIR.resolve())) or not fpath.is_file():
                        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Slip file not found on server."})
                        return
                    ctype = mimetypes.guess_type(prow["slip_name"] or fpath.name)[0] or "application/octet-stream"
                    safe_dl = re.sub(r'[^A-Za-z0-9._ -]', '_', prow["slip_name"] or fpath.name)
                    self.send_response(HTTPStatus.OK)
                    self.send_header("Content-Type", ctype)
                    self.send_header("Content-Disposition", f'inline; filename="{safe_dl}"')
                    self.send_header("Content-Length", str(fpath.stat().st_size))
                    self.send_header("Cache-Control", "private, no-store")
                    self.end_headers()
                    with open(fpath, "rb") as fh:
                        while True:
                            chunk = fh.read(65536)
                            if not chunk:
                                break
                            self.wfile.write(chunk)
                    return

                if path == "/api/admin/courier-csv":
                    admin = self._require_auth(conn, role="admin")
                    if not admin:
                        return
                    mkey = (query.get("month") or ["month-01"])[0].strip()
                    rows = conn.execute(
                        """
                        SELECT u.student_code, u.full_name, u.parent_name, u.phone, u.grade_group,
                               u.address, u.district, p.delivery_status, p.paid_at
                        FROM payments p
                        JOIN users u ON u.id = p.student_id
                        WHERE p.month_key = ? AND p.status = 'paid' AND u.role = 'student'
                        ORDER BY u.grade_group ASC, u.student_code ASC
                        """,
                        (mkey,),
                    ).fetchall()
                    buf = io.StringIO()
                    writer = csv.writer(buf)
                    writer.writerow([
                        "Student ID", "Student Name", "Parent Name", "Phone / WhatsApp",
                        "Book Edition", "Postal Address", "District", "Delivery Status", "Paid Date"
                    ])
                    for r in rows:
                        ed = {"grade-6-7": "Grade 6-7 (AI + ICT Pack)", "grade-8-9": "Grade 8-9 (AI + ICT Pack)", "grade-10-11": "Grade 10-11 (G.C.E. O/L Pack)"}.get(r["grade_group"], "Unassigned")
                        writer.writerow([
                            r["student_code"], r["full_name"], r["parent_name"], r["phone"],
                            ed, r["address"] or "", r["district"] or "", r["delivery_status"] or "preparing",
                            (r["paid_at"] or "")[:10],
                        ])
                    csv_bytes = buf.getvalue().encode("utf-8-sig")
                    self.send_response(HTTPStatus.OK)
                    self.send_header("Content-Type", "text/csv; charset=utf-8")
                    self.send_header("Content-Disposition", f'attachment; filename="AI_for_Kids_Courier_List_{mkey}.csv"')
                    self.send_header("Content-Length", str(len(csv_bytes)))
                    self.send_header("Cache-Control", "no-store")
                    self.end_headers()
                    self.wfile.write(csv_bytes)
                    return

                if path == "/api/student/dashboard":
                    user = self._require_auth(conn)
                    if not user:
                        return
                    months = get_months(conn)
                    pay_rows = conn.execute(
                        "SELECT month_key, status, amount_note, paid_at, delivery_status, slip_path, slip_name, updated_at FROM payments WHERE student_id = ?",
                        (user["id"],),
                    ).fetchall()
                    pay_map = {}
                    for r in pay_rows:
                        d = dict(r)
                        d["has_slip"] = bool(d.get("slip_path"))
                        d["slip_url"] = f'/api/payments/slip/{user["id"]}/{r["month_key"]}' if d["has_slip"] else None
                        d.pop("slip_path", None)
                        pay_map[r["month_key"]] = d

                    payments_list = []
                    for m in months:
                        mk = m["month_key"]
                        p = pay_map.get(
                            mk,
                            {"month_key": mk, "status": "unpaid", "amount_note": "", "paid_at": "", "delivery_status": "not_sent", "updated_at": ""},
                        )
                        payments_list.append({**m, **p})

                    grade = user["grade_group"]
                    if grade in ("grade-6-7", "grade-8-9", "grade-10-11"):
                        rec_rows = conn.execute(
                            """
                            SELECT r.*, m.label_en AS month_label_en, m.label_si AS month_label_si, m.sort_order
                            FROM recordings r
                            JOIN months m ON m.month_key = r.month_key
                            WHERE r.grade_group IN (?, 'all')
                            ORDER BY m.sort_order ASC, r.recorded_date DESC, r.id DESC
                            """,
                            (grade,),
                        ).fetchall()
                    else:
                        # Unassigned students only see 'all' (e.g. Free 1-Hour Seminar)
                        rec_rows = conn.execute(
                            """
                            SELECT r.*, m.label_en AS month_label_en, m.label_si AS month_label_si, m.sort_order
                            FROM recordings r
                            JOIN months m ON m.month_key = r.month_key
                            WHERE r.grade_group = 'all'
                            ORDER BY m.sort_order ASC, r.recorded_date DESC, r.id DESC
                            """
                        ).fetchall()

                    recordings_out = []
                    for r in rec_rows:
                        p_status = pay_map.get(r["month_key"], {}).get("status", "unpaid")
                        # Strict paid-only lock: ONLY paid students (or admin) can watch recordings
                        unlocked = (p_status == "paid") or (user["role"] == "admin")
                        item = {
                            "id": r["id"],
                            "title": r["title"],
                            "description": r["description"],
                            "grade_group": r["grade_group"],
                            "subject": (r["subject"] if "subject" in r.keys() and r["subject"] else "ai"),
                            "month_key": r["month_key"],
                            "month_label_en": r["month_label_en"],
                            "month_label_si": r["month_label_si"],
                            "week_label": r["week_label"],
                            "recorded_date": r["recorded_date"],
                            "is_free": False,
                            "payment_status": p_status,
                            "locked": not unlocked,
                            # Server-side payment gating: never expose YouTube ID when locked, never expose external YouTube URL
                            "youtube_id": r["youtube_id"] if unlocked else None,
                            "youtube_url": None,
                        }
                        recordings_out.append(item)

                    books_out = []
                    for b in BOOK_CATALOG:
                        if grade in ("grade-6-7", "grade-8-9", "grade-10-11") and b["grade_group"] != grade:
                            continue
                        if grade == "unassigned":
                            continue
                        p_info = pay_map.get(b["month_key"], {})
                        p_status = p_info.get("status", "unpaid")
                        unlocked = (p_status == "paid") or (user["role"] == "admin")
                        f_path = BOOKS_DIR / b["filename"]
                        available = f_path.is_file()
                        size_mb = round(f_path.stat().st_size / (1024 * 1024), 1) if available else 0
                        subj = b.get("subject", "ai")
                        books_out.append({
                            "month_key": b["month_key"],
                            "grade_group": b["grade_group"],
                            "subject": subj,
                            "title_en": b["title_en"],
                            "title_si": b["title_si"],
                            "cover": b["cover"],
                            "pages": b["pages"],
                            "available": available,
                            "size_mb": size_mb,
                            "payment_status": p_status,
                            "delivery_status": p_info.get("delivery_status", "preparing" if p_status == "paid" else "not_sent"),
                            "locked": not unlocked,
                            "download_url": f'/api/books/download?month={b["month_key"]}&subject={subj}' if (unlocked and available) else None,
                        })

                    sub_rows = conn.execute(
                        """
                        SELECT s.*, m.label_en AS month_label_en, m.label_si AS month_label_si
                        FROM submissions s
                        JOIN months m ON m.month_key = s.month_key
                        WHERE s.student_id = ?
                        ORDER BY s.created_at DESC, s.id DESC
                        """,
                        (user["id"],),
                    ).fetchall()
                    submissions_out = []
                    for sr in sub_rows:
                        atts_raw = json.loads(sr["attachments_json"] or "[]")
                        atts_out = [
                            {
                                "name": a["name"],
                                "mime": a.get("mime", ""),
                                "size": a.get("size", 0),
                                "url": f'/api/submissions/file/{sr["id"]}/{idx}',
                            }
                            for idx, a in enumerate(atts_raw)
                        ]
                        submissions_out.append({
                            "id": sr["id"],
                            "month_key": sr["month_key"],
                            "month_label_en": sr["month_label_en"],
                            "month_label_si": sr["month_label_si"],
                            "activity_number": sr["activity_number"],
                            "title": sr["title"],
                            "notes": sr["notes"],
                            "status": sr["status"],
                            "teacher_feedback": sr["teacher_feedback"],
                            "attachments": atts_out,
                            "created_at": sr["created_at"],
                        })

                    live_class = None
                    if grade in ("grade-6-7", "grade-8-9", "grade-10-11"):
                        lrow = conn.execute("SELECT * FROM live_links WHERE grade_group = ?", (grade,)).fetchone()
                        has_any_paid = any(p.get("status") == "paid" for p in pay_map.values())
                        if lrow:
                            is_unlocked = has_any_paid or (user["role"] == "admin")
                            live_class = {
                                "grade_group": grade,
                                "session_label": lrow["session_label"],
                                "schedule_note": lrow["schedule_note"],
                                "has_link": bool(lrow["meeting_url"]),
                                "unlocked": is_unlocked,
                                "locked": not is_unlocked,
                                "meeting_url": lrow["meeting_url"] if is_unlocked else None,
                                "updated_at": lrow["updated_at"],
                            }

                    self._send_json(
                        HTTPStatus.OK,
                        {
                            "user": serialize_user(user),
                            "payments": payments_list,
                            "books": books_out,
                            "recordings": recordings_out,
                            "submissions": submissions_out,
                            "live_class": live_class,
                        },
                    )
                    return

                if path == "/api/admin/overview":
                    admin = self._require_auth(conn, role="admin")
                    if not admin:
                        return
                    selected_month = (query.get("month") or ["month-01"])[0]
                    months = get_months(conn)
                    valid_mkeys = {m["month_key"] for m in months}
                    if selected_month not in valid_mkeys:
                        selected_month = "month-01"

                    student_rows = conn.execute(
                        "SELECT * FROM users WHERE role = 'student' ORDER BY created_at DESC, id DESC"
                    ).fetchall()
                    pay_rows = conn.execute("SELECT * FROM payments").fetchall()
                    pay_by_student = {}
                    for p in pay_rows:
                        pkeys = p.keys()
                        has_slip = bool(p["slip_path"]) if "slip_path" in pkeys else False
                        pay_by_student.setdefault(p["student_id"], {})[p["month_key"]] = {
                            "status": p["status"],
                            "amount_note": p["amount_note"],
                            "paid_at": p["paid_at"],
                            "delivery_status": p["delivery_status"] if "delivery_status" in pkeys else ("preparing" if p["status"] == "paid" else "not_sent"),
                            "has_slip": has_slip,
                            "slip_name": p["slip_name"] if "slip_name" in pkeys else "",
                            "slip_url": f'/api/payments/slip/{p["student_id"]}/{p["month_key"]}' if has_slip else None,
                            "updated_at": p["updated_at"],
                        }

                    students_out = []
                    counts = {
                        "total_students": len(student_rows),
                        "grade_6_7": 0,
                        "grade_8_9": 0,
                        "unassigned": 0,
                        "paid_month": 0,
                        "pending_month": 0,
                        "unpaid_month": 0,
                    }

                    for s in student_rows:
                        sd = serialize_user(s)
                        s_pays = pay_by_student.get(s["id"], {})
                        sd["payments"] = s_pays
                        students_out.append(sd)

                        if s["grade_group"] == "grade-6-7":
                            counts["grade_6_7"] += 1
                        elif s["grade_group"] == "grade-8-9":
                            counts["grade_8_9"] += 1
                        else:
                            counts["unassigned"] += 1

                        st = s_pays.get(selected_month, {}).get("status", "unpaid")
                        if st == "paid":
                            counts["paid_month"] += 1
                        elif st == "pending":
                            counts["pending_month"] += 1
                        else:
                            counts["unpaid_month"] += 1

                    rec_rows = conn.execute(
                        """
                        SELECT r.*, m.label_en AS month_label_en, m.label_si AS month_label_si
                        FROM recordings r
                        JOIN months m ON m.month_key = r.month_key
                        ORDER BY m.sort_order ASC, r.recorded_date DESC, r.id DESC
                        """
                    ).fetchall()
                    recordings_out = []
                    for r in rec_rows:
                        d = dict(r)
                        d["is_free"] = bool(d["is_free"])
                        d["subject"] = d.get("subject") or "ai"
                        recordings_out.append(d)

                    counts["total_recordings"] = len(recordings_out)

                    books_admin = []
                    for b in BOOK_CATALOG:
                        f_path = BOOKS_DIR / b["filename"]
                        avail = f_path.is_file()
                        subj = b.get("subject", "ai")
                        books_admin.append({
                            **b,
                            "subject": subj,
                            "available": avail,
                            "size_mb": round(f_path.stat().st_size / (1024 * 1024), 1) if avail else 0,
                            "download_url": f'/api/books/download?month={b["month_key"]}&grade={b["grade_group"]}&subject={subj}' if avail else None,
                        })

                    sub_rows_all = conn.execute(
                        """
                        SELECT s.*, u.full_name AS student_name, u.student_code, u.grade_group, u.phone AS student_phone,
                               m.label_en AS month_label_en, m.label_si AS month_label_si
                        FROM submissions s
                        JOIN users u ON u.id = s.student_id
                        JOIN months m ON m.month_key = s.month_key
                        ORDER BY CASE WHEN s.status = 'submitted' THEN 0 ELSE 1 END, s.created_at DESC, s.id DESC
                        """
                    ).fetchall()
                    submissions_admin = []
                    pending_subs = 0
                    for sr in sub_rows_all:
                        if sr["status"] == "submitted":
                            pending_subs += 1
                        atts_raw = json.loads(sr["attachments_json"] or "[]")
                        atts_out = [
                            {
                                "name": a["name"],
                                "mime": a.get("mime", ""),
                                "size": a.get("size", 0),
                                "url": f'/api/submissions/file/{sr["id"]}/{idx}',
                            }
                            for idx, a in enumerate(atts_raw)
                        ]
                        submissions_admin.append({
                            "id": sr["id"],
                            "student_id": sr["student_id"],
                            "student_name": sr["student_name"],
                            "student_code": sr["student_code"],
                            "grade_group": sr["grade_group"],
                            "student_phone": sr["student_phone"],
                            "month_key": sr["month_key"],
                            "month_label_en": sr["month_label_en"],
                            "month_label_si": sr["month_label_si"],
                            "activity_number": sr["activity_number"],
                            "title": sr["title"],
                            "notes": sr["notes"],
                            "status": sr["status"],
                            "teacher_feedback": sr["teacher_feedback"],
                            "attachments": atts_out,
                            "created_at": sr["created_at"],
                        })
                    counts["pending_submissions"] = pending_subs
                    counts["total_submissions"] = len(submissions_admin)

                    live_links = [dict(r) for r in conn.execute("SELECT * FROM live_links ORDER BY grade_group ASC").fetchall()]

                    self._send_json(
                        HTTPStatus.OK,
                        {
                            "admin": serialize_user(admin),
                            "selected_month": selected_month,
                            "counts": counts,
                            "months": months,
                            "books": books_admin,
                            "live_links": live_links,
                            "students": students_out,
                            "recordings": recordings_out,
                            "submissions": submissions_admin,
                        },
                    )
                    return

                self._send_json(HTTPStatus.NOT_FOUND, {"error": "API route not found"})
        except Exception as exc:
            self._send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": str(exc)})

    # ------------------------- API POST -------------------------
    def _handle_api_post(self, path: str):
        try:
            if path == "/api/student/submissions":
                limit = 20 * 1024 * 1024
            elif path == "/api/student/payment-claim":
                limit = 9 * 1024 * 1024
            else:
                limit = 256 * 1024
            body = self._read_json(max_bytes=limit)
        except Exception:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid JSON body or file too large."})
            return

        try:
            with get_db() as conn:
                if path == "/api/auth/register":
                    full_name = (body.get("full_name") or "").strip()
                    parent_name = (body.get("parent_name") or "").strip()
                    email = (body.get("email") or "").strip().lower()
                    phone = (body.get("phone") or "").strip()
                    address = (body.get("address") or "").strip()[:240]
                    district = (body.get("district") or "").strip()[:60]
                    grade_group = (body.get("grade_group") or "unassigned").strip()
                    password = body.get("password") or ""

                    if len(full_name) < 2:
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Please enter the student's full name."})
                        return
                    if not email or "@" not in email:
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Please enter a valid email address."})
                        return
                    if len(phone) < 7:
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Please enter a valid WhatsApp / phone number."})
                        return
                    if len(password) < 6:
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Password must be at least 6 characters."})
                        return
                    if grade_group not in VALID_GRADES:
                        grade_group = "unassigned"

                    existing = conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
                    if existing:
                        self._send_json(HTTPStatus.CONFLICT, {"error": "An account with this email already exists. Please sign in."})
                        return

                    code = generate_student_code(conn)
                    now = utc_now()
                    cur = conn.execute(
                        """
                        INSERT INTO users (
                            student_code, role, full_name, parent_name, email, phone,
                            address, district, grade_group, batch_label, password_hash, is_active, created_at
                        ) VALUES (?, 'student', ?, ?, ?, ?, ?, ?, ?, '2026 Batch 01', ?, 1, ?)
                        """,
                        (code, full_name, parent_name, email, phone, address, district, grade_group, hash_password(password), now),
                    )
                    user_id = cur.lastrowid
                    conn.execute(
                        """
                        INSERT OR IGNORE INTO payments (student_id, month_key, status, amount_note, paid_at, updated_at)
                        VALUES (?, 'month-01', 'unpaid', '', '', ?)
                        """,
                        (user_id, now),
                    )
                    conn.commit()
                    user_row = conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
                    headers = self._create_session_header(conn, user_id)
                    self._send_json(HTTPStatus.CREATED, {"user": serialize_user(user_row)}, headers)
                    return

                if path == "/api/auth/login":
                    email = (body.get("email") or "").strip().lower()
                    password = body.get("password") or ""
                    if not email or not password:
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Email and password are required."})
                        return
                    user_row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
                    if not user_row or not verify_password(password, user_row["password_hash"]):
                        self._send_json(HTTPStatus.UNAUTHORIZED, {"error": "Invalid email or password."})
                        return
                    if not user_row["is_active"]:
                        self._send_json(HTTPStatus.FORBIDDEN, {"error": "This account is currently paused. Please contact +94 76 141 6114."})
                        return
                    headers = self._create_session_header(conn, user_row["id"])
                    self._send_json(HTTPStatus.OK, {"user": serialize_user(user_row)}, headers)
                    return

                if path == "/api/auth/logout":
                    token = self._get_session_token()
                    if token:
                        conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
                        conn.commit()
                    self._send_json(HTTPStatus.OK, {"ok": True}, self._clear_session_header())
                    return

                if path == "/api/auth/change-password":
                    user = self._require_auth(conn)
                    if not user:
                        return
                    current_pw = body.get("current_password") or ""
                    new_pw = body.get("new_password") or ""
                    if not verify_password(current_pw, user["password_hash"]):
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Current password is incorrect."})
                        return
                    if len(new_pw) < 6:
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "New password must be at least 6 characters."})
                        return
                    conn.execute("UPDATE users SET password_hash = ? WHERE id = ?", (hash_password(new_pw), user["id"]))
                    conn.commit()
                    self._send_json(HTTPStatus.OK, {"ok": True})
                    return

                if path == "/api/student/payment-claim":
                    user = self._require_auth(conn)
                    if not user:
                        return
                    month_key = (body.get("month_key") or "").strip()
                    note = (body.get("amount_note") or "").strip()[:120]
                    slip_file = body.get("slip_file")
                    exists_m = conn.execute("SELECT 1 FROM months WHERE month_key = ?", (month_key,)).fetchone()
                    if not exists_m:
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid month selected."})
                        return
                    existing_p = conn.execute(
                        "SELECT status, slip_path, slip_name FROM payments WHERE student_id = ? AND month_key = ?",
                        (user["id"], month_key),
                    ).fetchone()
                    if existing_p and existing_p["status"] == "paid":
                        self._send_json(HTTPStatus.OK, {"status": "paid"})
                        return

                    slip_path = (existing_p["slip_path"] or "") if existing_p else ""
                    slip_name = (existing_p["slip_name"] or "") if existing_p else ""

                    if isinstance(slip_file, dict) and slip_file.get("data_base64"):
                        orig_name = (slip_file.get("name") or "bank-slip.jpg").strip()
                        ext = Path(orig_name).suffix.lower()
                        if ext not in ALLOWED_SLIP_EXTS:
                            self._send_json(
                                HTTPStatus.BAD_REQUEST,
                                {"error": "Bank slip must be a PNG, JPG, WEBP image or PDF file."},
                            )
                            return
                        b64 = slip_file.get("data_base64") or ""
                        if "," in b64:
                            b64 = b64.split(",", 1)[1]
                        try:
                            raw_bytes = base64.b64decode(b64, validate=True)
                        except Exception:
                            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid bank slip file encoding."})
                            return
                        if len(raw_bytes) > 6 * 1024 * 1024:
                            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Bank slip file must be under 6 MB."})
                            return
                        stu_slip_dir = SLIPS_DIR / str(user["id"])
                        stu_slip_dir.mkdir(parents=True, exist_ok=True)
                        # Remove older slip if replacing
                        if slip_path:
                            try:
                                old_fp = (SLIPS_DIR / slip_path).resolve()
                                if str(old_fp).startswith(str(SLIPS_DIR.resolve())) and old_fp.is_file():
                                    old_fp.unlink()
                            except Exception:
                                pass
                        safe_stem = re.sub(r"[^A-Za-z0-9._-]", "_", Path(orig_name).stem)[:40] or "slip"
                        disk_name = f"{month_key}_{secrets.token_hex(5)}_{safe_stem}{ext}"
                        disk_path = stu_slip_dir / disk_name
                        with open(disk_path, "wb") as out_f:
                            out_f.write(raw_bytes)
                        slip_path = f"{user['id']}/{disk_name}"
                        slip_name = orig_name[:120]

                    now = utc_now()
                    default_note = "Bank slip uploaded in portal" if slip_path else "Payment slip sent via WhatsApp"
                    conn.execute(
                        """
                        INSERT INTO payments (student_id, month_key, status, amount_note, paid_at, slip_path, slip_name, updated_by, updated_at)
                        VALUES (?, ?, 'pending', ?, '', ?, ?, ?, ?)
                        ON CONFLICT(student_id, month_key) DO UPDATE SET
                            status = 'pending',
                            amount_note = excluded.amount_note,
                            slip_path = CASE WHEN excluded.slip_path != '' THEN excluded.slip_path ELSE payments.slip_path END,
                            slip_name = CASE WHEN excluded.slip_name != '' THEN excluded.slip_name ELSE payments.slip_name END,
                            updated_by = excluded.updated_by,
                            updated_at = excluded.updated_at
                        """,
                        (user["id"], month_key, note or default_note, slip_path, slip_name, user["id"], now),
                    )
                    conn.commit()
                    self._send_json(
                        HTTPStatus.OK,
                        {
                            "ok": True,
                            "status": "pending",
                            "has_slip": bool(slip_path),
                            "slip_url": f"/api/payments/slip/{user['id']}/{month_key}" if slip_path else None,
                        },
                    )
                    return

                if path == "/api/student/submissions":
                    user = self._require_auth(conn)
                    if not user:
                        return
                    month_key = (body.get("month_key") or "month-01").strip()
                    activity_number = (body.get("activity_number") or "").strip()[:40]
                    title = (body.get("title") or "").strip()[:140]
                    notes = (body.get("notes") or "").strip()[:600]
                    files = body.get("files") or []

                    if not activity_number:
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Please enter the Activity Number (e.g. Activity 01)."})
                        return
                    if len(title) < 2:
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Please enter an Activity Title."})
                        return
                    if not conn.execute("SELECT 1 FROM months WHERE month_key = ?", (month_key,)).fetchone():
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid month selected."})
                        return
                    if not isinstance(files, list) or len(files) == 0:
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Please attach at least one file or photo of your activity."})
                        return
                    if len(files) > 5:
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "You can upload up to 5 attachments per activity."})
                        return

                    stu_dir = SUBMISSIONS_DIR / str(user["id"])
                    stu_dir.mkdir(parents=True, exist_ok=True)
                    stored_atts = []
                    for f in files:
                        orig_name = (f.get("name") or "attachment").strip()
                        ext = Path(orig_name).suffix.lower()
                        if ext not in ALLOWED_UPLOAD_EXTS:
                            self._send_json(HTTPStatus.BAD_REQUEST, {"error": f"File type '{ext or 'unknown'}' is not allowed. Upload images, PDF, DOC/DOCX, PPT, TXT, or ZIP."})
                            return
                        b64 = f.get("data_base64") or ""
                        if "," in b64:
                            b64 = b64.split(",", 1)[1]
                        try:
                            raw_bytes = base64.b64decode(b64, validate=True)
                        except Exception:
                            self._send_json(HTTPStatus.BAD_REQUEST, {"error": f"Invalid file encoding for {orig_name}."})
                            return
                        if len(raw_bytes) > 8 * 1024 * 1024:
                            self._send_json(HTTPStatus.BAD_REQUEST, {"error": f"{orig_name} exceeds the 8 MB per-file limit."})
                            return
                        safe_stem = re.sub(r"[^A-Za-z0-9._-]", "_", Path(orig_name).stem)[:48] or "file"
                        disk_name = f"{secrets.token_hex(6)}_{safe_stem}{ext}"
                        disk_path = stu_dir / disk_name
                        with open(disk_path, "wb") as out_f:
                            out_f.write(raw_bytes)
                        stored_atts.append({
                            "name": orig_name[:120],
                            "stored_path": f"{user['id']}/{disk_name}",
                            "mime": (f.get("type") or mimetypes.guess_type(orig_name)[0] or "application/octet-stream")[:80],
                            "size": len(raw_bytes),
                        })

                    now = utc_now()
                    cur = conn.execute(
                        """
                        INSERT INTO submissions (
                            student_id, month_key, activity_number, title, notes,
                            attachments_json, status, teacher_feedback, created_at, updated_at
                        ) VALUES (?, ?, ?, ?, ?, ?, 'submitted', '', ?, ?)
                        """,
                        (user["id"], month_key, activity_number, title, notes, json.dumps(stored_atts), now, now),
                    )
                    conn.commit()
                    self._send_json(HTTPStatus.CREATED, {"ok": True, "id": cur.lastrowid})
                    return

                if path == "/api/admin/students":
                    admin = self._require_auth(conn, role="admin")
                    if not admin:
                        return
                    full_name = (body.get("full_name") or "").strip()
                    parent_name = (body.get("parent_name") or "").strip()
                    email = (body.get("email") or "").strip().lower()
                    phone = (body.get("phone") or "").strip()
                    address = (body.get("address") or "").strip()[:240]
                    district = (body.get("district") or "").strip()[:60]
                    grade_group = (body.get("grade_group") or "unassigned").strip()
                    batch_label = (body.get("batch_label") or "2026 Batch 01").strip()[:60]
                    password = body.get("password") or ""
                    initial_month = (body.get("initial_month") or "month-01").strip()
                    initial_payment = (body.get("initial_payment") or "unpaid").strip()

                    if len(full_name) < 2:
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Student name is required."})
                        return
                    if not email or "@" not in email:
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Valid email is required."})
                        return
                    if len(password) < 6:
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Password must be at least 6 characters."})
                        return
                    if grade_group not in VALID_GRADES:
                        grade_group = "unassigned"
                    if initial_payment not in VALID_PAYMENT_STATUSES:
                        initial_payment = "unpaid"

                    if conn.execute("SELECT 1 FROM users WHERE email = ?", (email,)).fetchone():
                        self._send_json(HTTPStatus.CONFLICT, {"error": "A user with this email already exists."})
                        return

                    code = generate_student_code(conn)
                    now = utc_now()
                    cur = conn.execute(
                        """
                        INSERT INTO users (
                            student_code, role, full_name, parent_name, email, phone,
                            address, district, grade_group, batch_label, password_hash, is_active, created_at
                        ) VALUES (?, 'student', ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
                        """,
                        (code, full_name, parent_name, email, phone, address, district, grade_group, batch_label or "2026 Batch 01", hash_password(password), now),
                    )
                    sid = cur.lastrowid
                    paid_at = now if initial_payment == "paid" else ""
                    if conn.execute("SELECT 1 FROM months WHERE month_key = ?", (initial_month,)).fetchone():
                        conn.execute(
                            """
                            INSERT OR IGNORE INTO payments (student_id, month_key, status, amount_note, paid_at, updated_by, updated_at)
                            VALUES (?, ?, ?, '', ?, ?, ?)
                            """,
                            (sid, initial_month, initial_payment, paid_at, admin["id"], now),
                        )
                    conn.commit()
                    row = conn.execute("SELECT * FROM users WHERE id = ?", (sid,)).fetchone()
                    self._send_json(HTTPStatus.CREATED, {"student": serialize_user(row)})
                    return

                if path == "/api/admin/payments":
                    admin = self._require_auth(conn, role="admin")
                    if not admin:
                        return
                    student_id = int(body.get("student_id") or 0)
                    month_key = (body.get("month_key") or "").strip()
                    status = (body.get("status") or "").strip()
                    amount_note = (body.get("amount_note") or "").strip()[:120]

                    if status not in VALID_PAYMENT_STATUSES:
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid payment status."})
                        return
                    if not conn.execute("SELECT 1 FROM users WHERE id = ? AND role = 'student'", (student_id,)).fetchone():
                        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Student not found."})
                        return
                    if not conn.execute("SELECT 1 FROM months WHERE month_key = ?", (month_key,)).fetchone():
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid month."})
                        return

                    now = utc_now()
                    paid_at = now if status == "paid" else ""
                    req_delivery = (body.get("delivery_status") or "").strip()
                    existing_p = conn.execute(
                        "SELECT delivery_status FROM payments WHERE student_id = ? AND month_key = ?",
                        (student_id, month_key),
                    ).fetchone()
                    cur_delivery = existing_p["delivery_status"] if existing_p else "not_sent"
                    if req_delivery in VALID_DELIVERY_STATUSES:
                        delivery_status = req_delivery
                    elif status == "paid":
                        delivery_status = "preparing" if cur_delivery == "not_sent" else cur_delivery
                    else:
                        delivery_status = "not_sent"

                    conn.execute(
                        """
                        INSERT INTO payments (student_id, month_key, status, amount_note, paid_at, delivery_status, updated_by, updated_at)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                        ON CONFLICT(student_id, month_key) DO UPDATE SET
                            status = excluded.status,
                            amount_note = excluded.amount_note,
                            paid_at = CASE WHEN excluded.status = 'paid' THEN excluded.paid_at ELSE '' END,
                            delivery_status = excluded.delivery_status,
                            updated_by = excluded.updated_by,
                            updated_at = excluded.updated_at
                        """,
                        (student_id, month_key, status, amount_note, paid_at, delivery_status, admin["id"], now),
                    )
                    conn.commit()
                    self._send_json(
                        HTTPStatus.OK,
                        {
                            "ok": True,
                            "student_id": student_id,
                            "month_key": month_key,
                            "status": status,
                            "amount_note": amount_note,
                            "paid_at": paid_at,
                            "delivery_status": delivery_status,
                        },
                    )
                    return

                if path == "/api/admin/recordings":
                    admin = self._require_auth(conn, role="admin")
                    if not admin:
                        return
                    title = (body.get("title") or "").strip()
                    description = (body.get("description") or "").strip()[:500]
                    youtube_url = (body.get("youtube_url") or "").strip()
                    grade_group = (body.get("grade_group") or "").strip()
                    subject = (body.get("subject") or "ai").strip().lower()
                    if subject not in VALID_SUBJECTS:
                        subject = "ai"
                    month_key = (body.get("month_key") or "month-01").strip()
                    week_label = (body.get("week_label") or "Week 01").strip()[:40]
                    recorded_date = (body.get("recorded_date") or "").strip()[:20]
                    is_free = 1 if body.get("is_free") else 0

                    yt_id = extract_youtube_id(youtube_url)
                    if len(title) < 2:
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Recording title is required."})
                        return
                    if not yt_id:
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Please enter a valid YouTube link or 11-character video ID."})
                        return
                    if grade_group not in VALID_RECORDING_GRADES:
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Select Grade 6–7, Grade 8–9, or All Grades."})
                        return
                    if not conn.execute("SELECT 1 FROM months WHERE month_key = ?", (month_key,)).fetchone():
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid month selected."})
                        return

                    canonical_url = f"https://www.youtube.com/watch?v={yt_id}"
                    cur = conn.execute(
                        """
                        INSERT INTO recordings (
                            title, description, youtube_url, youtube_id, grade_group, subject,
                            month_key, week_label, recorded_date, is_free, created_by, created_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (title, description, canonical_url, yt_id, grade_group, subject, month_key, week_label, recorded_date, is_free, admin["id"], utc_now()),
                    )
                    conn.commit()
                    rec = conn.execute("SELECT * FROM recordings WHERE id = ?", (cur.lastrowid,)).fetchone()
                    out = dict(rec)
                    out["is_free"] = bool(out["is_free"])
                    self._send_json(HTTPStatus.CREATED, {"recording": out})
                    return

                if path == "/api/admin/live-links":
                    admin = self._require_auth(conn, role="admin")
                    if not admin:
                        return
                    grade_group = (body.get("grade_group") or "").strip()
                    meeting_url = (body.get("meeting_url") or "").strip()[:300]
                    session_label = (body.get("session_label") or "").strip()[:120]
                    schedule_note = (body.get("schedule_note") or "").strip()[:120]
                    if grade_group not in ("grade-6-7", "grade-8-9", "grade-10-11"):
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Grade group must be grade-6-7, grade-8-9, or grade-10-11."})
                        return
                    if meeting_url and not re.match(r"^https?://", meeting_url, re.IGNORECASE):
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Meeting URL must start with https:// or http://"})
                        return
                    now = utc_now()
                    conn.execute(
                        """
                        INSERT INTO live_links (grade_group, meeting_url, session_label, schedule_note, updated_at)
                        VALUES (?, ?, ?, ?, ?)
                        ON CONFLICT(grade_group) DO UPDATE SET
                            meeting_url = excluded.meeting_url,
                            session_label = excluded.session_label,
                            schedule_note = excluded.schedule_note,
                            updated_at = excluded.updated_at
                        """,
                        (grade_group, meeting_url, session_label or "Weekly Live Online Class", schedule_note or "6:30 – 8:00 PM / 8:00 – 9:30 PM (SLST)", now),
                    )
                    conn.commit()
                    row = conn.execute("SELECT * FROM live_links WHERE grade_group = ?", (grade_group,)).fetchone()
                    self._send_json(HTTPStatus.OK, {"ok": True, "live_link": dict(row)})
                    return

                if path == "/api/admin/certificate":
                    admin = self._require_auth(conn, role="admin")
                    if not admin:
                        return
                    student_id = int(body.get("student_id") or 0)
                    action = (body.get("action") or "issue").strip().lower()
                    cert_term = (body.get("certificate_term") or "Term 01 — Prompt Pro Foundations").strip()[:120]
                    row = conn.execute("SELECT * FROM users WHERE id = ? AND role = 'student'", (student_id,)).fetchone()
                    if not row:
                        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Student not found."})
                        return
                    if action == "revoke":
                        conn.execute(
                            "UPDATE users SET certificate_term = '', certificate_code = '', certificate_issued_at = '' WHERE id = ?",
                            (student_id,),
                        )
                    else:
                        year = datetime.now(timezone.utc).year
                        cert_code = row["certificate_code"] or f"AFK-CERT-{year}-{student_id:03d}"
                        issued_at = utc_now()
                        conn.execute(
                            "UPDATE users SET certificate_term = ?, certificate_code = ?, certificate_issued_at = ? WHERE id = ?",
                            (cert_term, cert_code, issued_at, student_id),
                        )
                    conn.commit()
                    updated = conn.execute("SELECT * FROM users WHERE id = ?", (student_id,)).fetchone()
                    self._send_json(HTTPStatus.OK, {"ok": True, "student": serialize_user(updated)})
                    return

                self._send_json(HTTPStatus.NOT_FOUND, {"error": "API route not found"})
        except Exception as exc:
            self._send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": str(exc)})

    # ------------------------- API PUT -------------------------
    def _handle_api_put(self, path: str):
        try:
            body = self._read_json()
        except Exception:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid JSON body."})
            return

        try:
            with get_db() as conn:
                m_student = re.fullmatch(r"/api/admin/students/(\d+)", path)
                if m_student:
                    admin = self._require_auth(conn, role="admin")
                    if not admin:
                        return
                    sid = int(m_student.group(1))
                    row = conn.execute("SELECT * FROM users WHERE id = ? AND role = 'student'", (sid,)).fetchone()
                    if not row:
                        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Student not found."})
                        return

                    full_name = (body.get("full_name") if "full_name" in body else row["full_name"] or "").strip()
                    parent_name = (body.get("parent_name") if "parent_name" in body else row["parent_name"] or "").strip()
                    phone = (body.get("phone") if "phone" in body else row["phone"] or "").strip()
                    address = (body.get("address") if "address" in body else row["address"] or "").strip()[:240]
                    district = (body.get("district") if "district" in body else row["district"] or "").strip()[:60]
                    grade_group = (body.get("grade_group") if "grade_group" in body else row["grade_group"]).strip()
                    batch_label = (body.get("batch_label") if "batch_label" in body else row["batch_label"] or "").strip()[:60]
                    is_active = int(bool(body["is_active"])) if "is_active" in body else row["is_active"]

                    if grade_group not in VALID_GRADES:
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid grade group."})
                        return

                    new_pw = body.get("new_password") or ""
                    if new_pw:
                        if len(new_pw) < 6:
                            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "New password must be at least 6 characters."})
                            return
                        conn.execute(
                            """
                            UPDATE users
                            SET full_name = ?, parent_name = ?, phone = ?, address = ?, district = ?, grade_group = ?, batch_label = ?, is_active = ?, password_hash = ?
                            WHERE id = ?
                            """,
                            (full_name or row["full_name"], parent_name, phone, address, district, grade_group, batch_label or "2026 Batch 01", is_active, hash_password(new_pw), sid),
                        )
                    else:
                        conn.execute(
                            """
                            UPDATE users
                            SET full_name = ?, parent_name = ?, phone = ?, address = ?, district = ?, grade_group = ?, batch_label = ?, is_active = ?
                            WHERE id = ?
                            """,
                            (full_name or row["full_name"], parent_name, phone, address, district, grade_group, batch_label or "2026 Batch 01", is_active, sid),
                        )
                    conn.commit()
                    updated = conn.execute("SELECT * FROM users WHERE id = ?", (sid,)).fetchone()
                    self._send_json(HTTPStatus.OK, {"student": serialize_user(updated)})
                    return

                m_rec = re.fullmatch(r"/api/admin/recordings/(\d+)", path)
                if m_rec:
                    admin = self._require_auth(conn, role="admin")
                    if not admin:
                        return
                    rid = int(m_rec.group(1))
                    row = conn.execute("SELECT * FROM recordings WHERE id = ?", (rid,)).fetchone()
                    if not row:
                        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Recording not found."})
                        return

                    title = (body.get("title") if "title" in body else row["title"]).strip()
                    description = (body.get("description") if "description" in body else row["description"]).strip()[:500]
                    youtube_url = (body.get("youtube_url") if "youtube_url" in body else row["youtube_url"]).strip()
                    grade_group = (body.get("grade_group") if "grade_group" in body else row["grade_group"]).strip()
                    subject = (body.get("subject") if "subject" in body else (row["subject"] if "subject" in row.keys() else "ai") or "ai").strip().lower()
                    if subject not in VALID_SUBJECTS:
                        subject = "ai"
                    month_key = (body.get("month_key") if "month_key" in body else row["month_key"]).strip()
                    week_label = (body.get("week_label") if "week_label" in body else row["week_label"]).strip()[:40]
                    recorded_date = (body.get("recorded_date") if "recorded_date" in body else row["recorded_date"]).strip()[:20]
                    is_free = int(bool(body["is_free"])) if "is_free" in body else row["is_free"]

                    yt_id = extract_youtube_id(youtube_url)
                    if not yt_id:
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid YouTube link or video ID."})
                        return
                    if grade_group not in VALID_RECORDING_GRADES:
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid grade group."})
                        return
                    if not conn.execute("SELECT 1 FROM months WHERE month_key = ?", (month_key,)).fetchone():
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid month."})
                        return

                    canonical_url = f"https://www.youtube.com/watch?v={yt_id}"
                    conn.execute(
                        """
                        UPDATE recordings
                        SET title = ?, description = ?, youtube_url = ?, youtube_id = ?, grade_group = ?, subject = ?,
                            month_key = ?, week_label = ?, recorded_date = ?, is_free = ?
                        WHERE id = ?
                        """,
                        (title, description, canonical_url, yt_id, grade_group, subject, month_key, week_label, recorded_date, is_free, rid),
                    )
                    conn.commit()
                    updated = conn.execute("SELECT * FROM recordings WHERE id = ?", (rid,)).fetchone()
                    out = dict(updated)
                    out["is_free"] = bool(out["is_free"])
                    self._send_json(HTTPStatus.OK, {"recording": out})
                    return

                m_sub_upd = re.fullmatch(r"/api/admin/submissions/(\d+)", path)
                if m_sub_upd:
                    admin = self._require_auth(conn, role="admin")
                    if not admin:
                        return
                    sub_id = int(m_sub_upd.group(1))
                    row = conn.execute("SELECT * FROM submissions WHERE id = ?", (sub_id,)).fetchone()
                    if not row:
                        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Submission not found."})
                        return
                    status = (body.get("status") or row["status"]).strip()
                    if status not in ("submitted", "reviewed"):
                        self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid status."})
                        return
                    feedback = (body.get("teacher_feedback") if "teacher_feedback" in body else row["teacher_feedback"]).strip()[:500]
                    conn.execute(
                        "UPDATE submissions SET status = ?, teacher_feedback = ?, updated_at = ? WHERE id = ?",
                        (status, feedback, utc_now(), sub_id),
                    )
                    conn.commit()
                    self._send_json(HTTPStatus.OK, {"ok": True, "status": status, "teacher_feedback": feedback})
                    return

                self._send_json(HTTPStatus.NOT_FOUND, {"error": "API route not found"})
        except Exception as exc:
            self._send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": str(exc)})

    # ------------------------- API DELETE -------------------------
    def _handle_api_delete(self, path: str):
        try:
            with get_db() as conn:
                m_student = re.fullmatch(r"/api/admin/students/(\d+)", path)
                if m_student:
                    admin = self._require_auth(conn, role="admin")
                    if not admin:
                        return
                    sid = int(m_student.group(1))
                    cur = conn.execute("DELETE FROM users WHERE id = ? AND role = 'student'", (sid,))
                    conn.commit()
                    if cur.rowcount == 0:
                        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Student not found."})
                        return
                    self._send_json(HTTPStatus.OK, {"ok": True})
                    return

                m_sub_del = re.fullmatch(r"/api/submissions/(\d+)", path)
                if m_sub_del:
                    user = self._require_auth(conn)
                    if not user:
                        return
                    sub_id = int(m_sub_del.group(1))
                    row = conn.execute("SELECT * FROM submissions WHERE id = ?", (sub_id,)).fetchone()
                    if not row:
                        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Submission not found."})
                        return
                    if user["role"] != "admin" and row["student_id"] != user["id"]:
                        self._send_json(HTTPStatus.FORBIDDEN, {"error": "Access denied."})
                        return
                    try:
                        for a in json.loads(row["attachments_json"] or "[]"):
                            fp = (SUBMISSIONS_DIR / a["stored_path"]).resolve()
                            if str(fp).startswith(str(SUBMISSIONS_DIR.resolve())) and fp.is_file():
                                fp.unlink()
                    except Exception:
                        pass
                    conn.execute("DELETE FROM submissions WHERE id = ?", (sub_id,))
                    conn.commit()
                    self._send_json(HTTPStatus.OK, {"ok": True})
                    return

                m_rec = re.fullmatch(r"/api/admin/recordings/(\d+)", path)
                if m_rec:
                    admin = self._require_auth(conn, role="admin")
                    if not admin:
                        return
                    rid = int(m_rec.group(1))
                    cur = conn.execute("DELETE FROM recordings WHERE id = ?", (rid,))
                    conn.commit()
                    if cur.rowcount == 0:
                        self._send_json(HTTPStatus.NOT_FOUND, {"error": "Recording not found."})
                        return
                    self._send_json(HTTPStatus.OK, {"ok": True})
                    return

                self._send_json(HTTPStatus.NOT_FOUND, {"error": "API route not found"})
        except Exception as exc:
            self._send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": str(exc)})


def run(port: int = 8092):
    init_db()
    mimetypes.add_type("image/webp", ".webp")
    server = ThreadingHTTPServer(("0.0.0.0", port), PortalHandler)
    print(f"AI for Kids Full-Stack Portal running on http://localhost:{port}/")
    print(f"SQLite Database: {DB_PATH}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    p = int(sys.argv[1]) if len(sys.argv) > 1 else 8092
    run(p)
