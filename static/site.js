// frayst.com: theme toggle, the task-grid readout, and the live page's motion (count-up, scroll reveal;
// the animated squares are in squares.js). Everything is plain HTML first: without this file, or with reduced motion, it all holds still.
(function () {
  var root = document.documentElement;
  var still = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var io = "IntersectionObserver" in window;
  if (!still && io) root.classList.add("motion"); // set before first paint, so revealed sections never flash
  function stored() { try { return localStorage.getItem("theme"); } catch (e) { return null; } }
  function store(v) { try { localStorage.setItem("theme", v); } catch (e) {} }
  function current() {
    return root.dataset.theme || (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  }
  var saved = stored();
  if (saved) root.dataset.theme = saved;

  document.addEventListener("DOMContentLoaded", function () {
    var btns = document.querySelectorAll("button.theme");
    function label() {
      var dark = current() === "dark";
      btns.forEach(function (b) { b.setAttribute("aria-checked", dark ? "true" : "false"); if (!b.classList.contains("switch")) b.textContent = dark ? "Light" : "Dark"; });
    }
    label();
    btns.forEach(function (b) { b.addEventListener("click", function () { var next = current() === "dark" ? "light" : "dark"; root.dataset.theme = next; store(next); label(); }); });

    var grid = document.querySelector(".tasks"), out = document.querySelector(".readout");
    if (grid && out) {
      var words = { h: "a wrong answer got full marks", k: "the grader held", b: "not counted yet, being re-checked" };
      function show(e) {
        var t = e.target; if (t.tagName !== "I") return;
        var n = +t.dataset.n, s = "Task " + t.dataset.i + " of " + grid.children.length + " · difficulty tier " + t.dataset.t + " · " + words[t.dataset.o];
        if (t.dataset.o === "h") s += " (" + n + " proven finding" + (n === 1 ? "" : "s") + ")";
        out.textContent = s;
      }
      grid.addEventListener("mouseover", show);
      grid.addEventListener("focusin", show);
    }

    if (still || !io) return;

    // Sections after the first rise in as they reach the screen.
    var reveal = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); reveal.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll("main > section").forEach(function (s) { reveal.observe(s); });

    // Headline numbers count up once, when seen.
    var counter = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        counter.unobserve(e.target);
        var el = e.target, to = +el.dataset.to, t0 = 0;
        function step(t) { t0 = t0 || t; var k = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    var counts = document.querySelectorAll(".count[data-to]");
    counts.forEach(function (el) { el.textContent = "0"; counter.observe(el); });
    addEventListener("beforeprint", function () { // paper shows the finished numbers, wherever the reader had scrolled to
      counts.forEach(function (el) { counter.unobserve(el); el.textContent = el.dataset.to; });
    });
  });
})();
