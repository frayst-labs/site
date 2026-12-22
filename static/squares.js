// frayst.com: every drawing on the live page is made of the same small squares, the ones in the logo. In the hero they
// go from an agent's logs, to the logo, to a test, to five scored options; green always marks the option to pick, and a
// loose square is a change nobody asked for. Illustration only: no real numbers and no customer in any of it.
// Without this file the text stands alone; with reduced motion, and on paper, each drawing shows its last frame.
(function () {
  var root = document.documentElement, mq = window.matchMedia ? function (q) { return matchMedia(q); } : function () { return { matches: false }; };
  var still = mq("(prefers-reduced-motion: reduce)").matches, paper = false, run = !still, clock = 0, last = 0, items = [], C = {};
  var TAU = Math.PI;
  function rnd(i) { var x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }
  function cl(x) { return Math.max(0, Math.min(1, x)); }
  function ez(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function mix(a, b, e) { return "rgb(" + a.map(function (v, j) { return Math.round(v + (b[j] - v) * e); }).join() + ")"; }
  function hex(name, fallback) {
    var v = getComputedStyle(root).getPropertyValue(name).trim(), m = /^#([0-9a-f]{6})$/i.exec(v);
    return m && !paper ? [0, 2, 4].map(function (k) { return parseInt(m[1].substr(k, 2), 16); }) : fallback;
  }
  function colours() { C = { ink: hex("--ink", [20, 20, 20]), grey: hex("--grey", [184, 184, 184]), mid: hex("--muted", [92, 92, 92]), go: hex("--go", [0, 134, 75]) }; }
  function fit(c) {
    var d = Math.min(2, window.devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight, g = c.getContext("2d");
    c.width = Math.round(w * d); c.height = Math.round(h * d); g.setTransform(d, 0, 0, d, 0, 0);
    return { g: g, w: w, h: h };
  }

  // ---------- hero ----------
  var MARK = [[0, 0, 44, 92], [44, 0, 50.5, 8], [44, 14, 45.5, 8], [44, 28, 10.5, 8], [44, 42, 22.5, 8], [44, 56, 28.5, 8], [44, 70, 6.5, 8], [44, 84, 3.5, 8], [74, 42, 12, 8]];
  var COLS = [15, 21, 26, 20, 31], LOOSE = [3, 1, 1, 5, 0], LINE = 29, N = 345;
  var WORK = ["work", 2.7, "Your agent\u2019s real work", "Logs you already have: code, servers, billing."], LOGO = ["logo", 2.2, "goes into Frayst", "Your data stays inside your VPC."],
      TEST = ["grid", 2.2, "and becomes a test.", "200+ new tasks no option has seen before."], TAKE = "Five options take it.", RULES = "Same tasks and rules. Loose squares are unwanted changes.";
  var STORY = [WORK, LOGO, TEST, ["win", 2.6, TAKE, RULES], ["win!", 5.4, "Switch.", "Your model clears the line, with no new unintended changes."]];

  function film(box) {
    var c = box.querySelector("canvas"), head = box.querySelector("b"), sub = box.querySelector(".cap span"), names = JSON.parse(c.dataset.options);
    var g, W, H, cell, small, F = {}, P = null, i = 0, t0 = 0;
    var order = Array.from({ length: N }, function (_, k) { return k; }).sort(function (a, b) { return rnd(a) - rnd(b); });
    function build() {
      W = c.clientWidth; small = W < 460; cell = W / 35;
      var lab = small ? 20 : 25, k, a, b, r; H = Math.round(5 * (3 * cell + lab) + 26); c.style.height = H + "px"; g = fit(c).g;
      F = { work: [], logo: [], grid: [], win: [] };
      for (k = 0; k < N; k++) { // rows of short dashes, like a log
        r = k % 14; a = Math.floor(k / 14);
        F.work.push({ x: (a + rnd(r) * 4 + Math.floor((a + r) / 4) * 1.1) * cell * 1.12, y: 14 + r * (H - 28) / 13, s: cell * 0.5, c: rnd(k * 3) > 0.84 ? "ink" : "grey", flow: 16 + rnd(r + 40) * 20 });
      }
      var u = H * 0.84 / 92, ox = (W - 94 * u) / 2, oy = H * 0.08;
      MARK.forEach(function (m) { var n = Math.max(1, Math.round(m[2] / 4)), q = Math.round(m[3] / 4); for (a = 0; a < n; a++) for (b = 0; b < q; b++) F.logo.push({ x: ox + (m[0] + (a + 0.5) * m[2] / n) * u, y: oy + (m[1] + (b + 0.5) * 4) * u, s: 3.44 * u, c: "ink" }); });
      var gs = Math.min(W * 0.94 / 23, H * 0.9 / 15);
      for (k = 0; k < N; k++) F.grid.push({ x: W / 2 + ((k % 23) - 11) * gs, y: H / 2 + (Math.floor(k / 23) - 7) * gs, s: gs * 0.66, c: "ink" });
      COLS.forEach(function (n, r) {
        var top = 20 + r * (3 * cell + lab) + lab;
        for (a = 0; a < n; a++) for (b = 0; b < 3; b++) {
          var id = a * 3 + b, left = n * 3 - 1 - id, off = left >= 0 && left < LOOSE[r];
          F.win.push({ r: r, x: (a + 0.5 + (off ? 1.1 + rnd(id) * 0.8 : 0)) * cell, y: top + (b + 0.5) * cell + (off ? (rnd(id + 9) - 0.5) * cell * 0.7 : 0), s: cell * 0.8, c: r === 4 ? "ink" : r === 2 ? "mid" : "grey" });
        }
      });
      while (F.win.length < N) F.win.push({ r: 0, x: 0, y: H, s: 0, c: "grey" });
      F.win.lab = [0, 1, 2, 3, 4].map(function (r) { return 13 + r * (3 * cell + lab) + lab; });
    }
    function at(f, k) { return F[f][f === "logo" ? order[k] : f === "grid" ? (k * 7) % N : k]; }
    function name(k) { return STORY[(k + STORY.length) % STORY.length][0].replace("!", ""); }
    function say() { var s = STORY[i]; head.textContent = s[2]; head.className = s[0].slice(-1) === "!" ? "ans" : ""; sub.textContent = s[3]; }
    function draw(t) {
      var end = still || paper; if (end && i !== 4) { i = 4; say(); }
      if (!end && t - t0 > STORY[i][1]) { t0 = t; i = (i + 1) % STORY.length; say(); }
      var e0 = end ? 9 : t - t0, cur = name(i), prev = name(i - 1), ans = STORY[i][0].slice(-1) === "!", bars = cur === "win", first = !end && t < STORY[0][1], best = 4, k;
      g.clearRect(0, 0, W, H);
      if (bars) {
        var x0 = LINE * cell; g.globalAlpha = ans ? 1 : cl((e0 - 0.9) / 0.5); g.strokeStyle = mix(C.ink, C.ink, 0); g.lineWidth = 1.2; g.setLineDash([4, 4]);
        g.beginPath(); g.moveTo(x0, 20); g.lineTo(x0, H); g.stroke(); g.setLineDash([]);
        g.fillStyle = mix(C.mid, C.mid, 0); g.font = "500 12.5px Inter, Arial, sans-serif"; g.textAlign = "right"; g.fillText("the line: +5 points", Math.min(W, x0 + 58), 12); g.textAlign = "left";
        names.forEach(function (n, r) { var h = ans && r === best; g.fillStyle = h ? mix(C.go, C.go, 0) : mix(C.ink, C.ink, 0); g.font = (h ? 700 : 500) + " " + (small ? 12 : 13.5) + "px Inter, Arial, sans-serif"; g.fillText(n, 0, F[cur].lab[r]); });
        g.globalAlpha = 1;
      }
      for (k = 0; k < N; k++) {
        var a = at(prev, k), b = at(cur, k), e = ans || first ? 1 : ez(cl((e0 - rnd(k + 5) * 0.5 - (bars ? b.x / W * 0.45 : 0)) / 0.95));
        var ax = prev === "work" ? ((a.x + t * a.flow) % (W + 40)) - 20 : a.x, bx = cur === "work" ? ((b.x + t * b.flow) % (W + 40)) - 20 : b.x;
        var x = ax + (bx - ax) * e, y = a.y + (b.y - a.y) * e + Math.sin(TAU * e) * (rnd(k + 77) - 0.5) * 70, s = a.s + (b.s - a.s) * e;
        if (P) { var dx = x - P[0], dy = y - P[1], q = Math.sqrt(dx * dx + dy * dy) || 1, f = Math.max(0, 1 - q / 64); x += dx / q * f * f * 26; y += dy / q * f * f * 26; }
        if (s < 0.3) continue;
        var pick = ans && b.r === best, w = pick ? cl((e0 - b.x / W * 0.5) / 0.4) : 0;
        g.fillStyle = pick ? mix(C[b.c], C.go, w) : mix(C[a.c], C[b.c], e); if (pick) s *= 1 + 0.16 * Math.sin(TAU * w);
        g.fillRect(x - s / 2, y - s / 2, s, s);
      }
    }
    c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); P = [e.clientX - r.left, e.clientY - r.top]; });
    c.addEventListener("pointerleave", function () { P = null; });
    items.push({ el: c, size: build, draw: draw });
    if (!still) say(); // the page's own caption is the last frame's
    return { go: function (k, t) { i = k; t0 = clock - t; say(); } };
  }

  // ---------- small drawings: each gets (seconds, last frame?) and loops by itself ----------
  function grid(q, cols, rows, z, p, x0, y0, on, colour) { // squares that fill in; empty ones keep an outline
    for (var k = 0; k < cols * rows; k++) {
      var a = Math.floor(k / rows), r = k % rows, f = on(k, a, r), x = x0 + a * p, y = y0 + r * p;
      if (f < 1) { q.strokeStyle = mix(C.grey, C.grey, 0); q.lineWidth = 1.2; q.strokeRect(x + 0.6, y + 0.6, z - 1.2, z - 1.2); }
      if (f > 0) { var s = z * f; q.fillStyle = colour; q.fillRect(x + (z - s) / 2, y + (z - s) / 2, s, s); }
    }
  }
  function dashes(q, x0, x1, y) { q.strokeStyle = mix(C.ink, C.ink, 0); q.lineWidth = 1.2; q.setLineDash([4, 4]); q.beginPath(); q.moveTo(x0, y); q.lineTo(x1, y); q.stroke(); q.setLineDash([]); }
  function rows3(done, colour) { // three rows of tasks across the width, filled from the left up to done(width share) at time u
    return function (q, w, h, u) { var cols = Math.floor((w + 4) / 15); grid(q, cols, 3, 11, 15, 0, 1, function (k, a) { return cl((done(u) * cols - a - rnd(k + 60) * 1.2) * 8); }, colour()); };
  }
  var LOOP = 9, OUT = 8.4; // seconds: most of each loop is the finished picture
  function climb(u) { return cl((u - 0.4) / 3.6) * 1.12 * (1 - cl((u - OUT) / 0.5)); }
  var TURN = Array.from({ length: 48 }, function (_, k) { return k; }).sort(function (a, b) { return rnd(a + 60) - rnd(b + 60); });
  function honest(u) { return climb(u) * 0.74; }
  var ink = function () { return mix(C.ink, C.ink, 0); }, go = function () { return mix(C.go, C.go, 0); };
  var DRAW = {
    build: function (q, w, h, u) { // log lines tidy themselves into tasks: empty boxes, which the next drawing fills in
      var e = cl((u - 0.7) / 1.6) - cl((u - OUT) / 0.7);
      for (var k = 0; k < 48; k++) {
        var r = k % 6, a = Math.floor(k / 6), f = ez(cl(e * 1.35 - rnd(k) * 0.35)), x = a * 13.5 + rnd(r) * 34 + Math.floor((a + r) / 3) * 9, y = 5 + r * 17, s = 6 + 5 * f;
        x += (a * 15 - x) * f; y += (2 + r * 15 - y) * f;
        q.globalAlpha = 1 - f; q.fillStyle = mix(C.grey, C.grey, 0); q.fillRect(x, y, s, s); q.globalAlpha = f; q.strokeStyle = ink(); q.lineWidth = 1.2; q.strokeRect(x + 0.6, y + 0.6, s - 1.2, s - 1.2); q.globalAlpha = 1;
      }
    },
    train: function (q, w, h, u) { var e = climb(u) / 1.12 * 42; grid(q, 8, 6, 11, 15, 0, 2, function (k) { return cl(e - TURN.indexOf(k)); }, ink()); }, // learns 42 of the 48
    prove: function (q, w, h, u) { // the last column has to cross the line, and turns green when it does
      [3, 4, 5, 4, 7].forEach(function (n, a) {
        for (var b = 0; b < n; b++) { var s = 11 * ez(cl((u - 0.3 - a * 0.28 - b * 0.1) / 0.3)) * (1 - cl((u - OUT) / 0.5)); if (s > 0.2) { q.fillStyle = a === 4 ? mix(C.ink, C.go, cl((u - 2.7 - b * 0.05) / 0.3)) : mix(C.grey, C.grey, 0); q.fillRect(a * 24 + (11 - s) / 2, 97 - (b + 1) * 13.6 + (11 - s) / 2, s, s); } }
      });
      dashes(q, 0, 130, 97 - 5.7 * 13.6);
    },
    // reward hacking: one score fills up with almost no work behind it; the other rises only as far as the work does
    "reply-score": rows3(climb, ink), "reply-real": rows3(function (u) { return Math.min(climb(u), 0.16); }, ink),
    "result-score": rows3(honest, ink), "result-real": rows3(honest, go),
    vpc: function (q, w, h, u) { // logs cross a line inside the customer's network; personal data (solid) comes out the other side as an empty stand-in
      var sm = w < 560, p = sm ? 10.5 : 15, z = sm ? 7.5 : 11, cols = Math.floor(w * 0.27 / p), gx = Math.round(w / 2) + 0.5, rx = w - cols * p + p - z, out = 1 - cl((u - OUT) / 0.5), k;
      q.font = "500 " + (sm ? 11 : 13) + "px Inter, Arial, sans-serif"; q.fillStyle = mix(C.mid, C.mid, 0); q.fillText("Your logs", 0, 12);
      q.textAlign = "center"; q.fillText("Names swapped out", gx, 12); q.textAlign = sm ? "right" : "left"; q.fillText(sm ? "Test and model" : "The test and your model", sm ? w : rx, 12); q.textAlign = "left";
      q.strokeStyle = ink(); q.lineWidth = 1.2; q.setLineDash([4, 4]); q.beginPath(); q.moveTo(gx, 22); q.lineTo(gx, 30 + 7 * p); q.stroke(); q.setLineDash([]);
      for (k = 0; k < cols * 7; k++) {
        var a = Math.floor(k / 7), r = k % 7, lx = (a * 1.22 + rnd(r) * 1.2 + Math.floor((a + r) / 4) * 0.8) * p, y = 30 + r * p, own = rnd(k * 3 + 1) > 0.78, s = z * 0.72;
        q.fillStyle = own ? ink() : mix(C.grey, C.grey, 0); q.fillRect(lx, y + (z - s) / 2, s, s);
        var e = ez(cl((u - 0.4 - (1 - a / cols) * 1.8 - rnd(k) * 0.5) / 1.9)); if (!e || !out) continue;
        var x = lx + (rx + a * p - lx) * e; s = z * (0.72 + 0.28 * e); q.globalAlpha = out;
        if (own && x + s > gx) { q.strokeStyle = ink(); q.lineWidth = 1.2; q.strokeRect(x + 0.6, y + (z - s) / 2 + 0.6, s - 1.2, s - 1.2); } else q.fillRect(x, y + (z - s) / 2, s, s);
        q.globalAlpha = 1;
      }
    },
    mark: function (q, w, h, u) { // the page ends where the squares come from: they gather into the logo
      var c = Math.min(w / 23.5, h / 23), n = 0, out = 1 - cl((u - OUT) / 0.5);
      q.fillStyle = ink(); q.globalAlpha = out;
      MARK.forEach(function (m) {
        var cols = Math.max(1, Math.round(m[2] / 4)), rows = Math.round(m[3] / 4), step = m[2] / cols;
        for (var a = 0; a < cols; a++) for (var b = 0; b < rows; b++) {
          var k = n++, e = ez(cl((u - 0.2 - rnd(k) * 0.9) / 1.5)), s = c * (0.5 + 0.36 * e), x = (m[0] + (a + 0.5) * step) / 4 * c, y = (m[1] / 4 + b + 0.5) * c;
          x += (rnd(k + 400) * w - x) * (1 - e); y += (rnd(k + 800) * h - y) * (1 - e); q.fillRect(x - s / 2, y - s / 2, s, s);
        }
      });
      q.globalAlpha = 1;
    },
    five: function (q, w, h, u) { // the last squares are the winning margin
      grid(q, 12, 2, 11, 15, 0, 8, function () { return 1; }, mix(C.grey, C.grey, 0)); grid(q, 12, 2, 11, 15, 0, 50, function () { return 1; }, ink());
      for (var k = 0; k < 10; k++) { var a = Math.floor(k / 2), s = 11 * ez(cl((u - 0.6 - a * 0.28) / 0.35)) * (1 - cl((u - OUT) / 0.5)); if (s > 0.2) { q.fillStyle = go(); q.fillRect((12 + a) * 15 + (11 - s) / 2, 50 + (k % 2) * 15 + (11 - s) / 2, s, s); } }
    },
    many: function (q, w, h, u) { var p = Math.min(11, w / 25), e = climb(u); grid(q, 25, 8, p - 3, p, 0, 2, function (k) { return cl((e * 1.1 - rnd(k + 11)) * 9); }, ink()); }, // exactly 200 of them
    none: function (q, w, h, u) { // loose squares show up, get caught, and only their empty outlines are left
      grid(q, 11, 3, 11, 15, 0, 20, function () { return 1; }, ink());
      for (var k = 0; k < 5; k++) { var x = 180 + k * 15 + rnd(k) * 6, y = 14 + rnd(k + 30) * 44, gone = cl((u - 1.4 - k * 0.35) / 0.4) * (1 - cl((u - OUT) / 0.5)), s = 11 * (1 - gone); q.strokeStyle = mix(C.grey, C.grey, 0); q.lineWidth = 1.2; q.setLineDash([2.5, 2.5]); q.strokeRect(x + 0.6, y + 0.6, 9.8, 9.8); q.setLineDash([]); if (s > 0.3) { q.fillStyle = ink(); q.fillRect(x + (11 - s) / 2, y + (11 - s) / 2, s, s); } }
    }
  };
  function mini(c) {
    var d, f = DRAW[c.dataset.squares]; if (!f) return;
    items.push({ el: c, size: function () { d = fit(c); }, draw: function (t) { d.g.clearRect(0, 0, d.w, d.h); f(d.g, d.w, d.h, still || paper ? 5.6 : t % LOOP); } });
  }

  function all(force) { items.forEach(function (m) { if (force || m.seen) m.draw(clock); }); }
  function loop(ts) { var dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts; if (run) { clock += dt; all(); } requestAnimationFrame(loop); }
  function start() {
    colours();
    var box = document.querySelector(".film"), f = box && film(box);
    document.querySelectorAll("canvas[data-squares]").forEach(mini);
    if (!items.length) return;
    items.forEach(function (m) { m.size(); m.seen = !("IntersectionObserver" in window); });
    if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { items.forEach(function (m) { if (m.el === e.target) { m.seen = e.isIntersecting; if (m.seen && !run) m.draw(clock); } }); }); }, { rootMargin: "80px" }); items.forEach(function (m) { io.observe(m.el); }); }
    var btn = document.querySelector(".film button");
    if (btn) { btn.hidden = still; btn.addEventListener("click", function () { run = !run; btn.textContent = run ? "Pause" : "Play"; btn.setAttribute("aria-label", run ? "Pause the animations" : "Play the animations"); }); }
    var again = function () { colours(); items.forEach(function (m) { m.size(); }); all(true); };
    addEventListener("resize", again); new MutationObserver(again).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    var dark = mq("(prefers-color-scheme: dark)"); if (dark.addEventListener) dark.addEventListener("change", again);
    addEventListener("beforeprint", function () { paper = true; again(); }); addEventListener("afterprint", function () { paper = false; again(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { all(true); });
    all(true); if (!still) requestAnimationFrame(loop);
    window.fraystFilm = f; // for screenshots: fraystFilm.go(step, seconds)
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
