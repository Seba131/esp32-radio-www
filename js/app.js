/* ============================================================
   E-Radio ESP32 — logika strony
   (i18n, cząsteczki, efekt pisania, reveal, lightbox, itd.)
   ============================================================ */

// ---------- przełączanie języka ----------
const LANG_KEY = "eradio-lang";
function storageGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function storageSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
let currentLang = storageGet(LANG_KEY) || "pl";
if (!I18N[currentLang]) currentLang = "pl";

function applyLang(lang) {
  currentLang = lang;
  storageSet(LANG_KEY, lang);
  const dict = I18N[lang];

  document.documentElement.lang = lang;
  document.title = dict["meta.title"];

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (dict[key] !== undefined) el.textContent = dict[key];
  });
  document.querySelectorAll("[data-i18n-html]").forEach(el => {
    const key = el.getAttribute("data-i18n-html");
    if (dict[key] !== undefined) el.innerHTML = dict[key];
  });

  document.querySelectorAll(".lang-switch button").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.lang === lang);
  });

  restartTyping();
}

document.querySelectorAll(".lang-switch button").forEach(btn => {
  btn.addEventListener("click", () => applyLang(btn.dataset.lang));
});

// ---------- efekt pisania w hero ----------
let typingTimer = null;

function restartTyping() {
  const el = document.getElementById("typing");
  if (!el) return;
  clearTimeout(typingTimer);
  const phrases = I18N[currentLang]["hero.typing"];
  let pi = 0, ci = 0, deleting = false;

  function tick() {
    const phrase = phrases[pi];
    if (!deleting) {
      ci++;
      el.textContent = phrase.slice(0, ci);
      if (ci === phrase.length) {
        deleting = true;
        typingTimer = setTimeout(tick, 2000);
        return;
      }
      typingTimer = setTimeout(tick, 55);
    } else {
      ci--;
      el.textContent = phrase.slice(0, ci);
      if (ci === 0) {
        deleting = false;
        pi = (pi + 1) % phrases.length;
      }
      typingTimer = setTimeout(tick, 28);
    }
  }
  el.textContent = "";
  tick();
}

// ---------- cząsteczki w hero (sieć węzłów) ----------
(function particles() {
  const canvas = document.getElementById("particles");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let W, H, pts = [];
  const N = window.innerWidth < 700 ? 34 : 70;

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  window.addEventListener("resize", resize);
  resize();

  for (let i = 0; i < N; i++) {
    pts.push({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
      r: Math.random() * 1.6 + .6
    });
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,229,255,.55)";
      ctx.fill();
    }
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
        const d = Math.hypot(dx, dy);
        if (d < 130) {
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.strokeStyle = `rgba(0,229,255,${(1 - d / 130) * .18})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(frame);
  }
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) frame();
})();

// ---------- korektor (losowe opóźnienia słupków) ----------
document.querySelectorAll(".equalizer span").forEach(bar => {
  bar.style.animationDuration = (0.5 + Math.random() * 0.7).toFixed(2) + "s";
  bar.style.animationDelay = (-Math.random()).toFixed(2) + "s";
});

// ---------- animacje wejścia (reveal) ----------
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add("visible");
      io.unobserve(e.target);
    }
  });
}, { threshold: .12 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

// ---------- animowane liczniki w hero ----------
const statsObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    statsObserver.unobserve(entry.target);
    entry.target.querySelectorAll(".stat-num").forEach(el => {
      const target = parseInt(el.dataset.count, 10);
      const dur = 1200, t0 = performance.now();
      function step(t) {
        const p = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  });
}, { threshold: .4 });
const heroStats = document.querySelector(".hero-stats");
if (heroStats) statsObserver.observe(heroStats);

// ---------- nagłówek / pasek postępu / do góry ----------
const header = document.getElementById("siteHeader");
const progress = document.getElementById("scrollProgress");
const backTop = document.getElementById("backTop");

window.addEventListener("scroll", () => {
  const y = window.scrollY;
  header.classList.toggle("scrolled", y > 30);
  backTop.classList.toggle("show", y > 600);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
}, { passive: true });

backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// ---------- menu mobilne ----------
const navToggle = document.getElementById("navToggle");
const mainNav = document.getElementById("mainNav");
navToggle.addEventListener("click", () => mainNav.classList.toggle("open"));
mainNav.querySelectorAll("a").forEach(a =>
  a.addEventListener("click", () => mainNav.classList.remove("open"))
);

// ---------- lightbox galerii ----------
const lightbox = document.getElementById("lightbox");
const lbImg = lightbox.querySelector("img");
const lbCaption = lightbox.querySelector(".lb-caption");
const items = Array.from(document.querySelectorAll(".g-item"));
let lbIndex = 0;

function openLightbox(i) {
  lbIndex = (i + items.length) % items.length;
  const fig = items[lbIndex];
  lbImg.src = fig.querySelector("img").src;
  lbImg.alt = fig.querySelector("img").alt;
  const capKey = fig.dataset.capKey;
  lbCaption.textContent = (I18N[currentLang][capKey]) || "";
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

items.forEach((fig, i) => fig.addEventListener("click", () => openLightbox(i)));
lightbox.querySelector(".lb-close").addEventListener("click", closeLightbox);
lightbox.querySelector(".lb-prev").addEventListener("click", e => { e.stopPropagation(); openLightbox(lbIndex - 1); });
lightbox.querySelector(".lb-next").addEventListener("click", e => { e.stopPropagation(); openLightbox(lbIndex + 1); });
lightbox.addEventListener("click", e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", e => {
  if (!lightbox.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") openLightbox(lbIndex - 1);
  if (e.key === "ArrowRight") openLightbox(lbIndex + 1);
});

// ---------- start ----------
applyLang(currentLang);
