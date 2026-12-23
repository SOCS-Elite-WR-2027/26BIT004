(() => {
  "use strict";

  const views = Array.from(document.querySelectorAll(".view"));
  const navTriggers = Array.from(document.querySelectorAll("[data-nav]"));
  const mainNav = document.getElementById("mainNav");
  const menuToggle = document.getElementById("menuToggle");
  const toastRegion = document.getElementById("toastRegion");
  const registerForm = document.getElementById("registerForm");
  const dashTotalPlaceholder = document.getElementById("dashTotalPlaceholder");

  function setActiveView(viewName) {
    const targetId = `view-${viewName}`;
    const targetView = document.getElementById(targetId);
    if (!targetView) return;

    views.forEach((section) => {
      const active = section.id === targetId;
      section.classList.toggle("is-active", active);
      section.hidden = !active;
    });

    navTriggers.forEach((el) => {
      if (el.classList.contains("nav-btn")) {
        el.classList.toggle("is-active", el.dataset.nav === viewName);
      }
    });

    if (mainNav) mainNav.classList.remove("is-open");
    if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
  }

  function showToast(message, type = "info") {
    if (!toastRegion) return;
    const toast = document.createElement("div");
    toast.className = `toast ${type === "success" ? "is-success" : type === "error" ? "is-error" : ""}`;
    toast.textContent = message;
    toastRegion.appendChild(toast);
    window.setTimeout(() => toast.remove(), 3500);
  }

  function updateCounts() {
    if (!dashTotalPlaceholder || !window.ConnectaStore) return;
    const total = window.ConnectaStore.loadMembers().length;
    dashTotalPlaceholder.textContent = String(total);
  }

  function validateMemberInput(values) {
    const errors = {};
    const phoneDigits = (values.phone || "").replace(/\D/g, "");

    if (!values.fullName || values.fullName.trim().length < 2) {
      errors.fullName = "Please enter the member's full name (at least 2 characters).";
    }
    if (!values.phone || phoneDigits.length < 7 || phoneDigits.length > 15) {
      errors.phone = "Please enter a valid phone number (7 to 15 digits).";
    }
    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
    if (!values.address || values.address.trim().length < 4) {
      errors.address = "Please enter a complete street address or house number.";
    }
    if (!values.locality || values.locality.trim().length < 2) {
      errors.locality = "Please enter the locality or ward name.";
    }

    return errors;
  }

  function clearFormErrors(form) {
    form.querySelectorAll(".field-error").forEach((el) => {
      el.textContent = "";
    });
    form.querySelectorAll(".is-invalid").forEach((el) => {
      el.classList.remove("is-invalid");
    });
  }

  function showFormErrors(form, errors) {
    Object.entries(errors).forEach(([field, message]) => {
      const errorEl = form.querySelector(`#err-${field}`);
      const inputEl = form.querySelector(`[name="${field}"]`);
      if (errorEl) errorEl.textContent = message;
      if (inputEl) inputEl.classList.add("is-invalid");
    });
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
        showFormErrors(registerForm, errors);
        showToast("Please fix the highlighted fields before saving.", "error");
        return;
      }

      const saved = window.ConnectaStore.addMember(values);
      registerForm.reset();
      updateCounts();
      showToast(`${saved.fullName} has been registered in Connecta!`, "success");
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
        setActiveView(viewName);
        if (window.location.hash !== `#${viewName}`) {
          window.history.replaceState(null, "", `#${viewName}`);
        }
      });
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

  window.ConnectaUI = { setActiveView, showToast, updateCounts, validateMemberInput };

  document.addEventListener("DOMContentLoaded", () => {
    bindNavigation();
    bindRegistrationForm();
    updateCounts();
  });
})();
