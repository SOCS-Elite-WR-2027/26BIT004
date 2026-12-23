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

## Final Workflow (Coimbatore → Senjerimalai, v1.0.3)
1. Resident Registration / Login (salted SHA-256 local accounts + session persistence + logout)
2. Fixed default location: **Coimbatore → Senjerimalai** (no community or village selection)
3. Property Type selection: **Apartment** or **Individual House**
4. Separate Flat/Floor or House/Door, Building/Street, Address, and Owner/Coordinator details
5. Dashboard & Community Directory with dedicated **All Senjerimalai / Apartments / Individual Houses** tabs
6. Report problems: Plumbing, Electrical, Water Supply, Cleaning, Maintenance & Other
7. Automatic notification to the Apartment Owner or Local Coordinator
8. Owner/coordinator assigns & contacts appropriate local service provider
9. One-tap direct calling (`tel:` via Android `ACTION_DIAL`) for owners, coordinators, plumbers, electricians & emergency services (**112**, 100, 101, 108, 181, 1098)
10. Full 5-stage complaint tracking until resolution (`Reported → Owner Notified → Provider Contacted → In Progress → Resolved`) with timeline
11. Community announcements (All / Apartments / Houses), live notifications with unread badge, and 24×7 emergency assistance

## Verification & APK Delivery
- Run tests: `python tests/verify_connecta.py`
- Rebuild signed APK: `powershell -ExecutionPolicy Bypass -File scripts/build_apk.ps1`
- Start local APK server: `python scripts/serve_apk.py`
- Direct APK path: `apk/Connecta.apk` (`259,203 bytes`, SHA-256 `8107d13ab5f65c2ef82119ffbc30f8208d0cf7a645be1c91a51a0b1176a3b1ca`)

