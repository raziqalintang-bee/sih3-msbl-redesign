// Polyfill Popover kondisional untuk browser lama
if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js");
}

const header = document.getElementById("site-header");
const headerInner = header.querySelector(".header-pill");
const siteMenu = document.getElementById("site-menu");
const menuButton = document.getElementById("menu-button");

const tentangItem = header.querySelector(".nav-dropdown");
const tentangTrigger = document.getElementById("tentang-trigger");
const tentangMenu = document.getElementById("tentang-menu");

const ewsTrigger = document.getElementById("ews-trigger");
const ewsPanel = document.getElementById("ews-panel");

let lastCollapsedWidth = 0;
let hoverPreviewActive = false;

/**
 * Fallback posisi popover di bawah tombol pemicu jika browser belum mendukung CSS Anchor Positioning
 */
function positionAnchoredPopover(trigger, panel, alignEnd = false) {
  if (CSS.supports("position-area", "block-end")) return;

  const triggerRect = trigger.getBoundingClientRect();
  const panelRect = panel.getBoundingClientRect();
  const gap = 8;
  const margin = 12;

  let top = triggerRect.bottom + gap;
  if (top + panelRect.height > window.innerHeight - margin) {
    top = Math.max(margin, triggerRect.top - panelRect.height - gap);
  }

  let left = alignEnd ? triggerRect.right - panelRect.width : triggerRect.left;
  left = Math.min(Math.max(margin, left), Math.max(margin, window.innerWidth - panelRect.width - margin));

  panel.style.top = `${top}px`;
  panel.style.left = `${left}px`;
}

/**
 * Sinkronisasi layout navigasi inline (wide) vs popover drawer (narrow)
 * berdasarkan apakah seluruh elemen muat tanpa membungkus baris.
 */
function syncNavigationLayout() {
  const currentlyWide = header.classList.contains("is-wide");
  const currentWidth = headerInner.clientWidth;

  if (!currentlyWide && currentWidth <= lastCollapsedWidth) {
    return;
  }

  const wasMenuOpen = !currentlyWide && siteMenu.matches(":popover-open");

  header.classList.add("is-measuring", "is-wide");
  siteMenu.removeAttribute("popover");

  const brandEl = header.querySelector(".site-brand");
  const actionsEl = header.querySelector(".header-actions");
  const requiredWidth =
    brandEl.offsetWidth + siteMenu.scrollWidth + actionsEl.offsetWidth + 48;
  const fitsInline =
    headerInner.scrollWidth <= headerInner.clientWidth &&
    requiredWidth <= headerInner.clientWidth;

  if (fitsInline) {
    // Mode Desktop Inline
    tentangMenu.setAttribute("popover", "auto");
    tentangMenu.hidden = false;
    tentangTrigger.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-expanded", "false");
  } else {
    // Mode Mobile / Narrow Popover
    lastCollapsedWidth = currentWidth;
    header.classList.remove("is-wide");
    siteMenu.setAttribute("popover", "auto");

    tentangMenu.removeAttribute("popover");
    tentangMenu.hidden = true;
    tentangTrigger.setAttribute("aria-expanded", "false");

    if (wasMenuOpen) {
      siteMenu.showPopover();
    }
  }

  requestAnimationFrame(() => {
    header.classList.remove("is-measuring");
  });
}

// Toggle pengungkapan submenu Tentang saat mode narrow (mobile)
tentangTrigger.addEventListener("click", (event) => {
  if (header.classList.contains("is-wide")) {
    if (hoverPreviewActive) {
      hoverPreviewActive = false;
      event.preventDefault();
    }
    return;
  }

  const nextHidden = !tentangMenu.hidden;
  tentangMenu.hidden = nextHidden;
  tentangTrigger.setAttribute("aria-expanded", String(!nextHidden));
});

// Sinkronisasi aria-expanded & fallback posisi untuk submenu Tentang di mode wide
tentangMenu.addEventListener("toggle", (event) => {
  const isOpen = event.newState === "open";
  tentangTrigger.setAttribute("aria-expanded", String(isOpen));
  if (isOpen) {
    positionAnchoredPopover(tentangTrigger, tentangMenu, false);
  } else {
    hoverPreviewActive = false;
  }
});

// Hover preview halus di desktop untuk dropdown Tentang
tentangItem.addEventListener("pointerenter", (event) => {
  if (
    !header.classList.contains("is-wide") ||
    !window.matchMedia("(hover: hover)").matches ||
    event.pointerType === "touch"
  ) {
    return;
  }
  if (!tentangMenu.matches(":popover-open")) {
    hoverPreviewActive = true;
    try {
      tentangMenu.showPopover({ source: tentangTrigger });
    } catch {
      tentangMenu.showPopover();
    }
  }
});

