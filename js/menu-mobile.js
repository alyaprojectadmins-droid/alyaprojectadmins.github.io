/* Alya Project · Control accesible del menú móvil */
(() => {
  "use strict";

  const nav = document.getElementById("nav");
  const button = document.getElementById("hamb");
  if (!nav || !button || button.dataset.menuReady === "true") return;
  button.dataset.menuReady = "true";

  const mobileQuery = window.matchMedia("(max-width: 680px)");

  function setMenu(open) {
    const shouldOpen = Boolean(open) && mobileQuery.matches;
    nav.classList.toggle("open", shouldOpen);
    button.setAttribute("aria-expanded", String(shouldOpen));
    button.setAttribute("aria-label", shouldOpen ? "Cerrar menú" : "Abrir menú");
    button.textContent = shouldOpen ? "×" : "☰";
  }

  button.setAttribute("aria-controls", "nav");
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("type", "button");

  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    setMenu(!nav.classList.contains("open"));
  });

  nav.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  document.addEventListener("click", (event) => {
    if (!nav.classList.contains("open")) return;
    if (nav.contains(event.target) || button.contains(event.target)) return;
    setMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      setMenu(false);
      button.focus({ preventScroll: true });
    }
  });

  function handleViewportChange() {
    if (!mobileQuery.matches) setMenu(false);
  }

  if (mobileQuery.addEventListener) {
    mobileQuery.addEventListener("change", handleViewportChange);
  } else {
    mobileQuery.addListener(handleViewportChange);
  }

  setMenu(false);
})();
