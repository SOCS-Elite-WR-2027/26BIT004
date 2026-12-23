"""Connecta shared SQLite database + REST API + APK/Web server (zero external deps)."""
from functools import partial
import hashlib
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import secrets
import socket
import sqlite3
import sys
import threading
import time
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
DB_PATH = DATA_DIR / "connecta.db"
APK_FILE = ROOT / "apk" / "Connecta.apk"
PORT = 8080
MAX_BODY_BYTES = 5 * 1024 * 1024

DEFAULT_DISTRICT = "Coimbatore"
DEFAULT_COMMUNITY = "Senjerimalai"

# Exact required Apartment layout: 3 buildings x 10 flats = 30 total (19 Sold, 11 Unsold)
APARTMENT_BLUEPRINT = [
    {"building": 1, "name": "Building 1", "total": 10, "sold": 7, "unsold": 3},
    {"building": 2, "name": "Building 2", "total": 10, "sold": 8, "unsold": 2},
    {"building": 3, "name": "Building 3", "total": 10, "sold": 4, "unsold": 6},
]

# Exact required Rental Building layout: 6 houses (3 Occupied, 3 Available)
RENTAL_TOTAL = 6
RENTAL_OCCUPIED = 3

# Exact required Service Provider quotas (36 total slots — NO fake names, phones, or ratings)
PROVIDER_QUOTAS = [
    ("Plumbing", 2),
    ("Electrical", 5),
    ("Water Supply", 4),
    ("Cleaning", 10),
    ("Security", 6),
    ("Carpentry", 4),
    ("Maintenance", 5),
]


