import { escapeHtml, formatArea, loadMapData } from "./utils.js";

const TYPE_META = {
  AWLR: {
    label: "Pos Duga Air (AWLR)",
    short: "AWLR",
    cls: "awlr",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 8c1.2 1 2.5 1 3.8 0s2.6-1 3.8 0 2.5 1 3.8 0 2.6-1 3.8 0 2.5 1 3.8 0"/><path d="M2 15c1.2 1 2.5 1 3.8 0s2.6-1 3.8 0 2.5 1 3.8 0 2.6-1 3.8 0 2.5 1 3.8 0"/></svg>`,
  },
  ARR: {
    label: "Pos Curah Hujan (ARR)",
    short: "ARR",
    cls: "arr",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5c-3.5 4.5-6 7.4-6 10.5a6 6 0 0 0 12 0c0-3.1-2.5-6-6-10.5z"/></svg>`,
  },
  AWS: {
    label: "Pos Klimatologi (AWS)",
    short: "AWS",
    cls: "aws",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.5 19H7a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17.3 9.5a3.5 3.5 0 0 1 .2 9.5z"/></svg>`,
  },
  GWL: {
    label: "Sumur Pantau (GWL)",
    short: "GWL",
    cls: "gwl",
    svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="6"/></svg>`,
  },
};

function positionFilterPopover(trigger, panel, alignEnd = false) {
  if (CSS.supports("position-area", "block-end")) return;

  const tRect = trigger.getBoundingClientRect();
  const pRect = panel.getBoundingClientRect();
  const gap = 6;
  const pad = 12;

  let top = tRect.bottom + gap;
  if (top + pRect.height > window.innerHeight - pad) {
    top = Math.max(pad, tRect.top - pRect.height - gap);
  }
  let left = alignEnd ? tRect.right - pRect.width : tRect.left;
  left = Math.min(Math.max(pad, left), Math.max(pad, window.innerWidth - pRect.width - pad));

  panel.style.top = `${top}px`;
  panel.style.left = `${left}px`;
}

async function initGeospatialMap() {
  const mapEl = document.getElementById("ws-map");
  if (!mapEl || typeof window.L === "undefined") return;

  const L = window.L;

  // Inisialisasi Peta Leaflet (Zoom roda mouse dikunci secara default agar halaman nyaman di-scroll)
  const map = L.map(mapEl, {
    center: [-3.15, 104.15],
    zoom: 7,
    zoomControl: false,
    scrollWheelZoom: false,
    dragging: !L.Browser.mobile,
  });

  L.control.zoom({ position: "bottomright" }).addTo(map);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> | SIH3 BBWS Sumatera VIII',
  }).addTo(map);

  // Muat dataset geospasial SIH3 MSBL (79 pos, 22 sungai, 39 DAS)
  let data;
  try {
    data = await loadMapData();
  } catch (err) {
    console.error("Gagal memuat dataset peta SIH3:", err);
    mapEl.innerHTML = `<div class="news-empty-card" style="margin:1.5rem;">Gagal memuat dataset peta geospasial. Pastikan portal dijalankan melalui server HTTP lokal (<code>npm start</code>).</div>`;
    return;
  }

  const stations = data.stations || [];
  const rivers = data.rivers || [];
  const wsFeatures = data.ws?.features || [];

  // State Filter Aktif
  const state = {
    types: new Set(["AWLR", "ARR", "AWS", "GWL"]),
    river: "ALL",
    das: "ALL",
    query: "",
    unlocked: false,
  };

  const dasLayerGroup = L.layerGroup().addTo(map);
  const markerLayerGroup = L.layerGroup().addTo(map);
  const markerById = new Map();

  // Urutkan 39 DAS berdasarkan luas menurun (sehingga DAS utama di atas pada daftar, namun semua 39 tersedia!)
  const sortedDas = [...wsFeatures].sort(
    (a, b) => (b.properties.km2 || 0) - (a.properties.km2 || 0)
  );

  // Hitung jumlah pos per sungai & per DAS
  const riverCounts = new Map();
  const dasStationMap = new Map();
  for (const st of stations) {
    if (st.river) {
      riverCounts.set(st.river, (riverCounts.get(st.river) || 0) + 1);
    }
    if (st.das) {
      if (!dasStationMap.has(st.das)) dasStationMap.set(st.das, []);
      dasStationMap.get(st.das).push(st);
    }
  }

  // Buat Icon Vektor Kustom per Tipe Pos
  const iconCache = {};
  for (const [typeKey, meta] of Object.entries(TYPE_META)) {
    iconCache[typeKey] = L.divIcon({
      className: "sih3-marker-icon",
      html: `<div class="sih3-pin sih3-pin--${meta.cls}">${meta.svg}</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      popupAnchor: [0, -14],
    });
  }

  function buildStationPopupHtml(st) {
    const meta = TYPE_META[st.type] || TYPE_META.AWLR;
    const elevText = st.elevation !== null && st.elevation !== undefined ? `${st.elevation} m dpl` : "-";
    const riverText = st.river || "-";
    const dasText = st.das ? `DAS ${st.das}` : "WS MSBL";
    const coordText = `${Number(st.lat).toFixed(4)}, ${Number(st.lng).toFixed(4)}`;

    return `
      <div class="st-popup">
        <div class="st-popup-top">
          <span class="st-type-badge st-type-badge--${meta.cls}">${escapeHtml(meta.label)}</span>
          <span class="st-code-tag">#${escapeHtml(st.id)}</span>
        </div>
        <h3 class="st-popup-title">${escapeHtml(st.name)}</h3>
        <dl class="st-meta-grid">
          <div class="st-meta-cell">
            <dt>Sungai</dt>
            <dd>${escapeHtml(riverText)}</dd>
          </div>
          <div class="st-meta-cell">
            <dt>Lokasi</dt>
            <dd>${escapeHtml(st.location || "-")}</dd>
          </div>
          <div class="st-meta-cell">
            <dt>Elevasi</dt>
            <dd>${escapeHtml(elevText)}</dd>
          </div>
          <div class="st-meta-cell">
            <dt>Wilayah DAS</dt>
            <dd>${escapeHtml(dasText)}</dd>
          </div>
          <div class="st-meta-cell st-meta-cell--full">
            <dt>Koordinat</dt>
            <dd class="st-coord-val">${escapeHtml(coordText)}</dd>
          </div>
        </dl>
      </div>
    `;
  }

  function buildDasPopupHtml(props) {
    const dasName = props.name || "-";
    const list = [...(dasStationMap.get(dasName) || [])].sort((a, b) => {
      const ea = a.elevation ?? -Infinity;
      const eb = b.elevation ?? -Infinity;
      return eb - ea;
    });

    const rowsHtml = list.length
      ? `<div class="das-table-scroll">
          <table class="das-table">
            <thead>
              <tr>
                <th>Kode</th>
                <th>Nama Pos</th>
                <th>Tipe</th>
                <th>Elevasi</th>
                <th>Sungai</th>
              </tr>
            </thead>
            <tbody>
              ${list
                .map(
                  (st) => `
                <tr data-fly-station="${escapeHtml(st.id)}" title="Klik untuk menuju pos ${escapeHtml(st.name)}">
                  <td>#${escapeHtml(st.id)}</td>
                  <td><strong>${escapeHtml(st.name)}</strong></td>
                  <td>${escapeHtml(st.type)}</td>
                  <td>${st.elevation !== null && st.elevation !== undefined ? `${escapeHtml(st.elevation)} m` : "-"}</td>
                  <td>${escapeHtml(st.river || "-")}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>`
      : `<p class="das-empty-note">Belum ada pos telemetri terdaftar di dalam batas poligon DAS ini.</p>`;

    return `
      <div class="das-popup">
        <span class="das-popup-kicker">Daerah Aliran Sungai</span>
        <h3 class="das-popup-title">DAS ${escapeHtml(dasName)}</h3>
        <div class="das-area-strip">
          <div>
            <span>Luas Wilayah (km²)</span>
            <strong>${formatArea(props.km2 || 0)} km²</strong>
          </div>
          <div>
            <span>Luas Wilayah (Ha)</span>
            <strong>${formatArea(props.ha || 0)} Ha</strong>
          </div>
        </div>
        <p class="das-stations-heading">Pos dalam DAS (${list.length})</p>
        ${rowsHtml}
      </div>
    `;
  }

  // Buat seluruh Marker Stasiun satu kali untuk performa tinggi
  for (const st of stations) {
    const marker = L.marker([st.lat, st.lng], {
      icon: iconCache[st.type] || iconCache.AWLR,
      title: st.name,
    });
    marker.bindPopup(buildStationPopupHtml(st), {
      maxWidth: 310,
      autoPanPaddingTopLeft: [20, 24],
      autoPanPaddingBottomRight: [20, 56],
    });
    markerById.set(String(st.id) + "_" + st.type, { st, marker });
  }

  let fullWsBounds = null;

  function renderDasPolygons(zoomToSelected = false) {
    dasLayerGroup.clearLayers();
    const visibleFeatures =
      state.das === "ALL"
        ? wsFeatures
        : wsFeatures.filter((f) => f.properties.name === state.das);

    const geoLayer = L.geoJSON(
      { type: "FeatureCollection", features: visibleFeatures },
      {
        style: (feature) => {
          const isSelected = state.das !== "ALL" && feature.properties.name === state.das;
          return {
            color: isSelected ? "#1d4ed8" : "#2563eb",
            weight: isSelected ? 2.6 : 1.75,
            fillColor: "#3b82f6",
            fillOpacity: isSelected ? 0.16 : 0.08,
          };
        },
        onEachFeature: (feature, layer) => {
          layer.bindPopup(() => buildDasPopupHtml(feature.properties), {
            maxWidth: 390,
            autoPanPaddingTopLeft: [20, 24],
            autoPanPaddingBottomRight: [20, 56],
          });
          layer.on("mouseover", () => {
            layer.setStyle({ fillOpacity: 0.2, weight: 2.4 });
          });
          layer.on("mouseout", () => {
            const isSelected = state.das !== "ALL" && feature.properties.name === state.das;
            layer.setStyle({
              fillOpacity: isSelected ? 0.16 : 0.08,
              weight: isSelected ? 2.6 : 1.75,
            });
          });
        },
      }
    ).addTo(dasLayerGroup);

    const b = geoLayer.getBounds();
    if (b.isValid()) {
      if (!fullWsBounds && state.das === "ALL") {
        fullWsBounds = b;
      }
      if (zoomToSelected) {
        map.fitBounds(b, { padding: [28, 28], maxZoom: 11 });
      }
    }
  }

  function matchesStation(st) {
    if (!state.types.has(st.type)) return false;
    if (state.river !== "ALL" && st.river !== state.river) return false;
    if (state.das !== "ALL" && st.das !== state.das) return false;
    if (state.query) {
      const q = state.query.toLowerCase();
      const hay = `${st.name} ${st.river || ""} ${st.location || ""} ${st.das || ""} #${st.id} ${st.type}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  const visibleCountEl = document.getElementById("map-visible-count");
  const resetBtn = document.getElementById("map-reset-filters");
  const typeBtn = document.getElementById("filter-type-btn");
  const typeLabel = document.getElementById("filter-type-label");
  const riverBtn = document.getElementById("filter-river-btn");
  const riverLabel = document.getElementById("filter-river-label");
  const dasBtn = document.getElementById("filter-das-btn");
  const dasLabel = document.getElementById("filter-das-label");

  function syncToolbarUi(visibleCount) {
    visibleCountEl.textContent = String(visibleCount);

    const activeTypesCount = ["AWLR", "ARR", "AWS", "GWL"].filter((t) => state.types.has(t)).length;
    const typeFiltered = activeTypesCount < 4;
    typeBtn.classList.toggle("is-filtered", typeFiltered);
    typeLabel.textContent = typeFiltered ? `Tipe Pos (${activeTypesCount}/4)` : "Tipe Pos";

    const riverFiltered = state.river !== "ALL";
    riverBtn.classList.toggle("is-filtered", riverFiltered);
    riverLabel.textContent = riverFiltered ? state.river : `Sungai (${rivers.length})`;

    const dasFiltered = state.das !== "ALL";
    dasBtn.classList.toggle("is-filtered", dasFiltered);
    dasLabel.textContent = dasFiltered ? `DAS ${state.das}` : `DAS (${wsFeatures.length})`;

    const hasAnyFilter = typeFiltered || riverFiltered || dasFiltered || state.query.length > 0;
    resetBtn.hidden = !hasAnyFilter;
  }

  function renderMarkers() {
    markerLayerGroup.clearLayers();
    let count = 0;
    for (const { st, marker } of markerById.values()) {
      if (matchesStation(st)) {
        marker.addTo(markerLayerGroup);
        count++;
      }
    }
    syncToolbarUi(count);
  }

  // Render Awal
  renderDasPolygons(false);
  if (fullWsBounds) {
    map.fitBounds(fullWsBounds, { padding: [18, 18] });
  }
  renderMarkers();

  // Klik baris stasiun di dalam tabel Popup DAS -> langsung terbang ke pos tersebut!
  mapEl.addEventListener("click", (event) => {
    const row = event.target.closest("tr[data-fly-station]");
    if (!row) return;
    const targetId = row.getAttribute("data-fly-station");
    for (const { st, marker } of markerById.values()) {
      if (String(st.id) === String(targetId)) {
        if (!markerLayerGroup.hasLayer(marker)) {
          marker.addTo(markerLayerGroup);
        }
        map.flyTo([st.lat, st.lng], Math.max(map.getZoom(), 11), { duration: 0.65 });
        setTimeout(() => marker.openPopup(), 350);
        break;
      }
    }
  });

  // -------------------------------------------------------------------------
  // 1. FILTER TIPE POS
  // -------------------------------------------------------------------------
  const typePopover = document.getElementById("filter-type-popover");
  const typeCheckboxes = [...document.querySelectorAll("input[data-station-type]")];
  const typeSelectAllBtn = document.getElementById("type-select-all");

  for (const cb of typeCheckboxes) {
    cb.addEventListener("change", () => {
      if (cb.checked) state.types.add(cb.value);
      else state.types.delete(cb.value);
      renderMarkers();
    });
  }

  typeSelectAllBtn.addEventListener("click", () => {
    for (const cb of typeCheckboxes) {
      cb.checked = true;
      state.types.add(cb.value);
    }
    renderMarkers();
  });

  typePopover.addEventListener("toggle", (e) => {
    const open = e.newState === "open";
    typeBtn.setAttribute("aria-expanded", String(open));
    if (open) positionFilterPopover(typeBtn, typePopover, false);
  });

  // -------------------------------------------------------------------------
  // 2. FILTER SUNGAI (22 SUNGAI ASLI)
  // -------------------------------------------------------------------------
  const riverPopover = document.getElementById("filter-river-popover");
  const riverSearchInput = document.getElementById("river-filter-search");
  const riverOptionsList = document.getElementById("river-options-list");

  function renderRiverOptions(filterText = "") {
    const q = filterText.trim().toLowerCase();
    const items = [];

    if (!q || "semua sungai".includes(q)) {
      items.push(`
        <button type="button" class="filter-option-btn ${state.river === "ALL" ? "is-selected" : ""}" data-river-val="ALL">
          <span>Semua Sungai (${rivers.length})</span>
          <span class="filter-option-meta">45 pos</span>
        </button>
      `);
    }

    for (const rv of rivers) {
      if (q && !rv.toLowerCase().includes(q)) continue;
      const cnt = riverCounts.get(rv) || 0;
      items.push(`
        <button type="button" class="filter-option-btn ${state.river === rv ? "is-selected" : ""}" data-river-val="${escapeHtml(rv)}">
          <span>${escapeHtml(rv)}</span>
          <span class="filter-option-meta">${cnt} pos</span>
        </button>
      `);
    }

    riverOptionsList.innerHTML = items.length
      ? items.join("")
      : `<div class="search-empty-note">Sungai tidak ditemukan.</div>`;
  }

  renderRiverOptions();

  riverSearchInput.addEventListener("input", () => {
    renderRiverOptions(riverSearchInput.value);
  });

  riverOptionsList.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-river-val]");
    if (!btn) return;
    state.river = btn.getAttribute("data-river-val");
    renderRiverOptions(riverSearchInput.value);
    renderMarkers();

    // Zoom halus ke kumpulan pos sungai terpilih
    if (state.river !== "ALL") {
      const pts = stations.filter((s) => s.river === state.river).map((s) => [s.lat, s.lng]);
      if (pts.length === 1) map.flyTo(pts[0], 11, { duration: 0.6 });
      else if (pts.length > 1) map.fitBounds(L.latLngBounds(pts), { padding: [48, 48], maxZoom: 11 });
    }
    if (riverPopover.matches(":popover-open")) riverPopover.hidePopover();
  });

  riverPopover.addEventListener("toggle", (e) => {
    const open = e.newState === "open";
    riverBtn.setAttribute("aria-expanded", String(open));
    if (open) {
      positionFilterPopover(riverBtn, riverPopover, true);
    }
  });

  // -------------------------------------------------------------------------
  // 3. FILTER DAS (SELURUH 39 DAS LENGKAP!)
  // -------------------------------------------------------------------------
  const dasPopover = document.getElementById("filter-das-popover");
  const dasSearchInput = document.getElementById("das-filter-search");
  const dasOptionsList = document.getElementById("das-options-list");

  function renderDasOptions(filterText = "") {
    const q = filterText.trim().toLowerCase();
    const items = [];

    if (!q || "semua das".includes(q)) {
      items.push(`
        <button type="button" class="filter-option-btn ${state.das === "ALL" ? "is-selected" : ""}" data-das-val="ALL">
          <span>Semua DAS (${wsFeatures.length})</span>
          <span class="filter-option-meta">WS MSBL</span>
        </button>
      `);
    }

    for (const feat of sortedDas) {
      const name = feat.properties.name;
      if (q && !name.toLowerCase().includes(q)) continue;
      const km2 = formatArea(feat.properties.km2 || 0);
      items.push(`
        <button type="button" class="filter-option-btn ${state.das === name ? "is-selected" : ""}" data-das-val="${escapeHtml(name)}">
          <span>${escapeHtml(name)}</span>
          <span class="filter-option-meta">${km2} km²</span>
        </button>
      `);
    }

    dasOptionsList.innerHTML = items.length
      ? items.join("")
      : `<div class="search-empty-note">Wilayah DAS tidak ditemukan.</div>`;
  }

  renderDasOptions();

  dasSearchInput.addEventListener("input", () => {
    renderDasOptions(dasSearchInput.value);
  });

  dasOptionsList.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-das-val]");
    if (!btn) return;
    state.das = btn.getAttribute("data-das-val");
    renderDasOptions(dasSearchInput.value);
    renderDasPolygons(state.das !== "ALL");
    if (state.das === "ALL" && fullWsBounds) {
      map.fitBounds(fullWsBounds, { padding: [18, 18] });
    }
    renderMarkers();
    if (dasPopover.matches(":popover-open")) dasPopover.hidePopover();
  });

  dasPopover.addEventListener("toggle", (e) => {
    const open = e.newState === "open";
    dasBtn.setAttribute("aria-expanded", String(open));
    if (open) {
      positionFilterPopover(dasBtn, dasPopover, true);
    }
  });

  // -------------------------------------------------------------------------
  // 4. PENCARIAN POS INSTAN + AUTOCOMPLETE FLY-TO
  // -------------------------------------------------------------------------
  const searchInput = document.getElementById("map-search-input");
  const searchClearBtn = document.getElementById("map-search-clear");
  const searchResultsEl = document.getElementById("map-search-results");

  function updateSearchSuggestions() {
    const q = searchInput.value.trim();
    state.query = q;
    searchClearBtn.hidden = q.length === 0;
    renderMarkers();

    if (q.length < 1) {
      searchResultsEl.hidden = true;
      searchResultsEl.innerHTML = "";
      return;
    }

    const ql = q.toLowerCase();
    const matches = stations
      .filter((st) =>
        `${st.name} ${st.river || ""} ${st.location || ""} #${st.id}`.toLowerCase().includes(ql)
      )
      .slice(0, 8);

    if (!matches.length) {
      searchResultsEl.innerHTML = `<li class="search-empty-note">Tidak ada pos yang cocok dengan "${escapeHtml(q)}".</li>`;
    } else {
      searchResultsEl.innerHTML = matches
        .map((st) => {
          const meta = TYPE_META[st.type] || TYPE_META.AWLR;
          const sub = [st.river, st.location].filter(Boolean).join(" · ") || "WS MSBL";
          return `
            <li>
              <button type="button" class="search-result-btn" data-pick-key="${escapeHtml(st.id)}_${escapeHtml(st.type)}">
                <span class="search-result-main">
                  <span class="marker-swatch marker-swatch--${meta.cls}" aria-hidden="true"></span>
                  <span class="search-result-text">
                    <span class="search-result-name">${escapeHtml(st.name)}</span>
                    <span class="search-result-sub">${escapeHtml(sub)}</span>
                  </span>
                </span>
                <span class="search-result-code">#${escapeHtml(st.id)}</span>
              </button>
            </li>
          `;
        })
        .join("");
    }
    searchResultsEl.hidden = false;
  }

  searchInput.addEventListener("input", updateSearchSuggestions);
  searchInput.addEventListener("focus", () => {
    if (searchInput.value.trim().length > 0) {
      searchResultsEl.hidden = false;
    }
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".map-search-box")) {
      searchResultsEl.hidden = true;
    }
  });

  searchResultsEl.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-pick-key]");
    if (!btn) return;
    const key = btn.getAttribute("data-pick-key");
    const entry = markerById.get(key);
    if (!entry) return;

    // Pastikan tipe posnya aktif dan tampilkan
    state.types.add(entry.st.type);
    const cb = document.querySelector(`input[data-station-type][value="${entry.st.type}"]`);
    if (cb) cb.checked = true;
    renderMarkers();

    searchResultsEl.hidden = true;
    map.flyTo([entry.st.lat, entry.st.lng], 12, { duration: 0.65 });
    setTimeout(() => entry.marker.openPopup(), 350);
  });

  searchClearBtn.addEventListener("click", () => {
    searchInput.value = "";
    updateSearchSuggestions();
    searchInput.focus();
  });

  // Reset Semua Filter
  resetBtn.addEventListener("click", () => {
    state.types = new Set(["AWLR", "ARR", "AWS", "GWL"]);
    for (const cb of typeCheckboxes) cb.checked = true;
    state.river = "ALL";
    state.das = "ALL";
    state.query = "";
    searchInput.value = "";
    riverSearchInput.value = "";
    dasSearchInput.value = "";
    searchClearBtn.hidden = true;
    searchResultsEl.hidden = true;

    renderRiverOptions();
    renderDasOptions();
    renderDasPolygons(false);
    renderMarkers();
    map.closePopup();
    if (fullWsBounds) {
      map.fitBounds(fullWsBounds, { padding: [18, 18] });
    }
  });

  // -------------------------------------------------------------------------
  // 5. KONTROL FIT EXTENT, LEGENDA & KUNCI SCROLL PETA
  // -------------------------------------------------------------------------
  document.getElementById("map-fit-ws").addEventListener("click", () => {
    map.closePopup();
    if (fullWsBounds) {
      map.fitBounds(fullWsBounds, { padding: [18, 18] });
    }
  });

  const legendEl = document.getElementById("map-legend");
  const legendToggleBtn = document.getElementById("map-legend-toggle");
  const mobileLegendMq = window.matchMedia("(max-width: 720px)");

  function syncLegendForViewport(mq) {
    if (mq.matches) {
      legendEl.classList.add("is-collapsed");
      legendToggleBtn.setAttribute("aria-expanded", "false");
    } else {
      legendEl.classList.remove("is-collapsed");
      legendToggleBtn.setAttribute("aria-expanded", "true");
    }
  }

  syncLegendForViewport(mobileLegendMq);
  mobileLegendMq.addEventListener("change", syncLegendForViewport);

  legendToggleBtn.addEventListener("click", () => {
    const collapsed = legendEl.classList.toggle("is-collapsed");
    legendToggleBtn.setAttribute("aria-expanded", String(!collapsed));
  });

  const lockBtn = document.getElementById("map-lock-toggle");
  const lockText = document.getElementById("map-lock-text");

  function setMapUnlocked(unlocked) {
    state.unlocked = unlocked;
    lockBtn.classList.toggle("is-unlocked", unlocked);
    lockBtn.setAttribute("aria-pressed", String(unlocked));
    lockText.textContent = unlocked
      ? "Kunci Interaksi Zoom Peta"
      : "Klik peta untuk mengaktifkan zoom & geser";

    if (unlocked) {
      map.scrollWheelZoom.enable();
      map.dragging.enable();
    } else {
      map.scrollWheelZoom.disable();
      if (L.Browser.mobile) map.dragging.disable();
    }
  }

  lockBtn.addEventListener("click", () => {
    setMapUnlocked(!state.unlocked);
  });

  map.on("click", () => {
    if (!state.unlocked) setMapUnlocked(true);
  });

  // Integrasi tombol "Lihat di Peta" dari section Monitoring Hidrologi (#hidrologi)
  window.addEventListener("sih3:focus-station", (event) => {
    const { id, type } = event.detail || {};
    const entry = markerById.get(`${id}_${type}`);
    if (!entry) return;

    // Pastikan tipe pos tersebut aktif dan tidak tersembunyi oleh filter lain
    if (!state.types.has(entry.st.type)) {
      state.types.add(entry.st.type);
      const cb = document.querySelector(`input[data-station-type][value="${entry.st.type}"]`);
      if (cb) cb.checked = true;
    }
    state.river = "ALL";
    state.das = "ALL";
    state.query = "";
    searchInput.value = "";
    searchClearBtn.hidden = true;
    renderRiverOptions();
    renderDasOptions();
    renderDasPolygons(false);
    renderMarkers();

    document.getElementById("map-container")?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => {
      map.flyTo([entry.st.lat, entry.st.lng], 12, { duration: 0.7 });
      setTimeout(() => entry.marker.openPopup(), 450);
    }, 350);
  });
}

initGeospatialMap();
