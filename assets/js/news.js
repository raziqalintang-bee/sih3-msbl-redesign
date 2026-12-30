import { escapeHtml } from "./utils.js";

const NEWS_ITEMS = [
  {
    id: "bbws-op-irigasi-musi",
    source: "BBWS",
    sourceLabel: "BBWS Sumatera VIII",
    date: "18 Des 2026",
    location: "Wilayah Sungai MSBL, Sumatera Selatan",
    title: "Optimalisasi Operasi Pintu Air dan Pemantauan Debit Jaringan Irigasi Wilayah Sungai MSBL",
    excerpt:
      "Tim Unit Pengelola Sumber Daya Air BBWS Sumatera VIII melaksanakan peninjauan berkala operasional pintu bendung serta sinkronisasi data tinggi muka air pada pos duga air otomatis (AWLR) di DAS Musi.",
    image: "https://sda.pu.go.id/balai/bbwssumatera8/assets/bendungan-DpmE5Nca-DpmE5Nca.jpeg",
    imageAlt: "Tampak udara jaringan bendung lima pintu dan saluran irigasi di wilayah kerja BBWS Sumatera VIII",
    paragraphs: [
      "Balai Besar Wilayah Sungai (BBWS) Sumatera VIII terus memperkuat kesiapan operasi dan pemeliharaan infrastruktur sumber daya air guna menjaga keseimbangan pasokan air irigasi sekaligus mengantisipasi peningkatan debit pada puncak musim penghujan di Wilayah Sungai Musi–Sugihan–Banyuasin–Lemau (WS MSBL).",
      "Kegiatan meliputi pengecekan mekanisme pintu pengambilan utama, pembersihan sedimen di kantong lumpur, serta kalibrasi sensor Pos Duga Air (AWLR) agar pembacaan tinggi muka air terhubung akurat ke pusat data SIH3 MSBL.",
      "Hasil pemantauan lapangan secara rutin disinergikan dengan instansi lintas sektor untuk mendukung pengambilan keputusan yang cepat dan terukur bagi masyarakat di sepanjang aliran Sungai Musi dan anak-anak sungainya."
    ]
  },
  {
    id: "bbws-lakitan-kalibrasi",
    source: "BBWS",
    sourceLabel: "BBWS Sumatera VIII",
    date: "14 Des 2026",
    location: "Bendung Lakitan, Kab. Musi Rawas",
    title: "Pemeliharaan Bendung Lakitan dan Evaluasi Pos Hidrologi Sub-DAS Hulu Musi",
    excerpt:
      "Pengecekan struktur pelimpah Bendung Lakitan dilakukan bersamaan dengan verifikasi pembacaan pos curah hujan (ARR) dan pos duga air guna menjaga keandalan data hulu.",
    image: "https://sda.pu.go.id/balai/bbwssumatera8/uploads/galeri/20261013-92366459-c311-414e-b3ff-06ed4eb16bd4.webp",
    imageAlt: "Struktur pelimpah dan bangunan pintu pengambilan Bendung Lakitan",
    paragraphs: [
      "Tim hidrologi dan operasi pemeliharaan BBWS Sumatera VIII melaksanakan inspeksi berkala di kawasan Bendung Lakitan, Kabupaten Musi Rawas. Inspeksi berfokus pada keandalan pelimpah, pintu pembilas, serta pengukuran langsung debit sungai untuk pembaruan lengkung debit (rating curve).",
      "Keakuratan data dari sub-DAS hulu seperti Sungai Lakitan, Sungai Kelingi, dan Sungai Rawas menjadi indikator awal yang sangat penting untuk memprakirakan waktu tiba puncak aliran di wilayah hilir Kota Palembang dan Banyuasin."
    ]
  },
  {
    id: "bmkg-himawari-hujan",
    source: "BMKG",
    sourceLabel: "BMKG Sumsel",
    date: "12 Des 2026",
    location: "Stasiun Klimatologi Sumatera Selatan",
    title: "Pemutakhiran Analisis Citra Himawari dan Kewaspadaan Hujan Lebat di Sumatera Selatan",
    excerpt:
      "BMKG Sumatera Selatan merilis pembaruan dinamika atmosfer dan potensi pertumbuhan awan konvektif yang berpeluang meningkatkan curah hujan di wilayah barat hingga tengah WS MSBL.",
    image: "https://inderaja.bmkg.go.id/IMAGE/HIMA/H08_RP_Indonesia.png",
    imageAlt: "Citra satelit cuaca Himawari BMKG yang menampilkan sebaran awan di wilayah Indonesia",
    paragraphs: [
      "Badan Meteorologi, Klimatologi, dan Geofisika (BMKG) Sumatera Selatan terus memantau perkembangan pola angin lapisan 3.000 feet dan citra satelit Himawari untuk mendeteksi pertumbuhan awan hujan secara berkala di wilayah Sumatera Selatan.",
      "Masyarakat dan pengelola infrastruktur air diimbau memperhatikan pembaruan prakiraan cuaca harian serta kanal peringatan dini (EWS) pada Portal SIH3 MSBL, khususnya di kawasan lereng Bukit Barisan seperti Lahat, Pagar Alam, Empat Lawang, dan OKU Selatan."
    ]
  },
  {
    id: "bbws-lematang-debit",
    source: "BBWS",
    sourceLabel: "BBWS Sumatera VIII",
    date: "08 Des 2026",
    location: "Bendung Lematang, Kab. Lahat & Muara Enim",
    title: "Kesiapsiagaan Operasi Bendung Lematang dan Monitoring Tinggi Muka Air Sungai Lematang",
    excerpt:
      "Pengawasan intensif dilakukan sepanjang koridor Sungai Lematang mulai dari pos AWLR Jati, Lebak Budi, Pinang Belarik, Modong hingga Sungai Rotan.",
    image: "https://sda.pu.go.id/balai/bbwssumatera8/uploads/galeri/20261013-e80baf36-11fc-4493-a592-5525ac94f01c.webp",
    imageAlt: "Aliran air melewati mercu Bendung Lematang di bawah naungan perbukitan hijau",
    paragraphs: [
      "Dalam rangka mendukung kesiapsiagaan bencana hidrometeorologi, petugas lapangan BBWS Sumatera VIII melakukan pemantauan kondisi mercu dan saluran pengarah Bendung Lematang serta memastikan jaringan komunikasi telemetri pada lima pos AWLR di sepanjang Sungai Lematang berjalan normal.",
      "Sinergi pengamatan di lapangan dan pemantauan jarak jauh melalui SIH3 MSBL memungkinkan deteksi dini fluktuasi muka air secara lebih responsif."
    ]
  },
  {
    id: "bmkg-angin-streamline",
    source: "BMKG",
    sourceLabel: "BMKG Sumsel",
    date: "03 Des 2026",
    location: "Palembang, Sumatera Selatan",
    title: "Rapat Koordinasi Data Hidrometeorologi dan Integrasi Kanal Peringatan Dini SIH3 MSBL",
    excerpt:
      "Penguatan pertukaran data prakiraan cuaca kabupaten/kota dan peta streamline angin lapisan 3.000 feet antar-lembaga pengelola SIH3 WS MSBL.",
    image: "https://dataweb.bmkg.go.id/cuaca/angin/streamline-d10.jpg",
    imageAlt: "Peta analisis streamline angin lapisan 3000 feet dari BMKG",
    paragraphs: [
      "Perwakilan BMKG Sumatera Selatan bersama BBWS Sumatera VIII, Dinas PSDA Provinsi Sumatera Selatan, dan BPDAS Musi menggelar koordinasi teknis untuk mempercepat interoperabilitas data hidrometeorologi pada Portal SIH3 MSBL.",
      "Integrasi antara prakiraan cuaca kabupaten/kota, peta streamline angin, dan jaringan pos curah hujan otomatis diharapkan mampu menyajikan informasi satu pintu yang mudah dipahami masyarakat luas."
    ]
  }
];

