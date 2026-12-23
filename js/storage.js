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

  function addMember(data) {
    const members = loadMembers();
    const now = new Date().toISOString();
    const record = {
      id: generateId(),
      fullName: data.fullName.trim(),
      phone: data.phone.trim(),
      email: (data.email || "").trim(),
      address: data.address.trim(),
      locality: data.locality.trim(),
      role: data.role || "Resident",
      skills: (data.skills || "").trim(),
      notes: (data.notes || "").trim(),
      createdAt: now,
      updatedAt: now
    };
    members.unshift(record);
    saveMembers(members);
    return record;
  }

  window.ConnectaStore = {
    STORAGE_KEY,
    loadMembers,
    saveMembers,
    addMember
  };
})();
