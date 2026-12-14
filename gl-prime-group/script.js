// ===== CONFIGURACIÓN: reemplaza con tu email real =====
const CONTACT_EMAIL = "TU_EMAIL@dominio.com";

// Año del footer
document.getElementById("year").textContent = new Date().getFullYear();

// Menú móvil
const burger = document.querySelector(".burger");
const menu = document.getElementById("menu");
const setMenu = (open) => {
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  menu.classList.toggle("open", open);
};
burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

// Revelado al hacer scroll
const items = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  items.forEach((el, i) => { el.style.transitionDelay = (i % 3) * 90 + "ms"; io.observe(el); });
} else {
  items.forEach((el) => el.classList.add("in"));
}

// Luz dorada que sigue al cursor en las cards
document.querySelectorAll(".card").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", e.clientX - r.left + "px");
    card.style.setProperty("--my", e.clientY - r.top + "px");
  });
});

// Formulario: valida y abre el correo del usuario con el mensaje preparado
const form = document.getElementById("contact-form");
const note = document.getElementById("form-note");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  let ok = true;
  form.querySelectorAll("input,textarea").forEach((f) => {
    const bad = !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value));
    f.setAttribute("aria-invalid", String(bad));
    if (bad) ok = false;
  });
  if (!ok) { note.textContent = "Revisa los campos marcados."; return; }
  const d = new FormData(form);
  const body = `Nombre: ${d.get("nombre")}\nEmail: ${d.get("email")}\n\n${d.get("mensaje")}`;
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Solicitud de diagnóstico — GL Prime Group")}&body=${encodeURIComponent(body)}`;
  note.textContent = "Se abrirá tu correo para enviar la solicitud.";
});
