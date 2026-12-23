# 26BIT004
Student repository - Akshaya T - 26BIT004

## Connecta – Local Community Directory Management

### Project Analysis (Step 1)
- **Purpose:** Local Community Directory Management — registering, viewing, organizing, searching, updating, and removing local community member records.
- **Repository Baseline:** Started from initial commit `ce9753a` containing only this `README.md` (no prior source files found in workspace or GitHub).
- **Selected Architecture:**
  - **Frontend:** Semantic HTML5, modern CSS3 (gradient theme, responsive grid/cards), and vanilla JavaScript (ES6+).
  - **Data Storage:** Browser `localStorage` with structured JSON schema, automatic persistence, and JSON backup/export support.
  - **Mobile Packaging:** Designed for offline-first packaging into a signed Android APK (`apk/Connecta.apk`) served locally over HTTP port `8080`.
- **Preservation:** The original repository header above is preserved intact.

## Completed Features (Steps 1–21)
- Modern gradient UI theme, consistent design system, and accessible layout
- Community member registration with real-time & submit validation
- Organized directory with Card/Table views, grouping (Role/Locality), sorting, and duplicate prevention
- Full CRUD workflow (Add, View, Edit modal, Delete with confirmation dialog)
- Instant search across name, phone, email, address, locality, role, skills, and notes + role filter
- Live Dashboard KPI cards, Quick Navigation, and Recent Additions feed
- Live Application Outcome & Summary view with role/locality breakdowns and completeness metrics
- Responsive design for Android phones, tablets, laptops, and desktops + mobile bottom navigation bar
- Persistent `localStorage` with automatic recovery backup, JSON export/import backup controls
- First-time Quick Start guide, field hints, skip-to-content link, CSP header, contact privacy masking, and global error handling
- Automated verification suite (`tests/verify_connecta.py`)
- Signed release Android APK (`apk/Connecta.apk`, v1/v2/v3 verified)
- Local HTTP APK download server (`scripts/serve_apk.py`, port `8080`)

## Verification & APK Delivery
- Run tests: `python tests/verify_connecta.py`
- Rebuild signed APK: `powershell -ExecutionPolicy Bypass -File scripts/build_apk.ps1`
- Start local APK server: `python scripts/serve_apk.py`
- Direct APK path: `apk/Connecta.apk` (`115,843 bytes`, SHA-256 `22416a74d968b91c4650e5cbb09d66d2872ec561ca6f256356058f83fb37726b`)