tentangItem.addEventListener("pointerleave", (event) => {
  if (!header.classList.contains("is-wide") || event.pointerType === "touch") {
    return;
  }
  if (hoverPreviewActive && tentangMenu.matches(":popover-open")) {
    tentangMenu.hidePopover();
  }
});

tentangItem.addEventListener("focusout", (event) => {
  if (!header.classList.contains("is-wide")) return;
  if (event.relatedTarget && !tentangItem.contains(event.relatedTarget)) {
    if (tentangMenu.matches(":popover-open")) {
      tentangMenu.hidePopover();
    }
  }
});

// Sinkronisasi aria-expanded untuk drawer mobile & popover EWS
siteMenu.addEventListener("toggle", (event) => {
  menuButton.setAttribute("aria-expanded", String(event.newState === "open"));
});

ewsPanel.addEventListener("toggle", (event) => {
  const isOpen = event.newState === "open";
  ewsTrigger.setAttribute("aria-expanded", String(isOpen));
  if (isOpen) {
    positionAnchoredPopover(ewsTrigger, ewsPanel, true);
  }
});

// Tutup drawer mobile otomatis saat link anchor diklik
siteMenu.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link) return;

  if (!header.classList.contains("is-wide") && siteMenu.matches(":popover-open")) {
    siteMenu.hidePopover();
  }
  if (header.classList.contains("is-wide") && tentangMenu.matches(":popover-open")) {
    tentangMenu.hidePopover();
  }
});

// Bayangan halus saat halaman di-scroll
function syncScrollState() {
  header.classList.toggle("is-scrolled", window.scrollY > 8);
}

window.addEventListener("scroll", syncScrollState, { passive: true });
syncScrollState();

// ResizeObserver pada header untuk responsivitas otomatis saat font selesai dimuat
const resizeObserver = new ResizeObserver(() => {
  syncNavigationLayout();
});
resizeObserver.observe(header);
syncNavigationLayout();

if (document.fonts?.ready) {
  document.fonts.ready.then(() => syncNavigationLayout());
}

// Scroll-spy aktif hanya pada halaman Beranda (yang memiliki section #hidrologi)
const sectionIds = ["top", "hidrologi", "hidrometeorologi", "hidrogeologi"];
const navLinksBySection = new Map();
for (const id of sectionIds) {
  const link = siteMenu.querySelector(`a.nav-link[href="#${id}"], a.nav-link[href="index.html#${id}"]`);
  if (link) navLinksBySection.set(id, link);
}

const isHomePage = Boolean(document.getElementById("hidrologi"));

function setActiveNav(sectionId) {
  for (const [id, link] of navLinksBySection.entries()) {
    if (id === sectionId) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}

if (isHomePage) {
  function syncActiveNavByScroll() {
    const threshold = 180;
    let current = "top";
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (!el) continue;
      if (el.getBoundingClientRect().top <= threshold) {
        current = id;
      }
    }
    setActiveNav(current);
  }

  window.addEventListener("scroll", syncActiveNavByScroll, { passive: true });
  window.addEventListener("hashchange", syncActiveNavByScroll);
  syncActiveNavByScroll();
}

// Tombol melayang Kembali ke Atas
const backToTopBtn = document.getElementById("back-to-top");
if (backToTopBtn) {
  function syncBackToTop() {
    backToTopBtn.hidden = window.scrollY < 520;
  }
  window.addEventListener("scroll", syncBackToTop, { passive: true });
  syncBackToTop();

  backToTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// Toggle Dark / Light Mode (default selalu Light Mode saat pertama kali dibuka)
const themeToggleBtn = document.getElementById("theme-toggle");
const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
const THEME_KEY = "color-scheme";

function getStoredScheme() {
  try {
    return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

function applyScheme(scheme) {
  if (colorSchemeMeta) {
    colorSchemeMeta.content = scheme === "dark" ? "dark" : "light";
  }
}

if (themeToggleBtn && colorSchemeMeta) {
  themeToggleBtn.addEventListener("click", () => {
    const isDark = colorSchemeMeta.content === "dark";
    const target = isDark ? "light" : "dark";

    try {
      if (target === "dark") localStorage.setItem(THEME_KEY, "dark");
      else localStorage.removeItem(THEME_KEY);
    } catch {
      // Tetap terapkan tema di halaman meski storage diblokir
    }
    applyScheme(target);
  });

  window.addEventListener("storage", (event) => {
    if (event.key === THEME_KEY) {
      applyScheme(getStoredScheme());
    }
  });
}
