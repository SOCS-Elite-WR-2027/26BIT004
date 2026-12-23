(() => {
  "use strict";

  const views = Array.from(document.querySelectorAll(".view"));
  const navTriggers = Array.from(document.querySelectorAll("[data-nav]"));
  const mainNav = document.getElementById("mainNav");
  const menuToggle = document.getElementById("menuToggle");
  const toastRegion = document.getElementById("toastRegion");
  const registerForm = document.getElementById("registerForm");
  const dashTotalPlaceholder = document.getElementById("dashTotalPlaceholder");
  const dashLocalitiesCount = document.getElementById("dashLocalitiesCount");
  const dashVolunteersCount = document.getElementById("dashVolunteersCount");
  const dashEmailCount = document.getElementById("dashEmailCount");
  const dashRecentList = document.getElementById("dashRecentList");
  const summaryStatus = document.getElementById("summaryStatus");
  const summaryLastUpdated = document.getElementById("summaryLastUpdated");
  const summaryCompleteness = document.getElementById("summaryCompleteness");
  const summaryTopRole = document.getElementById("summaryTopRole");
  const summaryTopRoleMeta = document.getElementById("summaryTopRoleMeta");
  const summaryRoleBars = document.getElementById("summaryRoleBars");
  const summaryLocalityBars = document.getElementById("summaryLocalityBars");
  const storageStatusText = document.getElementById("storageStatusText");
  const btnExportBackup = document.getElementById("btnExportBackup");
  const importBackupInput = document.getElementById("importBackupInput");
  const welcomeTip = document.getElementById("welcomeTip");
  const btnDismissWelcome = document.getElementById("btnDismissWelcome");
  const WELCOME_KEY = "connecta_welcome_dismissed_v1";
  const directoryCountPill = document.getElementById("directoryCountPill");
  const directoryEmpty = document.getElementById("directoryEmpty");
  const directoryNoResults = document.getElementById("directoryNoResults");
  const noResultsMessage = document.getElementById("noResultsMessage");
  const searchInput = document.getElementById("searchInput");
  const roleFilter = document.getElementById("roleFilter");
  const groupBySelect = document.getElementById("groupBySelect");
  const sortSelect = document.getElementById("sortSelect");
  const btnClearSearch = document.getElementById("btnClearSearch");
  const btnResetFilters = document.getElementById("btnResetFilters");
  const directoryCards = document.getElementById("directoryCards");
  const directoryTableWrap = document.getElementById("directoryTableWrap");
  const directoryTableBody = document.getElementById("directoryTableBody");
  const btnViewCards = document.getElementById("btnViewCards");
  const btnViewTable = document.getElementById("btnViewTable");
  const btnTogglePrivacy = document.getElementById("btnTogglePrivacy");
  const editModal = document.getElementById("editModal");
  const editForm = document.getElementById("editForm");
  const btnCloseEditModal = document.getElementById("btnCloseEditModal");
  const btnCancelEdit = document.getElementById("btnCancelEdit");
  const deleteModal = document.getElementById("deleteModal");
  const deleteMemberName = document.getElementById("deleteMemberName");
  const btnCloseDeleteModal = document.getElementById("btnCloseDeleteModal");
  const btnCancelDelete = document.getElementById("btnCancelDelete");
  const btnConfirmDelete = document.getElementById("btnConfirmDelete");

  let directoryLayout = "cards";
  let lastAddedId = null;
  let pendingDeleteId = null;
  let maskContacts = false;

  function maskPhone(phone) {
    const str = String(phone || "");
    const digits = str.replace(/\D/g, "");
    if (!maskContacts || digits.length < 4) return str;
    return `••••••${digits.slice(-4)}`;
  }

  function maskEmail(email) {
    const str = String(email || "");
    if (!maskContacts || !str.includes("@")) return str;
    const [user, domain] = str.split("@");
    const visible = user.slice(0, 1);
    return `${visible}***@${domain}`;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getInitials(name) {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "C";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function setActiveView(viewName, options = {}) {
    const targetId = `view-${viewName}`;
    const targetView = document.getElementById(targetId);
    if (!targetView) return;

    views.forEach((section) => {
      const active = section.id === targetId;
      section.classList.toggle("is-active", active);
      section.hidden = !active;
    });

    navTriggers.forEach((el) => {
      if (el.classList.contains("nav-btn") || el.classList.contains("bottom-nav-btn")) {
        const isActive = el.dataset.nav === viewName;
        el.classList.toggle("is-active", isActive);
        if (isActive) {
          el.setAttribute("aria-current", "page");
        } else {
          el.removeAttribute("aria-current");
        }
      }
    });

    if (mainNav) mainNav.classList.remove("is-open");
    if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");

    if (options.scrollTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function showToast(message, type = "info") {
    if (!toastRegion) return;
    const toast = document.createElement("div");
    toast.className = `toast ${type === "success" ? "is-success" : type === "error" ? "is-error" : ""}`;
    toast.textContent = message;
    toastRegion.appendChild(toast);
    window.setTimeout(() => toast.remove(), 3500);
  }

  function renderBarList(container, entries, total) {
    if (!container) return;
    if (entries.length === 0 || total === 0) {
      container.innerHTML = '<p class="placeholder-note">No records yet.</p>';
      return;
    }
    container.innerHTML = entries
      .map(([label, count]) => {
        const pct = Math.round((count / total) * 100);
        return `
          <div class="bar-row">
            <div class="bar-meta">
              <span>${escapeHtml(label)}</span>
              <span>${count} (${pct}%)</span>
            </div>
            <div class="bar-track" aria-hidden="true">
              <div class="bar-fill" style="width:${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderSummary(allMembers = null) {
    if (!window.ConnectaStore) return;
    const members = allMembers ?? window.ConnectaStore.loadMembers();
    const total = members.length;

    if (summaryStatus) {
      summaryStatus.textContent = total === 0 ? "Empty" : total < 5 ? "Growing" : "Active";
    }

    if (summaryLastUpdated) {
      if (total === 0) {
        summaryLastUpdated.textContent = "No records saved yet.";
      } else {
        const latest = members.reduce((max, m) => {
          const ts = new Date(m.updatedAt || m.createdAt || 0).getTime();
          return ts > max ? ts : max;
        }, 0);
        summaryLastUpdated.textContent = latest
          ? `Last updated ${new Date(latest).toLocaleString()}`
          : `${total} active records`;
      }
    }

    if (summaryCompleteness) {
      if (total === 0) {
        summaryCompleteness.textContent = "0%";
      } else {
        const scoreSum = members.reduce((sum, m) => {
          const optionalFilled = [m.email, m.skills, m.notes].filter((v) => String(v || "").trim()).length;
          return sum + (5 + optionalFilled) / 8;
        }, 0);
        summaryCompleteness.textContent = `${Math.round((scoreSum / total) * 100)}%`;
      }
    }

    const roleCounts = new Map();
    const localityCounts = new Map();
    members.forEach((m) => {
      const role = m.role || "Resident";
      roleCounts.set(role, (roleCounts.get(role) || 0) + 1);
      const loc = (m.locality || "Unspecified").trim();
      localityCounts.set(loc, (localityCounts.get(loc) || 0) + 1);
    });

    const sortedRoles = Array.from(roleCounts.entries()).sort((a, b) => b[1] - a[1]);
    const sortedLocalities = Array.from(localityCounts.entries()).sort((a, b) => b[1] - a[1]);

    if (summaryTopRole && summaryTopRoleMeta) {
      if (sortedRoles.length === 0) {
        summaryTopRole.textContent = "—";
        summaryTopRoleMeta.textContent = "Add members to see role distribution.";
      } else {
        summaryTopRole.textContent = sortedRoles[0][0];
        summaryTopRoleMeta.textContent = `${sortedRoles[0][1]} of ${total} ${total === 1 ? "member" : "members"}`;
      }
    }

    renderBarList(summaryRoleBars, sortedRoles, total);
    renderBarList(summaryLocalityBars, sortedLocalities, total);

    if (storageStatusText && window.ConnectaStore.getStorageInfo) {
      const info = window.ConnectaStore.getStorageInfo();
      storageStatusText.textContent = info.available
        ? `Persistent localStorage active • ${info.recordCount} ${info.recordCount === 1 ? "record" : "records"} stored (${(info.bytesUsed / 1024).toFixed(2)} KB) with automatic recovery backup.`
        : "Warning: Browser localStorage is unavailable. Export backups to avoid losing data.";
    }
  }

  function bindWelcomeTip() {
    if (!welcomeTip) return;
    let dismissed = false;
    try {
      dismissed = window.localStorage.getItem(WELCOME_KEY) === "1";
    } catch {
      dismissed = false;
    }
    welcomeTip.hidden = dismissed;

    if (btnDismissWelcome) {
      btnDismissWelcome.addEventListener("click", () => {
        welcomeTip.hidden = true;
        try {
          window.localStorage.setItem(WELCOME_KEY, "1");
        } catch {
          // ignore storage errors for UI preference
        }
        showToast("Tip hidden. You can always start from Quick Navigation below.", "info");
      });
    }
  }

  function bindBackupControls() {
    if (btnExportBackup && window.ConnectaStore) {
      btnExportBackup.addEventListener("click", () => {
        try {
          const json = window.ConnectaStore.exportMembersJson();
          const blob = new Blob([json], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = `connecta-backup-${new Date().toISOString().slice(0, 10)}.json`;
          document.body.appendChild(link);
          link.click();
          link.remove();
          URL.revokeObjectURL(url);
          showToast("Backup exported successfully.", "success");
        } catch (err) {
          showToast(err.message || "Could not export backup.", "error");
        }
      });
    }

    if (importBackupInput && window.ConnectaStore) {
      importBackupInput.addEventListener("change", () => {
        const file = importBackupInput.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const result = window.ConnectaStore.importMembersJson(String(reader.result || ""));
            renderDirectory();
            showToast(`Imported ${result.added} new ${result.added === 1 ? "record" : "records"} (${result.total} total).`, "success");
          } catch (err) {
            showToast(err.message || "Failed to import backup file.", "error");
          } finally {
            importBackupInput.value = "";
          }
        };
        reader.onerror = () => {
          showToast("Unable to read the selected backup file.", "error");
          importBackupInput.value = "";
        };
        reader.readAsText(file);
      });
    }
  }

  function renderDashboard(allMembers = null) {
    if (!window.ConnectaStore) return;
    const members = allMembers ?? window.ConnectaStore.loadMembers();
    const localities = new Set(
      members.map((m) => (m.locality || "").trim().toLowerCase()).filter(Boolean)
    );
    const volunteers = members.filter((m) =>
      ["Volunteer", "Community Lead", "Emergency Contact"].includes(m.role)
    ).length;
    const withEmail = members.filter((m) => Boolean((m.email || "").trim())).length;

    if (dashTotalPlaceholder) dashTotalPlaceholder.textContent = String(members.length);
    if (dashLocalitiesCount) dashLocalitiesCount.textContent = String(localities.size);
    if (dashVolunteersCount) dashVolunteersCount.textContent = String(volunteers);
    if (dashEmailCount) dashEmailCount.textContent = String(withEmail);

    if (!dashRecentList) return;
    if (members.length === 0) {
      dashRecentList.innerHTML =
        '<p class="placeholder-note">No members registered yet. Add your first member to see recent activity here.</p>';
      return;
    }

    const recent = [...members]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 4);

    dashRecentList.innerHTML = recent
      .map(
        (m) => `
          <div class="recent-item">
            <div class="recent-item-left">
              <div class="avatar" style="width:36px;height:36px;font-size:0.84rem;" aria-hidden="true">${escapeHtml(getInitials(m.fullName))}</div>
              <div>
                <div class="recent-item-name">${escapeHtml(m.fullName)}</div>
                <div class="recent-item-meta">${escapeHtml(m.locality)} &bull; ${escapeHtml(m.phone)}</div>
              </div>
            </div>
            <span class="role-badge">${escapeHtml(m.role || "Resident")}</span>
          </div>
        `
      )
      .join("");
  }

  function updateCounts(filteredCount = null, totalCount = null) {
    if (!window.ConnectaStore) return;
    const total = totalCount ?? window.ConnectaStore.loadMembers().length;
    if (dashTotalPlaceholder) dashTotalPlaceholder.textContent = String(total);
    if (directoryCountPill) {
      if (filteredCount !== null && filteredCount !== total) {
        directoryCountPill.textContent = `${filteredCount} of ${total} ${total === 1 ? "member" : "members"}`;
      } else {
        directoryCountPill.textContent = `${total} ${total === 1 ? "member" : "members"}`;
      }
    }
  }

  function getFilteredMembers(members) {
    const query = (searchInput?.value || "").trim().toLowerCase();
    const role = roleFilter?.value || "ALL";

    return members.filter((m) => {
      if (role !== "ALL" && (m.role || "Resident") !== role) return false;
      if (!query) return true;
      const haystack = [
        m.fullName,
        m.phone,
        m.email,
        m.address,
        m.locality,
        m.role,
        m.skills,
        m.notes
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }

  function sortMembers(members) {
    const mode = sortSelect?.value || "newest";
    const list = [...members];
    if (mode === "name") {
      list.sort((a, b) => (a.fullName || "").localeCompare(b.fullName || ""));
    } else if (mode === "locality") {
      list.sort(
        (a, b) =>
          (a.locality || "").localeCompare(b.locality || "") ||
          (a.fullName || "").localeCompare(b.fullName || "")
      );
    } else {
      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }
    return list;
  }

  function renderMemberCard(m) {
    const updatedLabel = m.updatedAt
      ? new Date(m.updatedAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
      : "";
    return `
      <article class="card member-card${m.id === lastAddedId ? " is-new" : ""}" data-id="${escapeHtml(m.id)}">
        <div class="member-card-head">
          <div class="avatar" aria-hidden="true">${escapeHtml(getInitials(m.fullName))}</div>
          <div>
            <h3 class="member-name">${escapeHtml(m.fullName)}</h3>
            <span class="role-badge">${escapeHtml(m.role || "Resident")}</span>
          </div>
        </div>
        <dl class="member-details">
          <div><dt>Phone</dt><dd>${escapeHtml(maskPhone(m.phone))}</dd></div>
          ${m.email ? `<div><dt>Email</dt><dd>${escapeHtml(maskEmail(m.email))}</dd></div>` : ""}
          <div><dt>Address</dt><dd>${escapeHtml(m.address)}</dd></div>
          <div><dt>Locality</dt><dd>${escapeHtml(m.locality)}</dd></div>
          ${m.skills ? `<div><dt>Skills</dt><dd>${escapeHtml(m.skills)}</dd></div>` : ""}
          ${m.notes ? `<div><dt>Notes</dt><dd>${escapeHtml(m.notes)}</dd></div>` : ""}
        </dl>
        <div class="member-card-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${escapeHtml(m.id)}">Edit</button>
          <button type="button" class="btn btn-danger-outline btn-sm" data-action="delete" data-id="${escapeHtml(m.id)}">Delete</button>
          ${updatedLabel ? `<span class="card-meta-time">Updated ${escapeHtml(updatedLabel)}</span>` : ""}
        </div>
      </article>
    `;
  }

  function renderDirectory() {
    if (!window.ConnectaStore || !directoryCards || !directoryTableBody || !directoryEmpty || !directoryTableWrap) return;
    const allMembers = window.ConnectaStore.loadMembers();
    const members = sortMembers(getFilteredMembers(allMembers));
    updateCounts(members.length, allMembers.length);
    renderDashboard(allMembers);
    renderSummary(allMembers);

    if (allMembers.length === 0) {
      directoryEmpty.hidden = false;
      if (directoryNoResults) directoryNoResults.hidden = true;
      directoryCards.hidden = true;
      directoryTableWrap.hidden = true;
      directoryCards.innerHTML = "";
      directoryTableBody.innerHTML = "";
      return;
    }

    directoryEmpty.hidden = true;

    if (members.length === 0) {
      if (directoryNoResults) {
        directoryNoResults.hidden = false;
        const q = (searchInput?.value || "").trim();
        if (noResultsMessage) {
          noResultsMessage.textContent = q
            ? `No community members matched "${q}". Try a different keyword or reset the filter.`
            : "No community members match the selected role filter.";
        }
      }
      directoryCards.hidden = true;
      directoryTableWrap.hidden = true;
      directoryCards.innerHTML = "";
      directoryTableBody.innerHTML = "";
      return;
    }

    if (directoryNoResults) directoryNoResults.hidden = true;
    const showCards = directoryLayout === "cards";
    directoryCards.hidden = !showCards;
    directoryTableWrap.hidden = showCards;

    const groupBy = groupBySelect?.value || "none";
    if (showCards && groupBy !== "none") {
      const groups = new Map();
      members.forEach((m) => {
        const key = groupBy === "role" ? m.role || "Resident" : m.locality || "Unspecified Locality";
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(m);
      });
      const sortedKeys = Array.from(groups.keys()).sort((a, b) => a.localeCompare(b));
      directoryCards.classList.remove("directory-grid");
      directoryCards.innerHTML = sortedKeys
        .map((key) => {
          const items = groups.get(key);
          return `
            <div class="group-section">
              <div class="group-header">
                <h3>${escapeHtml(key)}</h3>
                <span class="count-pill">${items.length} ${items.length === 1 ? "member" : "members"}</span>
              </div>
              <div class="directory-grid">
                ${items.map(renderMemberCard).join("")}
              </div>
            </div>
          `;
        })
        .join("");
    } else {
      directoryCards.classList.add("directory-grid");
      directoryCards.innerHTML = members.map(renderMemberCard).join("");
    }

    directoryTableBody.innerHTML = members
      .map(
        (m) => `
          <tr class="${m.id === lastAddedId ? "is-new" : ""}" data-id="${escapeHtml(m.id)}">
            <td><strong>${escapeHtml(m.fullName)}</strong></td>
            <td><span class="role-badge">${escapeHtml(m.role || "Resident")}</span></td>
            <td>${escapeHtml(maskPhone(m.phone))}</td>
            <td>${escapeHtml(m.email ? maskEmail(m.email) : "—")}</td>
            <td>${escapeHtml(m.address)}, ${escapeHtml(m.locality)}</td>
            <td>${escapeHtml(m.skills || "—")}</td>
            <td>
              <div class="row-actions">
                <button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${escapeHtml(m.id)}">Edit</button>
                <button type="button" class="btn btn-danger-outline btn-sm" data-action="delete" data-id="${escapeHtml(m.id)}">Delete</button>
              </div>
            </td>
          </tr>
        `
      )
      .join("");
  }

  function bindSearch() {
    const reset = () => {
      if (searchInput) searchInput.value = "";
      if (roleFilter) roleFilter.value = "ALL";
      if (groupBySelect) groupBySelect.value = "none";
      if (sortSelect) sortSelect.value = "newest";
      renderDirectory();
      if (searchInput) searchInput.focus();
    };

    if (searchInput) searchInput.addEventListener("input", renderDirectory);
    if (roleFilter) roleFilter.addEventListener("change", renderDirectory);
    if (groupBySelect) groupBySelect.addEventListener("change", renderDirectory);
    if (sortSelect) sortSelect.addEventListener("change", renderDirectory);
    if (btnClearSearch) btnClearSearch.addEventListener("click", reset);
    if (btnResetFilters) btnResetFilters.addEventListener("click", reset);
  }

  function bindDirectoryToggle() {
    if (btnViewCards || btnViewTable) {
      [btnViewCards, btnViewTable].forEach((btn) => {
        if (!btn) return;
        btn.addEventListener("click", () => {
          directoryLayout = btn.dataset.layout === "table" ? "table" : "cards";
          if (btnViewCards) btnViewCards.classList.toggle("is-active", directoryLayout === "cards");
          if (btnViewTable) btnViewTable.classList.toggle("is-active", directoryLayout === "table");
          renderDirectory();
        });
      });
    }

    if (btnTogglePrivacy) {
      btnTogglePrivacy.addEventListener("click", () => {
        maskContacts = !maskContacts;
        btnTogglePrivacy.setAttribute("aria-pressed", String(maskContacts));
        btnTogglePrivacy.textContent = maskContacts ? "Show Contacts" : "Mask Contacts";
        renderDirectory();
        showToast(
          maskContacts
            ? "Privacy mode on: phone numbers and emails are masked."
            : "Privacy mode off: contact details are visible.",
          "info"
        );
      });
    }
  }

  const ALLOWED_ROLES = new Set([
    "Resident",
    "Volunteer",
    "Community Lead",
    "Emergency Contact",
    "Local Business",
    "Senior Citizen"
  ]);

  function validateMemberInput(values) {
    const errors = {};
    const fullName = String(values.fullName || "").trim();
    const phoneRaw = String(values.phone || "").trim();
    const phoneDigits = phoneRaw.replace(/\D/g, "");
    const email = String(values.email || "").trim();
    const role = String(values.role || "Resident").trim();
    const address = String(values.address || "").trim();
    const locality = String(values.locality || "").trim();
    const skills = String(values.skills || "").trim();
    const notes = String(values.notes || "").trim();

    if (fullName.length < 2) {
      errors.fullName = "Full name is required (at least 2 characters).";
    } else if (fullName.length > 80) {
      errors.fullName = "Full name must be 80 characters or fewer.";
    } else if (!/[A-Za-z]/.test(fullName)) {
      errors.fullName = "Full name must include letters.";
    }

    if (!phoneRaw) {
      errors.phone = "Phone number is required.";
    } else if (!/^[+\d\s().-]+$/.test(phoneRaw)) {
      errors.phone = "Phone number can only contain digits, spaces, +, -, and parentheses.";
    } else if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      errors.phone = "Enter a valid phone number containing 7 to 15 digits.";
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      errors.email = "Enter a valid email address (e.g., name@example.com).";
    } else if (email.length > 120) {
      errors.email = "Email address must be 120 characters or fewer.";
    }

    if (!ALLOWED_ROLES.has(role)) {
      errors.role = "Please choose a valid community role from the list.";
    }

    if (address.length < 4) {
      errors.address = "Enter a complete street address or house number (at least 4 characters).";
    } else if (address.length > 160) {
      errors.address = "Address must be 160 characters or fewer.";
    }

    if (locality.length < 2) {
      errors.locality = "Locality or ward name is required (at least 2 characters).";
    } else if (locality.length > 80) {
      errors.locality = "Locality must be 80 characters or fewer.";
    }

    if (skills.length > 140) {
      errors.skills = "Skills must be 140 characters or fewer.";
    }

    if (notes.length > 400) {
      errors.notes = "Notes must be 400 characters or fewer.";
    }

    return errors;
  }

  function clearFormErrors(form) {
    form.querySelectorAll(".field-error").forEach((el) => {
      el.textContent = "";
    });
    form.querySelectorAll(".is-invalid").forEach((el) => {
      el.classList.remove("is-invalid");
      el.removeAttribute("aria-invalid");
    });
  }

  function showFormErrors(form, errors, prefix = "err-") {
    let firstInvalid = null;
    Object.entries(errors).forEach(([field, message]) => {
      const errorEl = form.querySelector(`#${prefix}${field}`);
      const inputEl = form.querySelector(`[name="${field}"]`);
      if (errorEl) errorEl.textContent = message;
      if (inputEl) {
        inputEl.classList.add("is-invalid");
        inputEl.setAttribute("aria-invalid", "true");
        if (!firstInvalid) firstInvalid = inputEl;
      }
    });
    return firstInvalid;
  }

  function bindLiveValidation(form, prefix = "err-") {
    if (!form) return;
    form.querySelectorAll("input, select, textarea").forEach((field) => {
      const handler = () => {
        const name = field.name;
        if (!name) return;
        const formData = new FormData(form);
        const values = Object.fromEntries(formData.entries());
        const errors = validateMemberInput(values);
        const errorEl = form.querySelector(`#${prefix}${name}`);
        if (errors[name]) {
          field.classList.add("is-invalid");
          field.setAttribute("aria-invalid", "true");
          if (errorEl) errorEl.textContent = errors[name];
        } else {
          field.classList.remove("is-invalid");
          field.removeAttribute("aria-invalid");
          if (errorEl) errorEl.textContent = "";
        }
      };
      field.addEventListener("blur", handler);
      field.addEventListener("input", () => {
        if (field.classList.contains("is-invalid")) handler();
      });
    });
  }

  function openEditModal(memberId) {
    if (!editModal || !editForm || !window.ConnectaStore) return;
    const member = window.ConnectaStore.getMemberById(memberId);
    if (!member) {
      showToast("Member record could not be found.", "error");
      return;
    }

    clearFormErrors(editForm);
    editForm.querySelector("#editId").value = member.id;
    editForm.querySelector("#editFullName").value = member.fullName || "";
    editForm.querySelector("#editPhone").value = member.phone || "";
    editForm.querySelector("#editEmail").value = member.email || "";
    editForm.querySelector("#editRole").value = member.role || "Resident";
    editForm.querySelector("#editAddress").value = member.address || "";
    editForm.querySelector("#editLocality").value = member.locality || "";
    editForm.querySelector("#editSkills").value = member.skills || "";
    editForm.querySelector("#editNotes").value = member.notes || "";

    editModal.hidden = false;
    editForm.querySelector("#editFullName").focus();
  }

  function closeEditModal() {
    if (!editModal) return;
    editModal.hidden = true;
  }

  function openDeleteModal(memberId) {
    if (!deleteModal || !window.ConnectaStore) return;
    const member = window.ConnectaStore.getMemberById(memberId);
    if (!member) {
      showToast("Member record could not be found.", "error");
      return;
    }

    pendingDeleteId = member.id;
    if (deleteMemberName) deleteMemberName.textContent = member.fullName;
    deleteModal.hidden = false;
    if (btnCancelDelete) btnCancelDelete.focus();
  }

  function closeDeleteModal() {
    if (!deleteModal) return;
    pendingDeleteId = null;
    deleteModal.hidden = true;
  }

  function bindDeleteWorkflow() {
    const viewDirectory = document.getElementById("view-directory");
    if (viewDirectory) {
      viewDirectory.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-action='delete']");
        if (!btn) return;
        openDeleteModal(btn.dataset.id);
      });
    }

    if (btnCloseDeleteModal) btnCloseDeleteModal.addEventListener("click", closeDeleteModal);
    if (btnCancelDelete) btnCancelDelete.addEventListener("click", closeDeleteModal);

    if (deleteModal) {
      deleteModal.addEventListener("click", (event) => {
        if (event.target === deleteModal) closeDeleteModal();
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && deleteModal && !deleteModal.hidden) {
        closeDeleteModal();
      }
    });

    if (btnConfirmDelete && window.ConnectaStore) {
      btnConfirmDelete.addEventListener("click", () => {
        if (!pendingDeleteId) return;
        const removed = window.ConnectaStore.deleteMember(pendingDeleteId);
        closeDeleteModal();
        if (!removed) {
          showToast("Unable to delete record. Please try again.", "error");
          return;
        }
        renderDirectory();
        showToast(`${removed.fullName} was removed from the directory.`, "success");
      });
    }
  }

  function bindEditWorkflow() {
    const viewDirectory = document.getElementById("view-directory");
    if (viewDirectory) {
      viewDirectory.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-action='edit']");
        if (!btn) return;
        openEditModal(btn.dataset.id);
      });
    }

    if (btnCloseEditModal) btnCloseEditModal.addEventListener("click", closeEditModal);
    if (btnCancelEdit) btnCancelEdit.addEventListener("click", closeEditModal);

    if (editModal) {
      editModal.addEventListener("click", (event) => {
        if (event.target === editModal) closeEditModal();
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && editModal && !editModal.hidden) {
        closeEditModal();
      }
    });

    if (editForm && window.ConnectaStore) {
      editForm.addEventListener("submit", (event) => {
        event.preventDefault();
        clearFormErrors(editForm);

        const formData = new FormData(editForm);
        const memberId = String(formData.get("id") || "");
        const values = {
          fullName: String(formData.get("fullName") || ""),
          phone: String(formData.get("phone") || ""),
          email: String(formData.get("email") || ""),
          role: String(formData.get("role") || "Resident"),
          address: String(formData.get("address") || ""),
          locality: String(formData.get("locality") || ""),
          skills: String(formData.get("skills") || ""),
          notes: String(formData.get("notes") || "")
        };

        const errors = validateMemberInput(values);
        if (Object.keys(errors).length > 0) {
          const firstBad = showFormErrors(editForm, errors, "edit-err-");
          if (firstBad) firstBad.focus();
          showToast("Please fix the highlighted fields before updating.", "error");
          return;
        }

        const duplicate = window.ConnectaStore.findDuplicateMember(values, memberId);
        if (duplicate) {
          showFormErrors(editForm, { phone: `Matches existing record for ${duplicate.fullName}.` }, "edit-err-");
          showToast(`Duplicate entry detected (${duplicate.fullName}).`, "error");
          return;
        }

        let updated = null;
        try {
          updated = window.ConnectaStore.updateMember(memberId, values);
        } catch (err) {
          showToast(err.message || "Storage error while updating record.", "error");
          return;
        }
        if (!updated) {
          showToast("Unable to update record. Please try again.", "error");
          return;
        }

        lastAddedId = updated.id;
        closeEditModal();
        renderDirectory();
        showToast(`${updated.fullName}'s details have been updated.`, "success");
        window.setTimeout(() => {
          if (lastAddedId === updated.id) lastAddedId = null;
        }, 2200);
      });
    }
  }

  function bindRegistrationForm() {
    if (!registerForm || !window.ConnectaStore) return;

    registerForm.addEventListener("submit", (event) => {
      event.preventDefault();
      clearFormErrors(registerForm);

      const formData = new FormData(registerForm);
      const values = {
        fullName: String(formData.get("fullName") || ""),
        phone: String(formData.get("phone") || ""),
        email: String(formData.get("email") || ""),
        role: String(formData.get("role") || "Resident"),
        address: String(formData.get("address") || ""),
        locality: String(formData.get("locality") || ""),
        skills: String(formData.get("skills") || ""),
        notes: String(formData.get("notes") || "")
      };

      const errors = validateMemberInput(values);
      if (Object.keys(errors).length > 0) {
        const firstBad = showFormErrors(registerForm, errors);
        if (firstBad) firstBad.focus();
        showToast("Please fix the highlighted fields before saving.", "error");
        return;
      }

      const duplicate = window.ConnectaStore.findDuplicateMember(values);
      if (duplicate) {
        showFormErrors(registerForm, { phone: `Matches existing record for ${duplicate.fullName}.` });
        showToast(`Duplicate entry prevented: ${duplicate.fullName} already exists.`, "error");
        return;
      }

      const submitMode = event.submitter?.dataset.submitMode || "view";
      let saved = null;
      try {
        saved = window.ConnectaStore.addMember(values);
      } catch (err) {
        showToast(err.message || "Storage error while saving record.", "error");
        return;
      }
      lastAddedId = saved.id;
      registerForm.reset();
      renderDirectory();
      showToast(`${saved.fullName} has been added to Connecta!`, "success");

      if (submitMode === "view") {
        setActiveView("directory");
        if (window.location.hash !== "#directory") {
          window.history.replaceState(null, "", "#directory");
        }
      } else {
        const firstInput = registerForm.querySelector("#regFullName");
        if (firstInput) firstInput.focus();
      }

      window.setTimeout(() => {
        if (lastAddedId === saved.id) {
          lastAddedId = null;
        }
      }, 2200);
    });

    registerForm.addEventListener("reset", () => {
      window.setTimeout(() => clearFormErrors(registerForm), 0);
    });
  }

  function bindNavigation() {
    navTriggers.forEach((el) => {
      el.addEventListener("click", (event) => {
        const viewName = el.dataset.nav;
        if (!viewName) return;
        event.preventDefault();
        setActiveView(viewName, { scrollTop: true });
        if (window.location.hash !== `#${viewName}`) {
          window.history.pushState(null, "", `#${viewName}`);
        }
      });
    });

    window.addEventListener("hashchange", () => {
      const viewName = window.location.hash.replace("#", "").trim() || "dashboard";
      if (document.getElementById(`view-${viewName}`)) {
        setActiveView(viewName, { scrollTop: false });
      }
    });

    if (menuToggle && mainNav) {
      menuToggle.addEventListener("click", () => {
        const open = mainNav.classList.toggle("is-open");
        menuToggle.setAttribute("aria-expanded", String(open));
      });
    }

    const initialHash = window.location.hash.replace("#", "").trim();
    if (initialHash && document.getElementById(`view-${initialHash}`)) {
      setActiveView(initialHash);
    } else {
      setActiveView("dashboard");
    }
  }

  window.addEventListener("error", () => {
    showToast("Something went wrong. Please refresh or export a backup.", "error");
  });

  window.addEventListener("unhandledrejection", () => {
    showToast("An unexpected action error occurred. Your saved records are safe.", "error");
  });

  window.ConnectaUI = { setActiveView, showToast, updateCounts, renderDirectory, validateMemberInput };

  document.addEventListener("DOMContentLoaded", () => {
    bindNavigation();
    bindRegistrationForm();
    bindLiveValidation(registerForm, "err-");
    bindLiveValidation(editForm, "edit-err-");
    bindDirectoryToggle();
    bindSearch();
    bindEditWorkflow();
    bindDeleteWorkflow();
    bindBackupControls();
    bindWelcomeTip();
    renderDirectory();
  });
})();
