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

## Added in v1.0.4
- **Expanded Residential Directory:** Distinct Apartment fields (`Block / Wing`, `Floor`, `Flat Number`), Individual House fields (`House Name`, `House / Door Number`), `Street Name`, `Residential Area`, and `Admin` role
- **Enhanced Issue Portal:** Added `Security` and `Carpentry` categories (plus matching seeded local service providers), compressed **photo attachments** (up to 3 photos per issue + full-screen viewer), and Android multi-file picker (`onShowFileChooser`)
- **First-Time User Tutorial:** Auto-opening 6-step illustrated welcome tour with `Skip`, `Back`, `Next`, and `Get Started` (replayable anytime)
- **How It Works:** Permanent menu & dashboard guide with 6 illustrated feature cards and quick jump buttons
- **Help & Support:** Direct calling for Emergency `112` (+ `100`, `101`, `108`, `181`, `1098`), owners/coordinators, service providers, and FAQ
- **Shared SQLite Database (`server/connecta_server.py`):** Zero-dependency REST API + SQLite (`data/connecta.db`) for live cross-device sync across phones and laptops on Wi-Fi, plus automatic `localStorage` offline fallback

## Added in v1.0.5
- **Apartment Management (3 Buildings × 10 Flats = 30 Total):**
  - Building 1: `7` sold, `3` unsold
  - Building 2: `8` sold, `2` unsold
  - Building 3: `4` sold, `6` unsold
  - `19` sold owner slots & `11` unsold flats (real admin entries only — zero fake names or phones)
- **Rental Management (Separate Rental Building, 6 Houses):** `3` occupied family slots & `3` available houses (real admin entries only)
- **Service Provider Directory (Exact 36 Quota Slots + Star Ratings / 5):** `Plumbing (2)`, `Electrical (5)`, `Water Supply (4)`, `Cleaning (10)`, `Security (6)`, `Carpentry (4)`, `Maintenance (5)` — all blank awaiting real admin entries (`Not rated yet` until rated)
- **Strict Access Restrictions:** Removed `Add Member` from Home/Dashboard and Directory; only `Admin` can add, edit, or delete records; personal phone numbers of owners and rental residents are hidden from residents; Call Portal & Help allow calling **service providers and emergency 112 only**
- **Dashboard Charts:** Added inline SVG donut charts (Apartment Sales, Rental Occupancy) and bar charts (Building 1–3 sales, Service Provider quotas)

## Added in v1.0.6
- **36 Fictional Demo Service Providers:** Exact counts across all 7 categories (`Plumbing: 2`, `Electrical: 5`, `Water Supply: 4`, `Cleaning: 10`, `Security: 6`, `Carpentry: 4`, `Maintenance: 5`) using clearly labelled `DEMO` names, demo phone numbers starting with `0` (`00100 10001`–`00100 70005`), sample star ratings out of `5` (`DEMO RATING`), and fictional resident reviews (`Sample demo review — will update with real resident feedback`)
- **Interactive Category Call Portal:** Dedicated gradient icon category cards showing provider count, average demo rating, and availability — tap any category (e.g., **Plumbing**) to view every provider separately with individual `Call Now` buttons, `← All Categories`, and quick category switcher pills
- **Compact Mobile Emergency Grid:** Clean 3×2 tile layout for `112`, `100`, `101`, `108`, `181`, and `1098` alongside the primary `Call 112 Now` button
- **Strict Restrictions Preserved:** Apartment owners & rental residents stay private (no phone numbers, no calling options), no `Add Member` on Home or Directory, and Admin-only record management

## Verification & APK Delivery
- Run tests: `python tests/verify_connecta.py`
- Rebuild signed APK: `powershell -ExecutionPolicy Bypass -File scripts/build_apk.ps1`
- Start shared DB + Web + APK server: `python server/connecta_server.py`
- Standalone APK-only server: `python scripts/serve_apk.py`
- Direct APK path: `apk/Connecta.apk` (`373,891 bytes`, SHA-256 `90e3a3239ba72be3cda92754947c02f0b8ddc9c6d0a50d5c3542e537fe4171a4`)

