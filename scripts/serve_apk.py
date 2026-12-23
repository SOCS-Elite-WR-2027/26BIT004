"""Local HTTP server for downloading Connecta.apk over localhost and Wi-Fi."""
from functools import partial
import hashlib
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import socket
import sys

ROOT = Path(__file__).resolve().parent.parent
APK_DIR = ROOT / "apk"
APK_FILE = APK_DIR / "Connecta.apk"
PORT = 8080


def get_local_ip() -> str:
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("8.8.8.8", 80))
            return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"


def get_apk_sha256() -> str:
    if not APK_FILE.exists():
        return "N/A"
    return hashlib.sha256(APK_FILE.read_bytes()).hexdigest()


class ConnectaApkHandler(SimpleHTTPRequestHandler):
    def do_GET(self) -> None:
        if self.path in ("/", "/index.html"):
            size = APK_FILE.stat().st_size if APK_FILE.exists() else 0
            sha = get_apk_sha256()
            html = f"""<!DOCTYPE html>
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
      display: inline-block; margin-top: 1.2rem; padding: .9rem 1.5rem; border-radius: 12px;
      background: linear-gradient(135deg, #4f46e5, #0d9488); color: #fff; text-decoration: none;
      font-weight: 700; font-size: 1rem;
    }}
    code {{ display: block; margin-top: 1rem; background: #f1f5f9; padding: .6rem; border-radius: 8px;
      font-size: .72rem; word-break: break-all; color: #334155; }}
  </style>
</head>
<body>
  <div class="card">
    <h1>Connecta – Local Community</h1>
    <p>Signed Release Android APK</p>
    <p><strong>File size:</strong> {size:,} bytes ({size / 1024:.1f} KB)</p>
    <a class="btn" href="/Connecta.apk" download="Connecta.apk">Download Connecta.apk</a>
    <code>SHA-256: {sha}</code>
  </div>
</body>
</html>""".encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(html)))
            self.end_headers()
            self.wfile.write(html)
            return
        super().do_GET()

    def end_headers(self) -> None:
        if self.path.split("?", 1)[0].endswith(".apk"):
            self.send_header("Content-Type", "application/vnd.android.package-archive")
            self.send_header("Content-Disposition", 'attachment; filename="Connecta.apk"')
        super().end_headers()


def main() -> int:
    if not APK_FILE.exists():
        print(f"ERROR: APK not found at {APK_FILE}", flush=True)
        return 1

    local_ip = get_local_ip()
    print("=" * 60, flush=True)
    print("  Connecta APK Local Download Server Running", flush=True)
    print("=" * 60, flush=True)
    print(f"  Serving folder : {APK_DIR}", flush=True)
    print(f"  APK size       : {APK_FILE.stat().st_size:,} bytes", flush=True)
    print(f"  Localhost URL  : http://localhost:{PORT}/Connecta.apk", flush=True)
    print(f"  Wi-Fi Phone URL: http://{local_ip}:{PORT}/Connecta.apk", flush=True)
    print(f"  Download Page  : http://{local_ip}:{PORT}/", flush=True)
    print("=" * 60, flush=True)

    handler = partial(ConnectaApkHandler, directory=str(APK_DIR))
    server = ThreadingHTTPServer(("0.0.0.0", PORT), handler)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping Connecta APK server...", flush=True)
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
