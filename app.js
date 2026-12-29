// State persists in localStorage so Customer, Worker, Admin, and Owner views stay linked.

const STORAGE_KEYS = {
  ORDERS: "safavin_orders_v6",
  SERVICES: "safavin_services_v6",
  USER: "safavin_user_v6",
  PROMO_SLOTS: "safavin_promo_slots_v6",
  VOUCHERS: "safavin_vouchers_v6",
  TESTIMONIALS: "safavin_testimonials_v6",
  REFERRALS: "safavin_referrals_v6",
  STORE_SETTINGS: "safavin_store_settings_v6",
};

const state = {
  role: "customer",
  customerPage: "home",
  homeTab: "all",
  posterTab: "promo",
  searchQuery: "",
  services: loadServices().map(syncAreaBasePrice),
  orders: loadJSON(STORAGE_KEYS.ORDERS, window.SEED_ORDERS || []).map(normalizeOrder),
  vouchers: loadJSON(STORAGE_KEYS.VOUCHERS, window.SEED_VOUCHERS || []),
  testimonials: loadJSON(STORAGE_KEYS.TESTIMONIALS, window.TESTIMONIALS_DATA || []),
  user: loadJSON(STORAGE_KEYS.USER, null),
  referralCodes: loadJSON(STORAGE_KEYS.REFERRALS, []),
  promoSlotsLeft: loadJSON(STORAGE_KEYS.PROMO_SLOTS, window.STORE_CONFIG.promoOpeningSlotsLeft),
  storeSettings: loadStoreSettings(),
  ownerTab: "report",
  settingsDirty: false,
  qrisDraft: "",
  editingServiceId: null,
  serviceImageDraft: "",
  activeService: null,
  selectedVariantId: null,
  selectedSubAreaIds: [],
  selectedAddonIds: [],
  selectedSpeedId: "normal",
  selectedBundleIds: [],
  appliedVoucher: null,
  activeInvoiceOrderId: null,
  activeRoomOrderId: null,
  activeReviewOrderId: null,
  selectedReviewRating: 5,
  lastInvoiceText: "",
  heroSlideIndex: 0,
  openModalId: null,
  lastFocusedBeforeModal: null,
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(fallback));
  } catch {
    return JSON.parse(JSON.stringify(fallback));
  }
}

function saveJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
    return true;
  } catch {
    return false;
  }
}

// Every value typed by a buyer, worker, or owner goes through esc() before it reaches innerHTML.
const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

function esc(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
}

// Exploration services are priced per area, so "Mulai" always follows the cheapest area.
// Defaults saved before options carried a seedPrice, so a price change in data.js still reaches those browsers.
const OLD_DEFAULT_PRICES = { "daily-2k": 2000, "event-biasa": 12500, "main-event": 35000 };

function seedServices() {
  const seed = JSON.parse(JSON.stringify(window.SERVICES_DATA || []));
  seed.forEach((s) => [...(s.variants || []), ...(s.subAreas || [])].forEach((o) => (o.seedPrice = o.price)));
  return seed;
}

// Saved services keep prices the owner changed and the on/off status; everything else comes from data.js.
function loadServices() {
  const seed = seedServices();
  const saved = loadJSON(STORAGE_KEYS.SERVICES, null);
  if (!Array.isArray(saved)) return seed;
  const keepPrices = (options, savedOptions = []) =>
    (options || []).forEach((o) => {
      const old = savedOptions.find((x) => x.id === o.id);
      if (!old) return;
      const oldDefault = old.seedPrice === undefined ? OLD_DEFAULT_PRICES[o.id] : old.seedPrice;
      if (old.price !== oldDefault) o.price = old.price;
    });
  const merged = saved
    .map((old) => {
      if (old.custom) return old;
      const svc = seed.find((s) => s.id === old.id);
      if (!svc) return null;
      svc.active = old.active;
      keepPrices(svc.variants, old.variants);
      if (svc.variants) svc.basePrice = svc.variants[0].price;
      keepPrices(svc.subAreas, old.subAreas);
      return svc;
    })
    .filter(Boolean);
  return [...merged, ...seed.filter((s) => !merged.includes(s))];
}

function syncAreaBasePrice(svc) {
  if (svc.subAreas && svc.subAreas.length) svc.basePrice = Math.min(...svc.subAreas.map((a) => a.price));
  return svc;
}

// Only services marked "Promo Slot" use the opening quota; a borongan order can use several.
function promoSlotsNeeded(svc) {
  if (typeof svc.promoSlotCount === "number") return svc.promoSlotCount;
  return svc.status === "Promo Slot" ? 1 : 0;
}

function isPromoSoldOut(svc) {
  return promoSlotsNeeded(svc) > state.promoSlotsLeft;
}

// paidAmount only counts money Admin has verified; payNow is what the buyer owes first.
function isRekberOrder(o) {
  return String(o.payScheme || "").startsWith("Rekber");
}

function amountDue(o) {
  if (o.status === "Menunggu Bayar") return o.payNow;
  return Math.max(0, (o.total || 0) - (o.paidAmount || 0));
}

// Rekber platforms hold the money until the buyer confirms, so it is not store cash before that.
function cashReceived(o) {
  return isRekberOrder(o) && o.status !== "Selesai" ? 0 : o.paidAmount || 0;
}

function paymentLabel(o) {
  return isRekberOrder(o) ? o.payScheme : `${o.payment} (${o.payScheme})`;
}

const WORKABLE_STATUSES = ["Antrian", "Dikerjakan", "Menunggu Konfirmasi", "Mediasi CS (Garansi)"];

function canWorkOn(o) {
  return WORKABLE_STATUSES.includes(o.status);
}

function archiveVerifiedProof(o) {
  if (!o.paymentProofName) return;
  o.dpProofName = o.paymentProofName;
  o.dpProofData = o.paymentProofData;
  o.paymentProofName = "";
  o.paymentProofData = "";
}

// Orders saved before payNow existed stored the unpaid bill in paidAmount.
function normalizeOrder(o) {
  if (typeof o.payNow === "number") return o;
  o.payNow = o.paidAmount || 0;
  if (o.status === "Menunggu Bayar") o.paidAmount = 0;
  else if (o.paidAmount < o.total) archiveVerifiedProof(o);
  return o;
}

function formatRupiah(n) {
  return "Rp " + Number(n || 0).toLocaleString("id-ID");
}

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add("hidden"), 2600);
}

// Trap Tab inside the active modal and restore focus to its trigger on close or Escape.
const FOCUSABLE_SELECTOR = 'a[href], button:not(:disabled), textarea:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])';

function openAccessibleModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  state.lastFocusedBeforeModal = document.activeElement;
  state.openModalId = modalId;
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  const focusables = Array.from(modal.querySelectorAll(FOCUSABLE_SELECTOR)).filter((el) => el.offsetParent !== null);
  if (focusables.length > 0) focusables[0].focus();
}

function closeAccessibleModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  if (state.openModalId === modalId) {
    state.openModalId = null;
    const prev = state.lastFocusedBeforeModal;
    state.lastFocusedBeforeModal = null;
    if (prev && typeof prev.focus === "function" && document.contains(prev)) {
      prev.focus();
    }
  }
}

