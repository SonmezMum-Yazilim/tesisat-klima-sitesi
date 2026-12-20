/* ==========================================================
   Mavi Usta — etkileşimler
   Telefon ve WhatsApp numarasını buradan değiştirin.
   ========================================================== */
const PHONE_DISPLAY = "0532 765 43 21";
const PHONE_TEL = "+905327654321";       // tel: linki için
const WHATSAPP_NUMBER = "905327654321";  // + olmadan

/* Normal servis saatleri (0 = Pazar). null = sadece acil */
const HOURS = {
  0: null,
  1: ["08:00", "20:00"], 2: ["08:00", "20:00"], 3: ["08:00", "20:00"],
  4: ["08:00", "20:00"], 5: ["08:00", "20:00"], 6: ["09:00", "18:00"],
};

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* ---------- Telefon & WhatsApp linkleri ---------- */
$$(".js-tel").forEach((a) => (a.href = `tel:${PHONE_TEL}`));
$$(".js-phone").forEach((el) => (el.textContent = PHONE_DISPLAY));
$$(".js-wa").forEach((a) => {
  a.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(a.dataset.msg || "Merhaba, servis talebim var.")}`;
  a.target = "_blank";
  a.rel = "noopener";
});

/* ---------- Header gölgesi ---------- */
const header = $("#header");
const onScroll = () => header.classList.toggle("is-scrolled", scrollY > 50);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- Mobil menü ---------- */
const burger = $("#burger");
const nav = $("#nav");
const setNav = (open) => {
  document.documentElement.style.setProperty("--hdr", `${header.getBoundingClientRect().bottom}px`);
  nav.classList.toggle("is-open", open);
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
  document.body.style.overflow = open ? "hidden" : "";
};
burger.addEventListener("click", () => setNav(!nav.classList.contains("is-open")));
$$("a", nav).forEach((a) => a.addEventListener("click", () => setNav(false)));

/* ---------- Görünce belir ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("is-in");
    setTimeout(() => (e.target.style.transitionDelay = ""), 1300);
    io.unobserve(e.target);
  });
}, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
$$(".reveal").forEach((el) => {
  const sibs = $$(":scope > .reveal", el.parentElement);
  el.style.transitionDelay = `${Math.min(sibs.indexOf(el), 6) * 70}ms`;
  io.observe(el);
});

/* ---------- Sahadaki ekip sayısı (görsel canlılık) ---------- */
(function liveTeams() {
  const el = $("#liveTeams");
  const h = new Date().getHours();
  const base = h >= 8 && h < 20 ? 7 : 3;
  const tick = () => (el.textContent = base + Math.floor(Math.random() * 3));
  tick();
  setInterval(tick, 45000);
})();

/* ---------- Bölge kontrolü ---------- */
const norm = (s) => s.toLocaleLowerCase("tr-TR")
  .replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u")
  .replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c").trim();
const areas = $$(".area");
const input = $("#areaInput");
const result = $("#areaResult");
input.addEventListener("input", () => {
  const q = norm(input.value);
  result.className = "area-check__result";
  if (!q) {
    areas.forEach((a) => a.classList.remove("is-match", "is-dim"));
    result.textContent = "";
    return;
  }
  const matches = areas.filter((a) => norm($("b", a).textContent).includes(q));
  areas.forEach((a) => {
    a.classList.toggle("is-match", matches.includes(a));
    a.classList.toggle("is-dim", !matches.includes(a));
  });
  if (matches.length) {
    const a = matches[0];
    result.classList.add("ok");
    result.textContent = `✓ Evet, ${$("b", a).textContent} bölgesine yaklaşık ${a.dataset.eta} dakikada geliyoruz!`;
  } else if (q.length >= 3) {
    result.classList.add("ask");
    result.innerHTML = `Bu bölge için de büyük ihtimalle geliyoruz. <a class="js-tel" href="tel:${PHONE_TEL}">Arayıp sorun →</a>`;
  } else {
    result.textContent = "";
  }
});

/* ---------- Şu anki durum & bugün ---------- */
(function status() {
  const now = new Date();
  const day = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();
  const toMin = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  const row = $(`#hoursTable tr[data-day="${day}"]`);
  if (row) row.classList.add("is-today");
  const el = $("#nowStatus");
  const txt = $("span", el);
  const t = HOURS[day];
  if (t && mins >= toMin(t[0]) && mins < toMin(t[1])) {
    txt.textContent = `Şu an açığız · Normal servis ${t[1]}'e kadar`;
  } else {
    el.classList.add("is-emergency");
    txt.textContent = "Mesai dışı · 7/24 acil hattımız açık";
  }
})();

$("#year").textContent = new Date().getFullYear();
