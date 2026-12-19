// site.js: shared behaviour for every page: scroll fade-in and the Ask me panel.
(() => {
  // Mark the current page in the menu.
  const page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".topnav a[data-page]").forEach(a => a.classList.toggle("here", a.dataset.page === page));

  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add("in")), { threshold: .08 });
  document.querySelectorAll(".fade").forEach(el => io.observe(el));

  // Ask me: the hosted chat loads only when the visitor opens the panel.
  const CHAT_URL = "https://01a28f92-b023-584a-c721-a5bf4b7b0320.share.connect.posit.cloud/";
  const fab = Object.assign(document.createElement("button"), { className: "ask-fab", type: "button", textContent: "Ask me about my work" });
  const panel = document.createElement("div");
  panel.className = "ask-panel"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Ask me");
  panel.innerHTML = `<div class="ask-head"><div class="av">KL</div><div class="who"><b>Ask me</b><span>An AI version of me. It can be wrong.</span></div>
    <button type="button" aria-label="Close">×</button></div>
    <div class="ask-body"><div class="wait"><i></i><span>Ask about any project, method or tool on this site.</span></div></div>`;
  document.body.append(fab, panel);
  let loaded = false;
  const open = () => {
    panel.classList.add("open"); fab.classList.add("hidden");
    if (loaded) return; loaded = true;
    const f = Object.assign(document.createElement("iframe"), { src: CHAT_URL + "?theme=dark", title: "Ask me (AI)" });
    panel.querySelector(".ask-body").appendChild(f);
  };
  const close = () => { panel.classList.remove("open"); fab.classList.remove("hidden"); };
  fab.addEventListener("click", open);
  panel.querySelector(".ask-head button").addEventListener("click", close);
  document.addEventListener("click", e => { if (e.target.closest("[data-ask]")) { e.preventDefault(); open(); } });
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
})();
