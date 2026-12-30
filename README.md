# SIH3 MSBL — Portal Informasi Sumber Daya Air WS MSBL

![HTML5](https://img.shields.io/badge/HTML5-Semantic-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-Modern_Layout-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Leaflet](https://img.shields.io/badge/Leaflet-1.9.4-199900?style=flat-square&logo=leaflet&logoColor=white)
![Zero Build](https://img.shields.io/badge/Setup-Zero_Build-0F2A56?style=flat-square)

Antarmuka web modern untuk **Portal Sistem Informasi Hidrologi, Hidrometeorologi, dan Hidrogeologi Wilayah Sungai Musi–Sugihan–Banyuasin–Lemau (WS MSBL)**, Sumatera Selatan. Dibangun dengan HTML semantik, CSS modern, Vanilla ES Modules, dan Leaflet tanpa dependensi build sehingga ringan, responsif, dan langsung siap dipublikasikan ke GitHub Pages.

---

## Fitur Utama

### 1. Peta Geospasial Interaktif WS MSBL
- Memetakan **79 pos pantau** (`45 AWLR`, `33 ARR`, `1 AWS`), **22 sungai utama**, dan **39 poligon Daerah Aliran Sungai (DAS)** dari dataset GeoJSON lokal.
- Pencarian pos instan dengan *autocomplete* serta *fly-to* otomatis ke koordinat stasiun.
- Filter layer terpadu berdasarkan **Tipe Pos**, **Sungai**, dan **Wilayah DAS** lengkap dengan indikator jumlah aktif dan tombol *Reset Filter*.
- Popup detail stasiun serta tabel pos di dalam poligon DAS yang dapat diklik untuk langsung berpindah ke pos terkait.
- Mode kunci scroll zoom peta agar pengalaman menggulir halaman tetap nyaman di desktop maupun mobile.

### 2. Tiga Pilar Informasi H3
- **Monitoring Hidrologi (`#hidrologi`)**: Kartu pemantauan 79 pos dengan filter kategori (`Semua`, `ARR`, `AWLR`, `AWS`), pencarian, *pagination* bertahap, serta tombol **Lihat di Peta** yang terintegrasi langsung dengan peta utama.
- **Hidrometeorologi (`#hidrometeorologi`)**: Citra satelit Himawari dan peta *streamline* angin lapisan 3.000 feet dari BMKG dengan fitur perbesaran (*lightbox* `<dialog>`), serta prakiraan cuaca **17 kabupaten/kota Sumatera Selatan** untuk 4 periode waktu (`Pagi`, `Siang`, `Malam`, `Dini Hari`).
- **Hidrogeologi / Cekungan Air Tanah (`#hidrogeologi`)**: Peta interaktif **12 wilayah CAT Sumatera Selatan** dengan daftar direktori samping, sorotan poligon aktif, dan informasi luas wilayah (km²).

### 3. Berita Kegiatan & Halaman Informasi Portal
- **Berita Kegiatan (`#berita-kegiatan`)**: Filter sumber publikasi (`Semua`, `BBWS Sumatera VIII`, `BMKG Sumsel`) serta modal pembaca artikel berbasis elemen native `<dialog>`.
- **Halaman Lengkap**:
  - [`index.html`](index.html) — Beranda utama & seluruh fitur monitoring
  - [`about.html`](about.html) — Profil Portal SIH3 MSBL & ringkasan cakupan WS
  - [`lembaga.html`](lembaga.html) — Profil & kanal resmi 4 lembaga pengelola (BBWS Sumatera VIII, BMKG Sumsel, Dinas PSDA Sumsel, BPDAS Musi)
  - [`sekretariat.html`](sekretariat.html) — Kontak layanan Unit SISDA & peta lokasi kantor sekretariat di Palembang
  - [`login.html`](login.html) — Antarmuka halaman login pengelola data (mode pratinjau UI)

### 4. Standar Web Modern & Aksesibilitas
- Navigasi kapsul adaptif (*auto-collapse* berbasis `ResizeObserver`) dengan Popover API native, *hover preview* desktop, panel status **EWS (Early Warning System)**, *scroll-spy*, dan tombol kembali ke atas.
- CSS Container Queries, *skip-to-content link*, dukungan `prefers-reduced-motion`, fokus keyboard aksesibel, dan *fallback* otomatis untuk browser yang belum mendukung fitur Popover / Anchor Positioning terbaru.

---

## Struktur Proyek

```text
sih3-msbl-v2/
├── index.html                  # Halaman utama (Hero, Peta WS MSBL, Berita, Pilar H3)
├── about.html                  # Halaman Tentang Portal SIH3 MSBL
├── lembaga.html                # Halaman 4 Lembaga Pengelola
├── sekretariat.html            # Halaman Kontak & Lokasi Sekretariat
├── login.html                  # Halaman Login Pengelola (UI preview)
├── assets/
│   ├── css/
│   │   └── styles.css          # Design system, layout responsif & komponen UI
│   ├── js/
│   │   ├── app.js              # Navigasi adaptif, EWS popover, scroll-spy, back-to-top
│   │   ├── map.js              # Peta geospasial interaktif (79 pos, 22 sungai, 39 DAS)
│   │   ├── news.js             # Modul berita kegiatan & modal detail
│   │   ├── h3.js               # Modul Hidrologi, Hidrometeorologi & Peta CAT
│   │   ├── secretariat.js      # Peta lokasi kantor Sekretariat
│   │   ├── login.js            # Interaksi form halaman login
│   │   ├── utils.js            # Helper bersama & cache pemuatan dataset JSON
│   │   └── protocol-guard.js   # Peringatan ramah bila dibuka via file://
│   ├── images/
│   │   ├── favicon.svg         # Ikon tab browser SIH3 MSBL
│   │   └── hero-bg.jpg         # Gambar latar hero section
│   └── data/
│       └── sih3-map-data.json  # Dataset geospasial (79 pos, 22 sungai, 39 DAS, 12 CAT)
├── scripts/
│   └── dev-server.mjs          # Server HTTP lokal tanpa dependensi eksternal
├── package.json                # Metadata proyek & perintah npm start
├── .editorconfig               # Konvensi format kode lintas editor
├── .gitignore                  # Daftar berkas yang diabaikan Git
├── .nojekyll                   # Konfigurasi statis langsung untuk GitHub Pages
└── LICENSE                     # Lisensi MIT
```

---

## Cara Menjalankan di Lokal

> **Penting:** Karena proyek ini menggunakan **ES Modules** dan memuat dataset geospasial melalui `fetch("assets/data/sih3-map-data.json")`, buka proyek melalui **server HTTP lokal** (bukan klik ganda `file://`), agar seluruh peta dan data dapat dimuat tanpa blokir CORS browser.

Pilih salah satu cara tercepat berikut (tidak perlu `npm install`):

### Opsi 1 — Node.js (Direkomendasikan)
Pastikan Node.js v18+ sudah terpasang, lalu jalankan di folder proyek:

```bash
npm start
```

Buka browser dan kunjungi **`http://localhost:4173`**.

*(Ingin menggunakan port lain? Jalankan `node scripts/dev-server.mjs --port 8080`)*

### Opsi 2 — VS Code Live Server
1. Buka folder proyek ini di **Visual Studio Code**.
2. Pasang ekstensi **Live Server** (Ritwick Dey).
3. Klik kanan `index.html` → pilih **Open with Live Server**.

### Opsi 3 — Python (Bawaan macOS / Linux / Windows)
```bash
python -m http.server 8000
```
Lalu buka **`http://localhost:8000`**.

### Opsi 4 — `npx serve`
```bash
npx serve .
```

---

## Deploy ke GitHub Pages

Proyek ini sudah disiapkan agar dapat langsung ditayangkan secara gratis melalui **GitHub Pages** tanpa proses *build*:

1. Push seluruh isi folder ini ke repository GitHub Anda (branch `main`).
2. Buka tab **Settings → Pages** pada repository GitHub tersebut.
3. Pada bagian **Build and deployment**, pilih:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` dan folder `/ (root)`
4. Klik **Save**, tunggu ~1 menit, dan portal dapat langsung diakses melalui URL `https://<username>.github.io/<nama-repo>/`.

---

## Catatan Data & Arsitektur

- **Dataset Geospasial (`assets/data/sih3-map-data.json`)**: Memuat koordinat 79 pos pantau, 22 daftar sungai, 39 batas poligon DAS WS MSBL, dan 12 poligon Cekungan Air Tanah (CAT) Sumatera Selatan.
- **Sumber Eksternal**: Peta dasar menggunakan OpenStreetMap tiles via Leaflet 1.9.4; citra Himawari & peta streamline angin bersumber dari kanal publik BMKG; tipografi menggunakan Google Fonts (`Plus Jakarta Sans` & `IBM Plex Mono`).
- **Mode Pratinjau Frontend**: Nilai pembacaan telemetri pos hidrologi, prakiraan cuaca 17 kabupaten/kota, serta form autentikasi pada `login.html` disajikan sebagai pratinjau antarmuka statis yang siap dihubungkan ke API backend real-time SIH3.

---

## Lisensi

Proyek ini dilisensikan di bawah [MIT License](LICENSE).