function initNewsSection() {
  const gridEl = document.getElementById("news-grid");
  const countEl = document.getElementById("news-count");
  const tabs = [...document.querySelectorAll("button[data-news-source]")];
  const dialog = document.getElementById("news-dialog");

  if (!gridEl || !dialog) return;

  const dialogBadge = document.getElementById("news-dialog-badge");
  const dialogDate = document.getElementById("news-dialog-date");
  const dialogImg = document.getElementById("news-dialog-img");
  const dialogTitle = document.getElementById("news-dialog-title");
  const dialogLocation = document.getElementById("news-dialog-location");
  const dialogBody = document.getElementById("news-dialog-body");
  const dialogSourceLabel = document.getElementById("news-dialog-source-label");

  let activeSource = "ALL";

  function renderNews() {
    const filtered =
      activeSource === "ALL"
        ? NEWS_ITEMS.slice(0, 4)
        : NEWS_ITEMS.filter((item) => item.source === activeSource);

    countEl.textContent = String(filtered.length);

    if (!filtered.length) {
      gridEl.innerHTML = `<div class="news-empty-card">Berita BMKG Sumsel dan BBWS Sumatera VIII belum tersedia.</div>`;
      return;
    }

    gridEl.innerHTML = filtered
      .map((item, idx) => {
        const isFeatured = idx === 0 && filtered.length >= 3;
        const badgeCls = item.source === "BMKG" ? "news-badge--bmkg" : "news-badge--bbws";
        return `
          <div class="news-card-slot ${isFeatured ? "news-card-slot--featured" : ""}">
            <article class="news-card">
              <img
                src="${escapeHtml(item.image)}"
                alt="${escapeHtml(item.imageAlt)}"
                loading="lazy"
                width="800"
                height="500"
              >
              <header>
                <div class="news-card-meta">
                  <span class="news-badge ${badgeCls}">${escapeHtml(item.sourceLabel)}</span>
                  <time class="news-date">${escapeHtml(item.date)}</time>
                </div>
                <h3>${escapeHtml(item.title)}</h3>
              </header>
              <p>${escapeHtml(item.excerpt)}</p>
              <footer>
                <span class="news-location-tag">${escapeHtml(item.location)}</span>
                <button type="button" class="news-read-btn" data-open-news="${escapeHtml(item.id)}">
                  <span>Baca Detail</span>
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M3.5 8h9"/>
                    <path d="m8.5 4 4 4-4 4"/>
                  </svg>
                </button>
              </footer>
            </article>
          </div>
        `;
      })
      .join("");
  }

  function openArticle(id) {
    const item = NEWS_ITEMS.find((n) => n.id === id);
    if (!item) return;

    dialogBadge.textContent = item.sourceLabel;
    dialogBadge.className = `news-badge ${item.source === "BMKG" ? "news-badge--bmkg" : "news-badge--bbws"}`;
    dialogDate.textContent = item.date;
    dialogImg.src = item.image;
    dialogImg.alt = item.imageAlt;
    dialogTitle.textContent = item.title;
    dialogLocation.textContent = item.location;
    dialogBody.innerHTML = item.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
    dialogSourceLabel.textContent = `Sumber publikasi: ${item.sourceLabel}`;

    dialog.showModal();
  }

  gridEl.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-open-news]");
    if (!btn) return;
    openArticle(btn.getAttribute("data-open-news"));
  });

  for (const tab of tabs) {
    tab.addEventListener("click", () => {
      activeSource = tab.getAttribute("data-news-source");
      for (const t of tabs) {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-pressed", String(active));
      }
      renderNews();
    });
  }

  dialog.addEventListener("close", () => {
    dialog.returnValue = "";
  });

  // Fallback klik backdrop untuk browser tanpa dukungan closedby="any"
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener("pointerdown", (e) => {
      pressedOutside = isOutside(e);
    });
    dialog.addEventListener("pointerup", (e) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    });
  }

  renderNews();
}

initNewsSection();