document.addEventListener("keydown", (e) => {
  if (!state.openModalId) return;
  const modal = document.getElementById(state.openModalId);
  if (!modal || modal.classList.contains("hidden")) return;

  if (e.key === "Escape") {
    e.preventDefault();
    const closeMap = {
      invoiceModal: closeInvoiceModal,
      proofPreviewModal: closeProofPreviewModal,
      reviewModal: closeReviewModal,
      orderRoomModal: closeOrderRoom,
      authModal: closeAuthModal,
      memberModal: closeMemberModal,
      customJokiModal: closeCustomJokiModal,
    };
    const fn = closeMap[state.openModalId];
    if (fn) fn();
    else closeAccessibleModal(state.openModalId);
    return;
  }

  if (e.key === "Tab") {
    const focusables = Array.from(modal.querySelectorAll(FOCUSABLE_SELECTOR)).filter((el) => el.offsetParent !== null);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

const ALL_VIEWS = [
  "viewHome",
  "viewOrderPage",
  "viewTrack",
  "viewCalc",
  "viewPricelist",
  "viewFaq",
  "viewWorkerDashboard",
  "viewAdminDashboard",
  "viewOwnerDashboard",
];

function hideAllViews() {
  ALL_VIEWS.forEach((id) => document.getElementById(id).classList.add("hidden"));
}

function toggleMobileSearch() {
  const wrap = document.getElementById("mobileSearchWrap");
  const btn = document.getElementById("mobileSearchToggleBtn");
  if (!wrap) return;
  const willOpen = wrap.classList.contains("hidden");
  wrap.classList.toggle("hidden", !willOpen);
  if (btn) btn.setAttribute("aria-expanded", String(willOpen));
  if (willOpen) {
    const inp = document.getElementById("mobileSearchInput");
    if (inp) inp.focus();
  }
}

function syncFloatingChrome() {
  const isOrderPage = state.role === "customer" && state.customerPage === "order";
  const isPosterPage = state.role === "customer" && state.customerPage === "pricelist";
  const isCustomer = state.role === "customer";
  const floatChat = document.getElementById("floatingChatBtn");
  const mobileBar = document.getElementById("mobileOrderStickyBar");
  const bottomNav = document.getElementById("mobileBottomNav");

  if (floatChat) floatChat.style.display = (!isCustomer || isOrderPage || isPosterPage) ? "none" : "";
  if (mobileBar) mobileBar.classList.toggle("hidden", !isOrderPage);
  if (bottomNav) bottomNav.style.display = (isOrderPage || !isCustomer) ? "none" : "";
}

function switchRole(role) {
  state.role = role;
  const sel = document.getElementById("roleSwitcherSelect");
  if (sel) sel.value = role;

  const subNav = document.getElementById("storeSubNav");
  if (subNav) {
    subNav.classList.toggle("md:block", role === "customer");
    subNav.classList.toggle("hidden", true);
  }

  const roleBanner = document.getElementById("activeRoleBanner");
  const roleLabels = {
    worker: "Dashboard Penjoki / Worker",
    admin: "Dashboard Admin CS / Kasir",
    owner: "Dashboard Owner (Founder)",
  };
  if (roleBanner) {
    roleBanner.classList.toggle("hidden", role === "customer");
    if (role !== "customer") {
      document.getElementById("activeRoleBannerLabel").textContent = roleLabels[role] || role;
    }
  }

  hideAllViews();
  if (role === "customer") {
    showCustomerPage(state.customerPage === "order" ? "home" : state.customerPage);
  } else if (role === "worker") {
    document.getElementById("viewWorkerDashboard").classList.remove("hidden");
    renderWorkerDashboard();
    syncFloatingChrome();
  } else if (role === "admin") {
    document.getElementById("viewAdminDashboard").classList.remove("hidden");
    renderAdminDashboard();
    syncFloatingChrome();
  } else if (role === "owner") {
    document.getElementById("viewOwnerDashboard").classList.remove("hidden");
    renderOwnerDashboard();
    switchOwnerTab(state.ownerTab);
    syncFloatingChrome();
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showCustomerPage(page) {
  state.role = "customer";
  state.customerPage = page;
  const sel = document.getElementById("roleSwitcherSelect");
  if (sel) sel.value = "customer";

  const roleBanner = document.getElementById("activeRoleBanner");
  if (roleBanner) roleBanner.classList.add("hidden");

  const subNav = document.getElementById("storeSubNav");
  if (subNav) {
    subNav.classList.add("md:block");
    subNav.classList.add("hidden");
  }

  hideAllViews();

  const map = {
    home: "viewHome",
    order: "viewOrderPage",
    track: "viewTrack",
    calc: "viewCalc",
    pricelist: "viewPricelist",
    faq: "viewFaq",
  };
  document.getElementById(map[page] || "viewHome").classList.remove("hidden");

  document.querySelectorAll(".subnav-btn").forEach((btn) => {
    const active = btn.dataset.nav === (page === "order" ? "home" : page);
    if (active) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
    btn.classList.toggle("text-teal-800", active);
    btn.classList.toggle("bg-teal-50", active);
    btn.classList.toggle("font-semibold", active);
    btn.classList.toggle("text-slate-700", !active);
    btn.classList.toggle("font-medium", !active);
  });

  document.querySelectorAll(".mnav-btn").forEach((btn) => {
    const active = btn.dataset.mnav === (page === "order" ? "home" : page);
    if (active) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
    btn.classList.toggle("text-teal-800", active);
    btn.classList.toggle("font-semibold", active);
    btn.classList.toggle("text-slate-600", !active);
    btn.classList.toggle("font-medium", !active);
  });

  if (page === "home") {
    renderLiveWorkerQueue();
    renderCatalogGrid();
    renderTestimonials();
  } else if (page === "track") {
    renderCustomerOrdersList();
  } else if (page === "calc") {
    updateQuickCalc();
    renderMultiBundleCalc();
  } else if (page === "pricelist") {
    renderPricelistPoster();
  }
  syncFloatingChrome();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

const HERO_SLIDES = [
  {
    label: "1/3 · Promo Opening",
    title: "Joki Genshin & HSR Manual, Langsung Checkout",
    subtitle: "Dikerjakan 100% manual oleh tim Alvin, Fariz, dan Sandi. Bisa bayar QRIS, DP 50%, atau Rekber, lalu pantau status login penjoki di Order Room.",
    ctaLabel: "Pesan Promo Opening 20K",
    action: () => openOrderPage("gi-bundle-starter-care"),
    bgArt: "assets/cards/gi-mondstadt.png",
    mascot: { pose: "hero", w: 578, h: 640, alt: "Maskot Safavin Store memegang controller" },
    itemA: "assets/cards/gi-if.png",
    itemB: "assets/cards/hsr-pass.png",
  },
  {
    label: "2/3 · Explore & IF",
    title: "Eksplorasi 100% Map & Joki Intertwined Fate",
    subtitle: "Dari Mondstadt hingga Natlan dan Nod-Krai, hitung estimasi IF ke Primogem atau target persen eksplorasi secara langsung sebelum checkout.",
    ctaLabel: "Pesan Joki Intertwined Fate",
    action: () => openOrderPage("gi-intertwined-fate"),
    bgArt: "assets/cards/gi-natlan.png",
    mascot: { pose: "explore", w: 370, h: 466, alt: "Maskot Safavin Store memegang peta dan kompas" },
    itemA: "assets/cards/gi-compass.png",
    itemB: "assets/cards/gi-primogem.png",
  },
  {
    label: "3/3 · Honkai: Star Rail",
    title: "Clear MoC, PF, AS & Rawat Akun HSR",
    subtitle: "Jaga Trailblaze Power harian tetap terpakai atau tuntaskan Endgame Trio dan Divergent Universe bersama tim HSR kami.",
    ctaLabel: "Lihat Paket Honkai: Star Rail",
    action: () => {
      setHomeTab("hsr");
      const grid = document.getElementById("catalogGrid");
      if (grid) grid.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    bgArt: "assets/cards/hsr-express.png",
    mascot: { pose: "trophy", w: 392, h: 469, alt: "Maskot Safavin Store mengangkat piala" },
    itemA: "assets/cards/hsr-power.png",
    itemB: "assets/cards/hsr-jade.png",
  },
];

const HERO_MASCOT_LAYERS = { heroMascotTail: "tail", heroMascotImg: "body", heroMascotBlink: "blink" };

function heroLayerSrc(pose, layer) {
  return `assets/mascot/hero/${pose}-${layer}.webp`;
}

function setHeroMascot(mascot) {
  const wrap = document.getElementById("heroMascot");
  if (!wrap) return;
  wrap.dataset.pose = mascot.pose;
  Object.entries(HERO_MASCOT_LAYERS).forEach(([id, layer]) => {
    const img = document.getElementById(id);
    img.width = mascot.w;
    img.height = mascot.h;
    img.src = heroLayerSrc(mascot.pose, layer);
  });
  document.getElementById("heroMascotImg").alt = mascot.alt;
}

// Load the other poses early so the three layers switch together.
window.addEventListener("load", () => {
  HERO_SLIDES.slice(1).forEach((s) => {
    Object.values(HERO_MASCOT_LAYERS).forEach((layer) => {
      new Image().src = heroLayerSrc(s.mascot.pose, layer);
    });
  });
});

function toggleHeroMotion() {
  const btn = document.getElementById("heroMotionBtn");
  const paused = document.getElementById("heroMascot").classList.toggle("is-paused");
  const label = paused ? "Putar animasi maskot" : "Jeda animasi maskot";
  btn.classList.toggle("is-paused", paused);
  btn.setAttribute("aria-label", label);
  btn.title = label;
}

function setHeroSlide(idx) {
  const safeIdx = ((idx % HERO_SLIDES.length) + HERO_SLIDES.length) % HERO_SLIDES.length;
  state.heroSlideIndex = safeIdx;
  const s = HERO_SLIDES[safeIdx];
  const titleEl = document.getElementById("heroTitle");
  const subEl = document.getElementById("heroSubtitle");
  const ctaEl = document.getElementById("heroPrimaryCta");
  const bgEl = document.getElementById("heroBgArtImg");
  const itemAEl = document.getElementById("heroItemIconA");
  const itemBEl = document.getElementById("heroItemIconB");
  const labelEl = document.getElementById("heroSlideLabel");

  if (titleEl) titleEl.textContent = s.title;
  if (subEl) subEl.textContent = s.subtitle;
  if (ctaEl) ctaEl.textContent = s.ctaLabel;
  if (bgEl) bgEl.src = s.bgArt;
  setHeroMascot(s.mascot);
  if (itemAEl) itemAEl.src = s.itemA;
  if (itemBEl) itemBEl.src = s.itemB;
  if (labelEl) labelEl.textContent = s.label;

  document.querySelectorAll(".hero-slide-dot-hit").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(Number(btn.dataset.slide) === safeIdx));
  });
}

function handleHeroPrimaryCta() {
  const s = HERO_SLIDES[state.heroSlideIndex] || HERO_SLIDES[0];
  if (s && typeof s.action === "function") s.action();
}

const SERVICE_ARTWORK = {
  "gi-bundle-starter-care": { img: "assets/cards/gi-mondstadt.png", badgeIcon: "assets/cards/gi-resin.png" },
  "gi-bundle-story-explore": { img: "assets/cards/gi-sumeru.png", badgeIcon: "assets/cards/gi-quest.png" },
  "gi-bundle-reguler": { img: "assets/cards/gi-natlan.png", badgeIcon: "assets/cards/gi-primogem.png" },
  "hsr-bundle-starter": { img: "assets/cards/hsr-express.png", badgeIcon: "assets/cards/hsr-power.png" },
  "hsr-bundle-story-map": { img: "assets/cards/hsr-penacony.png", badgeIcon: "assets/cards/hsr-jade.png" },
  "hsr-bundle-reguler": { img: "assets/cards/hsr-amphoreus.png", badgeIcon: "assets/cards/hsr-pass.png" },
  "gi-rawat-akun": { img: "assets/cards/gi-dragonspine.png", badgeIcon: "assets/cards/gi-resin.png" },
  "gi-intertwined-fate": { img: "assets/cards/gi-if.png", badgeIcon: "assets/cards/gi-if.png", isIcon: true },
  "gi-endgame": { img: "assets/cards/gi-abyss.png", badgeIcon: "assets/cards/gi-primogem.png" },
  "gi-explore-mondstadt-liyue": { img: "assets/cards/gi-liyue.png", badgeIcon: "assets/cards/gi-compass.png" },
  "gi-explore-inazuma-sumeru": { img: "assets/cards/gi-inazuma.png", badgeIcon: "assets/cards/gi-compass.png" },
  "gi-explore-fontaine-natlan": { img: "assets/cards/gi-fontaine.png", badgeIcon: "assets/cards/gi-compass.png" },
  "gi-explore-nodkrai": { img: "assets/cards/gi-nodkrai.png", badgeIcon: "assets/cards/gi-compass.png" },
  "gi-quest-utility": { img: "assets/cards/gi-theater.png", badgeIcon: "assets/cards/gi-quest.png" },
  "hsr-rawat-akun": { img: "assets/cards/hsr-herta.png", badgeIcon: "assets/cards/hsr-power.png" },
  "hsr-endgame": { img: "assets/cards/hsr-endgame.png", badgeIcon: "assets/cards/hsr-jade.png" },
  "hsr-story-explore": { img: "assets/cards/hsr-luofu.png", badgeIcon: "assets/cards/hsr-pass.png" },
};

SERVICE_ARTWORK["custom-explore-pct"] = { img: "assets/cards/gi-natlan.png", badgeIcon: "assets/cards/gi-compass.png" };

const GAME_ICONS = {
  genshin: "assets/games/genshin-icon.png",
  hsr: "assets/games/hsr-icon.png",
};

function getGameIcon(gameOrLabel) {
  const s = String(gameOrLabel || "").toLowerCase();
  return s.includes("hsr") || s.includes("star rail") ? GAME_ICONS.hsr : GAME_ICONS.genshin;
}

function getServiceThumb(serviceId, game) {
  const art = SERVICE_ARTWORK[serviceId];
  if (art) return art;
  const uploaded = state.services.find((s) => s.id === serviceId && s.image);
  if (uploaded) return { img: uploaded.image };
  return {
    img: game === "hsr" ? "assets/cards/hsr-pass.png" : "assets/cards/gi-primogem.png",
    badgeIcon: game === "hsr" ? "assets/cards/hsr-pass.png" : "assets/cards/gi-primogem.png",
    isIcon: true,
  };
}

function getTileOptionVisual(svc, item) {
  const id = (item && item.id) || "";
  if (id.startsWith("if-")) return { src: "assets/cards/gi-if.png", isIcon: true };
  if (id.startsWith("m-dragonspine")) return { src: "assets/cards/gi-dragonspine.png", isIcon: false };
  if (id.startsWith("m-")) return { src: "assets/cards/gi-mondstadt.png", isIcon: false };
  if (id.startsWith("l-")) return { src: "assets/cards/gi-liyue.png", isIcon: false };
  if (id.startsWith("i-")) return { src: "assets/cards/gi-inazuma.png", isIcon: false };
  if (id.startsWith("s-")) return { src: "assets/cards/gi-sumeru.png", isIcon: false };
  if (id.startsWith("f-")) return { src: "assets/cards/gi-fontaine.png", isIcon: false };
  if (id.startsWith("n-")) return { src: "assets/cards/gi-natlan.png", isIcon: false };
  if (id.startsWith("nk-") || id.startsWith("sz-")) return { src: "assets/cards/gi-nodkrai.png", isIcon: false };
  if (id.startsWith("it-")) return { src: "assets/cards/gi-theater.png", isIcon: false };
  if (id === "abyss" || id === "so" || id === "endgame-duo") return { src: "assets/cards/gi-abyss.png", isIcon: false };
  if (id.startsWith("hsr-du") || id === "du-weekly" || id === "hsr-gng") return { src: "assets/cards/hsr-du.png", isIcon: false };
  if (id.startsWith("hsr-floor") || id === "hsr-full" || id.startsWith("endgame-trio")) return { src: "assets/cards/hsr-endgame.png", isIcon: false };
  if (id.startsWith("hsr-daily") || id.startsWith("hsr-weekly") || id.startsWith("hsr-monthly") || id.startsWith("tb-starter") || id === "astral-sibuk") return { src: "assets/cards/hsr-power.png", isIcon: true };
  if (id.startsWith("hsr-")) return { src: "assets/cards/hsr-pass.png", isIcon: true };
  if (id.startsWith("daily-") || id.startsWith("weekly-") || id.startsWith("monthly-") || id.startsWith("patch-") || id === "starter-care" || id === "sultan-sibuk") return { src: "assets/cards/gi-resin.png", isIcon: true };
  if (id === "story" || id === "archon" || id.includes("event") || id === "story-explore-mini") return { src: "assets/cards/gi-quest.png", isIcon: true };
  const fallback = getServiceThumb(svc.id, svc.game);
  return { src: fallback.badgeIcon || fallback.img, isIcon: Boolean(fallback.badgeIcon || fallback.isIcon) };
}

function setHomeTab(tab) {
  state.homeTab = tab;
  document.querySelectorAll(".home-tab").forEach((btn) => {
    const active = btn.dataset.tab === tab;
    btn.setAttribute("aria-selected", String(active));
    btn.classList.toggle("btn-primary", active);
    btn.classList.toggle("btn-outline", !active);
  });
  renderCatalogGrid();
}

function resetHomeFilter() {
  state.homeTab = "all";
  state.searchQuery = "";
  const gInp = document.getElementById("globalSearchInput");
  const mInp = document.getElementById("mobileSearchInput");
  if (gInp) gInp.value = "";
  if (mInp) mInp.value = "";
  setHomeTab("all");
}

function toggleCatalogSpinnerPause() {
  const sp = document.getElementById("catalogSpinner");
  const btn = document.getElementById("catalogPauseSpinBtn");
  if (!sp || !btn) return;
  const paused = sp.classList.toggle("is-paused");
  btn.setAttribute("aria-pressed", String(paused));
  btn.textContent = paused ? "Lanjutkan Animasi" : "Jeda Animasi";
}

function reloadCatalogFromSeed() {
  const loading = document.getElementById("catalogLoading");
  const err = document.getElementById("catalogError");
  const grid = document.getElementById("catalogGrid");
  if (err) err.classList.add("hidden");
  if (grid) grid.innerHTML = "";
  if (loading) loading.classList.remove("hidden");

  setTimeout(() => {
    state.services = seedServices();
    saveJSON(STORAGE_KEYS.SERVICES, state.services);
    if (loading) loading.classList.add("hidden");
    renderCatalogGrid();
  }, 250);
}

// Ignores punctuation, so "nod krai", "nodkrai", and "Nod-Krai" all find the same services.
function matchesSearch(svc, query) {
  const options = (svc.variants || svc.subAreas || []).map((x) => x.label).join(" ");
  const words = `${svc.title} ${svc.description} ${svc.category} ${svc.gameLabel} ${svc.game} ${options}`.toLowerCase().split(/[^a-z0-9]+/);
  const queryWords = query.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  if (queryWords.length === 0) return false;
  const joined = queryWords.join("");
  return queryWords.every((qw) => words.some((w) => w.includes(qw))) || (joined.length >= 5 && words.join("").includes(joined));
}

function renderCatalogGrid() {
  const grid = document.getElementById("catalogGrid");
  const empty = document.getElementById("catalogEmpty");
  const err = document.getElementById("catalogError");
  const loading = document.getElementById("catalogLoading");

  if (loading) loading.classList.add("hidden");

  if (!Array.isArray(state.services) || state.services.length === 0) {
    grid.innerHTML = "";
    empty.classList.add("hidden");
    if (err) err.classList.remove("hidden");
    document.getElementById("homeCountLabel").textContent = "0 layanan";
    return;
  }
  if (err) err.classList.add("hidden");

  const q = state.searchQuery.trim();
  const list = state.services.filter((svc) => {
    if (svc.active === false) return false;
    if (state.homeTab === "promo" && svc.category !== "Bundling & Promo") return false;
    if (state.homeTab === "genshin" && svc.game !== "genshin") return false;
    if (state.homeTab === "hsr" && svc.game !== "hsr") return false;
    if (q) {
      if (!matchesSearch(svc, q)) return false;
    }
    return true;
  });

  document.getElementById("homeCountLabel").textContent = `${list.length} layanan`;

  if (list.length === 0) {
    grid.innerHTML = "";
    empty.classList.remove("hidden");
    return;
  }
  empty.classList.add("hidden");

  grid.innerHTML = list
    .map((svc) => {
      const art = SERVICE_ARTWORK[svc.id] || { img: svc.image || (svc.game === "hsr" ? "assets/cards/hsr-express.png" : "assets/cards/gi-mondstadt.png") };
      const bgMedia = art.isIcon
        ? `<div class="absolute inset-0 art-if flex items-center justify-center">
             <img src="${art.img}" alt="" width="96" height="96" class="h-24 w-24 object-contain drop-shadow-xl transition-transform duration-300 group-hover:scale-110" />
           </div>`
        : `<img src="${art.img}" alt="" width="320" height="144" class="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
           <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-slate-950/20"></div>`;

      const badgeIconHTML = !art.isIcon && art.badgeIcon
        ? `<img src="${art.badgeIcon}" alt="" width="32" height="32" class="relative z-10 h-8 w-8 rounded-lg bg-slate-950/80 p-1 border border-white/25 object-contain" />`
        : "";

      const isPromo = svc.category === "Bundling & Promo";
      const soldOut = isPromoSoldOut(svc);
      const badgeCls = isPromo && !soldOut
        ? "bg-amber-400 text-slate-950 font-extrabold"
        : "bg-slate-950/85 text-white border border-white/20 font-bold";

      return `
      <button type="button" onclick="openOrderPage('${svc.id}')" class="catalog-tile ${isPromo ? "is-promo" : ""} group flex flex-col">
        <div class="tile-artwork">
          ${bgMedia}
          <div class="relative z-10 flex items-center justify-between gap-1">
            <span class="rounded-full px-2.5 py-0.5 text-[10px] uppercase tracking-wide ${badgeCls}">${soldOut ? "Slot Habis" : svc.discountLabel || svc.category}</span>
            ${badgeIconHTML}
          </div>
          <div class="relative z-10 mt-auto">
            <span class="inline-block rounded-md bg-slate-950/85 border border-white/20 px-2.5 py-0.5 tabular-nums text-xs font-semibold text-white">Mulai ${formatRupiah(svc.basePrice)}</span>
          </div>
        </div>
        <div class="p-3.5 space-y-1.5 w-full">
          <span class="flex items-center gap-1.5 text-xs font-semibold ${svc.game === "hsr" ? "text-violet-700" : "text-teal-700"}">
            <img src="${getGameIcon(svc.game)}" alt="" width="18" height="18" class="h-[18px] w-[18px] rounded object-cover shrink-0 border border-border" />
            <span class="truncate">${svc.gameLabel}</span>
          </span>
          <span class="block text-sm font-semibold text-slate-900 leading-snug line-clamp-2">${esc(svc.title)}</span>
        </div>
      </button>`;
    })
    .join("");
}

function workerAvatarImg(workerName) {
  const w = window.STORE_CONFIG.workers.find((x) => x.name === workerName);
  return w ? `<img src="${w.avatar}" alt="" width="24" height="24" class="worker-avatar worker-avatar--sm" />` : "";
}

function renderLiveWorkerQueue() {
  const el = document.getElementById("liveWorkerQueueGrid");
  if (!el) return;
  let readyCount = 0;

  el.innerHTML = window.STORE_CONFIG.workers
    .map((w) => {
      const activeCount = state.orders.filter(
        (o) => o.assignedWorker === w.name && (o.status === "Dikerjakan" || o.status === "Antrian")
      ).length;
      const isBusy = activeCount > 0;
      if (!isBusy) readyCount += 1;
      const shortName = w.shortName || w.name.split(" ")[0];
      const handlesGi = w.name.includes("Genshin") || w.id === "w-ext1";
      const handlesHsr = w.name.includes("HSR") || w.id === "w-ext1";
      const gameBadges = [
        handlesGi ? `<img src="${GAME_ICONS.genshin}" alt="Genshin Impact" width="18" height="18" class="h-[18px] w-[18px] rounded object-cover border border-border" />` : "",
        handlesHsr ? `<img src="${GAME_ICONS.hsr}" alt="Honkai: Star Rail" width="18" height="18" class="h-[18px] w-[18px] rounded object-cover border border-border" />` : "",
      ].filter(Boolean).join("");

      return `
        <div class="rounded-xl border border-border bg-slate-50 p-3 space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <img src="${w.avatar || "assets/mascot-wave.png"}" alt="Avatar ${shortName}" width="52" height="52" class="worker-avatar" />
              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  <p class="text-xs font-extrabold text-slate-900 truncate">${shortName}</p>
                  <span class="rounded bg-teal-100 px-1.5 py-0.5 text-[10px] font-bold text-teal-800">${w.roleBadge || "Team"}</span>
                </div>
                <p class="text-[11px] text-slate-600 truncate">${w.specialty}</p>
              </div>
            </div>
            <span class="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${isBusy ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-800"}">
              ${isBusy ? `${activeCount} Antri` : "Ready"}
            </span>
          </div>
          <div class="flex items-center justify-between border-t border-border pt-2 text-[11px] text-slate-600">
            <span class="inline-flex items-center gap-1">${gameBadges}</span>
            <strong class="font-mono text-slate-800">${w.activeHours || "-"}</strong>
          </div>
        </div>`;
    })
    .join("");

  const readySummary = document.getElementById("liveReadySummary");
  if (readySummary) {
    readySummary.textContent = `${readyCount}/${window.STORE_CONFIG.workers.length} Penjoki Ready Sekarang`;
  }
}

function renderTestimonials() {
  const grid = document.getElementById("testimonialsGrid");
  const badge = document.getElementById("testimonialsCountBadge");
  if (!grid) return;

  if (badge) {
    badge.textContent = state.testimonials.length > 0
      ? `${state.testimonials.length} ulasan tersimpan`
      : "Belum ada ulasan";
  }

  if (state.testimonials.length === 0) {
    grid.innerHTML = `
      <div class="md:col-span-3 rounded-2xl border border-border bg-white p-6 text-center space-y-2">
        <img src="assets/mascot/mascot-heart-thanks.png" alt="" width="71" height="112" class="mascot-state" />
        <p class="text-base font-semibold text-slate-900">Belum ada ulasan pembeli tersimpan</p>
        <p class="text-sm text-slate-600 max-w-md mx-auto">Kami hanya menampilkan ulasan yang dikirim langsung dari order yang selesai. Kamu bisa menguji alur kirim ulasan lewat halaman Cek Order.</p>
        <div class="pt-1">
          <button type="button" onclick="showCustomerPage('track')" class="btn-outline text-sm">Lihat Halaman Cek Order</button>
        </div>
      </div>`;
    return;
  }

  grid.innerHTML = state.testimonials
    .map(
      (t) => `
    <div class="rounded-2xl border border-border bg-white p-4 space-y-2">
      <div class="flex items-center justify-between gap-2">
        <div class="min-w-0">
          <p class="text-sm font-bold text-slate-900 truncate">${esc(t.buyer)}</p>
          <p class="text-xs font-medium text-teal-800 truncate">${esc(t.game)} · ${esc(t.service)}</p>
        </div>
        <span class="text-xs font-bold text-amber-700 shrink-0" aria-label="Rating ${t.rating || 5} dari 5">${"★".repeat(t.rating || 5)}</span>
      </div>
      <p class="text-xs text-slate-700 leading-relaxed">"${esc(t.comment)}"</p>
      <p class="text-[11px] text-slate-600">${esc(t.date)}</p>
    </div>`
    )
    .join("");
}

function openOrderPage(serviceId, options = {}) {
  const svc = options.customService || state.services.find((s) => s.id === serviceId);
  if (!svc) return;
  state.activeService = svc;
  renderPaymentOptions();
  state.selectedAddonIds = [];
  state.selectedSpeedId = "normal";
  state.appliedVoucher = null;
  const vInput = document.getElementById("opVoucherInput");
  if (vInput) vInput.value = "";
  const vFb = document.getElementById("opVoucherFeedback");
  if (vFb) {
    vFb.innerHTML = 'Coba kode <button type="button" onclick="quickFillVoucher(\'SAFAVIN5K\')" class="tap-area font-mono font-bold text-teal-800 underline cursor-pointer">SAFAVIN5K</button> atau <button type="button" onclick="quickFillVoucher(\'THREADS10\')" class="tap-area font-mono font-bold text-teal-800 underline cursor-pointer">THREADS10</button>';
  }

  document.getElementById("opGameBadge").textContent = svc.gameLabel;
  const opGameIcon = document.getElementById("opGameIcon");
  if (opGameIcon) opGameIcon.src = getGameIcon(svc.game || svc.gameLabel);
  document.getElementById("opCatBadge").textContent = svc.category;
  const opEtaBadge = document.getElementById("opEtaBadge");
  if (opEtaBadge) {
    opEtaBadge.textContent = svc.eta ? `Estimasi ${svc.eta}` : "Sesuai Antrian";
  }
  document.getElementById("opTitle").textContent = svc.title;
  document.getElementById("opDesc").textContent = svc.description;
  document.getElementById("sumServiceTitle").textContent = svc.title;

  const art = getServiceThumb(svc.id, svc.game);
  const opBannerBg = document.getElementById("opBannerBgImg");
  if (opBannerBg) {
    opBannerBg.src = art.isIcon
      ? (svc.game === "hsr" ? "assets/cards/hsr-express.png" : "assets/cards/gi-fontaine.png")
      : art.img;
  }
  const opHeroImg = document.getElementById("opHeroImg");
  if (opHeroImg) {
    opHeroImg.src = art.img;
    opHeroImg.alt = svc.title;
    opHeroImg.className = art.isIcon ? "h-12 w-12 object-contain" : "h-full w-full object-cover";
  }
  const sumImg = document.getElementById("sumServiceImg");
  if (sumImg) {
    sumImg.src = art.badgeIcon || art.img;
    sumImg.className = (art.badgeIcon || art.isIcon)
      ? "h-6 w-6 rounded-md object-contain bg-slate-900 p-0.5 border border-border shrink-0"
      : "h-6 w-6 rounded-md object-cover bg-slate-100 border border-border shrink-0";
  }

  if (svc.variants && svc.variants.length) {
    const preset = svc.variants.find((v) => v.id === options.presetVariantId);
    state.selectedVariantId = (preset || svc.variants[0]).id;
    state.selectedSubAreaIds = [];
  } else if (svc.subAreas && svc.subAreas.length) {
    state.selectedVariantId = null;
    state.selectedSubAreaIds = [svc.subAreas[0].id];
  }

  const qtyRow = document.getElementById("opQtyRow");
  const qtyInput = document.getElementById("opQtyInput");
  if (svc.allowQty) {
    qtyRow.classList.remove("hidden");
    qtyRow.classList.add("flex");
    document.getElementById("opQtyLabel").textContent = svc.qtyLabel || "Jumlah";
    qtyInput.value = options.presetQty || 1;
    qtyInput.max = svc.maxQty || 99;
  } else {
    qtyRow.classList.add("hidden");
    qtyRow.classList.remove("flex");
    qtyInput.value = 1;
  }

  const addonsWrap = document.getElementById("opAddonsWrap");
  const addonsList = document.getElementById("opAddonsList");
  if (svc.addons && svc.addons.length) {
    addonsWrap.classList.remove("hidden");
    addonsList.innerHTML = svc.addons
      .map(
        (ad) => `
        <label class="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-border bg-slate-50 px-3.5 py-2.5 min-h-[44px] text-xs hover:border-teal-700">
          <span class="flex items-center gap-2 text-slate-800">
            <input type="checkbox" data-addon="${ad.id}" onchange="toggleOpAddon('${ad.id}', this.checked)" class="accent-teal-700 h-4 w-4" />
            <span>${ad.label}</span>
          </span>
          <span class="font-mono font-semibold text-teal-800 shrink-0">+${formatRupiah(ad.price)}</span>
        </label>`
      )
      .join("");
  } else {
    addonsWrap.classList.add("hidden");
    addonsList.innerHTML = "";
  }

  renderOpTiles();
  renderEndgameNote();
  renderOpSpeedTiers();
  recalcOrderPage();
  showCustomerPage("order");
}

function renderOpSpeedTiers() {
  const grid = document.getElementById("opSpeedGrid");
  if (!grid) return;
  grid.innerHTML = (window.STORE_CONFIG.speedTiers || [])
    .map((t) => {
      const sel = state.selectedSpeedId === t.id;
      const isVip = t.id === "vip";
      const vipDark = isVip && sel;
      const bars = t.bars || 1;

      const mascotBg = vipDark
        ? "bg-white/10 border border-white/20"
        : isVip
          ? "bg-amber-50 border border-amber-200"
          : sel
            ? "bg-white border border-teal-200"
            : "bg-slate-50 border border-border";

      const barHtml = [1, 2, 3]
        .map((n) => {
          const filled = n <= bars;
          const color = filled
            ? vipDark
              ? "bg-amber-400"
              : isVip
                ? "bg-amber-500"
                : "bg-teal-700"
            : vipDark
              ? "bg-slate-700"
              : "bg-slate-200";
          return `<span class="speed-meter-bar ${color}"></span>`;
        })
        .join("");

      const pricePill = vipDark
        ? "bg-amber-400 text-slate-950"
        : t.price === 0
          ? sel
            ? "bg-emerald-700 text-white"
            : "bg-emerald-100 text-emerald-900"
          : isVip
            ? "bg-amber-100 text-amber-900"
            : sel
              ? "bg-teal-700 text-white"
              : "bg-teal-50 text-teal-900 border border-teal-200";

      const checkBadge = sel
        ? `<span aria-hidden="true" class="flex h-5 w-5 items-center justify-center rounded-full shrink-0 ${vipDark ? "bg-amber-400 text-slate-950" : "bg-teal-700 text-white"}">
             <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
           </span>`
        : `<span aria-hidden="true" class="h-5 w-5 rounded-full border-2 border-slate-400 shrink-0"></span>`;

      return `
        <button type="button" aria-pressed="${sel}" onclick="selectOpSpeed('${t.id}')" class="speed-card ${sel ? "is-selected" : ""} ${isVip ? "is-vip" : ""}">
          <span class="flex items-center sm:items-start gap-2.5 sm:justify-between w-full min-w-0">
            <span class="flex items-center gap-2.5 min-w-0">
              <img src="${t.mascot || "assets/mascot-wave.png"}" alt="" width="44" height="44" class="speed-card-mascot ${isVip ? "mascot-bust" : ""} ${mascotBg}" />
              <span class="min-w-0">
                <span class="flex items-center gap-1.5">
                  <span class="text-sm font-bold leading-tight ${vipDark ? "text-white" : "text-slate-900"}">${t.label}</span>
                  ${isVip ? `<svg aria-hidden="true" class="sv-icon ${vipDark ? "sv-icon--vip-dark" : "sv-icon--vip"}" viewBox="0 0 24 24"><use href="#sv-crown-vip"/></svg>` : ""}
                </span>
                <span class="speed-meter mt-1" aria-hidden="true">${barHtml}</span>
                <span class="block sm:hidden text-xs mt-0.5 ${vipDark ? "text-slate-300" : "text-slate-600"}">${t.note}</span>
              </span>
            </span>
            <span class="hidden sm:inline-flex">${checkBadge}</span>
          </span>

          <span class="hidden sm:block text-xs leading-snug ${vipDark ? "text-slate-300" : "text-slate-600"}">${t.note}</span>

          <span class="flex items-center sm:justify-between gap-2 shrink-0 sm:w-full sm:border-t ${vipDark ? "sm:border-white/15" : "sm:border-border"} sm:pt-2.5">
            <span class="hidden sm:inline-block text-[11px] font-semibold ${vipDark ? "text-amber-300" : isVip ? "text-amber-800" : "text-slate-600"}">${t.tag || ""}</span>
            <span class="rounded-lg px-2.5 py-1 tabular-nums text-xs font-bold whitespace-nowrap ${pricePill}">${t.price > 0 ? "+" + formatRupiah(t.price) : "Gratis"}</span>
            <span class="inline-flex sm:hidden">${checkBadge}</span>
          </span>
        </button>`;
    })
    .join("");
}

function isVipAddon(id) {
  return id === "vip" || id === "vip-region";
}

// The VIP add-on and a paid speed tier both buy queue priority, so only one can be charged.
function selectOpSpeed(speedId) {
  state.selectedSpeedId = speedId;
  if (speedId !== "normal" && state.selectedAddonIds.some(isVipAddon)) {
    state.selectedAddonIds = state.selectedAddonIds.filter((id) => !isVipAddon(id));
    document.querySelectorAll("#opAddonsList input").forEach((inp) => {
      if (isVipAddon(inp.dataset.addon)) inp.checked = false;
    });
    showToast("Opsi VIP dilepas karena prioritas sudah termasuk kecepatan ini");
  }
  renderOpSpeedTiers();
  recalcOrderPage();
}

function renderOpTiles() {
  const svc = state.activeService;
  const grid = document.getElementById("opTilesGrid");
  if (!svc) return;

  if (svc.variants && svc.variants.length) {
    grid.innerHTML = svc.variants
      .map((v) => {
        const sel = state.selectedVariantId === v.id;
        const vis = getTileOptionVisual(svc, v);
        return `
          <button type="button" aria-pressed="${sel}" onclick="selectOpVariant('${v.id}')" class="nominal-tile ${sel ? "selected" : ""}">
            <span class="flex items-start gap-2.5 w-full">
              <img src="${vis.src}" alt="" width="34" height="34" class="h-9 w-9 rounded-lg shrink-0 border border-border ${vis.isIcon ? "bg-slate-900 p-1 object-contain" : "object-cover"}" />
              <span class="min-w-0 flex-1 space-y-1">
                <span class="block text-xs font-semibold text-slate-900 leading-snug">${v.label}</span>
                <span class="block tabular-nums text-sm font-bold text-teal-800">${formatRupiah(v.price)}</span>
              </span>
            </span>
          </button>`;
      })
      .join("");
  } else if (svc.subAreas && svc.subAreas.length) {
    grid.innerHTML = svc.subAreas
      .map((a) => {
        const sel = state.selectedSubAreaIds.includes(a.id);
        const vis = getTileOptionVisual(svc, a);
        return `
          <button type="button" aria-pressed="${sel}" onclick="toggleOpSubArea('${a.id}')" class="nominal-tile ${sel ? "selected" : ""}">
            <span class="flex items-start gap-2.5 w-full">
              <img src="${vis.src}" alt="" width="36" height="36" class="h-9 w-9 rounded-lg shrink-0 border border-border ${vis.isIcon ? "bg-slate-900 p-1 object-contain" : "object-cover"}" />
              <span class="min-w-0 flex-1 space-y-1">
                <span class="flex w-full items-start justify-between gap-2">
                  <span class="text-xs font-semibold text-slate-900 leading-snug">${a.label}</span>
                  <span aria-hidden="true" class="h-4 w-4 rounded border ${sel ? "bg-teal-700 border-teal-700 text-white" : "border-slate-500"} flex items-center justify-center text-[10px] shrink-0">${sel ? "✓" : ""}</span>
                </span>
                <span class="block tabular-nums text-sm font-bold text-teal-800">${formatRupiah(a.price)}</span>
              </span>
            </span>
          </button>`;
      })
      .join("");
  }
}

function hasEndgame(svc, variantId) {
  const variant = (svc.variants || []).find((v) => v.id === variantId);
  return Boolean(variant && variant.endgame) || Boolean(svc.custom && svc.category === "Endgame");
}

function renderEndgameNote() {
  const svc = state.activeService;
  document.getElementById("opEndgameNote").classList.toggle("hidden", !hasEndgame(svc, state.selectedVariantId));
  document.getElementById("opEndgameBuild").textContent =
    svc.game === "hsr"
      ? "Kalau tim belum siap, sebaiknya build karakter dulu."
      : "Kalau tim belum siap, sebaiknya pesan joki Build Karakter dulu. Urutannya: Level, Skill, Weapon, lalu Artefak.";
}

function selectOpVariant(id) {
  state.selectedVariantId = id;
  renderOpTiles();
  renderEndgameNote();
  recalcOrderPage();
}

function toggleOpSubArea(id) {
  const idx = state.selectedSubAreaIds.indexOf(id);
  if (idx >= 0) {
    if (state.selectedSubAreaIds.length > 1) state.selectedSubAreaIds.splice(idx, 1);
  } else {
    state.selectedSubAreaIds.push(id);
  }
  renderOpTiles();
  recalcOrderPage();
}

function toggleOpAddon(id, checked) {
  if (checked && !state.selectedAddonIds.includes(id)) state.selectedAddonIds.push(id);
  if (!checked) state.selectedAddonIds = state.selectedAddonIds.filter((x) => x !== id);
  if (checked && isVipAddon(id) && state.selectedSpeedId !== "normal") {
    state.selectedSpeedId = "normal";
    renderOpSpeedTiers();
    showToast("Kecepatan kembali ke Normal karena Opsi VIP sudah termasuk prioritas");
  }
  recalcOrderPage();
}

function adjustOpQty(delta) {
  const inp = document.getElementById("opQtyInput");
  const max = Number(inp.max) || 99;
  inp.value = Math.min(max, Math.max(1, (Number(inp.value) || 1) + delta));
  recalcOrderPage();
}

function quickFillVoucher(code) {
  document.getElementById("opVoucherInput").value = code;
  applyOrderVoucher();
}

function setVoucherFeedback(text, colorCls) {
  const fb = document.getElementById("opVoucherFeedback");
  if (fb.textContent === text) return;
  const span = document.createElement("span");
  span.className = `${colorCls} font-semibold`;
  span.textContent = text;
  fb.replaceChildren(span);
}

function rejectVoucher(text) {
  state.appliedVoucher = null;
  recalcOrderPage();
  setVoucherFeedback(text, "text-rose-800");
}

// Runs on every price change, so a voucher switches on or off as the order crosses its minimum.
function renderVoucherStatus(subtotal, discount) {
  const v = state.appliedVoucher;
  if (discount > 0) {
    setVoucherFeedback(`Voucher ${v.code} aktif: ${v.label}`, "text-emerald-800");
  } else {
    setVoucherFeedback(`Voucher ${v.code} belum aktif. Minimal belanja ${formatRupiah(v.minOrder)}, kurang ${formatRupiah(v.minOrder - subtotal)} lagi.`, "text-amber-800");
  }
}

function registerReferralCode(code) {
  if (!code || state.referralCodes.includes(code)) return;
  state.referralCodes.push(code);
  saveJSON(STORAGE_KEYS.REFERRALS, state.referralCodes);
}

function applyOrderVoucher() {
  const code = document.getElementById("opVoucherInput").value.trim().toUpperCase();
  if (!code) {
    state.appliedVoucher = null;
    recalcOrderPage();
    setVoucherFeedback("Tidak ada voucher yang dipakai.", "text-slate-600");
    return;
  }
  let found = state.vouchers.find((v) => v.code.toUpperCase() === code && v.active !== false);
  if (!found && code.startsWith("REF-")) {
    if (state.user && state.user.referralCode === code) {
      rejectVoucher("Kode referral milik sendiri tidak bisa dipakai.");
      return;
    }
    if (!state.referralCodes.includes(code)) {
      rejectVoucher(`Kode referral ${code} tidak terdaftar.`);
      return;
    }
    found = { code, type: "flat", value: 5000, minOrder: 15000, label: "Diskon Referral Teman Rp 5.000", active: true };
  }
  if (!found && code === "POIN5K" && state.user && (state.user.points || 0) >= 5000) {
    found = { code: "POIN5K", type: "flat", value: 5000, minOrder: 10000, label: "Tukar 5.000 Poin Member (-Rp 5.000)", active: true };
  }
  if (!found) {
    rejectVoucher(`Kode ${code} tidak valid atau sudah nonaktif.`);
    return;
  }
  state.appliedVoucher = found;
  recalcOrderPage();
  if (computeOrderPageSummary().discount > 0) showToast(`Voucher ${found.code} berhasil diterapkan`);
}

function computeOrderPageSummary() {
  const svc = state.activeService;
  if (!svc) return { subtotal: 0, discount: 0, total: 0, payNow: 0, details: "-" };

  const qty = svc.allowQty ? Math.max(1, Number(document.getElementById("opQtyInput").value) || 1) : 1;
  let subtotal = 0;
  const parts = [];

  if (svc.variants && svc.variants.length) {
    const v = svc.variants.find((x) => x.id === state.selectedVariantId) || svc.variants[0];
    subtotal += v.price * qty;
    parts.push(qty > 1 ? `${v.label} x${qty}` : v.label);
  } else if (svc.subAreas && svc.subAreas.length) {
    svc.subAreas
      .filter((a) => state.selectedSubAreaIds.includes(a.id))
      .forEach((a) => {
        subtotal += a.price;
        parts.push(a.label);
      });
  }

  if (svc.addons && svc.addons.length) {
    svc.addons
      .filter((ad) => state.selectedAddonIds.includes(ad.id))
      .forEach((ad) => {
        subtotal += ad.perQty ? ad.price * qty : ad.price;
        parts.push(ad.label);
      });
  }

  const speedTier = (window.STORE_CONFIG.speedTiers || []).find((t) => t.id === state.selectedSpeedId);
  if (speedTier && speedTier.price > 0) {
    subtotal += speedTier.price;
    parts.push(`Kecepatan ${speedTier.label}`);
  }

  let discount = 0;
  if (state.appliedVoucher && subtotal >= (state.appliedVoucher.minOrder || 0)) {
    if (state.appliedVoucher.type === "percent") {
      discount = Math.floor((subtotal * state.appliedVoucher.value) / 100);
      if (state.appliedVoucher.maxDiscount) discount = Math.min(discount, state.appliedVoucher.maxDiscount);
    } else {
      discount = state.appliedVoucher.value;
    }
    discount = Math.min(discount, subtotal);
  }

  const total = Math.max(0, subtotal - discount);
  const scheme = document.getElementById("opPayScheme").value;
  const payNow = scheme.startsWith("DP 50%") ? Math.ceil(total / 2) : total;
  return { subtotal, discount, total, payNow, details: parts.join(" + ") || "-" };
}

function recalcOrderPage() {
  const { subtotal, discount, total, payNow, details } = computeOrderPageSummary();
  const payment = document.getElementById("opPayment").value;
  const scheme = document.getElementById("opPayScheme").value;

  document.getElementById("sumDetails").textContent = details;
  const isRekber = scheme.startsWith("Rekber");
  document.getElementById("opPayment").disabled = isRekber;
  document.getElementById("sumPayment").textContent = isRekber ? scheme : `${payment} (${scheme.split(" ")[0]})`;

  const discRow = document.getElementById("sumDiscountRow");
  if (discount > 0) {
    discRow.classList.remove("hidden");
    discRow.classList.add("flex");
    document.getElementById("sumDiscount").textContent = `-${formatRupiah(discount)}`;
  } else {
    discRow.classList.add("hidden");
    discRow.classList.remove("flex");
  }

  document.getElementById("sumTotal").textContent = formatRupiah(total);
  document.getElementById("sumPayNow").textContent = formatRupiah(payNow);
  const mobileSticky = document.getElementById("mobileStickyPayNow");
  if (mobileSticky) mobileSticky.textContent = formatRupiah(payNow);

  if (state.appliedVoucher) renderVoucherStatus(subtotal, discount);

  const soldOut = Boolean(state.activeService) && isPromoSoldOut(state.activeService);
  document.querySelectorAll('#orderPageForm button[type="submit"], button[form="orderPageForm"]').forEach((btn) => {
    btn.disabled = soldOut;
    btn.textContent = soldOut ? "Slot Promo Habis" : "Lanjut ke Pembayaran";
  });
}

function buildDefaultMilestones(svc) {
  if (svc.id === "custom-explore-pct") {
    return [
      { id: "m1", label: "Login & Catat Persentase Awal", done: false },
      { id: "m2", label: "Buka Waypoint & Statue of The Seven", done: false },
      { id: "m3", label: "Eksplorasi Sampai Target Persen", done: false },
      { id: "m4", label: "Screenshot Bukti & Logout Aman", done: false },
    ];
  }
  if (svc.id.includes("starter") || svc.category === "Rawat Akun") {
    return [
      { id: "m1", label: "Login & Cek Kondisi Akun", done: false },
      { id: "m2", label: "Daily & Habiskan Resin / TB Power", done: false },
      { id: "m3", label: "Klaim BP / Event / Endgame", done: false },
      { id: "m4", label: "Screenshot Bukti & Logout Aman", done: false },
    ];
  }
  if (svc.category === "Eksplorasi") {
    return [
      { id: "m1", label: "Buka Waypoint & Statue of The Seven", done: false },
      { id: "m2", label: "Collect Oculus & Chest (50%)", done: false },
      { id: "m3", label: "Puzzle & World Challenge (85%)", done: false },
      { id: "m4", label: "100% Clear + SS Bukti & Logout", done: false },
    ];
  }
  return [
    { id: "m1", label: "Login & Cek Roster / Build", done: false },
    { id: "m2", label: "Proses Pengerjaan Utama", done: false },
    { id: "m3", label: "Final Check & SS Bukti Selesai", done: false },
    { id: "m4", label: "Logout Aman dari Perangkat Joki", done: false },
  ];
}

function submitOrderPage(e) {
  e.preventDefault();
  const svc = state.activeService;
  if (!svc || state.openModalId === "invoiceModal") return;
  if (isPromoSoldOut(svc)) {
    showToast("Slot promo sudah habis. Pilih paket reguler di katalog.");
    return;
  }

  const { total, payNow, details, discount } = computeOrderPageSummary();
  const usedVoucherCode = discount > 0 && state.appliedVoucher ? state.appliedVoucher.code : "";
  const payScheme = document.getElementById("opPayScheme").value;
  const invId = "INV-" + String(Date.now()).slice(-6);
  const playSchedule = (document.getElementById("opPlaySchedule") && document.getElementById("opPlaySchedule").value.trim()) || "Bebas";

  const newOrder = {
    id: invId,
    isPrototypeSample: false,
    createdAt: new Date().toLocaleString("id-ID"),
    customerName: state.user ? state.user.name : "Guest Customer",
    customerEmail: state.user ? state.user.email : "",
    uid: document.getElementById("opUid").value.trim(),
    server: document.getElementById("opServer").value,
    loginVia: document.getElementById("opLoginVia").value,
    playSchedule,
    payment: payScheme.startsWith("Rekber") ? "Rekber" : document.getElementById("opPayment").value,
    payScheme,
    contact: document.getElementById("opContact").value.trim(),
    notes: document.getElementById("opNotes").value.trim(),
    items: [{ serviceId: svc.id, title: svc.title, gameLabel: svc.gameLabel, details, price: total }],
    total,
    payNow,
    paidAmount: 0,
    status: "Menunggu Bayar",
    progress: 0,
    assignedWorker: "",
    workerLoggedIn: false,
    milestones: buildDefaultMilestones(svc),
    proofNote: "",
    paymentProofName: "",
    paymentProofData: "",
    reviewed: false,
    voucherCode: usedVoucherCode,
    messages: [
      {
        sender: "Sistem Safavin",
        role: "admin",
        text: `Order ${invId} berhasil dibuat (${svc.title}). Jam main pembeli: ${playSchedule}. Silakan bayar ${formatRupiah(payNow)}${payScheme.startsWith("Rekber") ? " lewat Rekber" : ""} agar Admin CS segera assign penjoki.`,
        time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      },
    ],
  };

  if (state.user) {
    if (usedVoucherCode === "POIN5K") {
      state.user.points = Math.max(0, (state.user.points || 0) - 5000);
    }
    state.user.points = (state.user.points || 0) + 2500;
    saveJSON(STORAGE_KEYS.USER, state.user);
  }

  state.orders.unshift(newOrder);
  saveJSON(STORAGE_KEYS.ORDERS, state.orders);

  if (promoSlotsNeeded(svc) > 0) {
    state.promoSlotsLeft -= promoSlotsNeeded(svc);
    saveJSON(STORAGE_KEYS.PROMO_SLOTS, state.promoSlotsLeft);
    syncPromoSlotsUI();
  }

  updateNavBadges();
  openInvoiceModal(newOrder);
}

function switchCalcTab(tab) {
  const tabs = [
    { id: "if", btn: "calcTabIf", panel: "calcPanelIf" },
    { id: "explore", btn: "calcTabExp", panel: "calcPanelExp" },
    { id: "bundle", btn: "calcTabBundle", panel: "calcPanelBundle" },
  ];
  tabs.forEach((t) => {
    const active = t.id === tab;
    const p = document.getElementById(t.panel);
    const b = document.getElementById(t.btn);
    if (p) p.classList.toggle("hidden", !active);
    if (b) {
      b.setAttribute("aria-selected", String(active));
      b.className = active
        ? "inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] rounded-lg bg-teal-700 px-3 text-xs font-semibold text-white cursor-pointer"
        : "inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] rounded-lg px-3 text-xs font-semibold text-slate-700 cursor-pointer";
    }
  });
  if (tab === "bundle") renderMultiBundleCalc();
}

function renderMultiBundleCalc() {
  const list = document.getElementById("bundleCalcList");
  if (!list) return;
  const activeServices = state.services.filter((s) => s.active !== false);
  state.selectedBundleIds = state.selectedBundleIds.filter((id) => activeServices.some((s) => s.id === id && !isPromoSoldOut(s)));
  list.innerHTML = activeServices
    .map((s) => {
      const checked = state.selectedBundleIds.includes(s.id);
      const soldOut = isPromoSoldOut(s);
      const art = getServiceThumb(s.id, s.game);
      return `
        <label class="flex cursor-pointer items-center justify-between gap-2.5 rounded-xl border min-h-[52px] ${checked ? "border-teal-700 bg-teal-50" : "border-border bg-slate-50"} px-3 py-2 text-xs hover:border-teal-700">
          <span class="flex items-center gap-2.5 min-w-0">
            <input type="checkbox" ${checked ? "checked" : ""} ${soldOut ? "disabled" : ""} onchange="toggleBundleItem('${s.id}')" class="accent-teal-700 h-4 w-4 shrink-0" />
            <img src="${art.badgeIcon || art.img}" alt="" width="32" height="32" class="h-8 w-8 rounded-lg shrink-0 border border-border ${(art.badgeIcon || art.isIcon) ? "bg-slate-900 p-1 object-contain" : "object-cover"}" />
            <span class="min-w-0">
              <strong class="block text-slate-900 truncate">${esc(s.title)}</strong>
              <span class="inline-flex items-center gap-1 text-[11px] text-slate-600">
                <img src="${getGameIcon(s.game)}" alt="" width="14" height="14" class="h-3.5 w-3.5 rounded object-cover shrink-0" />
                <span>${s.gameLabel}</span>
              </span>
            </span>
          </span>
          <span class="tabular-nums font-bold ${soldOut ? "text-slate-600" : "text-teal-800"} shrink-0">${soldOut ? "Slot Habis" : formatRupiah(s.basePrice)}</span>
        </label>`;
    })
    .join("");
  updateBundleCalcSummary();
}

function toggleBundleItem(serviceId) {
  const idx = state.selectedBundleIds.indexOf(serviceId);
  if (idx >= 0) state.selectedBundleIds.splice(idx, 1);
  else state.selectedBundleIds.push(serviceId);
  renderMultiBundleCalc();
}

function updateBundleCalcSummary() {
  const chosen = state.services.filter((s) => state.selectedBundleIds.includes(s.id));
  const raw = chosen.reduce((sum, s) => sum + s.basePrice, 0);
  const hasDisc = chosen.length >= 2;
  const finalTotal = hasDisc ? Math.floor(raw * 0.95) : raw;

  document.getElementById("bundleCalcCount").textContent = `${chosen.length} paket dipilih${hasDisc ? " (Diskon Borongan 5% aktif)" : " (pilih 2+ paket untuk diskon 5%)"}`;
  document.getElementById("bundleCalcTotal").textContent = formatRupiah(finalTotal);
  document.getElementById("bundleCalcDiscTag").classList.toggle("hidden", !hasDisc);
}

function orderFromMultiBundle() {
  const chosen = state.services.filter((s) => state.selectedBundleIds.includes(s.id));
  if (chosen.length === 0) {
    showToast("Pilih minimal 1 paket dulu di kalkulator borongan.");
    return;
  }
  const promoSlotCount = chosen.reduce((sum, s) => sum + promoSlotsNeeded(s), 0);
  if (promoSlotCount > state.promoSlotsLeft) {
    showToast(`Sisa slot promo ${state.promoSlotsLeft}, kurangi paket promo yang dicentang.`);
    return;
  }
  const raw = chosen.reduce((sum, s) => sum + s.basePrice, 0);
  const hasDisc = chosen.length >= 2;
  const finalTotal = hasDisc ? Math.floor(raw * 0.95) : raw;
  const names = chosen.map((s) => s.title).join(" + ");

  const customService = {
    id: "custom-multi-bundle",
    game: chosen[0].game,
    gameLabel: chosen.length > 1 ? "Multi-Paket Borongan" : chosen[0].gameLabel,
    category: "Borongan Custom",
    title: `Paket Borongan (${chosen.length} Layanan)`,
    description: names,
    basePrice: finalTotal,
    promoSlotCount,
    variants: [{ id: "multi-bundle-selected", label: names + (hasDisc ? " (Termasuk Diskon 5%)" : ""), price: finalTotal, endgame: chosen.some((s) => hasEndgame(s, s.variants && s.variants[0].id)) }],
    addons: [],
    allowQty: false,
  };
  openOrderPage("custom-multi-bundle", { customService });
}

const CALC_EXPLORE_REGIONS = {
  1500: [
    { id: "m-pct", name: "Mondstadt" },
    { id: "l-pct", name: "Liyue" },
  ],
  2000: [
    { id: "i-pct", name: "Inazuma" },
    { id: "s-pct", name: "Sumeru" },
    { id: "f-pct", name: "Fontaine" },
    { id: "n-pct", name: "Natlan" },
    { id: "nk-pct", name: "Nod-Krai" },
  ],
};

// The IF calculator reads the catalog so its price always matches the order page.
function syncCalcIfOptions() {
  const sel = document.getElementById("calcIfSpeed");
  const svc = state.services.find((s) => s.id === "gi-intertwined-fate");
  if (!sel || !svc) return;
  const current = svc.variants.some((v) => v.id === sel.value) ? sel.value : "if-express";
  sel.innerHTML = svc.variants
    .map((v) => `<option value="${v.id}">${v.label.replace(/\s*\(.*\)$/, "")}: ${formatRupiah(v.price)}/IF</option>`)
    .join("");
  sel.value = current;
}

function updateQuickCalc() {
  syncCalcIfOptions();
  const ifSvc = state.services.find((s) => s.id === "gi-intertwined-fate");
  const ifVariant = ifSvc && ifSvc.variants.find((v) => v.id === document.getElementById("calcIfSpeed").value);
  const ifSpeed = ifVariant ? ifVariant.price : 0;
  const ifQty = Number(document.getElementById("calcIfQty").value);
  document.getElementById("calcIfQtyLabel").textContent = `${ifQty} IF`;
  const primoEl = document.getElementById("calcIfPrimoLabel");
  if (primoEl) primoEl.textContent = `${(ifQty * 160).toLocaleString("id-ID")} Primogem`;
  document.getElementById("calcIfResult").textContent = formatRupiah(ifSpeed * ifQty);

  const expRate = Number(document.getElementById("calcExpRegion").value);
  const expPct = Number(document.getElementById("calcExpPct").value);
  document.getElementById("calcExpPctLabel").textContent = `${expPct}%`;
  document.getElementById("calcExpResult").textContent = formatRupiah(expRate * expPct);
  const expThumb = document.getElementById("calcExpThumb");
  if (expThumb) {
    expThumb.src = expRate === 1500 ? "assets/cards/gi-mondstadt.png" : "assets/cards/gi-natlan.png";
    expThumb.alt = expRate === 1500 ? "Map Mondstadt dan Liyue" : "Map Inazuma hingga Nod-Krai";
  }
}

function orderFromCalculator(mode) {
  if (mode === "if") {
    const qty = Number(document.getElementById("calcIfQty").value);
    openOrderPage("gi-intertwined-fate", {
      presetQty: qty,
      presetVariantId: document.getElementById("calcIfSpeed").value,
    });
    return;
  }

  const rate = Number(document.getElementById("calcExpRegion").value);
  const pct = Number(document.getElementById("calcExpPct").value);
  const price = rate * pct;
  const customService = {
    id: "custom-explore-pct",
    game: "genshin",
    gameLabel: "Genshin Impact",
    category: "Eksplorasi",
    title: `Eksplorasi Tambahan ${pct}%`,
    description: `Menaikkan eksplorasi satu region sebesar ${pct}%. Pilih region di bawah, lalu tulis nama areanya di Catatan Penjoki.`,
    basePrice: price,
    variants: CALC_EXPLORE_REGIONS[rate].map((r) => ({ id: r.id, label: `${r.name}: Eksplorasi ${pct}%`, price })),
    addons: [{ id: "quest-pra", label: "Tambah Quest Prasyarat (+Rp 10.000/WQ)", price: 10000 }],
    allowQty: false,
  };
  openOrderPage(customService.id, { customService });
}

let countdownInterval = null;

function startPaymentCountdown(seconds = 900) {
  clearInterval(countdownInterval);
  let rem = seconds;
  const el = document.getElementById("invCountdown");
  const tick = () => {
    const m = String(Math.floor(rem / 60)).padStart(2, "0");
    const s = String(rem % 60).padStart(2, "0");
    if (el) el.textContent = `${m}:${s}`;
    if (rem <= 0) clearInterval(countdownInterval);
    rem -= 1;
  };
  tick();
  countdownInterval = setInterval(tick, 1000);
}

function copyAccountNumber(num) {
  navigator.clipboard.writeText(num).then(() => showToast(`Nomor ${num} disalin`));
}

function openInvoiceModal(order) {
  state.activeInvoiceOrderId = order.id;
  const due = amountDue(order);
  const isRekber = isRekberOrder(order);
  const isFirstBill = order.status === "Menunggu Bayar";
  const text = [
    `*${isFirstBill ? "ORDER BARU" : due > 0 ? "PELUNASAN ORDER" : "INVOICE LUNAS"}: ${window.STORE_CONFIG.brandName}*`,
    `No. Invoice: ${order.id}`,
    `Paket: ${order.items[0].title} (${order.items[0].details})`,
    `UID / Server: ${order.uid} (${order.server}) | Login: ${order.loginVia}`,
    `Pembayaran: ${paymentLabel(order)}`,
    order.voucherCode ? `Voucher: ${order.voucherCode}` : "",
    `Total: ${formatRupiah(order.total)} | ${isFirstBill ? "Bayar Sekarang" : "Sisa Pelunasan"}: ${formatRupiah(due)}`,
    order.notes ? `Catatan: ${order.notes}` : "",
  ].filter(Boolean).join("\n");

  state.lastInvoiceText = text;
  document.getElementById("invId").textContent = order.id;
  document.getElementById("invUidServer").textContent = `${order.uid} (${order.server})`;
  document.getElementById("invPayment").textContent = paymentLabel(order);
  document.getElementById("invoiceMascot").src = due > 0 ? "assets/mascot/mascot-hourglass-wait.png" : "assets/mascot-thumbsup.png";
  document.getElementById("invoiceModalTitle").textContent = isFirstBill ? "Selesaikan Pembayaran" : due > 0 ? "Pelunasan Pesanan" : "Invoice Lunas";
  const payNowEl = document.getElementById("invPayNow");
  payNowEl.previousElementSibling.textContent = isFirstBill ? "Bayar Sekarang" : due > 0 ? "Sisa Pelunasan" : "Total Dibayar";
  payNowEl.textContent = formatRupiah(due > 0 ? due : order.paidAmount);
  // The 15-minute limit only applies to a first transfer to the store's own accounts.
  document.getElementById("invCountdown").parentElement.style.display = isFirstBill && !isRekber ? "" : "none";
  document.getElementById("invWaLink").href = `https://wa.me/${state.storeSettings.whatsappNumber}?text=${encodeURIComponent(text)}`;
  document.getElementById("invOpenRoomBtn").onclick = () => {
    closeInvoiceModal();
    openOrderRoom(order.id);
  };

  const acc = getPaymentAccount(order.payment);
  const payBox = document.getElementById("invPayBox");
  if (due <= 0) {
    payBox.innerHTML = `
      <p class="text-sm font-bold text-emerald-800">Pembayaran sudah lunas</p>
      <p class="text-xs text-slate-700">Tidak ada tagihan lagi untuk order ini.</p>
    `;
  } else if (isRekber) {
    const askText = encodeURIComponent(`Halo Admin Safavin Store, saya mau bayar order ${order.id} sebesar ${formatRupiah(due)} lewat Rekber. Mohon kirim link transaksi itemku atau GTNest.`);
    payBox.innerHTML = `
      <p class="text-sm font-bold text-slate-900">Bayar lewat Rekber (itemku / GTNest)</p>
      <div class="text-left text-xs text-slate-700 space-y-1">
        <p>1. Minta link transaksi itemku atau GTNest ke Admin.</p>
        <p>2. Bayar ${formatRupiah(due)} di platform tersebut.</p>
        <p>3. Upload bukti bayarnya di bawah.</p>
      </div>
      <p class="text-xs font-semibold text-amber-900">Jangan transfer ke rekening atau QRIS toko.</p>
      <a href="https://wa.me/${state.storeSettings.whatsappNumber}?text=${askText}" target="_blank" rel="noopener noreferrer" class="btn-outline px-3 text-xs no-underline">Minta Link Rekber</a>
    `;
  } else if (order.payment === "QRIS") {
    payBox.innerHTML = `
      <p class="text-xs font-bold text-slate-900">Scan QRIS: ${esc(acc.holder)}</p>
      ${acc.image
        ? `<img src="${esc(acc.image)}" alt="Kode QRIS ${esc(acc.holder)}" class="qris-image rounded-xl border border-border bg-white" />
           <a href="${esc(acc.image)}" download="qris-safavin-store" class="btn-outline px-3 text-xs no-underline">Simpan Gambar QRIS</a>`
        : `<div class="mx-auto w-36 h-36 rounded-xl bg-white p-2 border border-border flex items-center justify-center">
        <svg viewBox="0 0 100 100" class="w-full h-full" role="img" aria-label="QRIS Code Safavin Store">
          <rect width="100" height="100" fill="#ffffff"/>
          <rect x="6" y="6" width="26" height="26" fill="none" stroke="#0f172a" stroke-width="6"/>
          <rect x="14" y="14" width="10" height="10" fill="#0f172a"/>
          <rect x="68" y="6" width="26" height="26" fill="none" stroke="#0f172a" stroke-width="6"/>
          <rect x="76" y="14" width="10" height="10" fill="#0f172a"/>
          <rect x="6" y="68" width="26" height="26" fill="none" stroke="#0f172a" stroke-width="6"/>
          <rect x="14" y="76" width="10" height="10" fill="#0f172a"/>
          <rect x="40" y="10" width="8" height="8" fill="#0f172a"/><rect x="52" y="10" width="8" height="8" fill="#0f172a"/>
          <rect x="40" y="24" width="16" height="8" fill="#0f172a"/><rect x="10" y="42" width="12" height="8" fill="#0f172a"/>
          <rect x="30" y="42" width="14" height="14" fill="#0d7f82"/><rect x="50" y="40" width="12" height="8" fill="#0f172a"/>
          <rect x="70" y="42" width="20" height="8" fill="#0f172a"/><rect x="44" y="60" width="10" height="10" fill="#0f172a"/>
          <rect x="62" y="58" width="12" height="12" fill="#0f172a"/><rect x="80" y="58" width="12" height="12" fill="#0f172a"/>
          <rect x="42" y="78" width="14" height="12" fill="#0f172a"/><rect x="64" y="78" width="10" height="12" fill="#0f172a"/>
          <rect x="80" y="78" width="12" height="12" fill="#0f172a"/>
        </svg>
      </div>
      <p class="text-xs font-semibold text-amber-900">Contoh QRIS, belum bisa dibayar.</p>`}
      ${acc.number ? `<p class="font-mono text-xs text-slate-700">NMID: ${esc(acc.number)}</p>` : ""}
    `;
  } else {
    payBox.innerHTML = `
      <p class="text-xs font-bold text-slate-900">Transfer ${acc.label}</p>
      <p class="font-mono text-lg font-extrabold text-teal-800">${esc(acc.number)}</p>
      <p class="text-xs text-slate-700">a.n. ${esc(acc.holder)}</p>
      <button type="button" data-number="${esc(acc.number)}" onclick="copyAccountNumber(this.dataset.number)" class="btn-outline px-3 text-xs mt-1">Salin Nomor</button>
    `;
  }

  const proofStatus = document.getElementById("invProofStatus");
  const proofPrev = document.getElementById("invProofPreview");
  const proofInput = document.getElementById("invProofFile");
  if (proofInput) {
    proofInput.value = "";
    proofInput.parentElement.classList.toggle("hidden", due <= 0);
  }
  document.querySelector('label[for="invProofFile"]').textContent = isRekber ? "Upload Bukti Bayar Rekber" : "Upload Bukti Transfer / QRIS";
  if (order.paymentProofName) {
    proofStatus.textContent = `Terkirim: ${order.paymentProofName}`;
    proofStatus.className = "text-xs font-bold text-emerald-800";
    if (order.paymentProofData) {
      proofPrev.src = order.paymentProofData;
      proofPrev.classList.remove("hidden");
    } else {
      proofPrev.classList.add("hidden");
    }
  } else {
    proofStatus.textContent = "Belum diupload";
    proofStatus.className = "text-xs font-medium text-slate-600";
    proofPrev.classList.add("hidden");
  }

  startPaymentCountdown(900);
  openAccessibleModal("invoiceModal");
}

const PROOF_MAX_CHARS = 250000;

function readImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => resolve({ img, data: reader.result });
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// Phone screenshots are often several MB, so shrink them until they fit in browser storage.
async function compressImage(file, maxChars = PROOF_MAX_CHARS, sides = [1600, 1200, 900, 600]) {
  const { img, data } = await readImageFile(file);
  if (data.length <= maxChars) return data;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  for (const side of sides) {
    const scale = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.8, 0.6]) {
      const out = canvas.toDataURL("image/jpeg", quality);
      if (out.length <= maxChars) return out;
    }
  }
  throw new Error("image too large");
}

function setProofStatus(text, colorCls) {
  const el = document.getElementById("invProofStatus");
  el.textContent = text;
  el.className = `text-xs font-bold ${colorCls}`;
}

async function handleProofUpload(e) {
  const input = e.target;
  const file = input.files && input.files[0];
  const order = state.orders.find((o) => o.id === state.activeInvoiceOrderId);
  if (!file || !order) return;
  // The buyer may open another invoice while the photo is still being processed.
  const isStillOpen = () => state.openModalId === "invoiceModal" && state.activeInvoiceOrderId === order.id;
  const fail = (text) => {
    showToast(text);
    if (!isStillOpen()) return;
    input.value = "";
    setProofStatus(text, "text-rose-800");
  };

  setProofStatus("Memproses foto...", "text-slate-600");
  let data;
  try {
    data = await compressImage(file);
  } catch {
    fail("Foto tidak terbaca. Pakai JPG atau PNG.");
    return;
  }
  if (amountDue(order) <= 0) return;

  const previous = { name: order.paymentProofName, data: order.paymentProofData };
  order.paymentProofName = file.name;
  order.paymentProofData = data;
  order.messages.push({
    sender: order.customerName || "Pembeli",
    role: "customer",
    text: `Bukti transfer (${file.name}) telah diupload. Mohon verifikasi Admin CS.`,
    time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
  });
  if (!saveJSON(STORAGE_KEYS.ORDERS, state.orders)) {
    order.paymentProofName = previous.name;
    order.paymentProofData = previous.data;
    order.messages.pop();
    fail("Foto gagal disimpan. Kirim lewat Konfirmasi WA.");
    return;
  }
  if (isStillOpen()) {
    setProofStatus(`Terkirim: ${file.name}`, "text-emerald-800");
    const prev = document.getElementById("invProofPreview");
    prev.src = data;
    prev.classList.remove("hidden");
  }
  showToast("Bukti transfer terkirim ke Admin CS");
}

function closeInvoiceModal() {
  clearInterval(countdownInterval);
  closeAccessibleModal("invoiceModal");
  // Leave the filled-in order form so pressing its submit button cannot create a second order.
  if (state.role === "customer" && state.customerPage === "order") {
    showCustomerPage("track");
    const firstAction = document.querySelector("#customerOrdersList button");
    if (firstAction) firstAction.focus({ preventScroll: true });
    showToast(`Order ${state.activeInvoiceOrderId} tersimpan di Cek Order`);
  }
}

function openInvoiceById(orderId) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return;
  if (state.openModalId === "orderRoomModal") closeOrderRoom();
  openInvoiceModal(order);
}

function copyInvoiceText() {
  if (!state.lastInvoiceText) return;
  navigator.clipboard.writeText(state.lastInvoiceText).then(() => showToast("Format order disalin"));
}

function openOrderRoom(orderId) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return;

  if (state.role === "customer" && !state.user) {
    state.pendingRoomOrderId = orderId;
    openAuthModal();
    showToast("Masuk dulu untuk membuka Order Room Chat");
    return;
  }

  state.activeRoomOrderId = orderId;
  renderOrderRoomContent(order);
  openAccessibleModal("orderRoomModal");
}

