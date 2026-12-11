// The site passes ?theme=light or ?theme=dark so the chat matches the page around it.
(function () {
  var t = new URLSearchParams(location.search).get("theme");
  document.documentElement.dataset.theme = t === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-bs-theme", t === "light" ? "light" : "dark");
})();
