function initLoginForm() {
  const form = document.getElementById("admin-login-form");
  const userIn = document.getElementById("login-username");
  const passIn = document.getElementById("login-password");
  const submitBtn = document.getElementById("login-submit");
  const feedback = document.getElementById("login-feedback");
  const togglePass = document.getElementById("toggle-password");

  if (!form || !userIn || !passIn || !submitBtn || !feedback || !togglePass) return;

  function syncSubmit() {
    submitBtn.disabled = !(userIn.value.trim() && passIn.value.trim());
  }

  userIn.addEventListener("input", syncSubmit);
  passIn.addEventListener("input", syncSubmit);
  syncSubmit();

  togglePass.addEventListener("click", () => {
    const showing = passIn.type === "text";
    passIn.type = showing ? "password" : "text";
    togglePass.setAttribute("aria-pressed", String(!showing));
    togglePass.setAttribute("aria-label", showing ? "Tampilkan password" : "Sembunyikan password");
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    feedback.textContent =
      "Mode pratinjau antarmuka: autentikasi pengelola data akan aktif setelah dihubungkan ke layanan autentikasi backend SIH3 MSBL.";
    feedback.hidden = false;
  });
}

initLoginForm();