function closeOrderRoom() {
  closeAccessibleModal("orderRoomModal");
  state.activeRoomOrderId = null;
}

function renderOrderRoomContent(order) {
  document.getElementById("roomOrderId").textContent = order.id;
  document.getElementById("roomStatusBadge").textContent = order.status;
  document.getElementById("roomSubtitle").textContent = `${order.items[0].title} · UID ${order.uid} (${order.server})`;
  document.getElementById("roomWorkerName").textContent = order.assignedWorker || "Belum di-assign Admin CS";
  const schedEl = document.getElementById("roomPlaySchedule");
  if (schedEl) schedEl.textContent = order.playSchedule ? `· Jam main pembeli: ${order.playSchedule}` : "";
  document.getElementById("roomProgressText").textContent = `${order.progress || 0}%`;
  document.getElementById("roomProgressBar").style.width = `${order.progress || 0}%`;

  const loginBanner = document.getElementById("roomLoginBanner");
  const isLoggedIn = Boolean(order.workerLoggedIn);
  const canToggle = (state.role === "worker" || state.role === "admin") && canWorkOn(order);
  if (isLoggedIn) {
    loginBanner.className = "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs text-rose-900";
    loginBanner.innerHTML = `
      <span class="flex items-center gap-2 font-bold">
        <svg aria-hidden="true" class="sv-icon sv-icon--alert" viewBox="0 0 24 24"><use href="#sv-login-active"/></svg>
        <span>Penjoki Sedang Login (In-Game): Mohon Jangan Buka Game Dulu</span>
      </span>
      ${canToggle ? `<button type="button" onclick="toggleWorkerLogin('${order.id}')" class="min-h-[44px] sm:min-h-[36px] rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer">Tandai Sudah Logout</button>` : ""}
    `;
  } else {
    loginBanner.className = "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-900";
    loginBanner.innerHTML = `
      <span class="flex items-center gap-2 font-bold">
        <svg aria-hidden="true" class="sv-icon sv-icon--safe" viewBox="0 0 24 24"><use href="#sv-logout-safe"/></svg>
        <span>Penjoki Sedang Logout: Akun Aman Dimainkan</span>
      </span>
      ${canToggle ? `<button type="button" onclick="toggleWorkerLogin('${order.id}')" class="min-h-[44px] sm:min-h-[36px] rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-800 cursor-pointer">Set Sedang Login</button>` : ""}
    `;
  }

  const protectBanner = document.getElementById("roomProtectBanner");
  if (protectBanner) {
    if (order.status === "Menunggu Konfirmasi" && state.role === "customer") {
      protectBanner.classList.remove("hidden");
      protectBanner.innerHTML = `
        <div class="flex items-center gap-3">
          <img src="assets/mascot/mascot-shield-safe.png" alt="" width="56" height="71" class="mascot-inline" />
          <div class="min-w-0 space-y-1">
            <p class="font-bold text-amber-900">Pengerjaan 100% Selesai: Garansi Proteksi 3 Hari Aktif</p>
            <p class="text-xs text-amber-900">Silakan cek akun game kamu lalu konfirmasi selesai dan segera ganti password sementara.${amountDue(order) > 0 ? ` Setelah itu lunasi sisa ${formatRupiah(amountDue(order))}.` : ""}</p>
          </div>
        </div>
        <div class="flex flex-wrap gap-2 pt-1">
          <button type="button" onclick="customerConfirmOrderDone('${order.id}')" class="min-h-[44px] sm:min-h-[36px] rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer">Konfirmasi Selesai (Akun Aman)</button>
          <button type="button" onclick="customerReportIssue('${order.id}')" class="min-h-[44px] sm:min-h-[36px] rounded-lg bg-white border border-rose-700 px-3 py-2 text-xs font-bold text-rose-800 hover:bg-rose-50 cursor-pointer">Lapor Kendala</button>
        </div>`;
    } else if (order.status === "Menunggu Pelunasan" && state.role === "customer") {
      protectBanner.classList.remove("hidden");
      protectBanner.innerHTML = `
        <p class="font-bold text-amber-900">Sisa Pelunasan: ${formatRupiah(amountDue(order))}</p>
        <p class="text-xs text-amber-900">Order berstatus Selesai setelah Admin CS memverifikasi pelunasanmu.</p>
        <div class="flex flex-wrap gap-2 pt-1">
          <button type="button" onclick="openInvoiceById('${order.id}')" class="btn-primary px-3 text-xs">Bayar Pelunasan</button>
        </div>`;
    } else {
      protectBanner.classList.add("hidden");
    }
  }

  const mList = document.getElementById("roomMilestonesList");
  const milestones = order.milestones || [];
  mList.innerHTML = milestones
    .map((m) => {
      const clickable = canToggle;
      return `
        <label class="flex items-center gap-2 rounded-lg border ${m.done ? "border-emerald-300 bg-emerald-50 text-emerald-900" : "border-border bg-white text-slate-700"} px-2.5 py-2 text-xs ${clickable ? "min-h-[44px] sm:min-h-[36px] cursor-pointer hover:border-teal-700" : ""}">
          <input type="checkbox" ${m.done ? "checked" : ""} ${clickable ? `onchange="toggleOrderMilestone('${order.id}', '${m.id}')"` : "disabled"} class="accent-teal-700 h-4 w-4 shrink-0" />
          <span class="${m.done ? "line-through font-medium" : ""}">${esc(m.label)}</span>
        </label>`;
    })
    .join("");

  const box = document.getElementById("roomMessages");
  box.innerHTML = (order.messages || [])
    .map((m) => {
      const isMine =
        (state.role === "customer" && m.role === "customer") ||
        (state.role === "worker" && m.role === "worker") ||
        ((state.role === "admin" || state.role === "owner") && m.role === "admin");
      const badgeColor = m.role === "admin" ? "bg-sky-100 text-sky-800" : m.role === "worker" ? "bg-violet-100 text-violet-800" : "bg-teal-100 text-teal-800";
      const roleTag = m.role === "admin" ? "Admin CS" : m.role === "worker" ? "Penjoki" : "Pembeli";

      return `
        <div class="flex flex-col ${isMine ? "items-end" : "items-start"}">
          <div class="max-w-[85%] rounded-2xl border border-border ${isMine ? "bg-teal-700 text-white" : "bg-white text-slate-900"} px-3.5 py-2.5">
            <div class="flex items-center gap-1.5 mb-1">
              <span class="text-xs font-bold">${esc(m.sender)}</span>
              <span class="rounded-full px-1.5 text-[11px] font-semibold ${isMine ? "bg-white/20 text-white" : badgeColor}">${roleTag}</span>
              <span class="text-[11px] opacity-85 ml-auto">${m.time}</span>
            </div>
            <p class="text-xs leading-relaxed">${esc(m.text)}</p>
          </div>
        </div>`;
    })
    .join("");
  box.scrollTop = box.scrollHeight;
}

