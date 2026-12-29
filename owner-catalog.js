// Owner catalog manager: service editor, calculator rates, and price history.
// Loaded after app.js and shares its state and helpers.

const SERVICE_IMAGE_MAX_CHARS = 120000;
const OPTION_IMAGE_MAX_CHARS = 12000;
const PRICE_LOG_LIMIT = 100;
const MIN_PRICE = 500;

const openOptionPanels = new Set();
let openServiceMenuId = null;
let nextOptionNumber = 0;

const CHIP_COLORS = {
  on: "bg-emerald-100 text-emerald-900",
  wait: "bg-amber-100 text-amber-900",
  off: "bg-slate-200 text-slate-700",
};

function setStatusText(id, text, colorCls = "text-slate-600") {
  const el = document.getElementById(id);
  el.textContent = text;
  el.className = `text-xs font-semibold ${colorCls}`;
}

function formatDay(isoDay) {
  const [y, m, d] = isoDay.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

// The first press asks, the second press does it.
function confirmOnce(btn, question) {
  if (btn.dataset.confirm) return true;
  btn.dataset.confirm = "1";
  btn.textContent = question;
  return false;
}

// ---------- Price history ----------
function priceChanges(serviceTitle, before, after) {
  const changes = [];
  after.forEach((o) => {
    const old = before.find((x) => x.id === o.id);
    if (!old || old.price !== o.price) changes.push({ service: serviceTitle, option: o.label, from: old ? old.price : null, to: o.price });
  });
  before.forEach((o) => {
    if (!after.some((x) => x.id === o.id)) changes.push({ service: serviceTitle, option: o.label, from: o.price, to: null });
  });
  return changes;
}

function allOptions(svc) {
  return svc ? [...mainOptions(svc), ...(svc.addons || [])] : [];
}

function logPriceChanges(changes) {
  if (!changes.length) return;
  const at = new Date().toISOString();
  state.priceLog = [...changes.map((c) => ({ ...c, at })), ...state.priceLog].slice(0, PRICE_LOG_LIMIT);
  saveJSON(STORAGE_KEYS.PRICE_LOG, state.priceLog);
}

// Catches a typo such as 1.500 for 15.000 before it reaches buyers.
function confirmBigChanges(form, changes, statusId) {
  const big = changes.filter((c) => c.from && c.to && Math.abs(c.to - c.from) / c.from > 0.5);
  if (!big.length || form.dataset.confirmed === "1") return true;
  form.dataset.confirmed = "1";
  const list = big.slice(0, 3).map((c) => `${c.option} dari ${formatRupiah(c.from)} jadi ${formatRupiah(c.to)}`);
  const more = big.length > 3 ? `, dan ${big.length - 3} lainnya` : "";
  setStatusText(statusId, `Cek lagi: ${list.join(", ")}${more}. Kalau sudah benar, tekan Simpan sekali lagi.`, "text-amber-900");
  return false;
}

function renderPriceLog() {
  const list = document.getElementById("priceLogList");
  if (!state.priceLog.length) {
    list.innerHTML = '<li class="py-2.5 text-xs text-slate-600">Belum ada perubahan harga.</li>';
    return;
  }
  list.innerHTML = state.priceLog
    .map((c) => {
      const when = new Date(c.at).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
      const text = c.from === null ? `Baru, ${formatRupiah(c.to)}` : c.to === null ? `Dihapus, sebelumnya ${formatRupiah(c.from)}` : `${formatRupiah(c.from)} jadi ${formatRupiah(c.to)}`;
      return `
        <li class="py-2.5 text-xs">
          <span class="block font-semibold text-slate-900 break-words">${esc(c.option)}</span>
          <span class="block text-slate-900 tabular-nums">${text}</span>
          <span class="block text-slate-600 break-words">${esc(c.service)} · ${when}</span>
        </li>`;
    })
    .join("");
}

// ---------- Service list ----------
function serviceStatus(svc) {
  const today = todayWib();
  if (svc.archived) return { text: "Arsip", color: "off" };
  if (svc.active === false) return { text: "Disembunyikan", color: "off" };
  if (svc.openAt && today < svc.openAt) return { text: `Buka ${formatDay(svc.openAt)}`, color: "wait" };
  if (svc.closeAt && today > svc.closeAt) return { text: "Sudah tutup", color: "off" };
  if (!mainOptions(svc).some(isOptionLive)) return { text: "Tidak ada paket yang tampil", color: "wait" };
  return { text: svc.closeAt ? `Tampil sampai ${formatDay(svc.closeAt)}` : "Tampil", color: "on" };
}

function priceRange(svc) {
  const prices = mainOptions(svc).map((o) => o.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? formatRupiah(min) : `${formatRupiah(min)} - ${formatRupiah(max)}`;
}

function filteredOwnerServices() {
  const filter = document.getElementById("svcFilter").value;
  const query = document.getElementById("svcSearch").value.trim();
  return state.services.filter((s) => {
    if (Boolean(s.archived) !== (filter === "archive")) return false;
    if ((filter === "genshin" || filter === "hsr") && s.game !== filter) return false;
    return !query || matchesSearch(s, query);
  });
}

function serviceRowHTML(svc, index, count) {
  const status = serviceStatus(svc);
  const art = getCardArt(svc);
  const noun = svc.subAreas ? "area" : "paket";
  const menuOpen = openServiceMenuId === svc.id;
  const btn = (action, label, extra = "") =>
    `<button type="button" data-act="${action}" data-id="${svc.id}" class="btn-outline px-3 text-xs ${extra}">${label}</button>`;

  const actions = svc.archived
    ? btn("restore", "Pulihkan") + (svc.custom ? btn("delete", "Hapus Permanen", "text-rose-800") : "")
    : `${btn("edit", "Ubah")}
       ${btn("toggle", svc.active === false ? "Tampilkan" : "Sembunyikan")}
       <button type="button" data-act="menu" data-id="${svc.id}" aria-expanded="${menuOpen}" class="btn-outline px-3 text-xs">Lainnya</button>`;

  const menu = menuOpen && !svc.archived
    ? `<div class="flex flex-wrap gap-2 border-t border-border pt-3">
        <button type="button" data-act="up" data-id="${svc.id}" ${index === 0 ? "disabled" : ""} class="btn-outline px-3 text-xs">Naik</button>
        <button type="button" data-act="down" data-id="${svc.id}" ${index === count - 1 ? "disabled" : ""} class="btn-outline px-3 text-xs">Turun</button>
        ${btn("copy", "Salin")}
        ${btn("archive", "Arsipkan")}
        ${svc.edited && !svc.custom ? btn("reset", "Kembalikan ke Bawaan") : ""}
      </div>`
    : "";

  return `
    <li class="rounded-xl border border-border bg-slate-50 p-3 space-y-3">
      <div class="owner-service">
        <img src="${art.img}" alt="" width="56" height="56" class="owner-service-img ${art.isIcon ? "bg-slate-900 p-1 object-contain" : "object-cover"}" />
        <div class="min-w-0 space-y-1">
          <span class="block text-sm font-semibold text-slate-900 leading-snug break-words">${esc(svc.title)}</span>
          <span class="block text-xs text-slate-600">${svc.gameLabel} · ${mainOptions(svc).length} ${noun}</span>
          <span class="block tabular-nums text-xs font-bold text-teal-800">${priceRange(svc)}</span>
          <span class="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${CHIP_COLORS[status.color]}">${status.text}</span>
        </div>
        <div class="owner-service-actions">${actions}</div>
      </div>
      ${menu}
    </li>`;
}

function renderOwnerCatalog() {
  const services = filteredOwnerServices();
  document.getElementById("ownerCatalogList").innerHTML = services.map((s, i) => serviceRowHTML(s, i, services.length)).join("");
  const empty = document.getElementById("ownerCatalogEmpty");
  empty.classList.toggle("hidden", services.length > 0);
  empty.textContent =
    document.getElementById("svcFilter").value === "archive" ? "Arsip kosong. Layanan yang diarsipkan muncul di sini." : "Tidak ada layanan yang cocok.";
}

function focusServiceButton(action, id) {
  const btn = document.querySelector(`#ownerCatalogList [data-act="${action}"][data-id="${id}"]`);
  if (btn && !btn.disabled) btn.focus();
  else document.querySelector(`#ownerCatalogList [data-act="menu"][data-id="${id}"]`)?.focus();
}

function commitServices(nextServices) {
  if (!saveJSON(STORAGE_KEYS.SERVICES, nextServices)) return false;
  state.services = nextServices;
  renderOwnerDashboard();
  renderCatalogGrid();
  syncCatalogTexts();
  return true;
}

function updateService(id, fields) {
  return commitServices(state.services.map((s) => (s.id === id ? { ...s, ...fields } : s)));
}

function moveService(id, step) {
  const visible = filteredOwnerServices();
  const neighbor = visible[visible.findIndex((s) => s.id === id) + step];
  if (!neighbor) return;
  const next = [...state.services];
  const from = next.findIndex((s) => s.id === id);
  const to = next.findIndex((s) => s.id === neighbor.id);
  [next[from], next[to]] = [next[to], next[from]];
  commitServices(next);
}

function copyService(id) {
  const index = state.services.findIndex((s) => s.id === id);
  const source = JSON.parse(JSON.stringify(state.services[index]));
  const copy = {
    ...source,
    id: `own-${Date.now()}`,
    custom: true,
    edited: true,
    artKey: source.artKey || source.id,
    title: `${source.title} (Salinan)`.slice(0, 80),
    active: false,
    addons: (source.addons || []).map((a) => ({ ...a, priority: isPriorityAddon(source, a) })),
  };
  mainOptions(copy).forEach((o) => (o.endgame = Boolean(o.endgame)));
  const next = [...state.services];
  next.splice(index + 1, 0, copy);
  if (!commitServices(next)) return showToast("Gagal menyalin karena penyimpanan browser penuh");
  showToast("Layanan disalin dan masih disembunyikan");
  openServiceForm(copy.id);
}

function resetService(id) {
  const current = state.services.find((s) => s.id === id);
  const seed = seedServices().find((s) => s.id === id);
  if (!seed) return;
  const changes = priceChanges(seed.title, allOptions(current), allOptions(seed));
  commitServices(state.services.map((s) => (s.id === id ? { ...seed, active: current.active } : s)));
  logPriceChanges(changes);
  renderPriceLog();
  showToast("Layanan kembali ke isi bawaan");
}

function handleServiceAction(e) {
  const btn = e.target.closest("[data-act]");
  if (!btn) return;
  const { act, id } = btn.dataset;
  const svc = state.services.find((s) => s.id === id);
  if (!svc) return;

  if (act === "edit") return openServiceForm(id);
  if (act === "copy") return copyService(id);
  if (act === "delete") {
    if (!confirmOnce(btn, "Yakin hapus permanen?")) return;
    commitServices(state.services.filter((s) => s.id !== id));
    showToast("Layanan dihapus permanen");
    return document.getElementById("svcFilter").focus();
  }
  if (act === "reset") {
    if (!confirmOnce(btn, "Yakin? Perubahanmu hilang")) return;
    resetService(id);
    return focusServiceButton("menu", id);
  }

  if (act === "menu") {
    openServiceMenuId = openServiceMenuId === id ? null : id;
    renderOwnerCatalog();
  } else if (act === "toggle") {
    updateService(id, { active: svc.active === false });
  } else if (act === "up" || act === "down") {
    moveService(id, act === "up" ? -1 : 1);
  } else if (act === "archive" || act === "restore") {
    openServiceMenuId = null;
    updateService(id, { archived: act === "archive" });
    showToast(act === "archive" ? "Layanan masuk arsip. Order lama tidak berubah." : "Layanan kembali ke katalog");
    return document.getElementById("svcFilter").focus();
  }
  focusServiceButton(act, id);
}

// ---------- Service editor ----------
function newOptionId(prefix) {
  nextOptionNumber += 1;
  return `${prefix}-${Date.now()}-${nextOptionNumber}`;
}

function newOption(fields = {}) {
  return { id: newOptionId("opt"), label: "", price: "", ...fields };
}

function optionNoun(list) {
  if (list === "addons") return "tambahan";
  return state.serviceDraft.kind === "subAreas" ? "area" : "paket";
}

function openServiceForm(serviceId) {
  const svc = state.services.find((s) => s.id === serviceId);
  const source = svc ? JSON.parse(JSON.stringify(svc)) : { custom: true, game: "genshin", category: "Eksplorasi", variants: [newOption({ label: "1 Paket" })] };
  state.editingServiceId = svc ? svc.id : null;
  state.serviceDraft = {
    id: source.id,
    artKey: source.artKey,
    custom: source.custom,
    game: source.game,
    image: source.image || "",
    kind: source.subAreas ? "subAreas" : "variants",
    options: mainOptions(source),
    addons: (source.addons || []).map((a) => ({ ...a, priority: isPriorityAddon(source, a) })),
  };
  openOptionPanels.clear();

  const form = document.getElementById("svcForm");
  form.reset();
  form.dataset.confirmed = "";
  form.dataset.dirty = "";
  const cancel = document.getElementById("svcCancel");
  cancel.dataset.confirm = "";
  cancel.textContent = "Batal";
  document.getElementById("svcFormTitle").textContent = svc ? "Ubah Layanan" : "Layanan Baru";
  const values = {
    svcTitle: source.title,
    svcGame: source.game,
    svcCategory: source.category,
    svcDesc: source.description,
    svcEta: source.eta,
    svcLabel: source.discountLabel,
    svcKind: state.serviceDraft.kind,
    svcOpenAt: source.openAt,
    svcCloseAt: source.closeAt,
    svcQtyLabel: source.qtyLabel,
    svcMaxQty: source.maxQty,
  };
  Object.entries(values).forEach(([id, value]) => (document.getElementById(id).value = value || ""));
  document.getElementById("svcAllowQty").checked = Boolean(source.allowQty);
  document.getElementById("svcPromoSlot").checked = source.status === "Promo Slot";
  // The IF calculator and saved orders rely on how built-in services are picked.
  document.getElementById("svcKindWrap").classList.toggle("hidden", !source.custom);

  setStatusText("svcStatus", "");
  renderServiceImagePreview();
  renderDraftOptions();
  form.classList.remove("hidden");
  document.getElementById("svcListView").classList.add("hidden");
  document.getElementById("svcAddBtn").classList.add("hidden");
  document.getElementById("ownerCatalogCard").scrollIntoView({ block: "start" });
  document.getElementById("svcFormTitle").focus({ preventScroll: true });
}

function closeServiceForm(focusId) {
  state.editingServiceId = null;
  state.serviceDraft = null;
  document.getElementById("svcForm").classList.add("hidden");
  document.getElementById("svcListView").classList.remove("hidden");
  document.getElementById("svcAddBtn").classList.remove("hidden");
  if (focusId) focusServiceButton("edit", focusId);
  else document.getElementById("svcAddBtn").focus();
}

function cancelServiceForm(btn) {
  const dirty = document.getElementById("svcForm").dataset.dirty === "1";
  if (dirty && !confirmOnce(btn, "Buang perubahan?")) return;
  closeServiceForm(state.editingServiceId);
}

function optionPanelHTML(o, list, i, count) {
  const field = (name, label, attrs) => `
    <div>
      <label for="${o.id}-${name}" class="mb-1 block text-xs font-semibold text-slate-700">${label}</label>
      <input id="${o.id}-${name}" data-field="${name}" value="${esc(o[name])}" ${attrs} class="input-light w-full" />
    </div>`;
  const check = (name, label) => `
    <label class="check-row text-xs text-slate-800">
      <input type="checkbox" data-field="${name}" ${o[name] ? "checked" : ""} class="accent-teal-700 h-4 w-4 shrink-0" />
      <span>${label}</span>
    </label>`;
  const isAddon = list === "addons";
  const btn = (action, label, disabled, extra = "") =>
    `<button type="button" data-row-act="${action}" ${disabled ? "disabled" : ""} class="btn-outline px-3 text-xs ${extra}">${label}</button>`;

  return `
    <div class="option-panel space-y-3 border-t border-border pt-3">
      ${isAddon
        ? ""
        : `<div class="grid gap-3 sm:grid-cols-3">
            ${field("tag", "Label kecil (opsional)", 'type="text" maxlength="16" placeholder="Contoh: Baru 7.3" autocomplete="off"')}
            ${field("openAt", "Mulai tampil", 'type="date"')}
            ${field("closeAt", "Hari terakhir tampil", 'type="date"')}
          </div>
          <div>
            <label for="${o.id}-image" class="mb-1 block text-xs font-semibold text-slate-700">Gambar ${optionNoun(list)}</label>
            <input id="${o.id}-image" type="file" accept="image/*" data-option-image class="file-input block w-full text-xs text-slate-700 cursor-pointer" />
          </div>`}
      <div class="check-group">
        ${check("hidden", "Sembunyikan dari pembeli")}
        ${isAddon ? check("perQty", "Harga dikali jumlah") + check("priority", "Prioritas antrian") : ""}
        ${!isAddon && state.serviceDraft.kind === "variants" ? check("endgame", "Tampilkan catatan hasil endgame") : ""}
      </div>
      <div class="flex flex-wrap gap-2">
        ${btn("up", "Naik", i === 0)}
        ${btn("down", "Turun", i === count - 1)}
        ${o.image ? btn("clear-image", "Hapus Gambar") : ""}
        ${btn("remove", "Hapus", !isAddon && count === 1, "text-rose-800")}
      </div>
    </div>`;
}

function optionRowHTML(o, list, i, count) {
  const noun = optionNoun(list);
  const open = openOptionPanels.has(o.id);
  const isAddon = list === "addons";
  const vis = isAddon ? null : getTileOptionVisual(state.serviceDraft, o);
  const notes = [o.hidden ? "Disembunyikan" : "", o.openAt ? `Buka ${formatDay(o.openAt)}` : "", o.closeAt ? `Tutup ${formatDay(o.closeAt)}` : ""].filter(Boolean);
  return `
    <li class="option-row ${isAddon ? "is-addon" : ""}" data-list="${list}" data-id="${o.id}">
      ${vis ? `<img src="${vis.src}" alt="" width="44" height="44" class="option-thumb ${vis.isIcon ? "bg-slate-900 p-1 object-contain" : "object-cover"}" />` : ""}
      <input type="text" data-field="label" value="${esc(o.label)}" required maxlength="90" autocomplete="off" aria-label="Nama ${noun} ${i + 1}" placeholder="${isAddon ? "Contoh: Tambah 1 World Quest" : noun === "area" ? "Contoh: Snezhnaya 7.3" : "Contoh: Paket 7 Hari"}" class="option-name input-light w-full" />
      <div class="option-price">
        <span aria-hidden="true" class="text-xs font-semibold text-slate-600">Rp</span>
        <input type="number" data-field="price" value="${o.price}" required min="${MIN_PRICE}" step="1" inputmode="numeric" aria-label="Harga ${noun} ${i + 1}" class="input-light w-full font-mono" />
      </div>
      <button type="button" data-row-act="panel" aria-expanded="${open}" aria-label="Atur ${noun} ${i + 1}" class="option-more btn-outline px-3 text-xs">Atur</button>
      ${notes.length ? `<p class="option-notes text-xs text-slate-600">${notes.join(" · ")}</p>` : ""}
      ${open ? optionPanelHTML(o, list, i, count) : ""}
    </li>`;
}

function renderDraftOptions() {
  const d = state.serviceDraft;
  const isArea = d.kind === "subAreas";
  document.getElementById("svcOptionsTitle").textContent = isArea ? "Area dan Harga" : "Paket dan Harga";
  document.getElementById("svcAddOption").textContent = isArea ? "Tambah Area" : "Tambah Paket";
  document.getElementById("svcQtyWrap").classList.toggle("hidden", isArea);
  document.getElementById("svcQtyFields").classList.toggle("hidden", !document.getElementById("svcAllowQty").checked);
  document.getElementById("svcOptionList").innerHTML = d.options.map((o, i) => optionRowHTML(o, "options", i, d.options.length)).join("");
  document.getElementById("svcAddonList").innerHTML = d.addons.map((o, i) => optionRowHTML(o, "addons", i, d.addons.length)).join("");
  document.getElementById("svcAddonEmpty").classList.toggle("hidden", d.addons.length > 0);
}

function markServiceDirty() {
  const form = document.getElementById("svcForm");
  form.dataset.dirty = "1";
  form.dataset.confirmed = "";
  const cancel = document.getElementById("svcCancel");
  if (cancel.dataset.confirm) {
    cancel.dataset.confirm = "";
    cancel.textContent = "Batal";
  }
  setStatusText("svcStatus", "Ada perubahan yang belum disimpan.", "text-amber-900");
}

function draftRow(el) {
  const row = el.closest("[data-list]");
  if (!row) return null;
  const items = state.serviceDraft[row.dataset.list];
  return { list: row.dataset.list, items, index: items.findIndex((o) => o.id === row.dataset.id) };
}

function handleServiceInput(e) {
  const el = e.target;
  if (el.type === "file") return;
  markServiceDirty();
  const d = state.serviceDraft;
  if (el.id === "svcGame") {
    d.game = el.value;
    renderServiceImagePreview();
    renderDraftOptions();
  } else if (el.id === "svcKind") {
    d.kind = el.value;
    renderDraftOptions();
  } else if (el.id === "svcCategory" && d.custom) {
    d.options.forEach((o) => (o.endgame = el.value === "Endgame"));
    renderDraftOptions();
  } else if (el.id === "svcAllowQty") {
    document.getElementById("svcQtyFields").classList.toggle("hidden", !el.checked);
  }
  const row = el.dataset.field && draftRow(el);
  if (!row) return;
  row.items[row.index][el.dataset.field] = el.type === "checkbox" ? el.checked : el.value;
}

function handleServiceClick(e) {
  const btn = e.target.closest("[data-row-act]");
  if (!btn) return;
  const { list, items, index } = draftRow(btn);
  const option = items[index];
  let act = btn.dataset.rowAct;

  if (act === "panel") {
    if (!openOptionPanels.delete(option.id)) openOptionPanels.add(option.id);
  } else {
    if (act === "up" || act === "down") {
      const to = index + (act === "up" ? -1 : 1);
      [items[index], items[to]] = [items[to], items[index]];
    } else if (act === "clear-image") {
      option.image = "";
      act = "panel";
    } else if (act === "remove") {
      items.splice(index, 1);
    }
    markServiceDirty();
  }
  renderDraftOptions();

  if (act === "remove") {
    document.getElementById(list === "addons" ? "svcAddAddon" : "svcAddOption").focus();
    return;
  }
  const row = document.querySelector(`#svcForm [data-id="${option.id}"]`);
  const same = row.querySelector(`[data-row-act="${act}"]`);
  (same.disabled ? row.querySelector('[data-row-act="panel"]') : same).focus();
}

function addDraftOption(list) {
  const isEndgame = list === "options" && document.getElementById("svcCategory").value === "Endgame";
  const option = newOption(isEndgame ? { endgame: true } : {});
  state.serviceDraft[list].push(option);
  markServiceDirty();
  renderDraftOptions();
  document.querySelector(`#svcForm [data-id="${option.id}"] [data-field="label"]`).focus();
}

function renderServiceImagePreview() {
  const d = state.serviceDraft;
  document.getElementById("svcPreview").src = getCardArt(d).img;
  document.getElementById("svcImageRemove").classList.toggle("hidden", !d.image);
}

async function readCatalogImage(input, maxChars, sides) {
  const file = input.files && input.files[0];
  if (!file) return null;
  setStatusText("svcStatus", "Memproses gambar...");
  try {
    return await compressImage(file, maxChars, sides);
  } catch {
    input.value = "";
    setStatusText("svcStatus", "Gambar tidak terbaca. Pakai JPG atau PNG.", "text-rose-800");
    return null;
  }
}

// The owner may close the form or open another service while an image is being processed.
async function handleServiceImage(e) {
  const draft = state.serviceDraft;
  const data = await readCatalogImage(e.target, SERVICE_IMAGE_MAX_CHARS, [960, 720, 480]);
  if (!data || state.serviceDraft !== draft) return;
  draft.image = data;
  markServiceDirty();
  renderServiceImagePreview();
}

async function handleOptionImage(e) {
  if (!e.target.matches("[data-option-image]")) return;
  const draft = state.serviceDraft;
  const { items, index } = draftRow(e.target);
  const option = items[index];
  const data = await readCatalogImage(e.target, OPTION_IMAGE_MAX_CHARS, [160, 120, 96]);
  if (!data || state.serviceDraft !== draft || !items.includes(option)) return;
  option.image = data;
  markServiceDirty();
  renderDraftOptions();
}

function removeServiceImage() {
  state.serviceDraft.image = "";
  document.getElementById("svcImage").value = "";
  markServiceDirty();
  renderServiceImagePreview();
}

// Drops empty fields so saved options stay as small as the built-in ones.
function cleanOption(o) {
  const clean = { id: o.id, label: String(o.label).trim(), price: Math.round(Number(o.price)), endgame: Boolean(o.endgame) };
  ["tag", "openAt", "closeAt", "image"].forEach((k) => {
    const value = String(o[k] || "").trim();
    if (value) clean[k] = value;
  });
  ["hidden", "perQty", "priority"].forEach((k) => {
    if (o[k]) clean[k] = true;
  });
  return clean;
}

function serviceDraftError(svc) {
  if (!svc.title || !svc.description) return "Nama dan deskripsi tidak boleh kosong.";
  const options = allOptions(svc);
  if (options.some((o) => !o.label)) return "Semua paket, area, dan tambahan harus punya nama.";
  if (options.some((o) => !(o.price >= MIN_PRICE))) return `Harga minimal ${formatRupiah(MIN_PRICE)}.`;
  const wrongDates = [{ ...svc, label: "layanan ini" }, ...options].find((o) => o.openAt && o.closeAt && o.closeAt < o.openAt);
  if (wrongDates) return `Tanggal tutup ${wrongDates.label} lebih awal dari tanggal bukanya.`;
  return "";
}

function saveService(e) {
  e.preventDefault();
  const d = state.serviceDraft;
  const val = (id) => document.getElementById(id).value.trim();
  const existing = state.services.find((s) => s.id === state.editingServiceId);
  const isArea = d.kind === "subAreas";
  const allowQty = !isArea && document.getElementById("svcAllowQty").checked;
  const svc = {
    ...(existing || { id: `own-${Date.now()}`, custom: true, active: true }),
    edited: true,
    game: d.game,
    gameLabel: d.game === "hsr" ? "Honkai: Star Rail" : "Genshin Impact",
    category: val("svcCategory"),
    title: val("svcTitle"),
    description: val("svcDesc"),
    discountLabel: val("svcLabel"),
    eta: val("svcEta"),
    image: d.image,
    status: document.getElementById("svcPromoSlot").checked ? "Promo Slot" : "Open Slot",
    openAt: val("svcOpenAt"),
    closeAt: val("svcCloseAt"),
    allowQty,
    qtyLabel: allowQty ? val("svcQtyLabel") || "Jumlah" : "",
    maxQty: allowQty ? Math.min(999, Math.max(1, Number(val("svcMaxQty")) || 99)) : 1,
    addons: d.addons.map(cleanOption),
    [d.kind]: d.options.map(cleanOption),
  };
  delete svc[isArea ? "variants" : "subAreas"];

  const error = serviceDraftError(svc);
  if (error) {
    setStatusText("svcStatus", error, "text-rose-800");
    return;
  }
  const changes = priceChanges(svc.title, allOptions(existing), allOptions(svc));
  if (!confirmBigChanges(document.getElementById("svcForm"), changes, "svcStatus")) return;

  // A new service must be visible in the list the owner returns to.
  if (!existing) {
    document.getElementById("svcFilter").value = "all";
    document.getElementById("svcSearch").value = "";
  }
  const next = existing ? state.services.map((s) => (s.id === svc.id ? svc : s)) : [svc, ...state.services];
  if (!commitServices(next)) {
    setStatusText("svcStatus", "Gagal disimpan karena penyimpanan browser penuh. Pakai gambar yang lebih kecil.", "text-rose-800");
    return;
  }
  logPriceChanges(changes);
  renderPriceLog();
  closeServiceForm(svc.id);
  const changed = changes.filter((c) => c.from !== null && c.to !== null).length;
  showToast(!existing ? "Layanan ditambahkan ke katalog" : changed ? `${changed} harga berubah. Order lama tidak ikut berubah.` : "Layanan disimpan");
}

// ---------- Calculator rates and other fees ----------
const FEE_FIELDS = [
  { id: "feeExpress", key: "express", label: "Kecepatan Express" },
  { id: "feeVip", key: "vip", label: "Kecepatan Super VIP" },
  { id: "feeQuest", key: "questPrice", label: "World Quest prasyarat" },
];

function currentFees() {
  const { speedPrices, questPrice } = state.catalogSettings;
  return FEE_FIELDS.map((f) => ({ id: f.id, label: f.label, price: f.key === "questPrice" ? questPrice : speedPrices[f.key] }));
}

function renderRateRows() {
  document.getElementById("rateList").innerHTML = state.rateDraft
    .map(
      (r, i) => `
      <li class="rate-row" data-id="${r.id}">
        <input type="text" data-field="label" value="${esc(r.label)}" required maxlength="40" autocomplete="off" aria-label="Nama region ${i + 1}" placeholder="Contoh: Snezhnaya" class="input-light w-full" />
        <input type="number" data-field="price" value="${r.price}" required min="100" step="1" inputmode="numeric" aria-label="Harga per 1% region ${i + 1}" class="input-light w-full font-mono" />
        <button type="button" data-rate-remove ${state.rateDraft.length === 1 ? "disabled" : ""} aria-label="Hapus region ${i + 1}" class="btn-outline px-3 text-xs text-rose-800">Hapus</button>
      </li>`
    )
    .join("");
}

function renderRates() {
  state.rateDraft = state.catalogSettings.exploreRates.map((r) => ({ ...r }));
  state.ratesDirty = false;
  document.getElementById("rateForm").dataset.confirmed = "";
  currentFees().forEach((f) => (document.getElementById(f.id).value = f.price));
  document.getElementById("feeBundle").value = state.catalogSettings.bundleDiscountPct;
  setStatusText("rateStatus", "");
  renderRateRows();
}

function markRatesDirty() {
  state.ratesDirty = true;
  document.getElementById("rateForm").dataset.confirmed = "";
  setStatusText("rateStatus", "Ada perubahan yang belum disimpan.", "text-amber-900");
}

function handleRateInput(e) {
  markRatesDirty();
  const row = e.target.closest("[data-id]");
  if (row) state.rateDraft.find((r) => r.id === row.dataset.id)[e.target.dataset.field] = e.target.value;
}

function handleRateClick(e) {
  if (!e.target.closest("[data-rate-remove]")) return;
  const { id } = e.target.closest("[data-id]").dataset;
  state.rateDraft = state.rateDraft.filter((r) => r.id !== id);
  markRatesDirty();
  renderRateRows();
  document.getElementById("rateAddBtn").focus();
}

function addRateRegion() {
  state.rateDraft.push({ id: newOptionId("rate"), label: "", price: "" });
  markRatesDirty();
  renderRateRows();
  document.querySelector("#rateList li:last-child input").focus();
}

function saveRates(e) {
  e.preventDefault();
  const exploreRates = state.rateDraft.map((r) => ({ id: r.id, label: String(r.label).trim(), price: Math.round(Number(r.price)) }));
  if (exploreRates.some((r) => !r.label)) {
    setStatusText("rateStatus", "Semua region harus punya nama.", "text-rose-800");
    return;
  }
  const fees = FEE_FIELDS.map((f) => ({ id: f.id, key: f.key, label: f.label, price: Math.round(Number(document.getElementById(f.id).value)) }));
  const changes = [
    ...priceChanges("Kalkulator eksplorasi per 1%", state.catalogSettings.exploreRates, exploreRates),
    ...priceChanges("Biaya lain", currentFees(), fees),
  ];
  if (!confirmBigChanges(document.getElementById("rateForm"), changes, "rateStatus")) return;

  const price = (key) => fees.find((f) => f.key === key).price;
  const next = {
    ...state.catalogSettings,
    exploreRates,
    questPrice: price("questPrice"),
    speedPrices: { express: price("express"), vip: price("vip") },
    bundleDiscountPct: Math.min(50, Math.max(0, Math.round(Number(document.getElementById("feeBundle").value) || 0))),
  };
  if (!saveJSON(STORAGE_KEYS.CATALOG_SETTINGS, next)) {
    setStatusText("rateStatus", "Gagal disimpan karena penyimpanan browser penuh.", "text-rose-800");
    return;
  }
  state.catalogSettings = next;
  logPriceChanges(changes);
  renderPriceLog();
  renderRates();
  syncCatalogTexts();
  setStatusText("rateStatus", "Tersimpan. Harga di kalkulator dan halaman order ikut berubah.", "text-emerald-800");
}
