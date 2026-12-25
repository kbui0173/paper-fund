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

  /* ---------- charts of a value over time: range buttons, a price scale at the right, dates below, and a reader for pointer, finger and keys */
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; }
  function tag(n, c, t, p) { var e = document.createElement(n); if (c) e.className = c; if (t != null) e.textContent = t; if (p) p.append(e); return e; }
  var Chart = (function () {
    var keep = {};  /* the range that the reader picked, for all stock pages */
    var RANGE = [["1M", 1, "in 1 month"], ["3M", 3, "in 3 months"], ["6M", 6, "in 6 months"], ["YTD", 0, "this year"], ["1Y", 12, "in 1 year"], ["5Y", 60, "in 5 years"], ["All", -1, ""]];
    var pct = function (x) { return (x < 0 ? "\u2212" : "+") + Math.abs(x).toFixed(Math.abs(x) < 10 ? 2 : 1) + "%"; }, gain = function (x) { return (x < 0 ? "\u2212" : "+") + usd(Math.abs(x), 2); };
    /* the last day of the same month, or earlier, some months back */
    function back(d, m) { var y = +d.slice(0, 4), k = d.slice(5, 7) - 1 - m, a = +d.slice(8), t = new Date(Date.UTC(y, k + 1, 0)); t.setUTCDate(Math.min(a, t.getUTCDate())); return t.toISOString().slice(0, 10); }
    /* a range is there only when the data starts on or before its first day. Its first point is the last close on or before that day */
    function ranges(d) {
      var end = d[d.length - 1], out = [], least = d.length - 1;
      RANGE.forEach(function (r) {
        if (r[1] < 0) { if (!out.length || least > 0 && d.length > (d.length - least) * 1.1) out.push({ id: r[0], a: 0, say: "since " + day(d[0], 1) }); return; }
        var from = r[1] ? back(end, r[1]) : +end.slice(0, 4) - 1 + "-12-31"; if (d[0] > from || d.length < 3) return;
        for (var i = d.length - 1; d[i] > from;) i--; if (i < d.length - 1) { out.push({ id: r[0], a: i, say: r[2] }); least = Math.min(least, i); }
      });
      return out;
    }
    /* round steps that hold the full range of the values, so the lowest and the highest line have a number */
    function scale(lo, hi, room) {
      if (hi - lo < hi * .004) { var c = (hi + lo) / 2; lo = c - hi * .002; hi = c + hi * .002; }
      var raw = (hi - lo) / Math.max(2, Math.min(6, Math.floor(room / 56))), mag = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 2.5, 5, 10].map(function (k) { return k * mag; }).filter(function (k) { return k >= raw * .999; })[0], a = Math.floor(lo / st + 1e-9), b = Math.ceil(hi / st - 1e-9), t = [];
      for (var k = a; k <= b; k++) t.push(k * st); return { lo: a * st, hi: b * st, t: t, dec: st % 1 ? 2 : 0 };
    }
    /* dates that have room: weeks, months or years. The year is below the first date and where it changes */
    function dates(d, x, px) {
      var n = d.length, out = [], i, step, m = function (i) { return d[i].slice(0, 7); }, y = function (i) { return d[i].slice(0, 4); };
      if (n < 16) { step = Math.ceil(62 / px); for (i = 0; i < n; i += step) out.push([i, day(d[i])]); }
      else if (n < 45) { var w = function (i) { return Math.floor((Date.parse(d[i]) / 864e5 + 3) / 7); }, w0 = w(0); step = Math.ceil(54 / (px * 5)); for (i = 1; i < n; i++) if (w(i) !== w(i - 1) && (w(i) - w0) % step === 0) out.push([i, day(d[i])]); }
      else if ((step = [1, 2, 3, 6].filter(function (k) { return k * 21 * px >= 47; })[0]) && n < 253 * 4) { for (i = 1; i < n; i++) if (m(i) !== m(i - 1) && (d[i].slice(5, 7) - 1) % step === 0) out.push([i, MON[d[i].slice(5, 7) - 1]]); }
      else { step = [1, 2, 5, 10, 20].filter(function (k) { return k * 252 * px >= 44; })[0] || 50; for (i = 1; i < n; i++) if (y(i) !== y(i - 1) && y(i) % step === 0) out.push([i, y(i)]); return out; }
      return out.map(function (t, k) { return k && y(t[0]) === y(out[k - 1][0]) ? t : [t[0], t[1], y(t[0])]; });
    }
    /* the next market days, so a young record does not fill the full width with two points */
    function more(d, n) { var out = d.slice(), t = Date.parse(d[d.length - 1]); while (out.length < n) { t += 864e5; var w = new Date(t).getUTCDay(), s = new Date(t).toISOString().slice(0, 10); if (w && w < 6 && D.hol.indexOf(s) < 0) out.push(s); } return out; }

    function make(box, o) {
      var c = { o: o }, name = box.dataset.chart; box.textContent = ""; box._c = c;
      var top = tag("div", "ch", null, box), read = tag("div", "cr", null, top), bar = tag("div", "rb", null, top), plot = tag("div", "plot", null, box), foot = tag("p", "cn", null, box), R0, sel, W = 0, H = 0, at = -1, draw = {};
      read.setAttribute("role", "status"); bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Time range"); plot.tabIndex = 0; plot.setAttribute("role", "slider"); plot.setAttribute("aria-label", o.label + ". The left and right arrow keys read each day");
      c.set = function (n) {
        o = c.o = n; R0 = ranges(o.d); if (o.say) R0.forEach(function (r) { if (r.id === "All") r.say = o.say; }); bar.textContent = ""; bar.hidden = R0.length < 2; var want = keep[name] || o.first;
        if (R0.length > 1) R0.forEach(function (r) { var b = tag("button", "", r.id, bar); b.type = "button"; b.setAttribute("aria-label", r.id + ", " + r.say); b.onclick = function () { keep[name] = r.id; pick(r); }; });
        pick(R0.filter(function (r) { return r.id === want; })[0] || R0[R0.length - 1]);
      };
      function pick(r) { sel = r; at = -1; $$("button", bar).forEach(function (b) { b.setAttribute("aria-pressed", b.textContent === r.id); }); words(); paint(); }
      function words() {
        read.textContent = ""; var n = o.d.length - 1;
        o.s.forEach(function (s) {
          var a = s.v[sel.a], b = s.v[n], g = b - a, e = tag("div", "", null, read), h = tag("span", "cl", null, e); tag("i", "k-" + s.c, null, h); h.append(s.n); tag("b", "", usd(b, 2), e);
          var flat = Math.abs(g) < .005; tag("span", flat ? "" : g > 0 ? "up" : "dn", (flat ? "" : g > 0 ? "\u25B2 " : "\u25BC ") + gain(g) + " (" + pct(100 * g / a) + ") ", e).append(tag("em", "", sel.say));
        });
        if (o.ref) { var e = tag("div", "", null, read), h = tag("span", "cl", null, e); tag("i", "k-r", null, h); h.append("The most we pay today"); tag("b", "", usd(o.ref, 2), e); draw.ref = tag("span", "", "", e); }
      }
      function paint() {
        W = plot.clientWidth; if (!W) return; H = Math.round(Math.max(270, Math.min(Math.max(o.tall || 460, W * .27), W * .46))); plot.style.height = H + "px"; $$("svg,.ct", plot).forEach(function (e) { e.remove(); });
        var days = o.d.slice(sel.a), n = days.length, all = o.grow ? more(days, o.grow) : days, N = all.length, vs = o.s.map(function (s) { return s.v.slice(sel.a); }), flat = [].concat.apply([], vs), lo = Math.min.apply(0, flat), hi = Math.max.apply(0, flat), ref = o.ref, T = 14, B = 44, off = "";
        if (ref) { var span = hi - lo; if (Math.max(hi, ref) - Math.min(lo, ref) > span * 1.7) { off = ref > hi ? "above" : "below"; ref = 0; } else { lo = Math.min(lo, ref); hi = Math.max(hi, ref); } draw.ref.textContent = off ? "It is " + off + " the prices in this chart" : "The dashed line"; }
        var S = scale(lo, hi, H - T - B), wide = Math.max.apply(0, S.t.map(function (v) { return usd(v, S.dec).length; }).concat(vs.map(function (v) { return usd(v[n - 1], 2).length; }))), G = Math.ceil(wide * 7.1 + 16), P = W - G;
        var x = function (i) { return 6 + (P - 12) * (N > 1 ? i / (N - 1) : 0); }, y = function (v) { return T + (H - T - B) * (1 - (v - S.lo) / (S.hi - S.lo)); }, svg = el("svg", { width: W, height: H, viewBox: "0 0 " + W + " " + H, "aria-hidden": "true" }, plot);
        /* number labels for the last values. They move apart when they are near */
        var tags = o.s.map(function (s, k) { return { v: vs[k][n - 1], c: s.c }; }); if (ref) tags.push({ v: ref, c: "r" }); tags.forEach(function (t) { t.y = y(t.v); }); tags.sort(function (a, b) { return a.y - b.y || (a.c === "f" ? -1 : 1); });
        for (var k = 1; k < tags.length; k++) tags[k].y = Math.max(tags[k].y, tags[k - 1].y + 21); var last = tags[tags.length - 1].y; if (last > H - B + 4) for (k = tags.length - 1, last = H - B + 4; k >= 0; k--) { tags[k].y = Math.min(tags[k].y, last); last = tags[k].y - 21; }
        S.t.forEach(function (v, k) { if (k) el("line", { class: "gr", x1: 0, x2: P, y1: y(v), y2: y(v) }, svg); if (!tags.some(function (t) { return Math.abs(t.y - y(v)) < 15.5; })) el("text", { class: "ax", x: P + 9, y: y(v) + 4 }, svg).textContent = usd(v, S.dec); });
        el("line", { class: "axl", x1: 0, x2: P, y1: H - B, y2: H - B }, svg);
        var step = (P - 12) / Math.max(1, N - 1); dates(all, x, step).forEach(function (t) { var X = x(t[0]), an = X < 18 ? "start" : X > P - 18 ? "end" : "middle"; el("line", { class: "axl", x1: X, x2: X, y1: H - B, y2: H - B + 6 }, svg); el("text", { class: "ax dt", x: X, y: H - 19, "text-anchor": an }, svg).textContent = o.d0 && !(t[0] + sel.a) ? "Start" : t[1]; if (t[2]) el("text", { class: "ax yr", x: X, y: H - 4, "text-anchor": an }, svg).textContent = t[2]; });
        if (ref) el("line", { class: "lm", x1: 0, x2: P, y1: y(ref), y2: y(ref) }, svg);
        o.s.map(function (s, k) { return k; }).reverse().forEach(function (k) {
          var s = o.s[k], p = "M" + vs[k].map(function (v, i) { return x(i).toFixed(1) + " " + y(v).toFixed(1); }).join("L"); if (o.s.length === 1) { var id = "gr" + o.id, df = el("defs", {}, svg), lg = el("linearGradient", { id: id, x1: 0, x2: 0, y1: 0, y2: 1 }, df); el("stop", { offset: 0, class: "ga" }, lg); el("stop", { offset: 1, class: "gb" }, lg); el("path", { class: "fill", d: p + "L" + x(n - 1).toFixed(1) + " " + (H - B) + "L" + x(0).toFixed(1) + " " + (H - B) + "Z", fill: "url(#" + id + ")" }, svg); }
          el("path", { class: "ln " + s.c + (n > 60 ? " th" : ""), d: p }, svg); if (n < 16) vs[k].forEach(function (v, i) { el("circle", { class: s.c + "d", r: s.c === "s" ? 6.5 : 3.5, cx: x(i), cy: y(v) }, svg); }); else el("circle", { class: s.c + "d", r: 4, cx: x(n - 1), cy: y(vs[k][n - 1]) }, svg);
        });
        tags.forEach(function (t) { var g = el("g", { class: "tg " + t.c }, svg); el("rect", { x: P + 3, y: t.y - 10, width: G - 3, height: 20, rx: 2 }, g); el("text", { x: P + 9, y: t.y + 4 }, g).textContent = usd(t.v, 2); });
        var xh = el("g", { visibility: "hidden" }, svg); el("line", { class: "xh", y1: T, y2: H - B }, xh); o.s.forEach(function (s) { el("circle", { class: s.c + "d", r: 5 }, xh); });
        var tip = tag("div", "ct", null, plot); tip.hidden = true;
        draw.at = function (i) {
          at = Math.max(0, Math.min(n - 1, i)); var X = x(at), li = $("line", xh); xh.setAttribute("visibility", "visible"); li.setAttribute("x1", X); li.setAttribute("x2", X); $$("circle", xh).forEach(function (e, k) { e.setAttribute("cx", X); e.setAttribute("cy", y(vs[k][at])); });
          tip.textContent = ""; tag("b", "", o.d0 && at + sel.a === 0 ? o.d0 : day(days[at], 1), tip); var talk = tip.textContent; o.s.forEach(function (s, k) { var r = tag("p", "", null, tip), v = vs[k][at], g = 100 * (v / vs[k][0] - 1); tag("i", "k-" + s.c, null, r); if (o.s.length > 1) tag("span", "", s.n, r); tag("strong", "", usd(v, 2), r); tag("em", "", at ? pct(g) : "start", r); talk += ", " + s.n + " " + usd(v, 2); });
          tip.hidden = false; var w = tip.offsetWidth, L = X + 14; if (L + w > W - 4) L = X - 14 - w; tip.style.left = Math.max(0, Math.min(W - w, L)) + "px"; plot.setAttribute("aria-valuenow", at); plot.setAttribute("aria-valuetext", talk);
        };
        draw.off = function () { xh.setAttribute("visibility", "hidden"); tip.hidden = true; };
        draw.near = function (X) { return Math.round((X - 6) / (P - 12) * (N - 1)); };
        plot.setAttribute("aria-valuemin", 0); plot.setAttribute("aria-valuemax", n - 1); plot.setAttribute("aria-valuenow", n - 1); plot.setAttribute("aria-valuetext", day(days[n - 1], 1) + ", " + o.s.map(function (s, k) { return s.n + " " + usd(vs[k][n - 1], 2); }).join(", "));
        foot.textContent = (o.note ? o.note + " " : "") + (S.lo > 0 ? "The scale starts at " + usd(S.lo, S.dec) + ", not at zero." : "");
        c.now = { from: days[0], to: days[n - 1], points: n, range: sel.id, lo: S.lo, hi: S.hi };
      }
      var move = function (e) { if (draw.at) draw.at(draw.near(e.clientX - plot.getBoundingClientRect().left)); };
      plot.onpointermove = plot.onpointerdown = move; plot.onpointerleave = function (e) { if (e.pointerType === "mouse") draw.off(); }; plot.onblur = function () { draw.off(); at = -1; };
      plot.onkeydown = function (e) { var n = o.d.length - sel.a, k = { ArrowLeft: -1, ArrowRight: 1, PageUp: -21, PageDown: 21, Home: -1e6, End: 1e6 }[e.key]; if (e.key === "Escape") { draw.off(); return; } if (!k) return; e.preventDefault(); draw.at(at < 0 ? k < 0 ? n - 1 + (e.key === "Home" ? k : 0) : k > 1e5 ? n - 1 : n - 1 : Math.max(0, Math.min(n - 1, at + k * (e.shiftKey && Math.abs(k) === 1 ? 10 : 1)))); };
      new ResizeObserver(function () { if (plot.clientWidth && plot.clientWidth !== W) paint(); }).observe(plot);
      c.redraw = function () { if (keep[name] && keep[name] !== sel.id) c.set(o); else paint(); }; c.set(o); return c;
    }
    return { make: make, ranges: ranges, scale: scale, back: back };
  })();

  /* the long price record of one stock is in its own small file on this site. It loads when its page opens */
  var got = {}, wait = {};
  window.PF = function (t, f) { var d = [f.d], u = Date.parse(f.d); for (var i = 0; i < f.g.length; i++) { u += f.g[i] * 864e5; d.push(new Date(u).toISOString().slice(0, 10)); } got[t] = { d: d, v: f.v }; };
  function need(t, done) {
    if (got[t] || !D.files[t]) { done(got[t]); return; } if (wait[t]) { wait[t].push(done); return; } wait[t] = [done];
    var s = document.createElement("script"); s.src = D.files[t]; s.onload = s.onerror = function () { var w = wait[t]; delete wait[t]; s.remove(); if (!got[t] && D.px.s[t]) got[t] = { d: D.px.d, v: D.px.s[t] }; w.forEach(function (f) { f(got[t]); }); }; document.head.append(s);
  }
  function charts(p) {
    $$("[data-chart]", p).forEach(function (b, k) {
      if (b._c) { b._c.redraw(); return; }
      if (b.dataset.chart === "curve") {
        var C = D.curve, col = function (n) { return C.map(function (c) { return c[n]; }); }, flat = Math.abs(C[C.length - 1][1] - C[C.length - 1][2]) < 1;
        Chart.make(b, { id: "c" + k, d: col(0), d0: "Start, " + day(C[0][0], 1), tall: 380, grow: 11, first: "All", label: "Value of our fund and of the same money in the S&P 500 fund", note: (C.length < 11 ? "Each market day adds one point. " : "") + (flat ? "The two lines are level now: the narrow line is our fund and the wide line is the S&P 500 fund." : "The wide line is the S&P 500 fund."), say: "since the start", s: [{ n: "Our fund", c: "f", v: col(1) }, { n: "S&P 500 fund", c: "s", v: col(2) }] });
      } else { var t = b.dataset.t; need(t, function (x) { if (x && !b._c) Chart.make(b, { id: "s" + t, d: x.d, ref: D.lim[t], first: "1Y", label: "Closing price of " + D.names[t], note: "Closing price of each market day.", s: [{ n: t, c: "f", v: x.v }] }); }); }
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
