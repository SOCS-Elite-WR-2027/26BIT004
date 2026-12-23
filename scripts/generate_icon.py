"""Generate Connecta launcher PNG icons (no external libraries required)."""
from pathlib import Path
import struct
import zlib

ROOT = Path(__file__).resolve().parent.parent
RES_DIR = ROOT / "android" / "res"

SIZES = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def render_icon(size: int) -> bytes:
    rows = []
    radius = size * 0.22
    cx1, cy1, r1 = size * 0.36, size * 0.38, size * 0.115
    cx2, cy2, r2 = size * 0.64, size * 0.38, size * 0.115
    cx3, cy3, r3 = size * 0.50, size * 0.28, size * 0.092

    for y in range(size):
        row = bytearray([0])  # filter type 0
        for x in range(size):
            # Rounded square mask
            dx = max(0.0, max(radius - x, x - (size - 1 - radius)))
            dy = max(0.0, max(radius - y, y - (size - 1 - radius)))
            in_card = (dx * dx + dy * dy) <= radius * radius

            if not in_card:
                row.extend((0, 0, 0, 0))
                continue

            # Diagonal gradient: #4f46e5 -> #7c3aed -> #0d9488
            t = (x + y) / max(1.0, 2.0 * (size - 1))
            if t < 0.55:
                k = t / 0.55
                r = lerp(0x4F, 0x7C, k)
                g = lerp(0x46, 0x3A, k)
                b = lerp(0xE5, 0xED, k)
            else:
                k = (t - 0.55) / 0.45
                r = lerp(0x7C, 0x0D, k)
                g = lerp(0x3A, 0x94, k)
                b = lerp(0xED, 0x88, k)

            # Community icon silhouettes
            d1 = (x - cx1) ** 2 + (y - cy1) ** 2 <= r1 * r1
            d2 = (x - cx2) ** 2 + (y - cy2) ** 2 <= r2 * r2
            d3 = (x - cx3) ** 2 + (y - cy3) ** 2 <= r3 * r3
            shoulder_left = ((x - cx1) / (size * 0.19)) ** 2 + ((y - size * 0.72) / (size * 0.17)) ** 2 <= 1.0 and y <= size * 0.76
            shoulder_right = ((x - cx2) / (size * 0.19)) ** 2 + ((y - size * 0.72) / (size * 0.17)) ** 2 <= 1.0 and y <= size * 0.76

            if d1 or d2 or d3 or shoulder_left or shoulder_right:
                r, g, b = 255, 255, 255

            row.extend((int(r), int(g), int(b), 255))
        rows.append(bytes(row))

    raw = b"".join(rows)

    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")


def main() -> None:
    for folder, size in SIZES.items():
        out_dir = RES_DIR / folder
        out_dir.mkdir(parents=True, exist_ok=True)
        out_path = out_dir / "ic_launcher.png"
        out_path.write_bytes(render_icon(size))
        print(f"Generated {out_path} ({size}x{size})")


if __name__ == "__main__":
    main()
