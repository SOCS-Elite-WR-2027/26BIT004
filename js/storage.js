(() => {
  "use strict";

  const STORAGE_KEY = "connecta_members_v1";
  const BACKUP_KEY = "connecta_members_v1_backup";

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

  function sanitizeRecordShape(item) {
    if (!item || typeof item !== "object") return null;
    const formatted = formatMemberRecord(item);
    if (!formatted.fullName || !formatted.phone) return null;
    const now = new Date().toISOString();
    return {
      id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : generateId(),
      ...formatted,
      createdAt: typeof item.createdAt === "string" ? item.createdAt : now,
      updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : now
    };
  }

  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return `mem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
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
      // Attempt automatic recovery from backup if primary key is missing/corrupt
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

  function exportMembersJson() {
    return JSON.stringify(
      {
        app: "Connecta – Local Community",
        version: 1,
        exportedAt: new Date().toISOString(),
        members: loadMembers()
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
    return { added, total: existing.length };
  }

  function getStorageInfo() {
    const available = isStorageAvailable();
    const members = available ? loadMembers() : [];
    const raw = available ? window.localStorage.getItem(STORAGE_KEY) || "" : "";
    return {
      available,
      recordCount: members.length,
      bytesUsed: raw.length
    };
  }

  function normalizeText(value) {
    return String(value || "").trim().replace(/\s+/g, " ");
  }

  function normalizePhoneDigits(phone) {
    return String(phone || "").replace(/\D/g, "");
  }

  function formatMemberRecord(data) {
    return {
      fullName: normalizeText(data.fullName),
      phone: normalizeText(data.phone),
      email: normalizeText(data.email).toLowerCase(),
      address: normalizeText(data.address),
      locality: normalizeText(data.locality),
      role: normalizeText(data.role) || "Resident",
      skills: normalizeText(data.skills),
      notes: normalizeText(data.notes)
    };
  }

  function findDuplicateMember(data, excludeId = null) {
    const phoneDigits = normalizePhoneDigits(data.phone);
    const nameKey = normalizeText(data.fullName).toLowerCase();
    const localityKey = normalizeText(data.locality).toLowerCase();

    return (
      loadMembers().find((member) => {
        if (excludeId && member.id === excludeId) return false;
        const existingDigits = normalizePhoneDigits(member.phone);
        if (phoneDigits && existingDigits && phoneDigits === existingDigits) return true;
        return (
          nameKey &&
          localityKey &&
          normalizeText(member.fullName).toLowerCase() === nameKey &&
          normalizeText(member.locality).toLowerCase() === localityKey
        );
      }) || null
    );
  }

  function addMember(data) {
    const members = loadMembers();
    const now = new Date().toISOString();
    const formatted = formatMemberRecord(data);
    const record = {
      id: generateId(),
      ...formatted,
      createdAt: now,
      updatedAt: now
    };
    members.unshift(record);
    saveMembers(members);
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
    return updated;
  }

  function deleteMember(id) {
    const members = loadMembers();
    const target = members.find((member) => member.id === id);
    if (!target) return null;

    const remaining = members.filter((member) => member.id !== id);
    saveMembers(remaining);
    return target;
  }

  window.ConnectaStore = {
    STORAGE_KEY,
    BACKUP_KEY,
    isStorageAvailable,
    loadMembers,
    saveMembers,
    addMember,
    getMemberById,
    updateMember,
    deleteMember,
    findDuplicateMember,
    formatMemberRecord,
    exportMembersJson,
    importMembersJson,
    getStorageInfo
  };
})();
