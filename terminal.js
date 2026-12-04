/* A small in-page terminal. Same idea as the real one at ssh.prathambhavsar.in,
   reading the same profile.json / projects.json. Open with ` or the terminal button. */
(function () {
  const base = (window.PX && PX.base) || "";
  let data = null, loading = null;
  const history = [];
  let hpos = 0, opener = null;

  const el = document.createElement("div");
  el.className = "term";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-label", "Terminal");
  el.innerHTML = `
    <div class="term-panel">
      <div class="term-bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><b>visitor@prathambhavsar.in: ~</b>
        <button class="icon-btn" type="button" data-close aria-label="Close terminal">${PX.ico("close")}</button></div>
      <div class="term-out" aria-live="polite"></div>
      <div class="term-chips"></div>
      <form class="term-form" autocomplete="off">
        <label for="termInput">$</label>
        <input id="termInput" type="text" spellcheck="false" autocapitalize="none" autocorrect="off" enterkeyhint="go" aria-label="Type a command" />
      </form>
    </div>`;
  document.body.appendChild(el);

  const out = el.querySelector(".term-out");
  const input = el.querySelector("input");
  const chips = el.querySelector(".term-chips");
  ["help", "ls", "about", "contact", "theme"].forEach((c) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = c;
    b.addEventListener("click", () => { run(c); input.focus({ preventScroll: true }); });
    chips.appendChild(b);
  });

  function line(text, cls) {
    const d = document.createElement("div");
    d.className = "ln" + (cls ? " " + cls : "");
    d.textContent = text;
    out.appendChild(d);
    return d;
  }
  function link(label, href, newTab) {
    const d = document.createElement("div");
    d.className = "ln";
    const a = document.createElement("a");
    a.textContent = label; a.href = href;
    if (newTab) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    d.appendChild(a);
    out.appendChild(d);
  }
  const bottom = () => { out.scrollTop = out.scrollHeight; };

  function load() {
    if (data) return Promise.resolve(data);
    return (loading = loading || Promise.all([
      fetch(base + "profile.json").then((r) => r.json()),
      fetch(base + "projects.json").then((r) => r.json()),
    ]).then(([profile, projects]) => (data = { profile, projects })));
  }

  const find = (slug) => data.projects.find((p) => p.slug === (slug || "").toLowerCase() || p.title.toLowerCase() === (slug || "").toLowerCase());

  const COMMANDS = {
    help() {
      line("things you can type:", "dim");
      [
        ["about", "who I am, short"],
        ["ls", "list the projects"],
        ["cat <name>", "details on one, e.g. cat kestrel"],
        ["open <name>", "open its case study"],
        ["work", "where I've worked"],
        ["skills", "what I reach for"],
        ["contact", "email and links"],
        ["theme [dark|light]", "switch theme"],
        ["ssh", "the real terminal version"],
        ["clear / exit", ""],
      ].forEach(([c, d]) => line("  " + c.padEnd(20) + d));
      line("there are a few hidden ones too.", "dim");
    },
    whoami() { line(`${data.profile.name}, ${data.profile.tagline}. ${data.profile.location}.`); },
    about() { data.profile.about.forEach((p, i) => { if (i) line(""); line(p); }); },
    ls() {
      data.projects.forEach((p) => line(p.slug.padEnd(12) + trim(p.one_liner, 52)));
      line("");
      line("try: cat <name>   or   open <name>", "dim");
    },
    cat(args) {
      const p = find(args[0]);
      if (!args[0]) return line("cat: which one? try ls", "dim");
      if (!p) return line(`cat: ${args[0]}: no such project`, "dim");
      line(p.title + "  (" + p.role + ")", "hi");
      line(p.one_liner);
      line("");
      line(p.note, "dim");
      line("");
      line(p.spec.join("  ·  "));
      line("stack: " + p.stack.join(", "));
      line("");
      line(p.links.length ? "" : "private repo. the case study has the details.", "dim");
      link("→ read the case study", base + "project.html?p=" + p.slug);
      p.links.forEach((l) => link("→ " + l.label + " (" + l.kind + ")", l.href, true));
    },
    open(args) {
      const t = (args[0] || "").toLowerCase();
      const ext = { github: "https://github.com/PrathamBhavsar", linkedin: "https://www.linkedin.com/in/pratham-bhavsar/", email: "mailto:" + data.profile.email };
      if (ext[t]) { line("opening " + t + "…", "ok"); return window.open(ext[t], t === "email" ? "_self" : "_blank", "noopener"); }
      const p = find(t);
      if (!p) return line(t ? `open: ${t}: not found. try ls` : "open: what? try ls", "dim");
      line("opening " + p.title + "…", "ok");
      setTimeout(() => (location.href = base + "project.html?p=" + p.slug), 250);
    },
    work() {
      data.profile.experience.forEach((e) => { line(`${e.when.padEnd(18)} ${e.org}`, "hi"); line("  " + e.role, "dim"); });
    },
    skills() { line(data.profile.skills.join("  ·  ")); },
    contact() {
      line(data.profile.email, "hi");
      line(data.profile.location, "dim");
      data.profile.links.forEach((l) => link(l.label + " → " + l.url.replace(/^https?:\/\//, ""), l.url, true));
    },
    ssh() { line("ssh ssh.prathambhavsar.in", "hi"); line("that's the same site, in a real terminal. copied to your clipboard.", "dim"); copy("ssh ssh.prathambhavsar.in"); },
    theme(args) {
      const t = args[0] === "light" || args[0] === "dark" ? args[0] : document.documentElement.dataset.theme === "light" ? "dark" : "light";
      SITE.setTheme(t); line("theme: " + t, "ok");
    },
    arcade() { SITE.toggleArcade(); line("↑↑↓↓←→←→BA also works.", "dim"); },
    banana() { SITE.bananas(26); line("ooh ooh ah ah", "ok"); },
    monkey() { COMMANDS.banana(); },
    coffee() { line("brewing…"); line("done. 0 bugs fixed, 2 introduced.", "dim"); },
    date() { line(new Date().toString()); },
    echo(args) { line(args.join(" ")); },
    sudo(args) {
      if (args.join(" ") === "hire-me") { line("[sudo] password for visitor: ********"); line("visitor is not in the sudoers file, but I do read email:", "dim"); line(data.profile.email, "hi"); }
      else line("visitor is not in the sudoers file. This incident will be reported.", "dim");
    },
    rm() { line("nice try. everything here is read-only and in git.", "dim"); },
    vim() { line("you can leave any time. :q!", "dim"); },
    clear() { out.innerHTML = ""; },
    exit() { close(); },
  };
  COMMANDS.projects = COMMANDS.ls;
  COMMANDS.exp = COMMANDS.work;
  COMMANDS.experience = COMMANDS.work;
  COMMANDS.quit = COMMANDS.exit;

  const trim = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).catch(() => {});
  }

  function run(raw) {
    const cmd = raw.trim();
    const d = line(cmd, "cmd");
    if (!cmd) return d.remove();
    history.push(cmd); hpos = history.length;
    const [name, ...args] = cmd.split(/\s+/);
    load().then(() => {
      const fn = COMMANDS[name.toLowerCase()];
      if (fn) fn(args);
      else line(`command not found: ${name}. try help`, "dim");
      bottom();
    }).catch(() => { line("couldn't load the data. refresh and retry.", "dim"); bottom(); });
  }

  function complete() {
    const v = input.value, parts = v.split(/\s+/);
    if (parts.length === 1) {
      const m = Object.keys(COMMANDS).filter((c) => c.startsWith(parts[0]));
      if (m.length === 1) input.value = m[0] + " ";
    } else if (data && ["cat", "open"].includes(parts[0])) {
      const m = data.projects.map((p) => p.slug).filter((s) => s.startsWith(parts[1]));
      if (m.length === 1) input.value = parts[0] + " " + m[0];
    }
  }

  el.querySelector("form").addEventListener("submit", (e) => { e.preventDefault(); const v = input.value; input.value = ""; run(v); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Tab") { e.preventDefault(); complete(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); if (hpos > 0) input.value = history[--hpos]; }
    else if (e.key === "ArrowDown") { e.preventDefault(); input.value = hpos < history.length - 1 ? history[++hpos] : ((hpos = history.length), ""); }
    else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); COMMANDS.clear(); }
  });

  /* open / close */
  function open() {
    if (el.classList.contains("open")) return;
    opener = document.activeElement;
    el.classList.add("open");
    document.documentElement.style.overflow = "hidden";
    load().then(() => {
      if (!out.children.length) {
        line("pratham@site — a small terminal. type help, or tap a button below.", "dim");
        line("");
      }
    });
    setTimeout(() => input.focus({ preventScroll: true }), 30);
  }
  function close() {
    el.classList.remove("open");
    input.blur();
    document.documentElement.style.overflow = "";
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  }
  window.SITE.openTerminal = open;

  el.addEventListener("click", (e) => { if (e.target === el || e.target.closest("[data-close]")) close(); });
  el.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const f = [...el.querySelectorAll("button, input")].filter((x) => x.offsetParent !== null);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && el.classList.contains("open")) return close();
    if ((e.key === "`" || e.key === "~") && !e.ctrlKey && !e.metaKey && !e.altKey && !/input|textarea|select/i.test(e.target.tagName)) {
      e.preventDefault();
      el.classList.contains("open") ? close() : open();
    }
  });
  const btn = document.getElementById("termOpen");
  if (btn) btn.addEventListener("click", open);
})();
