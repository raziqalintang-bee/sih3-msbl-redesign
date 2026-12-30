const SECRETARIAT_COORDS = [-2.9428, 104.69866];

function initSecretariatMap() {
  const mapEl = document.getElementById("secretariat-map");
  if (!mapEl || typeof window.L === "undefined") return;

  const L = window.L;
  const secMap = L.map(mapEl, { scrollWheelZoom: false }).setView(SECRETARIAT_COORDS, 15);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap | BBWS Sumatera VIII",
  }).addTo(secMap);

  L.marker(SECRETARIAT_COORDS)
    .addTo(secMap)
    .bindPopup(
      "<strong>Sekretariat SIH3 MSBL</strong><br>BBWS Sumatera VIII · Jl. Soekarno Hatta No. 869, Palembang"
    )
    .openPopup();
}

initSecretariatMap();
