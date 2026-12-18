/* film.js: the homepage hero, a looping particle "film" of four statistics scenes.
   The same particles become a rotating 3D scatterplot of latent classes, a regression with its
   confidence band, a Bayesian update from prior to posterior, and a sampling distribution that
   builds itself mean by mean. No libraries. Pauses off screen and in hidden tabs; holds still for
   visitors who ask for reduced motion. */
(() => {
  const canvas = document.getElementById("film-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const hero = canvas.closest(".film");
  const capEl = document.querySelector(".film-hud .caption");
  const reel = document.querySelector(".film-hud .reel");
  const playBtn = document.querySelector(".film-hud .film-btn");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const SCENES = [
    { t: "Latent classes in three dimensions", s: "Respondents as points; the classes a model finds, turning in feature space." },
    { t: "Regression, with its uncertainty", s: "A fitted line is only as good as the band around it." },
    { t: "Bayesian updating", s: "What we believed before, sharpened by new data." },
    { t: "The sampling distribution", s: "One mean per sample; together they make inference possible." },
  ];
  const DUR = 8500;                 // scene length in film time
  const SLOW = 0.55;                // film time runs at 55% of real time: calm, not distracting
  const fnow = () => performance.now() * SLOW;
  const hud = document.querySelector(".film-hud");
  let W = 0, H = 0, P = [], N = 0;
  let scene = 0, sceneStart = 0, playing = !reduce, visible = true, raf = 0, last = 0, switched = false;
  const mouse = { x: -1e4, y: -1e4 };
  let pal = {}, plot = {}, bayes = null, clt = null, reg = null;

  // ---------- helpers ----------
  const rand = (a, b) => a + Math.random() * (b - a);
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const pdf = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const ease = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
  const rgbCache = {};
  const rgba = (hex, a) => {
    let c = rgbCache[hex];
    if (!c) { const h = hex.replace("#", ""); c = rgbCache[hex] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).join(","); }
    return `rgba(${c},${a})`;
  };
  const ink = a => `rgba(${pal.ink},${a})`;

  function readPalette() {
    const cs = getComputedStyle(document.documentElement);
    const v = n => cs.getPropertyValue(n).trim();
    pal = { ink: document.documentElement.dataset.theme === "light" ? "17,21,29" : "230,234,242",
            cls: [v("--accent"), v("--accent-2"), v("--accent-3")] };
  }

  // The stage: the right side on wide screens, the whole hero on narrow ones.
  function layout() {
    const wide = W > 960;
    const S = wide ? { x: W * 0.54, y: H * 0.14, w: W * 0.4, h: H * 0.66 } : { x: W * 0.08, y: H * 0.1, w: W * 0.84, h: H * 0.62 };
    plot = { x: S.x + 34, y: S.y + 8, w: S.w - 46, h: S.h - 40 };
    plot.b = plot.y + plot.h; plot.r = plot.x + plot.w;
    // Wide screens: the caption and controls sit in the space under the chart, not under the intro.
    if (hud) {
      hud.classList.toggle("under", wide);
      hud.style.cssText = wide ? `left:${plot.x}px;width:${plot.w}px;top:${plot.b + 30}px;right:auto;bottom:auto` : "";
    }
  }

  function resize() {
    const r = hero.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    layout();
    const want = W > 960 ? 720 : 480;
    if (want !== N) build(want);
    setScene(scene, true);
  }

  function build(n) {
    N = n;
    const C = [[-0.5, -0.35, 0.25], [0.5, 0.05, -0.4], [0.05, 0.5, 0.45]];
    P = Array.from({ length: N }, (_, i) => {
      const cls = i % 3, c = C[cls];
      return {
        x: rand(0, W), y: rand(0, H), vx: 0, vy: 0, tx: 0, ty: 0, a: 0, ta: 0, r: rand(1.1, 1.7),
        col: -1, cls, wob: rand(0, 6.28),
        X: clamp(c[0] + gauss() * 0.17, -1, 1), Y: clamp(c[1] + gauss() * 0.17, -1, 1), Z: clamp(c[2] + gauss() * 0.17, -1, 1),
      };
    });
  }

  // Unused particles become faint dust in the background.
  function dust(p) { p.tx = plot.x + rand(-0.1, 1.1) * plot.w; p.ty = plot.y + rand(-0.1, 1.1) * plot.h; p.ta = 0.05; p.col = -1; }

  // Dot plot: stack values into columns under a shared dot size.
  function stack(values, lo, hi, bins, step) {
    const counts = new Array(bins).fill(0), bw = plot.w / bins;
    return values.map(v => {
      const b = clamp(Math.floor(((v - lo) / (hi - lo)) * bins), 0, bins - 1);
      const k = counts[b]++;
      return [plot.x + (b + 0.5) * bw, plot.b - (k + 0.5) * step];
    });
  }
  function maxBin(values, lo, hi, bins) {
    const c = new Array(bins).fill(0);
    values.forEach(v => c[clamp(Math.floor(((v - lo) / (hi - lo)) * bins), 0, bins - 1)]++);
    return Math.max(...c);
  }

  // ---------- scenes ----------
  function setScene(k, instant) {
    scene = (k + SCENES.length) % SCENES.length;
    sceneStart = fnow(); switched = false;

    if (scene === 0) {
      P.forEach(p => { p.col = p.cls; });           // targets follow the rotation each frame
    } else if (scene === 1) {
      const n = Math.round(N * 0.42);
      reg = { a: 0.22, b: 0.55 };
      P.forEach((p, i) => {
        if (i >= n) return dust(p);
        const x = Math.random(), y = clamp(reg.a + reg.b * x + gauss() * 0.075, 0.02, 0.98);
        p.tx = plot.x + x * plot.w; p.ty = plot.b - y * plot.h; p.ta = 0.75; p.col = 1;
      });
    } else if (scene === 2) {
      const m = Math.round(N * 0.7), bins = 46, lo = -3, hi = 3;
      bayes = { m, bins, lo, hi, prior: [0, 1], post: [0.96, 0.447], data: Array.from({ length: 12 }, () => 1.2 + gauss() * 0.9) };
      bayes.priorDraws = Array.from({ length: m }, () => gauss());
      bayes.postDraws = Array.from({ length: m }, () => 0.96 + gauss() * 0.447);
      bayes.step = Math.min((plot.h * 0.9) / maxBin(bayes.postDraws, lo, hi, bins), (plot.w / bins) * 0.95);
      const pts = stack(bayes.priorDraws, lo, hi, bins, bayes.step);
      P.forEach((p, i) => { if (i >= m) return dust(p); p.tx = pts[i][0]; p.ty = pts[i][1]; p.ta = 0.55; p.col = -1; });
    } else if (scene === 3) {
      const m = Math.round(N * 0.75), bins = 40, lo = -3.5, hi = 3.5;
      const draws = Array.from({ length: m }, () => gauss());
      clt = { m, bins, lo, hi, step: Math.min((plot.h * 0.9) / maxBin(draws, lo, hi, bins), (plot.w / bins) * 0.95) };
      const pts = stack(draws, lo, hi, bins, clt.step);
      P.forEach((p, i) => {
        if (i >= m) return dust(p);
        p.dest = pts[i]; p.dropAt = (i / m) * DUR * 0.55; p.dropped = false;
        p.tx = pts[i][0]; p.ty = plot.y - 30; p.ta = 0; p.col = 0;
      });
    }
    if (instant) P.forEach(p => { p.x = p.tx; p.y = p.ty; p.a = p.ta; });
    caption();
  }

  function caption() {
    if (!capEl) return;
    capEl.classList.add("swap");
    setTimeout(() => {
      capEl.innerHTML = `<span class="t">${SCENES[scene].t}</span><span class="s t">${SCENES[scene].s}</span>`;
      capEl.classList.remove("swap");
    }, 260);
    if (reel) [...reel.querySelectorAll(".seg i")].forEach((el, i) => { el.style.width = i < scene ? "100%" : "0%"; });
  }

  // ---------- drawing ----------
  function label(text, x, y, a, align = "left", color) {
    ctx.font = '12px Inter, system-ui, sans-serif';
    ctx.textAlign = align; ctx.fillStyle = color || ink(0.45 * a);
    ctx.fillText(text, x, y);
  }
  function axes(a) {
    ctx.strokeStyle = ink(0.18 * a); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(plot.x, plot.y); ctx.lineTo(plot.x, plot.b); ctx.lineTo(plot.r, plot.b); ctx.stroke();
    for (let i = 0; i <= 4; i++) {
      const x = plot.x + (i / 4) * plot.w, y = plot.b - (i / 4) * plot.h;
      ctx.beginPath(); ctx.moveTo(x, plot.b); ctx.lineTo(x, plot.b + 4); ctx.moveTo(plot.x - 4, y); ctx.lineTo(plot.x, y); ctx.stroke();
    }
  }
  function curve(f, lo, hi, color, width, dash, upto = 1) {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash || []);
    ctx.beginPath();
    const n = 120;
    for (let i = 0; i <= n * upto; i++) {
      const v = lo + (i / n) * (hi - lo), x = plot.x + (i / n) * plot.w, y = plot.b - f(v);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke(); ctx.setLineDash([]);
  }

  // 3D: rotate about the vertical axis with a fixed tilt, then a gentle perspective.
  function project(X, Y, Z, th) {
    const ph = 0.42, c = Math.cos(th), s = Math.sin(th);
    const x1 = X * c + Z * s, z1 = -X * s + Z * c;
    const y2 = Y * Math.cos(ph) - z1 * Math.sin(ph), z2 = Y * Math.sin(ph) + z1 * Math.cos(ph);
    const R = Math.min(plot.w, plot.h) * 0.42, f = 3.2 / (3.2 + z2);
    return [plot.x + plot.w / 2 + x1 * R * f, plot.y + plot.h / 2 - y2 * R * f, z2];
  }

  function overlay(t, now) {
    const a = ease(t / 900) * (1 - ease((t - DUR + 700) / 700));
    if (scene === 0) {
      const th = now * 0.00022;
      const V = [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [x, y, z])));
      ctx.strokeStyle = ink(0.12 * a); ctx.lineWidth = 1;
      for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
        const d = V[i].reduce((s, v, k) => s + (v !== V[j][k]), 0);
        if (d !== 1) continue;
        const p = project(...V[i], th), q = project(...V[j], th);
        ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
      }
      ["class 1", "class 2", "class 3"].forEach((s, i) => {
        const y = plot.y + 4 + i * 16;
        ctx.fillStyle = rgba(pal.cls[i], 0.8 * a); ctx.beginPath(); ctx.arc(plot.r - 60, y - 4, 3, 0, 6.3); ctx.fill();
        label(s, plot.r - 50, y, a);
      });
    } else if (scene === 1) {
      axes(a);
      const prog = ease((t - 1400) / 2200);
      const yAt = x => plot.b - (reg.a + reg.b * x) * plot.h;
      const half = x => (0.03 + 0.16 * (x - 0.5) ** 2) * plot.h;
      if (prog > 0) {
        ctx.fillStyle = rgba(pal.cls[1], 0.10 * a);
        ctx.beginPath();
        for (let i = 0; i <= 60 * prog; i++) { const x = i / 60; ctx.lineTo(plot.x + x * plot.w, yAt(x) - half(x)); }
        for (let i = Math.floor(60 * prog); i >= 0; i--) { const x = i / 60; ctx.lineTo(plot.x + x * plot.w, yAt(x) + half(x)); }
        ctx.fill();
        ctx.strokeStyle = rgba(pal.cls[0], 0.9 * a); ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(plot.x, yAt(0)); ctx.lineTo(plot.x + prog * plot.w, yAt(prog)); ctx.stroke();
      }
      if (prog > 0.95) label("Best fit, with its 95% confidence band", plot.x + 8, plot.y + 10, a * ease((t - 3600) / 600));
    } else if (scene === 2) {
      axes(a);
      const { lo, hi, m, bins, step, prior, post } = bayes, bw = (hi - lo) / bins;
      const scale = v => m * v * bw * step;              // density → dot-stack height
      curve(v => scale(pdf(v, prior[0], prior[1])), lo, hi, ink(0.35 * a), 1.2, [4, 4]);
      label("prior", plot.x + plot.w * 0.5 - 60, plot.b - scale(pdf(0, 0, 1)) - 8, a);
      const b = ease((t - DUR * 0.42) / 900) * a;
      if (b > 0) {
        const lik = [1.2, 0.5];
        curve(v => scale(pdf(v, lik[0], lik[1])) * 0.62, lo, hi, rgba(pal.cls[2], 0.7 * b), 1.2);
        curve(v => scale(pdf(v, post[0], post[1])), lo, hi, rgba(pal.cls[0], 0.9 * b), 1.8);
        const px = plot.x + ((post[0] - lo) / (hi - lo)) * plot.w;
        label("posterior", px + 14, plot.b - scale(pdf(post[0], post[0], post[1])) + 6, b, "left", rgba(pal.cls[0], 0.85 * b));
        label("likelihood", plot.x + ((1.9 - lo) / (hi - lo)) * plot.w, plot.b - scale(pdf(1.9, 1.2, 0.5)) * 0.62 - 6, b, "left", rgba(pal.cls[2], 0.8 * b));
        ctx.strokeStyle = rgba(pal.cls[2], 0.6 * b); ctx.lineWidth = 1.2;
        bayes.data.forEach(d => { const x = plot.x + ((clamp(d, lo, hi) - lo) / (hi - lo)) * plot.w; ctx.beginPath(); ctx.moveTo(x, plot.b + 5); ctx.lineTo(x, plot.b + 12); ctx.stroke(); });
      }
    } else if (scene === 3) {
      axes(a);
      const { lo, hi, m, bins, step } = clt, bw = (hi - lo) / bins;
      const c = ease((t - DUR * 0.62) / 900) * a;
      if (c > 0) {
        curve(v => m * pdf(v, 0, 1) * bw * step, lo, hi, rgba(pal.cls[1], 0.85 * c), 1.6);
        label(`${m} sample means`, plot.x + 8, plot.y + 10, c);
      }
    }
  }

  function frame(real) {
    raf = requestAnimationFrame(frame);
    const rdt = Math.min(48, real - (last || real)); last = real;
    const now = real * SLOW, dt = rdt * SLOW;
    if (!playing && now - sceneStart > DUR - 800) sceneStart = now - (DUR - 800);   // paused: hold the finished scene
    const t = now - sceneStart;
    if (reduce && t > 2500) { stop(); return; }
    if (playing && t > DUR) { setScene(scene + 1); return; }
    if (reel) { const seg = reel.querySelectorAll(".seg i")[scene]; if (seg) seg.style.width = Math.min(100, (t / DUR) * 100) + "%"; }

    // scene-specific target updates
    if (scene === 0) {
      const th = now * 0.00022;
      for (const p of P) { const q = project(p.X, p.Y, p.Z, th); p.tx = q[0]; p.ty = q[1]; p.ta = 0.3 + 0.45 * ((1 - q[2]) / 2); p.depth = q[2]; }
    } else if (scene === 2 && !switched && t > DUR * 0.42) {
      switched = true;
      const pts = stack(bayes.postDraws, bayes.lo, bayes.hi, bayes.bins, bayes.step);
      P.forEach((p, i) => { if (i < bayes.m) { p.tx = pts[i][0]; p.ty = pts[i][1]; p.ta = 0.8; p.col = 0; } });
    } else if (scene === 3) {
      for (const p of P) if (p.dest && !p.dropped && t > p.dropAt) { p.dropped = true; p.ty = p.dest[1]; p.ta = 0.75; p.y = plot.y - 30; p.x = p.dest[0]; p.a = 0.6; }
    }

    ctx.clearRect(0, 0, W, H);
    overlay(t, now);

    const k = (scene === 0 && t > 1200 ? 0.006 : 0.0016) * dt, damp = Math.pow(0.85, rdt / 16), time = now * 0.001;
    const drift = scene === 0 ? 0 : 0.5;
    for (const p of P) {
      p.vx += (p.tx + Math.sin(time * .7 + p.wob) * drift - p.x) * k;
      p.vy += (p.ty + Math.cos(time * .6 + p.wob) * drift - p.y) * k;
      const mx = p.x - mouse.x, my = p.y - mouse.y, md = mx * mx + my * my;
      if (md < 5000) { const f = (1 - md / 5000) * 0.4, m = Math.sqrt(md) || 1; p.vx += (mx / m) * f; p.vy += (my / m) * f; }
      p.vx *= damp; p.vy *= damp; p.x += p.vx; p.y += p.vy;
      p.a += (p.ta - p.a) * 0.06;
      if (p.a < 0.01) continue;
      const r = scene === 0 ? p.r * (1.15 - 0.35 * (p.depth || 0)) : p.r;
      ctx.fillStyle = p.col < 0 ? ink(p.a) : rgba(pal.cls[p.col], p.a);
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.2832); ctx.fill();
    }
  }

  function start() { if (!raf && visible) { last = 0; raf = requestAnimationFrame(frame); } }
  function stop() { cancelAnimationFrame(raf); raf = 0; }

  hero.addEventListener("pointermove", e => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  hero.addEventListener("pointerleave", () => { mouse.x = mouse.y = -1e4; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }, { threshold: 0.02 }).observe(hero);
  document.addEventListener("visibilitychange", () => { document.hidden ? stop() : start(); });
  addEventListener("resize", () => { clearTimeout(resize.t); resize.t = setTimeout(resize, 150); });
  document.addEventListener("themechange", readPalette);

  if (reel) {
    reel.innerHTML = SCENES.map((s, i) => `<button class="seg" aria-label="Scene ${i + 1}: ${s.t}"><i></i></button>`).join("");
    reel.querySelectorAll(".seg").forEach((b, i) => b.addEventListener("click", () => setScene(i)));
  }
  const ICON_PAUSE = '<svg viewBox="0 0 12 12" fill="currentColor"><rect x="2" y="1.5" width="3" height="9" rx="1"/><rect x="7" y="1.5" width="3" height="9" rx="1"/></svg>';
  const ICON_PLAY = '<svg viewBox="0 0 12 12" fill="currentColor"><path d="M3 1.5v9l7.5-4.5z"/></svg>';
  if (playBtn) {
    const sync = () => { playBtn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY; playBtn.setAttribute("aria-label", playing ? "Pause animation" : "Play animation"); };
    playBtn.addEventListener("click", () => { playing = !playing; if (playing) sceneStart = fnow(); sync(); });
    sync();
  }

  readPalette();
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { resize(); start(); });
})();