function sendRoomMessage(e) {
  e.preventDefault();
  const inp = document.getElementById("roomMsgInput");
  const text = inp.value.trim();
  if (!text || !state.activeRoomOrderId) return;

  const order = state.orders.find((o) => o.id === state.activeRoomOrderId);
  if (!order) return;

  const senderMap = {
    customer: state.user ? state.user.name : "Pembeli",
    worker: document.getElementById("workerIdentitySelect").value.split(" ")[0] || "Penjoki",
    admin: "Admin CS",
    owner: "Owner Safavin",
  };
  const roleKey = state.role === "owner" ? "admin" : state.role;

  order.messages.push({
    sender: senderMap[state.role],
    role: roleKey,
    text,
    time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
  });

  saveJSON(STORAGE_KEYS.ORDERS, state.orders);
  inp.value = "";
  renderOrderRoomContent(order);
}

function fillDemoTrack(code) {
  document.getElementById("trackCodeInput").value = code;
  trackOrderByCode({ preventDefault: () => {} });
}

function trackOrderByCode(e) {
  e.preventDefault();
  const code = document.getElementById("trackCodeInput").value.trim().toUpperCase();
  const box = document.getElementById("trackResultBox");
  const order = state.orders.find((o) => o.id.toUpperCase() === code);

  if (!order) {
    box.classList.remove("hidden");
    box.innerHTML = `<div class="flex items-center gap-3 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-xs text-rose-900" role="alert"><img src="assets/mascot/mascot-confused-search.png" alt="" width="59" height="71" class="mascot-inline" /><p class="min-w-0">Order <strong>${esc(code || "-")}</strong> tidak ditemukan. Coba kode contoh prototype <strong>INV-842910</strong> atau <strong>INV-842955</strong>.</p></div>`;
    return;
  }

  box.classList.remove("hidden");
  box.innerHTML = `
    <div class="rounded-2xl border border-teal-700 bg-white p-5 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span class="font-mono text-sm font-bold text-slate-900">${order.id}</span>
          <span class="ml-2 rounded-full bg-teal-700 px-2.5 py-0.5 text-xs font-semibold text-white">${order.status}</span>
          ${order.isPrototypeSample ? `<span class="ml-1.5 rounded bg-slate-100 border border-border px-2 py-0.5 text-[11px] font-semibold text-slate-700">Contoh Data Prototype</span>` : ""}
          <p class="text-xs text-slate-700 mt-1">${esc(order.items[0].title)} · UID ${esc(order.uid)} (${esc(order.server)})</p>
        </div>
        <button type="button" onclick="openOrderRoom('${order.id}')" class="btn-primary px-4 text-xs"><svg aria-hidden="true" class="sv-icon sv-icon--on-brand" viewBox="0 0 24 24"><use href="#sv-order-room-chat"/></svg>Buka Order Room Chat</button>
      </div>
      <div class="space-y-1">
        <div class="flex justify-between text-xs"><span class="flex items-center gap-2 text-slate-700">${workerAvatarImg(order.assignedWorker)}Progress (${order.assignedWorker || "Menunggu Penjoki"})</span><strong class="font-mono text-teal-800">${order.progress}%</strong></div>
        <div class="h-2 w-full rounded-full bg-teal-100 overflow-hidden"><div class="h-full bg-teal-700 rounded-full" style="width:${order.progress}%"></div></div>
        ${order.proofNote ? `<p class="text-xs text-emerald-800 font-medium pt-1">Update Penjoki: ${esc(order.proofNote)}</p>` : ""}
      </div>
    </div>`;
}

