/* site.js: theme toggle, scroll motion, project filters and the "Ask Kevin" chat panel. */

// ---- Where the chat lives ---------------------------------------------------
// The URL of the hosted "Ask Kevin" Shiny app in chat/ (on shinyapps.io). The OpenRouter
// key lives only on that host, as a secret; nothing here touches it.
// Leave it empty and the panel says the assistant is on its way.
const CHAT_URL = "https://klinares.shinyapps.io/chat/";

(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- Theme ----------------------------------------------------------------
  const SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  function setTheme(t, save) {
    root.dataset.theme = t;
    if (save) localStorage.setItem("theme", t);
    document.querySelectorAll(".theme-toggle").forEach(b => { b.innerHTML = t === "light" ? MOON : SUN; b.setAttribute("aria-label", t === "light" ? "Dark mode" : "Light mode"); });
    document.dispatchEvent(new Event("themechange"));
  }
  const nav = document.querySelector(".navbar .navbar-nav.ms-auto, .navbar #navbarCollapse .navbar-nav:last-child");
  const tbtn = Object.assign(document.createElement("button"), { className: "theme-toggle", type: "button" });
  tbtn.addEventListener("click", () => setTheme(root.dataset.theme === "light" ? "dark" : "light", true));
  (nav || document.querySelector(".navbar .container-fluid") || document.body).appendChild(tbtn);
  setTheme(root.dataset.theme || "dark", false);

  // ---- Split headings into words for the reveal -----------------------------
  document.querySelectorAll("[data-split]").forEach(el => {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement("span"); w.className = "w";
            const s = document.createElement("span"); s.textContent = part; s.style.setProperty("--i", i++);
            w.appendChild(s); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    el.classList.add("split");
  });

  // ---- Reveal on scroll ------------------------------------------------------
  document.querySelectorAll(".stagger").forEach(el => [...el.children].forEach((c, i) => c.style.setProperty("--i", i)));
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    if (e.target.matches("[data-count]")) countUp(e.target);
    io.unobserve(e.target);
  }), { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".split, .fade-up, .stagger, .featured-card, [data-count]").forEach(el => {
    if (reduce) { el.classList.add("in"); if (el.matches("[data-count]")) countUp(el, true); }
    else if (el.closest(".film, .page-hero, .nf")) requestAnimationFrame(() => el.classList.add("in"));   // above the fold: on load
    else io.observe(el);
  });
  // Safety net: anything still hidden after 4 s is shown, so text never stays invisible.
  setTimeout(() => document.querySelectorAll(".film .split:not(.in), .film .fade-up:not(.in), .page-hero .split:not(.in), .page-hero .fade-up:not(.in)").forEach(el => el.classList.add("in")), 4000);

  function countUp(el, instant) {
    const to = parseFloat(el.dataset.count), dec = (el.dataset.count.split(".")[1] || "").length;
    const suf = el.dataset.suffix || "";
    if (instant) { el.textContent = to.toFixed(dec) + suf; return; }
    const t0 = performance.now(), D = 1600;
    const tick = now => {
      const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 4);
      el.textContent = (to * e).toFixed(dec) + suf;
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // ---- Project filters -------------------------------------------------------
  const chips = document.querySelectorAll(".chip[data-filter]");
  const cards = () => document.querySelectorAll("#listing-all-projects .project-card");
  chips.forEach(chip => {
    const f = chip.dataset.filter;
    const n = f === "all" ? cards().length : document.querySelectorAll(`#listing-all-projects .project-card[data-group="${f}"]`).length;
    chip.insertAdjacentHTML("beforeend", `<span class="n">${n}</span>`);
    chip.addEventListener("click", () => {
      chips.forEach(c => c.classList.toggle("on", c === chip));
      cards().forEach(c => {
        const show = f === "all" || c.dataset.group === f;
        if (show) { c.classList.remove("hide"); requestAnimationFrame(() => c.classList.remove("out")); }
        else { c.classList.add("out"); setTimeout(() => c.classList.contains("out") && c.classList.add("hide"), 380); }
      });
    });
  });

  // ---- Typing line in the call-to-action -------------------------------------
  const typer = document.querySelector(".typing[data-lines]");
  if (typer) {
    const lines = JSON.parse(typer.dataset.lines);
    if (reduce) typer.textContent = lines[0];
    else {
      let li = 0, ci = 0, del = false;
      const step = () => {
        const s = lines[li];
        typer.textContent = s.slice(0, ci);
        if (!del && ci < s.length) { ci++; setTimeout(step, 38 + Math.random() * 40); }
        else if (!del) { del = true; setTimeout(step, 2200); }
        else if (ci > 0) { ci--; setTimeout(step, 16); }
        else { del = false; li = (li + 1) % lines.length; setTimeout(step, 350); }
      };
      step();
    }
  }

  // ---- Coursework: highlight the semester in view ------------------------------
  const cwLinks = document.querySelectorAll(".cw-nav a");
  if (cwLinks.length) {
    const so = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) cwLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
    }), { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll(".semester[id]").forEach(s => so.observe(s));
  }

  // ---- "Ask Kevin" chat panel --------------------------------------------------
  const CHAT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
  const panel = document.createElement("div");
  panel.className = "survai"; panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Chat with an AI version of Kevin");
  panel.setAttribute("aria-hidden", "true");
  panel.innerHTML = `
    <div class="survai-head">
      <div class="survai-avatar">KL</div>
      <div class="survai-who">
        <strong>Ask Kevin <span class="ai-badge">AI</span></strong>
        <span>An AI version of me that answers questions about my work, from this site. It can be wrong.</span>
      </div>
      <a class="survai-icon" target="_blank" rel="noopener" title="Open in a new tab" aria-label="Open in a new tab" hidden>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg></a>
      <button class="survai-icon survai-wide" type="button" title="Expand" aria-label="Expand">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg></button>
      <button class="survai-icon survai-close" type="button" aria-label="Close chat">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
    </div>
    <div class="survai-body">
      <div class="survai-wait">
        <div class="orb"></div>
        <p class="survai-msg"></p>
      </div>
    </div>`;
  document.body.appendChild(panel);

  const fab = document.createElement("button");
  fab.className = "survai-fab"; fab.type = "button";
  fab.innerHTML = `${CHAT_ICON}<span>Ask me anything</span>`;
  document.body.appendChild(fab);

  const msg = panel.querySelector(".survai-msg"), body = panel.querySelector(".survai-body");
  const ext = panel.querySelector("a.survai-icon");
  let loaded = false;
  function openChat() {
    panel.classList.add("open"); panel.setAttribute("aria-hidden", "false"); fab.classList.add("hidden");
    if (loaded) return;
    loaded = true;
    if (!CHAT_URL) { msg.innerHTML = "My AI stand-in is on its way. For now, find me on <a href='https://github.com/klinares' target='_blank' rel='noopener'>GitHub</a>."; panel.classList.add("idle"); return; }
    msg.textContent = "Waking up… the first visit can take a few seconds.";
    const src = CHAT_URL + (CHAT_URL.includes("?") ? "&" : "?") + "theme=" + (root.dataset.theme || "dark");
    ext.href = src; ext.hidden = false;
    const f = document.createElement("iframe");
    f.src = src; f.title = "Ask Kevin (AI)"; f.loading = "eager";
    f.allow = "clipboard-write";
    f.addEventListener("load", () => panel.classList.add("ready"));
    body.appendChild(f);
  }
  function closeChat() { panel.classList.remove("open"); panel.setAttribute("aria-hidden", "true"); fab.classList.remove("hidden"); }
  fab.addEventListener("click", openChat);
  panel.querySelector(".survai-close").addEventListener("click", closeChat);
  panel.querySelector(".survai-wide").addEventListener("click", () => panel.classList.toggle("wide"));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && panel.classList.contains("open")) closeChat(); });
  document.addEventListener("click", e => { if (e.target.closest("[data-open-chat]")) { e.preventDefault(); openChat(); } });
  if (location.hash === "#ask") openChat();
  addEventListener("hashchange", () => { if (location.hash === "#ask") openChat(); });
})();
