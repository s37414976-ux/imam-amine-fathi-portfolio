const $ = (s) => document.querySelector(s);
for (let i = 0; i < 230; i++)
  $("#stars").innerHTML +=
    '<circle fill="#ffebbc" cx="' +
    Math.random() * 1440 +
    '" cy="' +
    Math.random() * 550 +
    '" r="' +
    Math.random() * 1.7 +
    '" style="animation-delay:-' +
    Math.random() * 8 +
    's"/>';
for (let i = -8; i <= 8; i++)
  $("#ribs").innerHTML +=
    '<path stroke="#f8d287" opacity=".32" fill="none" d="M0 0C' +
    i * 5 +
    " 69 " +
    i * 24 +
    " 89 " +
    i * 17.7 +
    ' 199"/>';
const ids = ["about", "work", "videos", "articles", "contact"];
$("#halo").innerHTML = Array.from(
  { length: 16 },
  (_, k) => '<em style="transform:rotate(' + k * 5.625 + 'deg)"></em>',
).join("");

const toggle = $("#toggle"),
  narrow = matchMedia("(max-width:850px)");
function menu(open) {
  toggle.setAttribute("aria-expanded", open);
  toggle.setAttribute(
    "aria-label",
    {
      en: ["Open menu", "Close menu"],
      ar: ["فتح القائمة", "إغلاق القائمة"],
      it: ["Apri menu", "Chiudi menu"],
    }[document.documentElement.lang][Number(open)],
  );
}
toggle.onclick = () => menu(toggle.getAttribute("aria-expanded") !== "true");
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
    menu(false);
    toggle.focus();
  }
});
document.addEventListener("click", (e) => {
  if (!toggle.contains(e.target)) menu(false);
});
document.addEventListener("focusin", (e) => {
  if (!e.target.closest("nav,#toggle")) menu(false);
});
narrow.addEventListener("change", () => menu(false));
addEventListener("resize", track);
function track() {
  $("header").classList.toggle("compact", scrollY > 45);
  let current = ids
    .filter(
      (id) =>
        $("#" + id).getBoundingClientRect().top <
        Math.max(145, $("header").offsetHeight + 55),
    )
    .pop();
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 3)
    current = "contact";
  document.querySelectorAll("nav a").forEach((a) => {
    if (a.classList.toggle("active", a.hash === "#" + current))
      a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
}
addEventListener("scroll", track, { passive: true });
menu(false);
track();
const reduce = matchMedia("(prefers-reduced-motion: reduce)"),
  hero = $("main"),
  panels = ids.map((id) => $("#" + id));
const layers = ["stars", "lunar", "ridge", "towers", "domes"].map((id) =>
  $("#" + id),
);
const clamp = (x) => Math.max(0, Math.min(1, x)),
  unit = (x) => x.toFixed(2) + "px";
let pending = false;
function paint() {
  pending = false;
  const h = innerHeight,
    y = scrollY,
    small = innerWidth <= 850,
    factor = small ? 0.52 : 1;
  const bounds = panels.map((el) => el.getBoundingClientRect()),
    height = hero.offsetHeight;
  const end = document.documentElement.scrollHeight - h;
  $("header").style.setProperty("--progress", clamp(y / Math.max(1, end)));
  if (reduce.matches) {
    panels.forEach((el) => el.removeAttribute("style"));
    layers.forEach((el) => el.removeAttribute("style"));
    hero.removeAttribute("style");
    return;
  }
  const travel = Math.max(0, y - $("#home").offsetHeight * 0.62);
  if (travel < height + 120) {
    const t = clamp(travel / height),
      k = t * factor;
    const depth =
      (1 - Math.pow(1 - clamp(t / (small ? 0.82 : 0.64)), 2)) *
      (small ? 0.68 : 1);
    hero.style.cssText =
      "--turn:" +
      (t * 100 + depth * 28) +
      "deg;--arch:" +
      unit(k * 82 + depth * 72) +
      ";--title:" +
      unit(k * 28) +
      ";--zoom:" +
      (1 + depth * 0.095) +
      ";--angle:" +
      -t * 48 +
      "deg;--drift:" +
      unit(k * 100);
    layers.forEach(
      (el, j) =>
        (el.style.transform =
          "translate(" +
          unit([28, 48, 0, 0, 0][j] * depth) +
          "," +
          unit([-52, -108, 4, 22, 108][j] * depth) +
          ")"),
    );
  }
  bounds.forEach(({ top, height, bottom }, j) => {
    if (top > h + 120 || bottom < -100) return;
    const t = clamp((h - top) / (h + height)),
      enter = clamp((h - top) / Math.min(225, h * 0.28)),
      ease = 1 - (1 - enter) ** 3;
    const offset = (0.5 - t) * factor,
      sign =
        (j % 2 ? 1 : -1) * (document.documentElement.dir === "rtl" ? -1 : 1);
    panels[j].style.cssText =
      "--drift:" +
      unit(offset * -225) +
      ";--angle:" +
      offset * sign * 118 +
      "deg;--spread:" +
      ease +
      ";--reveal:" +
      (0.4 + ease * 0.6) +
      ";--lead:" +
      unit(offset * 33) +
      ";--side:" +
      unit(sign * (1 - ease) * 72 * factor) +
      ";--lift:" +
      unit((1 - ease) * 30) +
      ";--trail:" +
      unit((1 - ease) * 56 * factor - offset * 27);
  });
}
function schedule() {
  if (!pending) {
    pending = true;
    requestAnimationFrame(paint);
  }
}
addEventListener("scroll", schedule, { passive: true });
addEventListener("resize", schedule);
reduce.addEventListener("change", schedule);
new ResizeObserver(schedule).observe(document.body);
document.addEventListener("click", schedule);
paint();
document.querySelectorAll("aside a").forEach((link) => {
  link.addEventListener("click", () => {
    const section = document.querySelector("nav a.active");
    link.hash = section?.hash || "#home";
  });
});
