(() => {
  "use strict";

  const STORAGE_KEY = "connecta_members_v1";

  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return `mem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function loadMembers() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveMembers(members) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(members));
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
    loadMembers,
    saveMembers,
    addMember,
    getMemberById,
    updateMember,
    deleteMember,
    findDuplicateMember,
    formatMemberRecord
  };
})();
