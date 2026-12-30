/**
 * Memberi petunjuk ramah apabila file HTML dibuka langsung via file://
 * (browser memblokir ES modules & fetch JSON lokal tanpa HTTP server).
 */
(function () {
  if (window.location.protocol !== "file:") return;

  function renderNotice() {
    const notice = document.createElement("aside");
    notice.setAttribute("role", "status");
    notice.style.cssText = [
      "position:fixed",
      "left:1rem",
      "right:1rem",
      "bottom:1rem",
      "z-index:2000",
      "max-width:44rem",
      "margin:0 auto",
      "padding:0.9rem 1.1rem",
      "border-radius:0.85rem",
      "background:#0f2a56",
      "color:#ffffff",
      "border:1px solid rgba(247,168,0,0.55)",
      "box-shadow:0 18px 40px rgba(9,27,58,0.32)",
      "font-family:'Plus Jakarta Sans',system-ui,sans-serif",
      "font-size:0.875rem",
      "line-height:1.5",
      "display:flex",
      "gap:0.9rem",
      "align-items:flex-start",
      "justify-content:space-between",
    ].join(";");

    notice.innerHTML =
      '<div>' +
      '<strong style="color:#f3b73f;display:block;margin-bottom:0.2rem;">Dibuka melalui file lokal (file://)</strong>' +
      'Browser memblokir pemuatan peta interaktif &amp; dataset JSON tanpa server HTTP. Jalankan <code style="background:rgba(255,255,255,0.14);padding:0.1rem 0.35rem;border-radius:0.3rem;">npm start</code> (atau VS Code Live Server) untuk membuka seluruh fitur.' +
      '</div>' +
      '<button type="button" aria-label="Tutup pemberitahuan" style="background:rgba(255,255,255,0.14);color:#fff;border:0;border-radius:0.45rem;padding:0.3rem 0.6rem;cursor:pointer;font-weight:600;flex-shrink:0;">Tutup</button>';

    notice.querySelector("button").addEventListener("click", function () {
      notice.remove();
    });

    document.body.appendChild(notice);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderNotice);
  } else {
    renderNotice();
  }
})();
