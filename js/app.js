(() => {
  "use strict";

  const views = Array.from(document.querySelectorAll(".view"));
  const navTriggers = Array.from(document.querySelectorAll("[data-nav]"));
  const mainNav = document.getElementById("mainNav");
  const menuToggle = document.getElementById("menuToggle");
  const toastRegion = document.getElementById("toastRegion");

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

  window.ConnectaUI = { setActiveView, showToast };

  document.addEventListener("DOMContentLoaded", bindNavigation);
})();
