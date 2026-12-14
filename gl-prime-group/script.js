/* =========================================================
   CONFIGURACIÓN — completa con tus datos reales.
   Los enlaces vacíos se ocultan automáticamente.
   ========================================================= */
const CONFIG = {
  email: "TU_EMAIL@dominio.com",
  whatsapp: "",        // solo números con código de país, ej: "5491122334455"
  instagram: "",       // URL completa, ej: "https://instagram.com/glprimegroup"
  tiktok: "",
  linkedin: "",
};

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- Enlaces de contacto y redes ---------- */
const subject = encodeURIComponent("Quiero trabajar con GL Prime Group");
$$('[data-contact="email"]').forEach((a) => {
  a.href = `mailto:${CONFIG.email}?subject=${subject}`;
  if (a.hasAttribute("data-show-email")) a.textContent = CONFIG.email;
});
$$('[data-contact="whatsapp"]').forEach((a) => {
  if (!CONFIG.whatsapp) return a.remove();
  a.href = `https://wa.me/${CONFIG.whatsapp}?text=${subject}`;
  a.target = "_blank"; a.rel = "noopener";
});
$$("[data-social]").forEach((a) => {
  const url = CONFIG[a.dataset.social];
  if (!url) return a.remove();
  a.href = url; a.target = "_blank"; a.rel = "noopener";
});
$$("nav[aria-label='Redes']").forEach((n) => { if (!n.querySelector("a")) n.remove(); });
$("#year").textContent = new Date().getFullYear();

/* ---------- Scroll suave (Lenis) ---------- */
let lenis = null;
if (!reduce && window.Lenis) {
  lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}
const headerH = () => $("#hdr .hdr__bar").offsetHeight;
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.getAttribute("href") === "#") return;
  const target = $(a.getAttribute("href"));
  if (!target) return;
  e.preventDefault();
  closeMenu();
  const offset = target.id === "inicio" ? 0 : -headerH() + 1;
  if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
  else window.scrollTo({ top: target.getBoundingClientRect().top + scrollY + offset, behavior: reduce ? "auto" : "smooth" });
  history.replaceState(null, "", a.getAttribute("href"));
});

/* ---------- Menú ---------- */
const hdr = $("#hdr"), menuBtn = $("#menu-btn"), menuLabel = $(".menu-btn__label");
function setMenu(open) {
  hdr.classList.toggle("menu-open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuLabel.textContent = open ? "Cerrar" : "Menú";
}
function closeMenu() { setMenu(false); }
menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

/* ---------- Titulares letra por letra ---------- */
function splitText(el) {
  el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
  let i = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return frag.append(" ");
          const w = document.createElement("span");
          w.className = "w"; w.setAttribute("aria-hidden", "true");
          [...part].forEach((ch) => {
            const c = document.createElement("span");
            c.className = "c"; c.textContent = ch; c.style.setProperty("--i", i++);
            w.append(c);
          });
          frag.append(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) walk(child);
    });
  };
  walk(el);
}
$$("[data-split]").forEach(splitText);

/* ---------- Aparición al entrar en pantalla + contadores ---------- */
function countUp(el) {
  const end = +el.dataset.count, t0 = performance.now(), dur = 1600;
  const step = (t) => {
    const p = clamp((t - t0) / dur, 0, 1);
    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  reduce ? (el.textContent = end) : requestAnimationFrame(step);
}
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add("in");
    if (en.target.dataset.count) countUp(en.target);
    io.unobserve(en.target);
  });
}, { threshold: 0.2, rootMargin: "0px 0px -6% 0px" });
$$("[data-split], .reveal, [data-count]").forEach((el) => io.observe(el));
// El hero se anima al cargar
requestAnimationFrame(() => $(".hero__title").classList.add("in"));

/* ---------- FAQ con apertura animada ---------- */
$$(".faq details").forEach((d) => {
  d.querySelector("summary").addEventListener("click", (e) => {
    e.preventDefault();
    if (d.open) {
      d.classList.remove("is-open");
      setTimeout(() => { if (!d.classList.contains("is-open")) d.open = false; }, reduce ? 0 : 480);
    } else {
      d.open = true;
      requestAnimationFrame(() => d.classList.add("is-open"));
    }
  });
});

