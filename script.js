const root = document.documentElement;
const $ = (s, el = document) => el.querySelector(s);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inline = (s) =>
  esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

/* ---------- toast + bananas (shared with terminal.js) ---------- */

const toastEl = $("#toast");
let toastTimer;
function toast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1800);
}

function bananas(n = 24) {
  if (reduceMotion.matches) return;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < n; i++) {
    const b = document.createElement("span");
    b.className = "banana";
    b.style.left = Math.random() * 96 + "vw";
    b.style.setProperty("--d", 1.6 + Math.random() * 1.6 + "s");
    b.style.setProperty("--r", (Math.random() > 0.5 ? 1 : -1) * (90 + Math.random() * 270) + "deg");
    b.style.animationDelay = Math.random() * 0.6 + "s";
    b.innerHTML = PX.svg(i % 7 === 0 ? "heart" : "banana", 24);
    frag.appendChild(b);
    setTimeout(() => b.remove(), 4000);
  }
  document.body.appendChild(frag);
}

function toggleArcade() {
  const on = root.hasAttribute("data-arcade");
  if (on) root.removeAttribute("data-arcade");
  else root.setAttribute("data-arcade", "");
  toast(on ? "arcade mode off" : "arcade mode on. ↑↑↓↓←→←→BA");
  bananas(on ? 0 : 30);
}

window.SITE = { toast, bananas, toggleArcade, esc, inline };

/* ---------- theme ---------- */

const themeToggle = $("#themeToggle");
function paintThemeIcon() {
  const light = root.getAttribute("data-theme") === "light";
  const use = themeToggle && $("use", themeToggle);
  if (use) use.setAttribute("href", use.getAttribute("href").replace(/#i-.*/, light ? "#i-sun" : "#i-moon"));
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.content = light ? "#f6efe1" : "#14110e";
}
function setTheme(t) {
  root.setAttribute("data-theme", t);
  try { localStorage.setItem("theme", t); } catch (e) {}
  paintThemeIcon();
}
window.SITE.setTheme = setTheme;
paintThemeIcon();
if (themeToggle) themeToggle.addEventListener("click", () => setTheme(root.getAttribute("data-theme") === "light" ? "dark" : "light"));

/* ---------- mobile nav ---------- */

const menuToggle = $("#menuToggle");
const mobileMenu = $("#mobileMenu");
function setMenu(open) {
  mobileMenu.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  const use = $("use", menuToggle);
  if (use) use.setAttribute("href", use.getAttribute("href").replace(/#i-.*/, open ? "#i-close" : "#i-menu"));
}
if (menuToggle) {
  menuToggle.addEventListener("click", () => setMenu(!mobileMenu.classList.contains("open")));
  mobileMenu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  matchMedia("(min-width: 801px)").addEventListener("change", (e) => e.matches && setMenu(false));
}

/* ---------- copy buttons ---------- */

document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-copy]");
  if (!btn) return;
  const text = btn.dataset.copy;
  const done = () => toast("copied: " + text);
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, () => toast("couldn't copy. select it by hand"));
  else {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); done(); } catch (err) { toast("couldn't copy. select it by hand"); }
    ta.remove();
  }
});

/* ---------- scroll trail: a monkey rides the progress bar ---------- */

const trail = $(".trail");
const monkey = $("#trailMonkey");
if (trail) {
  let ticking = false, stopTimer;
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    trail.style.setProperty("--p", p.toFixed(4));
    ticking = false;
  };
  addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
    if (monkey) {
      monkey.classList.add("moving");
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() => monkey.classList.remove("moving"), 160);
    }
  }, { passive: true });
  addEventListener("resize", update);
  update();
  if (monkey) monkey.addEventListener("click", () => { toast("ooh ooh!"); bananas(18); });
}

/* ---------- konami ---------- */

const KONAMI = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
let kpos = 0;
addEventListener("keydown", (e) => {
  if (/input|textarea/i.test(e.target.tagName)) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  kpos = k === KONAMI[kpos] ? kpos + 1 : k === KONAMI[0] ? 1 : 0;
  if (kpos === KONAMI.length) { kpos = 0; toggleArcade(); }
});

/* ---------- reveal on scroll ---------- */

