const areaFormatter = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const MAP_DATA_URL = "assets/data/sih3-map-data.json";
let mapDataPromise = null;

/**
 * Escape karakter HTML khusus sebelum menyisipkan teks ke template markup.
 */
export function escapeHtml(val) {
  return String(val ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Format angka luas wilayah (km² / Ha) sesuai standar lokal Indonesia.
 */
export function formatArea(val) {
  return areaFormatter.format(Number(val) || 0);
}

/**
 * Memuat dataset geospasial SIH3 MSBL sekali saja (cached) untuk seluruh modul.
 */
export function loadMapData() {
  if (!mapDataPromise) {
    mapDataPromise = fetch(MAP_DATA_URL)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} saat memuat ${MAP_DATA_URL}`);
        }
        return res.json();
      })
      .catch((err) => {
        mapDataPromise = null;
        throw err;
      });
  }
  return mapDataPromise;
}