/* ---------- Animaciones ligadas al scroll ---------- */
const heroContent = $(".hero__content"), heroBg = $(".hero__bg");
const pin = $("#work-pin"), slides = $$("#work-stage .slide");
const info = $(".work__info"), wCat = $("#work-cat"), wTitle = $("#work-title"), wTags = $("#work-tags"), wI = $("#work-i"), wBar = $("#work-bar");
const stacks = $$(".stack").map((s) => $$(".scard", s));
stacks.forEach((cards) => cards.forEach((c, i) => c.style.setProperty("--i", i)));
const navLinks = $$(".menu a");
const sections = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);
let current = -1;

function setSlide(i) {
  if (i === current) return;
  current = i;
  const s = slides[i];
  info.classList.add("swap");
  setTimeout(() => {
    wCat.innerHTML = s.dataset.cat;
    wTitle.innerHTML = s.dataset.title;
    wTags.textContent = s.dataset.tags;
    wI.textContent = String(i + 1).padStart(2, "0");
    info.classList.remove("swap");
  }, reduce ? 0 : 220);
}

function update() {
  const vh = innerHeight, y = scrollY;

  // Hero: el contenido sube y se desvanece, el fondo hace parallax
  if (!reduce && y < vh * 1.2) {
    const p = y / vh;
    heroContent.style.transform = `translate3d(0,${p * -110}px,0)`;
    heroContent.style.opacity = clamp(1 - p * 1.15, 0, 1);
    heroBg.style.transform = `translate3d(0,${p * 90}px,0) scale(${1 + p * 0.08})`;
  }

  // Galería de sectores fijada al scroll
  const r = pin.getBoundingClientRect();
  const n = slides.length;
  const prog = clamp(-r.top / (r.height - vh), 0, 1);
  const p = prog * (n - 1);
  slides.forEach((s, k) => {
    const d = k - p, a = Math.abs(d);
    const x = d > 0 ? d * 16 : d * 8, yy = d * 74, rot = d * -5, sc = 1 - Math.min(a, 2) * 0.1;
    s.style.transform = `translate3d(${x}%,${yy}%,0) rotate(${rot}deg) scale(${sc})`;
    s.style.opacity = a > 1.8 ? 0 : clamp(1 - a * 0.42, 0, 1);
    s.style.zIndex = 100 - Math.round(a * 10);
    s.style.filter = `brightness(${clamp(1 - a * 0.4, 0.4, 1)})`;
  });
  wBar.style.transform = `scaleX(${prog})`;
  setSlide(Math.round(p));

  // Tarjetas apiladas: la anterior se encoge cuando la siguiente la cubre
  stacks.forEach((cards) => {
    cards.forEach((c, k) => {
      const next = cards[k + 1];
      if (!next) return;
      const cr = c.getBoundingClientRect(), nr = next.getBoundingClientRect();
      const q = clamp(1 - (nr.top - cr.top) / cr.height, 0, 1);
      c.style.transform = reduce ? "" : `scale(${1 - q * 0.06})`;
      c.style.filter = reduce ? "" : `brightness(${1 - q * 0.35})`;
    });
  });

  // Enlace activo del menú
  const line = vh * 0.35;
  let active = 0;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) active = i; });
  navLinks.forEach((a, i) => a.classList.toggle("is-current", i === active));
}

let ticking = false;
const onScroll = () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { update(); ticking = false; });
};
if (lenis) lenis.on("scroll", onScroll);
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);
update();

/* ---------- Newsletter (abre el email con la solicitud) ---------- */
$("#news").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("#news-email"), msg = $("#news-msg");
  const ok = /^\S+@\S+\.\S+$/.test(input.value.trim());
  input.setAttribute("aria-invalid", String(!ok));
  if (!ok) { msg.textContent = "Escribe un email válido."; return; }
  location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent("Suscripción a la newsletter")}&body=${encodeURIComponent("Quiero recibir la newsletter en: " + input.value.trim())}`;
  msg.textContent = "¡Gracias! Se abrirá tu email para confirmar.";
  input.value = "";
});
