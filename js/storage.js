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

  function getMemberById(id) {
    return loadMembers().find((member) => member.id === id) || null;
  }

  function updateMember(id, data) {
    const members = loadMembers();
    const index = members.findIndex((member) => member.id === id);
    if (index === -1) return null;

    const existing = members[index];
    const updated = {
      ...existing,
      fullName: data.fullName.trim(),
      phone: data.phone.trim(),
      email: (data.email || "").trim(),
      address: data.address.trim(),
      locality: data.locality.trim(),
      role: data.role || existing.role || "Resident",
      skills: (data.skills || "").trim(),
      notes: (data.notes || "").trim(),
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
    deleteMember
  };
})();
