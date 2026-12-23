(() => {
  "use strict";

  const Store = window.ConnectaStore;
  const WELCOME_KEY = "connecta_welcome_dismissed_v1";

  const ALLOWED_ROLES = new Set([
    "Resident",
    "Apartment Owner",
    "Local Coordinator",
    "Admin",
    "Volunteer",
    "Community Lead",
    "Emergency Contact",
    "Local Business",
    "Senior Citizen"
  ]);

  /* ---------------- Cached DOM Elements ---------------- */
  const views = Array.from(document.querySelectorAll(".view"));
  const navTriggers = Array.from(document.querySelectorAll("[data-nav]"));
  const mainNav = document.getElementById("mainNav");
  const bottomNav = document.getElementById("bottomNav");
  const heroBanner = document.getElementById("heroBanner");
  const menuToggle = document.getElementById("menuToggle");
  const toastRegion = document.getElementById("toastRegion");
  const btnLogout = document.getElementById("btnLogout");
  const navAdminBtn = document.getElementById("navAdminBtn");
  const navOpenComplaintsBadge = document.getElementById("navOpenComplaintsBadge");
  const navUnreadBadge = document.getElementById("navUnreadBadge");

  // Auth
  const tabAuthLogin = document.getElementById("tabAuthLogin");
  const tabAuthRegister = document.getElementById("tabAuthRegister");
  const panelAuthLogin = document.getElementById("panelAuthLogin");
  const panelAuthRegister = document.getElementById("panelAuthRegister");
  const btnGoToRegister = document.getElementById("btnGoToRegister");
  const btnGoToLogin = document.getElementById("btnGoToLogin");
  const loginForm = document.getElementById("loginForm");
  const authRegisterForm = document.getElementById("authRegisterForm");
  const authBuildingLabel = document.getElementById("authBuildingLabel");
  const authUnitLabel = document.getElementById("authUnitLabel");
  const authCoordinatorLabel = document.getElementById("authCoordinatorLabel");
  const authCoordinatorPhoneLabel = document.getElementById("authCoordinatorPhoneLabel");
  const authBuildingName = document.getElementById("authBuildingName");
  const authUnitNumber = document.getElementById("authUnitNumber");
  const authBlockGroup = document.getElementById("authBlockGroup");
  const authFloorGroup = document.getElementById("authFloorGroup");

  // Dashboard
  const residentProfileBanner = document.getElementById("residentProfileBanner");
  const residentAvatar = document.getElementById("residentAvatar");
  const residentNameLabel = document.getElementById("residentNameLabel");
  const residentTypeBadge = document.getElementById("residentTypeBadge");
  const residentRoleBadge = document.getElementById("residentRoleBadge");
  const residentAddressMeta = document.getElementById("residentAddressMeta");
  const dashTotalPlaceholder = document.getElementById("dashTotalPlaceholder");
  const dashSoldCount = document.getElementById("dashSoldCount");
  const dashSoldMeta = document.getElementById("dashSoldMeta");
  const dashVacantCount = document.getElementById("dashVacantCount");
  const dashVacantMeta = document.getElementById("dashVacantMeta");
  const dashRentalOccupied = document.getElementById("dashRentalOccupied");
  const dashRentalMeta = document.getElementById("dashRentalMeta");
  const dashProvidersTotal = document.getElementById("dashProvidersTotal");
  const dashProvidersMeta = document.getElementById("dashProvidersMeta");
  const chartAptDonut = document.getElementById("chartAptDonut");
  const chartAptLegend = document.getElementById("chartAptLegend");
  const chartBuildingsBars = document.getElementById("chartBuildingsBars");
  const chartRentalDonut = document.getElementById("chartRentalDonut");
  const chartRentalLegend = document.getElementById("chartRentalLegend");
  const chartRentalStatusBars = document.getElementById("chartRentalStatusBars");
  const chartProviderBars = document.getElementById("chartProviderBars");
  const dashApartmentsCount = document.getElementById("dashApartmentsCount");
  const dashHousesCount = document.getElementById("dashHousesCount");
  const dashOpenComplaintsCount = document.getElementById("dashOpenComplaintsCount");
  const dashVolunteersCount = document.getElementById("dashVolunteersCount");
  const dashUnreadAlertsCount = document.getElementById("dashUnreadAlertsCount");
  const dashLocalitiesCount = document.getElementById("dashLocalitiesCount");
  const dashEmailCount = document.getElementById("dashEmailCount");
  const dashRecentList = document.getElementById("dashRecentList");
  const dashRecentComplaints = document.getElementById("dashRecentComplaints");
  const welcomeTip = document.getElementById("welcomeTip");
  const btnDismissWelcome = document.getElementById("btnDismissWelcome");

  // Register (Add Member)
  const registerForm = document.getElementById("registerForm");
  const regBuildingLabel = document.getElementById("regBuildingLabel");
  const regUnitLabel = document.getElementById("regUnitLabel");
  const regCoordinatorLabel = document.getElementById("regCoordinatorLabel");
  const regCoordinatorPhoneLabel = document.getElementById("regCoordinatorPhoneLabel");
  const regBuildingName = document.getElementById("regBuildingName");
  const regUnitNumber = document.getElementById("regUnitNumber");
  const regBlockGroup = document.getElementById("regBlockGroup");
  const regFloorGroup = document.getElementById("regFloorGroup");

  // Directory
  const directoryCountPill = document.getElementById("directoryCountPill");
  const dirAccessBadge = document.getElementById("dirAccessBadge");
  const dirLayoutToggle = document.getElementById("dirLayoutToggle");
  const segCountApt30 = document.getElementById("segCountApt30");
  const segCountRental6 = document.getElementById("segCountRental6");
  const segCountAll = document.getElementById("segCountAll");
  const segCountApartment = document.getElementById("segCountApartment");
  const segCountHouse = document.getElementById("segCountHouse");
  const apartmentsSection = document.getElementById("apartmentsSection");
  const buildingFilterPills = document.getElementById("buildingFilterPills");
  const aptSummaryInline = document.getElementById("aptSummaryInline");
  const apartmentsGrid = document.getElementById("apartmentsGrid");
  const rentalsSection = document.getElementById("rentalsSection");
  const rentalSummaryInline = document.getElementById("rentalSummaryInline");
  const rentalsGrid = document.getElementById("rentalsGrid");
  const membersToolbar = document.getElementById("membersToolbar");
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

  // Complaints
  const complaintsCountPill = document.getElementById("complaintsCountPill");
  const btnToggleComplaintForm = document.getElementById("btnToggleComplaintForm");
  const btnCloseComplaintForm = document.getElementById("btnCloseComplaintForm");
  const btnCancelComplaintForm = document.getElementById("btnCancelComplaintForm");
  const btnEmptyReportComplaint = document.getElementById("btnEmptyReportComplaint");
  const complaintFormCard = document.getElementById("complaintFormCard");
  const complaintForm = document.getElementById("complaintForm");
  const cmpCountAll = document.getElementById("cmpCountAll");
  const cmpCountApartment = document.getElementById("cmpCountApartment");
  const cmpCountHouse = document.getElementById("cmpCountHouse");
  const cmpSearchInput = document.getElementById("cmpSearchInput");
  const cmpCategoryFilter = document.getElementById("cmpCategoryFilter");
  const cmpStatusFilter = document.getElementById("cmpStatusFilter");
  const cmpPhotosInput = document.getElementById("cmpPhotos");
  const cmpPhotoPreview = document.getElementById("cmpPhotoPreview");
  const btnClearComplaintFilters = document.getElementById("btnClearComplaintFilters");
  const complaintsEmpty = document.getElementById("complaintsEmpty");
  const complaintsList = document.getElementById("complaintsList");

  // Contacts & Emergency
  const emergencyGrid = document.getElementById("emergencyGrid");
  const ownersContactsList = document.getElementById("ownersContactsList");
  const providersList = document.getElementById("providersList");
  const providerCategoryFilter = document.getElementById("providerCategoryFilter");
  const providerCategoryCards = document.getElementById("providerCategoryCards");
  const callCategorySection = document.getElementById("callCategorySection");
  const callProvidersSection = document.getElementById("callProvidersSection");
  const callDetailTitle = document.getElementById("callDetailTitle");
  const callDetailSubtitle = document.getElementById("callDetailSubtitle");
  const callQuickPills = document.getElementById("callQuickPills");
  const btnBackToCategories = document.getElementById("btnBackToCategories");
  const btnAddProvider = document.getElementById("btnAddProvider");

  // Alerts (Announcements & Notifications)
  const btnToggleAnnouncementForm = document.getElementById("btnToggleAnnouncementForm");
  const btnCloseAnnouncementForm = document.getElementById("btnCloseAnnouncementForm");
  const btnCancelAnnouncementForm = document.getElementById("btnCancelAnnouncementForm");
  const announcementFormCard = document.getElementById("announcementFormCard");
  const announcementForm = document.getElementById("announcementForm");
  const annAudienceFilter = document.getElementById("annAudienceFilter");
  const announcementsList = document.getElementById("announcementsList");
  const notificationsList = document.getElementById("notificationsList");
  const btnMarkAllRead = document.getElementById("btnMarkAllRead");
  const btnClearReadNotes = document.getElementById("btnClearReadNotes");

  // Summary & Backup
  const summaryStatus = document.getElementById("summaryStatus");
  const summaryLastUpdated = document.getElementById("summaryLastUpdated");
  const summaryCompleteness = document.getElementById("summaryCompleteness");
  const summaryTopRole = document.getElementById("summaryTopRole");
  const summaryTopRoleMeta = document.getElementById("summaryTopRoleMeta");
  const summaryResolutionRate = document.getElementById("summaryResolutionRate");
  const summaryResolutionMeta = document.getElementById("summaryResolutionMeta");
  const summaryPropertyBars = document.getElementById("summaryPropertyBars");
  const summaryRoleBars = document.getElementById("summaryRoleBars");
  const summaryComplaintBars = document.getElementById("summaryComplaintBars");
  const summaryLocalityBars = document.getElementById("summaryLocalityBars");
  const storageStatusText = document.getElementById("storageStatusText");
  const btnExportBackup = document.getElementById("btnExportBackup");
  const btnCopyBackup = document.getElementById("btnCopyBackup");
  const importBackupInput = document.getElementById("importBackupInput");
  const syncStatusText = document.getElementById("syncStatusText");
  const syncBadge = document.getElementById("syncBadge");
  const syncServerUrl = document.getElementById("syncServerUrl");
  const btnSyncConnect = document.getElementById("btnSyncConnect");
  const btnSyncPush = document.getElementById("btnSyncPush");
  const btnSyncPull = document.getElementById("btnSyncPull");

  // Help & Tutorial & Photo Modal
  const helpEmergencyGrid = document.getElementById("helpEmergencyGrid");
  const helpOwnersList = document.getElementById("helpOwnersList");
  const helpProvidersList = document.getElementById("helpProvidersList");
  const btnReplayTutorial = document.getElementById("btnReplayTutorial");
  const btnHelpReplayTutorial = document.getElementById("btnHelpReplayTutorial");
  const tutorialModal = document.getElementById("tutorialModal");
  const tutorialStepCounter = document.getElementById("tutorialStepCounter");
  const tutorialIcon = document.getElementById("tutorialIcon");
  const tutorialTitle = document.getElementById("tutorialTitle");
  const tutorialDesc = document.getElementById("tutorialDesc");
  const tutorialDots = document.getElementById("tutorialDots");
  const btnSkipTutorial = document.getElementById("btnSkipTutorial");
  const btnTutorialPrev = document.getElementById("btnTutorialPrev");
  const btnTutorialNext = document.getElementById("btnTutorialNext");
  const photoModal = document.getElementById("photoModal");
  const photoModalImg = document.getElementById("photoModalImg");
  const btnClosePhotoModal = document.getElementById("btnClosePhotoModal");

  // Modals
  const editModal = document.getElementById("editModal");
  const editForm = document.getElementById("editForm");
  const btnCloseEditModal = document.getElementById("btnCloseEditModal");
  const btnCancelEdit = document.getElementById("btnCancelEdit");

  const complaintUpdateModal = document.getElementById("complaintUpdateModal");
  const complaintUpdateForm = document.getElementById("complaintUpdateForm");
  const cmpUpdateSubtitle = document.getElementById("cmpUpdateSubtitle");
  const cmpAssignProvider = document.getElementById("cmpAssignProvider");
  const cmpUpdateStatus = document.getElementById("cmpUpdateStatus");
  const cmpUpdateNote = document.getElementById("cmpUpdateNote");
  const btnCloseCmpUpdateModal = document.getElementById("btnCloseCmpUpdateModal");
  const btnCancelCmpUpdate = document.getElementById("btnCancelCmpUpdate");

  const providerModal = document.getElementById("providerModal");
  const providerModalTitle = document.getElementById("providerModalTitle");
  const providerForm = document.getElementById("providerForm");
  const btnCloseProviderModal = document.getElementById("btnCloseProviderModal");
  const btnCancelProvider = document.getElementById("btnCancelProvider");

  const deleteModal = document.getElementById("deleteModal");
  const deleteModalTitle = document.getElementById("deleteModalTitle");
  const deleteMemberName = document.getElementById("deleteMemberName");
  const btnCloseDeleteModal = document.getElementById("btnCloseDeleteModal");
  const btnCancelDelete = document.getElementById("btnCancelDelete");
  const btnConfirmDelete = document.getElementById("btnConfirmDelete");

  const apartmentModal = document.getElementById("apartmentModal");
  const apartmentForm = document.getElementById("apartmentForm");
  const btnCloseAptModal = document.getElementById("btnCloseAptModal");
  const btnCancelApt = document.getElementById("btnCancelApt");

  const rentalModal = document.getElementById("rentalModal");
  const rentalForm = document.getElementById("rentalForm");
  const btnCloseRentalModal = document.getElementById("btnCloseRentalModal");
  const btnCancelRental = document.getElementById("btnCancelRental");

  /* ---------------- UI State ---------------- */
  let directoryLayout = "cards";
  let propertyFilter = "apartments30";
  let buildingFilter = "ALL";
  let activeCallCategory = null; // null = category cards grid, string = selected category
  let complaintPropFilter = "ALL";
  let lastAddedId = null;
  let maskContacts = false;
  let pendingDelete = null; // { kind: 'member'|'complaint'|'provider'|'announcement', id, label }
  let pendingComplaintPhotos = [];
  let tutorialIndex = 0;

  const TUTORIAL_SLIDES = [
    {
      title: "Welcome to Connecta – Senjerimalai",
      desc: "Register or log in with your phone number and PIN. Your location is automatically set to Coimbatore → Senjerimalai — no village selection needed.",
      svg: '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>'
    },
    {
      title: "Residential Directory",
      desc: "Apartments (block, floor, flat number) and Individual Houses (house name, door number, street) are organized separately under Senjerimalai with admin management.",
      svg: '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h4M7 12h10M7 16h6"/></svg>'
    },
    {
      title: "Report Problems Easily",
      desc: "Submit plumbing, electrical, water supply, cleaning, security, carpentry, or maintenance issues — and attach up to 3 photos so teams can act faster.",
      svg: '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>'
    },
    {
      title: "Local Service Providers",
      desc: "Owners and coordinators receive alerts immediately and can call or assign trusted plumbers, electricians, carpenters, cleaning, and security contacts.",
      svg: '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.3 2.3-2-2 2.3-2.3z"/></svg>'
    },
    {
      title: "Track Complaints to Resolution",
      desc: "Follow every ticket from Reported → Owner Notified → Provider Contacted → In Progress → Resolved with timestamped updates and alerts.",
      svg: '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/></svg>'
    },
    {
      title: "Emergency Assistance (112)",
      desc: "Tap the red SOS 112 button in the header anytime — or open Help & Support for direct calling to 112, 100, 101, 108, owners, and service providers.",
      svg: '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>'
    }
  ];

  /* ---------------- Utility Helpers ---------------- */
  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeTelHref(phone) {
    const cleaned = String(phone || "").replace(/[^\d+]/g, "");
    return cleaned ? `tel:${cleaned}` : "";
  }

  function getInitials(name) {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "C";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function propertyLabel(type) {
    return type === "house" ? "Individual House" : "Apartment";
  }

  function statusClass(status) {
    return `status-${String(status || "Reported").replace(/\s+/g, "-")}`;
  }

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
    return `${user.slice(0, 1)}***@${domain}`;
  }

  function formatDateShort(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  }

  function formatDateTime(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function showToast(message, type = "info") {
    if (!toastRegion) return;
    while (toastRegion.children.length >= 2) {
      toastRegion.firstElementChild.remove();
    }
    const toast = document.createElement("div");
    toast.className = `toast ${type === "success" ? "is-success" : type === "error" ? "is-error" : ""}`;
    toast.textContent = message;
    toastRegion.appendChild(toast);
    window.setTimeout(() => toast.remove(), 3000);
  }

  /* ---------------- Auth Chrome & Navigation ---------------- */
  function syncAuthChrome() {
    const user = Store ? Store.getCurrentResident() : null;
    const signedIn = Boolean(user);
    const admin = signedIn && Store.isAdmin(user);

    if (mainNav) mainNav.hidden = !signedIn;
    if (bottomNav) bottomNav.hidden = !signedIn;
    if (btnLogout) btnLogout.hidden = !signedIn;
    if (menuToggle) menuToggle.hidden = !signedIn;
    if (navAdminBtn) navAdminBtn.hidden = !admin;
    if (btnAddProvider) btnAddProvider.hidden = !admin;
    if (btnTogglePrivacy) btnTogglePrivacy.hidden = !admin;
    if (dirAccessBadge) {
      dirAccessBadge.textContent = admin ? "Admin Edit Access" : "View-Only Resident Access";
      dirAccessBadge.classList.toggle("is-admin", admin);
    }

    if (residentProfileBanner) {
      residentProfileBanner.hidden = !signedIn;
      if (signedIn) {
        if (residentAvatar) residentAvatar.textContent = getInitials(user.fullName);
        if (residentNameLabel) residentNameLabel.textContent = user.fullName;
        if (residentTypeBadge) {
          residentTypeBadge.textContent = propertyLabel(user.propertyType);
          residentTypeBadge.classList.toggle("is-house", user.propertyType === "house");
        }
        if (residentRoleBadge) residentRoleBadge.textContent = user.role || "Resident";
        if (residentAddressMeta) {
          const parts = [
            "Coimbatore → Senjerimalai",
            user.buildingName,
            user.unitNumber,
            user.address
          ].filter(Boolean);
          residentAddressMeta.textContent = parts.join(" • ");
        }
      }
    }
    return user;
  }

  function setActiveView(viewName, options = {}) {
    const user = Store ? Store.getCurrentResident() : null;
    let targetName = !user && viewName !== "auth" ? "auth" : viewName;
    if (user && targetName === "register" && !Store.isAdmin(user)) {
      showToast("Only admins can add member records.", "error");
      targetName = "dashboard";
    }
    const targetId = `view-${targetName}`;
    const targetView = document.getElementById(targetId);
    if (!targetView) return;

    views.forEach((section) => {
      const active = section.id === targetId;
      section.classList.toggle("is-active", active);
      section.hidden = !active;
    });

    navTriggers.forEach((el) => {
      if (el.classList.contains("nav-btn") || el.classList.contains("bottom-nav-btn")) {
        const isActive = el.dataset.nav === targetName;
        el.classList.toggle("is-active", isActive);
        if (isActive) {
          el.setAttribute("aria-current", "page");
        } else {
          el.removeAttribute("aria-current");
        }
      }
    });

    if (heroBanner) heroBanner.hidden = targetName !== "dashboard";

    if (mainNav) mainNav.classList.remove("is-open");
    if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");

    if (options.scrollTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function updateNavBadges() {
    if (!Store) return;
    const openCount = Store.loadComplaints().filter((c) => c.status !== "Resolved").length;
    const unreadCount = Store.getUnreadNotificationCount();

    if (navOpenComplaintsBadge) {
      navOpenComplaintsBadge.textContent = String(openCount);
      navOpenComplaintsBadge.hidden = openCount === 0;
    }
    if (navUnreadBadge) {
      navUnreadBadge.textContent = String(unreadCount);
      navUnreadBadge.hidden = unreadCount === 0;
    }
    if (dashOpenComplaintsCount) dashOpenComplaintsCount.textContent = String(openCount);
    if (dashUnreadAlertsCount) dashUnreadAlertsCount.textContent = String(unreadCount);
  }

  /* ---------------- Dynamic Property Type Labels ---------------- */
  function syncPropertyTypeLabels(form, labels) {
    if (!form) return;
    const checked = form.querySelector('input[name="propertyType"]:checked');
    const isHouse = checked?.value === "house";

    form.querySelectorAll(".property-card").forEach((card) => {
      const input = card.querySelector('input[name="propertyType"]');
      card.classList.toggle("is-selected", Boolean(input && input.checked));
    });

    if (labels.buildingLabel) {
      labels.buildingLabel.innerHTML = isHouse
        ? 'House Name / Building <span class="req">*</span>'
        : 'Apartment / Complex Name <span class="req">*</span>';
    }
    if (labels.buildingInput) {
      labels.buildingInput.placeholder = isHouse
        ? "e.g., Lakshmi Villa"
        : "e.g., Lotus Residency";
    }
    if (labels.unitLabel) {
      labels.unitLabel.innerHTML = isHouse
        ? 'House / Door Number <span class="req">*</span>'
        : 'Flat Number <span class="req">*</span>';
    }
    if (labels.unitInput) {
      labels.unitInput.placeholder = isHouse
        ? "e.g., Door No. 12/4"
        : "e.g., A-204";
    }
    if (labels.blockGroup) labels.blockGroup.hidden = isHouse;
    if (labels.floorGroup) labels.floorGroup.hidden = isHouse;
    if (labels.coordLabel) {
      labels.coordLabel.textContent = isHouse
        ? "Local Coordinator Name"
        : "Apartment Owner Name";
    }
    if (labels.coordPhoneLabel) {
      labels.coordPhoneLabel.textContent = isHouse
        ? "Local Coordinator Phone"
        : "Apartment Owner Phone";
    }
  }

  function bindPropertyTypeToggle(form, labels) {
    if (!form) return;
    form.querySelectorAll('input[name="propertyType"]').forEach((radio) => {
      radio.addEventListener("change", () => syncPropertyTypeLabels(form, labels));
    });
    syncPropertyTypeLabels(form, labels);
  }

  /* ---------------- Validation Helpers ---------------- */
  function validateMemberInput(values) {
    const errors = {};
    const fullName = String(values.fullName || "").trim();
    const phoneRaw = String(values.phone || "").trim();
    const phoneDigits = phoneRaw.replace(/\D/g, "");
    const email = String(values.email || "").trim();
    const role = String(values.role || "Resident").trim();
    const address = String(values.address || "").trim();
    const locality = String(values.locality || Store.DEFAULT_COMMUNITY).trim();
    const coordPhoneRaw = String(values.coordinatorPhone || "").trim();
    const coordPhoneDigits = coordPhoneRaw.replace(/\D/g, "");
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
      errors.address = "Enter a complete street address or landmark (at least 4 characters).";
    } else if (address.length > 160) {
      errors.address = "Address must be 160 characters or fewer.";
    }

    if (locality.length < 2) {
      errors.locality = "Community name is required.";
    }

    if (coordPhoneRaw && (coordPhoneDigits.length < 7 || coordPhoneDigits.length > 15)) {
      errors.coordinatorPhone = "Enter a valid phone number (7 to 15 digits).";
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
    if (!form) return;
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
      if (field.readOnly || field.type === "radio") return;
      const handler = () => {
        const name = field.name;
        if (!name || name === "password" || name === "confirmPassword") return;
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

  /* ---------------- Auth View Logic (Step 1–4) ---------------- */
  function switchAuthTab(mode) {
    const isRegister = mode === "register";
    if (tabAuthLogin) {
      tabAuthLogin.classList.toggle("is-active", !isRegister);
      tabAuthLogin.setAttribute("aria-selected", String(!isRegister));
    }
    if (tabAuthRegister) {
      tabAuthRegister.classList.toggle("is-active", isRegister);
      tabAuthRegister.setAttribute("aria-selected", String(isRegister));
    }
    if (panelAuthLogin) panelAuthLogin.hidden = isRegister;
    if (panelAuthRegister) panelAuthRegister.hidden = !isRegister;
  }

  function bindAuth() {
    if (tabAuthLogin) tabAuthLogin.addEventListener("click", () => switchAuthTab("login"));
    if (tabAuthRegister) tabAuthRegister.addEventListener("click", () => switchAuthTab("register"));
    if (btnGoToRegister) btnGoToRegister.addEventListener("click", () => switchAuthTab("register"));
    if (btnGoToLogin) btnGoToLogin.addEventListener("click", () => switchAuthTab("login"));

    bindPropertyTypeToggle(authRegisterForm, {
      buildingLabel: authBuildingLabel,
      buildingInput: authBuildingName,
      unitLabel: authUnitLabel,
      unitInput: authUnitNumber,
      blockGroup: authBlockGroup,
      floorGroup: authFloorGroup,
      coordLabel: authCoordinatorLabel,
      coordPhoneLabel: authCoordinatorPhoneLabel
    });

    if (loginForm && Store) {
      loginForm.addEventListener("submit", (event) => {
        event.preventDefault();
        clearFormErrors(loginForm);
        const fd = new FormData(loginForm);
        const phone = String(fd.get("phone") || "").trim();
        const password = String(fd.get("password") || "");
        const errors = {};
        if (phone.replace(/\D/g, "").length < 7) {
          errors.phone = "Enter your registered phone number.";
        }
        if (!password) {
          errors.password = "Enter your password or PIN.";
        }
        if (Object.keys(errors).length > 0) {
          const bad = showFormErrors(loginForm, errors, "login-err-");
          if (bad) bad.focus();
          return;
        }
        try {
          const user = Store.loginResident(phone, password);
          loginForm.reset();
          syncAuthChrome();
          refreshAll();
          prefillComplaintFormFromUser();
          setActiveView("dashboard", { scrollTop: true });
          window.history.replaceState(null, "", "#dashboard");
          showToast(`Welcome back, ${user.fullName}!`, "success");
        } catch (err) {
          showFormErrors(loginForm, { phone: err.message || "Login failed." }, "login-err-");
          showToast(err.message || "Login failed.", "error");
        }
      });
    }

    if (authRegisterForm && Store) {
      authRegisterForm.addEventListener("submit", (event) => {
        event.preventDefault();
        clearFormErrors(authRegisterForm);
        const fd = new FormData(authRegisterForm);
        const values = {
          propertyType: String(fd.get("propertyType") || "apartment"),
          fullName: String(fd.get("fullName") || ""),
          phone: String(fd.get("phone") || ""),
          email: String(fd.get("email") || ""),
          role: String(fd.get("role") || "Resident"),
          buildingName: String(fd.get("buildingName") || ""),
          houseName: String(fd.get("propertyType") || "") === "house" ? String(fd.get("buildingName") || "") : "",
          block: String(fd.get("block") || ""),
          floor: String(fd.get("floor") || ""),
          unitNumber: String(fd.get("unitNumber") || ""),
          streetName: String(fd.get("streetName") || ""),
          residentialArea: String(fd.get("residentialArea") || ""),
          address: String(fd.get("address") || ""),
          locality: Store.DEFAULT_COMMUNITY,
          coordinatorName: String(fd.get("coordinatorName") || ""),
          coordinatorPhone: String(fd.get("coordinatorPhone") || ""),
          password: String(fd.get("password") || ""),
          confirmPassword: String(fd.get("confirmPassword") || "")
        };

        const errors = validateMemberInput(values);
        if (values.buildingName.trim().length < 2) {
          errors.buildingName = values.propertyType === "house"
            ? "Please enter your street or area name."
            : "Please enter your apartment or complex name.";
        }
        if (values.unitNumber.trim().length < 1) {
          errors.unitNumber = values.propertyType === "house"
            ? "Please enter your house or door number."
            : "Please enter your flat or floor number.";
        }
        if (values.password.length < 4) {
          errors.password = "Create a password or PIN with at least 4 characters.";
        }
        if (values.confirmPassword !== values.password) {
          errors.confirmPassword = "Passwords do not match.";
        }

        if (Object.keys(errors).length > 0) {
          const bad = showFormErrors(authRegisterForm, errors, "auth-err-");
          if (bad) bad.focus();
          showToast("Please complete the highlighted fields to register.", "error");
          return;
        }

        try {
          const user = Store.registerResidentAccount(values);
          authRegisterForm.reset();
          syncPropertyTypeLabels(authRegisterForm, {
            buildingLabel: authBuildingLabel,
            buildingInput: authBuildingName,
            unitLabel: authUnitLabel,
            unitInput: authUnitNumber,
            blockGroup: authBlockGroup,
            floorGroup: authFloorGroup,
            coordLabel: authCoordinatorLabel,
            coordPhoneLabel: authCoordinatorPhoneLabel
          });
          syncAuthChrome();
          refreshAll();
          prefillComplaintFormFromUser();
          setActiveView("dashboard", { scrollTop: true });
          window.history.replaceState(null, "", "#dashboard");
          showToast(`Welcome to Senjerimalai, ${user.fullName}!`, "success");
        } catch (err) {
          showFormErrors(authRegisterForm, { phone: err.message || "Could not register." }, "auth-err-");
          showToast(err.message || "Could not register resident.", "error");
        }
      });
    }

    if (btnLogout && Store) {
      btnLogout.addEventListener("click", () => {
        Store.logoutResident();
        syncAuthChrome();
        switchAuthTab("login");
        setActiveView("auth", { scrollTop: true });
        window.history.replaceState(null, "", "#auth");
        showToast("You have logged out of Connecta.", "info");
      });
    }
  }

  /* ---------------- Dashboard & Summary ---------------- */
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

  function renderDonutChart(donutEl, legendEl, segments, centerValue, centerLabel) {
    if (!donutEl) return;
    const total = segments.reduce((s, x) => s + x.value, 0) || 1;
    const r = 46;
    const circ = 2 * Math.PI * r;
    let offset = 0;
    const circles = segments
      .map((seg) => {
        const dash = (seg.value / total) * circ;
        const html = `<circle cx="64" cy="64" r="${r}" fill="none" stroke="${seg.color}" stroke-width="18" stroke-dasharray="${dash.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" />`;
        offset += dash;
        return html;
      })
      .join("");
    donutEl.innerHTML = `
      <svg viewBox="0 0 128 128" aria-hidden="true">
        <circle cx="64" cy="64" r="${r}" fill="none" stroke="#e2e8f0" stroke-width="18" />
        ${circles}
      </svg>
      <div class="donut-center">
        <strong>${escapeHtml(centerValue)}</strong>
        <span>${escapeHtml(centerLabel)}</span>
      </div>
    `;
    if (legendEl) {
      legendEl.innerHTML = segments
        .map(
          (seg) => `
            <div class="legend-item">
              <span class="legend-dot" style="background:${seg.color}"></span>
              <span><strong>${seg.value}</strong> ${escapeHtml(seg.label)} (${Math.round((seg.value / total) * 100)}%)</span>
            </div>
          `
        )
        .join("");
    }
  }

  function renderDashboard(allMembers = null, allComplaints = null) {
    if (!Store) return;
    const members = allMembers ?? Store.loadMembers();
    const complaints = allComplaints ?? Store.loadComplaints();
    const apartments = Store.loadApartments();
    const rentals = Store.loadRentals();
    const providers = Store.loadProviders();

    // Apartment Stats (3 Buildings x 10 Flats = 30 Total)
    const soldTotal = apartments.filter((f) => f.status === "Sold").length;
    const unsoldTotal = apartments.length - soldTotal;
    const bStats = [1, 2, 3].map((num) => {
      const bf = apartments.filter((f) => f.buildingNumber === num);
      const s = bf.filter((f) => f.status === "Sold").length;
      return { num, total: bf.length, sold: s, unsold: bf.length - s };
    });

    if (dashSoldCount) dashSoldCount.textContent = `${soldTotal} / ${apartments.length}`;
    if (dashSoldMeta) dashSoldMeta.textContent = `3 buildings • ${Math.round((soldTotal / Math.max(1, apartments.length)) * 100)}% sold`;
    if (dashVacantCount) dashVacantCount.textContent = String(unsoldTotal);
    if (dashVacantMeta) dashVacantMeta.textContent = bStats.map((b) => `B${b.num}: ${b.unsold}`).join(" • ") + " unsold";

    // Rental Stats (6 Houses)
    const rOccupied = rentals.filter((r) => r.status === "Occupied").length;
    const rAvail = rentals.length - rOccupied;
    if (dashRentalOccupied) dashRentalOccupied.textContent = `${rOccupied} / ${rentals.length}`;
    if (dashRentalMeta) dashRentalMeta.textContent = `${rOccupied} occupied • ${rAvail} available`;

    // Provider Stats (36 Quota Slots)
    const provFilled = providers.filter((p) => Boolean((p.name || "").trim() || (p.phone || "").trim())).length;
    if (dashProvidersTotal) dashProvidersTotal.textContent = `${provFilled} / ${providers.length}`;
    if (dashProvidersMeta) dashProvidersMeta.textContent = provFilled === 0 ? "Awaiting real admin entries" : `${provFilled} real contacts added`;

    // Charts
    renderDonutChart(
      chartAptDonut,
      chartAptLegend,
      [
        { label: "Sold Flats", value: soldTotal, color: "#4f46e5" },
        { label: "Unsold Flats", value: unsoldTotal, color: "#f59e0b" }
      ],
      `${Math.round((soldTotal / Math.max(1, apartments.length)) * 100)}%`,
      "Sold"
    );
    if (chartBuildingsBars) {
      chartBuildingsBars.innerHTML = bStats
        .map((b) => {
          const pct = Math.round((b.sold / Math.max(1, b.total)) * 100);
          return `
            <div class="bar-row">
              <div class="bar-meta">
                <span>Building ${b.num} (${b.sold} sold, ${b.unsold} unsold)</span>
                <span>${b.sold}/${b.total}</span>
              </div>
              <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
            </div>
          `;
        })
        .join("");
    }

    renderDonutChart(
      chartRentalDonut,
      chartRentalLegend,
      [
        { label: "Occupied", value: rOccupied, color: "#0d9488" },
        { label: "Available", value: rAvail, color: "#10b981" }
      ],
      `${rOccupied}/${rentals.length}`,
      "Occupied"
    );
    if (chartRentalStatusBars) {
      chartRentalStatusBars.innerHTML = [
        { label: "Occupied Rental Houses", count: rOccupied, total: rentals.length },
        { label: "Available Rental Houses", count: rAvail, total: rentals.length }
      ]
        .map((item) => {
          const pct = Math.round((item.count / Math.max(1, item.total)) * 100);
          return `
            <div class="bar-row">
              <div class="bar-meta"><span>${item.label}</span><span>${item.count} (${pct}%)</span></div>
              <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
            </div>
          `;
        })
        .join("");
    }

    if (chartProviderBars) {
      chartProviderBars.innerHTML = Store.PROVIDER_QUOTAS.map(([cat, quota]) => {
        const list = providers.filter((p) => p.category === cat);
        const filled = list.filter((p) => Boolean((p.name || "").trim() || (p.phone || "").trim())).length;
        const pct = Math.round((list.length / 10) * 100);
        return `
          <div class="bar-row">
            <div class="bar-meta">
              <span>${escapeHtml(cat)} (${filled} entered / ${list.length} slots)</span>
              <span>${quota} quota</span>
            </div>
            <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
          </div>
        `;
      }).join("");
    }

    const aptCount = members.filter((m) => m.propertyType !== "house").length;
    const houseCount = members.filter((m) => m.propertyType === "house").length;
    const volunteers = members.filter((m) =>
      ["Admin", "Volunteer", "Community Lead", "Apartment Owner", "Local Coordinator", "Emergency Contact"].includes(m.role)
    ).length;
    const withEmail = members.filter((m) => Boolean((m.email || "").trim())).length;

    if (dashTotalPlaceholder) dashTotalPlaceholder.textContent = String(members.length);
    if (dashApartmentsCount) dashApartmentsCount.textContent = String(aptCount);
    if (dashHousesCount) dashHousesCount.textContent = String(houseCount);
    if (dashVolunteersCount) dashVolunteersCount.textContent = String(volunteers);
    if (dashLocalitiesCount) dashLocalitiesCount.textContent = "1";
    if (dashEmailCount) dashEmailCount.textContent = String(withEmail);

    if (dashRecentList) {
      if (members.length === 0) {
        dashRecentList.innerHTML = '<p class="placeholder-note">No members registered yet.</p>';
      } else {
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
                    <div class="recent-item-meta">${escapeHtml(propertyLabel(m.propertyType))}${m.unitNumber ? ` • ${escapeHtml(m.unitNumber)}` : ""}</div>
                  </div>
                </div>
                <span class="role-badge">${escapeHtml(m.role || "Resident")}</span>
              </div>
            `
          )
          .join("");
      }
    }

    if (dashRecentComplaints) {
      if (complaints.length === 0) {
        dashRecentComplaints.innerHTML = '<p class="placeholder-note">No complaints reported yet.</p>';
      } else {
        dashRecentComplaints.innerHTML = complaints
          .slice(0, 4)
          .map(
            (c) => `
              <div class="recent-item">
                <div>
                  <div class="recent-item-name">${escapeHtml(c.ticketId)} &bull; ${escapeHtml(c.title)}</div>
                  <div class="recent-item-meta">${escapeHtml(c.category)} &bull; ${escapeHtml(propertyLabel(c.propertyType))}</div>
                </div>
                <span class="status-badge ${statusClass(c.status)}">${escapeHtml(c.status)}</span>
              </div>
            `
          )
          .join("");
      }
    }
  }

  function renderSummary(allMembers = null, allComplaints = null) {
    if (!Store) return;
    const members = allMembers ?? Store.loadMembers();
    const complaints = allComplaints ?? Store.loadComplaints();
    const total = members.length;

    if (summaryStatus) {
      summaryStatus.textContent = total === 0 ? "Empty" : total < 5 ? "Growing" : "Active";
    }
    if (summaryLastUpdated) {
      if (total === 0) {
        summaryLastUpdated.textContent = "No records saved yet.";
      } else {
        const latest = members.reduce((max, m) => Math.max(max, new Date(m.updatedAt || m.createdAt || 0).getTime()), 0);
        summaryLastUpdated.textContent = latest ? `Last updated ${new Date(latest).toLocaleString()}` : `${total} active records`;
      }
    }
    if (summaryCompleteness) {
      if (total === 0) {
        summaryCompleteness.textContent = "0%";
      } else {
        const scoreSum = members.reduce((sum, m) => {
          const filled = [m.email, m.buildingName, m.unitNumber, m.coordinatorName, m.skills].filter((v) => String(v || "").trim()).length;
          return sum + (3 + filled) / 8;
        }, 0);
        summaryCompleteness.textContent = `${Math.round((scoreSum / total) * 100)}%`;
      }
    }

    const resolvedCount = complaints.filter((c) => c.status === "Resolved").length;
    if (summaryResolutionRate && summaryResolutionMeta) {
      if (complaints.length === 0) {
        summaryResolutionRate.textContent = "0%";
        summaryResolutionMeta.textContent = "No complaints submitted yet.";
      } else {
        summaryResolutionRate.textContent = `${Math.round((resolvedCount / complaints.length) * 100)}%`;
        summaryResolutionMeta.textContent = `${resolvedCount} of ${complaints.length} complaints resolved`;
      }
    }

    const aptCount = members.filter((m) => m.propertyType !== "house").length;
    const houseCount = members.filter((m) => m.propertyType === "house").length;
    renderBarList(
      summaryPropertyBars,
      [
        ["Apartments", aptCount],
        ["Individual Houses", houseCount]
      ],
      total
    );

    const roleCounts = new Map();
    const bldgCounts = new Map();
    members.forEach((m) => {
      const role = m.role || "Resident";
      roleCounts.set(role, (roleCounts.get(role) || 0) + 1);
      const bldg = (m.buildingName || "Unspecified Building/Street").trim();
      bldgCounts.set(bldg, (bldgCounts.get(bldg) || 0) + 1);
    });
    const sortedRoles = Array.from(roleCounts.entries()).sort((a, b) => b[1] - a[1]);
    const sortedBuildings = Array.from(bldgCounts.entries()).sort((a, b) => b[1] - a[1]);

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
    renderBarList(summaryLocalityBars, sortedBuildings, total);

    const catCounts = new Map();
    complaints.forEach((c) => {
      catCounts.set(c.category, (catCounts.get(c.category) || 0) + 1);
    });
    renderBarList(
      summaryComplaintBars,
      Array.from(catCounts.entries()).sort((a, b) => b[1] - a[1]),
      complaints.length
    );

    if (storageStatusText && Store.getStorageInfo) {
      const info = Store.getStorageInfo();
      storageStatusText.textContent = info.available
        ? `Persistent localStorage active • ${info.recordCount} residents, ${info.complaintCount} complaints (${(info.bytesUsed / 1024).toFixed(2)} KB) with recovery backup.`
        : "Warning: Browser localStorage is unavailable. Export backups to avoid losing data.";
    }
  }

  /* ---------------- Community Directory ---------------- */
  function updateCounts(filteredCount = null, totalCount = null) {
    if (!Store) return;
    const total = totalCount ?? Store.loadMembers().length;
    if (dashTotalPlaceholder) dashTotalPlaceholder.textContent = String(total);
    if (directoryCountPill) {
      directoryCountPill.textContent =
        filteredCount !== null && filteredCount !== total
          ? `${filteredCount} of ${total} ${total === 1 ? "member" : "members"}`
          : `${total} ${total === 1 ? "member" : "members"}`;
    }
  }

  function getFilteredMembers(members) {
    const query = (searchInput?.value || "").trim().toLowerCase();
    const role = roleFilter?.value || "ALL";

    return members.filter((m) => {
      if (propertyFilter !== "ALL" && (m.propertyType || "apartment") !== propertyFilter) return false;
      if (role !== "ALL" && (m.role || "Resident") !== role) return false;
      if (!query) return true;
      const haystack = [
        m.fullName,
        m.phone,
        m.email,
        m.buildingName,
        m.houseName,
        m.block,
        m.floor,
        m.unitNumber,
        m.streetName,
        m.residentialArea,
        m.address,
        m.locality,
        m.coordinatorName,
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
    } else if (mode === "unit") {
      list.sort(
        (a, b) =>
          (a.buildingName || "").localeCompare(b.buildingName || "") ||
          (a.unitNumber || "").localeCompare(b.unitNumber || "")
      );
    } else {
      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }
    return list;
  }

  function renderMemberCard(m) {
    const admin = Store.isAdmin();
    const updatedLabel = formatDateShort(m.updatedAt);
    const unitTitle = m.propertyType === "house" ? "House / Door" : "Flat No.";
    const buildingTitle = m.propertyType === "house" ? "House Name" : "Apartment";
    const coordTitle = m.propertyType === "house" ? "Coordinator" : "Apt Owner";
    const blockFloor = [m.block, m.floor].filter(Boolean).join(", ");
    const streetArea = [m.streetName, m.residentialArea].filter(Boolean).join(", ");

    // STRICT PRIVACY: Never expose owner/resident personal phone numbers or call buttons to non-admins!
    const phoneDisplay = admin ? escapeHtml(maskPhone(m.phone)) : "Hidden (Private)";
    const emailDisplay = admin && m.email ? `<div><dt>Email</dt><dd>${escapeHtml(maskEmail(m.email))}</dd></div>` : "";
    const coordDisplay = m.coordinatorName
      ? `<div><dt>${coordTitle}</dt><dd>${escapeHtml(m.coordinatorName)}</dd></div>`
      : "";

    return `
      <article class="card member-card${m.id === lastAddedId ? " is-new" : ""}" data-id="${escapeHtml(m.id)}">
        <div class="member-card-head">
          <div class="avatar" aria-hidden="true">${escapeHtml(getInitials(m.fullName))}</div>
          <div>
            <h3 class="member-name">${escapeHtml(m.fullName)}</h3>
            <span class="type-badge${m.propertyType === "house" ? " is-house" : ""}">${escapeHtml(propertyLabel(m.propertyType))}</span>
            <span class="role-badge">${escapeHtml(m.role || "Resident")}</span>
          </div>
        </div>
        <dl class="member-details">
          <div><dt>Phone</dt><dd>${phoneDisplay}</dd></div>
          ${m.buildingName || m.houseName ? `<div><dt>${buildingTitle}</dt><dd>${escapeHtml(m.buildingName || m.houseName)}</dd></div>` : ""}
          ${blockFloor ? `<div><dt>Block / Floor</dt><dd>${escapeHtml(blockFloor)}</dd></div>` : ""}
          ${m.unitNumber ? `<div><dt>${unitTitle}</dt><dd>${escapeHtml(m.unitNumber)}</dd></div>` : ""}
          ${streetArea ? `<div><dt>Street / Area</dt><dd>${escapeHtml(streetArea)}</dd></div>` : ""}
          ${emailDisplay}
          <div><dt>Address</dt><dd>${escapeHtml(m.address)}</dd></div>
          ${coordDisplay}
          ${m.skills ? `<div><dt>Skills</dt><dd>${escapeHtml(m.skills)}</dd></div>` : ""}
          ${m.notes ? `<div><dt>Notes</dt><dd>${escapeHtml(m.notes)}</dd></div>` : ""}
        </dl>
        <div class="member-card-actions">
          ${admin ? `<button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${escapeHtml(m.id)}">Edit</button>
          <button type="button" class="btn btn-danger-outline btn-sm" data-action="delete" data-id="${escapeHtml(m.id)}">Delete</button>` : '<span class="unit-private-note">View-only • Personal phone hidden</span>'}
          ${updatedLabel ? `<span class="card-meta-time">Updated ${escapeHtml(updatedLabel)}</span>` : ""}
        </div>
      </article>
    `;
  }

  function renderApartmentsAndRentals() {
    if (!Store) return;
    const admin = Store.isAdmin();
    const flats = Store.loadApartments();
    const rentals = Store.loadRentals();

    if (segCountApt30) segCountApt30.textContent = String(flats.length);
    if (segCountRental6) segCountRental6.textContent = String(rentals.length);

    if (buildingFilterPills) {
      const bButtons = buildingFilterPills.querySelectorAll("[data-bldg-filter]");
      bButtons.forEach((btn) => {
        const bf = btn.dataset.bldgFilter;
        btn.classList.toggle("is-active", bf === buildingFilter);
        if (bf === "ALL") {
          btn.textContent = `All (${flats.length})`;
        } else {
          const bFlats = flats.filter((f) => String(f.buildingNumber) === bf);
          const s = bFlats.filter((f) => f.status === "Sold").length;
          btn.textContent = `Building ${bf} (${s}/${bFlats.length})`;
        }
      });
    }

    const soldAll = flats.filter((f) => f.status === "Sold").length;
    if (aptSummaryInline) aptSummaryInline.textContent = `${soldAll} Sold • ${flats.length - soldAll} Unsold`;

    if (apartmentsGrid) {
      const filteredFlats =
        buildingFilter === "ALL" ? flats : flats.filter((f) => String(f.buildingNumber) === buildingFilter);
      apartmentsGrid.innerHTML = filteredFlats
        .map((f) => {
          const sold = f.status === "Sold";
          const ownerLine = sold
            ? f.ownerName
              ? `<div class="unit-owner">${escapeHtml(f.ownerName)}</div>`
              : '<div class="unit-pending">Sold — Owner details awaiting admin entry</div>'
            : '<div class="unit-pending">Available for sale</div>';
          return `
            <article class="unit-card ${sold ? "is-sold" : "is-unsold"}">
              <div class="unit-head">
                <span class="unit-num">${escapeHtml(f.flatNumber)}</span>
                <span class="status-badge status-${escapeHtml(f.status)}">${escapeHtml(f.status)}</span>
              </div>
              <div class="unit-meta">${escapeHtml(f.buildingName)} &bull; ${escapeHtml(f.floor)}</div>
              ${ownerLine}
              ${admin && sold && f.ownerPhone ? `<div class="unit-private-note">Admin view phone: ${escapeHtml(maskPhone(f.ownerPhone))}</div>` : sold ? '<div class="unit-private-note">Owner phone kept private</div>' : ""}
              ${f.notes ? `<div class="unit-meta">${escapeHtml(f.notes)}</div>` : ""}
              ${admin ? `<div class="card-actions"><button type="button" class="btn btn-secondary btn-sm" data-apt-edit="${escapeHtml(f.id)}">Edit Flat / Owner</button></div>` : ""}
            </article>
          `;
        })
        .join("");
    }

    const occCount = rentals.filter((r) => r.status === "Occupied").length;
    if (rentalSummaryInline) rentalSummaryInline.textContent = `${occCount} Occupied • ${rentals.length - occCount} Available`;

    if (rentalsGrid) {
      rentalsGrid.innerHTML = rentals
        .map((r) => {
          const occ = r.status === "Occupied";
          const famLine = occ
            ? r.familyName
              ? `<div class="unit-owner">${escapeHtml(r.familyName)}${r.membersCount ? ` (${escapeHtml(r.membersCount)} members)` : ""}</div>`
              : '<div class="unit-pending">Occupied — Family details awaiting admin entry</div>'
            : '<div class="unit-pending">Available for rent</div>';
          return `
            <article class="unit-card ${occ ? "is-occupied" : "is-available"}">
              <div class="unit-head">
                <span class="unit-num">${escapeHtml(r.houseNumber)}</span>
                <span class="status-badge status-${escapeHtml(r.status)}">${escapeHtml(r.status)}</span>
              </div>
              <div class="unit-meta">Rental Building &bull; ${escapeHtml(r.floor)}</div>
              ${famLine}
              ${occ && r.leaseStart ? `<div class="unit-meta">Since: ${escapeHtml(r.leaseStart)}</div>` : ""}
              ${admin && occ && r.phone ? `<div class="unit-private-note">Admin view phone: ${escapeHtml(maskPhone(r.phone))}</div>` : occ ? '<div class="unit-private-note">Resident phone kept private</div>' : ""}
              ${r.notes ? `<div class="unit-meta">${escapeHtml(r.notes)}</div>` : ""}
              ${admin ? `<div class="card-actions"><button type="button" class="btn btn-secondary btn-sm" data-rnt-edit="${escapeHtml(r.id)}">Edit House / Family</button></div>` : ""}
            </article>
          `;
        })
        .join("");
    }
  }

  function renderDirectory() {
    if (!Store || !directoryCards || !directoryTableBody || !directoryEmpty || !directoryTableWrap) return;
    renderApartmentsAndRentals();
    const admin = Store.isAdmin();

    const allMembers = Store.loadMembers();
    const aptCount = allMembers.filter((m) => m.propertyType !== "house").length;
    const houseCount = allMembers.filter((m) => m.propertyType === "house").length;
    if (segCountAll) segCountAll.textContent = String(allMembers.length);
    if (segCountApartment) segCountApartment.textContent = String(aptCount);
    if (segCountHouse) segCountHouse.textContent = String(houseCount);

    const showingApts30 = propertyFilter === "apartments30";
    const showingRentals6 = propertyFilter === "rentals6";
    const showingMembers = !showingApts30 && !showingRentals6;

    if (apartmentsSection) apartmentsSection.hidden = !showingApts30;
    if (rentalsSection) rentalsSection.hidden = !showingRentals6;
    if (membersToolbar) membersToolbar.hidden = !showingMembers;
    if (dirLayoutToggle) dirLayoutToggle.hidden = !showingMembers;

    if (!showingMembers) {
      directoryEmpty.hidden = true;
      if (directoryNoResults) directoryNoResults.hidden = true;
      directoryCards.hidden = true;
      directoryTableWrap.hidden = true;
      if (directoryCountPill) {
        directoryCountPill.textContent = showingApts30 ? "30 flats" : "6 houses";
      }
      return;
    }

    const members = sortMembers(getFilteredMembers(allMembers));
    updateCounts(members.length, allMembers.length);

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
            ? `No Senjerimalai members matched "${q}". Try a different keyword or reset filters.`
            : "No members match the selected property type or role filter.";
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
        let key;
        if (groupBy === "role") key = m.role || "Resident";
        else if (groupBy === "propertyType") key = propertyLabel(m.propertyType);
        else key = m.buildingName || "Senjerimalai – General";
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
              <div class="directory-grid">${items.map(renderMemberCard).join("")}</div>
            </div>
          `;
        })
        .join("");
    } else {
      directoryCards.classList.add("directory-grid");
      directoryCards.innerHTML = members.map(renderMemberCard).join("");
    }

    directoryTableBody.innerHTML = members
      .map((m) => {
        return `
          <tr class="${m.id === lastAddedId ? "is-new" : ""}" data-id="${escapeHtml(m.id)}">
            <td><strong>${escapeHtml(m.fullName)}</strong></td>
            <td>
              <span class="type-badge${m.propertyType === "house" ? " is-house" : ""}">${escapeHtml(propertyLabel(m.propertyType))}</span>
              <div>${escapeHtml([m.buildingName || m.houseName, m.unitNumber].filter(Boolean).join(" • ") || "—")}</div>
            </td>
            <td><span class="role-badge">${escapeHtml(m.role || "Resident")}</span></td>
            <td>${admin ? escapeHtml(maskPhone(m.phone)) : "Hidden"}</td>
            <td>${escapeHtml(m.coordinatorName || "—")}</td>
            <td>${escapeHtml(m.address)}</td>
            <td>
              <div class="row-actions">
                ${admin ? `<button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${escapeHtml(m.id)}">Edit</button>
                <button type="button" class="btn btn-danger-outline btn-sm" data-action="delete" data-id="${escapeHtml(m.id)}">Delete</button>` : '<span class="unit-private-note">View-only</span>'}
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  /* ---------------- Complaints & Tracking (Steps 6, 7, 8, 10) ---------------- */
  function prefillComplaintFormFromUser() {
    if (!complaintForm || !Store) return;
    const user = Store.getCurrentResident();
    if (!user) return;
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el && val) el.value = val;
    };
    set("cmpPropertyType", user.propertyType || "apartment");
    set("cmpUnitNumber", user.unitNumber || "");
    set("cmpAddress", [user.buildingName, user.address].filter(Boolean).join(", "));
    set("cmpCoordinatorName", user.coordinatorName || "");
    set("cmpCoordinatorPhone", user.coordinatorPhone || "");
  }

  function renderComplaints() {
    if (!Store || !complaintsList || !complaintsEmpty) return;
    const all = Store.loadComplaints();
    const aptCount = all.filter((c) => c.propertyType !== "house").length;
    const houseCount = all.filter((c) => c.propertyType === "house").length;
    if (cmpCountAll) cmpCountAll.textContent = String(all.length);
    if (cmpCountApartment) cmpCountApartment.textContent = String(aptCount);
    if (cmpCountHouse) cmpCountHouse.textContent = String(houseCount);

    const q = (cmpSearchInput?.value || "").trim().toLowerCase();
    const cat = cmpCategoryFilter?.value || "ALL";
    const statusMode = cmpStatusFilter?.value || "OPEN";

    const filtered = all.filter((c) => {
      if (complaintPropFilter !== "ALL" && c.propertyType !== complaintPropFilter) return false;
      if (cat !== "ALL" && c.category !== cat) return false;
      if (statusMode === "OPEN" && c.status === "Resolved") return false;
      if (statusMode !== "ALL" && statusMode !== "OPEN" && c.status !== statusMode) return false;
      if (!q) return true;
      return [c.ticketId, c.title, c.description, c.category, c.unitNumber, c.address, c.assignedProviderName, c.coordinatorName, c.residentName]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });

    if (complaintsCountPill) {
      complaintsCountPill.textContent = `${filtered.length} ${filtered.length === 1 ? "issue" : "issues"}`;
    }

    if (filtered.length === 0) {
      complaintsEmpty.hidden = false;
      complaintsList.hidden = true;
      complaintsList.innerHTML = "";
      return;
    }

    complaintsEmpty.hidden = true;
    complaintsList.hidden = false;

    const statuses = Store.COMPLAINT_STATUSES;
    complaintsList.innerHTML = filtered
      .map((c) => {
        const curIdx = Math.max(0, statuses.indexOf(c.status));
        const provHref = sanitizeTelHref(c.assignedProviderPhone);
        const stepsHtml = statuses
          .map((st, idx) => {
            const cls = idx < curIdx || c.status === "Resolved" ? "is-done" : idx === curIdx ? "is-current" : "";
            const marker = idx < curIdx || c.status === "Resolved" ? "✓" : String(idx + 1);
            const shortLabel = st.replace("Provider Contacted", "Provider").replace("Owner Notified", "Notified");
            return `
              <div class="step-item ${cls}">
                <span class="step-dot">${marker}</span>
                <span>${escapeHtml(shortLabel)}</span>
              </div>
            `;
          })
          .join("");

        const historyHtml = (c.history || [])
          .map(
            (h) => `<li><strong>${escapeHtml(h.status)}</strong> (${escapeHtml(formatDateTime(h.at))}) — ${escapeHtml(h.note)}</li>`
          )
          .join("");

        return `
          <article class="card complaint-card${c.status === "Resolved" ? " is-resolved" : ""}${c.priority === "Urgent" ? " is-urgent" : ""}" data-id="${escapeHtml(c.id)}">
            <div class="complaint-head">
              <div>
                <div class="complaint-badges">
                  <span class="ticket-code">${escapeHtml(c.ticketId)}</span>
                  <span class="type-badge${c.propertyType === "house" ? " is-house" : ""}">${escapeHtml(propertyLabel(c.propertyType))}</span>
                  <span class="role-badge">${escapeHtml(c.category)}</span>
                  <span class="priority-badge priority-${escapeHtml(c.priority)}">${escapeHtml(c.priority)}</span>
                </div>
                <h3 class="complaint-title">${escapeHtml(c.title)}</h3>
              </div>
              <span class="status-badge ${statusClass(c.status)}">${escapeHtml(c.status)}</span>
            </div>

            <p class="complaint-desc">${escapeHtml(c.description)}</p>

            <div class="stepper" aria-label="Complaint progress">${stepsHtml}</div>

            <div class="complaint-meta-grid">
              <div><strong>Location</strong>${escapeHtml(c.unitNumber ? `${c.unitNumber} • ` : "")}${escapeHtml(c.address)}</div>
              <div><strong>Reported By</strong>${escapeHtml(c.residentName)} &bull; ${escapeHtml(formatDateTime(c.createdAt))}</div>
              <div><strong>Owner / Coordinator</strong>${escapeHtml(c.coordinatorName)} (Phone hidden)</div>
              <div><strong>Service Provider</strong>${escapeHtml(c.assignedProviderName ? `${c.assignedProviderName}${c.assignedProviderPhone ? ` (${c.assignedProviderPhone})` : ""}` : "Not assigned yet")}</div>
            </div>

            ${c.resolutionNote ? `<p class="complaint-desc"><strong>Resolution:</strong> ${escapeHtml(c.resolutionNote)}</p>` : ""}

            ${Array.isArray(c.photos) && c.photos.length > 0
              ? `<div class="complaint-photos">${c.photos
                  .map(
                    (src, idx) =>
                      `<button type="button" class="complaint-photo-btn" data-photo-src="${escapeHtml(src)}" aria-label="View photo ${idx + 1}"><img src="${escapeHtml(src)}" alt="Issue photo ${idx + 1}"></button>`
                  )
                  .join("")}</div>`
              : ""}

            <div class="member-card-actions">
              <button type="button" class="btn btn-primary btn-sm" data-cmp-action="manage" data-id="${escapeHtml(c.id)}">Assign Provider / Update</button>
              <button type="button" class="btn btn-secondary btn-sm" data-cmp-action="notify" data-id="${escapeHtml(c.id)}">Notify Owner</button>
              ${provHref ? `<a href="${escapeHtml(provHref)}" class="btn btn-call btn-sm">Call Provider</a>` : ""}
              ${Store.isAdmin() ? `<button type="button" class="btn btn-danger-outline btn-sm" data-cmp-action="delete" data-id="${escapeHtml(c.id)}">Delete</button>` : ""}
            </div>

            <details class="timeline-box">
              <summary>Tracking Timeline (${(c.history || []).length} updates)</summary>
              <ul class="timeline-list">${historyHtml}</ul>
            </details>
          </article>
        `;
      })
      .join("");
  }

  function setComplaintFormOpen(open) {
    if (!complaintFormCard) return;
    complaintFormCard.hidden = !open;
    if (open) {
      prefillComplaintFormFromUser();
      const titleInput = document.getElementById("cmpTitle");
      if (titleInput) titleInput.focus();
    }
  }

  function openComplaintUpdateModal(id) {
    if (!Store || !complaintUpdateModal || !complaintUpdateForm) return;
    const c = Store.getComplaintById(id);
    if (!c) return;

    complaintUpdateForm.querySelector("#cmpUpdateId").value = c.id;
    if (cmpUpdateSubtitle) {
      cmpUpdateSubtitle.textContent = `${c.ticketId} • ${c.title} (${c.category})`;
    }
    if (cmpAssignProvider) {
      const providers = Store.loadProviders();
      const matched = providers.filter((p) => p.category === c.category);
      const others = providers.filter((p) => p.category !== c.category);
      const makeOpt = (p) => {
        const label = p.name || `${p.category} Member ${p.slotIndex || ""}`.trim();
        const phoneTxt = p.phone || "No phone entered yet";
        return `<option value="${escapeHtml(p.id)}"${p.id === c.assignedProviderId ? " selected" : ""}>${escapeHtml(label)} (${escapeHtml(p.category)} • ${escapeHtml(phoneTxt)})</option>`;
      };
      cmpAssignProvider.innerHTML =
        '<option value="">— Keep / Select a service provider —</option>' +
        (matched.length ? `<optgroup label="Recommended for ${escapeHtml(c.category)}">${matched.map(makeOpt).join("")}</optgroup>` : "") +
        (others.length ? `<optgroup label="Other Local Providers">${others.map(makeOpt).join("")}</optgroup>` : "");
    }
    if (cmpUpdateStatus) cmpUpdateStatus.value = c.status;
    if (cmpUpdateNote) cmpUpdateNote.value = "";
    complaintUpdateModal.hidden = false;
  }

  /* ---------------- Contacts, Service Providers & Emergency 112 ---------------- */
  function buildEmergencyHtml() {
    return Store.EMERGENCY_NUMBERS.map(
      (e) => `
        <a href="tel:${escapeHtml(e.phone)}" class="emergency-card${e.primary ? " is-primary" : ""}">
          <span class="emergency-card-num">${escapeHtml(e.phone)}</span>
          <strong>${escapeHtml(e.name)}</strong>
          <span class="emergency-card-desc">${escapeHtml(e.desc)}</span>
        </a>
      `
    ).join("");
  }

  function renderEmergencyGrid() {
    if (!Store) return;
    const html = buildEmergencyHtml();
    if (emergencyGrid) emergencyGrid.innerHTML = html;
    if (helpEmergencyGrid) helpEmergencyGrid.innerHTML = html;
  }

  function getOwnersAndCoordinatorsList() {
    const members = Store.loadMembers();
    const map = new Map();

    members.forEach((m) => {
      if (["Admin", "Apartment Owner", "Local Coordinator", "Community Lead", "Emergency Contact"].includes(m.role)) {
        const key = `${m.fullName}|${m.phone}`;
        if (!map.has(key)) {
          map.set(key, {
            name: m.fullName,
            role: m.role,
            phone: m.phone,
            detail: [propertyLabel(m.propertyType), m.buildingName || m.houseName, m.unitNumber].filter(Boolean).join(" • ")
          });
        }
      }
      if (m.coordinatorName && m.coordinatorPhone) {
        const key = `${m.coordinatorName}|${m.coordinatorPhone}`;
        if (!map.has(key)) {
          map.set(key, {
            name: m.coordinatorName,
            role: m.propertyType === "house" ? "Local Coordinator" : "Apartment Owner",
            phone: m.coordinatorPhone,
            detail: [propertyLabel(m.propertyType), m.buildingName || m.houseName || "Senjerimalai"].filter(Boolean).join(" • ")
          });
        }
      }
    });
    return Array.from(map.values());
  }

  function renderOwnerCardsHtml(list) {
    if (list.length === 0) {
      return '<p class="placeholder-note">No apartment owners or local coordinators listed yet. Register them or enter owner details on a resident profile.</p>';
    }
    return list
      .map((item) => {
        const href = sanitizeTelHref(item.phone);
        return `
          <div class="contact-card">
            <div class="contact-card-head">
              <h4>${escapeHtml(item.name)}</h4>
              <span class="role-badge">${escapeHtml(item.role)}</span>
            </div>
            <div class="contact-meta">${escapeHtml(item.detail)}</div>
            <div class="contact-meta"><strong>${escapeHtml(maskPhone(item.phone))}</strong></div>
            <div class="card-actions">
              ${href ? `<a href="${escapeHtml(href)}" class="btn btn-call btn-sm">Call Now</a>` : ""}
            </div>
          </div>
        `;
      })
      .join("");
  }

  const CATEGORY_ICONS = {
    Plumbing: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.3 2.3-2-2 2.3-2.3z"/></svg>',
    Electrical: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    "Water Supply": '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2.7l5.7 5.7a8 8 0 1 1-11.4 0z"/></svg>',
    Cleaning: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l1.9 5.8H20l-4.9 3.6 1.9 5.8L12 14.6 7 18.2l1.9-5.8L4 8.8h6.1z"/></svg>',
    Security: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l8 4v6c0 5-3.4 9.7-8 11-4.6-1.3-8-6-8-11V6l8-4z"/></svg>',
    Carpentry: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21l9-9M12.5 5.5l6 6M15 3l6 6-3 3-6-6z"/></svg>',
    Maintenance: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1z"/></svg>'
  };

  function renderStars(rating, isDemoRating = false, reviewCount = 0) {
    if (rating === null || rating === undefined || rating === "" || !Number.isFinite(Number(rating))) {
      return '<div class="rating-row"><span class="rating-text">Not rated yet</span></div>';
    }
    const val = Math.min(5, Math.max(0, Number(rating)));
    const full = Math.round(val);
    const stars = "★".repeat(full) + "☆".repeat(Math.max(0, 5 - full));
    const revSuffix = reviewCount ? ` (${reviewCount} ${isDemoRating ? "demo" : "reviews"})` : "";
    return `<div class="rating-row"><span class="stars-display" aria-label="${val} out of 5 stars">${stars}</span><span class="rating-text">${val.toFixed(1)} / 5${escapeHtml(revSuffix)}</span>${isDemoRating ? '<span class="demo-tag">Demo Rating</span>' : ""}</div>`;
  }

  function availabilityBadgeClass(status) {
    const s = String(status || "").toLowerCase();
    if (s.includes("24/7")) return "is-duty";
    if (s.includes("appointment")) return "is-appt";
    if (s.includes("unavailable")) return "is-off";
    return "";
  }

  function renderProviderCard(p, showAdminActions = false) {
    const filled = Boolean((p.name || "").trim() || (p.phone || "").trim());
    const href = sanitizeTelHref(p.phone);
    const displayName = p.name || `${p.category} Member ${p.slotIndex || ""}`.trim();
    const availStatus = p.availabilityStatus || (filled ? "Available Today" : "Not Set");
    return `
      <div class="contact-card provider-card${filled ? "" : " slot-pending"}" data-id="${escapeHtml(p.id)}">
        <div class="contact-card-head">
          <div>
            <h4>${escapeHtml(displayName)}</h4>
            <div class="provider-badges">
              <span class="role-badge">${escapeHtml(p.category)}</span>
              <span class="avail-badge ${availabilityBadgeClass(availStatus)}">${escapeHtml(availStatus)}</span>
              ${p.isDemo ? '<span class="demo-tag">Demo</span>' : ""}
            </div>
          </div>
          ${filled ? "" : '<span class="slot-tag">Awaiting Admin</span>'}
        </div>
        ${renderStars(p.rating, Boolean(p.isDemoRating), Number(p.reviewCount || 0))}
        <div class="contact-meta"><strong>${escapeHtml(p.contactPerson || "Contact")}</strong> &bull; ${escapeHtml(p.availability || "Timing not set")}</div>
        ${filled && p.phone ? `<div class="provider-phone-box"><span>${escapeHtml(p.phone)}</span>${p.isDemo ? '<span class="demo-tag">Demo No.</span>' : ""}</div>` : '<div class="contact-meta">No phone number entered yet.</div>'}
        ${p.review ? `<div class="review-box">"${escapeHtml(p.review)}"<span class="review-label">${p.isDemoRating ? "Sample demo review — will update with real resident feedback" : "Resident review"}</span></div>` : ""}
        <div class="card-actions">
          ${href ? `<a href="${escapeHtml(href)}" class="btn btn-call btn-sm provider-call-btn">Call Now (${escapeHtml(p.phone)})</a>` : ""}
          ${showAdminActions ? `<button type="button" class="btn btn-secondary btn-sm" data-prov-action="edit" data-id="${escapeHtml(p.id)}">${filled ? "Edit" : "Enter Details"}</button>
          <button type="button" class="btn btn-danger-outline btn-sm" data-prov-action="delete" data-id="${escapeHtml(p.id)}">Delete</button>` : ""}
        </div>
      </div>
    `;
  }

  function renderCategoryCards(allProviders) {
    if (!providerCategoryCards) return;
    providerCategoryCards.innerHTML = Store.PROVIDER_QUOTAS.map(([cat]) => {
      const list = allProviders.filter((p) => p.category === cat);
      const rated = list.filter((p) => p.rating != null && Number.isFinite(Number(p.rating)));
      const avg = rated.length
        ? (rated.reduce((s, x) => s + Number(x.rating), 0) / rated.length).toFixed(1)
        : null;
      const avail = list.filter((p) => !String(p.availabilityStatus || "").toLowerCase().includes("unavailable")).length;
      const hasDemo = list.some((p) => p.isDemoRating);
      return `
        <button type="button" class="service-cat-card" data-open-cat="${escapeHtml(cat)}">
          <div class="service-cat-top">
            <span class="service-cat-icon" aria-hidden="true">${CATEGORY_ICONS[cat] || CATEGORY_ICONS.Maintenance}</span>
            <span class="service-cat-count">${list.length} ${list.length === 1 ? "provider" : "providers"}</span>
          </div>
          <h4>${escapeHtml(cat)}</h4>
          ${avg ? `<div class="rating-row"><span class="stars-display">★</span><span class="rating-text">${avg} / 5 avg</span>${hasDemo ? '<span class="demo-tag">Demo</span>' : ""}</div>` : '<div class="rating-text">No ratings yet</div>'}
          <div class="service-cat-meta">${avail} available &bull; Senjerimalai</div>
          <span class="service-cat-cta">View ${list.length} &amp; Call &rarr;</span>
        </button>
      `;
    }).join("");
  }

  function renderContacts() {
    if (!Store) return;
    renderEmergencyGrid();
    const admin = Store.isAdmin();
    const allProviders = Store.loadProviders();

    renderCategoryCards(allProviders);

    if (callCategorySection && callProvidersSection) {
      const showingDetail = Boolean(activeCallCategory);
      callCategorySection.hidden = showingDetail;
      callProvidersSection.hidden = !showingDetail;

      if (showingDetail) {
        const isAll = activeCallCategory === "ALL";
        const shown = isAll ? allProviders : allProviders.filter((p) => p.category === activeCallCategory);
        if (callDetailTitle) callDetailTitle.textContent = isAll ? "All Service Providers" : `${activeCallCategory} Providers`;
        if (callDetailSubtitle) {
          callDetailSubtitle.textContent = `${shown.length} ${shown.length === 1 ? "provider" : "providers"} available — choose one to call directly (demo numbers start with 0).`;
        }
        if (providerCategoryFilter) providerCategoryFilter.value = activeCallCategory;
        if (callQuickPills) {
          callQuickPills.innerHTML = Store.PROVIDER_QUOTAS.map(([cat]) => {
            const cnt = allProviders.filter((p) => p.category === cat).length;
            return `<button type="button" class="segment-btn${activeCallCategory === cat ? " is-active" : ""}" data-open-cat="${escapeHtml(cat)}">${escapeHtml(cat)} <span class="seg-count">${cnt}</span></button>`;
          }).join("");
        }
        if (providersList) {
          providersList.innerHTML = shown.length
            ? shown.map((p) => renderProviderCard(p, admin)).join("")
            : '<p class="placeholder-note">No service providers in this category yet.</p>';
        }
      }
    }

    // STRICT PRIVACY: NO owner/coordinator/resident personal phone numbers or call buttons in Call Portal or Help!
    if (ownersContactsList) ownersContactsList.innerHTML = "";
    if (helpOwnersList) {
      const owners = getOwnersAndCoordinatorsList();
      helpOwnersList.innerHTML = owners.length
        ? owners
            .map(
              (item) => `
                <div class="contact-card">
                  <div class="contact-card-head">
                    <h4>${escapeHtml(item.name)}</h4>
                    <span class="role-badge">${escapeHtml(item.role)}</span>
                  </div>
                  <div class="contact-meta">${escapeHtml(item.detail)}</div>
                  <div class="unit-private-note">Phone hidden — notify via Issues portal</div>
                </div>
              `
            )
            .join("")
        : '<p class="placeholder-note">Use the Issues portal to notify apartment owners or local coordinators privately.</p>';
    }

    if (helpProvidersList) {
      helpProvidersList.innerHTML = Store.PROVIDER_QUOTAS.map(([cat]) => {
        const list = allProviders.filter((p) => p.category === cat);
        const rated = list.filter((p) => p.rating != null);
        const avg = rated.length ? `${(rated.reduce((s, x) => s + Number(x.rating), 0) / rated.length).toFixed(1)} ★` : "Not rated";
        return `
          <div class="contact-card">
            <div class="contact-card-head">
              <h4>${escapeHtml(cat)}</h4>
              <span class="role-badge">${list.length} providers</span>
            </div>
            <div class="contact-meta">Average: ${escapeHtml(avg)} (Demo ratings)</div>
            <div class="card-actions">
              <button type="button" class="btn btn-primary btn-sm" data-help-cat="${escapeHtml(cat)}">View &amp; Call ${escapeHtml(cat)}</button>
            </div>
          </div>
        `;
      }).join("");
    }
  }

  function openProviderModal(provider = null) {
    if (!Store.isAdmin()) {
      showToast("Only admins can add or edit service providers.", "error");
      return;
    }
    if (!providerModal || !providerForm) return;
    clearFormErrors(providerForm);
    if (providerModalTitle) {
      providerModalTitle.textContent = provider ? `Edit ${provider.category} Provider` : "Add Service Provider";
    }
    providerForm.querySelector("#provId").value = provider?.id || "";
    providerForm.querySelector("#provName").value = provider?.name || "";
    providerForm.querySelector("#provCategory").value = provider?.category || (activeCallCategory && activeCallCategory !== "ALL" ? activeCallCategory : "Plumbing");
    providerForm.querySelector("#provContactPerson").value = provider?.contactPerson || "";
    providerForm.querySelector("#provPhone").value = provider?.phone || "";
    providerForm.querySelector("#provRating").value = provider?.rating != null ? String(provider.rating) : "";
    providerForm.querySelector("#provAvailabilityStatus").value = provider?.availabilityStatus || "Available Today";
    providerForm.querySelector("#provAvailability").value = provider?.availability || "";
    providerForm.querySelector("#provReview").value = provider?.review || "";
    providerForm.querySelector("#provArea").value = provider?.area || "Senjerimalai, Coimbatore";
    providerForm.querySelector("#provNotes").value = provider?.notes || "";
    providerModal.hidden = false;
    providerForm.querySelector("#provName").focus();
  }

  function openApartmentModal(flatId) {
    if (!Store.isAdmin()) {
      showToast("Only admins can edit apartment records.", "error");
      return;
    }
    if (!apartmentModal || !apartmentForm) return;
    const flat = Store.loadApartments().find((f) => f.id === flatId);
    if (!flat) return;
    apartmentForm.querySelector("#aptId").value = flat.id;
    apartmentForm.querySelector("#aptFlatNumber").value = flat.flatNumber;
    apartmentForm.querySelector("#aptFloor").value = flat.floor;
    apartmentForm.querySelector("#aptStatus").value = flat.status;
    apartmentForm.querySelector("#aptOwnerName").value = flat.ownerName || "";
    apartmentForm.querySelector("#aptOwnerPhone").value = flat.ownerPhone || "";
    apartmentForm.querySelector("#aptOwnerEmail").value = flat.ownerEmail || "";
    apartmentForm.querySelector("#aptNotes").value = flat.notes || "";
    apartmentModal.hidden = false;
    apartmentForm.querySelector("#aptOwnerName").focus();
  }

  function openRentalModal(rentalId) {
    if (!Store.isAdmin()) {
      showToast("Only admins can edit rental house records.", "error");
      return;
    }
    if (!rentalModal || !rentalForm) return;
    const house = Store.loadRentals().find((r) => r.id === rentalId);
    if (!house) return;
    rentalForm.querySelector("#rntId").value = house.id;
    rentalForm.querySelector("#rntHouseNumber").value = house.houseNumber;
    rentalForm.querySelector("#rntFloor").value = house.floor;
    rentalForm.querySelector("#rntStatus").value = house.status;
    rentalForm.querySelector("#rntFamilyName").value = house.familyName || "";
    rentalForm.querySelector("#rntMembersCount").value = house.membersCount || "";
    rentalForm.querySelector("#rntPhone").value = house.phone || "";
    rentalForm.querySelector("#rntLeaseStart").value = house.leaseStart || "";
    rentalForm.querySelector("#rntMonthlyRent").value = house.monthlyRent || "";
    rentalForm.querySelector("#rntNotes").value = house.notes || "";
    rentalModal.hidden = false;
    rentalForm.querySelector("#rntFamilyName").focus();
  }

  /* ---------------- Announcements & Notifications ---------------- */
  function renderAlerts() {
    if (!Store) return;
    const aud = annAudienceFilter?.value || "all";

    if (announcementsList) {
      const items = Store.loadAnnouncements().filter(
        (a) => aud === "all" || a.audience === "all" || a.audience === aud
      );
      if (items.length === 0) {
        announcementsList.innerHTML = '<p class="placeholder-note">No announcements for this audience yet.</p>';
      } else {
        announcementsList.innerHTML = items
          .map((a) => {
            const audLabel =
              a.audience === "apartment" ? "Apartments Only" : a.audience === "house" ? "Individual Houses" : "All Senjerimalai";
            return `
              <div class="alert-item${a.priority === "Urgent" ? " is-urgent" : ""}">
                <div class="alert-item-head">
                  <h4>${escapeHtml(a.title)}</h4>
                  <div>
                    <span class="priority-badge priority-${escapeHtml(a.priority)}">${escapeHtml(a.priority)}</span>
                    <span class="type-badge${a.audience === "house" ? " is-house" : ""}">${escapeHtml(audLabel)}</span>
                  </div>
                </div>
                <p>${escapeHtml(a.body)}</p>
                <div class="alert-item-foot">
                  <span>By ${escapeHtml(a.author)} &bull; ${escapeHtml(formatDateTime(a.createdAt))}</span>
                  ${Store.isAdmin() ? `<button type="button" class="link-btn" data-ann-action="delete" data-id="${escapeHtml(a.id)}">Remove</button>` : ""}
                </div>
              </div>
            `;
          })
          .join("");
      }
    }

    if (notificationsList) {
      const notes = Store.loadNotifications();
      if (notes.length === 0) {
        notificationsList.innerHTML = '<p class="placeholder-note">You are all caught up. Updates appear here automatically.</p>';
      } else {
        notificationsList.innerHTML = notes
          .map(
            (n) => `
              <div class="alert-item${!n.read ? " is-unread" : ""}${n.type === "urgent" ? " is-urgent" : ""}">
                <div class="alert-item-head">
                  <h4>${escapeHtml(n.title)}</h4>
                  ${!n.read ? '<span class="role-badge">New</span>' : ""}
                </div>
                <p>${escapeHtml(n.message)}</p>
                <div class="alert-item-foot">
                  <span>${escapeHtml(formatDateTime(n.createdAt))}</span>
                  <span>
                    ${n.ticketId ? `<button type="button" class="link-btn" data-ntf-action="open" data-id="${escapeHtml(n.id)}">View Issue</button> ` : ""}
                    ${!n.read ? `<button type="button" class="link-btn" data-ntf-action="read" data-id="${escapeHtml(n.id)}">Mark Read</button>` : "Read"}
                  </span>
                </div>
              </div>
            `
          )
          .join("");
      }
    }
    updateNavBadges();
  }

  /* ---------------- Shared Delete Confirmation Modal ---------------- */
  function openDeleteModal(kind, id, label) {
    if (!deleteModal) return;
    pendingDelete = { kind, id, label };
    if (deleteModalTitle) {
      const titles = {
        member: "Confirm Member Removal",
        complaint: "Delete Complaint",
        provider: "Remove Service Provider",
        announcement: "Delete Announcement"
      };
      deleteModalTitle.textContent = titles[kind] || "Confirm Removal";
    }
    if (deleteMemberName) deleteMemberName.textContent = label || "this record";
    deleteModal.hidden = false;
    if (btnCancelDelete) btnCancelDelete.focus();
  }

  function closeDeleteModal() {
    if (!deleteModal) return;
    pendingDelete = null;
    deleteModal.hidden = true;
  }

  /* ---------------- Edit Member Modal ---------------- */
  function openEditModal(memberId) {
    if (!editModal || !editForm || !Store) return;
    const member = Store.getMemberById(memberId);
    if (!member) {
      showToast("Member record could not be found.", "error");
      return;
    }
    clearFormErrors(editForm);
    editForm.querySelector("#editId").value = member.id;
    editForm.querySelector("#editPropertyType").value = member.propertyType || "apartment";
    editForm.querySelector("#editRole").value = member.role || "Resident";
    editForm.querySelector("#editFullName").value = member.fullName || "";
    editForm.querySelector("#editPhone").value = member.phone || "";
    editForm.querySelector("#editEmail").value = member.email || "";
    editForm.querySelector("#editBuildingName").value = member.buildingName || member.houseName || "";
    editForm.querySelector("#editUnitNumber").value = member.unitNumber || "";
    editForm.querySelector("#editBlock").value = member.block || "";
    editForm.querySelector("#editFloor").value = member.floor || "";
    editForm.querySelector("#editStreetName").value = member.streetName || "";
    editForm.querySelector("#editResidentialArea").value = member.residentialArea || "";
    editForm.querySelector("#editLocality").value = Store.DEFAULT_COMMUNITY;
    editForm.querySelector("#editAddress").value = member.address || "";
    editForm.querySelector("#editCoordinatorName").value = member.coordinatorName || "";
    editForm.querySelector("#editCoordinatorPhone").value = member.coordinatorPhone || "";
    editForm.querySelector("#editSkills").value = member.skills || "";
    editForm.querySelector("#editNotes").value = member.notes || "";
    editModal.hidden = false;
    editForm.querySelector("#editFullName").focus();
  }

  /* ---------------- Refresh Orchestrator ---------------- */
  function refreshAll() {
    if (!Store) return;
    const members = Store.loadMembers();
    const complaints = Store.loadComplaints();
    renderDirectory();
    renderDashboard(members, complaints);
    renderSummary(members, complaints);
    renderComplaints();
    renderContacts();
    renderAlerts();
    updateNavBadges();
    renderSyncStatus();
  }

  /* ---------------- Shared Database Sync UI ---------------- */
  function renderSyncStatus() {
    if (!Store || !Store.getSyncStatus) return;
    const status = Store.getSyncStatus();
    if (syncServerUrl && document.activeElement !== syncServerUrl) {
      syncServerUrl.value = status.url || "";
    }
    if (syncBadge) {
      syncBadge.textContent = status.connected ? "Shared DB Connected" : "Local Only";
      syncBadge.className = `status-badge ${status.connected ? "status-Resolved" : "status-Reported"}`;
    }
    if (syncStatusText) {
      if (status.connected) {
        syncStatusText.textContent = `Synced with shared SQLite server (${status.url})${status.lastSyncedAt ? ` • ${formatDateTime(status.lastSyncedAt)}` : ""}`;
      } else if (status.url) {
        syncStatusText.textContent = `Offline (${status.lastError || "server unreachable"}) — changes stay saved locally on this device.`;
      } else {
        syncStatusText.textContent = "Offline mode — enter your shared Connecta server URL to sync across devices.";
      }
    }
  }

  function bindSyncControls() {
    if (!Store) return;
    const runPull = async (announce = true) => {
      const res = await Store.syncPull();
      refreshAll();
      if (announce) {
        if (res.ok) showToast("Synced with shared Senjerimalai database!", "success");
        else showToast(res.error || "Unable to reach shared database server.", "error");
      }
    };

    if (btnSyncConnect) {
      btnSyncConnect.addEventListener("click", async () => {
        try {
          Store.setSyncUrl(syncServerUrl?.value || "");
          await Store.syncPushLocal();
          await runPull(true);
        } catch (err) {
          showToast(err.message || "Invalid server URL.", "error");
        }
      });
    }
    if (btnSyncPush) {
      btnSyncPush.addEventListener("click", async () => {
        const res = await Store.syncPushLocal();
        refreshAll();
        if (res.ok) showToast("Local records uploaded to shared database.", "success");
        else showToast(res.error || "Upload failed.", "error");
      });
    }
    if (btnSyncPull) {
      btnSyncPull.addEventListener("click", () => runPull(true));
    }

    if (Store.getSyncUrl()) {
      Store.syncPull().then((r) => {
        if (r.ok) refreshAll();
        else renderSyncStatus();
      });
    }
  }

  /* ---------------- Complaint Photo Attachments ---------------- */
  function renderPhotoPreview() {
    if (!cmpPhotoPreview) return;
    cmpPhotoPreview.innerHTML = pendingComplaintPhotos
      .map(
        (src, idx) => `
          <div class="photo-thumb-wrap">
            <img src="${escapeHtml(src)}" alt="Selected photo ${idx + 1}">
            <button type="button" class="photo-thumb-remove" data-remove-photo="${idx}" aria-label="Remove photo">&times;</button>
          </div>
        `
      )
      .join("");
  }

  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read image."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Unsupported image format."));
        img.onload = () => {
          const maxDim = 800;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const scale = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * scale);
            height = Math.round(height * scale);
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", 0.72));
        };
        img.src = String(reader.result || "");
      };
      reader.readAsDataURL(file);
    });
  }

  /* ---------------- First-Time User Welcome Tutorial ---------------- */
  function renderTutorialSlide() {
    const slide = TUTORIAL_SLIDES[tutorialIndex];
    if (!slide) return;
    if (tutorialStepCounter) tutorialStepCounter.textContent = `Step ${tutorialIndex + 1} of ${TUTORIAL_SLIDES.length}`;
    if (tutorialIcon) tutorialIcon.innerHTML = slide.svg;
    if (tutorialTitle) tutorialTitle.textContent = slide.title;
    if (tutorialDesc) tutorialDesc.textContent = slide.desc;
    if (tutorialDots) {
      tutorialDots.innerHTML = TUTORIAL_SLIDES.map(
        (_, idx) => `<span class="tutorial-dot${idx === tutorialIndex ? " is-active" : ""}"></span>`
      ).join("");
    }
    if (btnTutorialPrev) btnTutorialPrev.disabled = tutorialIndex === 0;
    if (btnTutorialNext) {
      btnTutorialNext.textContent = tutorialIndex === TUTORIAL_SLIDES.length - 1 ? "Get Started" : "Next";
    }
  }

  function openTutorial() {
    if (!tutorialModal) return;
    tutorialIndex = 0;
    renderTutorialSlide();
    tutorialModal.hidden = false;
  }

  function closeTutorial() {
    if (!tutorialModal) return;
    tutorialModal.hidden = true;
    if (Store) Store.markTutorialSeen();
  }

  function bindTutorial() {
    if (btnReplayTutorial) btnReplayTutorial.addEventListener("click", openTutorial);
    if (btnHelpReplayTutorial) btnHelpReplayTutorial.addEventListener("click", openTutorial);
    if (btnSkipTutorial) btnSkipTutorial.addEventListener("click", closeTutorial);
    if (btnTutorialPrev) {
      btnTutorialPrev.addEventListener("click", () => {
        if (tutorialIndex > 0) {
          tutorialIndex -= 1;
          renderTutorialSlide();
        }
      });
    }
    if (btnTutorialNext) {
      btnTutorialNext.addEventListener("click", () => {
        if (tutorialIndex < TUTORIAL_SLIDES.length - 1) {
          tutorialIndex += 1;
          renderTutorialSlide();
        } else {
          closeTutorial();
        }
      });
    }
    if (btnClosePhotoModal && photoModal) {
      btnClosePhotoModal.addEventListener("click", () => {
        photoModal.hidden = true;
      });
      photoModal.addEventListener("click", (e) => {
        if (e.target === photoModal) photoModal.hidden = true;
      });
    }
    if (Store && !Store.hasSeenTutorial()) {
      openTutorial();
    }
  }

  /* ---------------- Event Bindings ---------------- */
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
  }

  function bindRegistrationForm() {
    if (!registerForm || !Store) return;

    bindPropertyTypeToggle(registerForm, {
      buildingLabel: regBuildingLabel,
      buildingInput: regBuildingName,
      unitLabel: regUnitLabel,
      unitInput: regUnitNumber,
      blockGroup: regBlockGroup,
      floorGroup: regFloorGroup,
      coordLabel: regCoordinatorLabel,
      coordPhoneLabel: regCoordinatorPhoneLabel
    });

    registerForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!Store.isAdmin()) {
        showToast("Only admins can add member records.", "error");
        return;
      }
      clearFormErrors(registerForm);

      const formData = new FormData(registerForm);
      const values = {
        propertyType: String(formData.get("propertyType") || "apartment"),
        fullName: String(formData.get("fullName") || ""),
        phone: String(formData.get("phone") || ""),
        email: String(formData.get("email") || ""),
        role: String(formData.get("role") || "Resident"),
        buildingName: String(formData.get("buildingName") || ""),
        houseName: String(formData.get("propertyType") || "") === "house" ? String(formData.get("buildingName") || "") : "",
        block: String(formData.get("block") || ""),
        floor: String(formData.get("floor") || ""),
        unitNumber: String(formData.get("unitNumber") || ""),
        streetName: String(formData.get("streetName") || ""),
        residentialArea: String(formData.get("residentialArea") || ""),
        address: String(formData.get("address") || ""),
        locality: Store.DEFAULT_COMMUNITY,
        coordinatorName: String(formData.get("coordinatorName") || ""),
        coordinatorPhone: String(formData.get("coordinatorPhone") || ""),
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

      const duplicate = Store.findDuplicateMember(values);
      if (duplicate) {
        showFormErrors(registerForm, { phone: `Matches existing record for ${duplicate.fullName}.` });
        showToast(`Duplicate entry prevented: ${duplicate.fullName} already exists.`, "error");
        return;
      }

      const submitMode = event.submitter?.dataset.submitMode || "view";
      let saved;
      try {
        saved = Store.addMember(values);
      } catch (err) {
        showToast(err.message || "Storage error while saving record.", "error");
        return;
      }

      lastAddedId = saved.id;
      registerForm.reset();
      syncPropertyTypeLabels(registerForm, {
        buildingLabel: regBuildingLabel,
        buildingInput: regBuildingName,
        unitLabel: regUnitLabel,
        unitInput: regUnitNumber,
        blockGroup: regBlockGroup,
        floorGroup: regFloorGroup,
        coordLabel: regCoordinatorLabel,
        coordPhoneLabel: regCoordinatorPhoneLabel
      });
      refreshAll();
      showToast(`${saved.fullName} added to Senjerimalai (${propertyLabel(saved.propertyType)})!`, "success");

      if (submitMode === "view") {
        setActiveView("directory", { scrollTop: true });
        window.history.replaceState(null, "", "#directory");
      } else {
        const first = registerForm.querySelector("#regFullName");
        if (first) first.focus();
      }
      window.setTimeout(() => {
        if (lastAddedId === saved.id) lastAddedId = null;
      }, 2200);
    });

    registerForm.addEventListener("reset", () => {
      window.setTimeout(() => {
        clearFormErrors(registerForm);
        syncPropertyTypeLabels(registerForm, {
          buildingLabel: regBuildingLabel,
          buildingInput: regBuildingName,
          unitLabel: regUnitLabel,
          unitInput: regUnitNumber,
          blockGroup: regBlockGroup,
          floorGroup: regFloorGroup,
          coordLabel: regCoordinatorLabel,
          coordPhoneLabel: regCoordinatorPhoneLabel
        });
      }, 0);
    });
  }

  function bindDirectoryControls() {
    document.querySelectorAll("[data-prop-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        propertyFilter = btn.dataset.propFilter || "ALL";
        document.querySelectorAll("[data-prop-filter]").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        renderDirectory();
      });
    });

    const reset = () => {
      if (searchInput) searchInput.value = "";
      if (roleFilter) roleFilter.value = "ALL";
      if (groupBySelect) groupBySelect.value = "none";
      if (sortSelect) sortSelect.value = "newest";
      propertyFilter = "ALL";
      document.querySelectorAll("[data-prop-filter]").forEach((b) => {
        const active = b.dataset.propFilter === "ALL";
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderDirectory();
      if (searchInput) searchInput.focus();
    };

    if (searchInput) searchInput.addEventListener("input", renderDirectory);
    if (roleFilter) roleFilter.addEventListener("change", renderDirectory);
    if (groupBySelect) groupBySelect.addEventListener("change", renderDirectory);
    if (sortSelect) sortSelect.addEventListener("change", renderDirectory);
    if (btnClearSearch) btnClearSearch.addEventListener("click", reset);
    if (btnResetFilters) btnResetFilters.addEventListener("click", reset);

    [btnViewCards, btnViewTable].forEach((btn) => {
      if (!btn) return;
      btn.addEventListener("click", () => {
        directoryLayout = btn.dataset.layout === "table" ? "table" : "cards";
        if (btnViewCards) btnViewCards.classList.toggle("is-active", directoryLayout === "cards");
        if (btnViewTable) btnViewTable.classList.toggle("is-active", directoryLayout === "table");
        renderDirectory();
      });
    });

    if (btnTogglePrivacy) {
      btnTogglePrivacy.addEventListener("click", () => {
        maskContacts = !maskContacts;
        btnTogglePrivacy.setAttribute("aria-pressed", String(maskContacts));
        btnTogglePrivacy.textContent = maskContacts ? "Show Contacts" : "Mask Contacts";
        refreshAll();
        showToast(
          maskContacts ? "Privacy mode on: contact details masked." : "Privacy mode off: contact details visible.",
          "info"
        );
      });
    }

    const viewDir = document.getElementById("view-directory");
    if (viewDir) {
      viewDir.addEventListener("click", (event) => {
        const aptBtn = event.target.closest("[data-apt-edit]");
        if (aptBtn) {
          openApartmentModal(aptBtn.dataset.aptEdit);
          return;
        }
        const rntBtn = event.target.closest("[data-rnt-edit]");
        if (rntBtn) {
          openRentalModal(rntBtn.dataset.rntEdit);
          return;
        }
        const editBtn = event.target.closest("[data-action='edit']");
        if (editBtn) {
          if (!Store.isAdmin()) {
            showToast("Only admins can edit records.", "error");
            return;
          }
          openEditModal(editBtn.dataset.id);
          return;
        }
        const delBtn = event.target.closest("[data-action='delete']");
        if (delBtn && Store) {
          if (!Store.isAdmin()) {
            showToast("Only admins can delete records.", "error");
            return;
          }
          const m = Store.getMemberById(delBtn.dataset.id);
          if (m) openDeleteModal("member", m.id, m.fullName);
        }
      });
    }

    if (buildingFilterPills) {
      buildingFilterPills.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-bldg-filter]");
        if (!btn) return;
        buildingFilter = btn.dataset.bldgFilter || "ALL";
        renderApartmentsAndRentals();
      });
    }
  }

  function bindComplaintControls() {
    if (btnToggleComplaintForm) {
      btnToggleComplaintForm.addEventListener("click", () => setComplaintFormOpen(Boolean(complaintFormCard?.hidden)));
    }
    if (btnEmptyReportComplaint) {
      btnEmptyReportComplaint.addEventListener("click", () => setComplaintFormOpen(true));
    }
    if (btnCloseComplaintForm) btnCloseComplaintForm.addEventListener("click", () => setComplaintFormOpen(false));
    if (btnCancelComplaintForm) btnCancelComplaintForm.addEventListener("click", () => setComplaintFormOpen(false));

    document.querySelectorAll("[data-cmp-prop]").forEach((btn) => {
      btn.addEventListener("click", () => {
        complaintPropFilter = btn.dataset.cmpProp || "ALL";
        document.querySelectorAll("[data-cmp-prop]").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderComplaints();
      });
    });

    if (cmpSearchInput) cmpSearchInput.addEventListener("input", renderComplaints);
    if (cmpCategoryFilter) cmpCategoryFilter.addEventListener("change", renderComplaints);
    if (cmpStatusFilter) cmpStatusFilter.addEventListener("change", renderComplaints);
    if (btnClearComplaintFilters) {
      btnClearComplaintFilters.addEventListener("click", () => {
        complaintPropFilter = "ALL";
        if (cmpSearchInput) cmpSearchInput.value = "";
        if (cmpCategoryFilter) cmpCategoryFilter.value = "ALL";
        if (cmpStatusFilter) cmpStatusFilter.value = "OPEN";
        document.querySelectorAll("[data-cmp-prop]").forEach((b) => b.classList.toggle("is-active", b.dataset.cmpProp === "ALL"));
        renderComplaints();
      });
    }

    if (cmpPhotosInput) {
      cmpPhotosInput.addEventListener("change", async () => {
        const files = Array.from(cmpPhotosInput.files || []).slice(0, 3 - pendingComplaintPhotos.length);
        for (const file of files) {
          try {
            const compressed = await compressImageFile(file);
            pendingComplaintPhotos.push(compressed);
          } catch (err) {
            showToast(err.message || "Could not attach photo.", "error");
          }
        }
        cmpPhotosInput.value = "";
        renderPhotoPreview();
      });
    }
    if (cmpPhotoPreview) {
      cmpPhotoPreview.addEventListener("click", (event) => {
        const rm = event.target.closest("[data-remove-photo]");
        if (!rm) return;
        pendingComplaintPhotos.splice(Number(rm.dataset.removePhoto), 1);
        renderPhotoPreview();
      });
    }

    if (complaintForm && Store) {
      complaintForm.addEventListener("submit", (event) => {
        event.preventDefault();
        clearFormErrors(complaintForm);
        const fd = new FormData(complaintForm);
        const user = Store.getCurrentResident();
        const values = {
          category: String(fd.get("category") || "Maintenance"),
          priority: String(fd.get("priority") || "Normal"),
          title: String(fd.get("title") || ""),
          description: String(fd.get("description") || ""),
          propertyType: String(fd.get("propertyType") || "apartment"),
          unitNumber: String(fd.get("unitNumber") || ""),
          address: String(fd.get("address") || ""),
          coordinatorName: String(fd.get("coordinatorName") || ""),
          coordinatorPhone: String(fd.get("coordinatorPhone") || ""),
          photos: [...pendingComplaintPhotos],
          residentId: user?.memberId || null,
          residentName: user?.fullName || "Resident",
          residentPhone: user?.phone || ""
        };

        const errors = {};
        if (values.title.trim().length < 4) errors.title = "Enter a brief problem summary (at least 4 characters).";
        if (values.description.trim().length < 6) errors.description = "Please describe the problem clearly.";
        if (values.address.trim().length < 4) errors.address = "Please enter the building or street address.";
        if (Object.keys(errors).length > 0) {
          const bad = showFormErrors(complaintForm, errors, "cmp-err-");
          if (bad) bad.focus();
          showToast("Please complete the highlighted fields.", "error");
          return;
        }

        const created = Store.addComplaint(values);
        pendingComplaintPhotos = [];
        renderPhotoPreview();
        complaintForm.reset();
        setComplaintFormOpen(false);
        refreshAll();
        showToast(`${created.ticketId} reported! ${created.coordinatorName} has been notified.`, "success");
      });
    }

    if (complaintsList && Store) {
      complaintsList.addEventListener("click", (event) => {
        const photoBtn = event.target.closest("[data-photo-src]");
        if (photoBtn && photoModal && photoModalImg) {
          photoModalImg.src = photoBtn.dataset.photoSrc;
          photoModal.hidden = false;
          return;
        }
        const btn = event.target.closest("[data-cmp-action]");
        if (!btn) return;
        const action = btn.dataset.cmpAction;
        const id = btn.dataset.id;
        if (action === "manage") {
          openComplaintUpdateModal(id);
        } else if (action === "notify") {
          const c = Store.notifyComplaintOwner(id);
          if (c) {
            refreshAll();
            showToast(`Reminder sent to ${c.coordinatorName} (${c.ticketId}).`, "success");
          }
        } else if (action === "delete") {
          const c = Store.getComplaintById(id);
          if (c) openDeleteModal("complaint", c.id, `${c.ticketId} (${c.title})`);
        }
      });
    }

    const closeCmpModal = () => {
      if (complaintUpdateModal) complaintUpdateModal.hidden = true;
    };
    if (btnCloseCmpUpdateModal) btnCloseCmpUpdateModal.addEventListener("click", closeCmpModal);
    if (btnCancelCmpUpdate) btnCancelCmpUpdate.addEventListener("click", closeCmpModal);
    if (complaintUpdateModal) {
      complaintUpdateModal.addEventListener("click", (e) => {
        if (e.target === complaintUpdateModal) closeCmpModal();
      });
    }

    if (complaintUpdateForm && Store) {
      complaintUpdateForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const fd = new FormData(complaintUpdateForm);
        const id = String(fd.get("id") || "");
        const providerId = String(fd.get("providerId") || "");
        const newStatus = String(fd.get("status") || "");
        const note = String(fd.get("note") || "");

        const existing = Store.getComplaintById(id);
        if (!existing) return;

        if (providerId && providerId !== existing.assignedProviderId) {
          Store.assignComplaintProvider(id, providerId);
        }
        const latest = Store.getComplaintById(id);
        if (latest && (newStatus !== latest.status || note.trim())) {
          Store.updateComplaintStatus(id, newStatus, note);
        }
        closeCmpModal();
        refreshAll();
        showToast(`Complaint ${existing.ticketId} updated.`, "success");
      });
    }
  }

  function bindContactsControls() {
    if (btnAddProvider) btnAddProvider.addEventListener("click", () => openProviderModal(null));
    if (btnBackToCategories) {
      btnBackToCategories.addEventListener("click", () => {
        activeCallCategory = null;
        renderContacts();
      });
    }
    if (providerCategoryFilter) {
      providerCategoryFilter.addEventListener("change", () => {
        activeCallCategory = providerCategoryFilter.value || "Plumbing";
        renderContacts();
      });
    }
    const viewContacts = document.getElementById("view-contacts");
    if (viewContacts) {
      viewContacts.addEventListener("click", (event) => {
        const catBtn = event.target.closest("[data-open-cat]");
        if (!catBtn) return;
        activeCallCategory = catBtn.dataset.openCat;
        renderContacts();
        if (callProvidersSection && typeof callProvidersSection.scrollIntoView === "function") {
          callProvidersSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }
    if (helpProvidersList) {
      helpProvidersList.addEventListener("click", (event) => {
        const helpCat = event.target.closest("[data-help-cat]");
        if (!helpCat) return;
        activeCallCategory = helpCat.dataset.helpCat;
        setActiveView("contacts", { scrollTop: true });
        renderContacts();
        window.history.replaceState(null, "", "#contacts");
      });
    }

    const closeProv = () => {
      if (providerModal) providerModal.hidden = true;
    };
    if (btnCloseProviderModal) btnCloseProviderModal.addEventListener("click", closeProv);
    if (btnCancelProvider) btnCancelProvider.addEventListener("click", closeProv);
    if (providerModal) {
      providerModal.addEventListener("click", (e) => {
        if (e.target === providerModal) closeProv();
      });
    }

    if (providerForm && Store) {
      providerForm.addEventListener("submit", (event) => {
        event.preventDefault();
        clearFormErrors(providerForm);
        const fd = new FormData(providerForm);
        const id = String(fd.get("id") || "");
        const data = {
          name: String(fd.get("name") || ""),
          category: String(fd.get("category") || "Plumbing"),
          contactPerson: String(fd.get("contactPerson") || ""),
          phone: String(fd.get("phone") || ""),
          rating: String(fd.get("rating") || ""),
          availabilityStatus: String(fd.get("availabilityStatus") || "Available Today"),
          availability: String(fd.get("availability") || ""),
          review: String(fd.get("review") || ""),
          area: String(fd.get("area") || ""),
          notes: String(fd.get("notes") || "")
        };
        const errors = {};
        if (!Store.isAdmin()) {
          showToast("Only admins can manage service providers.", "error");
          return;
        }
        if (data.name.trim().length < 2) errors.name = "Enter the real business or person name.";
        if (data.contactPerson.trim().length < 2) errors.contactPerson = "Enter the real contact person name.";
        const digits = data.phone.replace(/\D/g, "");
        if (data.phone.trim() && (digits.length < 3 || digits.length > 15)) {
          errors.phone = "Enter a valid phone number.";
        }
        if (Object.keys(errors).length > 0) {
          showFormErrors(providerForm, errors, "prov-err-");
          return;
        }
        if (id) {
          Store.updateProvider(id, data);
          showToast(`${data.name} updated.`, "success");
        } else {
          Store.addProvider(data);
          showToast(`${data.name} added to local providers.`, "success");
        }
        closeProv();
        renderContacts();
      });
    }

    if (providersList && Store) {
      providersList.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-prov-action]");
        if (!btn) return;
        if (!Store.isAdmin()) {
          showToast("Only admins can edit or delete service providers.", "error");
          return;
        }
        const p = Store.loadProviders().find((x) => x.id === btn.dataset.id);
        if (!p) return;
        if (btn.dataset.provAction === "edit") {
          openProviderModal(p);
        } else if (btn.dataset.provAction === "delete") {
          openDeleteModal("provider", p.id, p.name || `${p.category} Slot`);
        }
      });
    }
  }

  function bindAlertsControls() {
    const toggleAnn = (open) => {
      if (!announcementFormCard) return;
      announcementFormCard.hidden = !open;
      if (open) {
        const t = document.getElementById("annTitle");
        if (t) t.focus();
      }
    };
    if (btnToggleAnnouncementForm) {
      btnToggleAnnouncementForm.addEventListener("click", () => toggleAnn(Boolean(announcementFormCard?.hidden)));
    }
    if (btnCloseAnnouncementForm) btnCloseAnnouncementForm.addEventListener("click", () => toggleAnn(false));
    if (btnCancelAnnouncementForm) btnCancelAnnouncementForm.addEventListener("click", () => toggleAnn(false));
    if (annAudienceFilter) annAudienceFilter.addEventListener("change", renderAlerts);

    if (announcementForm && Store) {
      announcementForm.addEventListener("submit", (event) => {
        event.preventDefault();
        clearFormErrors(announcementForm);
        const fd = new FormData(announcementForm);
        const user = Store.getCurrentResident();
        const data = {
          title: String(fd.get("title") || ""),
          body: String(fd.get("body") || ""),
          audience: String(fd.get("audience") || "all"),
          priority: String(fd.get("priority") || "Info"),
          author: user?.fullName || "Senjerimalai Coordinator"
        };
        const errors = {};
        if (data.title.trim().length < 3) errors.title = "Enter an announcement title.";
        if (data.body.trim().length < 6) errors.body = "Enter the announcement message.";
        if (Object.keys(errors).length > 0) {
          showFormErrors(announcementForm, errors, "ann-err-");
          return;
        }
        Store.addAnnouncement(data);
        announcementForm.reset();
        toggleAnn(false);
        refreshAll();
        showToast("Announcement published to Senjerimalai!", "success");
      });
    }

    if (announcementsList && Store) {
      announcementsList.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-ann-action='delete']");
        if (!btn) return;
        if (!Store.isAdmin()) {
          showToast("Only admins can delete announcements.", "error");
          return;
        }
        const a = Store.loadAnnouncements().find((x) => x.id === btn.dataset.id);
        if (a) openDeleteModal("announcement", a.id, a.title);
      });
    }

    if (notificationsList && Store) {
      notificationsList.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-ntf-action]");
        if (!btn) return;
        const action = btn.dataset.ntfAction;
        Store.markNotificationRead(btn.dataset.id);
        renderAlerts();
        if (action === "open") {
          setActiveView("complaints", { scrollTop: true });
          window.history.replaceState(null, "", "#complaints");
        }
      });
    }

    if (btnMarkAllRead && Store) {
      btnMarkAllRead.addEventListener("click", () => {
        Store.markAllNotificationsRead();
        renderAlerts();
        showToast("All notifications marked as read.", "info");
      });
    }
    if (btnClearReadNotes && Store) {
      btnClearReadNotes.addEventListener("click", () => {
        Store.clearReadNotifications();
        renderAlerts();
        showToast("Read notifications cleared.", "info");
      });
    }
  }

  function bindModals() {
    const closeEdit = () => {
      if (editModal) editModal.hidden = true;
    };
    if (btnCloseEditModal) btnCloseEditModal.addEventListener("click", closeEdit);
    if (btnCancelEdit) btnCancelEdit.addEventListener("click", closeEdit);
    if (editModal) {
      editModal.addEventListener("click", (e) => {
        if (e.target === editModal) closeEdit();
      });
    }
    if (editForm && Store) {
      editForm.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!Store.isAdmin()) {
          showToast("Only admins can edit member records.", "error");
          return;
        }
        clearFormErrors(editForm);
        const fd = new FormData(editForm);
        const memberId = String(fd.get("id") || "");
        const values = {
          propertyType: String(fd.get("propertyType") || "apartment"),
          role: String(fd.get("role") || "Resident"),
          fullName: String(fd.get("fullName") || ""),
          phone: String(fd.get("phone") || ""),
          email: String(fd.get("email") || ""),
          buildingName: String(fd.get("buildingName") || ""),
          houseName: String(fd.get("propertyType") || "") === "house" ? String(fd.get("buildingName") || "") : "",
          block: String(fd.get("block") || ""),
          floor: String(fd.get("floor") || ""),
          unitNumber: String(fd.get("unitNumber") || ""),
          streetName: String(fd.get("streetName") || ""),
          residentialArea: String(fd.get("residentialArea") || ""),
          locality: Store.DEFAULT_COMMUNITY,
          address: String(fd.get("address") || ""),
          coordinatorName: String(fd.get("coordinatorName") || ""),
          coordinatorPhone: String(fd.get("coordinatorPhone") || ""),
          skills: String(fd.get("skills") || ""),
          notes: String(fd.get("notes") || "")
        };
        const errors = validateMemberInput(values);
        if (Object.keys(errors).length > 0) {
          const bad = showFormErrors(editForm, errors, "edit-err-");
          if (bad) bad.focus();
          showToast("Please fix the highlighted fields before updating.", "error");
          return;
        }
        const dup = Store.findDuplicateMember(values, memberId);
        if (dup) {
          showFormErrors(editForm, { phone: `Matches existing record for ${dup.fullName}.` }, "edit-err-");
          showToast(`Duplicate entry detected (${dup.fullName}).`, "error");
          return;
        }
        try {
          const updated = Store.updateMember(memberId, values);
          if (!updated) {
            showToast("Unable to update record.", "error");
            return;
          }
          lastAddedId = updated.id;
          closeEdit();
          syncAuthChrome();
          refreshAll();
          showToast(`${updated.fullName}'s record updated.`, "success");
          window.setTimeout(() => {
            if (lastAddedId === updated.id) lastAddedId = null;
          }, 2200);
        } catch (err) {
          showToast(err.message || "Storage error while updating.", "error");
        }
      });
    }

    if (btnCloseDeleteModal) btnCloseDeleteModal.addEventListener("click", closeDeleteModal);
    if (btnCancelDelete) btnCancelDelete.addEventListener("click", closeDeleteModal);
    if (deleteModal) {
      deleteModal.addEventListener("click", (e) => {
        if (e.target === deleteModal) closeDeleteModal();
      });
    }
    if (btnConfirmDelete && Store) {
      btnConfirmDelete.addEventListener("click", () => {
        if (!pendingDelete) return;
        if (!Store.isAdmin()) {
          closeDeleteModal();
          showToast("Only admins can delete records.", "error");
          return;
        }
        const { kind, id, label } = pendingDelete;
        closeDeleteModal();
        if (kind === "member") Store.deleteMember(id);
        else if (kind === "complaint") Store.deleteComplaint(id);
        else if (kind === "provider") Store.deleteProvider(id);
        else if (kind === "announcement") Store.deleteAnnouncement(id);
        refreshAll();
        showToast(`Removed ${label}.`, "success");
      });
    }

    // Apartment Flat Modal (Admin only)
    const closeApt = () => { if (apartmentModal) apartmentModal.hidden = true; };
    if (btnCloseAptModal) btnCloseAptModal.addEventListener("click", closeApt);
    if (btnCancelApt) btnCancelApt.addEventListener("click", closeApt);
    if (apartmentModal) apartmentModal.addEventListener("click", (e) => { if (e.target === apartmentModal) closeApt(); });
    if (apartmentForm && Store) {
      apartmentForm.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!Store.isAdmin()) {
          showToast("Only admins can edit apartment records.", "error");
          return;
        }
        const fd = new FormData(apartmentForm);
        const updated = Store.updateApartment(String(fd.get("id") || ""), {
          flatNumber: String(fd.get("flatNumber") || ""),
          floor: String(fd.get("floor") || ""),
          status: String(fd.get("status") || "Sold"),
          ownerName: String(fd.get("ownerName") || ""),
          ownerPhone: String(fd.get("ownerPhone") || ""),
          ownerEmail: String(fd.get("ownerEmail") || ""),
          notes: String(fd.get("notes") || "")
        });
        closeApt();
        refreshAll();
        if (updated) showToast(`Updated ${updated.flatNumber} (${updated.status}).`, "success");
      });
    }

    // Rental House Modal (Admin only)
    const closeRnt = () => { if (rentalModal) rentalModal.hidden = true; };
    if (btnCloseRentalModal) btnCloseRentalModal.addEventListener("click", closeRnt);
    if (btnCancelRental) btnCancelRental.addEventListener("click", closeRnt);
    if (rentalModal) rentalModal.addEventListener("click", (e) => { if (e.target === rentalModal) closeRnt(); });
    if (rentalForm && Store) {
      rentalForm.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!Store.isAdmin()) {
          showToast("Only admins can edit rental records.", "error");
          return;
        }
        const fd = new FormData(rentalForm);
        const updated = Store.updateRental(String(fd.get("id") || ""), {
          houseNumber: String(fd.get("houseNumber") || ""),
          floor: String(fd.get("floor") || ""),
          status: String(fd.get("status") || "Occupied"),
          familyName: String(fd.get("familyName") || ""),
          membersCount: String(fd.get("membersCount") || ""),
          phone: String(fd.get("phone") || ""),
          leaseStart: String(fd.get("leaseStart") || ""),
          monthlyRent: String(fd.get("monthlyRent") || ""),
          notes: String(fd.get("notes") || "")
        });
        closeRnt();
        refreshAll();
        if (updated) showToast(`Updated ${updated.houseNumber} (${updated.status}).`, "success");
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (photoModal && !photoModal.hidden) photoModal.hidden = true;
      else if (tutorialModal && !tutorialModal.hidden) closeTutorial();
      else if (apartmentModal && !apartmentModal.hidden) closeApt();
      else if (rentalModal && !rentalModal.hidden) closeRnt();
      else if (deleteModal && !deleteModal.hidden) closeDeleteModal();
      else if (editModal && !editModal.hidden) closeEdit();
      else if (complaintUpdateModal && !complaintUpdateModal.hidden) complaintUpdateModal.hidden = true;
      else if (providerModal && !providerModal.hidden) providerModal.hidden = true;
    });
  }

  function bindBackupControls() {
    if (btnExportBackup && Store) {
      btnExportBackup.addEventListener("click", () => {
        try {
          const json = Store.exportMembersJson();
          const blob = new Blob([json], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = `connecta-senjerimalai-backup-${new Date().toISOString().slice(0, 10)}.json`;
          document.body.appendChild(link);
          link.click();
          link.remove();
          URL.revokeObjectURL(url);
          showToast("Full Senjerimalai backup exported.", "success");
        } catch (err) {
          showToast(err.message || "Could not export backup.", "error");
        }
      });
    }

    if (btnCopyBackup && Store) {
      btnCopyBackup.addEventListener("click", () => {
        const json = Store.exportMembersJson();
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard
            .writeText(json)
            .then(() => showToast("Backup JSON copied to clipboard.", "success"))
            .catch(() => showToast("Copy failed on this device — use Export JSON Backup.", "error"));
        } else {
          showToast("Clipboard unavailable — use Export JSON Backup.", "error");
        }
      });
    }

    if (importBackupInput && Store) {
      importBackupInput.addEventListener("change", () => {
        const file = importBackupInput.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const res = Store.importMembersJson(String(reader.result || ""));
            refreshAll();
            showToast(`Imported ${res.added} new records (${res.total} total residents).`, "success");
          } catch (err) {
            showToast(err.message || "Failed to import backup file.", "error");
          } finally {
            importBackupInput.value = "";
          }
        };
        reader.onerror = () => {
          showToast("Unable to read backup file.", "error");
          importBackupInput.value = "";
        };
        reader.readAsText(file);
      });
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
          // ignore
        }
      });
    }
  }

  window.addEventListener("error", () => {
    showToast("Something went wrong. Please refresh or export a backup.", "error");
  });

  window.addEventListener("unhandledrejection", () => {
    showToast("An unexpected action error occurred. Your saved records are safe.", "error");
  });

  window.ConnectaUI = {
    setActiveView,
    showToast,
    updateCounts,
    renderDirectory,
    refreshAll,
    validateMemberInput
  };

  document.addEventListener("DOMContentLoaded", () => {
    bindAuth();
    bindNavigation();
    bindRegistrationForm();
    bindLiveValidation(registerForm, "err-");
    bindLiveValidation(editForm, "edit-err-");
    bindDirectoryControls();
    bindComplaintControls();
    bindContactsControls();
    bindAlertsControls();
    bindModals();
    bindBackupControls();
    bindSyncControls();
    bindWelcomeTip();
    bindTutorial();

    const user = syncAuthChrome();
    refreshAll();
    if (user) {
      prefillComplaintFormFromUser();
      const initialHash = window.location.hash.replace("#", "").trim();
      const validView = initialHash && initialHash !== "auth" && document.getElementById(`view-${initialHash}`)
        ? initialHash
        : "dashboard";
      setActiveView(validView);
    } else {
      switchAuthTab("login");
      setActiveView("auth");
    }
  });
})();