function reveal() {
  const els = [...document.querySelectorAll(".reveal")];
  if (!("IntersectionObserver" in window) || reduceMotion.matches) return els.forEach((e) => e.classList.add("in"));
  const io = new IntersectionObserver((rs) => rs.forEach((r) => {
    if (r.isIntersecting) { r.target.classList.add("in"); io.unobserve(r.target); }
  }), { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
  els.forEach((e) => io.observe(e));
}
reveal();

/* ---------- shared bits for projects ---------- */

const linkIcon = { live: "globe", source: "github", demo: "zap" };

// Screenshot well. The canvas overlay is what makes the image "resolve".
function mediaWell(p) {
  const { demo, poster } = p.media;
  const src = poster || demo;
  const cap = p.media.caption ? `<p class="well-cap">${esc(p.media.caption)}</p>` : "";
  return `<div class="well">
    <img class="well-img" src="${src}" alt="${esc(p.title)} screenshot" loading="lazy" decoding="async" />
  </div>${cap}`;
}

// Pixelated to sharp in four steps (~0.4s). Pure decoration, skipped for reduced motion.
function resolveWell(well) {
  const img = $(".well-img", well);
  if (!img || well.dataset.resolved || reduceMotion.matches) return;
  well.dataset.resolved = "1";
  const run = () => {
    const W = well.clientWidth, H = well.clientHeight;
    if (!W || !H || !img.naturalWidth) return;
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    well.appendChild(cv);
    const ctx = cv.getContext("2d");
    const s = Math.max(W / img.naturalWidth, H / img.naturalHeight); // object-fit: cover, top-left
    const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
    const small = document.createElement("canvas");
    const sctx = small.getContext("2d");
    const frames = [28, 14, 7, 3];
    let i = 0;
    const draw = () => {
      if (i >= frames.length) return cv.remove();
      const f = frames[i++];
      small.width = Math.max(1, Math.ceil(W / f)); small.height = Math.max(1, Math.ceil(H / f));
      sctx.imageSmoothingEnabled = true;
      sctx.drawImage(img, 0, 0, dw / f, dh / f);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(small, 0, 0, small.width, small.height, 0, 0, small.width * f, small.height * f);
      setTimeout(draw, 110);
    };
    draw();
  };
  img.complete ? run() : img.addEventListener("load", run, { once: true });
}

function resolveOnView(scope) {
  const wells = [...scope.querySelectorAll(".well")];
  if (!("IntersectionObserver" in window) || reduceMotion.matches) return;
  const io = new IntersectionObserver((rs) => rs.forEach((r) => {
    if (r.isIntersecting) { resolveWell(r.target); io.unobserve(r.target); }
  }), { threshold: 0.35 });
  wells.forEach((w) => io.observe(w));
}

function linkRow(p) {
  const badges = p.links
    .map((l) => `<a class="badge badge-${l.kind}" href="${l.href}" target="_blank" rel="noopener noreferrer">${PX.ico(linkIcon[l.kind])}${esc(l.label)}</a>`)
    .join("");
  const closed = p.links.length ? "" : `<span class="badge badge-closed">${PX.ico("lock")}private · demo only</span>`;
  return badges + closed;
}

/* ---------- "now" card ---------- */

const nowCard = $("#nowCard");
if (nowCard) {
  fetch("profile.json").then((r) => r.json()).then((pr) => {
    if (!pr.now || !pr.now.text) return;
    $("#nowText").textContent = pr.now.text;
    $("#nowDate").textContent = pr.now.updated ? "· " + pr.now.updated : "";
    nowCard.hidden = false;
  }).catch(() => {});
}

/* ---------- project index (home) ---------- */

const indexEl = $("#projectIndex");

if (indexEl) {
  fetch("projects.json")
    .then((r) => r.json())
    .then((projects) => {
      indexEl.innerHTML = projects.map((p) => `
        <article class="entry">
          <a class="entry-media" href="project.html?p=${p.slug}" aria-label="${esc(p.title)} case study">${mediaWell(p)}</a>
          <div class="entry-body">
            <p class="entry-id">${PX.svg(p.slug, 32)}<span>${p.slug}</span><span class="entry-role">${p.role}</span></p>
            <h3 class="entry-title"><a href="project.html?p=${p.slug}">${esc(p.title)}</a></h3>
            <p class="entry-line">${esc(p.one_liner)}</p>
            <p class="entry-note">${esc(p.note)}</p>
            <p class="spec">${p.spec.map(esc).join(" <span>·</span> ")}</p>
            <p class="stack-row">${p.stack.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</p>
            <p class="entry-links">
              ${linkRow(p)}
              <a class="badge badge-read" href="project.html?p=${p.slug}">Read the case study ${PX.ico("arrow-right")}</a>
            </p>
          </div>
        </article>`).join("");
      resolveOnView(indexEl);
    })
    .catch(() => {
      indexEl.innerHTML = `<p class="load-error">Couldn't load projects. <a href="https://github.com/PrathamBhavsar">Browse GitHub instead</a>.</p>`;
    });
}

/* ---------- case study page ---------- */

const studyEl = $("#study");

if (studyEl) {
  const slug = new URLSearchParams(location.search).get("p") || "";
  const safe = /^[a-z0-9-]+$/.test(slug);

  Promise.all([
    fetch("projects.json").then((r) => r.json()),
    safe ? fetch(`content/${slug}.md`).then((r) => (r.ok ? r.text() : Promise.reject())) : Promise.reject(),
  ])
    .then(([projects, md]) => {
      const idx = projects.findIndex((x) => x.slug === slug);
      if (idx < 0) throw new Error("unknown project");
      const p = projects[idx];
      document.title = `${p.title} · Pratham Bhavsar`;
      const rendered = renderMd(md);
      const mins = Math.max(1, Math.round(md.split(/\s+/).length / 200));
      studyEl.innerHTML = `
        <div class="study-head">${PX.svg(p.slug, 64)}<p class="entry-id"><span>${p.slug}</span><span class="entry-role">${p.role}</span><span class="read-time">${mins} min read</span></p></div>
        <h1 class="study-title">${esc(p.title)}</h1>
        <p class="study-line">${esc(p.one_liner)}</p>
        <div class="study-cols">
          <aside class="study-rail">
            ${mediaWell(p)}
            <dl class="rail-meta">
              <dt>Scope</dt><dd>${p.spec.map(esc).join("<br>")}</dd>
              <dt>Stack</dt><dd>${p.stack.map(esc).join("<br>")}</dd>
              <dt>On this page</dt><dd>${rendered.toc.map((t) => `<a href="#${t.id}">${esc(t.text)}</a>`).join("")}</dd>
            </dl>
            <p class="entry-links">${linkRow(p)}</p>
          </aside>
          <div class="prose">${rendered.html}</div>
        </div>`;
      const n = projects.length, prev = projects[(idx + n - 1) % n], next = projects[(idx + 1) % n];
      const nav = $("#studyNav");
      if (nav) nav.innerHTML = `
        <a class="prev" href="project.html?p=${prev.slug}"><small>← previous</small><strong>${esc(prev.title)}</strong></a>
        <a class="next" href="project.html?p=${next.slug}"><small>next →</small><strong>${esc(next.title)}</strong></a>`;
      resolveOnView(studyEl);
    })
    .catch(() => {
      studyEl.innerHTML = `<h1 class="study-title">Not found</h1>
        <p class="study-line">No case study for <code>${esc(slug)}</code>.</p>
        <p class="entry-links"><a class="badge badge-read" href="index.html#projects">All projects ${PX.ico("arrow-right")}</a></p>`;
    });
}

// Minimal renderer for the subset the case studies use:
// ## heading, paragraph, - bullet, 1. item, **bold**, `code`.
function renderMd(md) {
  const toc = [];
  let picks = false;
  const html = md.trim().split(/\n{2,}/).map((block) => {
    const lines = block.split("\n");
    if (/^## /.test(block)) {
      const text = block.slice(3).trim();
      const id = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      toc.push({ id, text });
      picks = /defend|rules/i.test(text);
      return `<h2 id="${id}">${inline(text)}</h2>`;
    }
    if (lines.every((l) => /^- /.test(l)))
      return `<ul${picks ? ' class="picks"' : ""}>${lines.map((l) => `<li>${inline(l.slice(2))}</li>`).join("")}</ul>`;
    if (lines.every((l) => /^\d+\. /.test(l)))
      return `<ol>${lines.map((l) => `<li>${inline(l.replace(/^\d+\.\s/, ""))}</li>`).join("")}</ol>`;
    return `<p>${inline(block.replace(/\n/g, " "))}</p>`;
  }).join("");
  return { html, toc };
}
