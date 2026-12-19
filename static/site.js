// frayst.com: theme toggle, the task-grid readout, and the live page's motion (Proof Card cycle, countdown,
// count-up, scroll reveal). Everything is plain HTML first: without this file, or with reduced motion, it all holds still.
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

    // Days left until a date, e.g. the OpenAI shutdown. Static text without JS is just the date.
    document.querySelectorAll(".countdown[data-until]").forEach(function (el) {
      var p = el.dataset.until.split("-"), days = Math.ceil((Date.UTC(+p[0], p[1] - 1, +p[2]) - Date.now()) / 864e5);
      el.textContent = days > 1 ? " · " + days + " days left" : days === 1 ? " · 1 day left" : days === 0 ? " · today" : " · now switched off";
    });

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
    document.querySelectorAll(".count[data-to]").forEach(function (el) { el.textContent = "0"; counter.observe(el); });

    // The example Proof Card: one go, then the two ways to get a no-go. Illustration only; no real numbers.
    var demo = document.querySelector("[data-demo]");
    if (demo) {
      var bars = demo.querySelectorAll(".demo-track i"), fx = demo.querySelector(".demo-fx b"),
          stamp = demo.querySelector(".demo-stamp"), why = demo.querySelector(".demo-why"), k = 0;
      var cases = [
        { w: [.34, .58, .66, .62, .8], fx: "0", go: true, why: "Clears the line, no new mistakes. Switch to your own model." },
        { w: [.34, .58, .66, .61, .665], fx: "0", go: false, why: "Not enough better. Use the paid model with improved instructions." },
        { w: [.34, .58, .66, .63, .78], fx: "+3", go: false, why: "Better, but makes new mistakes. Use the paid model with improved instructions." }
      ];
      var showCase = function (c) {
        bars.forEach(function (b, i) { b.style.setProperty("--w", c.w[i]); });
        demo.classList.add("swap");
        setTimeout(function () {
          fx.textContent = c.fx; stamp.textContent = c.go ? "GO" : "NO-GO"; why.textContent = c.why;
          demo.classList.toggle("nogo", !c.go); demo.classList.toggle("fxbad", c.fx !== "0"); demo.classList.remove("swap");
        }, 750);
      };
      bars.forEach(function (b) { b.style.setProperty("--w", 0); });
      requestAnimationFrame(function () { requestAnimationFrame(function () { showCase(cases[0]); }); });
      setInterval(function () { if (!document.hidden) { k = (k + 1) % cases.length; showCase(cases[k]); } }, 5000);
    }
  });
})();