def build_default_apartments() -> list[dict]:
    flats = []
    ts = now_iso()
    for b in APARTMENT_BLUEPRINT:
        for idx in range(1, b["total"] + 1):
            is_sold = idx <= b["sold"]
            floor_num = ((idx - 1) // 2) + 1
            flat_no = f"B{b['building']}-{floor_num}0{1 if idx % 2 == 1 else 2}"
            flats.append({
                "id": f"apt-b{b['building']}-{idx:02d}",
                "buildingNumber": b["building"],
                "buildingName": b["name"],
                "flatNumber": flat_no,
                "floor": f"Floor {floor_num}",
                "status": "Sold" if is_sold else "Unsold",
                "ownerName": "",
                "ownerPhone": "",
                "ownerEmail": "",
                "notes": "",
                "district": DEFAULT_DISTRICT,
                "community": DEFAULT_COMMUNITY,
                "updatedAt": ts,
            })
    return flats


def build_default_rentals() -> list[dict]:
    houses = []
    ts = now_iso()
    for idx in range(1, RENTAL_TOTAL + 1):
        is_occupied = idx <= RENTAL_OCCUPIED
        houses.append({
            "id": f"rnt-{idx:02d}",
            "buildingName": "Rental Building",
            "houseNumber": f"R-{idx:02d}",
            "floor": f"Floor {((idx - 1) // 2) + 1}",
            "status": "Occupied" if is_occupied else "Available",
            "familyName": "",
            "membersCount": "",
            "phone": "",
            "leaseStart": "",
            "monthlyRent": "",
            "notes": "",
            "district": DEFAULT_DISTRICT,
            "community": DEFAULT_COMMUNITY,
            "updatedAt": ts,
        })
    return houses


def build_default_providers() -> list[dict]:
    providers = []
    for category, count in PROVIDER_QUOTAS:
        slug = category.lower().replace(" ", "-")
        for idx in range(1, count + 1):
            providers.append({
                "id": f"prov-{slug}-{idx:02d}",
                "category": category,
                "slotIndex": idx,
                "name": "",
                "contactPerson": "",
                "phone": "",
                "availability": "",
                "rating": None,
                "area": f"{DEFAULT_COMMUNITY}, {DEFAULT_DISTRICT}",
                "notes": "",
                "isSample": False,
                "updatedAt": now_iso(),
            })
    return providers


DEFAULT_ANNOUNCEMENTS = [
    {
        "id": "ann-welcome-1",
        "title": "Welcome to Connecta – Senjerimalai",
        "body": "Coimbatore → Senjerimalai community portal with 3 apartment buildings (30 flats), 1 rental building (6 houses), 36 service provider slots, issue tracking with photos, and 24×7 Emergency 112 access.",
        "audience": "all",
        "priority": "Info",
        "author": "Connecta Admin",
        "createdAt": "2026-12-23T06:00:00.000Z",
    },
    {
        "id": "ann-emergency-3",
        "title": "Emergency Helpline 112 Available 24×7",
        "body": "For medical, fire, or police emergencies anywhere in Senjerimalai, Coimbatore, tap the SOS 112 button in the header or visit Help & Support.",
        "audience": "all",
        "priority": "Urgent",
        "author": "Community Safety Desk",
        "createdAt": "2026-12-23T08:00:00.000Z",
    },
]

DB_LOCK = threading.Lock()


def now_iso() -> str:
    return time.strftime("%Y-%m-%dT%H:%M:%S.000Z", time.gmtime())


def phone_digits(value: str) -> str:
    return "".join(ch for ch in str(value or "") if ch.isdigit())


def hash_password(password: str, salt: str) -> str:
    raw = f"{salt}::connecta_senjerimalai::{password}".encode("utf-8")
    return hashlib.sha256(raw).hexdigest()


def get_conn() -> sqlite3.Connection:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.execute("PRAGMA journal_mode=WAL;")
    return conn


def init_db() -> None:
    with DB_LOCK:
        conn = get_conn()
        try:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS members (
                    id TEXT PRIMARY KEY,
                    data TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS apartments (
                    id TEXT PRIMARY KEY,
                    data TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS rentals (
                    id TEXT PRIMARY KEY,
                    data TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS accounts (
                    id TEXT PRIMARY KEY,
                    phone_digits TEXT UNIQUE NOT NULL,
                    salt TEXT NOT NULL,
                    password_hash TEXT NOT NULL,
                    member_id TEXT,
                    data TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS complaints (
                    id TEXT PRIMARY KEY,
                    data TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS providers (
                    id TEXT PRIMARY KEY,
                    data TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS announcements (
                    id TEXT PRIMARY KEY,
                    data TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS notifications (
                    id TEXT PRIMARY KEY,
                    data TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );
                """
            )
            # Remove any legacy fake sample providers (isSample == True)
            existing_rows = conn.execute("SELECT id, data FROM providers").fetchall()
            for pid, raw in existing_rows:
                try:
                    obj = json.loads(raw)
                    if obj.get("isSample") is True:
                        conn.execute("DELETE FROM providers WHERE id = ?", (pid,))
                except json.JSONDecodeError:
                    conn.execute("DELETE FROM providers WHERE id = ?", (pid,))

            # Seed exact 30 apartment flats if empty
            if conn.execute("SELECT COUNT(*) FROM apartments").fetchone()[0] == 0:
                for flat in build_default_apartments():
                    conn.execute(
                        "INSERT OR IGNORE INTO apartments (id, data, updated_at) VALUES (?, ?, ?)",
                        (flat["id"], json.dumps(flat), flat["updatedAt"]),
                    )

            # Seed exact 6 rental houses if empty
            if conn.execute("SELECT COUNT(*) FROM rentals").fetchone()[0] == 0:
                for house in build_default_rentals():
                    conn.execute(
                        "INSERT OR IGNORE INTO rentals (id, data, updated_at) VALUES (?, ?, ?)",
                        (house["id"], json.dumps(house), house["updatedAt"]),
                    )

            # Ensure exact 36 real-entry provider slots exist (never overwrite admin-entered data)
            if conn.execute("SELECT COUNT(*) FROM providers").fetchone()[0] == 0:
                for p in build_default_providers():
                    conn.execute(
                        "INSERT OR IGNORE INTO providers (id, data, updated_at) VALUES (?, ?, ?)",
                        (p["id"], json.dumps(p), p["updatedAt"]),
                    )

            if conn.execute("SELECT COUNT(*) FROM announcements").fetchone()[0] == 0:
                for a in DEFAULT_ANNOUNCEMENTS:
                    conn.execute(
                        "INSERT OR IGNORE INTO announcements (id, data, created_at) VALUES (?, ?, ?)",
                        (a["id"], json.dumps(a), a["createdAt"]),
                    )
            conn.commit()
        finally:
            conn.close()


def fetch_collection(conn: sqlite3.Connection, table: str, order_col: str = "updated_at", asc: bool = False) -> list[dict]:
    direction = "ASC" if asc else "DESC"
    if table in ("apartments", "rentals"):
        rows = conn.execute(f"SELECT data FROM {table} ORDER BY id ASC").fetchall()
    else:
        rows = conn.execute(f"SELECT data FROM {table} ORDER BY {order_col} {direction}").fetchall()
    out = []
    for (raw,) in rows:
        try:
            out.append(json.loads(raw))
        except json.JSONDecodeError:
            continue
    return out


def upsert_item(conn: sqlite3.Connection, table: str, item_id: str, obj: dict, time_col: str = "updated_at") -> None:
    ts = obj.get("updatedAt") or obj.get("createdAt") or now_iso()
    conn.execute(
        f"INSERT OR REPLACE INTO {table} (id, data, {time_col}) VALUES (?, ?, ?)",
        (item_id, json.dumps(obj), ts),
    )


def get_local_ip() -> str:
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("8.8.8.8", 80))
            return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"


def build_apk_download_page() -> bytes:
    size = APK_FILE.stat().st_size if APK_FILE.exists() else 0
    sha = hashlib.sha256(APK_FILE.read_bytes()).hexdigest() if APK_FILE.exists() else "N/A"
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Download Connecta APK</title>
  <style>
    body {{
      margin: 0; font-family: system-ui, -apple-system, sans-serif;
      background: linear-gradient(135deg, #4f46e5, #7c3aed 55%, #0d9488);
      min-height: 100vh; display: grid; place-items: center; padding: 1.5rem; color: #0f172a;
    }}
    .card {{
      background: #fff; border-radius: 18px; padding: 2rem; max-width: 460px; width: 100%;
      box-shadow: 0 20px 50px rgba(15,23,42,.25); text-align: center;
    }}
    h1 {{ margin: 0 0 .4rem; font-size: 1.65rem; }}
    p {{ color: #475569; margin: .4rem 0; line-height: 1.5; }}
    a.btn {{
      display: inline-block; margin-top: 1.1rem; padding: .85rem 1.4rem; border-radius: 12px;
      background: linear-gradient(135deg, #4f46e5, #0d9488); color: #fff; text-decoration: none;
      font-weight: 700; font-size: 1rem;
    }}
    a.btn-alt {{ background: #f1f5f9; color: #4f46e5; margin-left: .5rem; }}
    code {{ display: block; margin-top: 1rem; background: #f1f5f9; padding: .6rem; border-radius: 8px;
      font-size: .72rem; word-break: break-all; color: #334155; }}
  </style>
</head>
<body>
  <div class="card">
    <h1>Connecta – Senjerimalai</h1>
    <p>Signed Release Android APK + Shared Local Database</p>
    <p><strong>File size:</strong> {size:,} bytes ({size / 1024:.1f} KB)</p>
    <div>
      <a class="btn" href="/Connecta.apk" download="Connecta.apk">Download APK</a>
      <a class="btn btn-alt" href="/">Open Web App</a>
    </div>
    <code>SHA-256: {sha}</code>
  </div>
</body>
</html>""".encode("utf-8")


class ConnectaServerHandler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".html": "text/html; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".js": "application/javascript; charset=utf-8",
        ".svg": "image/svg+xml",
        ".apk": "application/vnd.android.package-archive",
    }

    def end_headers(self) -> None:
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        super().end_headers()

    def do_OPTIONS(self) -> None:
        self.send_response(204)
        self.end_headers()

    def _send_json(self, payload: dict, status: int = 200) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self) -> dict:
        raw_len = self.headers.get("Content-Length", "0")
        try:
            length = int(raw_len)
        except ValueError:
            length = 0
        if length <= 0 or length > MAX_BODY_BYTES:
            raise ValueError("Invalid or oversized request body.")
        raw = self.rfile.read(length)
        data = json.loads(raw.decode("utf-8"))
        if not isinstance(data, dict):
            raise ValueError("JSON object expected.")
        return data

    def _handle_api(self, method: str, path: str) -> None:
        if path == "/api/health" and method == "GET":
            self._send_json({
                "ok": True,
                "app": "Connecta",
                "location": f"{DEFAULT_DISTRICT} -> {DEFAULT_COMMUNITY}",
                "database": "sqlite",
                "dbFile": str(DB_PATH.name),
                "serverTime": now_iso(),
            })
            return

        if path == "/api/state" and method == "GET":
            with DB_LOCK:
                conn = get_conn()
                try:
                    self._send_json({
                        "ok": True,
                        "location": {"district": DEFAULT_DISTRICT, "community": DEFAULT_COMMUNITY},
                        "serverTime": now_iso(),
                        "members": fetch_collection(conn, "members", "updated_at"),
                        "apartments": fetch_collection(conn, "apartments", "updated_at", asc=True),
                        "rentals": fetch_collection(conn, "rentals", "updated_at", asc=True),
                        "complaints": fetch_collection(conn, "complaints", "updated_at"),
                        "providers": fetch_collection(conn, "providers", "updated_at"),
                        "announcements": fetch_collection(conn, "announcements", "created_at"),
                        "notifications": fetch_collection(conn, "notifications", "created_at"),
                    })
                finally:
                    conn.close()
            return

        if path == "/api/push-local" and method == "POST":
            try:
                body = self._read_json()
            except ValueError as err:
                self._send_json({"ok": False, "error": str(err)}, 400)
                return
            with DB_LOCK:
                conn = get_conn()
                try:
                    for table, key, time_col in [
                        ("members", "members", "updated_at"),
                        ("apartments", "apartments", "updated_at"),
                        ("rentals", "rentals", "updated_at"),
                        ("complaints", "complaints", "updated_at"),
                        ("providers", "providers", "updated_at"),
                        ("announcements", "announcements", "created_at"),
                        ("notifications", "notifications", "created_at"),
                    ]:
                        items = body.get(key)
                        if not isinstance(items, list):
                            continue
                        for item in items:
                            if isinstance(item, dict) and item.get("id"):
                                if table == "providers" and item.get("isSample") is True:
                                    continue
                                ts = item.get("updatedAt") or item.get("createdAt") or now_iso()
                                conn.execute(
                                    f"INSERT OR IGNORE INTO {table} (id, data, {time_col}) VALUES (?, ?, ?)",
                                    (str(item["id"]), json.dumps(item), ts),
                                )
                    conn.commit()
                    self._send_json({"ok": True, "serverTime": now_iso()})
                finally:
                    conn.close()
            return

        if path == "/api/auth/register" and method == "POST":
            try:
                body = self._read_json()
            except ValueError as err:
                self._send_json({"ok": False, "error": str(err)}, 400)
                return
            digits = phone_digits(body.get("phone", ""))
            password = str(body.get("password", ""))
            member = body.get("member")
            if len(digits) < 7 or len(password) < 4 or not isinstance(member, dict):
                self._send_json({"ok": False, "error": "Invalid registration details."}, 400)
                return
            with DB_LOCK:
                conn = get_conn()
                try:
                    exists = conn.execute(
                        "SELECT id FROM accounts WHERE phone_digits = ?", (digits,)
                    ).fetchone()
                    if exists:
                        self._send_json({"ok": False, "error": "Account already exists for this phone number."}, 409)
                        return
                    salt = secrets.token_hex(12)
                    pw_hash = hash_password(password, salt)
                    acc_id = str(body.get("accountId") or f"acc_{secrets.token_hex(8)}")
                    member_id = str(member.get("id") or f"mem_{secrets.token_hex(8)}")
                    member["id"] = member_id
                    ts = now_iso()
                    acc_public = {
                        "id": acc_id,
                        "memberId": member_id,
                        "fullName": member.get("fullName", ""),
                        "phone": member.get("phone", ""),
                        "email": member.get("email", ""),
                        "role": member.get("role", "Resident"),
                        "district": DEFAULT_DISTRICT,
                        "community": DEFAULT_COMMUNITY,
                        "propertyType": member.get("propertyType", "apartment"),
                        "createdAt": ts,
                    }
                    upsert_item(conn, "members", member_id, member, "updated_at")
                    conn.execute(
                        "INSERT INTO accounts (id, phone_digits, salt, password_hash, member_id, data, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
                        (acc_id, digits, salt, pw_hash, member_id, json.dumps(acc_public), ts),
                    )
                    conn.commit()
                    self._send_json({"ok": True, "account": acc_public, "member": member}, 201)
                finally:
                    conn.close()
            return

        if path == "/api/auth/login" and method == "POST":
            try:
                body = self._read_json()
            except ValueError as err:
                self._send_json({"ok": False, "error": str(err)}, 400)
                return
            digits = phone_digits(body.get("phone", ""))
            password = str(body.get("password", ""))
            with DB_LOCK:
                conn = get_conn()
                try:
                    row = conn.execute(
                        "SELECT id, salt, password_hash, member_id, data FROM accounts WHERE phone_digits = ?",
                        (digits,),
                    ).fetchone()
                    if not row:
                        self._send_json({"ok": False, "error": "No resident account found for this phone number."}, 404)
                        return
                    acc_id, salt, stored_hash, member_id, acc_raw = row
                    if hash_password(password, salt) != stored_hash:
                        self._send_json({"ok": False, "error": "Incorrect password. Please try again."}, 401)
                        return
                    m_row = conn.execute("SELECT data FROM members WHERE id = ?", (member_id,)).fetchone()
                    member = json.loads(m_row[0]) if m_row else None
                    self._send_json({"ok": True, "account": json.loads(acc_raw), "member": member})
                finally:
                    conn.close()
            return

        if path == "/api/notifications/mark-all-read" and method == "POST":
            with DB_LOCK:
                conn = get_conn()
                try:
                    rows = conn.execute("SELECT id, data FROM notifications").fetchall()
                    for nid, raw in rows:
                        obj = json.loads(raw)
                        obj["read"] = True
                        conn.execute(
                            "UPDATE notifications SET data = ? WHERE id = ?", (json.dumps(obj), nid)
                        )
                    conn.commit()
                    self._send_json({"ok": True})
                finally:
                    conn.close()
            return

        if path == "/api/notifications/clear-read" and method == "POST":
            with DB_LOCK:
                conn = get_conn()
                try:
                    rows = conn.execute("SELECT id, data FROM notifications").fetchall()
                    for nid, raw in rows:
                        if json.loads(raw).get("read"):
                            conn.execute("DELETE FROM notifications WHERE id = ?", (nid,))
                    conn.commit()
                    self._send_json({"ok": True})
                finally:
                    conn.close()
            return

        collections = {
            "members": "updated_at",
            "apartments": "updated_at",
            "rentals": "updated_at",
            "complaints": "updated_at",
            "providers": "updated_at",
            "announcements": "created_at",
            "notifications": "created_at",
        }
        parts = [unquote(p) for p in path.strip("/").split("/")]
        if len(parts) in (2, 3) and parts[0] == "api" and parts[1] in collections:
            table = parts[1]
            time_col = collections[table]
            item_id = parts[2] if len(parts) == 3 else None

            if method == "GET" and item_id is None:
                with DB_LOCK:
                    conn = get_conn()
                    try:
                        self._send_json({"ok": True, table: fetch_collection(conn, table, time_col)})
                    finally:
                        conn.close()
                return

            if method in ("POST", "PUT"):
                try:
                    obj = self._read_json()
                except ValueError as err:
                    self._send_json({"ok": False, "error": str(err)}, 400)
                    return
                rec_id = str(item_id or obj.get("id") or f"{table[:3]}_{secrets.token_hex(6)}")
                obj["id"] = rec_id
                with DB_LOCK:
                    conn = get_conn()
                    try:
                        upsert_item(conn, table, rec_id, obj, time_col)
                        conn.commit()
                    finally:
                        conn.close()
                self._send_json({"ok": True, "item": obj}, 201 if method == "POST" else 200)
                return

            if method == "DELETE" and item_id:
                with DB_LOCK:
                    conn = get_conn()
                    try:
                        conn.execute(f"DELETE FROM {table} WHERE id = ?", (item_id,))
                        conn.commit()
                    finally:
                        conn.close()
                self._send_json({"ok": True, "deleted": item_id})
                return

        self._send_json({"ok": False, "error": "API endpoint not found."}, 404)

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path
        if path.startswith("/api/"):
            self._handle_api("GET", path)
            return
        if path in ("/download", "/apk"):
            body = build_apk_download_page()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if path == "/Connecta.apk" and APK_FILE.exists():
            data = APK_FILE.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "application/vnd.android.package-archive")
            self.send_header("Content-Disposition", 'attachment; filename="Connecta.apk"')
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        super().do_GET()

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/"):
            self._handle_api("POST", parsed.path)
            return
        self.send_error(404)

    def do_PUT(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/"):
            self._handle_api("PUT", parsed.path)
            return
        self.send_error(404)

    def do_DELETE(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/"):
            self._handle_api("DELETE", parsed.path)
            return
        self.send_error(404)


def main() -> int:
    init_db()
    local_ip = get_local_ip()
    print("=" * 64, flush=True)
    print("  Connecta Shared Database Server Running (SQLite + REST API)", flush=True)
    print("=" * 64, flush=True)
    print(f"  Database       : {DB_PATH}", flush=True)
    print(f"  Web App (PC)   : http://localhost:{PORT}/", flush=True)
    print(f"  Web App (Phone): http://{local_ip}:{PORT}/", flush=True)
    print(f"  Shared API     : http://{local_ip}:{PORT}/api/health", flush=True)
    print(f"  APK Download   : http://{local_ip}:{PORT}/Connecta.apk", flush=True)
    print(f"  Download Page  : http://{local_ip}:{PORT}/download", flush=True)
    print("=" * 64, flush=True)

    handler = partial(ConnectaServerHandler, directory=str(ROOT))
    server = ThreadingHTTPServer(("0.0.0.0", PORT), handler)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping Connecta server...", flush=True)
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
