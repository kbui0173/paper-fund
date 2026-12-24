"use strict";
(function () {
  var R = document.documentElement; R.classList.add("ready");  // the class is not "js": with a missing or very old script the page shows all parts, introduction first
  // Each visit to the front door starts at the introduction, also when an old tab still has #home in its address.
  if (/^#home$/i.test(location.hash)) try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { }
  var door = location.hash.length < 2 || /^#home$/i.test(location.hash); if (door) R.classList.add("intro");
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)"), NS = "http://www.w3.org/2000/svg", D, pages, tip, cur, seen = false;
  var usd = function (x, d) { return (x < 0 ? "\u2212" : "") + "$" + Math.abs(x).toLocaleString("en-US", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  var MON = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" "), day = function (d, y) { var p = d.split("-"); return +p[2] + " " + MON[p[1] - 1] + (y ? " " + p[0] : ""); };

  /* ---------- small box that follows the pointer */
  function show(text, x, y) {
    tip.textContent = text; tip.hidden = false; var b = tip.getBoundingClientRect();
    tip.style.left = Math.max(8, Math.min(innerWidth - b.width - 8, x + 14)) + "px"; tip.style.top = (y + b.height + 24 > innerHeight ? y - b.height - 12 : y + 16) + "px";
  }
  function hide() { tip.hidden = true; }

  /* ---------- pages */
  function go(h, quiet) {
    var want = (h || "intro").toLowerCase(), old = cur, el = document.getElementById("p-" + want) || document.getElementById("p-home"); if (el === cur) { if (!quiet) scrollTo(0, 0); return; }
    pages.forEach(function (p) { p.classList.toggle("on", p === el); }); cur = el; hide(); $("#msg").textContent = "";
    var id = el.id.slice(2), front = id === "intro"; if (front) seen = true; R.classList.toggle("intro", front); $(".brand").hash = front ? "intro" : "home"; $("#first").hidden = seen; $$(".key").forEach(function (k) { var on = k.dataset.h === id || (el.classList.contains("stock") && k.dataset.h === "list"); if (on) { k.setAttribute("aria-current", "page"); if (k.parentNode.scrollWidth > innerWidth) k.parentNode.scrollLeft = k.offsetLeft - 60; } else k.removeAttribute("aria-current"); });
    document.title = (id === "home" || front ? "" : $("h1", el).textContent + " | ") + "Paper Fund Terminal"; charts(el); rosette.run(id === "home");
    if (old) { scrollTo(0, 0); if (!quiet) $("h1", el).focus({ preventScroll: true }); }
  }
  function open(h) { if (location.hash === "#" + h) go(h); else location.hash = h; }

  /* ---------- command line */
  function command() {
    var f = $("#cmd"), i = $("#ci"), l = $("#cl"), hits = [], at = -1;
    function find(q) {
      q = q.trim().toUpperCase(); if (!q) return D.cmd.slice();
      var s = function (c) { var k = " " + c.k + " " + c.n.toUpperCase(); return c.c === q ? 0 : c.c.indexOf(q) === 0 ? 1 : k.indexOf(" " + q) >= 0 ? 2 : 9; };
      return D.cmd.map(function (c, n) { return [s(c), n, c]; }).filter(function (x) { return x[0] < 9; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; });
    }
    function mark(n) { at = n; $$("li", l).forEach(function (e, k) { e.setAttribute("aria-selected", k === n); if (k === n) { i.setAttribute("aria-activedescendant", e.id); e.scrollIntoView({ block: "nearest" }); } }); if (n < 0) i.removeAttribute("aria-activedescendant"); }
    function draw() {
      hits = find(i.value); l.textContent = ""; hits.forEach(function (c, n) { var e = document.createElement("li"), b = document.createElement("b"); e.id = "o" + n; e.setAttribute("role", "option"); b.textContent = c.c; e.append(b, c.n); e.addEventListener("pointerdown", function (v) { v.preventDefault(); }); e.addEventListener("click", function () { run(c); }); l.append(e); });
      l.hidden = !hits.length; i.setAttribute("aria-expanded", !!hits.length); mark(i.value.trim() && hits.length ? 0 : -1);
    }
    function shut() { l.hidden = true; i.setAttribute("aria-expanded", "false"); mark(-1); }
    function run(c) { i.value = ""; shut(); i.blur(); open(c.h); if (c.run) setTimeout(function () { crash.run(c.run); var g = $("#crash"); if (g) g.scrollIntoView({ block: "start", behavior: calm.matches ? "auto" : "smooth" }); }, 420); }
    i.addEventListener("input", function () { $("#msg").textContent = ""; draw(); }); i.addEventListener("focus", draw); i.addEventListener("click", function () { if (l.hidden) draw(); }); i.addEventListener("blur", shut);
    i.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (l.hidden) draw(); else if (hits.length) mark((at + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length); }
      else if (e.key === "Escape") { $("#msg").textContent = ""; i.value = ""; shut(); i.blur(); }
    });
    f.addEventListener("submit", function (e) { e.preventDefault(); var q = i.value.trim(); if (!q && at < 0) { i.focus(); return; } var c = hits[at] || find(q)[0]; if (c) run(c); else { $("#msg").textContent = "No page has the code " + q.toUpperCase().slice(0, 20) + ". Type HELP to see all codes."; i.select(); shut(); } });
    document.addEventListener("keydown", function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || cur.id === "p-intro" || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === "/" || e.key === "?") { e.preventDefault(); if (e.key === "?") open("help"); else i.focus(); }
      else if (e.key === "[" || e.key === "]") { var k = $$(".key").map(function (a) { return a.dataset.h; }), n = k.indexOf(cur.id.slice(2)); open(k[((n < 0 ? 2 : n) + (e.key === "]" ? 1 : -1) + k.length) % k.length]); }
      else if (/^[a-z]$/i.test(e.key)) i.focus(); /* the letter then lands in the command line */
    });
  }

  /* ---------- New York clock and market hours, from the calendar in the page */
  function clock() {
    var ny = $("#ny"), mk = $("#mk"), F = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
    var last = (D.hol[D.hol.length - 1] || "").slice(0, 4), iso = function (t) { return new Date(t).toISOString().slice(0, 10); };
    function tick() {
      var p = {}; F.formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; }); var d = p.year + "-" + p.month + "-" + p.day, s = p.hour * 3600 + p.minute * 60 + +p.second, U = Date.parse(d + "T00:00:00Z");
      var open = function (t) { var w = new Date(t).getUTCDay(); return w > 0 && w < 6 && D.hol.indexOf(iso(t)) < 0; };
      ny.textContent = "New York " + p.hour + ":" + p.minute + ":" + p.second; if (!last || p.year > last) { mk.textContent = "Market hours 9:30 to 16:00"; return; }
      var end = D.early.indexOf(d) >= 0 ? 46800 : 57600, left, word; if (open(U) && s >= 34200 && s < end) { left = end - s; word = "US market open, closes in "; }
      else { var n = 0; while (!(open(U + n * 864e5) && (n > 0 || s < 34200)) && n < 9) n++; left = n * 86400 + 34200 - s; word = "US market closed, opens in "; }
      var h = Math.floor(left / 3600), m = Math.floor(left % 3600 / 60); mk.textContent = word + (h > 47 ? Math.floor(h / 24) + " days " + h % 24 + " h" : h + " h " + m + " min");
    }
    tick(); setInterval(tick, 1000);
  }

  /* ---------- line charts */
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; }
  function line(box, o) {
    if (!box._w) { box._w = 1; box.tabIndex = 0; new ResizeObserver(function () { if (box.clientWidth && box.clientWidth !== box._cw) { box._cw = box.clientWidth; line(box, o); } }).observe(box); }
    var W = box.clientWidth, H = box.clientHeight, L = 8, Rm = W < 560 ? 12 : 128, T = 26, B = 28, n = o.d.length; if (!W) return; box.textContent = "";
    var all = [].concat.apply([], o.s.map(function (s) { return s.v; })), lo = Math.min.apply(0, all), hi = Math.max.apply(0, all), ref = o.ref;
    if (ref && ref > lo * .45 && ref < hi * 2.2) { lo = Math.min(lo, ref); hi = Math.max(hi, ref); } else ref = 0;
    var pad = (hi - lo) * .07 || hi * .01; lo -= pad; hi += pad; var x = function (i) { return L + (W - L - Rm) * (n > 1 ? i / (n - 1) : 0); }, y = function (v) { return T + (H - T - B) * (1 - (v - lo) / (hi - lo)); };
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, "aria-hidden": "true" }, box), raw = (hi - lo) / 4, mag = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 2.5, 5, 10].map(function (k) { return k * mag; }).filter(function (k) { return k >= raw; })[0];
    for (var v = Math.ceil(lo / st) * st; v <= hi; v += st) { el("line", { class: "gr", x1: L, x2: W - Rm, y1: y(v), y2: y(v) }, svg); el("text", { x: L, y: y(v) - 5 }, svg).textContent = usd(v, st < 1 ? 2 : 0); }
    if (n > 2) { var seen = 0; for (var i = 0; i < n; i++) { var k = Math.round(i * 4 / (n - 1)); if (Math.round(k * (n - 1) / 4) === i && seen++ < 5) el("text", { x: x(i), y: H - 6, "text-anchor": i ? i === n - 1 ? "end" : "middle" : "start" }, svg).textContent = day(o.d[i], 0); } }
    var used = [];
    if (ref) { el("line", { class: "lm", x1: L, x2: W - Rm, y1: y(ref), y2: y(ref) }, svg); if (Rm > 20) { el("text", { class: "lab", x: W - Rm + 10, y: y(ref) + 4 }, svg).textContent = "Limit " + usd(ref); used.push(y(ref)); } else el("text", { class: "lab", x: W - Rm, y: y(ref) - 6, "text-anchor": "end" }, svg).textContent = "Limit " + usd(ref); }
    o.s.forEach(function (s) { el("path", { class: s.c, d: "M" + s.v.map(function (v, i) { return x(i).toFixed(1) + " " + y(v).toFixed(1); }).join("L") }, svg); var e = y(s.v[n - 1]); el("circle", { class: s.c + "d", r: 5, cx: x(n - 1), cy: e }, svg); if (Rm > 20) { while (used.some(function (u) { return Math.abs(u - e) < 17; })) e += 6; used.push(e); el("text", { class: "lab", x: W - Rm + 12, y: e + 4 }, svg).textContent = s.n; } });
    var xh = el("line", { class: "xh", y1: T, y2: H - B, x1: 0, x2: 0, visibility: "hidden" }, svg), at = n - 1;
    function read(i, cx, cy) { at = Math.max(0, Math.min(n - 1, i)); xh.setAttribute("visibility", "visible"); xh.setAttribute("x1", x(at)); xh.setAttribute("x2", x(at)); var b = box.getBoundingClientRect(); show(day(o.d[at], 1) + "\n" + o.s.map(function (s) { return s.n + "  " + usd(s.v[at], 2); }).join("\n") + (o.ref ? "\nOur limit  " + usd(o.ref, 2) : ""), cx == null ? b.left + x(at) : cx, cy == null ? b.top + 30 : cy); }
    box.onpointermove = function (e) { var b = box.getBoundingClientRect(); read(Math.round((e.clientX - b.left - L) / (W - L - Rm) * (n - 1)), e.clientX, e.clientY); };
    box.onpointerleave = box.onblur = function () { hide(); xh.setAttribute("visibility", "hidden"); };
    box.onkeydown = function (e) { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); read(at + (e.key === "ArrowRight" ? 1 : -1) * (e.shiftKey ? 10 : 1)); } };
  }
  function charts(p) {
    $$("[data-chart]", p).forEach(function (b) {
      if (b.dataset.chart === "curve") { if (!b._leg) { b._leg = 1; var l = document.createElement("div"); l.className = "legend"; l.innerHTML = '<span><i class="k-l" style="color:var(--fundh)"></i>Our fund</span><span><i class="k-l" style="color:var(--sph)"></i>S&amp;P 500 fund</span>'; b.before(l); } line(b, { d: D.curve.map(function (c) { return c[0]; }), s: [{ n: "S&P 500 fund", c: "s", v: D.curve.map(function (c) { return c[2]; }) }, { n: "Our fund", c: "f", v: D.curve.map(function (c) { return c[1]; }) }] }); }
      else { var t = b.dataset.t, x = D.px.x[t]; line(b, { d: x ? x.d : D.px.d, ref: D.lim[t], s: [{ n: t, c: "f", v: x ? x.v : D.px.s[t] }] }); }
    });
  }

  /* ---------- the engraved ring: one year of prices, one closed line for each stock */
  var rosette = (function () {
    var c, g, W, H, r0, amp, rings, names, N, want = false, raf = 0, grow = 0, hand = -1, spin = 0, last = 0, off, held = false, GAP = .035, IN = 7;
    function prep() {
      c = $("#rosette"); if (!c) return; g = c.getContext("2d"); names = ["VOO"].concat(Object.keys(D.px.s).filter(function (t) { return t !== "VOO"; })); N = D.px.d.length;
      rings = names.map(function (t) { var v = D.px.s[t], m = v.reduce(function (a, b) { return a + Math.log(b); }, 0) / N; return v.map(function (x) { return Math.max(-1, Math.min(1, (Math.log(x) - m) / .62)); }); });
      new ResizeObserver(size).observe(c);
      c.addEventListener("pointermove", function (e) { var b = c.getBoundingClientRect(), a = Math.atan2(e.clientY - b.top - H / 2, e.clientX - b.left - W / 2) + Math.PI / 2; held = true; pick(((a / (2 * Math.PI)) % 1 + 1) % 1); });
      c.addEventListener("pointerleave", function () { held = false; if (calm.matches) { hand = -1; paint(); } });
      c.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); held = true; hand = Math.max(0, Math.min(N - 1, Math.round(hand < 0 ? N - 1 : hand) + (e.key === "ArrowRight" ? 1 : -1))); words(); paint(); } });
      c.addEventListener("blur", function () { held = false; });
      calm.addEventListener("change", function () { grow = 1; run(want); });
    }
    function pick(f) { hand = Math.max(0, Math.min(N - 1, (f - GAP / 2) / (1 - GAP) * (N - 1))); words(); if (!raf) paint(); }
    function words() { var i = Math.round(hand), d = names.map(function (t) { return [t, 100 * (D.px.s[t][i] / D.px.s[t][0] - 1)]; }).filter(function (x) { return x[0] !== "VOO"; }).sort(function (a, b) { return b[1] - a[1]; }), z = d[d.length - 1], f = function (x) { return D.names[x[0]] + " " + (x[1] < 0 ? "\u2212" : "+") + Math.abs(x[1]).toFixed(0) + "%"; }; $("#ros-d").textContent = day(D.px.d[i], 1); $("#ros-t").textContent = "Since the start of the ring: best " + f(d[0]) + ", worst " + f(z) + "."; }
    function size() { var b = c.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1); if (!b.width) return; W = b.width; H = b.height; c.width = W * q; c.height = H * q; g.setTransform(q, 0, 0, q, 0, 0); var m = Math.min(W * .5, H * .54); r0 = m * .27; amp = m * .13; off = null; paint(); }
    function pt(k, i) { /* k = ring place, also between two rings */
      var a = Math.floor(k), f = k - a, u = rings[a][i], w = rings[Math.min(a + 1, rings.length - 1)][i], m = Math.min(W * .5, H * .54), rad = r0 + (m * .92 - r0) * k / (rings.length - 1) + amp * (u * (1 - f) + w * f), t = (GAP / 2 + (1 - GAP) * i / (N - 1)) * 2 * Math.PI - Math.PI / 2; return [W / 2 + rad * Math.cos(t), H / 2 + rad * Math.sin(t)];
    }
    function strokes(x, upto, from) {
      var tot = (rings.length - 1) * IN; x.lineJoin = "round";
      for (var j = 0; j <= tot; j++) { var k = j / IN, main = j % IN === 0; x.beginPath(); for (var i = from || 0; i < upto; i++) { var p = pt(k, i); i > (from || 0) ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } x.strokeStyle = main ? (j ? "rgba(223,242,107,.95)" : "rgba(140,196,247,1)") : "rgba(223,242,107," + (.17 + .16 * Math.sin(j * .55) * Math.sin(j * .55)) + ")"; x.lineWidth = main ? 1.15 : .6; x.stroke(); }
    }
    function paint() {
      if (!W || !g) return; g.clearRect(0, 0, W, H); var n = Math.max(2, Math.round(N * Math.min(1, grow)));
      /* the lines are kept on a second canvas, so each frame draws only the new part */
      if (!off || (grow >= 1 && !off.full)) { off = document.createElement("canvas"); off.width = c.width; off.height = c.height; off.n = 1; off.full = grow >= 1; var q = c.width / W; off.getContext("2d").setTransform(q, 0, 0, q, 0, 0); }
      if (n > off.n) { strokes(off.getContext("2d"), n, off.n - 1); off.n = n; } g.drawImage(off, 0, 0, W, H);
      if (hand >= 0 && grow >= 1) { var i = Math.round(hand); g.beginPath(); rings.forEach(function (_, k) { var p = pt(k, i); k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.strokeStyle = "rgba(241,246,223,.9)"; g.lineWidth = 1; g.stroke(); rings.forEach(function (_, k) { var p = pt(k, i); g.beginPath(); g.arc(p[0], p[1], 3.2, 0, 7); g.fillStyle = k ? "#f1f6df" : "#8cc4f7"; g.fill(); }); }
      g.fillStyle = "#f1f6df"; g.textAlign = "center"; g.textBaseline = "middle"; var s = r0 * .27; if (s > 8) { g.font = "700 " + s + "px Archivo, sans-serif"; g.fillText("Paper", W / 2, H / 2 - s * .55); g.fillText("money", W / 2, H / 2 + s * .55); }
    }
    function frame(t) { raf = 0; if (!want) return; var dt = Math.min(60, t - last); last = t; if (grow < 1) { grow += dt / 1700; paint(); } else if (!held && scrollY < innerHeight) { hand = hand < 0 ? 0 : hand + dt * .009; if (hand > N - 1) hand = 0; words(); paint(); } raf = requestAnimationFrame(frame); }
    function run(on) { want = on && !calm.matches; if (!c) return; if (calm.matches) { grow = 1; hand = -1; if (on) size(); return; } if (on) { last = performance.now(); if (!raf) raf = requestAnimationFrame(frame); } }
    return { prep: prep, run: run };
  })();

  /* ---------- crash test: 100 notes of $100 */
  var crash = (function () {
    var box, kase = "", book = "full";
    function set() {
      var s = D.stress.filter(function (x) { return x.id === kase; })[0]; if (!s) return;
      [["a", book === "full" ? s.full : s.now], ["b", s.sp]].forEach(function (p) {
        $$("#g-" + p[0] + " i").forEach(function (e, i) { var o = (i * 37 + 11) % 100; e.style.setProperty("--d", o * 7 + "ms"); e.style.setProperty("--x", ((i * 53) % 120 - 60) + "px"); e.style.setProperty("--r", ((i * 71) % 360 - 180) + "deg"); e.classList.toggle("x", o < p[1]); });
        count($("#c-" + p[0]), D.start * (1 - p[1] / 100));
      });
      $$("[data-case]", box).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.case === kase); }); $$("[data-book]", box).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.book === book); });
      var f = book === "full" ? s.full : s.now, k = s.name.charAt(0).toLowerCase() + s.name.slice(1); $("#c-s").textContent = f ? "In " + k + ", " + f + " of our 100 notes are gone. The S&P 500 fund loses " + s.sp + "." : "Today the fund holds only cash, so our notes stay. The S&P 500 fund loses " + s.sp + " of 100.";
    }
    function count(o, to) { var from = +(o.dataset.v || D.start), t0 = performance.now(); o.dataset.v = to; if (calm.matches) { o.textContent = usd(to); return; } (function f(t) { var k = Math.min(1, Math.max(0, (t - t0) / 1300)); if (+o.dataset.v !== to) return; o.textContent = usd(Math.round((from + (to - from) * (1 - Math.pow(1 - k, 3))) / 100) * 100); if (k < 1) requestAnimationFrame(f); })(t0); }
    return { prep: function () { box = $("#crash"); if (!box) return; $$("[data-case]", box).forEach(function (b) { b.onclick = function () { kase = b.dataset.case; set(); if (innerWidth < 621) $("#c-s").scrollIntoView({ block: "start", behavior: calm.matches ? "auto" : "smooth" }); }; }); $$("[data-book]", box).forEach(function (b) { b.onclick = function () { book = b.dataset.book; if (!kase) kase = D.stress[0].id; set(); }; }); }, run: function (k) { kase = k; if (box) set(); } };
  })();

  document.addEventListener("DOMContentLoaded", function () {
    D = JSON.parse($("#data").textContent); pages = $$(".page"); tip = $("#tip"); command(); rosette.prep(); crash.prep(); clock();
    var T = $(".tape"), b = $("#tp"); b.onclick = function () { var s = T.classList.toggle("stop"); b.setAttribute("aria-pressed", s); b.textContent = s ? "Play" : "Pause"; }; if (calm.matches) b.hidden = true;
    $("#first button").onclick = function () { seen = true; $("#first").hidden = true; $("h1", cur).focus({ preventScroll: true }); };
    var q = $("#q"), rows = $$("#loglist li"); if (q) q.addEventListener("input", function () { var w = q.value.trim().toLowerCase(), n = 0; rows.forEach(function (r) { r.hidden = w && r.textContent.toLowerCase().indexOf(w) < 0; if (!r.hidden) n++; }); $("#qn").textContent = w ? n + (n === 1 ? " line" : " lines") : ""; });
    $$(".sheet .big").forEach(function (b) { b.onclick = function () { var on = b.parentNode.classList.toggle("on"); b.setAttribute("aria-pressed", on); $(".pic", b.parentNode).tabIndex = on ? 0 : -1; b.textContent = on ? "Smaller picture" : "Larger picture"; }; });
    var lt = $$("[data-letter]"), pickL = function (id) { lt.forEach(function (x) { var on = x.dataset.letter === id; x.setAttribute("aria-pressed", on); document.getElementById(x.dataset.letter).hidden = !on; }); }; lt.forEach(function (x) { x.onclick = function () { pickL(x.dataset.letter); }; }); if (lt[0]) pickL(lt[0].dataset.letter);
    $$("[data-tip]").forEach(function (e) { var on = function (v) { var r = e.getBoundingClientRect(); show(e.dataset.tip, v.clientX || r.left + 20, v.clientY || r.bottom); }; e.addEventListener("pointermove", on); e.addEventListener("focus", on); e.addEventListener("pointerleave", hide); e.addEventListener("blur", hide); });
    addEventListener("scroll", hide, { passive: true }); addEventListener("hashchange", function () { var h = location.hash.slice(1); if (h !== "main") go(h); });
    document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a && a.hash === location.hash && a.hash !== "#main") { e.preventDefault(); go(a.hash.slice(1)); } });
    go(door ? "" : location.hash.slice(1), true); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { charts(cur); if (calm.matches) rosette.run(cur.id === "p-home"); });
  });
})();