function renderCustomerOrdersList() {
  const wrap = document.getElementById("customerOrdersList");
  if (!state.orders || state.orders.length === 0) {
    wrap.innerHTML = `
      <div class="rounded-xl border border-border bg-slate-50 p-6 text-center space-y-2">
        <img src="assets/mascot/mascot-explore-map.png" alt="" width="89" height="112" class="mascot-state" />
        <p class="text-sm font-bold text-slate-900">Belum ada transaksi tersimpan</p>
        <p class="text-xs text-slate-600">Pilih paket di katalog layanan untuk membuat pesanan baru.</p>
        <button type="button" onclick="showCustomerPage('home')" class="btn-primary text-xs">Buka Katalog Layanan</button>
      </div>`;
    return;
  }

  wrap.innerHTML = state.orders
    .map((o) => {
      const firstItem = o.items[0] || {};
      const art = getServiceThumb(firstItem.serviceId, firstItem.gameLabel === "Honkai: Star Rail" ? "hsr" : "genshin");
      return `
      <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-slate-50 p-4">
        <div class="flex items-start gap-3 min-w-0">
          <img src="${art.img}" alt="" width="44" height="44" class="h-11 w-11 rounded-xl shrink-0 border border-border ${art.isIcon ? "bg-slate-900 p-1 object-contain" : "object-cover"}" />
          <div class="space-y-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono text-sm font-bold text-slate-900">${o.id}</span>
              <span class="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-semibold text-teal-900">${o.status} (${o.progress}%)</span>
              ${o.isPrototypeSample ? `<span class="rounded bg-white border border-border px-2 py-0.5 text-[11px] font-semibold text-slate-700">Contoh Prototype</span>` : ""}
            </div>
            <p class="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
              <img src="${getGameIcon(firstItem.gameLabel)}" alt="" width="16" height="16" class="h-4 w-4 rounded object-cover shrink-0" />
              <span>${esc(firstItem.title)}: ${formatRupiah(o.total)}</span>
            </p>
            <p class="text-xs text-slate-600">UID ${esc(o.uid)} (${esc(o.server)}) · ${esc(paymentLabel(o))}</p>
            ${o.status !== "Menunggu Bayar" && amountDue(o) > 0 ? `<p class="text-xs font-semibold text-amber-800">Terbayar ${formatRupiah(o.paidAmount)}, sisa ${formatRupiah(amountDue(o))}</p>` : ""}
          </div>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" onclick="openOrderRoom('${o.id}')" class="btn-primary px-3.5 text-xs"><svg aria-hidden="true" class="sv-icon sv-icon--on-brand" viewBox="0 0 24 24"><use href="#sv-order-room-chat"/></svg>Order Room Chat</button>
          <button type="button" onclick="openInvoiceById('${o.id}')" class="btn-outline px-3.5 text-xs">${o.status === "Menunggu Bayar" ? "Bayar / Invoice" : o.status === "Menunggu Pelunasan" ? "Bayar Pelunasan" : "Lihat Invoice"}</button>
          ${o.status === "Menunggu Konfirmasi" ? `<button type="button" onclick="customerConfirmOrderDone('${o.id}')" class="rounded-xl bg-emerald-700 px-3.5 min-h-[44px] sm:min-h-[38px] text-xs font-bold text-white hover:bg-emerald-800 cursor-pointer">Konfirmasi Selesai</button>` : ""}
          ${o.status === "Selesai" && !o.reviewed ? `<button type="button" onclick="openReviewModal('${o.id}')" class="rounded-xl bg-amber-400 px-3.5 min-h-[44px] sm:min-h-[38px] text-xs font-bold text-slate-950 hover:bg-amber-300 cursor-pointer">Tulis Ulasan</button>` : ""}
          ${o.reviewed ? `<span class="inline-flex items-center px-2 text-xs font-semibold text-emerald-800">Sudah Diulas</span>` : ""}
        </div>
      </div>`;
    })
    .join("");
}

