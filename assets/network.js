// Project Harness: the four steps from "What I bring" are the hubs, and each project is
// tied to the steps it used, so projects that share methods cluster together. Step text
// and pictures are read from the step tiles, project text from the cards in the list
// view, so both stay the one place to edit them. Only the links live here.
(() => {
  const root = document.querySelector("[data-net]");
  if (!root) return;

  const COL = { design: "#8f9bff", measure: "#4fd1c5", model: "#f08a62", deliver: "#c08ae6" };
  const tiles = [...document.querySelectorAll("[data-step]")];
  const THEMES = tiles.map(el => ({ id: el.dataset.step, name: el.querySelector("h3").textContent.trim(), col: COL[el.dataset.step],
    blurb: el.querySelector(".q").textContent.trim(), chips: [...el.querySelectorAll(".chips span")].map(c => c.textContent.trim()),
    pic: el.querySelector(".pic svg"), tile: el }));
  const LINKS = {
    "Latent-to-Language": ["measure", "model"],
    "DrSvyR": ["deliver", "measure"],
    "WISE": ["design", "measure", "model"],
    "Detroit transportation survey": ["design"],
    "Michigan teen health survey": ["design"],
    "DOGE Days on Reddit": ["measure", "model"],
    "Hot Topic": ["model", "measure"],
    "AI in health measurement": ["measure"],
    "MMR vaccine dropout": ["model"],
    "Moneyball FC": ["model"],
    "Membership survey pipeline": ["deliver"],
    "Civilian impact in Gaza": ["design"],
    "Dog Breed Explorer": ["deliver"],
  };
  // Threads cut across the steps: switch one on to light its projects.
  const THREADS = [
    { id: "ai", name: "AI and LLMs", col: "#e7799a", members: ["Latent-to-Language", "DrSvyR", "DOGE Days on Reddit", "Hot Topic", "AI in health measurement"] },
    { id: "found", name: "Found data", col: "#e7c15a", members: ["DOGE Days on Reddit", "Hot Topic", "Civilian impact in Gaza"] },
  ];
  let thread = null;

  // Projects, from the cards.
  const P = [...document.querySelectorAll(".flip")].map(f => {
    const t = f.querySelector("h3").textContent.trim();
    const back = f.querySelectorAll(".back p"), a = f.querySelector(".back a.open");
    return { kind: "p", t, cat: f.querySelector(".kind").textContent.trim(), gap: f.querySelector(".front p").textContent.trim(),
             how: back[0] ? back[0].textContent.trim() : "", imp: back[1] ? back[1].textContent.trim() : "",
             url: a ? a.href : "", urlText: a ? a.textContent.trim() : "Open the work →", th: LINKS[t] || [],
             tr: THREADS.filter(r => r.members.includes(t)) };
  }).filter(p => p.th.length);
  const T = THEMES.map(t => ({ ...t, kind: "t", t: t.name, members: P.filter(p => p.th.includes(t.id)) }));
  const byId = Object.fromEntries(T.map(t => [t.id, t]));
  const N = [...T, ...P];
  const E = P.flatMap(p => p.th.map((id, k) => ({ a: byId[id], b: p, off: Math.random(), k })));

  const canvas = root.querySelector("canvas"), x = canvas.getContext("2d");
  const panel = root.querySelector(".net-panel"), tip = root.querySelector(".net-tip");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, born = performance.now(), visible = true;
  let hover = null, sel = null, drag = null;

  function anchors() {
    const pw = panel.classList.contains("on") && W > 760 ? Math.min(380, W * .4) : 0;
    cx = (W - pw) / 2; cy = H / 2;
    const rx = Math.min((W - pw) * (W < 560 ? .3 : .34), 360), ry = H * (W < 560 ? .3 : .3);
    T.forEach((t, i) => { const a = -Math.PI * .75 + i / T.length * Math.PI * 2; t.ax = cx + Math.cos(a) * rx; t.ay = cy + Math.sin(a) * ry; });
  }
  function size() {
    const r = canvas.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2);
    const first = !W; W = r.width; H = r.height;
    canvas.width = W * dpr; canvas.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    anchors();
    if (first) N.forEach(n => { n.x = W / 2 + (Math.random() - .5) * 20; n.y = H / 2 + (Math.random() - .5) * 20; n.vx = n.vy = 0; n.seed = Math.random() * 100; });
  }
  new ResizeObserver(size).observe(canvas);
  let started = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !started) { started = true; born = performance.now(); } }, { threshold: .25 }).observe(root);

  // Forces: themes hold their place on a ring; projects hang between their themes.
  function step(now) {
    const L = Math.min(W, H) * .17, k = Math.min(W, H) < 500 ? .6 : 1;
    for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
      const a = N[i], b = N[j]; let dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy + 1, d = Math.sqrt(d2);
      const f = Math.min(4, 2600 * k / d2); dx /= d; dy /= d;
      a.vx -= dx * f; a.vy -= dy * f; b.vx += dx * f; b.vy += dy * f;
    }
    E.forEach(e => { const dx = e.a.x - e.b.x, dy = e.a.y - e.b.y, d = Math.hypot(dx, dy) || 1, f = (d - L) * .012;
      e.b.vx += dx / d * f; e.b.vy += dy / d * f; });
    // keep project names from sitting on top of each other
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const a = P[i], b = P[j], dx = b.x - a.x, dy = b.y - a.y;
      if (Math.abs(dy) < 26 && Math.abs(dx) < 150) { const f = (26 - Math.abs(dy)) * .04 * (dy >= 0 ? 1 : -1); a.vy -= f; b.vy += f; }
    }
    T.forEach(t => { t.vx += (t.ax - t.x) * .03; t.vy += (t.ay - t.y) * .03; });
    P.forEach(p => { const k = p.th.length === 1 ? .006 : .0015; p.vx += (cx - p.x) * k; p.vy += (cy - p.y) * k; });
    N.forEach(n => {
      if (!reduce) { n.vx += Math.sin(now / 1900 + n.seed) * .05; n.vy += Math.cos(now / 2300 + n.seed * 1.3) * .05; }
      if (n === drag) { n.vx = n.vy = 0; return; }
      n.vx *= .82; n.vy *= .82; n.x += n.vx; n.y += n.vy;
      n.x = Math.max(30, Math.min(W - 30, n.x)); n.y = Math.max(30, Math.min(H - 30, n.y));
    });
  }

  const ease = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3);
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  const small = () => W < 560;
  const radius = n => n.kind === "t" ? (small() ? 24 : 34) : (small() ? 7 : 9) + n.th.length * (small() ? 2 : 2.5);
  const focus = () => sel || hover;
  const lit = n => { const f = focus();
    if (!f && thread) return n.kind === "p" ? n.tr.includes(thread) : thread.members.some(m => LINKS[m] && LINKS[m].includes(n.id));
    if (!f) return true;
    if (f === n) return true;
    if (f.kind === "t") return n.kind === "p" ? n.th.includes(f.id) : false;
    return n.kind === "t" ? f.th.includes(n.id) : false; };
  const curve = (e) => { const mx = (e.a.x + e.b.x) / 2, my = (e.a.y + e.b.y) / 2, dx = e.b.x - e.a.x, dy = e.b.y - e.a.y;
    return [mx - dy * .12, my + dx * .12]; };

  function draw(now) {
    const age = (now - born) / 1000;
    x.clearRect(0, 0, W, H);
    // soft glow under each theme cluster
    T.forEach((t, i) => { const g = x.createRadialGradient(t.x, t.y, 0, t.x, t.y, 170);
      g.addColorStop(0, rgba(t.col, (lit(t) ? .10 : .03) * ease(age - i * .08))); g.addColorStop(1, rgba(t.col, 0));
      x.fillStyle = g; x.fillRect(t.x - 170, t.y - 170, 340, 340); });
    // edges, drawn in from the theme outward
    E.forEach((e, i) => {
      const grow = ease((age - .35 - i * .025) / .7); if (grow <= 0) return;
      const on = lit(e.a) && lit(e.b), [qx, qy] = curve(e);
      const strong = focus() || thread; x.strokeStyle = rgba(e.a.col, on ? (strong ? .7 : .32) : .06); x.lineWidth = on && strong ? 2 : 1.2;
      x.beginPath(); x.moveTo(e.a.x, e.a.y);
      if (grow < 1) { const t = grow, ix = (1 - t) * e.a.x + t * qx, iy = (1 - t) * e.a.y + t * qy,
        jx = (1 - t) * qx + t * e.b.x, jy = (1 - t) * qy + t * e.b.y; x.quadraticCurveTo(ix, iy, (1 - t) * ix + t * jx, (1 - t) * iy + t * jy); }
      else x.quadraticCurveTo(qx, qy, e.b.x, e.b.y);
      x.stroke();
      // a point of light travelling the link
      if (!reduce && grow >= 1 && on) { const t = (now / 2800 + e.off) % 1, u = 1 - t;
        const px = u * u * e.a.x + 2 * u * t * qx + t * t * e.b.x, py = u * u * e.a.y + 2 * u * t * qy + t * t * e.b.y;
        x.fillStyle = rgba(e.a.col, .9 * Math.sin(t * Math.PI)); x.beginPath(); x.arc(px, py, 2.2, 0, 7); x.fill(); }
    });
    // project nodes
    P.forEach((p, i) => {
      const s = ease((age - .6 - i * .04) / .6); if (s <= 0) return;
      const r = radius(p) * s, on = lit(p), col = byId[p.th[0]].col;
      if (p === focus()) { x.strokeStyle = rgba(col, .35 + .25 * Math.sin(now / 300)); x.lineWidth = 2; x.beginPath(); x.arc(p.x, p.y, r + 7, 0, 7); x.stroke(); }
      if (thread && p.tr.includes(thread)) { x.strokeStyle = rgba(thread.col, .9); x.lineWidth = 2; x.setLineDash([3, 3]);
        x.beginPath(); x.arc(p.x, p.y, r + 5, now / 900, now / 900 + 7); x.stroke(); x.setLineDash([]); }
      // one slice per step, so shared projects show their mix
      p.th.forEach((id, k) => { x.fillStyle = rgba(byId[id].col, on ? .95 : .25); x.beginPath(); x.moveTo(p.x, p.y);
        x.arc(p.x, p.y, r, -Math.PI / 2 + k / p.th.length * Math.PI * 2, -Math.PI / 2 + (k + 1) / p.th.length * Math.PI * 2); x.closePath(); x.fill(); });
      x.strokeStyle = on ? "#1a2130" : "rgba(26,33,48,.6)"; x.lineWidth = 2; x.beginPath(); x.arc(p.x, p.y, r, 0, 7); x.stroke();
      const showLabel = on && (focus() || thread || W > 760);
      if (showLabel) { x.font = `${p === focus() ? 600 : 500} 13px Inter, system-ui, sans-serif`; x.textAlign = "center";
        x.fillStyle = `rgba(238,241,246,${(focus() || thread ? .95 : .72) * s})`; x.fillText(p.t, p.x, p.y + r + 16); }
    });
    // theme nodes
    T.forEach((t, i) => {
      const s = ease((age - i * .08) / .7); if (s <= 0) return;
      const on = lit(t), r = radius(t) * s * (t === focus() ? 1.08 : 1);
      x.fillStyle = "#202939"; x.strokeStyle = rgba(t.col, on ? .95 : .3); x.lineWidth = 2.5;
      x.beginPath(); x.arc(t.x, t.y, r, 0, 7); x.fill(); x.stroke();
      x.fillStyle = rgba(t.col, on ? .9 : .3); x.font = "700 15px Inter, system-ui, sans-serif"; x.textAlign = "center";
      x.fillText(String(t.members.length), t.x, t.y + 5);
      x.font = `600 ${small() ? 12 : 13}px Inter, system-ui, sans-serif`; x.fillStyle = on ? "#eef1f6" : "rgba(238,241,246,.35)";
      const hw = x.measureText(t.name).width / 2 + 6, lx = Math.max(hw, Math.min(W - hw, t.x));
      x.font = `700 ${small() ? 13 : 15}px Inter, system-ui, sans-serif`; x.fillStyle = on ? t.col : rgba(t.col, .35);
      x.fillText(t.name, lx, Math.max(16, Math.min(H - 8, t.y < cy - 10 ? t.y - r - 10 : t.y + r + 20)));
    });
  }

  function loop(now) { if (!W) size(); if (visible && W) { step(now); draw(now); } requestAnimationFrame(loop); }
  requestAnimationFrame(loop);

  // Pointer: hover, drag, select.
  const at = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const hit = (px, py) => { let best = null, bd = 1e9;
    N.forEach(n => { const d = Math.hypot(n.x - px, n.y - py); if (d < radius(n) + 10 && d < bd) { best = n; bd = d; } }); return best; };
  let down = null;
  canvas.addEventListener("pointerdown", e => { const [px, py] = at(e), n = hit(px, py); down = { px, py, n, moved: false };
    if (n) { drag = n; canvas.setPointerCapture(e.pointerId); } });
  canvas.addEventListener("pointermove", e => {
    const [px, py] = at(e);
    if (down && drag) { if (Math.hypot(px - down.px, py - down.py) > 4) down.moved = true; drag.x = px; drag.y = py; return; }
    hover = hit(px, py); canvas.style.cursor = hover ? "pointer" : "default";
    if (hover && hover.kind === "p" && !sel) { tip.textContent = hover.t; tip.style.transform = `translate(${px + 14}px, ${py - 10}px)`; tip.classList.add("on"); }
    else tip.classList.remove("on");
  });
  canvas.addEventListener("pointerleave", () => { hover = null; tip.classList.remove("on"); });
  canvas.addEventListener("pointerup", () => {
    if (down && !down.moved) { if (down.n) select(down.n); else close(); }
    drag = null; down = null;
  });

  function select(n) {
    sel = n; tip.classList.remove("on");
    panel.replaceChildren();
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; panel.append(e); return e; };
    const x0 = el("button", "net-x", "×"); x0.type = "button"; x0.setAttribute("aria-label", "Close"); x0.onclick = close;
    if (n.kind === "p") {
      const chips = el("div", "net-chips");
      n.th.forEach(id => { const b = document.createElement("button"); b.type = "button"; b.textContent = byId[id].name;
        b.style.setProperty("--c", byId[id].col); b.onclick = () => select(byId[id]); chips.append(b); });
      n.tr.forEach(r => { const b = document.createElement("button"); b.type = "button"; b.textContent = r.name; b.className = "thr";
        b.style.setProperty("--c", r.col); b.onclick = () => { close(); setThread(r); }; chips.append(b); });
      el("h3", "", n.t); el("div", "net-l", "The gap"); el("p", "", n.gap);
      el("div", "net-l", "How"); el("p", "", n.how); el("div", "net-l", "Impact"); el("p", "", n.imp);
      if (n.url) { const a = el("a", "net-open", n.urlText); a.href = n.url; }
    } else {
      if (n.pic) { const pic = el("div", "net-pic"); pic.append(n.pic.cloneNode(true)); }
      const h = el("h3", "", n.name); h.style.color = n.col; el("p", "", n.blurb);
      const ch = el("div", "net-skills"); n.chips.forEach(c => { const sp = document.createElement("span"); sp.textContent = c; ch.append(sp); });
      el("div", "net-l", `${n.members.length} project${n.members.length > 1 ? "s" : ""}`);
      const ul = el("ul", "net-list");
      n.members.forEach(p => { const li = document.createElement("li"), b = document.createElement("button");
        b.type = "button"; b.textContent = p.t; b.onclick = () => select(p); li.append(b); ul.append(li); });
    }
    panel.classList.add("on"); anchors(); mark();
  }
  function close() { sel = null; panel.classList.remove("on"); anchors(); mark(); }
  function mark() { T.forEach(t => t.tile.classList.toggle("on", sel === t)); }

  // Threads toggle; the step tiles above the network select their hub.
  const legend = root.querySelector(".net-legend"), tbtn = new Map();
  function setThread(r) { thread = thread === r ? null : r; tbtn.forEach((b, k) => b.setAttribute("aria-pressed", thread === k)); }
  THREADS.forEach(r => { const b = document.createElement("button"); b.type = "button"; b.textContent = r.name; b.style.setProperty("--c", r.col);
    b.setAttribute("aria-pressed", "false"); b.onclick = () => { close(); setThread(r); }; tbtn.set(r, b); legend.append(b); });
  T.forEach(t => {
    t.tile.tabIndex = 0; t.tile.setAttribute("role", "button"); t.tile.setAttribute("aria-label", `${t.name}: show its projects`);
    const go = () => { if (sel === t) return close(); if (thread) setThread(thread); select(t);
      const r = root.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) root.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); };
    t.tile.addEventListener("click", go);
    t.tile.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    t.tile.addEventListener("mouseenter", () => { hover = t; }); t.tile.addEventListener("mouseleave", () => { hover = null; });
  });

  // Expand to the full window and back.
  const ex = root.querySelector("[data-net-expand]");
  function setFull(on) {
    root.classList.toggle("full", on); document.documentElement.classList.toggle("net-lock", on);
    ex.textContent = on ? "Close ×" : "Expand ⤢"; ex.setAttribute("aria-expanded", on);
    born = Math.min(born, performance.now() - 3000);
  }
  ex.addEventListener("click", () => setFull(!root.classList.contains("full")));
  addEventListener("keydown", e => { if (e.key === "Escape") { if (sel) close(); else if (root.classList.contains("full")) setFull(false); } });
})();
