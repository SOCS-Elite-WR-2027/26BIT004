(() => {
  "use strict";

  const DEFAULT_DISTRICT = "Coimbatore";
  const DEFAULT_COMMUNITY = "Senjerimalai";
  const DEFAULT_LOCATION_LABEL = `${DEFAULT_DISTRICT} → ${DEFAULT_COMMUNITY}`;

  const STORAGE_KEY = "connecta_members_v1";
  const BACKUP_KEY = "connecta_members_v1_backup";
  const ACCOUNTS_KEY = "connecta_accounts_v1";
  const SESSION_KEY = "connecta_session_v1";
  const COMPLAINTS_KEY = "connecta_complaints_v1";
  const PROVIDERS_KEY = "connecta_providers_v1";
  const ANNOUNCEMENTS_KEY = "connecta_announcements_v1";
  const NOTIFICATIONS_KEY = "connecta_notifications_v1";
  const APARTMENTS_KEY = "connecta_apartments_v1";
  const RENTALS_KEY = "connecta_rentals_v1";
  const TUTORIAL_KEY = "connecta_tutorial_seen_v1";
  const SYNC_URL_KEY = "connecta_sync_url_v1";

  const APARTMENT_BLUEPRINT = [
    { building: 1, name: "Building 1", total: 10, sold: 7, unsold: 3 },
    { building: 2, name: "Building 2", total: 10, sold: 8, unsold: 2 },
    { building: 3, name: "Building 3", total: 10, sold: 4, unsold: 6 }
  ];

  const RENTAL_TOTAL = 6;
  const RENTAL_OCCUPIED = 3;

  const PROVIDER_QUOTAS = [
    ["Plumbing", 2],
    ["Electrical", 5],
    ["Water Supply", 4],
    ["Cleaning", 10],
    ["Security", 6],
    ["Carpentry", 4],
    ["Maintenance", 5]
  ];

  const COMPLAINT_CATEGORIES = [
    "Plumbing",
    "Electrical",
    "Water Supply",
    "Cleaning",
    "Security",
    "Carpentry",
    "Maintenance",
    "Other"
  ];

  const COMPLAINT_PRIORITIES = ["Low", "Normal", "High", "Urgent"];

  const COMPLAINT_STATUSES = [
    "Reported",
    "Owner Notified",
    "Provider Contacted",
    "In Progress",
    "Resolved"
  ];

  const EMERGENCY_NUMBERS = [
    { id: "emg-112", name: "National Emergency", phone: "112", desc: "All-in-one Police, Fire & Ambulance", primary: true },
    { id: "emg-100", name: "Police Control Room", phone: "100", desc: "Law enforcement & urgent safety" },
    { id: "emg-101", name: "Fire & Rescue", phone: "101", desc: "Fire, gas leak & rescue" },
    { id: "emg-108", name: "Ambulance", phone: "108", desc: "Medical emergency response" },
    { id: "emg-181", name: "Women Helpline", phone: "181", desc: "24x7 women safety assistance" },
    { id: "emg-1098", name: "Childline", phone: "1098", desc: "Emergency support for children" }
  ];

  function buildDefaultApartments() {
    const now = new Date().toISOString();
    const flats = [];
    APARTMENT_BLUEPRINT.forEach((b) => {
      for (let idx = 1; idx <= b.total; idx += 1) {
        const isSold = idx <= b.sold;
        const floorNum = Math.floor((idx - 1) / 2) + 1;
        const flatNo = `B${b.building}-${floorNum}0${idx % 2 === 1 ? 1 : 2}`;
        flats.push({
          id: `apt-b${b.building}-${String(idx).padStart(2, "0")}`,
          buildingNumber: b.building,
          buildingName: b.name,
          flatNumber: flatNo,
          floor: `Floor ${floorNum}`,
          status: isSold ? "Sold" : "Unsold",
          ownerName: "",
          ownerPhone: "",
          ownerEmail: "",
          notes: "",
          district: DEFAULT_DISTRICT,
          community: DEFAULT_COMMUNITY,
          updatedAt: now
        });
      }
    });
    return flats;
  }

  function buildDefaultRentals() {
    const now = new Date().toISOString();
    const houses = [];
    for (let idx = 1; idx <= RENTAL_TOTAL; idx += 1) {
      houses.push({
        id: `rnt-${String(idx).padStart(2, "0")}`,
        buildingName: "Rental Building",
        houseNumber: `R-${String(idx).padStart(2, "0")}`,
        floor: `Floor ${Math.floor((idx - 1) / 2) + 1}`,
        status: idx <= RENTAL_OCCUPIED ? "Occupied" : "Available",
        familyName: "",
        membersCount: "",
        phone: "",
        leaseStart: "",
        monthlyRent: "",
        notes: "",
        district: DEFAULT_DISTRICT,
        community: DEFAULT_COMMUNITY,
        updatedAt: now
      });
    }
    return houses;
  }

  const DEMO_PROVIDER_SEEDS = [
    // Plumbing (2)
    ["prov-plumbing-01", "Plumbing", 1, "Demo PipeCare Solutions", "Arjun Demo", "00100 10001", "Available Today", "7:00 AM – 9:00 PM", 4.8, 12, "Fixed a kitchen sink leak quickly and left the floor clean. (Demo review)"],
    ["prov-plumbing-02", "Plumbing", 2, "Demo FlowFix Plumbers", "Vikram Demo", "00100 10002", "Available Today", "8:00 AM – 8:00 PM", 4.4, 9, "Replaced bathroom taps neatly at a fair price. (Demo review)"],
    // Electrical (5)
    ["prov-electrical-01", "Electrical", 1, "Demo SparkSafe Electricals", "Kiran Demo", "00100 20001", "24/7 Duty", "24/7 Emergency", 4.9, 15, "Restored tripped MCB board within 20 minutes. (Demo review)"],
    ["prov-electrical-02", "Electrical", 2, "Demo BrightWire Tech", "Naveen Demo", "00100 20002", "Available Today", "8:00 AM – 8:00 PM", 4.5, 11, "Installed ceiling fans and checked earthing safely. (Demo review)"],
    ["prov-electrical-03", "Electrical", 3, "Demo PowerGrid Electric", "Rohan Demo", "00100 20003", "Available Today", "7:30 AM – 9:00 PM", 4.6, 8, "Good work on corridor LED lighting replacement. (Demo review)"],
    ["prov-electrical-04", "Electrical", 4, "Demo VoltCare Services", "Harish Demo", "00100 20004", "By Appointment", "9:00 AM – 6:30 PM", 4.2, 7, "Helpful inverter wiring inspection and labeling. (Demo review)"],
    ["prov-electrical-05", "Electrical", 5, "Demo CircuitLine Works", "Dinesh Demo", "00100 20005", "Available Today", "8:00 AM – 9:30 PM", 4.4, 10, "Resolved socket overload issue cleanly. (Demo review)"],
    // Water Supply (4)
    ["prov-water-supply-01", "Water Supply", 1, "Demo ClearDrop Tankers", "Surya Demo", "00100 30001", "Available Today", "6:00 AM – 8:00 PM", 4.7, 14, "Morning tanker reached on schedule during peak summer. (Demo review)"],
    ["prov-water-supply-02", "Water Supply", 2, "Demo AquaLine Water Desk", "Mohan Demo", "00100 30002", "Available Today", "6:30 AM – 7:30 PM", 4.5, 10, "Quick response for overhead tank refill request. (Demo review)"],
    ["prov-water-supply-03", "Water Supply", 3, "Demo PureFlow Motors", "Pravin Demo", "00100 30003", "By Appointment", "7:00 AM – 6:00 PM", 4.3, 6, "Checked borewell motor valve and pressure line. (Demo review)"],
    ["prov-water-supply-04", "Water Supply", 4, "Demo HillSpring Supply", "Balaji Demo", "00100 30004", "Available Today", "5:30 AM – 8:30 PM", 4.6, 11, "Consistent timing and polite delivery staff. (Demo review)"],
    // Cleaning (10)
    ["prov-cleaning-01", "Cleaning", 1, "Demo FreshHome Cleaning", "Kavya Demo", "00100 40001", "Available Today", "7:00 AM – 5:00 PM", 4.9, 18, "Spotless staircase and lobby sweeping every morning. (Demo review)"],
    ["prov-cleaning-02", "Cleaning", 2, "Demo ShineSpace Team", "Meera Demo", "00100 40002", "Available Today", "7:30 AM – 6:00 PM", 4.7, 13, "Deep cleaned water sump thoroughly and carefully. (Demo review)"],
    ["prov-cleaning-03", "Cleaning", 3, "Demo EcoSweep Crew", "Divya Demo", "00100 40003", "Available Today", "6:30 AM – 4:30 PM", 4.5, 9, "Regular waste segregation and corridor mopping. (Demo review)"],
    ["prov-cleaning-04", "Cleaning", 4, "Demo NeatNest Services", "Anitha Demo", "00100 40004", "Available Today", "8:00 AM – 6:00 PM", 4.6, 10, "Polite staff and eco-safe cleaning liquids used. (Demo review)"],
    ["prov-cleaning-05", "Cleaning", 5, "Demo GreenBroom Care", "Revathi Demo", "00100 40005", "By Appointment", "8:00 AM – 5:00 PM", 4.3, 7, "Good terrace wash and drain clearing before rain. (Demo review)"],
    ["prov-cleaning-06", "Cleaning", 6, "Demo SparkleFloor Crew", "Priya Demo", "00100 40006", "Available Today", "7:00 AM – 5:30 PM", 4.8, 11, "Left apartment parking area neat and dust-free. (Demo review)"],
    ["prov-cleaning-07", "Cleaning", 7, "Demo PureCorner Cleaners", "Nisha Demo", "00100 40007", "Available Today", "8:00 AM – 6:00 PM", 4.4, 8, "Reliable weekend deep-cleaning support. (Demo review)"],
    ["prov-cleaning-08", "Cleaning", 8, "Demo BrightLobby Team", "Deepa Demo", "00100 40008", "Available Today", "7:00 AM – 4:00 PM", 4.5, 9, "Consistent timing and careful with glass railings. (Demo review)"],
    ["prov-cleaning-09", "Cleaning", 9, "Demo TidyWing Helpers", "Geetha Demo", "00100 40009", "By Appointment", "9:00 AM – 6:00 PM", 4.2, 6, "Handled post-repair dust cleanup efficiently. (Demo review)"],
    ["prov-cleaning-10", "Cleaning", 10, "Demo CleanVista Care", "Sangeetha Demo", "00100 40010", "Available Today", "7:30 AM – 5:30 PM", 4.6, 12, "Friendly team and great attention to corners. (Demo review)"],
    // Security (6)
    ["prov-security-01", "Security", 1, "Demo WatchGuard Gate 1", "Rajan Demo", "00100 50001", "24/7 Duty", "Day Shift 6 AM – 6 PM", 4.8, 14, "Alert visitor log checks and courteous greeting. (Demo review)"],
    ["prov-security-02", "Security", 2, "Demo NightShield Patrol", "Suresh Demo", "00100 50002", "24/7 Duty", "Night Shift 6 PM – 6 AM", 4.7, 12, "Regular night rounds around all 3 buildings. (Demo review)"],
    ["prov-security-03", "Security", 3, "Demo SafeGate Team A", "Mahesh Demo", "00100 50003", "24/7 Duty", "24/7 Rotating Duty", 4.5, 9, "Coordinates parcel deliveries smoothly at gate. (Demo review)"],
    ["prov-security-04", "Security", 4, "Demo SentinelWatch Desk", "Gopal Demo", "00100 50004", "24/7 Duty", "Day Shift 7 AM – 7 PM", 4.4, 8, "Quick response when parking gate sensor beeped. (Demo review)"],
    ["prov-security-05", "Security", 5, "Demo ShieldLine Patrol", "Vinod Demo", "00100 50005", "24/7 Duty", "Night Shift 7 PM – 7 AM", 4.6, 10, "Keeps CCTV checks updated and reports issues promptly. (Demo review)"],
    ["prov-security-06", "Security", 6, "Demo CareGuard Post 2", "Ashok Demo", "00100 50006", "Available Today", "8:00 AM – 8:00 PM", 4.3, 7, "Helpful directing visitors to the rental building. (Demo review)"],
    // Carpentry (4)
    ["prov-carpentry-01", "Carpentry", 1, "Demo WoodCraft Repairs", "Sathish Demo", "00100 60001", "Available Today", "8:00 AM – 7:00 PM", 4.7, 11, "Aligned main door frame and replaced hinges cleanly. (Demo review)"],
    ["prov-carpentry-02", "Carpentry", 2, "Demo TimberFix Works", "Manoj Demo", "00100 60002", "By Appointment", "9:00 AM – 6:30 PM", 4.5, 8, "Repaired modular kitchen cabinet drawer smoothly. (Demo review)"],
    ["prov-carpentry-03", "Carpentry", 3, "Demo LockAndLatch Wood", "Ganesh Demo", "00100 60003", "Available Today", "8:30 AM – 7:30 PM", 4.4, 7, "Quick bedroom door lock replacement with spare keys. (Demo review)"],
    ["prov-carpentry-04", "Carpentry", 4, "Demo FineGrain Joinery", "Deepak Demo", "00100 60004", "By Appointment", "9:00 AM – 6:00 PM", 4.6, 9, "Neat balcony wooden grill repair and polish. (Demo review)"],
    // Maintenance (5)
    ["prov-maintenance-01", "Maintenance", 1, "Demo AllFix Maintenance", "Karthi Demo", "00100 70001", "Available Today", "7:30 AM – 8:30 PM", 4.8, 16, "Handled lift lobby latch, drain & paint touch-up together. (Demo review)"],
    ["prov-maintenance-02", "Maintenance", 2, "Demo HandyCrew Care", "Vignesh Demo", "00100 70002", "Available Today", "8:00 AM – 7:30 PM", 4.5, 10, "Reliable general upkeep across apartments and rentals. (Demo review)"],
    ["prov-maintenance-03", "Maintenance", 3, "Demo BuildRight Support", "Sanjay Demo", "00100 70003", "By Appointment", "9:00 AM – 6:30 PM", 4.4, 8, "Fixed terrace waterproofing cracks before monsoon. (Demo review)"],
    ["prov-maintenance-04", "Maintenance", 4, "Demo QuickPatch Team", "Ajay Demo", "00100 70004", "Available Today", "8:00 AM – 8:00 PM", 4.3, 7, "Prompt gate welding and compound wall repair. (Demo review)"],
    ["prov-maintenance-05", "Maintenance", 5, "Demo CarePoint Repairs", "Pradeep Demo", "00100 70005", "Available Today", "7:00 AM – 8:00 PM", 4.6, 12, "Well-organized team that communicates arrival time. (Demo review)"]
  ];

  function buildDefaultProviders() {
    const now = new Date().toISOString();
    return DEMO_PROVIDER_SEEDS.map(
      ([id, category, slotIndex, name, contactPerson, phone, availabilityStatus, availability, rating, reviewCount, review]) => ({
        id,
        category,
        slotIndex,
        name,
        contactPerson,
        phone,
        availabilityStatus,
        availability,
        rating,
        reviewCount,
        review,
        area: `${DEFAULT_COMMUNITY}, ${DEFAULT_DISTRICT}`,
        notes: "DEMO profile & fictional review — replace with verified local contact anytime.",
        isDemo: true,
        isDemoRating: true,
        isSample: false,
        updatedAt: now
      })
    );
  }

  const DEFAULT_PROVIDERS = buildDefaultProviders();

  const DEFAULT_ANNOUNCEMENTS = [
    {
      id: "ann-welcome-1",
      title: "Welcome to Connecta – Senjerimalai",
      body: "Coimbatore → Senjerimalai community portal with 3 apartment buildings (30 flats), 1 rental building (6 houses), 36 service provider slots, issue tracking with photos, and 24×7 Emergency 112 access.",
      audience: "all",
      priority: "Info",
      author: "Connecta Admin",
      createdAt: "2026-12-23T06:00:00.000Z"
    },
    {
      id: "ann-emergency-3",
      title: "Emergency Helpline 112 Available 24×7",
      body: "For medical, fire, or police emergencies anywhere in Senjerimalai, Coimbatore, tap the SOS 112 button in the header or visit Help & Support.",
      audience: "all",
      priority: "Urgent",
      author: "Community Safety Desk",
      createdAt: "2026-12-23T08:00:00.000Z"
    }
  ];

  function isStorageAvailable() {
    try {
      const testKey = "__connecta_probe__";
      window.localStorage.setItem(testKey, "1");
      window.localStorage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  }

  function generateId(prefix = "id") {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function normalizeText(value) {
    return String(value || "").trim().replace(/\s+/g, " ");
  }

  function normalizePhoneDigits(phone) {
    return String(phone || "").replace(/\D/g, "");
  }

  function normalizePropertyType(value) {
    const clean = String(value || "").trim().toLowerCase();
    return clean === "house" || clean === "individual house" ? "house" : "apartment";
  }

  function readJsonArray(key) {
    if (!isStorageAvailable()) return [];
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function writeJsonArray(key, list) {
    if (!isStorageAvailable()) {
      throw new Error("Local storage is unavailable on this device or browser.");
    }
    window.localStorage.setItem(key, JSON.stringify(list));
  }

  /* Compact pure-JS SHA-256 for synchronous password hashing offline */
  function sha256Hex(input) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }
    const maxWord = Math.pow(2, 32);
    const words = [];
    const utf8 = unescape(encodeURIComponent(String(input)));
    const asciiBitLength = utf8.length * 8;
    const hash = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ];
    const k = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];

    let padded = utf8 + "\x80";
    while (padded.length % 64 !== 56) padded += "\x00";
    for (let i = 0; i < padded.length; i++) {
      words[i >> 2] |= padded.charCodeAt(i) << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;

    for (let j = 0; j < words.length;) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        if (i >= 16) {
          const w15 = w[i - 15];
          const w2 = w[i - 2];
          const s0 = rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3);
          const s1 = rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10);
          w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
        }
        const a = hash[0];
        const e = hash[4];
        const temp1 =
          (hash[7] +
            (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
            ((e & hash[5]) ^ (~e & hash[6])) +
            k[i] +
            w[i]) |
          0;
        const temp2 =
          ((rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
            ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]))) |
          0;
        hash.unshift((temp1 + temp2) | 0);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (let i = 0; i < 8; i++) {
        hash[i] = (hash[i] + oldHash[i]) | 0;
      }
    }
    return hash.map((v) => (v >>> 0).toString(16).padStart(8, "0")).join("");
  }

  function hashPassword(password, salt) {
    return sha256Hex(`${salt}::connecta_senjerimalai::${String(password || "")}`);
  }

  /* ---------------- Shared Database Sync (Cross-Device) ---------------- */
  let syncState = { connected: false, lastSyncedAt: null, lastError: "", url: "" };

  function getSyncUrl() {
    if (!isStorageAvailable()) return "";
    const saved = (window.localStorage.getItem(SYNC_URL_KEY) || "").trim().replace(/\/+$/, "");
    if (saved) return saved;
    const loc = window.location;
    if (loc && (loc.protocol === "http:" || loc.protocol === "https:") && loc.hostname !== "connecta.local") {
      return loc.origin;
    }
    return "";
  }

  function setSyncUrl(url) {
    if (!isStorageAvailable()) return "";
    const clean = String(url || "").trim().replace(/\/+$/, "");
    if (clean && !/^https?:\/\/[^\s/]+/i.test(clean)) {
      throw new Error("Server URL must start with http:// or https:// (e.g., http://192.168.1.8:8080).");
    }
    if (clean) window.localStorage.setItem(SYNC_URL_KEY, clean);
    else window.localStorage.removeItem(SYNC_URL_KEY);
    syncState.url = clean;
    syncState.lastError = "";
    return clean;
  }

  function getSyncStatus() {
    return { ...syncState, url: getSyncUrl() };
  }

  async function apiFetch(path, options = {}) {
    const base = getSyncUrl();
    if (!base || typeof window.fetch !== "function") return null;
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timer = controller ? window.setTimeout(() => controller.abort(), 4500) : null;
    try {
      const resp = await window.fetch(`${base}${path}`, {
        ...options,
        headers: { "Content-Type": "application/json", ...(options.headers || {}) },
        signal: controller ? controller.signal : undefined
      });
      if (!resp.ok) {
        let msg = `HTTP ${resp.status}`;
        try {
          const errBody = await resp.json();
          if (errBody?.error) msg = errBody.error;
        } catch {
          // ignore
        }
        const err = new Error(msg);
        err.status = resp.status;
        throw err;
      }
      const data = await resp.json();
      syncState.connected = true;
      syncState.lastError = "";
      return data;
    } catch (err) {
      if (!err.status) {
        syncState.connected = false;
        syncState.lastError = err.message || "Offline — using local storage";
      }
      throw err;
    } finally {
      if (timer) window.clearTimeout(timer);
    }
  }

  function syncFire(path, options) {
    if (!getSyncUrl()) return;
    apiFetch(path, options).catch(() => {
      // Offline mode: local change stays persisted safely
    });
  }

  async function syncPull() {
    const base = getSyncUrl();
    if (!base) {
      syncState.connected = false;
      syncState.url = "";
      return { ok: false, reason: "no-url" };
    }
    try {
      const state = await apiFetch("/api/state", { method: "GET" });
      if (!state || !state.ok) return { ok: false, reason: "bad-response" };

      if (Array.isArray(state.members)) {
        const clean = state.members.map(sanitizeRecordShape).filter(Boolean);
        writeJsonArray(STORAGE_KEY, clean);
      }
      if (Array.isArray(state.apartments) && state.apartments.length > 0) {
        writeJsonArray(APARTMENTS_KEY, state.apartments);
      }
      if (Array.isArray(state.rentals) && state.rentals.length > 0) {
        writeJsonArray(RENTALS_KEY, state.rentals);
      }
      if (Array.isArray(state.complaints)) {
        writeJsonArray(COMPLAINTS_KEY, state.complaints);
      }
      if (Array.isArray(state.providers) && state.providers.length > 0) {
        writeJsonArray(PROVIDERS_KEY, state.providers.filter((p) => p && !p.isSample));
      }
      if (Array.isArray(state.announcements) && state.announcements.length > 0) {
        writeJsonArray(ANNOUNCEMENTS_KEY, state.announcements);
      }
      if (Array.isArray(state.notifications)) {
        writeJsonArray(NOTIFICATIONS_KEY, state.notifications);
      }

      syncState.connected = true;
      syncState.lastSyncedAt = new Date().toISOString();
      syncState.lastError = "";
      syncState.url = base;
      return { ok: true, serverTime: state.serverTime };
    } catch (err) {
      syncState.connected = false;
      syncState.lastError = err.message || "Unable to reach shared database.";
      return { ok: false, error: syncState.lastError };
    }
  }

  async function syncPushLocal() {
    const base = getSyncUrl();
    if (!base) return { ok: false, error: "No shared server URL configured." };
    try {
      await apiFetch("/api/push-local", {
        method: "POST",
        body: JSON.stringify({
          members: loadMembers(),
          apartments: loadApartments(),
          rentals: loadRentals(),
          complaints: loadComplaints(),
          providers: loadProviders(),
          announcements: loadAnnouncements(),
          notifications: loadNotifications()
        })
      });
      return await syncPull();
    } catch (err) {
      return { ok: false, error: err.message || "Push failed." };
    }
  }

  function hasSeenTutorial() {
    if (!isStorageAvailable()) return true;
    return window.localStorage.getItem(TUTORIAL_KEY) === "1";
  }

  function markTutorialSeen() {
    if (!isStorageAvailable()) return;
    window.localStorage.setItem(TUTORIAL_KEY, "1");
  }

  function isAdmin(user = null) {
    const current = user || getCurrentResident();
    return Boolean(current && current.role === "Admin");
  }

  function canManageRecords(user = null) {
    return isAdmin(user);
  }

  /* ---------------- Apartments (3 Buildings × 10 Flats = 30 Total) ---------------- */
  function loadApartments() {
    if (!isStorageAvailable()) return [];
    const raw = window.localStorage.getItem(APARTMENTS_KEY);
    if (raw === null) {
      const seeded = buildDefaultApartments();
      writeJsonArray(APARTMENTS_KEY, seeded);
      return seeded;
    }
    const items = readJsonArray(APARTMENTS_KEY);
    return items.length ? items : buildDefaultApartments();
  }

  function saveApartments(list) {
    writeJsonArray(APARTMENTS_KEY, list);
  }

  function updateApartment(id, patch) {
    const list = loadApartments();
    const idx = list.findIndex((f) => f.id === id);
    if (idx === -1) return null;
    const status = patch.status === "Unsold" ? "Unsold" : "Sold";
    const updated = {
      ...list[idx],
      flatNumber: normalizeText(patch.flatNumber) || list[idx].flatNumber,
      floor: normalizeText(patch.floor) || list[idx].floor,
      status,
      ownerName: status === "Unsold" ? "" : normalizeText(patch.ownerName),
      ownerPhone: status === "Unsold" ? "" : normalizeText(patch.ownerPhone),
      ownerEmail: status === "Unsold" ? "" : normalizeText(patch.ownerEmail).toLowerCase(),
      notes: normalizeText(patch.notes),
      updatedAt: new Date().toISOString()
    };
    list[idx] = updated;
    saveApartments(list);
    syncFire(`/api/apartments/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(updated) });
    return updated;
  }

  /* ---------------- Rental Building (6 Houses: 3 Occupied, 3 Available) ---------------- */
  function loadRentals() {
    if (!isStorageAvailable()) return [];
    const raw = window.localStorage.getItem(RENTALS_KEY);
    if (raw === null) {
      const seeded = buildDefaultRentals();
      writeJsonArray(RENTALS_KEY, seeded);
      return seeded;
    }
    const items = readJsonArray(RENTALS_KEY);
    return items.length ? items : buildDefaultRentals();
  }

  function saveRentals(list) {
    writeJsonArray(RENTALS_KEY, list);
  }

  function updateRental(id, patch) {
    const list = loadRentals();
    const idx = list.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    const status = patch.status === "Available" ? "Available" : "Occupied";
    const updated = {
      ...list[idx],
      houseNumber: normalizeText(patch.houseNumber) || list[idx].houseNumber,
      floor: normalizeText(patch.floor) || list[idx].floor,
      status,
      familyName: status === "Available" ? "" : normalizeText(patch.familyName),
      membersCount: status === "Available" ? "" : normalizeText(patch.membersCount),
      phone: status === "Available" ? "" : normalizeText(patch.phone),
      leaseStart: status === "Available" ? "" : normalizeText(patch.leaseStart),
      monthlyRent: status === "Available" ? "" : normalizeText(patch.monthlyRent),
      notes: normalizeText(patch.notes),
      updatedAt: new Date().toISOString()
    };
    list[idx] = updated;
    saveRentals(list);
    syncFire(`/api/rentals/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(updated) });
    return updated;
  }

  /* ---------------- Community Members (Apartment & Individual House) ---------------- */
  function formatMemberRecord(data) {
    const propertyType = normalizePropertyType(data.propertyType);
    const unitNumber = normalizeText(data.unitNumber);
    const buildingName = normalizeText(data.buildingName);
    const houseName = normalizeText(data.houseName);
    const block = normalizeText(data.block);
    const floor = normalizeText(data.floor);
    const streetName = normalizeText(data.streetName);
    const residentialArea = normalizeText(data.residentialArea);
    const address = normalizeText(data.address);
    const coordinatorName = normalizeText(data.coordinatorName);
    const coordinatorPhone = normalizeText(data.coordinatorPhone);
    const locality = normalizeText(data.locality) || DEFAULT_COMMUNITY;

    return {
      fullName: normalizeText(data.fullName),
      phone: normalizeText(data.phone),
      email: normalizeText(data.email).toLowerCase(),
      district: DEFAULT_DISTRICT,
      community: DEFAULT_COMMUNITY,
      propertyType,
      buildingName,
      houseName,
      block,
      floor,
      unitNumber,
      streetName,
      residentialArea,
      address,
      locality,
      coordinatorName,
      coordinatorPhone,
      role: normalizeText(data.role) || "Resident",
      skills: normalizeText(data.skills),
      notes: normalizeText(data.notes)
    };
  }

  function sanitizeRecordShape(item) {
    if (!item || typeof item !== "object") return null;
    const formatted = formatMemberRecord(item);
    if (!formatted.fullName || !formatted.phone) return null;
    const now = new Date().toISOString();
    return {
      id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : generateId("mem"),
      ...formatted,
      createdAt: typeof item.createdAt === "string" ? item.createdAt : now,
      updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : now
    };
  }

  function loadMembers() {
    if (!isStorageAvailable()) return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.map(sanitizeRecordShape).filter(Boolean);
        }
      }
      const backupRaw = window.localStorage.getItem(BACKUP_KEY);
      if (backupRaw) {
        const backupParsed = JSON.parse(backupRaw);
        if (Array.isArray(backupParsed)) {
          const recovered = backupParsed.map(sanitizeRecordShape).filter(Boolean);
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(recovered));
          return recovered;
        }
      }
      return [];
    } catch {
      return [];
    }
  }

  function saveMembers(members) {
    if (!isStorageAvailable()) {
      throw new Error("Local storage is unavailable on this device or browser.");
    }
    const serialized = JSON.stringify(members);
    const previous = window.localStorage.getItem(STORAGE_KEY);
    if (previous) {
      window.localStorage.setItem(BACKUP_KEY, previous);
    }
    window.localStorage.setItem(STORAGE_KEY, serialized);
  }

  function findDuplicateMember(data, excludeId = null) {
    const phoneDigits = normalizePhoneDigits(data.phone);
    const nameKey = normalizeText(data.fullName).toLowerCase();
    const unitKey = normalizeText(data.unitNumber).toLowerCase();
    const propertyType = normalizePropertyType(data.propertyType);

    return (
      loadMembers().find((member) => {
        if (excludeId && member.id === excludeId) return false;
        const existingDigits = normalizePhoneDigits(member.phone);
        if (phoneDigits && existingDigits && phoneDigits === existingDigits) return true;
        return (
          nameKey &&
          unitKey &&
          member.propertyType === propertyType &&
          normalizeText(member.fullName).toLowerCase() === nameKey &&
          normalizeText(member.unitNumber).toLowerCase() === unitKey
        );
      }) || null
    );
  }

  function addMember(data) {
    const members = loadMembers();
    const now = new Date().toISOString();
    const formatted = formatMemberRecord(data);
    const record = {
      id: generateId("mem"),
      ...formatted,
      createdAt: now,
      updatedAt: now
    };
    members.unshift(record);
    saveMembers(members);
    syncFire("/api/members", { method: "POST", body: JSON.stringify(record) });
    return record;
  }

  function getMemberById(id) {
    return loadMembers().find((member) => member.id === id) || null;
  }

  function updateMember(id, data) {
    const members = loadMembers();
    const index = members.findIndex((member) => member.id === id);
    if (index === -1) return null;

    const existing = members[index];
    const formatted = formatMemberRecord(data);
    const updated = {
      ...existing,
      ...formatted,
      role: formatted.role || existing.role || "Resident",
      updatedAt: new Date().toISOString()
    };

    members[index] = updated;
    saveMembers(members);
    syncFire(`/api/members/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(updated) });
    return updated;
  }

  function deleteMember(id) {
    const members = loadMembers();
    const target = members.find((member) => member.id === id);
    if (!target) return null;

    const remaining = members.filter((member) => member.id !== id);
    saveMembers(remaining);
    syncFire(`/api/members/${encodeURIComponent(id)}`, { method: "DELETE" });
    return target;
  }

  /* ---------------- Resident Auth & Session ---------------- */
  function loadAccounts() {
    return readJsonArray(ACCOUNTS_KEY);
  }

  function saveAccounts(accounts) {
    writeJsonArray(ACCOUNTS_KEY, accounts);
  }

  function getCurrentResident() {
    if (!isStorageAvailable()) return null;
    try {
      const raw = window.localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const session = JSON.parse(raw);
      if (!session || !session.accountId) return null;
      const account = loadAccounts().find((a) => a.id === session.accountId);
      if (!account) return null;
      const member = account.memberId ? getMemberById(account.memberId) : null;
      return {
        accountId: account.id,
        memberId: account.memberId || null,
        fullName: member?.fullName || account.fullName,
        phone: member?.phone || account.phone,
        email: member?.email || account.email || "",
        role: member?.role || account.role || "Resident",
        district: DEFAULT_DISTRICT,
        community: DEFAULT_COMMUNITY,
        propertyType: member?.propertyType || account.propertyType || "apartment",
        buildingName: member?.buildingName || account.buildingName || "",
        houseName: member?.houseName || account.houseName || "",
        block: member?.block || account.block || "",
        floor: member?.floor || account.floor || "",
        unitNumber: member?.unitNumber || account.unitNumber || "",
        streetName: member?.streetName || account.streetName || "",
        residentialArea: member?.residentialArea || account.residentialArea || "",
        address: member?.address || account.address || "",
        coordinatorName: member?.coordinatorName || account.coordinatorName || "",
        coordinatorPhone: member?.coordinatorPhone || account.coordinatorPhone || "",
        skills: member?.skills || "",
        notes: member?.notes || "",
        loggedInAt: session.loggedInAt || new Date().toISOString()
      };
    } catch {
      return null;
    }
  }

  function registerResidentAccount(data) {
    const accounts = loadAccounts();
    const phoneDigits = normalizePhoneDigits(data.phone);
    if (!phoneDigits) throw new Error("Phone number is required.");
    if (accounts.some((a) => normalizePhoneDigits(a.phone) === phoneDigits)) {
      throw new Error("An account with this phone number already exists. Please log in instead.");
    }

    const salt = generateId("salt");
    const passwordHash = hashPassword(data.password, salt);

    // Ensure matching member record exists in Senjerimalai directory (update if already added by coordinator)
    const existingMember = findDuplicateMember(data);
    let member;
    if (existingMember) {
      member = updateMember(existingMember.id, { ...existingMember, ...data, locality: DEFAULT_COMMUNITY });
    } else {
      member = addMember({ ...data, locality: DEFAULT_COMMUNITY });
    }

    const now = new Date().toISOString();
    const account = {
      id: generateId("acc"),
      memberId: member.id,
      fullName: member.fullName,
      phone: member.phone,
      phoneDigits,
      email: member.email,
      role: member.role,
      district: DEFAULT_DISTRICT,
      community: DEFAULT_COMMUNITY,
      propertyType: member.propertyType,
      buildingName: member.buildingName,
      houseName: member.houseName,
      block: member.block,
      floor: member.floor,
      unitNumber: member.unitNumber,
      streetName: member.streetName,
      residentialArea: member.residentialArea,
      address: member.address,
      coordinatorName: member.coordinatorName,
      coordinatorPhone: member.coordinatorPhone,
      salt,
      passwordHash,
      createdAt: now
    };
    accounts.push(account);
    saveAccounts(accounts);
    syncFire("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ accountId: account.id, phone: member.phone, password: data.password, member })
    });

    window.localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ accountId: account.id, loggedInAt: now })
    );

    const typeLabel = member.propertyType === "apartment" ? "Apartment" : "Individual House";
    pushNotification({
      title: "Resident Registered",
      message: `${member.fullName} joined ${DEFAULT_LOCATION_LABEL} (${typeLabel}${member.unitNumber ? ` • ${member.unitNumber}` : ""}).`,
      type: "registration",
      audience: member.propertyType
    });

    return getCurrentResident();
  }

  function loginResident(phone, password) {
    const phoneDigits = normalizePhoneDigits(phone);
    if (!phoneDigits || !password) {
      throw new Error("Please enter both your phone number and password.");
    }
    const account = loadAccounts().find((a) => normalizePhoneDigits(a.phone) === phoneDigits);
    if (!account) {
      throw new Error("No resident account found with this phone number. Please register first.");
    }
    const candidateHash = hashPassword(password, account.salt);
    if (candidateHash !== account.passwordHash) {
      throw new Error("Incorrect password. Please try again.");
    }
    window.localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ accountId: account.id, loggedInAt: new Date().toISOString() })
    );
    return getCurrentResident();
  }

  function logoutResident() {
    if (!isStorageAvailable()) return;
    window.localStorage.removeItem(SESSION_KEY);
  }

  /* ---------------- Notifications ---------------- */
  function loadNotifications() {
    const items = readJsonArray(NOTIFICATIONS_KEY);
    return items.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }

  function saveNotifications(list) {
    writeJsonArray(NOTIFICATIONS_KEY, list.slice(0, 100));
  }

  function pushNotification({ title, message, type = "info", audience = "all", ticketId = null }) {
    const list = readJsonArray(NOTIFICATIONS_KEY);
    const note = {
      id: generateId("ntf"),
      title: normalizeText(title) || "Update",
      message: normalizeText(message),
      type,
      audience,
      ticketId,
      read: false,
      createdAt: new Date().toISOString()
    };
    list.unshift(note);
    saveNotifications(list);
    syncFire("/api/notifications", { method: "POST", body: JSON.stringify(note) });
    return note;
  }

  function markNotificationRead(id) {
    const list = readJsonArray(NOTIFICATIONS_KEY);
    const target = list.find((n) => n.id === id);
    if (!target) return null;
    target.read = true;
    saveNotifications(list);
    syncFire(`/api/notifications/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(target) });
    return target;
  }

  function markAllNotificationsRead() {
    const list = readJsonArray(NOTIFICATIONS_KEY).map((n) => ({ ...n, read: true }));
    saveNotifications(list);
    syncFire("/api/notifications/mark-all-read", { method: "POST", body: "{}" });
    return list;
  }

  function clearReadNotifications() {
    const list = readJsonArray(NOTIFICATIONS_KEY).filter((n) => !n.read);
    saveNotifications(list);
    syncFire("/api/notifications/clear-read", { method: "POST", body: "{}" });
    return list;
  }

  function getUnreadNotificationCount() {
    return readJsonArray(NOTIFICATIONS_KEY).filter((n) => !n.read).length;
  }

  /* ---------------- Announcements ---------------- */
  function loadAnnouncements() {
    if (!isStorageAvailable()) return [];
    const raw = window.localStorage.getItem(ANNOUNCEMENTS_KEY);
    if (raw === null) {
      writeJsonArray(ANNOUNCEMENTS_KEY, DEFAULT_ANNOUNCEMENTS);
      return [...DEFAULT_ANNOUNCEMENTS].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return readJsonArray(ANNOUNCEMENTS_KEY).sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }

  function saveAnnouncements(list) {
    writeJsonArray(ANNOUNCEMENTS_KEY, list);
  }

  function addAnnouncement(data) {
    const list = readJsonArray(ANNOUNCEMENTS_KEY);
    const item = {
      id: generateId("ann"),
      title: normalizeText(data.title),
      body: normalizeText(data.body),
      audience: ["all", "apartment", "house"].includes(data.audience) ? data.audience : "all",
      priority: ["Info", "Important", "Urgent"].includes(data.priority) ? data.priority : "Info",
      author: normalizeText(data.author) || "Community Coordinator",
      createdAt: new Date().toISOString()
    };
    list.unshift(item);
    saveAnnouncements(list);
    syncFire("/api/announcements", { method: "POST", body: JSON.stringify(item) });

    pushNotification({
      title: `${item.priority} Announcement`,
      message: item.title,
      type: item.priority === "Urgent" ? "urgent" : "announcement",
      audience: item.audience
    });
    return item;
  }

  function deleteAnnouncement(id) {
    const list = readJsonArray(ANNOUNCEMENTS_KEY);
    const target = list.find((a) => a.id === id);
    if (!target) return null;
    saveAnnouncements(list.filter((a) => a.id !== id));
    syncFire(`/api/announcements/${encodeURIComponent(id)}`, { method: "DELETE" });
    return target;
  }

  /* ---------------- Local Service Providers (36 Real-Entry Quota Slots) ---------------- */
  function normalizeRating(val) {
    if (val === "" || val === null || val === undefined) return null;
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) return null;
    return Math.min(5, Math.max(0.5, Math.round(num * 2) / 2));
  }

  function loadProviders() {
    if (!isStorageAvailable()) return [];
    const raw = window.localStorage.getItem(PROVIDERS_KEY);
    if (raw === null) {
      const seeded = buildDefaultProviders();
      writeJsonArray(PROVIDERS_KEY, seeded);
      return seeded;
    }
    const rawList = readJsonArray(PROVIDERS_KEY);
    const defaultMap = new Map(DEFAULT_PROVIDERS.map((p) => [p.id, p]));
    const existing = rawList
      .filter((p) => p && !p.isSample)
      .map((p) => {
        if (defaultMap.has(p.id) && !String(p.name || "").trim() && !String(p.phone || "").trim()) {
          return { ...defaultMap.get(p.id) };
        }
        return p;
      });
    const ids = new Set(existing.map((p) => p.id));
    let changed = JSON.stringify(existing) !== JSON.stringify(rawList);
    DEFAULT_PROVIDERS.forEach((slot) => {
      if (!ids.has(slot.id)) {
        existing.push({ ...slot });
        changed = true;
      }
    });
    if (changed) writeJsonArray(PROVIDERS_KEY, existing);
    return existing;
  }

  function saveProviders(list) {
    writeJsonArray(PROVIDERS_KEY, list);
  }

  function addProvider(data) {
    const list = loadProviders();
    const record = {
      id: generateId("prov"),
      name: normalizeText(data.name),
      category: COMPLAINT_CATEGORIES.includes(data.category) ? data.category : "Maintenance",
      contactPerson: normalizeText(data.contactPerson),
      phone: normalizeText(data.phone),
      availabilityStatus: normalizeText(data.availabilityStatus) || "Available Today",
      availability: normalizeText(data.availability),
      rating: normalizeRating(data.rating),
      reviewCount: data.reviewCount ? Number(data.reviewCount) : (normalizeRating(data.rating) ? 1 : 0),
      review: normalizeText(data.review),
      area: normalizeText(data.area) || `${DEFAULT_COMMUNITY}, ${DEFAULT_DISTRICT}`,
      notes: normalizeText(data.notes),
      isDemo: false,
      isDemoRating: false,
      isSample: false,
      updatedAt: new Date().toISOString()
    };
    list.unshift(record);
    saveProviders(list);
    syncFire("/api/providers", { method: "POST", body: JSON.stringify(record) });
    return record;
  }

  function updateProvider(id, data) {
    const list = loadProviders();
    const index = list.findIndex((p) => p.id === id);
    if (index === -1) return null;
    const updated = {
      ...list[index],
      name: normalizeText(data.name),
      category: COMPLAINT_CATEGORIES.includes(data.category) ? data.category : list[index].category,
      contactPerson: normalizeText(data.contactPerson),
      phone: normalizeText(data.phone),
      availabilityStatus: normalizeText(data.availabilityStatus) || "Available Today",
      availability: normalizeText(data.availability),
      rating: normalizeRating(data.rating),
      reviewCount: data.reviewCount ? Number(data.reviewCount) : (normalizeRating(data.rating) ? 1 : 0),
      review: normalizeText(data.review),
      area: normalizeText(data.area) || `${DEFAULT_COMMUNITY}, ${DEFAULT_DISTRICT}`,
      notes: normalizeText(data.notes),
      isDemo: false,
      isDemoRating: false,
      isSample: false,
      updatedAt: new Date().toISOString()
    };
    list[index] = updated;
    saveProviders(list);
    syncFire(`/api/providers/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(updated) });
    return updated;
  }

  function deleteProvider(id) {
    const list = loadProviders();
    const target = list.find((p) => p.id === id);
    if (!target) return null;
    saveProviders(list.filter((p) => p.id !== id));
    syncFire(`/api/providers/${encodeURIComponent(id)}`, { method: "DELETE" });
    return target;
  }

  function getProvidersByCategory(category) {
    const all = loadProviders();
    if (!category || category === "ALL") return all;
    return all.filter((p) => p.category === category);
  }

  /* ---------------- Complaints / Issue Tracking ---------------- */
  function loadComplaints() {
    return readJsonArray(COMPLAINTS_KEY).sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }

  function saveComplaints(list) {
    writeJsonArray(COMPLAINTS_KEY, list);
  }

  function nextTicketId(existingList) {
    const maxNum = existingList.reduce((max, item) => {
      const m = String(item.ticketId || "").match(/(\d+)$/);
      return m ? Math.max(max, Number(m[1])) : max;
    }, 0);
    return `SNJ-${String(maxNum + 1).padStart(3, "0")}`;
  }

  function addComplaint(data) {
    const list = readJsonArray(COMPLAINTS_KEY);
    const now = new Date().toISOString();
    const propertyType = normalizePropertyType(data.propertyType);
    const notifyTarget =
      normalizeText(data.coordinatorName) ||
      (propertyType === "apartment" ? "Apartment Owner" : "Local Coordinator");
    const notifyPhone = normalizeText(data.coordinatorPhone);

    const record = {
      id: generateId("cmp"),
      ticketId: nextTicketId(list),
      category: COMPLAINT_CATEGORIES.includes(data.category) ? data.category : "Maintenance",
      priority: COMPLAINT_PRIORITIES.includes(data.priority) ? data.priority : "Normal",
      title: normalizeText(data.title),
      description: normalizeText(data.description),
      district: DEFAULT_DISTRICT,
      community: DEFAULT_COMMUNITY,
      propertyType,
      unitNumber: normalizeText(data.unitNumber),
      buildingName: normalizeText(data.buildingName),
      address: normalizeText(data.address),
      residentId: data.residentId || null,
      residentName: normalizeText(data.residentName) || "Resident",
      residentPhone: normalizeText(data.residentPhone),
      coordinatorName: notifyTarget,
      coordinatorPhone: notifyPhone,
      photos: Array.isArray(data.photos)
        ? data.photos.filter((p) => typeof p === "string" && p.startsWith("data:image/")).slice(0, 3)
        : [],
      assignedProviderId: null,
      assignedProviderName: "",
      assignedProviderPhone: "",
      status: "Owner Notified",
      resolutionNote: "",
      createdAt: now,
      updatedAt: now,
      resolvedAt: null,
      history: [
        {
          status: "Reported",
          note: `Complaint submitted by ${normalizeText(data.residentName) || "Resident"}.`,
          at: now
        },
        {
          status: "Owner Notified",
          note: `Alert sent to ${notifyTarget}${notifyPhone ? ` (${notifyPhone})` : ""}.`,
          at: now
        }
      ]
    };

    list.unshift(record);
    saveComplaints(list);
    syncFire("/api/complaints", { method: "POST", body: JSON.stringify(record) });

    pushNotification({
      title: `New ${record.category} Issue (${record.ticketId})`,
      message: `${record.title} — ${record.coordinatorName} notified for ${propertyType === "apartment" ? "Apartment" : "Individual House"}${record.unitNumber ? ` ${record.unitNumber}` : ""}.`,
      type: record.priority === "Urgent" ? "urgent" : "complaint",
      audience: propertyType,
      ticketId: record.id
    });

    return record;
  }

  function getComplaintById(id) {
    return readJsonArray(COMPLAINTS_KEY).find((c) => c.id === id) || null;
  }

  function notifyComplaintOwner(id) {
    const list = readJsonArray(COMPLAINTS_KEY);
    const target = list.find((c) => c.id === id);
    if (!target) return null;
    const now = new Date().toISOString();
    target.updatedAt = now;
    if (target.status === "Reported") target.status = "Owner Notified";
    target.history = Array.isArray(target.history) ? target.history : [];
    target.history.push({
      status: "Owner Notified",
      note: `Follow-up reminder sent to ${target.coordinatorName}${target.coordinatorPhone ? ` (${target.coordinatorPhone})` : ""}.`,
      at: now
    });
    saveComplaints(list);
    syncFire(`/api/complaints/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(target) });

    pushNotification({
      title: `Owner/Coordinator Notified (${target.ticketId})`,
      message: `Reminder sent to ${target.coordinatorName} for "${target.title}".`,
      type: "complaint",
      audience: target.propertyType,
      ticketId: target.id
    });
    return target;
  }

  function assignComplaintProvider(id, providerId) {
    const list = readJsonArray(COMPLAINTS_KEY);
    const target = list.find((c) => c.id === id);
    if (!target) return null;
    const provider = loadProviders().find((p) => p.id === providerId);
    if (!provider) return null;

    const now = new Date().toISOString();
    target.assignedProviderId = provider.id;
    target.assignedProviderName = provider.name;
    target.assignedProviderPhone = provider.phone;
    if (["Reported", "Owner Notified"].includes(target.status)) {
      target.status = "Provider Contacted";
    }
    target.updatedAt = now;
    target.history = Array.isArray(target.history) ? target.history : [];
    target.history.push({
      status: "Provider Contacted",
      note: `Owner/coordinator assigned ${provider.name} (${provider.phone}).`,
      at: now
    });
    saveComplaints(list);
    syncFire(`/api/complaints/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(target) });

    pushNotification({
      title: `Service Provider Contacted (${target.ticketId})`,
      message: `${provider.name} (${provider.phone}) assigned to "${target.title}".`,
      type: "complaint",
      audience: target.propertyType,
      ticketId: target.id
    });
    return target;
  }

  function updateComplaintStatus(id, newStatus, note = "") {
    if (!COMPLAINT_STATUSES.includes(newStatus)) return null;
    const list = readJsonArray(COMPLAINTS_KEY);
    const target = list.find((c) => c.id === id);
    if (!target) return null;

    const now = new Date().toISOString();
    target.status = newStatus;
    target.updatedAt = now;
    const cleanNote = normalizeText(note);
    if (newStatus === "Resolved") {
      target.resolvedAt = now;
      if (cleanNote) target.resolutionNote = cleanNote;
    }
    target.history = Array.isArray(target.history) ? target.history : [];
    target.history.push({
      status: newStatus,
      note: cleanNote || `Status updated to ${newStatus}.`,
      at: now
    });
    saveComplaints(list);
    syncFire(`/api/complaints/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(target) });

    pushNotification({
      title: `Issue ${newStatus} (${target.ticketId})`,
      message: `"${target.title}" is now ${newStatus}${cleanNote ? `: ${cleanNote}` : "."}`,
      type: newStatus === "Resolved" ? "resolved" : "complaint",
      audience: target.propertyType,
      ticketId: target.id
    });
    return target;
  }

  function deleteComplaint(id) {
    const list = readJsonArray(COMPLAINTS_KEY);
    const target = list.find((c) => c.id === id);
    if (!target) return null;
    saveComplaints(list.filter((c) => c.id !== id));
    syncFire(`/api/complaints/${encodeURIComponent(id)}`, { method: "DELETE" });
    return target;
  }

  /* ---------------- Export / Import Full Community Backup ---------------- */
  function exportMembersJson() {
    return JSON.stringify(
      {
        app: "Connecta – Local Community (Senjerimalai, Coimbatore)",
        version: 3,
        location: { district: DEFAULT_DISTRICT, community: DEFAULT_COMMUNITY },
        exportedAt: new Date().toISOString(),
        members: loadMembers(),
        apartments: loadApartments(),
        rentals: loadRentals(),
        complaints: loadComplaints(),
        providers: loadProviders(),
        announcements: loadAnnouncements(),
        notifications: loadNotifications()
      },
      null,
      2
    );
  }

  function importMembersJson(rawJson) {
    if (typeof rawJson !== "string" || rawJson.length > 2 * 1024 * 1024) {
      throw new Error("Backup file is too large (maximum 2 MB).");
    }
    const parsed = JSON.parse(rawJson);
    const incomingList = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.members)
        ? parsed.members
        : null;
    if (!incomingList) {
      throw new Error("Invalid backup file format. Expected a Connecta JSON export.");
    }
    if (incomingList.length > 5000) {
      throw new Error("Backup contains too many records (maximum 5,000 per import).");
    }

    const existing = loadMembers();
    const seenPhones = new Set(existing.map((m) => normalizePhoneDigits(m.phone)));
    let added = 0;

    incomingList.forEach((rawItem) => {
      const clean = sanitizeRecordShape(rawItem);
      if (!clean) return;
      const digits = normalizePhoneDigits(clean.phone);
      if (digits && seenPhones.has(digits)) return;
      existing.push(clean);
      if (digits) seenPhones.add(digits);
      added += 1;
    });
    saveMembers(existing);

    // Optional v2 sections
    if (!Array.isArray(parsed) && parsed) {
      if (Array.isArray(parsed.apartments) && parsed.apartments.length > 0) {
        saveApartments(parsed.apartments);
      }
      if (Array.isArray(parsed.rentals) && parsed.rentals.length > 0) {
        saveRentals(parsed.rentals);
      }
      if (Array.isArray(parsed.complaints)) {
        const curC = readJsonArray(COMPLAINTS_KEY);
        const ids = new Set(curC.map((c) => c.id));
        parsed.complaints.forEach((c) => {
          if (c && c.id && !ids.has(c.id)) curC.push(c);
        });
        saveComplaints(curC);
      }
      if (Array.isArray(parsed.providers)) {
        const curP = loadProviders();
        const ids = new Set(curP.map((p) => p.id));
        parsed.providers.forEach((p) => {
          if (p && p.id && !ids.has(p.id)) curP.push(p);
        });
        saveProviders(curP);
      }
      if (Array.isArray(parsed.announcements)) {
        const curA = loadAnnouncements();
        const ids = new Set(curA.map((a) => a.id));
        parsed.announcements.forEach((a) => {
          if (a && a.id && !ids.has(a.id)) curA.push(a);
        });
        saveAnnouncements(curA);
      }
      if (Array.isArray(parsed.notifications)) {
        const curN = readJsonArray(NOTIFICATIONS_KEY);
        const ids = new Set(curN.map((n) => n.id));
        parsed.notifications.forEach((n) => {
          if (n && n.id && !ids.has(n.id)) curN.push(n);
        });
        saveNotifications(curN);
      }
    }

    return { added, total: existing.length };
  }

  function getStorageInfo() {
    const available = isStorageAvailable();
    if (!available) {
      return { available: false, recordCount: 0, complaintCount: 0, bytesUsed: 0 };
    }
    const members = loadMembers();
    const complaints = loadComplaints();
    const keys = [
      STORAGE_KEY,
      ACCOUNTS_KEY,
      COMPLAINTS_KEY,
      PROVIDERS_KEY,
      ANNOUNCEMENTS_KEY,
      NOTIFICATIONS_KEY
    ];
    const bytesUsed = keys.reduce((sum, k) => sum + (window.localStorage.getItem(k) || "").length, 0);
    return {
      available: true,
      recordCount: members.length,
      complaintCount: complaints.length,
      bytesUsed
    };
  }

  window.ConnectaStore = {
    DEFAULT_DISTRICT,
    DEFAULT_COMMUNITY,
    DEFAULT_LOCATION_LABEL,
    APARTMENT_BLUEPRINT,
    RENTAL_TOTAL,
    RENTAL_OCCUPIED,
    PROVIDER_QUOTAS,
    COMPLAINT_CATEGORIES,
    COMPLAINT_PRIORITIES,
    COMPLAINT_STATUSES,
    EMERGENCY_NUMBERS,
    STORAGE_KEY,
    BACKUP_KEY,
    ACCOUNTS_KEY,
    SESSION_KEY,
    APARTMENTS_KEY,
    RENTALS_KEY,
    COMPLAINTS_KEY,
    PROVIDERS_KEY,
    ANNOUNCEMENTS_KEY,
    NOTIFICATIONS_KEY,
    TUTORIAL_KEY,
    SYNC_URL_KEY,
    isStorageAvailable,
    normalizePhoneDigits,
    normalizePropertyType,
    // Tutorial & Permissions
    hasSeenTutorial,
    markTutorialSeen,
    isAdmin,
    canManageRecords,
    // Apartments & Rentals
    loadApartments,
    saveApartments,
    updateApartment,
    loadRentals,
    saveRentals,
    updateRental,
    // Cross-Device Shared DB Sync
    getSyncUrl,
    setSyncUrl,
    getSyncStatus,
    syncPull,
    syncPushLocal,
    apiFetch,
    // Members
    loadMembers,
    saveMembers,
    addMember,
    getMemberById,
    updateMember,
    deleteMember,
    findDuplicateMember,
    formatMemberRecord,
    // Auth
    hashPassword,
    loadAccounts,
    getCurrentResident,
    registerResidentAccount,
    loginResident,
    logoutResident,
    // Complaints
    loadComplaints,
    saveComplaints,
    addComplaint,
    getComplaintById,
    notifyComplaintOwner,
    assignComplaintProvider,
    updateComplaintStatus,
    deleteComplaint,
    // Providers
    loadProviders,
    saveProviders,
    addProvider,
    updateProvider,
    deleteProvider,
    getProvidersByCategory,
    // Announcements & Notifications
    loadAnnouncements,
    saveAnnouncements,
    addAnnouncement,
    deleteAnnouncement,
    loadNotifications,
    saveNotifications,
    pushNotification,
    markNotificationRead,
    markAllNotificationsRead,
    clearReadNotifications,
    getUnreadNotificationCount,
    // Backup
    exportMembersJson,
    importMembersJson,
    getStorageInfo
  };
})();