function toggleWorkerLogin(orderId) {
  const o = state.orders.find((x) => x.id === orderId);
  if (!o || !canWorkOn(o)) return;
  o.workerLoggedIn = !o.workerLoggedIn;
  const wName = (o.assignedWorker || "Penjoki").split(" ")[0];
  o.messages.push({
    sender: wName,
    role: "worker",
    text: o.workerLoggedIn
      ? "[LIVE STATUS] Penjoki baru saja LOGIN ke akun. Mohon tidak membuka game sampai status berubah Logout."
      : "[LIVE STATUS] Penjoki sudah LOGOUT dari akun. Akun aman untuk dimainkan kembali.",
    time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
  });
  saveJSON(STORAGE_KEYS.ORDERS, state.orders);
  if (state.activeRoomOrderId === orderId) renderOrderRoomContent(o);
  if (state.role === "worker") renderWorkerDashboard();
  showToast(o.workerLoggedIn ? "Status diubah: Sedang Login (In-Game)" : "Status diubah: Sudah Logout (Aman)");
}

function toggleOrderMilestone(orderId, milestoneId) {
  const o = state.orders.find((x) => x.id === orderId);
  if (!o || !o.milestones || !canWorkOn(o)) return;
  const item = o.milestones.find((m) => m.id === milestoneId);
  if (!item) return;
  item.done = !item.done;

  const doneCount = o.milestones.filter((m) => m.done).length;
  const pct = Math.round((doneCount / o.milestones.length) * 100);
  o.progress = pct;
  o.status = pct >= 100 ? "Menunggu Konfirmasi" : "Dikerjakan";
  if (pct >= 100) o.workerLoggedIn = false;

  saveJSON(STORAGE_KEYS.ORDERS, state.orders);
  if (state.activeRoomOrderId === orderId) renderOrderRoomContent(o);
  if (state.role === "worker") renderWorkerDashboard();
  showToast(pct >= 100 ? "100%: Menunggu konfirmasi pembeli (Garansi 3 Hari)" : `Checklist diupdate (${pct}%)`);
}

function customerConfirmOrderDone(orderId) {
  const o = state.orders.find((x) => x.id === orderId);
  if (!o || o.status !== "Menunggu Konfirmasi") return;
  const due = amountDue(o);
  o.status = due > 0 ? "Menunggu Pelunasan" : "Selesai";
  o.messages.push({
    sender: o.customerName || "Pembeli",
    role: "customer",
    text: "[KONFIRMASI SELESAI] Akun sudah dicek aman dan sesuai pesanan.",
    time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
  });
  if (due > 0) {
    o.messages.push({
      sender: "Sistem Safavin",
      role: "admin",
      text: `Sisa pelunasan ${formatRupiah(due)}. Buka Bayar Pelunasan lalu upload buktinya agar order ditutup.`,
      time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
    });
  }
  saveJSON(STORAGE_KEYS.ORDERS, state.orders);
  if (state.activeRoomOrderId === orderId) renderOrderRoomContent(o);
  renderCustomerOrdersList();
  renderLiveWorkerQueue();
  if (due > 0) {
    showToast(`Terima kasih. Lunasi sisa ${formatRupiah(due)} untuk menutup order.`);
    openInvoiceById(orderId);
    return;
  }
  showToast("Order dikonfirmasi Selesai. Jangan lupa ganti password sementara.");
}

function customerReportIssue(orderId) {
  const o = state.orders.find((x) => x.id === orderId);
  if (!o) return;
  o.status = "Mediasi CS (Garansi)";
  o.messages.push({
    sender: o.customerName || "Pembeli",
    role: "customer",
    text: "[LAPOR KENDALA: GARANSI 3 HARI] Mohon bantuan Admin CS untuk pengecekan ulang hasil joki.",
    time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
  });
  saveJSON(STORAGE_KEYS.ORDERS, state.orders);
  if (state.activeRoomOrderId === orderId) renderOrderRoomContent(o);
  renderCustomerOrdersList();
  showToast("Laporan kendala terkirim ke Admin CS (Garansi 3 Hari)");
}

function renderWorkerDashboard() {
  const workerName = document.getElementById("workerIdentitySelect").value;
  const assigned = state.orders.filter((o) => canWorkOn(o) && (o.assignedWorker === workerName || (o.status === "Antrian" && !o.assignedWorker)));
  const doneCount = state.orders.filter((o) => o.assignedWorker === workerName && o.status === "Selesai").length;

  document.getElementById("workerStats").innerHTML = `
    <div class="rounded-2xl border border-border bg-white p-4"><span class="text-xs text-slate-600">Tugas Aktif / Antrian</span><p class="mt-1 text-2xl font-extrabold text-slate-900">${assigned.length}</p></div>
    <div class="rounded-2xl border border-border bg-white p-4"><span class="text-xs text-slate-600">Order Selesai</span><p class="mt-1 text-2xl font-extrabold text-emerald-800">${doneCount}</p></div>
    <div class="rounded-2xl border border-border bg-white p-4"><span class="text-xs text-slate-600">Status Worker</span><p class="mt-1 text-base font-bold text-teal-800">Online: Siap Kerjakan</p></div>
  `;

  const list = document.getElementById("workerOrdersList");
  if (assigned.length === 0) {
    list.innerHTML = `<div class="rounded-xl border border-border bg-slate-50 p-6 text-center space-y-2"><img src="assets/mascot/mascot-sleepy-afk.png" alt="" width="141" height="112" class="mascot-state" /><p class="text-sm font-bold text-slate-900">Belum ada tugas untuk ${workerName}</p><p class="text-xs text-slate-600">Buka Role Admin CS untuk menetapkan order ke penjoki ini.</p><button type="button" onclick="switchRole('admin')" class="btn-outline text-xs">Buka Role Admin CS</button></div>`;
    return;
  }

  list.innerHTML = assigned
    .map(
      (o) => `
      <div class="rounded-xl border border-border bg-slate-50 p-4 space-y-3">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span class="font-mono text-sm font-bold text-slate-900">${o.id}</span>
            <span class="ml-2 rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-semibold text-violet-900">${o.status}</span>
            <p class="text-sm font-semibold text-slate-900 mt-1">${esc(o.items[0].title)} (${esc(o.items[0].details)})</p>
            <p class="text-xs text-slate-600">UID: <strong class="font-mono text-slate-900">${esc(o.uid)}</strong> (${esc(o.server)}) · Login: ${esc(o.loginVia)} · Catatan: ${esc(o.notes || "-")}</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" onclick="toggleWorkerLogin('${o.id}')" class="min-h-[44px] sm:min-h-[38px] px-3 rounded-xl text-xs font-bold cursor-pointer ${o.workerLoggedIn ? "bg-rose-50 text-rose-900 border border-rose-700" : "bg-emerald-50 text-emerald-900 border border-emerald-700"}">
              <span class="flex items-center gap-1.5">${o.workerLoggedIn ? `<svg aria-hidden="true" class="sv-icon sv-icon--alert" viewBox="0 0 24 24"><use href="#sv-login-active"/></svg>In-Game (Klik Logout)` : `<svg aria-hidden="true" class="sv-icon sv-icon--safe" viewBox="0 0 24 24"><use href="#sv-logout-safe"/></svg>Logout (Klik Login)`}</span>
            </button>
            <button type="button" onclick="openOrderRoom('${o.id}')" class="btn-primary px-3.5 text-xs">Order Room &amp; Checklist</button>
          </div>
        </div>
        ${o.playSchedule ? `<p class="text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded-lg px-2.5 py-1 inline-block">Jam main pembeli: ${esc(o.playSchedule)}</p>` : ""}
        <div class="flex flex-wrap items-center gap-2 border-t border-border pt-3">
          <span class="text-xs font-semibold text-slate-700">Progress:</span>
          ${[25, 50, 75, 100].map((p) => `<button type="button" onclick="workerUpdateProgress('${o.id}', ${p})" class="btn-outline min-w-[48px] px-2.5 text-xs ${o.progress === p ? "border-teal-700 bg-teal-50 text-teal-900 font-bold" : ""}">${p}%</button>`).join("")}
          <label for="proof-${o.id}" class="sr-only">Catatan bukti pengerjaan</label>
          <input id="proof-${o.id}" type="text" value="${esc(o.proofNote)}" placeholder="Catatan bukti SS..." class="input-light flex-1 min-w-[180px]" />
          <button type="button" onclick="workerSaveProof('${o.id}')" class="btn-dark px-3 text-xs">Simpan</button>
        </div>
      </div>`
    )
    .join("");
}

function workerUpdateProgress(orderId, pct) {
  const o = state.orders.find((x) => x.id === orderId);
  if (!o || !canWorkOn(o)) return;
  o.progress = pct;
  o.status = pct >= 100 ? "Menunggu Konfirmasi" : "Dikerjakan";
  if (pct >= 100) o.workerLoggedIn = false;
  o.assignedWorker = o.assignedWorker || document.getElementById("workerIdentitySelect").value;
  o.messages.push({
    sender: o.assignedWorker.split(" ")[0],
    role: "worker",
    text: pct >= 100 ? "Pesanan 100% selesai dan sudah logout. Silakan cek akun lalu klik Konfirmasi Selesai (Garansi 3 Hari)." : `Progress pengerjaan diupdate ke ${pct}%.`,
    time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
  });
  saveJSON(STORAGE_KEYS.ORDERS, state.orders);
  renderWorkerDashboard();
  showToast(`Progress ${orderId}: ${pct}%`);
}

function workerSaveProof(orderId) {
  const o = state.orders.find((x) => x.id === orderId);
  if (!o) return;
  o.proofNote = document.getElementById(`proof-${orderId}`).value.trim();
  saveJSON(STORAGE_KEYS.ORDERS, state.orders);
  showToast("Catatan bukti tersimpan");
}

function renderAdminDashboard() {
  const waiting = state.orders.filter((o) => o.status === "Menunggu Bayar" || o.status === "Menunggu Pelunasan").length;
  const active = state.orders.filter((o) => o.status === "Antrian" || o.status === "Dikerjakan").length;
  const done = state.orders.filter((o) => o.status === "Selesai").length;

  document.getElementById("adminStats").innerHTML = `
    <div class="rounded-2xl border border-border bg-white p-4"><span class="text-xs text-slate-600">Perlu Verifikasi</span><p class="mt-1 text-2xl font-extrabold text-amber-800">${waiting}</p></div>
    <div class="rounded-2xl border border-border bg-white p-4"><span class="text-xs text-slate-600">Proses / Antrian</span><p class="mt-1 text-2xl font-extrabold text-sky-800">${active}</p></div>
    <div class="rounded-2xl border border-border bg-white p-4"><span class="text-xs text-slate-600">Selesai</span><p class="mt-1 text-2xl font-extrabold text-emerald-800">${done}</p></div>
    <div class="rounded-2xl border border-border bg-white p-4"><span class="text-xs text-slate-600">Total Order</span><p class="mt-1 text-2xl font-extrabold text-slate-900">${state.orders.length}</p></div>
  `;

  const wrap = document.getElementById("adminOrdersList");
  if (!state.orders || state.orders.length === 0) {
    wrap.innerHTML = `<div class="py-6 text-center space-y-2"><img src="assets/mascot/mascot-laptop-work.png" alt="" width="113" height="112" class="mascot-state" /><p class="text-sm text-slate-600">Belum ada order masuk di sistem prototype.</p></div>`;
    return;
  }

  wrap.innerHTML = state.orders
    .map(
      (o) => `
      <div class="rounded-xl border border-border bg-slate-50 p-4 space-y-3">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span class="font-mono text-sm font-bold text-slate-900">${o.id}</span>
            <span class="ml-2 rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-900">${o.status}</span>
            ${o.isPrototypeSample ? `<span class="ml-1.5 rounded bg-white border border-border px-2 py-0.5 text-[11px] font-semibold text-slate-700">Contoh Prototype</span>` : ""}
            <p class="text-sm font-semibold text-slate-900 mt-1">${esc(o.items[0].title)}: ${formatRupiah(o.total)}</p>
            <p class="text-xs text-slate-600">Pembeli: ${esc(o.customerName)} (${esc(o.contact)}) · ${esc(paymentLabel(o))} · Terbayar: ${formatRupiah(o.paidAmount)}${amountDue(o) > 0 ? ` · ${o.status === "Menunggu Bayar" ? "Tagihan" : "Sisa"}: ${formatRupiah(amountDue(o))}` : ""}</p>
            ${
              o.dpProofName
                ? `<div class="mt-1.5 flex items-center gap-2">
                    <span class="text-xs font-semibold text-emerald-800">Bukti DP: ${esc(o.dpProofName)}</span>
                    ${o.dpProofData ? `<button type="button" onclick="openProofPreviewModal('${o.id}', 'dp')" class="min-h-[44px] sm:min-h-[36px] rounded-lg bg-emerald-50 border border-emerald-700 px-2.5 py-1 text-xs font-bold text-emerald-900 hover:bg-emerald-100 cursor-pointer">Lihat Foto</button>` : ""}
                  </div>`
                : ""
            }
            ${
              o.paymentProofName
                ? `<div class="mt-1.5 flex items-center gap-2">
                    <span class="text-xs font-semibold text-emerald-800">Bukti Bayar: ${esc(o.paymentProofName)}</span>
                    ${o.paymentProofData ? `<button type="button" onclick="openProofPreviewModal('${o.id}')" class="min-h-[44px] sm:min-h-[36px] rounded-lg bg-emerald-50 border border-emerald-700 px-2.5 py-1 text-xs font-bold text-emerald-900 hover:bg-emerald-100 cursor-pointer">Lihat Foto</button>` : ""}
                  </div>`
                : amountDue(o) > 0
                  ? `<p class="text-xs text-amber-800 font-medium mt-1">${o.status === "Menunggu Bayar" ? "Bukti bayar" : "Bukti pelunasan"} belum diupload pembeli</p>`
                  : ""
            }
          </div>
          <button type="button" onclick="openOrderRoom('${o.id}')" class="btn-outline px-3 text-xs">Pantau Order Room</button>
        </div>
        <div class="flex flex-wrap items-center gap-2 border-t border-border pt-3">
          ${o.status === "Menunggu Bayar" ? `<button type="button" onclick="adminVerifyPayment('${o.id}')" class="btn-primary px-3 text-xs">Verifikasi Pembayaran</button>` : ""}
          ${o.status === "Menunggu Pelunasan" ? `<button type="button" onclick="adminMarkFullPaid('${o.id}')" class="btn-primary px-3 text-xs">Verifikasi Pelunasan</button>` : ""}
          <label for="assign-${o.id}" class="sr-only">Assign penjoki untuk ${o.id}</label>
          <select id="assign-${o.id}" onchange="adminAssignWorker('${o.id}', this.value)" class="input-light max-w-full" ${canWorkOn(o) ? "" : "disabled"}>
            <option value="">${o.status === "Menunggu Bayar" ? "Verifikasi bayar dulu" : "Assign Penjoki"}</option>
            ${window.STORE_CONFIG.workers.map((w) => `<option value="${w.name}" ${o.assignedWorker === w.name ? "selected" : ""}>${w.shortName || w.name} (${w.roleBadge || "Team"})</option>`).join("")}
          </select>
          ${amountDue(o) > 0 ? !canWorkOn(o) ? "" : `<button type="button" onclick="adminMarkFullPaid('${o.id}')" class="btn-outline px-3 text-xs text-emerald-900 border-emerald-700">Tandai Lunas 100%</button>` : `<span class="text-xs font-semibold text-emerald-800">Lunas</span>`}
        </div>
      </div>`
    )
    .join("");
}

function openProofPreviewModal(orderId, kind) {
  const o = state.orders.find((x) => x.id === orderId);
  if (!o) return;
  const isDp = kind === "dp";
  const data = isDp ? o.dpProofData : o.paymentProofData;
  if (!data) return;
  document.getElementById("proofPreviewTitle").textContent = `${isDp ? "Bukti DP" : "Bukti Bayar"}: ${o.id} (${isDp ? o.dpProofName : o.paymentProofName})`;
  document.getElementById("proofPreviewImg").src = data;
  openAccessibleModal("proofPreviewModal");
}

function closeProofPreviewModal() {
  closeAccessibleModal("proofPreviewModal");
}

function adminVerifyPayment(orderId) {
  const o = state.orders.find((x) => x.id === orderId);
  if (!o || o.status !== "Menunggu Bayar") return;
  o.paidAmount = o.payNow;
  if (o.paidAmount < o.total) archiveVerifiedProof(o);
  o.status = o.assignedWorker ? "Dikerjakan" : "Antrian";
  o.messages.push({
    sender: "Admin CS",
    role: "admin",
    text: `Pembayaran (${formatRupiah(o.paidAmount)}) terverifikasi. Status: ${o.status}.`,
    time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
  });
  saveJSON(STORAGE_KEYS.ORDERS, state.orders);
  renderAdminDashboard();
  showToast(`Pembayaran ${orderId} terverifikasi`);
}

function adminAssignWorker(orderId, workerName) {
  const o = state.orders.find((x) => x.id === orderId);
  if (!o || !workerName) return;
  if (!canWorkOn(o)) {
    showToast(o.status === "Menunggu Bayar" ? "Verifikasi pembayaran dulu sebelum assign penjoki" : "Order ini sudah selesai dikerjakan");
    renderAdminDashboard();
    return;
  }
  o.assignedWorker = workerName;
  if (o.status === "Antrian") o.status = "Dikerjakan";
  o.messages.push({
    sender: "Admin CS",
    role: "admin",
    text: `Order di-assign ke penjoki ${workerName}.`,
    time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
  });
  saveJSON(STORAGE_KEYS.ORDERS, state.orders);
  renderAdminDashboard();
  showToast(`Assigned ke ${workerName}`);
}

function adminMarkFullPaid(orderId) {
  const o = state.orders.find((x) => x.id === orderId);
  if (!o || o.status === "Menunggu Bayar" || amountDue(o) <= 0) return;
  const settled = amountDue(o);
  o.paidAmount = o.total;
  o.payScheme = "Lunas (100%)";
  if (o.status === "Menunggu Pelunasan") o.status = "Selesai";
  o.messages.push({
    sender: "Admin CS",
    role: "admin",
    text: `Pelunasan ${formatRupiah(settled)} terverifikasi. Status: ${o.status}.`,
    time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
  });
  saveJSON(STORAGE_KEYS.ORDERS, state.orders);
  renderAdminDashboard();
  showToast(`${orderId} Lunas 100%`);
}

// ---------- Store settings (WhatsApp, payment accounts, QRIS) ----------
const QRIS_ID = "QRIS";

