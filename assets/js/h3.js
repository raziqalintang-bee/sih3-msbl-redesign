import { escapeHtml, formatArea, loadMapData } from "./utils.js";

// Nilai pratinjau deterministik berbasis ID pos (konsisten di setiap reload)
function getPreviewReading(st) {
  const seed = (Number(st.id) * 37) % 100;
  if (st.type === "AWLR") {
    const tma = (1.15 + (seed / 100) * 2.15).toFixed(2);
    const status = seed > 88 ? "waspada" : "normal";
    return {
      label: "Tinggi Muka Air",
      value: tma,
      unit: "m",
      status,
      statusLabel: status === "waspada" ? "Waspada" : "Normal",
    };
  }
  if (st.type === "AWS") {
    return {
      label: "Suhu / Hujan",
      value: "26.4",
      unit: "°C · 1.2 mm",
      status: "normal",
      statusLabel: "Normal",
    };
  }
  const ch = ((seed % 28) * 0.6).toFixed(1);
  return {
    label: "Curah Hujan",
    value: ch,
    unit: "mm/jam",
    status: Number(ch) > 12 ? "waspada" : "normal",
    statusLabel: Number(ch) > 12 ? "Hujan Sedang" : "Normal",
  };
}

// ============================================================================
// PILAR 1 — MONITORING HIDROLOGI (#hidrologi)
// ============================================================================
function initHydrologyMonitoring(stations) {
  const gridEl = document.getElementById("hydro-grid");
  const tabs = [...document.querySelectorAll("button[data-hydro-type]")];
  const searchInput = document.getElementById("hydro-search-input");
  const showingNote = document.getElementById("hydro-showing-note");
  const loadMoreBtn = document.getElementById("hydro-load-more");

  if (!gridEl) return;

  const counts = {
    ALL: stations.length,
    ARR: stations.filter((s) => s.type === "ARR").length,
    AWLR: stations.filter((s) => s.type === "AWLR").length,
    AWS: stations.filter((s) => s.type === "AWS").length,
  };

  document.getElementById("hydro-count-all").textContent = String(counts.ALL);
  document.getElementById("hydro-count-arr").textContent = String(counts.ARR);
  document.getElementById("hydro-count-awlr").textContent = String(counts.AWLR);
  document.getElementById("hydro-count-aws").textContent = String(counts.AWS);

  let activeType = "ALL";
  let query = "";
  let visibleLimit = 8;

  function render() {
    const ql = query.trim().toLowerCase();
    const filtered = stations.filter((st) => {
      if (activeType !== "ALL" && st.type !== activeType) return false;
      if (ql) {
        const hay = `${st.name} ${st.river || ""} ${st.location || ""} ${st.type} #${st.id}`.toLowerCase();
        if (!hay.includes(ql)) return false;
      }
      return true;
    });

    const slice = filtered.slice(0, visibleLimit);

    if (!slice.length) {
      gridEl.innerHTML = `<div class="news-empty-card">Tidak ada pos hidrologi yang sesuai dengan filter pencarian.</div>`;
      showingNote.innerHTML = `Menampilkan <strong>0</strong> pos.`;
      loadMoreBtn.hidden = true;
      return;
    }

    gridEl.innerHTML = slice
      .map((st) => {
        const r = getPreviewReading(st);
        const typeCls = st.type.toLowerCase();
        const sub = [st.river, st.location].filter(Boolean).join(" · ") || "Wilayah Sungai MSBL";
        const elevText = st.elevation !== null && st.elevation !== undefined ? `Elev. ${st.elevation} m dpl` : `Kode #${st.id}`;
        const statusCls = r.status === "waspada" ? "status-pill--waspada" : "status-pill--normal";
        const dotCls = r.status === "waspada" ? "status-dot--waspada" : "status-dot--normal";

        return `
          <article class="hydro-card">
            <div class="hydro-card-top">
              <span class="st-type-badge st-type-badge--${escapeHtml(typeCls)}">${escapeHtml(st.type)}</span>
              <span class="status-pill ${statusCls}">
                <span class="status-dot ${dotCls}" aria-hidden="true"></span>
                <span>${escapeHtml(r.statusLabel)}</span>
              </span>
            </div>
            <h3 class="hydro-card-name">${escapeHtml(st.name)}</h3>
            <p class="hydro-card-sub">${escapeHtml(sub)}</p>
            <div class="hydro-reading-box">
              <span class="hydro-reading-label">${escapeHtml(r.label)}</span>
              <span class="hydro-reading-value">
                ${escapeHtml(r.value)}<span class="hydro-reading-unit">${escapeHtml(r.unit)}</span>
              </span>
            </div>
            <div class="hydro-card-footer">
              <span class="hydro-elev-tag">${escapeHtml(elevText)}</span>
              <button
                type="button"
                class="hydro-map-jump-btn"
                data-jump-id="${escapeHtml(st.id)}"
                data-jump-type="${escapeHtml(st.type)}"
              >
                <span>Lihat di Peta</span>
                <span aria-hidden="true">↗</span>
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    showingNote.innerHTML = `Menampilkan <strong>${slice.length}</strong> dari <strong>${filtered.length}</strong> pos terdaftar. Pratinjau telemetri siap disambungkan ke API real-time SIH3.`;

    if (slice.length < filtered.length) {
      loadMoreBtn.hidden = false;
      loadMoreBtn.textContent = `Tampilkan Lebih Banyak (${filtered.length - slice.length} lagi)`;
    } else {
      loadMoreBtn.hidden = true;
    }
  }

  for (const tab of tabs) {
    tab.addEventListener("click", () => {
      activeType = tab.getAttribute("data-hydro-type");
      visibleLimit = 8;
      for (const t of tabs) {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-pressed", String(active));
      }
      render();
    });
  }

  searchInput.addEventListener("input", () => {
    query = searchInput.value;
    visibleLimit = 8;
    render();
  });

  loadMoreBtn.addEventListener("click", () => {
    visibleLimit += 12;
    render();
  });

  gridEl.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-jump-id]");
    if (!btn) return;
    window.dispatchEvent(
      new CustomEvent("sih3:focus-station", {
        detail: {
          id: btn.getAttribute("data-jump-id"),
          type: btn.getAttribute("data-jump-type"),
        },
      })
    );
  });

  render();
}

// ============================================================================
// PILAR 2 — HIDROMETEOROLOGI (#hidrometeorologi)
// ============================================================================
const SUMSEL_FORECASTS = [
  { city: "Kota Palembang", pagi: ["Berawan", 26, 86, 10, "cloud"], siang: ["Hujan Ringan", 31, 74, 15, "rain"], malam: ["Berawan", 26, 88, 10, "cloud"], dini: ["Berawan Tebal", 24, 92, 8, "cloud"] },
  { city: "Kab. Banyuasin", pagi: ["Berawan", 25, 88, 12, "cloud"], siang: ["Hujan Ringan", 31, 75, 16, "rain"], malam: ["Hujan Ringan", 25, 90, 12, "rain"], dini: ["Berawan", 24, 93, 10, "cloud"] },
  { city: "Kab. Musi Banyuasin", pagi: ["Cerah Berawan", 25, 87, 10, "sun"], siang: ["Hujan Ringan", 31, 76, 14, "rain"], malam: ["Berawan", 25, 89, 10, "cloud"], dini: ["Kabut / Berawan", 23, 94, 8, "cloud"] },
  { city: "Kab. Ogan Komering Ilir", pagi: ["Berawan", 26, 85, 12, "cloud"], siang: ["Cerah Berawan", 32, 72, 16, "sun"], malam: ["Berawan", 26, 87, 12, "cloud"], dini: ["Berawan", 24, 91, 10, "cloud"] },
  { city: "Kab. Ogan Ilir", pagi: ["Cerah Berawan", 26, 85, 10, "sun"], siang: ["Hujan Ringan", 32, 73, 14, "rain"], malam: ["Berawan", 25, 88, 10, "cloud"], dini: ["Berawan", 24, 92, 8, "cloud"] },
  { city: "Kota Prabumulih", pagi: ["Cerah Berawan", 25, 86, 10, "sun"], siang: ["Hujan Ringan", 31, 75, 13, "rain"], malam: ["Berawan", 25, 89, 9, "cloud"], dini: ["Berawan", 23, 93, 8, "cloud"] },
  { city: "Kab. Muara Enim", pagi: ["Berawan", 24, 88, 10, "cloud"], siang: ["Hujan Sedang", 30, 78, 14, "rain"], malam: ["Hujan Ringan", 24, 91, 10, "rain"], dini: ["Berawan", 23, 94, 8, "cloud"] },
  { city: "Kab. PALI", pagi: ["Cerah Berawan", 25, 86, 10, "sun"], siang: ["Berawan", 31, 74, 13, "cloud"], malam: ["Berawan", 25, 88, 10, "cloud"], dini: ["Berawan", 24, 92, 8, "cloud"] },
  { city: "Kab. Lahat", pagi: ["Berawan", 23, 89, 10, "cloud"], siang: ["Hujan Sedang", 29, 80, 14, "rain"], malam: ["Hujan Ringan", 23, 92, 9, "rain"], dini: ["Berawan Tebal", 21, 95, 8, "cloud"] },
  { city: "Kota Pagar Alam", pagi: ["Berawan", 20, 90, 9, "cloud"], siang: ["Hujan Sedang", 26, 82, 12, "rain"], malam: ["Hujan Ringan", 19, 94, 8, "rain"], dini: ["Berkabut", 18, 96, 6, "cloud"] },
  { city: "Kab. Empat Lawang", pagi: ["Berawan", 22, 89, 10, "cloud"], siang: ["Hujan Ringan", 28, 79, 13, "rain"], malam: ["Berawan", 22, 91, 9, "cloud"], dini: ["Berawan", 20, 95, 8, "cloud"] },
  { city: "Kota Lubuklinggau", pagi: ["Berawan", 23, 88, 10, "cloud"], siang: ["Hujan Ringan", 29, 78, 12, "rain"], malam: ["Hujan Ringan", 23, 91, 9, "rain"], dini: ["Berawan", 21, 94, 7, "cloud"] },
  { city: "Kab. Musi Rawas", pagi: ["Cerah Berawan", 24, 87, 10, "sun"], siang: ["Hujan Ringan", 30, 77, 13, "rain"], malam: ["Berawan", 24, 90, 9, "cloud"], dini: ["Berawan", 22, 94, 8, "cloud"] },
  { city: "Kab. Musi Rawas Utara", pagi: ["Berawan", 24, 88, 10, "cloud"], siang: ["Hujan Ringan", 30, 78, 12, "rain"], malam: ["Berawan", 24, 90, 9, "cloud"], dini: ["Berawan", 22, 94, 8, "cloud"] },
  { city: "Kab. Ogan Komering Ulu", pagi: ["Cerah Berawan", 24, 87, 10, "sun"], siang: ["Hujan Ringan", 31, 76, 13, "rain"], malam: ["Berawan", 24, 90, 10, "cloud"], dini: ["Berawan", 23, 93, 8, "cloud"] },
  { city: "Kab. OKU Timur", pagi: ["Cerah Berawan", 25, 85, 11, "sun"], siang: ["Cerah Berawan", 32, 72, 14, "sun"], malam: ["Berawan", 25, 87, 10, "cloud"], dini: ["Berawan", 23, 91, 8, "cloud"] },
  { city: "Kab. OKU Selatan", pagi: ["Berawan", 21, 90, 9, "cloud"], siang: ["Hujan Sedang", 27, 81, 12, "rain"], malam: ["Hujan Ringan", 21, 93, 8, "rain"], dini: ["Berawan Tebal", 19, 95, 7, "cloud"] }
];

const WEATHER_ICONS = {
  sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
  cloud: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9z"/></svg>`,
  rain: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M8 19v2M12 17v4M16 19v2"/></svg>`,
};

function initHydrometeorology() {
  // Lightbox BMKG
  const lightbox = document.getElementById("bmkg-lightbox");
  const lbImg = document.getElementById("bmkg-lightbox-img");
  const lbTitle = document.getElementById("bmkg-lightbox-title");
  const lbCaption = document.getElementById("bmkg-lightbox-caption");

  if (lightbox) {
    document.querySelectorAll("[data-zoom-img]").forEach((btn) => {
      btn.addEventListener("click", () => {
        lbImg.src = btn.getAttribute("data-zoom-img");
        lbImg.alt = btn.getAttribute("data-zoom-title") || "Citra BMKG";
        lbTitle.textContent = btn.getAttribute("data-zoom-title") || "Citra BMKG";
        lbCaption.textContent = btn.getAttribute("data-zoom-caption") || "";
        lightbox.showModal();
      });
    });

    lightbox.addEventListener("close", () => {
      lightbox.returnValue = "";
    });

    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const isOutside = (e) => {
        const r = lightbox.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      lightbox.addEventListener("pointerdown", (e) => { pressedOutside = isOutside(e); });
      lightbox.addEventListener("pointerup", (e) => { if (pressedOutside && isOutside(e)) lightbox.close(); });
    }
  }

  // Prakiraan 17 Kabupaten / Kota Sumsel (tampil 2 baris / 8 kartu default + tombol Tampilkan Lebih Banyak)
  const forecastGrid = document.getElementById("forecast-grid");
  const periodTabs = [...document.querySelectorAll("button[data-weather-period]")];
  const searchInput = document.getElementById("forecast-search-input");
  const showingNote = document.getElementById("forecast-showing-note");
  const toggleMoreBtn = document.getElementById("forecast-toggle-more");

  if (!forecastGrid) return;

  const DEFAULT_FORECAST_LIMIT = 8; // 2 baris x 4 kolom di desktop
  let activePeriod = "siang";
  let query = "";
  let showAllForecasts = false;

  function renderForecast() {
    const ql = query.trim().toLowerCase();
    const list = SUMSEL_FORECASTS.filter((item) =>
      !ql || item.city.toLowerCase().includes(ql)
    );

    if (!list.length) {
      forecastGrid.innerHTML = `<div class="news-empty-card">Kabupaten atau kota tidak ditemukan.</div>`;
      if (showingNote) showingNote.innerHTML = `Menampilkan <strong>0</strong> kabupaten/kota.`;
      if (toggleMoreBtn) toggleMoreBtn.hidden = true;
      return;
    }

    const isSearching = ql.length > 0;
    const visibleList =
      showAllForecasts || isSearching ? list : list.slice(0, DEFAULT_FORECAST_LIMIT);

    forecastGrid.innerHTML = visibleList
      .map((item) => {
        const [cond, temp, hum, wind, iconType] = item[activePeriod];
        return `
          <article class="weather-card">
            <div class="weather-card-top">
              <div>
                <h4 class="weather-city">${escapeHtml(item.city)}</h4>
                <p class="weather-cond">${escapeHtml(cond)}</p>
              </div>
              <span class="weather-icon-wrap weather-icon--${iconType}">
                ${WEATHER_ICONS[iconType]}
              </span>
            </div>
            <div class="weather-metrics">
              <span class="weather-temp">${temp}°C</span>
              <span>RH ${hum}%</span>
              <span>${wind} km/j</span>
            </div>
          </article>
        `;
      })
      .join("");

    if (showingNote) {
      showingNote.innerHTML = `Menampilkan <strong>${visibleList.length}</strong> dari <strong>${list.length}</strong> kabupaten/kota Sumatera Selatan.`;
    }

    if (toggleMoreBtn) {
      if (isSearching || list.length <= DEFAULT_FORECAST_LIMIT) {
        toggleMoreBtn.hidden = true;
      } else {
        toggleMoreBtn.hidden = false;
        const remaining = list.length - DEFAULT_FORECAST_LIMIT;
        toggleMoreBtn.textContent = showAllForecasts
          ? "Tampilkan Lebih Sedikit"
          : `Tampilkan Lebih Banyak (${remaining} lagi)`;
      }
    }
  }

  for (const tab of periodTabs) {
    tab.addEventListener("click", () => {
      activePeriod = tab.getAttribute("data-weather-period");
      for (const t of periodTabs) {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-pressed", String(active));
      }
      renderForecast();
    });
  }

  if (toggleMoreBtn) {
    toggleMoreBtn.addEventListener("click", () => {
      showAllForecasts = !showAllForecasts;
      renderForecast();
    });
  }

  searchInput.addEventListener("input", () => {
    query = searchInput.value;
    renderForecast();
  });

  renderForecast();
}

// ============================================================================
// PILAR 3 — HIDROGEOLOGI / CEKUNGAN AIR TANAH (#hidrogeologi)
// ============================================================================
function initHydrogeologyCatMap(catFeatures) {
  const mapEl = document.getElementById("cat-map");
  const listEl = document.getElementById("cat-directory-list");
  const selectedChip = document.getElementById("cat-selected-chip");
  const resetBtn = document.getElementById("cat-fit-all");

  if (!mapEl || !listEl || typeof window.L === "undefined") return;

  const L = window.L;
  const catMap = L.map(mapEl, {
    center: [-3.25, 104.1],
    zoom: 7,
    zoomControl: false,
    scrollWheelZoom: false,
    dragging: !L.Browser.mobile,
  });

  L.control.zoom({ position: "bottomright" }).addTo(catMap);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> | Data CAT Sumatera Selatan',
  }).addTo(catMap);

  const defaultStyle = {
    color: "#0891b2",
    weight: 1.85,
    fillColor: "#06b6d4",
    fillOpacity: 0.24,
  };

  const activeStyle = {
    color: "#d97706",
    weight: 2.8,
    fillColor: "#f59e0b",
    fillOpacity: 0.36,
  };

  let selectedName = null;
  const layerByName = new Map();

  function buildCatPopupHtml(props) {
    return `
      <div class="cat-popup">
        <span class="cat-popup-kicker">Cekungan Air Tanah (CAT)</span>
        <h3 class="cat-popup-title">${escapeHtml(props.name)}</h3>
        <p class="cat-popup-area">Luas Wilayah: <strong>${formatArea(props.km2 || 0)} km²</strong></p>
      </div>
    `;
  }

  function highlightCat(name, flyToBounds = false) {
    selectedName = name;

    for (const [k, layer] of layerByName.entries()) {
      layer.setStyle(k === name ? activeStyle : defaultStyle);
      if (k === name && layer.bringToFront) layer.bringToFront();
    }

    for (const btn of listEl.querySelectorAll("button[data-cat-name]")) {
      btn.classList.toggle("is-selected", btn.getAttribute("data-cat-name") === name);
    }

    if (name) {
      selectedChip.textContent = name;
      selectedChip.hidden = false;
      const targetLayer = layerByName.get(name);
      if (targetLayer) {
        if (flyToBounds) {
          catMap.fitBounds(targetLayer.getBounds(), { padding: [36, 36], maxZoom: 10 });
        }
        targetLayer.openPopup();
      }
    } else {
      selectedChip.hidden = true;
      catMap.closePopup();
    }
  }

  const geoLayer = L.geoJSON(
    { type: "FeatureCollection", features: catFeatures },
    {
      style: () => defaultStyle,
      onEachFeature: (feature, layer) => {
        const name = feature.properties.name;
        layerByName.set(name, layer);
        layer.bindPopup(buildCatPopupHtml(feature.properties), {
          maxWidth: 280,
          autoPanPadding: [24, 24],
        });

        layer.on("click", () => {
          highlightCat(name, false);
        });

        layer.on("mouseover", () => {
          if (selectedName !== name) {
            layer.setStyle({ fillOpacity: 0.36, weight: 2.3 });
          }
        });

        layer.on("mouseout", () => {
          if (selectedName !== name) {
            layer.setStyle(defaultStyle);
          }
        });
      },
    }
  ).addTo(catMap);

  const fullBounds = geoLayer.getBounds();
  if (fullBounds.isValid()) {
    catMap.fitBounds(fullBounds, { padding: [18, 18] });
  }

  // Daftar 12 wilayah CAT di panel samping (diurutkan dari yang terluas)
  const sortedCats = [...catFeatures].sort(
    (a, b) => (b.properties.km2 || 0) - (a.properties.km2 || 0)
  );

  listEl.innerHTML = sortedCats
    .map(
      (feat) => `
        <button type="button" class="cat-dir-btn" data-cat-name="${escapeHtml(feat.properties.name)}">
          <span class="cat-dir-name">${escapeHtml(feat.properties.name)}</span>
          <span class="cat-dir-area">Luas: ${formatArea(feat.properties.km2 || 0)} km²</span>
        </button>
      `
    )
    .join("");

  listEl.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-cat-name]");
    if (!btn) return;
    highlightCat(btn.getAttribute("data-cat-name"), true);
  });

  resetBtn.addEventListener("click", () => {
    highlightCat(null, false);
    if (fullBounds.isValid()) {
      catMap.fitBounds(fullBounds, { padding: [18, 18] });
    }
  });

  // Kunci/Aktifkan Interaksi Scroll Zoom pada Peta CAT
  const lockBtn = document.getElementById("cat-lock-toggle");
  const lockText = document.getElementById("cat-lock-text");
  let unlocked = false;

  function setCatUnlocked(next) {
    unlocked = next;
    lockBtn.classList.toggle("is-unlocked", next);
    lockBtn.setAttribute("aria-pressed", String(next));
    lockText.textContent = next
      ? "Kunci Interaksi Zoom Peta"
      : "Klik peta untuk mengaktifkan zoom & geser";
    if (next) {
      catMap.scrollWheelZoom.enable();
      catMap.dragging.enable();
    } else {
      catMap.scrollWheelZoom.disable();
      if (L.Browser.mobile) catMap.dragging.disable();
    }
  }

  lockBtn.addEventListener("click", () => setCatUnlocked(!unlocked));
  catMap.on("click", () => {
    if (!unlocked) setCatUnlocked(true);
  });
}

// ============================================================================
// INISIALISASI KETIGA PILAR H3
// ============================================================================
async function initH3Pillars() {
  initHydrometeorology();

  try {
    const data = await loadMapData();
    initHydrologyMonitoring(data.stations || []);
    initHydrogeologyCatMap(data.cat?.features || []);
  } catch (err) {
    console.error("Gagal memuat dataset H3:", err);
    const hydroGrid = document.getElementById("hydro-grid");
    if (hydroGrid) {
      hydroGrid.innerHTML = `<div class="news-empty-card">Gagal memuat data pos hidrologi. Pastikan portal dijalankan melalui server HTTP lokal (<code>npm start</code>).</div>`;
    }
  }
}

initH3Pillars();