function loadStoreSettings() {
  const cfg = window.STORE_CONFIG;
  const saved = loadJSON(STORAGE_KEYS.STORE_SETTINGS, {}) || {};
  const accounts = {};
  cfg.paymentMethods.forEach((m) => {
    const base = cfg.paymentAccounts[m.id];
    accounts[m.id] = { active: m.active !== false, number: base.number, holder: base.holder, image: "", ...((saved.accounts || {})[m.id] || {}) };
  });
  return { whatsappNumber: saved.whatsappNumber || cfg.whatsappNumber, accounts };
}

function activePaymentMethods() {
  return window.STORE_CONFIG.paymentMethods.filter((m) => state.storeSettings.accounts[m.id].active);
}

function getPaymentAccount(methodId) {
  const id = state.storeSettings.accounts[methodId] ? methodId : QRIS_ID;
  return { ...state.storeSettings.accounts[id], label: window.STORE_CONFIG.paymentAccounts[id].label };
}

function renderPaymentOptions() {
  const select = document.getElementById("opPayment");
  const previous = select.value;
  const methods = activePaymentMethods();
  select.innerHTML = methods.map((m) => `<option value="${m.id}">${esc(m.note ? `${m.name} (${m.note})` : m.name)}</option>`).join("");
  if (methods.some((m) => m.id === previous)) select.value = previous;
}

function syncPaymentTexts() {
  document.getElementById("footerPayments").textContent = activePaymentMethods().map((m) => m.name).join(", ");
}

function isSampleNumber(value) {
  return window.STORE_CONFIG.sampleNumbers.includes(String(value).replace(/[^a-z0-9]/gi, "").toUpperCase());
}

// Accepts 0812..., 812..., +62 812..., and returns 62812... or "" when it is not an Indonesian mobile number.
function normalizeWhatsapp(value) {
  const digits = String(value).replace(/\D/g, "").replace(/^0/, "62").replace(/^8/, "628");
  return /^628\d{7,11}$/.test(digits) ? digits : "";
}

function formatPhone(value) {
  return String(value).replace(/^62/, "0").replace(/^(\d{4})(\d{4})(\d+)$/, "$1-$2-$3");
}

function unfinishedSettings() {
  const { whatsappNumber, accounts } = state.storeSettings;
  const list = isSampleNumber(whatsappNumber) ? ["Nomor WhatsApp"] : [];
  activePaymentMethods().forEach((m) => {
    const acc = accounts[m.id];
    if (m.id === QRIS_ID ? !acc.image || isSampleNumber(acc.number) : isSampleNumber(acc.number)) list.push(m.name);
  });
  return list;
}

function switchOwnerTab(tab) {
  state.ownerTab = tab;
  document.querySelectorAll(".owner-tab").forEach((btn) => {
    const active = btn.dataset.tab === tab;
    btn.setAttribute("aria-selected", String(active));
    btn.classList.toggle("btn-primary", active);
    btn.classList.toggle("btn-outline", !active);
    document.getElementById(btn.getAttribute("aria-controls")).classList.toggle("hidden", !active);
  });
  // Keep whatever the owner has typed but not saved yet.
  if (tab === "settings" && !state.settingsDirty) renderStoreSettings();
}

function renderSettingsWarning() {
  const missing = unfinishedSettings();
  const el = document.getElementById("setWarning");
  el.className = `rounded-xl border p-3.5 text-xs font-semibold ${missing.length ? "border-amber-300 bg-amber-50 text-amber-900" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`;
  el.textContent = missing.length
    ? `Masih memakai data contoh: ${missing.join(", ")}. Ganti sebelum menerima pembayaran.`
    : "Semua data contoh sudah diganti.";
}

function setSettingsStatus(text, colorCls = "text-slate-600") {
  const el = document.getElementById("setStatus");
  el.textContent = text;
  el.className = `text-xs font-semibold ${colorCls}`;
}

function markSettingsDirty() {
  state.settingsDirty = true;
  setSettingsStatus("Ada perubahan yang belum disimpan.", "text-amber-900");
}

function renderQrisPreview() {
  const img = document.getElementById("setQrisPreview");
  img.classList.toggle("hidden", !state.qrisDraft);
  if (state.qrisDraft) img.src = state.qrisDraft;
  else img.removeAttribute("src");
  document.getElementById("setQrisRemove").classList.toggle("hidden", !state.qrisDraft);
}

function renderStoreSettings() {
  const { whatsappNumber, accounts } = state.storeSettings;
  document.getElementById("setWhatsapp").value = formatPhone(whatsappNumber);
  document.getElementById("setAccounts").innerHTML = window.STORE_CONFIG.paymentMethods
    .map((m) => {
      const acc = accounts[m.id];
      const isQris = m.id === QRIS_ID;
      return `
      <div role="group" aria-label="${m.name}" class="${isQris ? "settings-qris " : ""}min-w-0 rounded-xl border border-border bg-slate-50 p-3.5 space-y-2.5">
        <label class="flex cursor-pointer items-center justify-between gap-2 min-h-[44px]">
          <span class="text-sm font-bold text-slate-900">${m.name}</span>
          <span class="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <input id="set-${m.id}-active" type="checkbox" ${acc.active ? "checked" : ""} class="accent-teal-700 h-4 w-4" />
            <span>Tampilkan ke pembeli</span>
          </span>
        </label>
        <div>
          <label for="set-${m.id}-number" class="mb-1 block text-xs font-semibold text-slate-700">${isQris ? "NMID (opsional)" : m.id === "SeaBank" ? "Nomor rekening" : `Nomor ${m.name}`}</label>
          <input id="set-${m.id}-number" type="text" ${isQris ? "" : 'inputmode="numeric"'} autocomplete="off" value="${esc(acc.number)}" placeholder="${isQris ? "ID + 13 angka" : m.id === "SeaBank" ? "Contoh: 9012 xxxx xxxx" : "Contoh: 0812-xxxx-xxxx"}" class="input-light w-full font-mono" />
        </div>
        <div>
          <label for="set-${m.id}-holder" class="mb-1 block text-xs font-semibold text-slate-700">${isQris ? "Nama merchant di QRIS" : "Atas nama"}</label>
          <input id="set-${m.id}-holder" type="text" autocomplete="off" maxlength="60" value="${esc(acc.holder)}" class="input-light w-full" />
        </div>
        ${isQris
          ? `<div class="space-y-2">
              <label for="setQrisFile" class="block text-xs font-semibold text-slate-700">Gambar QRIS</label>
              <input id="setQrisFile" type="file" accept="image/*" onchange="handleQrisUpload(event)" class="file-input block w-full text-xs text-slate-700 cursor-pointer" />
              <img id="setQrisPreview" alt="Pratinjau gambar QRIS" class="qris-image hidden rounded-xl border border-border bg-white" />
              <button type="button" id="setQrisRemove" onclick="removeQrisImage()" class="btn-outline hidden px-3 text-xs">Hapus Gambar</button>
              <p class="text-xs text-slate-600">Setelah disimpan, coba scan dari HP lain dan cek nama merchantnya.</p>
            </div>`
          : ""}
      </div>`;
    })
    .join("");
  state.settingsDirty = false;
  state.qrisDraft = accounts[QRIS_ID].image;
  renderQrisPreview();
  renderSettingsWarning();
  setSettingsStatus("");
}

async function handleQrisUpload(e) {
  const input = e.target;
  const file = input.files && input.files[0];
  if (!file) return;
  setSettingsStatus("Memproses gambar...");
  try {
    state.qrisDraft = await compressImage(file);
  } catch {
    input.value = "";
    setSettingsStatus("Gambar QRIS tidak terbaca. Pakai JPG atau PNG.", "text-rose-800");
    return;
  }
  renderQrisPreview();
  markSettingsDirty();
}

function removeQrisImage() {
  state.qrisDraft = "";
  document.getElementById("setQrisFile").value = "";
  renderQrisPreview();
  markSettingsDirty();
}

function saveStoreSettings(e) {
  e.preventDefault();
  const form = e.target;
  form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
  const fail = (fieldId, text) => {
    const field = document.getElementById(fieldId);
    field.setAttribute("aria-invalid", "true");
    field.focus();
    setSettingsStatus(text, "text-rose-800");
  };

  const whatsappNumber = normalizeWhatsapp(document.getElementById("setWhatsapp").value);
  if (!whatsappNumber) return fail("setWhatsapp", "Nomor WhatsApp belum benar. Contoh: 0812-3456-7890.");

  const accounts = {};
  for (const m of window.STORE_CONFIG.paymentMethods) {
    const isQris = m.id === QRIS_ID;
    const active = document.getElementById(`set-${m.id}-active`).checked;
    let number = document.getElementById(`set-${m.id}-number`).value.trim();
    const holder = document.getElementById(`set-${m.id}-holder`).value.trim();
    if (isQris) {
      number = number.replace(/^NMID\s*:?\s*/i, "").toUpperCase();
      if (number && !/^ID\d{13}$/.test(number)) return fail(`set-${m.id}-number`, "NMID terdiri dari ID dan 13 angka. Kosongkan kalau tidak tahu.");
    } else if (active || number) {
      const ok = m.id === "SeaBank" ? /^[\d\s-]+$/.test(number) && /^\d{8,16}$/.test(number.replace(/\D/g, "")) : normalizeWhatsapp(number);
      if (!ok) return fail(`set-${m.id}-number`, `Nomor ${m.name} belum benar.`);
    }
    if (active && !holder) return fail(`set-${m.id}-holder`, `Isi nama pemilik ${m.name} dulu.`);
    accounts[m.id] = { active, number, holder, image: isQris ? state.qrisDraft : "" };
  }
  if (!Object.values(accounts).some((a) => a.active)) return fail("set-QRIS-active", "Tampilkan minimal satu metode bayar.");

  const next = { whatsappNumber, accounts };
  if (!saveJSON(STORAGE_KEYS.STORE_SETTINGS, next)) {
    setSettingsStatus("Gagal disimpan karena penyimpanan browser penuh.", "text-rose-800");
    return;
  }
  state.storeSettings = next;
  renderStoreSettings();
  syncPaymentTexts();
  setSettingsStatus("Pengaturan tersimpan.", "text-emerald-800");
  showToast("Pengaturan toko tersimpan");
}

// ---------- Services added by the owner ----------
const SERVICE_IMAGE_MAX_CHARS = 120000;

function setServiceFormStatus(text, colorCls = "text-slate-600") {
  const el = document.getElementById("svcStatus");
  el.textContent = text;
  el.className = `text-xs font-semibold ${colorCls}`;
}

function renderServiceImagePreview() {
  const game = document.getElementById("svcGame").value;
  document.getElementById("svcPreview").src = state.serviceImageDraft || (game === "hsr" ? "assets/cards/hsr-express.png" : "assets/cards/gi-mondstadt.png");
  document.getElementById("svcImageRemove").classList.toggle("hidden", !state.serviceImageDraft);
}

function openServiceForm(serviceId) {
  const svc = state.services.find((s) => s.id === serviceId && s.custom);
  state.editingServiceId = svc ? svc.id : null;
  state.serviceImageDraft = svc ? svc.image : "";
  document.getElementById("svcForm").reset();
  document.getElementById("svcFormTitle").textContent = svc ? "Edit Layanan" : "Layanan Baru";
  if (svc) {
    document.getElementById("svcTitle").value = svc.title;
    document.getElementById("svcGame").value = svc.game;
    document.getElementById("svcCategory").value = svc.category;
    document.getElementById("svcPrice").value = svc.basePrice;
    document.getElementById("svcEta").value = svc.eta;
    document.getElementById("svcDesc").value = svc.description;
  }
  setServiceFormStatus("");
  renderServiceImagePreview();
  document.getElementById("svcForm").classList.remove("hidden");
  document.getElementById("svcTitle").focus();
}

function closeServiceForm() {
  state.editingServiceId = null;
  document.getElementById("svcForm").classList.add("hidden");
  document.getElementById("svcAddBtn").focus();
}

async function handleServiceImage(e) {
  const input = e.target;
  const file = input.files && input.files[0];
  if (!file) return;
  const editingId = state.editingServiceId;
  setServiceFormStatus("Memproses gambar...");
  let data;
  try {
    data = await compressImage(file, SERVICE_IMAGE_MAX_CHARS, [960, 720, 480]);
  } catch {
    input.value = "";
    setServiceFormStatus("Gambar tidak terbaca. Pakai JPG atau PNG.", "text-rose-800");
    return;
  }
  // The owner may have opened another service while the image was being processed.
  if (state.editingServiceId !== editingId) return;
  state.serviceImageDraft = data;
  renderServiceImagePreview();
  setServiceFormStatus("");
}

function removeServiceImage() {
  state.serviceImageDraft = "";
  document.getElementById("svcImage").value = "";
  renderServiceImagePreview();
}

function commitServices(nextServices) {
  if (!saveJSON(STORAGE_KEYS.SERVICES, nextServices)) return false;
  state.services = nextServices;
  renderOwnerDashboard();
  renderCatalogGrid();
  return true;
}

function saveService(e) {
  e.preventDefault();
  const title = document.getElementById("svcTitle").value.trim();
  const description = document.getElementById("svcDesc").value.trim();
  const game = document.getElementById("svcGame").value;
  const price = Number(document.getElementById("svcPrice").value);
  if (!title || !description) {
    setServiceFormStatus("Nama dan deskripsi tidak boleh kosong.", "text-rose-800");
    return;
  }
  const existing = state.services.find((s) => s.id === state.editingServiceId);
  const svc = {
    id: existing ? existing.id : `own-${Date.now()}`,
    custom: true,
    game,
    gameLabel: game === "hsr" ? "Honkai: Star Rail" : "Genshin Impact",
    category: document.getElementById("svcCategory").value,
    title,
    description,
    image: state.serviceImageDraft,
    basePrice: price,
    eta: document.getElementById("svcEta").value.trim(),
    active: existing ? existing.active : true,
    variants: [{ id: "own-main", label: "1 Paket", price }],
    addons: [],
    allowQty: false,
  };
  const next = existing ? state.services.map((s) => (s.id === svc.id ? svc : s)) : [svc, ...state.services];
  if (!commitServices(next)) {
    setServiceFormStatus("Gagal disimpan karena penyimpanan browser penuh. Pakai gambar yang lebih kecil.", "text-rose-800");
    return;
  }
  closeServiceForm();
  showToast(existing ? "Layanan diperbarui" : "Layanan ditambahkan ke katalog");
}

function deleteService(serviceId, btn) {
  if (!btn.dataset.confirm) {
    btn.dataset.confirm = "1";
    btn.textContent = "Yakin hapus?";
    return;
  }
  if (state.editingServiceId === serviceId) closeServiceForm();
  if (commitServices(state.services.filter((s) => s.id !== serviceId))) showToast("Layanan dihapus dari katalog");
}

function renderOwnerDashboard() {
  const totalRevenue = state.orders.reduce((s, o) => s + cashReceived(o), 0);
  const totalValue = state.orders.reduce((s, o) => s + (o.total || 0), 0);
  const doneCount = state.orders.filter((o) => o.status === "Selesai").length;

  document.getElementById("ownerPromoSlotsInput").value = state.promoSlotsLeft;
  document.getElementById("ownerStats").innerHTML = `
    <div class="rounded-2xl border border-border bg-white p-4"><span class="text-xs text-slate-600">Kas Masuk (Terbayar)</span><p class="mt-1 font-mono text-xl font-extrabold text-emerald-800">${formatRupiah(totalRevenue)}</p></div>
    <div class="rounded-2xl border border-border bg-white p-4"><span class="text-xs text-slate-600">Total Nilai Order</span><p class="mt-1 font-mono text-xl font-extrabold text-slate-900">${formatRupiah(totalValue)}</p></div>
    <div class="rounded-2xl border border-border bg-white p-4"><span class="text-xs text-slate-600">Total Transaksi</span><p class="mt-1 text-xl font-extrabold text-teal-800">${state.orders.length} Order</p></div>
    <div class="rounded-2xl border border-border bg-white p-4"><span class="text-xs text-slate-600">Order Selesai</span><p class="mt-1 text-xl font-extrabold text-indigo-800">${doneCount}</p></div>
  `;

  const workerPct = window.STORE_CONFIG.workerCommissionPct || 70;
  const storeKas = Math.floor((totalRevenue * (100 - workerPct)) / 100);
  const share = Math.floor(storeKas / 3);
  document.getElementById("ownerProfitGrid").innerHTML = window.STORE_CONFIG.founders
    .map(
      (name) => `
      <div class="rounded-xl border border-border bg-slate-50 p-3.5 flex flex-col justify-between gap-1">
        <span class="text-xs text-slate-600">Founder</span>
        <p class="text-sm font-bold text-slate-900">${name}</p>
        <span class="font-mono text-sm font-extrabold text-teal-800">${formatRupiah(share)}</span>
      </div>`
    )
    .join("");

  document.getElementById("ownerWorkerCommGrid").innerHTML = window.STORE_CONFIG.workers
    .map((w) => {
      const workerPaid = state.orders
        .filter((o) => o.assignedWorker === w.name)
        .reduce((s, o) => s + cashReceived(o), 0);
      const comm = Math.floor((workerPaid * workerPct) / 100);
      return `
        <div class="rounded-xl border border-border bg-slate-50 px-3.5 py-2.5 flex items-center justify-between text-xs">
          <span class="flex items-center gap-2 font-semibold text-slate-900">${workerAvatarImg(w.name)}${w.name}</span>
          <span class="font-mono font-bold text-emerald-800">${formatRupiah(comm)}</span>
        </div>`;
    })
    .join("");

  document.getElementById("ownerVouchersList").innerHTML = state.vouchers
    .map(
      (v) => `
      <div class="rounded-xl border border-border bg-slate-50 p-3 flex items-center justify-between gap-2">
        <div>
          <p class="font-mono text-xs font-extrabold text-slate-900">${esc(v.code)}</p>
          <p class="text-xs text-slate-600">${esc(v.label)}</p>
        </div>
        <button type="button" data-code="${esc(v.code)}" onclick="ownerToggleVoucher(this.dataset.code)" class="rounded-full min-h-[44px] sm:min-h-[36px] px-3 text-xs font-semibold cursor-pointer ${v.active !== false ? "bg-emerald-100 text-emerald-900" : "bg-slate-200 text-slate-700"}">
          ${v.active !== false ? "Aktif" : "Off"}
        </button>
      </div>`
    )
    .join("");

  document.getElementById("ownerCatalogTable").innerHTML = state.services
    .map(
      (svc) => `
      <tr>
        <td class="py-2.5 pr-3">
          <span class="block font-semibold text-slate-900 leading-snug break-words">${esc(svc.title)}</span>
          <span class="block sm:hidden text-xs text-slate-600">${svc.gameLabel}</span>
          ${svc.custom
            ? `<span class="flex flex-wrap gap-2 pt-1">
                <button type="button" onclick="openServiceForm('${svc.id}')" class="btn-outline px-3 text-xs">Edit</button>
                <button type="button" onclick="deleteService('${svc.id}', this)" class="btn-outline px-3 text-xs text-rose-800">Hapus</button>
              </span>`
            : ""}
        </td>
        <td class="py-2.5 pr-3 text-slate-700 hidden sm:table-cell">
          <span class="inline-flex items-center gap-1.5">
            <img src="${getGameIcon(svc.game)}" alt="" width="18" height="18" class="h-[18px] w-[18px] rounded object-cover shrink-0 border border-border" />
            <span>${svc.gameLabel}</span>
          </span>
        </td>
        <td class="py-2.5 pr-3">
          ${svc.subAreas && svc.subAreas.length
            ? `<span class="text-xs text-slate-600">Mulai</span> <span id="area-min-${svc.id}" class="block font-mono font-bold text-slate-900">${formatRupiah(svc.basePrice)}</span>`
            : `<label for="price-${svc.id}" class="sr-only">Harga ${esc(svc.title)}</label>
                        <input id="price-${svc.id}" type="number" inputmode="numeric" step="1000" value="${svc.basePrice}" onchange="ownerUpdatePrice('${svc.id}', this.value)" class="input-light w-24 sm:w-28 font-mono px-2" />`}
        </td>
        <td class="py-2.5 text-right"><button type="button" onclick="ownerToggleActive('${svc.id}')" class="rounded-full min-h-[44px] sm:min-h-[36px] px-3 text-xs font-semibold cursor-pointer ${svc.active !== false ? "bg-emerald-100 text-emerald-900" : "bg-slate-200 text-slate-700"}">${svc.active !== false ? "Aktif" : "Off"}</button></td>
      </tr>
      ${svc.subAreas && svc.subAreas.length ? renderOwnerAreaPrices(svc) : ""}`
    )
    .join("");
}

function renderOwnerAreaPrices(svc) {
  return `
      <tr>
        <td colspan="4" class="pb-3">
          <details class="rounded-xl border border-border bg-slate-50 px-3.5">
            <summary class="cursor-pointer py-3 text-xs font-semibold text-teal-800">Ubah harga ${svc.subAreas.length} area</summary>
            <div class="grid gap-2.5 sm:grid-cols-2 pb-4">
              ${svc.subAreas
                .map(
                  (a) => `
                <div class="flex items-center justify-between gap-2">
                  <label for="area-${svc.id}-${a.id}" class="min-w-0 text-xs text-slate-700">${a.label}</label>
                  <input id="area-${svc.id}-${a.id}" type="number" inputmode="numeric" min="1000" step="1000" value="${a.price}" onchange="ownerUpdateAreaPrice('${svc.id}', '${a.id}', this)" class="input-light w-24 sm:w-28 shrink-0 font-mono px-2" />
                </div>`
                )
                .join("")}
            </div>
          </details>
        </td>
      </tr>`;
}

function ownerUpdateAreaPrice(serviceId, areaId, input) {
  const svc = state.services.find((s) => s.id === serviceId);
  const area = svc && svc.subAreas.find((a) => a.id === areaId);
  if (!area) return;
  area.price = Math.max(1000, Number(input.value) || area.price);
  input.value = area.price;
  syncAreaBasePrice(svc);
  document.getElementById(`area-min-${serviceId}`).textContent = formatRupiah(svc.basePrice);
  saveJSON(STORAGE_KEYS.SERVICES, state.services);
  showToast(`Harga "${area.label}" diubah ke ${formatRupiah(area.price)}`);
}

function ownerUpdatePrice(serviceId, newPrice) {
  const svc = state.services.find((s) => s.id === serviceId);
  if (!svc) return;
  const val = Math.max(1000, Number(newPrice) || svc.basePrice);
  svc.basePrice = val;
  if (svc.variants && svc.variants[0]) svc.variants[0].price = val;
  saveJSON(STORAGE_KEYS.SERVICES, state.services);
  showToast(`Harga "${svc.title}" diubah ke ${formatRupiah(val)}`);
}

function ownerToggleActive(serviceId) {
  const svc = state.services.find((s) => s.id === serviceId);
  if (!svc) return;
  svc.active = svc.active === false ? true : false;
  saveJSON(STORAGE_KEYS.SERVICES, state.services);
  renderOwnerDashboard();
}

function ownerAddVoucher(e) {
  e.preventDefault();
  const code = document.getElementById("newVoucherCode").value.trim().toUpperCase();
  const val = Math.max(1000, Number(document.getElementById("newVoucherVal").value) || 0);
  if (!code) return;
  if (state.vouchers.some((v) => v.code.toUpperCase() === code)) {
    showToast(`Kode ${code} sudah ada`);
    return;
  }
  state.vouchers.unshift({ code, type: "flat", value: val, minOrder: 0, label: `Potongan ${formatRupiah(val)}`, active: true });
  saveJSON(STORAGE_KEYS.VOUCHERS, state.vouchers);
  document.getElementById("newVoucherCode").value = "";
  document.getElementById("newVoucherVal").value = "";
  renderOwnerDashboard();
  showToast(`Voucher ${code} ditambahkan`);
}

function ownerToggleVoucher(code) {
  const v = state.vouchers.find((x) => x.code === code);
  if (!v) return;
  v.active = v.active === false ? true : false;
  saveJSON(STORAGE_KEYS.VOUCHERS, state.vouchers);
  renderOwnerDashboard();
}

function exportOrdersCSV() {
  const headers = ["Invoice", "Tanggal", "Pembeli", "Game", "Paket", "UID", "Server", "Metode", "Skema", "Total", "Terbayar", "Status", "Penjoki"];
  const rows = state.orders.map((o) => [
    o.id,
    o.createdAt,
    o.customerName,
    o.items[0].gameLabel,
    o.items[0].title,
    o.uid,
    o.server,
    o.payment,
    o.payScheme,
    o.total,
    o.paidAmount,
    o.status,
    o.assignedWorker || "-",
  ]);
  const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "safavin-laporan-order.csv";
  a.click();
  URL.revokeObjectURL(url);
  showToast("Laporan CSV berhasil diunduh");
}

function openReviewModal(orderId) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return;
  state.activeReviewOrderId = orderId;
  state.selectedReviewRating = 5;
  document.getElementById("reviewOrderMeta").textContent = `${order.id}: ${order.items[0].title} (${order.items[0].gameLabel})`;
  document.getElementById("reviewCommentInput").value = "";
  setReviewRating(5);
  openAccessibleModal("reviewModal");
}

function closeReviewModal() {
  closeAccessibleModal("reviewModal");
}

function setReviewRating(n) {
  state.selectedReviewRating = n;
  document.querySelectorAll(".review-star").forEach((btn, idx) => {
    const active = idx < n;
    btn.setAttribute("aria-pressed", String(active));
    btn.classList.toggle("text-amber-600", active);
    btn.classList.toggle("text-slate-400", !active);
  });
}

function submitOrderReview(e) {
  e.preventDefault();
  const order = state.orders.find((o) => o.id === state.activeReviewOrderId);
  if (!order) return;
  const comment = document.getElementById("reviewCommentInput").value.trim();
  if (!comment) return;

  order.reviewed = true;
  state.testimonials.unshift({
    id: "t-" + Date.now(),
    buyer: order.customerName || "Pembeli Terverifikasi",
    game: order.items[0].gameLabel,
    service: order.items[0].title,
    rating: state.selectedReviewRating,
    comment,
    date: "Baru saja",
  });

  saveJSON(STORAGE_KEYS.ORDERS, state.orders);
  saveJSON(STORAGE_KEYS.TESTIMONIALS, state.testimonials);
  closeReviewModal();
  renderCustomerOrdersList();
  renderTestimonials();
  showToast("Ulasan tersimpan dan tampil di Storefront");
}

function updatePromoSlots(val) {
  state.promoSlotsLeft = Math.max(0, Math.min(10, Number(val) || 0));
  saveJSON(STORAGE_KEYS.PROMO_SLOTS, state.promoSlotsLeft);
  syncPromoSlotsUI();
}

function syncPromoSlotsUI() {
  document.getElementById("promoSlotsText").textContent = `${state.promoSlotsLeft}/${window.STORE_CONFIG.promoOpeningSlotsTotal} Slot`;
}

function setPosterTab(tab) {
  state.posterTab = tab;
  document.querySelectorAll(".poster-tab").forEach((btn) => {
    const active = btn.dataset.ptab === tab;
    btn.setAttribute("aria-selected", String(active));
    btn.classList.toggle("bg-teal-700", active);
    btn.classList.toggle("text-white", active);
    btn.classList.toggle("text-slate-700", !active);
  });
  renderPricelistPoster();
}

function renderPricelistPoster() {
  const wrap = document.getElementById("posterCanvasWrap");
  if (!wrap) return;
  const tab = state.posterTab;

  const filtered = state.services.filter((s) => {
    if (s.active === false) return false;
    if (tab === "promo") return s.category === "Bundling & Promo";
    if (tab === "genshin") return s.game === "genshin";
    return s.game === "hsr";
  });

  const headingMap = {
    promo: { badge: "PROMO OPENING 10 SLOT", title: "BUNDLING HEMAT SAFAVIN STORE", sub: "Genshin Impact & Honkai: Star Rail · Bisa DP 50% & Rekber" },
    genshin: { badge: "PRICELIST GENSHIN IMPACT", title: "JOKI GENSHIN: SAFAVIN STORE", sub: "Rawat Akun · Intertwined Fate · Endgame · Eksplorasi 100%" },
    hsr: { badge: "PRICELIST HONKAI: STAR RAIL", title: "JOKI HSR: SAFAVIN STORE", sub: "Rawat Akun · MoC / PF / AS · Divergent Universe · Story" },
  };
  const meta = headingMap[tab];

  wrap.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
      <div class="space-y-1.5">
        <span class="inline-block rounded-full bg-teal-400/20 border border-teal-300/40 px-3 py-0.5 text-xs font-bold tracking-wider text-teal-200">${meta.badge}</span>
        <h3 class="text-xl sm:text-2xl font-extrabold tracking-tight text-white">${meta.title}</h3>
        <p class="text-xs text-slate-200">${meta.sub}</p>
      </div>
      <div class="flex items-center gap-3">
        <div class="text-right hidden sm:block">
          <p class="text-xs font-bold text-amber-300">METODE PEMBAYARAN</p>
          <p class="text-xs text-slate-200">${activePaymentMethods().map((m) => m.name).join(" · ")}</p>
        </div>
        <img src="assets/mascot/mascot-promo-megaphone.png" alt="Maskot Safavin Store memegang megafon" width="79" height="96" class="mascot-poster" />
      </div>
    </div>

    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
      ${filtered
        .map((svc) => {
          const rows = (svc.variants || svc.subAreas || []).slice(0, 4);
          const art = getServiceThumb(svc.id, svc.game);
          return `
          <div class="min-w-0 overflow-hidden rounded-2xl bg-slate-800/90 border border-white/15 p-3.5 sm:p-4 space-y-2.5">
            <div class="flex items-start justify-between gap-2 border-b border-white/10 pb-2">
              <div class="flex items-center gap-2.5 min-w-0 flex-1">
                <img src="${art.badgeIcon || art.img}" alt="" width="32" height="32" class="h-8 w-8 rounded-lg bg-slate-950/80 p-1 border border-white/15 object-contain shrink-0" />
                <div class="min-w-0 flex-1">
                  <span class="flex items-center gap-1.5 truncate text-[11px] font-bold uppercase tracking-wider text-teal-300">
                    <img src="${getGameIcon(svc.game)}" alt="" width="16" height="16" class="h-4 w-4 rounded object-cover shrink-0" />
                    <span class="truncate">${svc.gameLabel} · ${svc.category}</span>
                  </span>
                  <h4 class="text-sm font-bold text-white leading-snug break-words">${esc(svc.title)}</h4>
                </div>
              </div>
              <span class="rounded-full bg-amber-400 px-2.5 py-0.5 tabular-nums text-xs font-bold text-slate-950 shrink-0">${formatRupiah(svc.basePrice)}</span>
            </div>
            <ul class="space-y-1.5 text-xs">
              ${rows
                .map(
                  (r) => `
                <li class="flex items-start justify-between gap-2 text-slate-100">
                  <span class="min-w-0 flex-1 leading-snug break-words">${r.label}</span>
                  <span class="font-mono font-bold text-teal-200 shrink-0">${formatRupiah(r.price)}</span>
                </li>`
                )
                .join("")}
            </ul>
          </div>`;
        })
        .join("")}
    </div>

    <p class="text-xs text-slate-200">Hasil endgame tergantung akun. Full star tidak dijamin, tapi diusahakan terbaik.</p>

    <div class="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 text-xs text-slate-200">
      <div class="flex flex-wrap gap-3 font-semibold text-emerald-300">
        <span>100% Manual No Cheat</span>
        <span>Bisa DP 50% / Rekber</span>
        <span>Live Order Room Anti Bentrok</span>
      </div>
      <span class="font-mono text-amber-300 font-bold">Kode Promo: SAFAVIN5K (-5K)</span>
    </div>
  `;
}

function copyPricelistText() {
  const tab = state.posterTab;
  const filtered = state.services.filter((s) => {
    if (s.active === false) return false;
    if (tab === "promo") return s.category === "Bundling & Promo";
    if (tab === "genshin") return s.game === "genshin";
    return s.game === "hsr";
  });

  const lines = [
    `[OPEN JASA JOKI GENSHIN & HSR: SAFAVIN STORE]`,
    `100% Manual Hand-Play · Bisa DP 50% / Rekber · Indikator Login Anti Bentrok`,
    ``,
    ...filtered.map((s) => `- ${s.title} (${s.gameLabel}): Mulai ${formatRupiah(s.basePrice)}`),
    ``,
    `Kode promo: SAFAVIN5K (Potongan Rp 5.000)`,
    `Payment: ${activePaymentMethods().map((m) => m.name).join(" · ")}`,
  ];
  navigator.clipboard.writeText(lines.join("\n")).then(() => showToast("Teks pricelist promosi disalin"));
}

function openAuthModal() {
  if (state.user) {
    openMemberModal();
    return;
  }
  openAccessibleModal("authModal");
}

function openMemberModal() {
  if (!state.user) return;
  document.getElementById("memberName").textContent = state.user.name;
  document.getElementById("memberEmail").textContent = state.user.email;
  document.getElementById("memberPoints").textContent = `${Number(state.user.points || 0).toLocaleString("id-ID")} Poin`;
  document.getElementById("memberRefCode").textContent = state.user.referralCode || "REF-SAFAVIN";
  const shareText = encodeURIComponent(`Cari joki Genshin/HSR manual dengan DP 50%? Pakai kode referral "${state.user.referralCode}" di Safavin Store untuk potongan Rp 5.000.`);
  document.getElementById("memberShareWa").href = `https://wa.me/?text=${shareText}`;
  openAccessibleModal("memberModal");
}

function closeMemberModal() {
  closeAccessibleModal("memberModal");
}

function copyMemberReferral() {
  if (!state.user) return;
  navigator.clipboard.writeText(state.user.referralCode).then(() => showToast(`Kode ${state.user.referralCode} disalin`));
}

function logoutMember() {
  state.user = null;
  saveJSON(STORAGE_KEYS.USER, null);
  syncAuthUI();
  closeMemberModal();
  showToast("Berhasil logout");
}

function closeAuthModal() {
  closeAccessibleModal("authModal");
}

function finishLogin(u) {
  const cleanTag = (u.name || "USER").replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 8) || "USER";
  const enriched = {
    ...u,
    referralCode: u.referralCode || `REF-${cleanTag}`,
    points: typeof u.points === "number" ? u.points : 5000,
  };
  state.user = enriched;
  registerReferralCode(enriched.referralCode);
  saveJSON(STORAGE_KEYS.USER, enriched);
  syncAuthUI();
  closeAuthModal();
  showToast(`Selamat datang, ${enriched.name} (+5.000 Poin Welcome)`);
  if (state.pendingRoomOrderId) {
    const id = state.pendingRoomOrderId;
    state.pendingRoomOrderId = null;
    openOrderRoom(id);
  }
}

function simulateGoogleLogin() {
  finishLogin({ name: "Traveler Google", email: "traveler.hoyo@example.com", provider: "google" });
}

function simulateEmailLogin(e) {
  e.preventDefault();
  finishLogin({
    name: document.getElementById("authNameInput").value.trim(),
    email: document.getElementById("authEmailInput").value.trim(),
    provider: "email",
  });
}

function syncAuthUI() {
  document.getElementById("authHeaderLabel").textContent = state.user ? state.user.name : "Masuk";
}

function openCustomJokiModal() {
  openAccessibleModal("customJokiModal");
}

function closeCustomJokiModal() {
  closeAccessibleModal("customJokiModal");
}

function submitCustomJoki(e) {
  e.preventDefault();
  const game = document.getElementById("customGame").value;
  const req = document.getElementById("customRequestText").value.trim();
  const msg = encodeURIComponent(`Halo Admin Safavin Store, saya mau konsultasi *Joki Custom* (${game}):\n${req}`);
  window.open(`https://wa.me/${state.storeSettings.whatsappNumber}?text=${msg}`, "_blank", "noopener");
  closeCustomJokiModal();
}

function updateNavBadges() {
  document.getElementById("navOrdersCount").textContent = state.orders.length;
}

function bindTablistArrows(containerEl, tabSelector) {
  if (!containerEl) return;
  containerEl.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const tabs = Array.from(containerEl.querySelectorAll(tabSelector));
    const idx = tabs.indexOf(document.activeElement);
    if (idx === -1) return;
    e.preventDefault();
    const next = e.key === "ArrowRight" ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
    tabs[next].focus();
    tabs[next].click();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const handleSearch = (val) => {
    state.searchQuery = val;
    const g = document.getElementById("globalSearchInput");
    const m = document.getElementById("mobileSearchInput");
    if (g && g.value !== val) g.value = val;
    if (m && m.value !== val) m.value = val;
    if (state.role !== "customer" || state.customerPage !== "home") showCustomerPage("home");
    else renderCatalogGrid();
  };

  const gInput = document.getElementById("globalSearchInput");
  if (gInput) gInput.addEventListener("input", (e) => handleSearch(e.target.value));
  const mInput = document.getElementById("mobileSearchInput");
  if (mInput) mInput.addEventListener("input", (e) => handleSearch(e.target.value));

  bindTablistArrows(document.getElementById("homeTabs"), ".home-tab");
  bindTablistArrows(document.querySelector('[aria-label="Mode kalkulator"]'), '[role="tab"]');
  bindTablistArrows(document.querySelector('[aria-label="Pilih kategori poster"]'), ".poster-tab");
  bindTablistArrows(document.querySelector('[aria-label="Menu dashboard Owner"]'), ".owner-tab");

  if (state.user) registerReferralCode(state.user.referralCode);
  syncPromoSlotsUI();
  syncPaymentTexts();
  syncAuthUI();
  updateNavBadges();
  updateQuickCalc();
  renderLiveWorkerQueue();
  renderCatalogGrid();
  renderTestimonials();
  syncFloatingChrome();
});
