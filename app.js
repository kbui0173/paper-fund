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
    var want = (h || "intro").toLowerCase(), old = cur, el = document.getElementById("p-" + want);
    /* a stock of the bank that has no page yet: the page is made now, from its own small file */
    if (!el && /^[a-z][a-z.]{0,5}$/.test(want) && D.files["*"]) { if (!Watch.on()) { Watch.load(function () { if (location.hash.slice(1).toLowerCase() === want) go(h, quiet); }); if (old) return; } else el = Watch.page(want); }
    el = el || document.getElementById("p-home"); if (el === cur) { if (!quiet) scrollTo(0, 0); return; }
    if (old && old.id === "p-watch") Watch.y = scrollY; $$(".page").forEach(function (p) { p.classList.toggle("on", p === el); }); cur = el; hide(); $("#msg").textContent = "";
    var id = el.id.slice(2), front = id === "intro"; if (front) seen = true; R.classList.toggle("intro", front); $(".brand").hash = front ? "intro" : "home"; $("#first").hidden = seen; $$(".key").forEach(function (k) { var on = k.dataset.h === id || (el.classList.contains("stock") && k.dataset.h === (el.dataset.bank ? "watch" : "list")); if (on) { k.setAttribute("aria-current", "page"); if (k.parentNode.scrollWidth > innerWidth) k.parentNode.scrollLeft = k.offsetLeft - 60; } else k.removeAttribute("aria-current"); });
    document.title = (id === "home" || front ? "" : $("h1", el).textContent + " | ") + "Paper Fund Terminal"; if (id === "watch") Watch.open(); charts(el); rosette.run(id === "home");
    if (old) { scrollTo(0, id === "watch" && old.classList.contains("stock") ? Watch.y : 0); if (!quiet) $("h1", el).focus({ preventScroll: true }); }
  }
  function open(h) { if (location.hash === "#" + h) go(h); else location.hash = h; }

  /* ---------- command line */
  function command() {
    var f = $("#cmd"), i = $("#ci"), l = $("#cl"), hits = [], at = -1;
    function find(q) {
      q = plain(q).toUpperCase(); if (!q) return D.cmd.slice(); var qt = q.replace(/ /g, "");
      var s = function (c) { var k = " " + plain(c.k + " " + c.n + " " + (ALSO[c.c] || "")).toUpperCase(), t = c.c.replace(/[^A-Z0-9]/g, ""); return t === qt ? 0 : t.indexOf(qt) === 0 ? 1 : k.indexOf(" " + q) >= 0 ? 2 : 9; };
      return D.cmd.concat(Watch.cmd()).map(function (c, n) { return [s(c), n, c]; }).filter(function (x) { return x[0] < 9; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).slice(0, 40).map(function (x) { return x[2]; });
    }
    function mark(n) { at = n; $$("li", l).forEach(function (e, k) { e.setAttribute("aria-selected", k === n); if (k === n) { i.setAttribute("aria-activedescendant", e.id); e.scrollIntoView({ block: "nearest" }); } }); if (n < 0) i.removeAttribute("aria-activedescendant"); }
    function draw() {
      hits = find(i.value); l.textContent = ""; hits.forEach(function (c, n) { var e = document.createElement("li"), b = document.createElement("b"); e.id = "o" + n; e.setAttribute("role", "option"); b.textContent = c.c; e.append(b, c.n); e.addEventListener("pointerdown", function (v) { v.preventDefault(); }); e.addEventListener("click", function () { run(c); }); l.append(e); });
      l.hidden = !hits.length; i.setAttribute("aria-expanded", !!hits.length); mark(i.value.trim() && hits.length ? 0 : -1);
    }
    function shut() { l.hidden = true; i.setAttribute("aria-expanded", "false"); mark(-1); }
    function run(c) { i.value = ""; shut(); i.blur(); open(c.h); if (c.ty) Watch.type(c.ty); if (c.run) setTimeout(function () { crash.run(c.run); var g = $("#crash"); if (g) g.scrollIntoView({ block: "start", behavior: calm.matches ? "auto" : "smooth" }); }, 420); }
    i.addEventListener("input", function () { $("#msg").textContent = ""; draw(); }); i.addEventListener("focus", function () { draw(); Watch.load(function () { if (document.activeElement === i && i.value.trim()) draw(); }); }); i.addEventListener("click", function () { if (l.hidden) draw(); }); i.addEventListener("blur", shut);
    i.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (l.hidden) draw(); else if (hits.length) mark((at + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length); }
      else if (e.key === "Escape") { $("#msg").textContent = ""; i.value = ""; shut(); i.blur(); }
    });
    f.addEventListener("submit", function (e) { e.preventDefault(); var q = i.value.trim(); if (!q && at < 0) { i.focus(); return; } var c = hits[at] || find(q)[0]; if (c) run(c); else if (D.files["*"] && !Watch.on()) Watch.load(function () { if (i.value.trim() === q && document.activeElement === i) { var c = find(q)[0]; if (c) run(c); else none(q); } }); else none(q); });
    function none(q) { $("#msg").textContent = "No page has the code " + q.toUpperCase().slice(0, 20) + ". Type HELP to see all codes."; i.select(); shut(); }
    document.addEventListener("keydown", function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || !cur || cur.id === "p-intro" || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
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
  /* words for a search: no capitals, one kind of apostrophe or none, and a space for each hyphen or point */
  function plain(s) { return s.toLowerCase().replace(/['\u2018\u2019`]/g, "").replace(/[^a-z0-9\u00c0-\u024f]+/g, " ").trim(); }
  var ALSO = { GOOGL: "google youtube", GOOG: "google youtube", META: "facebook instagram whatsapp" };
  var Chart = (function () {
    var keep = {};  /* the range that the reader picked, for all stock pages */
    var RANGE = [["1M", 1, "in 1 month"], ["3M", 3, "in 3 months"], ["6M", 6, "in 6 months"], ["YTD", 0, "this year"], ["1Y", 12, "in 1 year"], ["5Y", 60, "in 5 years"], ["All", -1, ""]];  /* 5Y and All of a stock use one price a week and one a month */
    var pct = function (x) { return (x < 0 ? "\u2212" : "+") + Math.abs(x).toFixed(Math.abs(x) < 10 ? 2 : 1) + "%"; }, big = function (x) { return Math.abs(x) < 1000 ? pct(x) : "+" + Math.round(x).toLocaleString("en-US") + "%"; }, gain = function (x) { return (x < 0 ? "\u2212" : "+") + usd(Math.abs(x), 2); };
    /* the last day of the same month, or earlier, some months back */
    function back(d, m) { var y = +d.slice(0, 4), k = d.slice(5, 7) - 1 - m, a = +d.slice(8), t = new Date(Date.UTC(y, k + 1, 0)); t.setUTCDate(Math.min(a, t.getUTCDate())); return t.toISOString().slice(0, 10); }
    /* a range is there only when the data starts on or before its first day. Its first point is the last close on or before that day */
    function ranges(d, w, all, wk) {
      var end = d[d.length - 1], out = [], least = d.length - 1;
      RANGE.forEach(function (r) {
        if (r[1] < 0) { if (all) { out.push({ id: r[0], a: 0, x: all, say: "since " + day(all.d[0], 1), every: "month" }); return; } if (!out.length || least > 0 && d.length > (d.length - least) * 1.1) out.push({ id: r[0], a: 0, say: "since " + day(d[0], 1) }); return; }
        var from = r[1] ? back(end, r[1]) : +end.slice(0, 4) - 1 + "-12-31"; if (r[1] > 12 && w) { if (w.d[0] <= from) { for (var j = w.d.length - 1; w.d[j] > from;) j--; out.push({ id: r[0], a: j, x: w, say: r[2], every: "week" }); } return; } if (d[0] > from || d.length < 3) return;
        for (var i = d.length - 1; d[i] > from;) i--; if (i < d.length - 1) { out.push({ id: r[0], a: i, say: wk && wk !== d[i] ? "since " + day(d[i], 1) : r[2] }); least = Math.min(least, i); }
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
      var n = d.length, span = (Date.parse(d[n - 1]) - Date.parse(d[0])) / 864e5, mo = 30.44 * (n - 1) / span, long = mo < 12; if (!long) mo = 21;
      var out = [], i, step, m = function (i) { return d[i].slice(0, 7); }, y = function (i) { return d[i].slice(0, 4); };
      if (n < 16 && !long) { step = Math.ceil(62 / px); for (i = 0; i < n; i += step) out.push([i, day(d[i])]); }
      else if (n < 45 && !long) { var w = function (i) { return Math.floor((Date.parse(d[i]) / 864e5 + 3) / 7); }, w0 = w(0); step = Math.ceil(54 / (px * 5)); for (i = 1; i < n; i++) if (w(i) !== w(i - 1) && (w(i) - w0) % step === 0) out.push([i, day(d[i])]); }
      else if ((step = [1, 2, 3, 6].filter(function (k) { return k * mo * px >= 47; })[0]) && span < 1460) { for (i = 1; i < n; i++) if (m(i) !== m(i - 1) && (d[i].slice(5, 7) - 1) % step === 0) out.push([i, MON[d[i].slice(5, 7) - 1]]); }
      else { step = [1, 2, 5, 10, 20].filter(function (k) { return k * 12 * mo * px >= 44; })[0] || 50; for (i = 1; i < n; i++) if (y(i) !== y(i - 1) && y(i) % step === 0) out.push([i, y(i)]); return out; }
      return out.map(function (t, k) { return k && y(t[0]) === y(out[k - 1][0]) ? t : [t[0], t[1], y(t[0])]; });
    }
    /* the next market days, so a young record does not fill the full width with two points */
    function more(d, n) { var out = d.slice(), t = Date.parse(d[d.length - 1]); while (out.length < n) { t += 864e5; var w = new Date(t).getUTCDay(), s = new Date(t).toISOString().slice(0, 10); if (w && w < 6 && D.hol.indexOf(s) < 0) out.push(s); } return out; }

    function make(box, o) {
      var c = { o: o }, name = box.dataset.chart; box.textContent = ""; box._c = c;
      var top = tag("div", "ch", null, box), read = tag("div", "cr", null, top), bar = tag("div", "rb", null, top), plot = tag("div", "plot", null, box), foot = tag("p", "cn", null, box), R0, sel, cd, cv, W = 0, H = 0, at = -1, draw = {};
      read.setAttribute("role", "status"); bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Time range"); plot.tabIndex = 0; plot.setAttribute("role", "slider"); plot.setAttribute("aria-label", o.label + ". The left and right arrow keys read each point");
      c.set = function (n) {
        o = c.o = n; R0 = ranges(o.d, o.w, o.m, o.wk); if (o.say) R0.forEach(function (r) { if (r.id === "All") r.say = o.say; }); bar.textContent = ""; bar.hidden = R0.length < 2; var want = keep[name] || o.first;
        if (R0.length > 1) R0.forEach(function (r) { var b = tag("button", "", r.id, bar); b.type = "button"; b.setAttribute("aria-label", r.id + ", " + r.say); b.onclick = function () { keep[name] = r.id; pick(r); }; });
        pick(R0.filter(function (r) { return r.id === want; })[0] || R0[R0.length - 1]);
      };
      function pick(r) { sel = r; at = -1; cd = r.x ? r.x.d : o.d; cv = r.x ? [r.x.v] : o.s.map(function (s) { return o.base ? s.v.map(function (v) { return 100 * v / s.v[r.a]; }) : s.v; }); $$("button", bar).forEach(function (b) { b.setAttribute("aria-pressed", b.textContent === r.id); }); words(); paint(); }
      function words() {
        read.textContent = ""; var n = cd.length - 1;
        o.s.forEach(function (s, k) {
          var a = cv[k][sel.a], b = cv[k][n], g = b - a, e = tag("div", "", null, read), h = tag("span", "cl", null, e); tag("i", "k-" + s.c, null, h); h.append(s.n); tag("b", "", usd(b, 2), e);
          var flat = Math.abs(g) < .005; tag("span", flat ? "" : g > 0 ? "up" : "dn", (flat ? "" : g > 0 ? "\u25B2 " : "\u25BC ") + gain(g) + " (" + big(100 * g / a) + ") ", e).append(tag("em", "", sel.say));
        });
        if (o.ref) { var e = tag("div", "", null, read), h = tag("span", "cl", null, e); tag("i", "k-r", null, h); h.append("The most we pay today"); tag("b", "", usd(o.ref, 2), e); draw.ref = tag("span", "", "", e); }
      }
      function paint() {
        W = plot.clientWidth; if (!W) return; H = Math.round(Math.max(270, Math.min(Math.max(o.tall || 460, W * .27), W * .46))); plot.style.height = H + "px"; $$("svg,.ct", plot).forEach(function (e) { e.remove(); });
        var days = cd.slice(sel.a), n = days.length, all = o.grow ? more(days, o.grow) : days, N = all.length, vs = cv.map(function (v) { return v.slice(sel.a); }), flat = [].concat.apply([], vs), lo = Math.min.apply(0, flat), hi = Math.max.apply(0, flat), ref = o.ref, T = 14, B = 44, off = "";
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
          tip.textContent = ""; tag("b", "", o.d0 && at + sel.a === 0 ? o.d0 : day(days[at], 1), tip); var talk = tip.textContent; o.s.forEach(function (s, k) { var r = tag("p", "", null, tip), v = vs[k][at], g = 100 * (v / vs[k][0] - 1); tag("i", "k-" + s.c, null, r); if (o.s.length > 1) tag("span", "", s.n, r); tag("strong", "", usd(v, 2), r); tag("em", "", at ? big(g) : "start", r); talk += ", " + s.n + " " + usd(v, 2); });
          tip.hidden = false; var w = tip.offsetWidth, L = X + 14; if (L + w > W - 4) L = X - 14 - w; tip.style.left = Math.max(0, Math.min(W - w, L)) + "px"; plot.setAttribute("aria-valuenow", at); plot.setAttribute("aria-valuetext", talk);
        };
        draw.off = function () { xh.setAttribute("visibility", "hidden"); tip.hidden = true; };
        draw.near = function (X) { return Math.round((X - 6) / (P - 12) * (N - 1)); };
        plot.setAttribute("aria-valuemin", 0); plot.setAttribute("aria-valuemax", n - 1); plot.setAttribute("aria-valuenow", n - 1); plot.setAttribute("aria-valuetext", day(days[n - 1], 1) + ", " + o.s.map(function (s, k) { return s.n + " " + usd(vs[k][n - 1], 2); }).join(", "));
        foot.textContent = (sel.every ? "Closing price at the end of each " + sel.every + ". " : o.note ? o.note + " " : "") + (S.lo > 0 ? "The scale starts at " + usd(S.lo, S.dec) + ", not at zero." : "");
        c.now = { from: days[0], to: days[n - 1], points: n, range: sel.id, lo: S.lo, hi: S.hi };
      }
      var move = function (e) { if (draw.at) draw.at(draw.near(e.clientX - plot.getBoundingClientRect().left)); };
      plot.onpointermove = plot.onpointerdown = move; plot.onpointerleave = function (e) { if (e.pointerType === "mouse") draw.off(); }; plot.onblur = function () { draw.off(); at = -1; };
      plot.onkeydown = function (e) { var n = cd.length - sel.a, k = { ArrowLeft: -1, ArrowRight: 1, PageUp: -21, PageDown: 21, Home: -1e6, End: 1e6 }[e.key]; if (e.key === "Escape") { draw.off(); return; } if (!k) return; e.preventDefault(); draw.at(at < 0 ? k < 0 ? n - 1 + (e.key === "Home" ? k : 0) : k > 1e5 ? n - 1 : n - 1 : Math.max(0, Math.min(n - 1, at + k * (e.shiftKey && Math.abs(k) === 1 ? 10 : 1)))); };
      new ResizeObserver(function () { if (plot.clientWidth && plot.clientWidth !== W) paint(); }).observe(plot);
      c.redraw = function () { if (keep[name] && keep[name] !== sel.id) c.set(o); else paint(); }; c.set(o); return c;
    }
    return { make: make, ranges: ranges, scale: scale, back: back };
  })();

  /* the long price record of one stock is in its own small file on this site. It loads when its page opens */
  var got = {}, wait = {};
  window.PF = function (t, f) {
    var line = function (a, g, v) { var d = [a], u = Date.parse(a); for (var i = 0; i < g.length; i++) { u += g[i] * 864e5; d.push(new Date(u).toISOString().slice(0, 10)); } return { d: d, v: v }; };
    var o = f.d ? line(f.d, f.g, f.v) : {}; if (f.w) o.w = line.apply(0, f.w); if (f.m) o.m = line.apply(0, f.m); o.c = f.c; o.h = f.h; o.y = f.y; if (!f.d) Watch.fill(t, o); else if (f.y) Watch.add(t, o); got[t] = o; if (o.h) Watch.deep(t, o);
  };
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
      } else if (b.dataset.chart === "grow") { var gt = b.dataset.t, vs = b.dataset.vs; need(gt, function (x) { need(vs || gt, function (y) { if (!x || !x.d || b._c) return; var s = Watch.pair(x, vs && y && y.d ? y : null, vs), two = s.length > 2; b.textContent = ""; Chart.make(b, { id: "g" + gt.replace(".", "-"), d: s[0], wk: 1, base: 1, first: "All", label: "What $100 became in " + D.names[gt], note: "$100 at the start of the time range, with the income put back in. One point for each week, up to " + day(s[0][s[0].length - 1], 1) + "." + (two && s[0][s[0].length - 1] < x.d[x.d.length - 1] ? " Our newest number is of " + day(x.d[x.d.length - 1], 1) + ". It is not on the chart, because we have no number of the other fund for that day." : ""), s: [{ n: gt, c: "f", v: s[1] }].concat(two ? [{ n: b.dataset.vn, c: "s", v: s[2] }] : []) }); }); });
      } else { var t = b.dataset.t; need(t, function (x) { if (x && x.d && !b._c) Chart.make(b, { id: "s" + t.replace(".", "-"), d: x.d, w: x.w, m: x.m, wk: x.bank, ref: D.lim[t], first: "1Y", label: "Closing price of " + D.names[t], note: x.bank ? "Closing price at the end of each week." : "Closing price of each market day.", s: [{ n: t, c: "f", v: x.v }] }); }); }
    });
    $$("[data-co]", p).forEach(function (b) { if (b._c) { b._c.redraw(); return; } need(b.dataset.t, function (x) { if (!b._c) b._c = Company(b, b.dataset.co, b.dataset.t, x && x.c) || { redraw: function () {} }; }); });
  }

  /* ---------- the money flow of a company (Sankey): sales on the left, costs down, profit straight on */
  var FL = {
    rev: ["Sales", "i", "All money from customers in this period"], nii: ["Interest income, net", "i", "Interest that the bank gets, minus the interest that it pays"], fee: ["Fees and other income", "i", "All income of the bank that is not interest"], prem: ["Insurance premiums", "i", "What customers pay for their insurance"], inv: ["Other income", "i", "Income from investments, and all other income that is not premiums"],
    all_in: ["Total income", "n", "All income of this period together"], all_l: ["Income and loan losses taken back", "n", "All income of this period, and the money that comes back from the loan losses of before"], sum: ["Money to explain", "n", "All blocks on the left together. The blocks on the right are the same amount"],
    cost: ["Cost of sales", "c", "What it costs to make or buy what the company sells"], costx: ["Cost of sales", "c", "What it costs to make or buy what the company sells. The yearly wear of buildings and machines (depreciation) is not in it: it is in the other running costs"], costo: ["Other direct costs", "c", "Costs between the sales and the gross profit that are not in the cost of sales, for example a tax on the product or the yearly wear of bought rights"], drug: ["Products sold", "c", "What the company pays for the products that it sells, mostly medicines"], care: ["Medical care and other costs", "c", "The care that it pays for its members, and running costs that have no name of their own in our source"], care2: ["Medical care, products and other costs", "c", "The care that it pays for its members, the medicines that it sells, and running costs that have no name of their own in this report"], served: ["Medical care, services and fees", "c", "The care that it pays for its members, the cost of its services, and the tax that states take on its premiums"], sgaw: ["Office costs and write-downs", "c", "Sales teams, advertising, managers and offices, and in some periods a much lower value of its brands (a write-down). Our source has only the sum"], rnd: ["Research", "c", "Research and development of new products"], sga: ["Selling and office costs", "c", "Sales teams, advertising, managers and offices, and in some periods one large cost that does not come each year"], mkt: ["Selling and marketing", "c", "Sales teams and advertising"], adm: ["Office and management", "c", "Managers, offices and other general costs"],
    run: ["Running costs", "c", "All costs of the daily business. Our source has no full split of them"], run2: ["Other running costs", "c", "The running costs that are left after the blocks beside this one. Our source gives them no name of their own"], run3: ["Other costs", "c", "The costs that are left after the blocks beside this one, minus small other income"], run4: ["All costs before tax", "c", "All costs before tax, interest too. Our source has no full split of them"], all: ["All costs and tax", "c", "Our source has no full split of them"], all3: ["Other costs and tax", "c", "The costs that are left after the blocks beside this one, with the tax"],
    lost: ["Loan losses", "c", "Money that the bank sets aside for loans that will not come back"], lostb: ["Loan losses taken back", "i", "The bank takes back money that it set aside for bad loans, for example because it expects fewer of them or because it sold loans"], claim: ["Claims and running costs", "c", "What the insurer pays for damage and care, and the costs of its business"],
    gp: ["Gross profit", "p", "What is left of the sales after the cost of sales"], oi: ["Operating profit", "p", "What the daily business earns, before interest and tax"], pre: ["Profit before tax", "p", "What is left after all costs but tax"], ni: ["Net profit", "p", "What is left for the owners of the shares"],
    int: ["Interest", "c", "The price of its debt"], oth: ["Other costs", "c", "Costs outside the daily business, for example a lower value of an investment"], intoth: ["Interest and other costs", "c", "Interest on debt and other items outside the daily business, together"], inc: ["Other income", "i", "Income outside the daily business, for example interest on cash and gains on investments, minus other costs"], net2: ["Gains and other items", "i", "Interest, gains and other items after the operating profit, together. Our source has no full split of them"], net3: ["Gains and other items", "i", "Everything between the operating profit and the net profit, with the tax. Our source has no full split of it"], netg: ["Gains, after other costs", "i", "Gains and other income, minus the running costs that our source does not name"], net: ["Interest and other income", "i", "Interest on cash and gains outside the daily business, minus the interest and other costs"], opinc: ["Gains and other income", "i", "Income inside the operating profit that is not sales, for example the sale of a part of the business"],
    tax: ["Tax", "c", "Income tax of this period"], back: ["Tax back", "i", "The income tax of this period is a plus for the company"], taxo: ["Tax and other items", "c", "Everything between the profit before tax and the net profit"], all2: ["Interest, tax and other costs", "c", "Everything between the operating profit and the net profit"], own: ["Other owners and other items", "c", "The part of the profit of other owners, and results of parts that the company sold"], late: ["Other items after tax", "i", "For example the profit share of companies that it owns in part, and results of parts that it sold"],
    loss: ["Net loss", "l", "The part of the costs that the sales and the other income did not pay"]
  }, flowQ = false;
  function Flow(box, F, NAME, M, money, c) {
    NAME = NAME.replace(/ *\([^()]*\)$/, "");
    var bank = F && (F.k === "bank" || F.k === "insurer"), own = NAME + (/\u2019s$|\x27s$/.test(NAME) ? "" : /s$/.test(NAME) ? "\u2019" : "\u2019s"), GONE = { rev: "sales", ni: "net profit" };
    if (!F || !F.y && !F.q) { var no = F && (F.noy || F.noq) || []; tag("p", "none", no.length ? "We cannot draw this chart yet. In our source, the report of the period to " + day(no[0], 1) + " has no number for: " + (no.slice(1).map(function (x) { return GONE[x]; }).join(" and ") || "the parts of the costs") + "." : "We cannot draw this chart yet. Our source has no full report of " + NAME + " with its sales, its costs and its net profit.", box); return; }
    var both = F.y && F.q, sw = both && tag("div", "rb pq", null, box), bt = both && [["Full year", false], ["3 months", true]].map(function (x) { var b = tag("button", "", x[0], sw); b.type = "button"; b.onclick = function () { flowQ = x[1]; draw(); }; return b; }), when = tag("p", "when", null, box), plot = tag("div", "sk", null, box), foot = tag("p", "sub skf", null, box), more = tag("details", "more", null, box), P = null, on, W = 0, N = [], tip, at = -1;
    if (sw) { sw.setAttribute("role", "group"); sw.setAttribute("aria-label", "Period of the money flow"); } tag("summary", "", "All numbers of this chart", more); var tb = tag("div", "", null, more);
    var amt = function (v) { return money(v, 1); }, name = function (k) { return k === "rev" && bank ? "Total income" : k === "sum" ? N.some(function (n) { return n.k === "loss"; }) || P.ni < 0 ? "All costs" : "Sales and money added" : FL[k][0]; };
    var pct = function (v) { var p = 100 * v / P.rev; return p > 300 ? "" : p < .95 ? "under 1%" : p.toFixed(0) + "%"; }, unit = bank ? "income" : "sales";
    function draw() {
      on = both ? flowQ : !F.y; P = on ? F.q : F.y; W = 0; if (bt) bt.forEach(function (b, i) { b.setAttribute("aria-pressed", String(!!i === on)); });
      var keep = 100 * P.ni / P.rev, h = Math.abs(keep), u = M.trim() + (M.length > 3 ? " " : ""), n = u + (h >= 9.95 ? h.toFixed(0) : h.toFixed(2)); N = []; var more1 = 0, back = 0, gains = 0; P.s.forEach(function (s) { s[2].forEach(function (a) { if (/^(opinc|inc|net|net2|net3|late)$/.test(a[0])) more1 += a[1]; if (a[0] === "back") back += a[1]; if (a[0] === "netg") gains = a[1]; }); });
      when.textContent = (on ? "3 months to " : "Year to ") + day(P.e, 1) + ". " + (h > 200 ? "It had " + money(P.rev) + " of " + unit + " and a net " + (keep < 0 ? "loss" : "profit") + " of " + money(Math.abs(P.ni)) + "." : (keep < 0 ? "For each " + u + "100 of " + unit + ", it lost " + n + "." : "Of each " + u + "100 of " + unit + ", " + n + " stays as net profit.")) + (more1 >= .3 * P.ni && P.ni > 0 && !bank ? " It also had " + money(more1) + " of income that is not sales." : "") + (gains ? " Its gains were " + money(gains) + " higher than its other costs." : "") + (back >= .3 * P.ni && P.ni > 0 ? " A tax plus of " + money(back) + " helped." : "");
      var no = (on ? F.q : F.y).no, w = { cost: "the cost of sales", oi: "the operating profit", parts: "the operating profit of the full company (it has only the profit of the business parts)", pre: "the profit before tax", tax: "the tax", nii: "the net interest income", lost: "the loan losses", prem: "the premiums" }, ms = P.miss.filter(function (k) { return w[k]; }).map(function (k) { return w[k]; }), list = function (a) { return a.length > 1 ? a.slice(0, -1).join(", ") + " and " + a[a.length - 1] : a[0]; };
      foot.textContent = "Read it from left to right. A wider band is more money. " + (P.ni < 0 ? "The striped block is the loss: the part of the costs that the " + unit + " did not pay. " : "") + (ms.length ? "Not in our source for this period: " + list(ms) + ". We do not guess it" + (P.miss.some(function (k) { return /^(cost|tax|nii|lost|prem)$/.test(k); }) ? ", but its money is inside another block" : "") + ". " : "") + (P.cut.length ? P.cut[0][0] === "prem" ? "Its premiums (" + amt(P.cut[0][1]) + ") were higher than its total income, because other items took money away. So they have no block of their own. " : "The report also names research costs of " + amt(P.cut[0][1]) + ". As a block of their own they would make the costs too high, so they stay inside the other blocks. " : "") + (!both ? F.y ? (F.noq || []).length > 1 ? "There is no chart of 3 months yet: our source has no " + list(F.noq.slice(1).map(function (x) { return GONE[x]; })) + " for the report of the period to " + day(F.noq[0], 1) + ". " : "There is no chart of 3 months: our source has no new report of 3 months with all the numbers for it. " : (F.noy || []).length > 1 ? "There is no chart of a full year: our source has no " + list(F.noy.slice(1).map(function (x) { return GONE[x]; })) + " for the year to " + day(F.noy[0], 1) + ". " : "Our source has no full year of this company yet. " : "") + (no ? "The report of the period to " + day(no[0], 1) + " is newer, but our source " + (no[1] ? "has no " + list(no.slice(1).map(function (x) { return GONE[x]; })) + " of it yet. " : "does not have all the numbers that this chart needs. ") : "") + "Very small parts are left out. Source: " + own + " own reports to the US SEC.";
      tb.textContent = ""; var ta = tag("table", "", null, tag("div", "tw", null, tb)), tr = tag("tr", "", null, tag("thead", "", null, ta)); tag("th", "", "Part", tr); tag("th", "n", "Amount", tr); tag("th", "n", "Of each 100 of " + unit, tr); var bo = tag("tbody", "", null, ta);
      build(); N.forEach(function (n) { var r = tag("tr", "", null, bo); tag("td", "", name(n.k), r).dataset.h = "Part"; tag("td", "n", (n.k === "loss" ? "\u2212" : "") + amt(n.v), r).dataset.h = "Amount"; tag("td", "n", pct(n.v) ? (100 * n.v / P.rev).toFixed(1) : "", r).dataset.h = "Of each 100 of " + unit; });
      plot.tabIndex = 0; plot.setAttribute("role", "slider"); plot.setAttribute("aria-label", "Money flow of " + NAME + ", " + when.textContent + " The left and right arrow keys read each part."); plot.setAttribute("aria-valuemin", 0); plot.setAttribute("aria-valuemax", N.length - 1); plot.setAttribute("aria-valuenow", 0); plot.setAttribute("aria-valuetext", say(N[0])); paint();
    }
    var say = function (n) { return name(n.k) + " " + amt(n.v); };
    /* blocks N and bands E: t = i (joins), s (stage), o (leaves) */
    var E = [], C = 1;
    function build() {
      N = []; E = []; var first = P.s[0][2].length ? 1 : 0, last = null, add = function (k, v, t, c, s) { var n = { k: k, v: v, t: t, c: c, s: s, i: N.length }; N.push(n); return n; };
      P.s.forEach(function (s, i) {
        var x = first + i, ins = s[2].map(function (a) { return add(a[0], a[1], "i", x - 1, i); }), me = add(s[0], s[1], "s", x, i); ins.forEach(function (n) { E.push({ a: n, b: me, v: n.v }); }); if (last) E.push({ a: last, b: me, v: Math.max(0, s[1] - s[2].reduce(function (q, a) { return q + a[1]; }, 0)) });
        var end = i === P.s.length - 1, outs = s[3].slice(); if (end) outs.sort(function (a, b) { return (b[0] === "ni") - (a[0] === "ni"); }); outs.forEach(function (a) { E.push({ a: me, b: add(a[0], a[1], "o", x + 1, i), v: a[1] }); }); last = me; C = x + (s[3].length ? 1 : 0);
      });
    }
    function paint() {
      W = plot.clientWidth; if (!W) return; plot.textContent = ""; at = -1; var slim = W < 640, nw = slim ? 10 : 16, sm = slim ? 200 : 280, top = Math.max.apply(0, P.s.map(function (s) { return s[1]; })), H = function (v) { return Math.max(2, v / top * sm); }, R = slim ? 122 : 190, dx = (W - R - nw) / C, X = function (c) { return Math.round(c * dx); }, wide = dx >= 158, gap = slim ? 8 : 12, low = function (n) { return n.t === "i" && n.s === 0 && n.i > 0; };
      N.forEach(function (n) { n.h = H(n.v); n.x = X(n.c); n.l = tag("div", "skl" + (n.t === "o" ? "" : wide || low(n) ? " up" : " fl"), null, plot); n.l.dataset.n = n.i; tag("b", "", name(n.k), n.l); tag("span", "", amt(n.v) + (n.t === "o" && pct(n.v) ? ", " : ""), n.l); if (n.t === "o" && pct(n.v)) { n.l.append(" "); tag("span", "", pct(n.v), n.l); } n.l.style.maxWidth = (n.t === "o" ? W - n.x - nw - 8 : wide || low(n) ? dx - (low(n) && !wide ? 2 : 10) : W) + "px"; n.lh = n.l.offsetHeight; n.lx = n.t === "o" || wide || low(n) ? 0 : Math.max(0, n.x + n.l.scrollWidth - W); });
      var S = N.filter(function (n) { return n.t === "s"; }), z = N.filter(function (n) { return n.t === "i" && n.s === 0; }), band = N.filter(function (n) { return n.t === "i" && n.s > 0; }), y = 0;
      /* money that joins later comes from above. The last one is the lowest, so no band crosses another block */
      band.forEach(function (n) { n.ly = y; n.y = y + n.lh + 2; y = n.y + n.h + 6; });
      var flags = (z.length ? [z[0]] : []).concat(S), T; if (wide) { var m = Math.max.apply(0, flags.map(function (n) { return n.lh; })); flags.forEach(function (n) { n.ly = y + m - n.lh; }); T = y + m + 4; } else { flags.forEach(function (n) { n.ly = y; y += n.lh; }); T = y + 6; }
      S.forEach(function (n) { n.y = T; }); var q = T; z.forEach(function (n, i) { if (i) { n.ly = q + 6; q = n.ly + n.lh + 2; } n.y = q; q += n.h; });
      var B = 0; for (var i = S.length - 1; i >= 0; i--) { var o = N.filter(function (n) { return n.t === "o" && n.s === i; }), t = i === S.length - 1 ? T : Math.max(T + S[i + 1].h + gap, B + gap); if (o.length) o.forEach(function (n, j) { var b = Math.max(n.h, n.lh); if (!j && i === S.length - 1 && n.h < n.lh) { n.y = t; n.ly = t; } else { n.y = t + (b - n.h) / 2; n.ly = t + (b - n.lh) / 2; } t += b + (slim ? 7 : 9); }); B = Math.max(B, t, T + S[i].h); }
      var tall = Math.ceil(Math.max(B, q) + 4), svg = el("svg", { width: W, height: tall, viewBox: "0 0 " + W + " " + tall, "aria-hidden": "true" }); plot.prepend(svg); plot.style.height = tall + "px";
      var de = el("pattern", { id: "ls" + box.dataset.t.replace(".", "-") + (box.closest(".wd,[data-w]") ? "w" : ""), width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, el("defs", {}, svg)); el("rect", { width: 6, height: 6, class: "sl0" }, de); el("rect", { width: 3, height: 6, class: "sl1" }, de);
      if (!wide) flags.forEach(function (n) { if (n.y - n.ly > n.lh + 8) el("path", { class: "skg", d: "M" + (n.x + .5) + " " + (n.ly + n.lh) + "V" + n.y }, svg); });
      N.forEach(function (n) { n.oy = n.y; n.iy = n.y; });
      E.forEach(function (e) { var g = FL[e.b.k][1], k = e.a.t === "i" ? FL[e.a.k][1] : g === "n" ? "i" : g; e.k = k; });
      /* the way on goes at the top of a block, and the costs leave under it */
      var ord = E.slice().sort(function (p, q) { return p.a.i - q.a.i || (q.b.t === "s") - (p.b.t === "s") || p.b.i - q.b.i; });
      ord.forEach(function (e) { e.w = Math.max(1.5, e.v / top * sm); e.y0 = Math.min(e.a.oy, e.a.y + e.a.h - e.w); if (e.y0 < e.a.y) e.y0 = e.a.y; e.a.oy += e.w; });
      E.forEach(function (e) { e.y1 = Math.max(e.b.y, Math.min(e.b.iy, e.b.y + e.b.h - e.w)); e.b.iy += e.w; });
      E.forEach(function (e) { var x0 = e.a.x + nw, x1 = e.b.x, m = (x0 + x1) / 2, a = e.y0, b = e.y1, w = e.w; e.p = el("path", { class: "skb " + e.k, "data-n": e.b.t === "s" && e.a.t === "i" ? e.a.i : e.b.i, d: "M" + x0 + " " + a + "C" + m + " " + a + " " + m + " " + b + " " + x1 + " " + b + "V" + (b + w) + "C" + m + " " + (b + w) + " " + m + " " + (a + w) + " " + x0 + " " + (a + w) + "Z" }, svg); });
      N.forEach(function (n) { var g = FL[n.k][1]; n.r = el("rect", { class: "skn " + g, "data-n": n.i, x: n.x, y: n.y, width: nw, height: n.h, rx: Math.min(2, n.h / 2) }, svg); if (g === "l") n.r.style.fill = "url(#" + de.id + ")"; n.l.style.top = n.ly + "px"; n.l.style.left = (n.t === "o" ? n.x + nw + 8 : n.x - n.lx) + "px"; });
      tip = tag("div", "ct skt", null, plot); tip.hidden = true;
    }
    function read(i) {
      at = Math.max(0, Math.min(N.length - 1, i)); var n = N[at]; plot.classList.add("on"); N.forEach(function (m) { m.r.classList.toggle("hi", m === n); m.l.classList.toggle("hi", m === n); }); E.forEach(function (e) { e.p.classList.toggle("hi", e.a === n || e.b === n); });
      tip.textContent = ""; tag("b", "", say(n), tip); tag("p", "", (pct(n.v) && n.k !== "rev" ? pct(n.v).replace(/^u/, "U") + " of the " + unit + ". " : "") + (bank && n.k === "rev" ? "All income of this period" : FL[n.k][2]) + ".", tip); tip.hidden = false; tip.style.left = tip.style.top = "0"; tip.style.width = "max-content";
      var w = tip.offsetWidth, h = tip.offsetHeight, L = Math.min(W - w, Math.max(0, n.x + 20)), t = n.y + n.h + 8; if (n.t === "o") t = Math.max(n.y + n.h, n.ly + n.lh) + 6; if (t + h > plot.clientHeight + 40 && Math.min(n.y, n.ly) - h - 8 >= 0) t = Math.min(n.y, n.ly) - h - 8; tip.style.width = w + 1 + "px"; tip.style.left = Math.max(0, L - 1) + "px"; tip.style.top = t + "px"; plot.setAttribute("aria-valuenow", at); plot.setAttribute("aria-valuetext", tip.textContent);
    }
    function off() { if (!tip) return; tip.hidden = true; plot.classList.remove("on"); }
    plot.onpointermove = plot.onpointerdown = function (e) { var x = e.target.closest("[data-n]"); if (x) { if (+x.dataset.n !== at || tip.hidden) read(+x.dataset.n); } else off(); }; plot.onpointerleave = function (e) { if (e.pointerType === "mouse") off(); }; plot.onblur = function () { off(); at = -1; };
    plot.onkeydown = function (e) { var k = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1, Home: -99, End: 99 }[e.key]; if (e.key === "Escape") off(); if (!k) return; e.preventDefault(); read(k === -99 ? 0 : k === 99 ? N.length - 1 : at < 0 ? (k > 0 ? 0 : N.length - 1) : at + k); };
    draw(); new ResizeObserver(function () { if (plot.clientWidth && plot.clientWidth !== W) paint(); }).observe(plot); return { redraw: function () { if (both && on !== flowQ) draw(); else if (plot.clientWidth && plot.clientWidth !== W) paint(); } };
  }

  /* ---------- the company behind a stock: what it does, key numbers, and small charts by year or by quarter */
  var perQ = false;  /* the choice between years and quarters stays for all stock pages */
  function Company(box, kind, t, c) {
    box.textContent = ""; if (!c) { tag("p", "none", "No company numbers yet.", box); return; }
    var NAME = D.names[t] || t, K = c.k, M = c.cur, I = { rev: 3, gp: 4, oi: 5, ni: 6, eps: 7, fcf: 8, cash: 9, debt: 10 }, sign = function (x) { return x < 0 ? "\u2212" : ""; };
    /* millions to words. The short form is for a chart */
    function money(x, short) { var a = Math.abs(x), u = a >= 999500 ? [1e6, "trillion", "T"] : a >= 999.5 ? [1e3, "billion", "B"] : [1, "million", "M"], v = a / u[0]; return sign(x) + M + v.toLocaleString("en-US", { maximumFractionDigits: v >= 100 ? 0 : v >= 10 ? 1 : 2 }) + (short ? u[2] : " " + u[1]); }
    var neat = function (x, n) { var s = Math.abs(x).toFixed(n); return (x < 0 && +s ? "\u2212" : "") + s; }, per = function (x) { return sign(x) + M + Math.abs(x).toFixed(2); }, yEnd = c.y.length ? c.y[c.y.length - 1][0] : null, aged = K.basis === "FY" && yEnd && Date.parse(K.day) - Date.parse(yEnd) > 4.2e10 ? "year to " + day(yEnd, 1) + ", the newest full year in our source" : null, year = aged || (K.basis === "FY" ? "last full year" : "last 12 months");
    if (kind === "about") {
      if (c.about) tag("p", "big", c.about, box); else tag("p", "none", "We have not written this part yet.", box);
      var l = tag("ul", "tags", null, box); [c.sec, c.ind, c.land && "Home: " + c.land].forEach(function (x) { if (x) tag("li", "", x, l); }); return;
    }
    if (kind === "flow") return Flow(box, c.f, NAME, M, money, c);
    if (kind === "key") {
      var ly = c.y.length ? c.y[c.y.length - 1][6] : null, lossY = K.nm == null && K.basis === "FY" && ly != null && ly < 0, dl = tag("dl", "facts knum", null, box), add = function (a, b, s) { var d = tag("div", "", null, dl); tag("dt", "", a, d); tag("small", "", s, tag("dd", "", b, d)); };
      var lack = function () { var m = [K.growth == null && "sales growth", K.nm == null && "profit margin"].filter(Boolean); return m.length ? K.odd > 1 ? " We leave the profit margin out for the same reason." : " Our source has no sure number for the " + m.join(" and the ") + "." : ""; };
      if (K.mcap && !K.out) add("Price of the full company", "$" + money(K.mcap).replace(M, ""), "all shares together");
      add("Price to profit (P/E)", K.pe ? K.pe.toFixed(1) : K.nm < 0 || lossY || K.loss ? "No profit" : "Not available", K.pe ? "years of today\u2019s profit to pay back the price" : K.nm < 0 ? "a loss in the " + year : lossY ? "a loss in the " + (aged || "last full year") + (c.part ? ", and a part of the company left after it" : "") : K.loss ? "a loss in the " + year : K.odd === 1 ? "our two ways to work it out do not agree, so we show none" : K.odd ? "the profit numbers in our source do not agree with each other" : K.old ? "its newest numbers in our source are too old" : K.left ? "a part of the company left, so old and new profit do not belong together" : K.more ? "the company has many new shares, about " + K.more[0].toLocaleString("en-US") + " million now and " + K.more[1].toLocaleString("en-US") + " million in its newest " + (K.more[2] ? "year" : "report") + ". We wait for its next report" : ly == null ? "our source has no full year of profit" : !K.mcap ? "our source has no sure count of its shares" : K.nm != null && K.nm < 5 ? "its profit of the " + year + " is very small against its price, so the number says nothing" : c.part ? "a part of the company left this year, so old and new profit do not belong together" : "our source has no sure profit of the last 12 months");
      if (K.growth != null) add("Sales growth", (K.growth < 0 ? "" : "+") + neat(K.growth, Math.abs(K.growth) < 1 ? 1 : 0) + "%", (K.gb === "FY" ? "last full year" : "last 12 months") + " against the year before");
      if (K.nm != null) add("Profit margin", neat(K.nm, Math.abs(K.nm) < 2 ? 1 : 0) + "%", K.nm < 0 || K.loss ? "it loses money now" : !(K.nm > 0) ? "almost nothing of its sales stays as profit" : M.trim() + (M.length > 3 ? " " : "") + (K.nm < 2 ? K.nm.toFixed(2) : K.nm.toFixed(0)) + " of profit from each " + M + "100 of sales");
      if (K.pfcf) add("Price to free cash flow", K.pfcf.toFixed(1), "free cash: what is left after costs and investment");
      if (K.roic != null) add("Return on capital (ROIC)", neat(K.roic, K.own || Math.abs(K.roic) < 2 ? 1 : 0) + "%", "yearly profit on the money that it uses" + (K.own ? ", from our first test" : ", from our own database"));
      if (!K.out || K.dy != null) add("Dividend", K.dy ? K.dy.toFixed(2) + "%" : K.dy == null ? "Not available" : "None", K.dy ? "cash paid in the last 12 months, one-time payments too" : "in the last 12 months");
      if (K.hi) add("High and low, 1 year", usd(K.hi, 0) + " / " + usd(K.lo, 0), "closing prices");
      tag("p", "cn", "Prices of " + day(K.day, 1) + "." + (K.nm != null || K.growth != null || lossY ? (K.out && K.growth != null && K.gb && K.gb !== K.basis ? " Profit of the " + year + ", and sales growth of the last full year" : (K.nm != null || K.growth != null ? " Profit and sales of the " : " Profit of the ") + year) : K.pe || K.pfcf ? " Profit of the " + year : "") + (c.adr ? ". Each US share stands for " + c.adr + " ordinary shares" : "") + (K.nm != null || K.growth != null || lossY || K.pe || K.pfcf || c.adr ? "." : "") + (K.nm == null && c.q.length && c.q[c.q.length - 1][3] == null ? " Our source has no full sales number for the 3 months to " + day(c.q[c.q.length - 1][0], 1) + (K.growth == null ? ", so sales growth and profit margin are not here." : ", so its profit margin is not here.") : K.out && !K.old && !K.left && !K.more ? lack() : ""), box); return;
    }
    var has = function (i) { return c.y.concat(c.q).some(function (r) { return r[i] != null; }); };
    if (!c.y.length && !c.q.length) { tag("p", "none", "Not available: our source has no yearly numbers of this company yet.", box); return; }
    var old = c.y.length > 0 && c.q.length > 1 && Date.parse(c.q[c.q.length - 1][0]) - Date.parse(c.y[c.y.length - 1][0]) > 4e10, both = (c.q.filter(function (r) { return r[3] != null || r[6] != null; }).length > 4 || old) && c.y.length > 0, pick = null, bar = tag("div", "rb pq", null, box), when = tag("p", "when", null, box), grid = tag("div", "minis", null, box), foot = tag("p", "cn", null, box), more = tag("details", "more", null, box); tag("summary", "", "Show the numbers as a table", more); var tb = tag("div", "", null, more), W = 0;
    bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Years or quarters"); bar.hidden = !both;
    [["Years", false], ["Quarters", true]].forEach(function (x) { var b = tag("button", "", x[0], bar); b.type = "button"; b._q = x[1]; b.onclick = function () { perQ = pick = x[1]; draw(); }; });
    var CH = [{ h: "Sales (revenue)", k: ["rev"] }, { h: "Profit (net income)", k: ["ni"] }, { h: "Profit for each share (EPS)", k: ["eps"], f: per }, { h: "Free cash flow", k: ["fcf"] }, { h: "Margins: profit from each " + M + "100 of sales", k: ["gp", "oi", "ni"], m: ["Gross: after production costs", "Operating: after all running costs", "Net: after tax and interest"] }, { h: "Cash and debt", k: ["cash", "debt"], m: ["Cash", "Debt"] }];
    function draw() {
      var Q = both ? (old && pick == null ? true : perQ) : !c.y.length, R = Q ? c.q : c.y, old1 = ((c.ol || [])[Q ? 1 : 0] || []).map(function (k) { return { gp: "gross profit", oi: "operating profit", ni: "profit", eps: "EPS", fcf: "free cash flow" }[k]; }).filter(Boolean), got = function (i) { return (K.out ? R : c.y.concat(c.q)).some(function (r) { return r[i] != null; }); }; box._q = Q; grid.textContent = ""; tb.textContent = ""; $$("button", bar).forEach(function (b) { b.setAttribute("aria-pressed", b._q === Q); });
      var end = R[R.length - 1][0], name = function (r) { return Q ? MON[r[0].slice(5, 7) - 1] + " " + r[0].slice(0, 4) : "" + r[1]; }, empty = function (r) { return r.slice(3).every(function (x) { return x == null; }); }, long = function (r) { return empty(r) ? (Q ? "3 months to " : "Year ") + name(r) : Q ? "3 months to " + day(r[0], 1) : "Year " + r[1] + ", to " + day(r[0], 1); };
      when.textContent = "The newest numbers of these charts are of the " + (Q ? "3 months to " + day(end, 1) : "year " + R[R.length - 1][1] + ", which ended on " + day(end, 1)) + "." + (R.some(function (r) { return r[3] != null; }) ? "" : " Our source has no sales for these " + (Q ? "quarters" : "years") + ", so there is no chart of sales or margins.") + (K.out && R.some(function (r) { return r[3] != null; }) && R.slice(Q ? -5 : -3).every(function (r) { return r[3] == null; }) ? " Our source has no sales of the newest " + (Q ? "quarters" : "years") + ", so there is no chart of margins." : "") + (K.out && !Q && K.basis === "TTM" && (K.pe || K.nm != null || K.loss || K.pfcf || K.growth != null && K.gb !== "FY") && K.till > end ? (K.growth != null && K.gb === "FY" ? " Most" : " The") + " key numbers above are newer: they are of the 12 months to " + day(K.till, 1) + "." : "");
      CH.forEach(function (ch) {
        var ks = ch.k.filter(function (k) { return R.some(function (r, i) { return r[I[k]] != null && (!K.out || ch.k.length < 3 || R.length - 1 - i <= (Q ? 4 : 2)) && (ch.k.length < 3 || r[3] > 0 && Math.abs(r[I[k]]) <= 10 * r[3]); }); }); if (!ks.length || ch.k.length === 2 && ks.length < 2) return;
        var line = ch.k.length === 3, f = ch.f || money, V = ks.map(function (k) { return R.map(function (r) { var v = r[I[k]]; return v == null || line && (!(r[3] > 0) || Math.abs(v) > 10 * r[3]) ? null : line ? 100 * v / r[3] : v; }); }), lab = ks.map(function (k) { return ch.m ? ch.m[ch.k.indexOf(k)] : ""; }), col = ks.map(function (k) { return line ? { gp: "a", oi: "b", ni: "c" }[k] : k === "debt" ? "b" : "a"; }), show = line ? function (v) { return neat(v, v && Math.abs(v) < 1 ? 1 : 0) + "%"; } : f;
        var fig = tag("figure", "mini", null, grid), cap = tag("figcaption", "", null, fig); tag("h3", "", ch.h, cap); var n = R.length - 1, say = ch.h + ". ";
        if (ch.k.length === 1) {
          var u = n; while (u && V[0][u] == null) u--; var v = V[0][u], o = V[0][u - (Q ? 4 : 1)], g = v != null && o > 0 && v > 0 ? 100 * (v / o - 1) : null, b = tag("b", "", f(v), cap); say += f(v) + " in " + long(R[u]) + ".";
          var w = g != null ? (Math.abs(g) < .5 ? "about the same as" : Math.abs(g) >= 400 ? (v / o).toFixed(1) + " times" : (g > 0 ? "\u25B2 " : "\u25BC ") + Math.abs(g).toFixed(0) + "% against") + (Q ? " the same quarter one year before" : " the year before") : v != null && o != null ? (v < 0 && o < 0 ? "a loss, as one year before" : v < 0 ? "a loss. One year before: " + f(o) : o < 0 ? "one year before: a loss of " + f(-o) : v === o ? "the same as one year before" : "one year before: " + f(o)) : "";
          if (ch.k[0] === "rev") w = w.replace("a loss of", "minus").replace("a loss", "less than zero"); if (ch.k[0] === "fcf") w = w.replace("a loss of", "minus").replace("a loss", "more cash went out than came in"); tag("span", u < n ? "" : g > .5 ? "up" : g < -.5 || v < 0 ? "dn" : "", (u < n ? "In " + name(R[u]) + ". The number of " + name(R[u + 1]) + (n - u > 1 ? " and later is not in our source" : " is not in our data yet") : w || "no number for one year before"), cap);
        } else { var ul = tag("ul", "", null, cap); ks.forEach(function (k, j) { var li = tag("li", "", null, ul); tag("i", "m" + col[j], null, li); var u = n; while (u && V[j][u] == null) u--; var tx = show(V[j][u]) + (u < n ? " in " + name(R[u]) : ""); tag("span", "", lab[j], li); tag("strong", "", tx, li); say += lab[j] + " " + tx + ". "; }); }
        var plot = tag("div", "plot", null, fig); plot.tabIndex = 0; plot.setAttribute("role", "slider"); plot.setAttribute("aria-label", say + " The left and right arrow keys read each " + (Q ? "quarter" : "year")); plot.setAttribute("aria-valuemin", 0); plot.setAttribute("aria-valuemax", n); plot.setAttribute("aria-valuenow", n); plot.setAttribute("aria-valuetext", name(R[n]));
        bars(plot, V, col, line, show, line || ch.f ? show : function (v) { return v ? money(v, 1) : M + "0"; }, R, name, long, lab, Q);
      });
      
      NAME = NAME.replace(/ *\([^()]*\)$/, ""); foot.textContent = "Source: " + NAME + (/\u2019s$|\x27s$/.test(NAME) ? "" : /s$/.test(NAME) ? "\u2019" : "\u2019s") + " own reports to the US SEC (Securities and Exchange Commission). The newest one is of " + day(c.filed, 1) + ". " + (both || Q ? "" : c.rep === "half-yearly" ? "It gives numbers two times a year, and we show its full years. " : (c.rep ? c.rep === "yearly" : M !== "$" || c.adr) ? "It gives the SEC full numbers once a year, so there are no quarters here. " : "Some quarters are not available in our source, so we show full years only. ") + (c.fin ? "For a bank or an insurer, cash flow, cash and debt do not mean the same as for other companies, so we leave them out. " : (!K.out || got(8) ? "Free cash flow is the cash from the business minus the cash for buildings, machines and software. " : "") + (got(10) ? (K.out && !got(9) ? "" : c.lone ? "Investments that it can sell fast are not in the cash. " : "Cash includes investments that it can sell fast. ") + "Debt has no rent contracts in it. " : got(9) ? (c.lone ? "Investments that it can sell fast are not in the cash. " : "Cash includes investments that it can sell fast. ") + "We leave out its debt, because our source gives only a part of it. " : "We leave out its cash and debt, because our source gives only a part of them. ")) + (M === "$" ? c.ord && has(7) ? "EPS is for one ordinary share. " : "" : "The numbers are in " + (c.money || { "\u20ac": "euros", "NT$": "Taiwan dollars" }[M] || "the company\u2019s own currency") + (c.adr || c.ord && has(7) ? ", and EPS is for one ordinary share" : "") + ". ") + (c.ord && has(7) ? "One share on the US market can stand for more or less than one ordinary share. " : "") + (c.eb ? "The number or the size of its shares is not the same before the year to " + day(c.eb, 1) + " in our source, so we leave out the EPS from before. " : "") + (c.qn ? "Where four quarters in our source do not make up their year, we leave these quarters out: " + c.qn.map(function (k) { return { rev: "sales", ni: "profit", oi: "operating profit", fcf: "free cash flow" }[k]; }).join(", ") + ". " : "") + (c.no ? "In some reports the profit or the EPS in our source cannot be right, so we leave both out there. " : "") + (old1.length ? "Our source has no number of the newest " + (Q ? "quarters" : "years") + " for these lines, so we leave them out: " + old1.join(", ") + ". " : "") + (c.sp ? "For some years our source has only a part of its sales, so we leave the sales out there. " : "") + (c.oc ? "In some reports our source has only a part of the running costs, so we leave out the operating profit there. " : "") + (c.mix ? "In some reports the EPS is less than zero beside a profit. The EPS leaves out the profit that belongs to owners of special shares, and it can count shares that do not exist yet. " : "") + (c.fall ? "The sales of the year to " + day(c.fall, 1) + " are less than a tenth of the year before, so the years before and after it are hard to compare. " : "") + (R.some(function (r) { return r[3] > 0 && [5, 6].some(function (i) { return Math.abs(r[i]) > 10 * r[3]; }); }) ? "A margin beyond 1000% says nothing, so we leave it out. " : "") + (c.sk ? "Our source has older years too, but with a gap after them, so the charts start after the gap. " : "") + (c.ifrs ? "It keeps its books by the international rules (IFRS). Most US companies use the US rules (US GAAP), so do not compare the last few percent with a US company. " : "") + (c.part ? "A part of the company left in this time, so the numbers before and after it do not belong together." : "");
      var tw = tag("div", "tw", null, tb), ta = tag("table", "", null, tw), tr = tag("tr", "", null, tag("thead", "", null, ta)), hs = [["Sales", "rev"], ["Net profit", "ni"], ["EPS", "eps"], ["Free cash flow", "fcf"], ["Cash", "cash"], ["Debt", "debt"]].filter(function (h) { return R.some(function (r) { return r[I[h[1]]] != null; }); }); tag("th", "", Q ? "Quarter to" : "Year", tr); hs.forEach(function (h) { tag("th", "n", h[0], tr); });
      var bo = tag("tbody", "", null, ta); R.slice().reverse().forEach(function (r) { var q = tag("tr", "", null, bo); tag("td", "", Q && !empty(r) ? day(r[0], 1) : name(r), q).dataset.h = Q ? "Quarter to" : "Year"; hs.forEach(function (h) { var v = r[I[h[1]]]; tag("td", "n", v == null ? "" : h[1] === "eps" ? per(v) : money(v, 1), q).dataset.h = h[0]; }); });
    }
    draw(); return { redraw: function () { if (both && !(old && pick == null) && box._q !== perQ) draw(); else $$(".plot", grid).forEach(function (p) { p._p(); }); } };
  }
  /* bars, or lines for margins. One column for each period, and all of it reads by pointer, finger or keys */
  function bars(plot, V, col, line, show, axis, R, name, long, lab, Q) {
    var n = R.length, W = 0, at = -1, tip, hl, X, P;
    function paint() {
      W = plot.clientWidth; if (!W) return; var H = 190, T = 12, B = 26; plot.style.height = H + "px"; plot.textContent = ""; var all = [].concat.apply([], V).filter(function (v) { return isFinite(v) && v != null; }), lo = Math.min(0, Math.min.apply(0, all)), hi = Math.max(0, Math.max.apply(0, all)), raw = (hi - lo) / 3 || 1, mag = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 2.5, 5, 10].map(function (k) { return k * mag; }).filter(function (k) { return k >= raw * .999; })[0], a = Math.floor(lo / st + 1e-9), b = Math.max(a + 1, Math.ceil(hi / st - 1e-9)), tk = []; for (var k = a; k <= b; k++) tk.push(k * st);
      lo = a * st; hi = b * st; var tx = tk.map(axis), G = Math.ceil(Math.max.apply(0, tx.map(function (s) { return s.length; })) * 7.1 + 10), svg = el("svg", { width: W, height: H, viewBox: "0 0 " + W + " " + H, "aria-hidden": "true" }, plot); P = W - G; var y = function (v) { return T + (H - T - B) * (1 - (v - lo) / (hi - lo)); }, cw = P / n; X = function (i) { return cw * (i + .5); };
      hl = el("rect", { class: "hl", y: T, width: cw, height: H - T - B, visibility: "hidden" }, svg);
      tk.forEach(function (v, i) { el("line", { class: v ? "gr" : "axl", x1: 0, x2: P, y1: y(v), y2: y(v) }, svg); el("text", { class: "ax", x: P + 8, y: y(v) + 4 }, svg).textContent = tx[i]; });
      if (line) V.forEach(function (vs, j) { var d = "", pen = false; vs.forEach(function (v, i) { if (v == null) { pen = false; return; } d += (pen ? "L" : "M") + X(i).toFixed(1) + " " + y(v).toFixed(1); pen = true; }); el("path", { class: "l" + col[j], d: d }, svg); vs.forEach(function (v, i) { if (v != null) el("circle", { class: "d" + col[j], cx: X(i), cy: y(v), r: i === n - 1 ? 4 : 2.5 }, svg); }); });
      else { var m = V.length, bw = Math.min(m > 1 ? 14 : 26, (cw * .72 - (m - 1) * 2) / m); V.forEach(function (vs, j) { vs.forEach(function (v, i) { if (v == null) return; var t = Math.min(y(v), y(0)), h = Math.max(1, Math.abs(y(v) - y(0))), x = X(i) - (m * bw + (m - 1) * 2) / 2 + j * (bw + 2), r = Math.min(3, h, bw / 2), up = v >= 0; el("path", { class: "b" + (v < 0 ? "x" : col[j]) + (i === n - 1 && m === 1 ? " new" : ""), d: up ? "M" + x + " " + (t + h) + "V" + (t + r) + "q0 " + -r + " " + r + " " + -r + "h" + (bw - 2 * r) + "q" + r + " 0 " + r + " " + r + "V" + (t + h) + "Z" : "M" + x + " " + t + "h" + bw + "V" + (t + h - r) + "q0 " + r + " " + -r + " " + r + "h" + -(bw - 2 * r) + "q" + -r + " 0 " + -r + " " + -r + "Z" }, svg); }); }); }
      var w = Q ? 62 : 34, s = Math.ceil((w + 6) / cw), left = 1e9; for (var i = n - 1; i >= 0; i -= s) { var c = X(i), e = c + w / 2 > W ? "end" : c - w / 2 < 0 ? "start" : "middle", x0 = e === "end" ? W - w : e === "start" ? 0 : c - w / 2; if (x0 + w > left) continue; left = x0; el("text", { class: "ax dt", x: e === "end" ? W : e === "start" ? 0 : c, y: H - 7, "text-anchor": e }, svg).textContent = name(R[i]); }
      tip = tag("div", "ct", null, plot); tip.hidden = true;
    }
    function read(i) {
      at = Math.max(0, Math.min(n - 1, i)); hl.setAttribute("visibility", "visible"); hl.setAttribute("x", X(at) - P / n / 2); tip.textContent = ""; tag("b", "", long(R[at]), tip); var talk = tip.textContent;
      V.forEach(function (vs, j) { var p = tag("p", "", null, tip), v = vs[at] == null ? "Not in our data" : show(vs[at]); if (lab[j]) { tag("i", "m" + col[j], null, p); tag("span", "", lab[j], p); } tag("strong", "", v, p); talk += ", " + lab[j] + " " + v; });
      tip.hidden = false; var w = tip.offsetWidth, L = X(at) + 14; if (L + w > W) L = X(at) - 14 - w; tip.style.left = Math.max(0, Math.min(W - w, L)) + "px"; plot.setAttribute("aria-valuenow", at); plot.setAttribute("aria-valuetext", talk);
    }
    function off() { if (tip) { tip.hidden = true; hl.setAttribute("visibility", "hidden"); } }
    plot.onpointermove = plot.onpointerdown = function (e) { read(Math.floor((e.clientX - plot.getBoundingClientRect().left) / (P / n))); }; plot.onpointerleave = function (e) { if (e.pointerType === "mouse") off(); }; plot.onblur = function () { off(); at = -1; };
    plot.onkeydown = function (e) { var k = { ArrowLeft: -1, ArrowRight: 1, Home: -99, End: 99 }[e.key]; if (e.key === "Escape") off(); if (!k) return; e.preventDefault(); read((at < 0 ? n - (k < 0 ? 0 : 1) : at) + k); };
    plot._p = function () { if (plot.clientWidth && plot.clientWidth !== W) paint(); }; new ResizeObserver(plot._p).observe(plot); paint();
  }

  /* ---------- the Watchlist: all stocks of the bank. The list and each company load only when a reader asks for them */
  var Watch = (function () {
    var L = null, I = {}, ix = {}, wait = null, made = [], hits = [], st = { ty: "sp", q: "", f: {}, by: "mcap", up: false, n: 60 }, body, more, ready = false, tray = "", me = { y: 0 };
    var ST = [["", "All companies"], ["follow", "Followed", "ok", "\u2713", "We have a value for it, and we look at the price each day."], ["held", "Held by the fund"], ["passed", "Passed the quick check", "mid", "\u25CB", "It passed the first check. It waits for a full value."], ["valued", "Valued, no buy price", "mid", "\u2013", "We valued it in full. It did not pass our quality test, so we do not buy it."], ["not", "Checked, not now", "mid", "\u2013", "It does not pass our first check now. We look again later."], ["other", "New method in work", "mid", "\u2026", "Our present method does not fit this kind of business, so we build another one."], ["same", "Second share class", "mid", "=", "This is a second kind of share of a company that is already here."], ["todo", "Not checked yet", "mid", "\u00B7", "We have not checked this company yet."]];
    /* the types of the first row. A type opens only when it has rows in the list */
    var STOCK = { cols: "name sec px d y mcap pe growth nm dy vol st", f: "st sec size ch", by: "mcap", many: "companies" };
    var TY = [["sp", "S&P 500 stocks", STOCK], ["val", "Stocks with our value", { cols: "name px vr lc fn fe fg vk", f: "mk st sec", by: "mcap", many: "companies", fv: 1 }], ["out", "Stocks outside the S&P 500", { cols: "name cty sec mcap r1 r5 pe growth nm dy vol f5", f: "kd cty sec size2", by: "mcap", many: "companies", more: 1 }],
      ["index", "Index funds", { cols: "name sub cost mcap r1 r5 dy vol f5", f: "sub reg cost vd", by: "mcap", many: "funds", more: 1, size: 1 }], ["income", "Income funds", { cols: "name hold cost mcap dy r1 r3 vol fall", f: "hold cost vd", by: "mcap", many: "funds", more: 1, size: 1 }], ["bond", "Bonds and T-bills", { cols: "name sub len cost mcap dy r1 r5 vol f5", f: "sub len vd", by: "mcap", many: "funds", more: 1, size: 1 }]], ty = function () { return TY.filter(function (x) { return x[0] === st.ty; })[0]; };
    var CH = [["new", "New report in the last 7 days", function (r) { return g(r, "fd") >= L.week; }], ["ix", "Joined or left the index, last 90 days", function (r) { return (g(r, "ix") || [0, ""])[1] >= L.season; }], ["late", "Late: a newer report should be here", function (r) { return !!g(r, "late"); }]];
    var word = {}; ST.forEach(function (s) { word[s[0]] = s; });
    var rank = {}; ST.forEach(function (s, i) { rank[s[0]] = i; });
    var g = function (r, k) { return r[I[k]]; }, sg = function (x, d) { return (x < 0 ? "\u2212" : x > 0 ? "+" : "") + Math.abs(x).toFixed(d) + "%"; };
    var cap = function (x) { var u = x >= 999500 ? [1e6, "T"] : x >= 999.5 ? [1e3, "B"] : [1, "M"], v = x / u[0]; return "$" + v.toFixed(v >= 100 ? 0 : v >= 10 ? 1 : 2) + u[1]; };
    /* the columns: [heading, words of the sort button, high number first, how to write the value, width class] */
    var whole = function (x) { return (x <= -.5 ? "\u2212" : "") + Math.abs(x).toFixed(0) + "%"; }, COL = {
      name: ["Company", "Name", 0], sec: ["Sector", "Sector", 0, null, "h2"], px: ["Price", "", 1, function (x) { return usd(x, 2); }], d: ["1 day", "Return, 1 day", 1, function (x) { return sg(x, 1); }], y: ["1 year", "Return, 1 year", 1, function (x) { return sg(x, 0); }],
      mcap: ["Market value", "Market value", 1, function (x) { return cap(x); }], pe: ["P/E", "P/E (price against profit)", 0, function (x) { return x.toFixed(1); }], growth: ["Sales growth", "Sales growth", 1, function (x) { return Math.abs(x) < .5 ? "0%" : sg(x, 0); }, "h3"], nm: ["Profit margin", "Profit margin", 1, whole, "h3"],
      dy: ["Income", "Income (dividend)", 1, function (x) { return x.toFixed(1) + "%"; }, "h1"], vol: ["Risk", "Risk (price swings)", 0, function (x) { return x.toFixed(0) + "%"; }, "h1"], st: ["Our status", "Our status", 0],
      cty: ["Country", "Country", 0, null, "h2"], sub: ["Kind", "Kind", 0, null, "h2"], hold: ["What it holds", "What it holds", 0, null, "h2"], len: ["Length", "Length of the loans", 0, null, "h2"], cost: ["Yearly cost", "Yearly cost", 0, function (x) { return cent(x); }], r1: ["1 year", "Return, 1 year", 1, function (x) { return sg(x, 1); }], r3: ["3 years, each year", "Return for each year, 3 years", 1, function (x) { return sg(x, 1); }, "h3"], r5: ["5 years, each year", "Return for each year, 5 years", 1, function (x) { return sg(x, 1); }, "h3"],
      vr: ["Our value, low to high", "Our value (low case)", 1, function (x) { return usd(x[0], 0) + " to " + usd(x[2], 0); }, "h0"], lc: ["Low case against the price", "Low case against the price", 1, function (x) { return sg(x, 0); }], fn: ["Profit a share, last 12 months", "Profit a share, last 12 months", 1, function (x) { return usd(x, 2); }, "h3"], fe: ["Profit forecast", "Profit forecast", 1, function (x) { return usd(x, 2); }], fg: ["Growth after that", "Growth after the forecast", 1, function (x) { return sg(x, 1); }], vk: ["Look out", "Look out", 1, function (x) { return MK[x]; }],
      f5: ["Largest fall, 5 years", "Largest fall, 5 years", 1, function (x) { return whole(x); }, "h3"], fall: ["Largest fall, 1 year", "Largest fall, 1 year", 1, function (x) { return whole(x); }, "h3"]
    }, MK = ["", "A good case, not a middle case", "Not trusted yet"], TEXT = /^(name|sec|st|cty|sub|hold|len|vk)$/, LEN = ["T-bill (under 1 year)", "floating rate", "short (1 to 5 years)", "middle (3 to 10 years)", "long (over 10 years)"]  /* a fund with all lengths has no place in this order, so it is last in both directions */;
    var cent = function (x) { return x.toFixed(x * 100 % 1 > .001 && x * 100 % 1 < .999 ? 3 : 2) + "%"; }, big1 = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); }, head = function (k) { return ty()[2].size && { mcap: "Size", name: "Fund" }[k] || COL[k][0]; }, said1 = function (k) { return k === "mcap" && ty()[2].size ? "Size of the fund" : COL[k][1] || COL[k][0]; };
    var ord = function (r, k) { return k === "st" ? rank[g(r, "st")] : k === "len" ? LEN.indexOf(g(r, k)) < 0 ? null : LEN.indexOf(g(r, k)) : k === "vr" ? (g(r, k) || [null])[0] : g(r, k); };
    var held = function (r) { return L.held.indexOf(g(r, "t")) >= 0; }, sign = function (s) { var w = word[s], b = tag("span", "b " + w[2]); tag("i", "", w[3], b).setAttribute("aria-hidden", "true"); b.append(w[1]); return b; };
    window.PW = function (x) { L = x; x.cols.forEach(function (c, i) { I[c] = i; }); x.rows.forEach(function (r) { ix[g(r, "t").toLowerCase()] = r; if (!D.names[g(r, "t")]) D.names[g(r, "t")] = g(r, "name"); }); if (x.more) blend(x.more); };
    /* the products outside the S&P 500 come as a second block with its own columns. A company that also has a full row keeps it, and gets only the new columns */
    function blend(m) {
      var n = L.cols.length, own = {}; m.cols.forEach(function (c) { if (I[c] == null) { I[c] = n++; own[c] = 1; } });
      m.rows.forEach(function (x) { var t = x[m.cols.indexOf("t")], r = ix[t.toLowerCase()], old = !!r; if (!r) { r = []; for (var i = 0; i < n; i++) r.push(null); L.rows.push(r); ix[t.toLowerCase()] = r; } m.cols.forEach(function (c, i) { if (!old || own[c] && c !== "pt") r[I[c]] = x[i]; }); if (!old) { if (!g(r, "day")) r[I.day] = m.day; if (!D.names[t]) D.names[t] = g(r, "name"); } });
    }
    me.add = function (t, o) { var r = ix[t.toLowerCase()]; if (o.c) o.c.k = keys(r, g(r, "pday")); var d = g(r, "day"), x = g(r, "gw"), yd = L.more.yd, yt = g(r, "ytd"), i = 0; if (x && d > o.d[o.d.length - 1]) { o.d.push(d); o.v.push(x); } if (!x || yt == null || !yd || o.d[0] >= yd || o.d.indexOf(yd) >= 0) return; while (o.d[i] < yd) i++; o.d.splice(i, 0, yd); o.v.splice(i, 0, x / (1 + yt / 100)); };  /* the newest value, and the last market day of the old year, so that "this year" is the same number on the chart and in the table */
    var apart = function (r, q) { return Math.abs(Date.parse(g(r, "day")) - Date.parse(g(q, "day"))) / 864e5; };  /* days between the newest numbers of two products */
    /* the days that both lines have. The newest day of one line can be older than the other: L.more.at has the value of the S&P 500 fund on those days */
    me.pair = function (x, y, t) { if (!y) return [x.d, x.v]; var m = Object.assign({}, L.more.at[t]), a = [], b = [], c = []; y.d.forEach(function (d, i) { m[d] = y.v[i]; }); x.d.forEach(function (d, i) { if (m[d] != null) { a.push(d); b.push(x.v[i]); c.push(m[d]); } }); return a.length > 2 ? [a, b, c] : [x.d, x.v]; };
    me.on = function () { return L || wait === "bad"; };
    me.load = function (done) {
      if (L || wait === "bad" || !D.files["*"]) { done(); return; } if (wait) { wait.push(done); return; } wait = [done];
      var s = document.createElement("script"); s.src = D.files["*"]; s.onload = s.onerror = function () { var w = wait; wait = L ? null : "bad"; s.remove(); w.forEach(function (f) { f(); }); }; document.head.append(s);
    };
    me.type = function (k) { me.load(function () { if (!L) return; if (!ready) { ready = true; build(); } if (group(k).length && st.ty !== k) turn(k); }); };
    me.cmd = function () { return L ? L.cmd = L.cmd || L.rows.filter(function (r) { return g(r, "f") !== 1; }).map(function (r) { return { c: g(r, "t"), h: g(r, "t").toLowerCase(), n: g(r, "name"), k: g(r, "name").toUpperCase() }; }) : []; };
    /* the newest close and the key numbers of a company are in the list, so its own file changes only when the company or the week does */
    me.fill = function (t, o) {
      var r = ix[t.toLowerCase()], d = g(r, "day") || L.day; [o.w, o.m].forEach(function (x) { if (x && x.d[x.d.length - 1] < d) { x.d.push(d); x.v.push(g(r, "px")); } }); if (o.w) { var yd = g(r, "yd"), full = 262; [[yd, "yp"], [g(r, "zd"), "zp"]].forEach(function (z, k) { var at = 0; while (at < o.w.d.length && o.w.d[at] < z[0]) at++; if (z[0] && at && o.w.d[at] !== z[0]) { o.w.d.splice(at, 0, z[0]); o.w.v.splice(at, 0, g(r, z[1])); full += k; } }); o.d = o.w.d; o.v = o.w.v; o.bank = yd || 1; if (o.w.d.length < full) { if (o.m && o.m.d[0] < o.w.d[0]) { o.w.d.unshift(o.m.d[0]); o.w.v.unshift(o.m.v[0]); } delete o.w; delete o.m; } }
      if (o.c) o.c.k = keys(r, g(r, "co") ? g(r, "pday") : d);
    };
    function keys(r, d) {
      var out = g(r, "co"); return { mcap: out && !g(r, "cnt") ? null : g(r, "mcap"), out: out, old: g(r, "old"), left: g(r, "left"), more: g(r, "more"), loss: g(r, "loss"), odd: g(r, "odd"), till: g(r, "till"), pe: g(r, "pe"), ps: g(r, "ps"), pfcf: g(r, "pfcf"), dy: g(r, "dy"), nm: g(r, "nm"), roic: g(r, "roic"), own: !out && g(r, "roic") !== g(r, "rox"), growth: g(r, "growth"), basis: g(r, "basis"), gb: g(r, "gb") || g(r, "basis"), hi: g(r, "hi"), lo: g(r, "lo"), day: d };
    }

    /* ----- what is new about a company: its newest report, a late one, or a change of the index */
    var lateSay = function (x) { return x[0] === "out" ? "Late. It gave its results on " + day(x[1], 1) + ", and our source does not have them yet." : x[0] === "likely" ? "Late. It probably gave new results about " + day(x[1], 1) + ", and our source does not have them yet. This day is our guess from last year." : "Late. Numbers up to " + day(x[1], 1) + " should be here by now, and our source does not have them."; };
    function note(r) { if (ty()[2].more) return g(r, "wait") ? ["dn", "Numbers wait for a check"] : g(r, "vd") ? ["", g(r, "vd")] : g(r, "st") === "follow" ? ["", "Followed by us"] : g(r, "young") ? ["", "Less than 1 year of prices"] : g(r, "co") && g(r, "fd") >= L.week ? ["", "New report " + day(g(r, "fd"))] : null; var x = g(r, "ix"); return x && x[0] === "out" ? ["dn", "Left the index " + day(x[1], x[1] < L.season)] : g(r, "late") ? ["dn", "Late numbers"] : x ? ["", "Joined the index " + day(x[1])] : g(r, "fd") >= L.week ? ["", "New report " + day(g(r, "fd"))] : null; }
    function lately() {
      var ul = $("#wmv"), link = function (li, t, n) { if (ix[t.toLowerCase()] || document.getElementById("p-" + t.toLowerCase())) { var a = tag("a", "", n + " (" + t + ")", li); a.href = "#" + t.toLowerCase(); } else li.append(n + " (" + t + ")"); };
      L.moves.forEach(function (m) { var li = tag("li", "", null, ul); tag("b", "", day(m[0], 1), li); var s = tag("span", "", null, li); [["Joined: ", m[1]], ["Left: ", m[2]], ["New name: ", m[3]]].forEach(function (k) { if (!k[1].length) return; var e = tag("span", "mvs", null, s); tag("i", "", k[0], e); k[1].forEach(function (x, i) { if (i) e.append(", "); if (x.length > 2) { e.append(x[0] + " is now "); link(e, x[1], x[2]); } else link(e, x[0], x[1]); }); }); });
      if (!L.moves.length) tag("li", "", L.known ? "No change in the last 90 days." : "We cannot read the list of changes now.", ul);
    }

    /* ----- the filters of the second row: [name, the words for all, the choices]. A choice is [key, words, test, a sentence about it] */
    var each = function (k) { return function (R) { var n = {}; R.forEach(function (r) { if (g(r, k)) n[g(r, k)] = 1; }); return Object.keys(n).sort().map(function (x) { return [x, x, function (r) { return g(r, k) === x; }]; }); }; };
    var between = function (k, lo, hi) { return function (r) { var x = g(r, k); return x != null && x >= lo && x < hi; }; };
    var FI = {
      mk: ["Look out", "All values", function () { return [["good", "A good case, not a middle case", function (r) { return g(r, "vk") & 1; }, "Our value needs profit to grow about as fast as in the best quarter of similar companies in the past. It can happen, but it is not the usual result."], ["open", "Not trusted yet", function (r) { return g(r, "vk") & 2; }, "Our value is far from the market price, or it needs a very good future, and we have not proved why the market is wrong. The rules of this one-year test may not change in the middle, so an order can still use this value if the stock has a buy limit. A better method is in test."], ["none", "No mark", function (r) { return !g(r, "vk"); }]]; }],
      st: ["Our status", "Any status", function (R) { return ST.slice(1).filter(function (s) { return s[0] === "held" || R.some(function (r) { return g(r, "st") === s[0]; }); }).map(function (s) { return [s[0], s[1], s[0] === "held" ? held : function (r) { return g(r, "st") === s[0]; }, s[4]]; }); }],
      sec: ["Sector", "All sectors", each("sec")],
      size: ["Size", "Any size", function () { return [["xl", "Over $200 billion", between("mcap", 2e5, 1 / 0)], ["l", "$50 to $200 billion", between("mcap", 5e4, 2e5)], ["m", "$20 to $50 billion", between("mcap", 2e4, 5e4)], ["s", "Under $20 billion", between("mcap", 0, 2e4), "Our first test needs a company value of more than $20 billion."]]; }],
      ch: ["What is new", "Everything", function () { return CH; }],
      size2: ["Size", "Any size", function () { return [["xl", "Over $50 billion", between("mcap", 5e4, 1 / 0)], ["l", "$20 to $50 billion", between("mcap", 2e4, 5e4)], ["m", "$5 to $20 billion", between("mcap", 5e3, 2e4)], ["s", "Under $5 billion", between("mcap", 0, 5e3)]]; }],
      kd: ["Kind", "All kinds", each("kd")], cty: ["Country", "All countries", each("cty")], sub: ["Kind", "All kinds", each("sub")], reg: ["Where", "Everywhere", each("reg")], hold: ["What it holds", "All", each("hold")], vd: ["Our view", "All", function (R) { return each("vd")(R).map(function (x) { return x.concat("Our view is in test. We do not buy from it."); }); }],
      len: ["Length", "Any length", function (R) { return LEN.filter(function (l) { return R.some(function (r) { return g(r, "len") === l; }); }).map(function (l) { return [l, big1(l), function (r) { return g(r, "len") === l; }]; }); }],
      cost: ["Yearly cost", "Any cost", function () { return [["a", "Under 0.10%", between("cost", 0, .1)], ["b", "0.10% to 0.30%", between("cost", .1, .3)], ["c", "0.30% and more", between("cost", .3, 1 / 0)]]; }]
    };
    var group = function (k) { return L.rows.filter(function (r) { return k === "val" ? !!g(r, "vr") : g(r, "ty") === k; }); };
    function fits(r, but) { for (var k in st.f) if (k !== but && !st.f[k][2](r)) return false; return true; }
    function said(R) {
      var q = plain(st.q).replace(/\btbill/, "t bill"), qt = q.replace(/ /g, ""); if (!q) return R;
      return R.filter(function (r) { return plain(g(r, "t")).replace(" ", "").indexOf(qt) === 0 || (" " + plain([g(r, "name"), g(r, "ind"), g(r, "foll"), g(r, "sub"), g(r, "cty"), g(r, "len")].filter(Boolean).join(" ")) + " " + (ALSO[g(r, "t")] || "")).indexOf(q.length < 3 ? " " + q : q) >= 0; });
    }

    /* ----- the list */
    function pick() {
      var q = plain(st.q).replace(/ /g, ""), code = function (r) { return plain(g(r, "t")).replace(" ", "") === q; }, k = st.by, m = st.up ? 1 : -1, v = function (r) { return ord(r, k); }; hits = said(group(st.ty)).filter(function (r) { return fits(r); });
      hits.sort(function (a, b) { if (q) { var e = code(b) - code(a); if (e) return e; } var x = v(a), y = v(b); if (x == null || y == null) return (x == null) - (y == null) || g(b, "mcap") - g(a, "mcap"); return (typeof x === "string" ? x.localeCompare(y) : x - y) * m || g(b, "mcap") - g(a, "mcap"); });
    }
    var cl = function (k) { return "c-" + k + (TEXT.test(k) ? "" : " n") + (COL[k][4] ? " " + COL[k][4] : "") + ((/^(name|px|st)$/.test(st.by) ? ty()[2].more ? "r1" : "y" : st.by) === k ? " by" : ""); };
    function row(r) {
      var t = g(r, "t"), e = tag("tr"); ty()[2].cols.split(" ").forEach(function (k) {
        var d = tag("td", cl(k), null, e), x = g(r, k); d.dataset.h = head(k);
        if (k === "name") { var a = tag("a", "", null, d); a.href = "#" + t.toLowerCase(); tag("b", "", t, a); a.append(" "); tag("span", "", x, a); var nt = note(r); if (nt) tag("em", nt[0], nt[1], a); return; }
        if (k === "vk") { [1, 2].forEach(function (b) { if (x & b) { var q = tag("em", "", null, d); tag("i", "", "!", q).setAttribute("aria-hidden", "true"); q.append(MK[b]); } }); return; }
        if (k === "vr" && x) { tag("b", "", COL.vr[3](x), d); tag("small", "", "middle " + usd(x[1], 0), d); return; }
        if (/^f[eg]$/.test(k) && x != null) { var fy = g(r, "fy"), yr = fy[0] && (k === "fe" ? fy[0] : fy[0].replace(/\d+$/, function (n) { return +n + 1; })); tag("b", "", (fy[1] ? "about " : "") + (fy[1] && k === "fe" ? usd(x, 0) : COL[k][3](x)), d); if (yr) tag("small", "", "in " + yr, d); return; }
        if (k === "st") { d.append(sign(x)); return; } if (TEXT.test(k)) { d.textContent = x ? k === "len" ? big1(x.replace(/ \(.*/, "")) : x : "n/a"; if (!x) d.classList.add("na"); return; }
        d.textContent = x != null ? COL[k][3](x) : k === "pe" && (g(r, "nm") < 0 || g(r, "loss")) ? "Loss" : "n/a"; if (d.textContent === "n/a") d.classList.add("na"); if (/^(d|y|r1|r3|r5)$/.test(k) && x != null && Math.abs(x) >= .05) d.classList.add(x > 0 ? "up" : "dn");
      });
      e.onclick = function (v) { if (!v.target.closest("a") && !String(getSelection())) open(t.toLowerCase()); }; return e;
    }
    var way = function (k, up) { return k === "vk" ? up ? "no mark first" : "marks first" : k === "len" ? up ? "short first" : "long first" : k === "f5" || k === "fall" ? up ? "large falls first" : "small falls first" : TEXT.test(k) && k !== "st" ? up ? "A to Z" : "Z to A" : k === "st" ? up ? "best first" : "best last" : up ? "low first" : "high first"; };
    function left() { var n = hits.length - st.n; more.hidden = n <= 0; more.textContent = "Show " + Math.min(100, n) + " more (" + n + " left)"; }
    function draw() {
      pick(); var K = ty()[2], R = group(st.ty), w = $("#wl"), on = Object.keys(st.f), wide = document.activeElement && document.activeElement.dataset.k && w.contains(document.activeElement) ? document.activeElement.dataset.k : ""; $("table", w).classList.toggle("mx", !!K.more); $("table", w).classList.toggle("fv", !!K.fv);
      var h = $("thead tr", w); h.textContent = ""; K.cols.split(" ").forEach(function (k) { var e = tag("th", cl(k), null, h), u = tag("button", "", head(k), e), me = k === st.by; e.scope = "col"; e.setAttribute("aria-sort", me ? st.up ? "ascending" : "descending" : "none"); u.type = "button"; u.dataset.k = k; tag("i", "", me ? st.up ? "\u25B2" : "\u25BC" : "", u).setAttribute("aria-hidden", "true"); u.onclick = function () { sort(k); }; if (k === wide) u.focus({ preventScroll: true }); });
      body.textContent = ""; hits.slice(0, st.n).forEach(function (r) { body.append(row(r)); }); $("table", w).parentNode.hidden = !hits.length; var no = $(".none", w); no.hidden = !!hits.length; no.textContent = "Nothing fits here. Change the words, or press \u201CClear all\u201D."; left();
      $("#wn").textContent = (hits.length === R.length ? "All " + R.length : hits.length + " of " + R.length) + " " + K.many + (on.length ? ": " + on.map(function (k) { return FI[k][0] + ", " + st.f[k][1]; }).join("; ") : ""); $("#wx").hidden = !on.length && !st.q;
      $("#wh").textContent = (st.ty === "out" && K.more ? !L.more.co ? ["The sales and the profit of most of the " + R.length + " companies are not collected yet. We add them group by group, after a check."] : (function (n) { return n ? ["Company numbers: " + (R.length - n) + " of the " + R.length + " companies. The page of each of the other " + n + " says why they are missing."] : []; })(R.filter(function (r) { return !g(r, "co") && !g(r, "px"); }).length) : []).concat(on.map(function (k) { return st.f[k][3]; })).filter(Boolean).join(" ");
      /* the same words in the other types */
      var o = $("#wo"); o.textContent = ""; if (plain(st.q)) TY.forEach(function (x) { if (x[0] === st.ty || !x[2]) return; var n = said(group(x[0])).length; if (n) { var b = tag("button", "go", n + " in " + x[1], o); b.type = "button"; b.onclick = function () { turn(x[0], 1); }; } }); o.hidden = !o.children.length; foot();
      $$("#wty button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.k === st.ty); }); bar2();
    }
    /* the buttons of the second row, and the open choices under them */
    function bar2() {
      var K = ty()[2], box = $("#wfi"), T = $("#wtr"), was = document.activeElement, key = was && was.dataset && (box.contains(was) || T.contains(was)) ? was.dataset.b : null; box.textContent = ""; T.textContent = "";
      K.f.split(" ").forEach(function (k) { var x = st.f[k], b = tag("button", x ? "on" : "", x ? x[1] : FI[k][0], box); b.type = "button"; b.dataset.b = k; if (x) b.setAttribute("aria-label", FI[k][0] + ": " + x[1]); b.setAttribute("aria-expanded", tray === k); b.onclick = function () { tray = tray === k ? "" : k; bar2(); }; });
      var s = tag("button", "so", null, box); s.type = "button"; s.dataset.b = "sort"; tag("i", "", "Sort: ", s); s.append(said1(st.by) + ", " + way(st.by, st.up)); s.setAttribute("aria-expanded", tray === "sort"); s.onclick = function () { tray = tray === "sort" ? "" : "sort"; bar2(); };
      T.hidden = !tray; T.setAttribute("aria-label", tray === "sort" ? "Sort by" : tray ? FI[tray][0] : ""); var put = function (id, words, n, on, act, dead) { var b = tag("button", "", words, T); b.type = "button"; b.dataset.b = tray + ":" + id; if (n != null) tag("b", "", n, b); b.setAttribute("aria-pressed", !!on); b.disabled = !!dead; b.onclick = act; };
      if (tray === "sort") (K.cols.split(" ").indexOf(K.by) < 0 ? [K.by] : []).concat(K.cols.split(" ")).forEach(function (k) { if (k === "px") return; var on = k === st.by; put(k, said1(k), on ? st.up ? "\u25B2" : "\u25BC" : null, on, function () { sort(k); }); });
      else if (tray) {
        var f = FI[tray], k = tray, all = group(st.ty), R = said(all).filter(function (r) { return fits(r, k); }), done = function (x) { if (x && (!st.f[k] || st.f[k][0] !== x[0])) st.f[k] = x; else delete st.f[k]; st.n = 60; if (innerWidth < 621) tray = ""; draw(); if (!tray) { var b = $('#wfi [data-b="' + k + '"]'); if (b) b.focus({ preventScroll: true }); } };
        put("", f[1], R.length, !st.f[k], function () { done(); }); f[2](all).forEach(function (x) { var n = R.filter(x[2]).length, on = st.f[k] && st.f[k][0] === x[0]; put(x[0], x[1], n, on, function () { done(x); }, !n && !on); });
      }
      if (key) { var e = $$("#wfi button,#wtr button").filter(function (b) { return b.dataset.b === key; })[0]; if (e) e.focus({ preventScroll: true }); }
    }
    /* for the visual check only: the number of rows of a type, and the first pair of rows that is in the wrong order */
    window.PFW = { rows: function (k) { return group(k).length; }, order: function () { var v = function (r) { return ord(r, st.by); }; for (var i = 1; i < hits.length; i++) { var a = v(hits[i - 1]), b = v(hits[i]); if (a == null) { if (b != null) return "a row without a number is above a row with one"; continue; } if (b == null) continue; if (((typeof a === "string" ? a.localeCompare(b) : a - b) * (st.up ? 1 : -1)) > 0) return a + " is before " + b; } return ""; } };
    function sort(k, up) { st.up = up != null ? up : st.by === k ? !st.up : !COL[k][2]; st.by = k; st.n = 60; draw(); }
    function turn(k, keep) { st.ty = k; st.f = {}; if (!keep) st.q = $("#wq").value = ""; tray = ""; st.by = ty()[2].by; st.up = !COL[st.by][2]; st.n = 60; draw(); }
    me.open = function () { if (ready) return; me.load(function () { if (!L) $("#wl .none").textContent = "The list did not load. Open the page again to try once more."; else if (!ready) { ready = true; build(); } }); };
    function build() {
      if (!L.more) TY[2][2] = STOCK; /* no checked product data: the foreign companies that we follow have the numbers of the other companies */ var U = $("#wty"); TY.forEach(function (x) { var n = group(x[0]).length, b = tag("button", "", null, U); b.type = "button"; b.dataset.k = x[0]; if (!n) x[2] = null; tag("b", "", n || "\u2026", b); tag("span", "", x[1] + (n ? "" : ". Soon: we check the data"), b); b.disabled = !n; b.onclick = function () { turn(x[0]); }; });
      $("#wx").onclick = function () { st.f = {}; st.q = $("#wq").value = ""; st.n = 60; draw(); $("#wq").focus({ preventScroll: true }); }; $("#wq").oninput = function () { st.q = this.value; st.n = 60; draw(); };
      $("#wfi").onkeydown = $("#wtr").onkeydown = function (e) { if (e.key !== "Escape" || !tray) return; var k = tray; tray = ""; bar2(); $('#wfi [data-b="' + k + '"]').focus({ preventScroll: true }); };
      lately(); var w = $("#wl"); w.textContent = ""; tag("p", "none", "", w); var t = tag("table", "wl", null, tag("div", "tw", null, w)); tag("tr", "", null, tag("thead", "", null, t)); body = tag("tbody", "", null, t);
      more = tag("button", "wm", "", w); more.type = "button"; more.onclick = function () { var at = st.n; st.n += 100; hits.slice(at, st.n).forEach(function (r) { body.append(row(r)); }); left(); var a = $$("a", body)[at]; if (a) a.focus({ preventScroll: true }); };
      draw();
    }
    function foot() {
      if (ty()[2].more) { var K = ty()[0], old = group(K).map(function (r) { return g(r, "day"); }).filter(function (d) { return d < L.more.day; }).sort(); $("#wc").textContent = "Most numbers are of " + day(L.more.day, 1) + (old.length ? ". " + old.length + (old.length > 1 ? " have numbers" : " has a number") + " of an earlier day, the oldest of " + day(old[0], 1) + "; each page shows its day" : "") + "." + (st.ty === "out" && L.more.co ? " Sales growth, profit margin and P/E: from the companies\u2019 own reports to the US SEC (Securities and Exchange Commission). P/E is the price against one year of profit. Each page shows the day of the newest report." : "") + " The returns, the risk and the falls are our own calculation, with the income put back in." + (K === "out" ? " The page of a company that also has a price chart shows the price alone, so its return is a little lower." : "") + " A return for each year is an average. Income is the money paid in one year for each $100 of price. Risk says how much the price moved up and down in the last 12 months, as a rate for one year" + (L.vr[0] ? "; the S&P 500 fund has " + L.vr[0].toFixed(0) + "%" : "") + "." + (K === "income" ? " These funds sell call options: they give away a part of a future rise and get money for it now. This money is a large part of the income." : "") + (ty()[2].size ? " Yearly cost: from the fund companies. The size can be some weeks old." : " The market value can be up to about 12% wrong.") + " We show no price here, because our price source does not allow a public price list. n/a means that the history is too short, that our source shows no dividend, or that we have no number."; return; }
      if (ty()[2].fv) { $("#wc").textContent = "Each value comes from our own study, and it is right only if the forecast and the growth next to it come true. The middle case and the high case need them. The low case shows what one share is worth if less goes right, or if we count more strictly. Open a stock to see the full story. The forecast can leave out some costs or gains that are in the official profit of the last 12 months. Prices: closing prices of " + day(L.day, 1) + ". Paper money, and not advice."; return; }
      $("#wc").textContent = "Prices: closing prices of " + day(L.day, 1) + ", from Yahoo Finance through public copies. Company numbers: the companies\u2019 own reports to the US SEC (Securities and Exchange Commission), up to " + day(L.facts, 1) + ". Our status: " + day(L.status, 1) + ". P/E is the price against one year of profit for each share. Income is the dividend of one year for each $100 of price. Risk says how much the price moved up and down in the last 12 months, as a rate for one year" + (L.vr[0] ? "; the S&P 500 fund has " + L.vr[0].toFixed(0) + "%" : "") + ". n/a means not available: our source has no number.";
    }

    /* ----- the page of one company that we do not follow */
    /* ----- what we think of a company of the bank: our tests with their numbers, the middle of its sector, the case for and against it, and what must change. All numbers are in the list, so they are as new as the list */
    var MIN = "\u2212", n1 = function (x, d) { return (x < 0 ? MIN : "") + Math.abs(x).toFixed(d); }, pc = function (x, d) { return n1(x, d || 0) + "%"; }, bn = function (x) { return x < 0 ? MIN + bn(-x) : x >= 1000 ? "$" + (x / 1000).toFixed(2) + " trillion" : x < 1 ? "$" + (x * 1000).toFixed(0) + " million" : "$" + x.toFixed(x < 100 && x % 1 ? 1 : 0) + " billion"; };
    var by = function (x, lim) { return n1(x, x !== lim && n1(x, 1) === n1(lim, 1) ? 2 : 1); }, edge = function (x, lim, n, far) { var s = by(x, lim); return x !== lim && s === n1(lim, 2) || x === lim && far ? (x > lim || x === lim && n > 0 ? "just over " : "just under ") + n1(lim, 1) : s; };  // 1.52 against a limit of 1.5 must not read as 1.5
    var NAMES = ["size", "roic", "debt", "fcf", "price"];
    function tests(r) {
      var c = g(r, "ck"), m = g(r, "miss") || [], K = L.lim; if (!c) return [];
      var num = { size: c[2], roic: c[3], debt: c[4], fcf: c[5], price: c[6] }, then = day(c[0], 1), now = c[1] && typeof c[6] === "number" ? c[6] * g(r, "px") / c[1] : null, jump = c[1] ? g(r, "px") / c[1] : 1;
      var T = { size: ["Size", "What the full company costs. We need more than " + bn(K.size) + ".", bn], roic: ["Return on capital", "Yearly profit on the money that it uses. We need " + K.roic + "% or more.", function (x) { return edge(x, K.roic, -1, bad) + "%"; }],
        debt: ["Debt", "Debt after cash, against one year of operating profit before depreciation. At most " + K.debt + " times.", function (x) { return x <= 0 ? "More cash than debt" : edge(x, K.debt, 1, bad) + " times"; }], fcf: ["Free cash", "The cash that is left after all costs and investment in one year. It must be above zero.", bn],
        price: ["Price", "Price against the profit that analysts expect for next year. At most " + K.price + " times.", function (x) { return x === "loss" ? "A loss is expected" : edge(x, K.price, 1, bad) + " times"; }] }, bad;
      return NAMES.map(function (k) {
        bad = m.indexOf(k) >= 0; var v = num[k], x = T[k], more = ""; if (k === "price" && now && jump > .5 && jump < 2 && Math.abs(jump - 1) > .05) more = " At the last close it is about " + n1(now, 1) + " times.";
        return { k: k, ok: v == null && !bad ? null : !bad, v: v, name: x[0], say: x[1] + more, num: v == null ? "No number" : x[2](v), now: now, then: then };
      });
    }
    function mid(r) { return L.mid[g(r, "sec")]; }
    /* the company against the middle company of its sector: [name, number, middle, is a high number good, words] */
    function against(r) {
      var M = mid(r); if (!M) return []; var fin = g(r, "sec") === "Financials", R = [[g(r, "gb") === "FY" ? "Sales growth, last full year" : "Sales growth, 1 year", "growth", 1, function (x) { return sg(x, 0); }], ["Net profit from each $100 of sales", "nm", 1, function (x) { return x < 0 ? MIN + "$" + Math.abs(x).toFixed(0) : "$" + x.toFixed(0); }]];
      if (!fin) R.push(["Return on capital", "rox", 1, function (x) { return pc(x); }], ["Debt against yearly operating profit", "nd", 0, function (x) { return x <= 0 ? "More cash than debt" : n1(x, 1) + " times"; }]);
      R.push(["Price against the profit of the last 12 months (P/E)", "pe", 0, function (x) { return n1(x, 1) + " times"; }]); if (g(r, "st") === "other") R.push(["Dividend, for each $100 of price", "dy", 1, function (x) { return "$" + x.toFixed(2); }]);
      return R.map(function (x) { var v = g(r, x[1]), m = M[x[1]]; if (v == null || m == null) return null; var d = v - m, e = Math.abs(d) < Math.max(.3, Math.abs(m) * .05) ? 0 : (d > 0) === !!x[2] ? 1 : -1; if (x[3](v) === x[3](m)) e = 0; return { k: x[1] === "rox" ? "roic" : x[1], name: x[0], v: v, m: m, num: x[3](v), mid: x[3](m), e: e }; }).filter(Boolean);
    }
    /* a value is always a range: the middle never stands alone */
    var range = function (v, j) { return v[0] && v[2] ? usd(v[0], 0) + (j || " to ") + usd(v[2], 0) : "about " + usd(v[1], 0); };
    function short(r) {
      var s = g(r, "st"), T = tests(r), ok = T.filter(function (x) { return x.ok; }).length, val = s === "valued" && (g(r, "vr") || g(r, "val")), tv = g(r, "tv");
      if (tv) return ["Our value, in test", range(tv), "we do not buy from this number"]; if (val) return ["Our value, low to high", range(val), g(r, "vk") & 1 ? "it is a good case, not a middle case, and we do not buy it" : "it did not pass our quality test, so we do not buy it"];
      if (s === "other") return ["Our view", "In work", "we build a method for " + L.kinds[g(r, "kind")][0].toLowerCase()]; if (s === "same") return ["Our view", "See " + twin(r), "the same company"]; if (s === "not" && T.length) return ["Our view", "Not now", ok < T.length ? "it passes " + ok + " of our 5 first tests" : "a closer look stopped it"]; return ["Our view", s === "todo" ? "In line" : "In work", word[s][4]];
    }
    function twin(r) { var m = /as ([A-Z]+(?:\.[A-Z])?)/.exec((g(r, "why") || [])[0] || ""); return m ? m[1] : "the other share"; }
    function cases(r, T, A) {
      var pro = [], con = [], F = {}; T.forEach(function (x) { F[x.k] = x; }); var S = {}; A.forEach(function (x) { S[x.k] = x; }); var in1 = " in " + g(r, "sec"), fcf = F.fcf && typeof F.fcf.v === "number" ? F.fcf.v : null, cap0 = F.size && F.size.v;
      var put = function (l, w, t) { l.push([w, t]); };
      if (F.roic && F.roic.v != null) { var q = "It earns " + F.roic.num + " a year on the money that it uses. We need " + L.lim.roic + "%."; if (F.roic.ok) put(pro, 5, q); else put(con, 5, F.roic.v < 0 ? "It loses money on the capital that it uses: " + F.roic.num + " in the last year." : q); }
      else if (S.roic && S.roic.e) put(S.roic.e > 0 ? pro : con, 4, "It earns " + S.roic.num + " a year on the money that it uses. The middle company" + in1 + " earns " + S.roic.mid + ".");
      if (S.growth && S.growth.e) put(S.growth.e > 0 ? pro : con, 4, S.growth.v < 0 ? "Its sales fell " + pc(-S.growth.v, S.growth.v > -1 ? 1 : 0) + (g(r, "gb") === "FY" ? " in its last full year" : " in one year") + ". The middle company" + in1 + " had " + S.growth.mid + "." : "Its sales grew " + pc(S.growth.v, S.growth.v < 1 ? 1 : 0) + (g(r, "gb") === "FY" ? " in its last full year" : " in one year") + ". The middle company" + in1 + " had " + S.growth.mid + ".");
      if (S.nm && S.nm.e) put(S.nm.e > 0 ? pro : con, 3, S.nm.v < 0 ? "It made a loss in the last 12 months." : "It keeps " + S.nm.num + " of profit from each $100 of sales. The middle company" + in1 + " keeps " + S.nm.mid + ".");
      if (F.debt && F.debt.v != null) { if (F.debt.v <= 0) put(pro, 4, "It has more cash than debt, so a bad year does not put it in danger fast."); else if (!F.debt.ok) put(con, 4, "Its debt is " + F.debt.num + " its yearly operating profit before depreciation. Our limit is " + L.lim.debt + ". High debt makes a bad year worse."); else put(pro, 1, "Its debt is low: " + F.debt.num + " its yearly operating profit before depreciation."); }
      else if (g(r, "st") === "other" && S.nd && S.nd.e) put(S.nd.e > 0 ? pro : con, 2, "Its debt is " + (S.nd.v <= 0 ? "smaller than its cash" : S.nd.num + " its yearly operating profit") + ". The middle company" + in1 + " has " + (S.nd.m <= 0 ? "more cash than debt" : S.nd.mid) + ".");
      if (F.price) { if (F.price.v === "loss") put(con, 5, "Analysts expect a loss for next year, so there is no profit to pay for."); else if (F.price.v != null) { if (F.price.ok) put(pro, 3, "Its price is " + F.price.num + " the profit of next year. Our limit for a first look is " + L.lim.price + "."); else put(con, 5, "Its price is " + F.price.num + " the profit of next year. A buyer at this price needs very good news for years."); } }
      else if (S.pe && S.pe.e) put(S.pe.e > 0 ? pro : con, 3, "Its price is " + S.pe.num + " its yearly profit. The middle company" + in1 + " costs " + S.pe.mid + ".");
      if (fcf != null) { if (fcf <= 0) put(con, 5, "More cash goes out than comes in: " + bn(fcf) + " of free cash in the last year."); else if (cap0 && fcf / cap0 > .06) put(pro, 4, "Its free cash of one year is " + pc(100 * fcf / cap0, 1) + " of the price of the full company. That is much."); }
      if (S.dy && S.dy.e) put(S.dy.e > 0 ? pro : con, 1, S.dy.v ? "It pays a dividend of " + S.dy.num + " a year for each $100 of price. The middle company" + in1 + " pays " + S.dy.mid + "." : "It pays no dividend.");
      if (g(r, "y") != null && g(r, "y") <= -25) put(con, 3, "Its price fell " + pc(-g(r, "y"), 0) + " in one year. We must know why before we call it cheap.");
      (g(r, "st") === "not" || g(r, "st") === "valued" ? g(r, "why") || [] : []).forEach(function (w) { put(con, 9, w); });
      var top = function (l) { return l.map(function (x, i) { return [x[0], i, x[1]]; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }).slice(0, 5).map(function (x) { return x[2]; }); }; return [top(pro), top(con)];
    }
    function change(r, T) {
      var out = [], c = g(r, "ck"); T.forEach(function (x) {
        if (x.ok !== false) return; var K = L.lim;
        if (x.k === "price") out.push(x.v === "loss" ? "Analysts expect a profit for next year again, and the price is at most " + K.price + " times this profit." : "The price falls to about " + usd(c[1] * K.price / x.v, 2) + ", or the profit forecast for next year rises " + pc(100 * (x.v / K.price - 1), 0) + ". The price at our check was " + usd(c[1], 2) + ".");
        if (x.k === "roic") out.push("Its return on capital rises from " + x.num + " to " + K.roic + "% or more."); if (x.k === "debt") out.push(x.v == null || x.v < 0 ? "Its debt falls to at most " + K.debt + " times its yearly operating profit before depreciation." : "Its debt falls from " + x.num.replace(" times", "") + " to " + n1(K.debt, 1) + " times its yearly operating profit before depreciation.");
        if (x.k === "fcf") out.push("More cash comes in than goes out in a full year."); if (x.k === "size") out.push("The full company becomes worth more than " + bn(K.size) + ". At our check it was worth " + x.num + ".");
      }); return out.concat(g(r, "need") || []);
    }
    function marks(par, L2, cls) { var u = tag("ul", "tst " + cls, null, par); L2.forEach(function (x) { var li = tag("li", x[0], null, u), w = tag("span", "", x[1], li); tag("small", "", x[2], w); tag("b", "", x[3], li); tag("em", "", x[4], li); }); return u; }
    function think(r, pan, gr) {
      var s = g(r, "st"), T = tests(r), A = against(r), ok = T.filter(function (x) { return x.ok; }).length, no = T.filter(function (x) { return x.ok === false; }), val = g(r, "val"), tv = g(r, "tv"), M = mid(r), own = pan("What we think of it", "w12"), P = function (t, c) { return tag("p", c || "", t, own); }, k = s === "other" ? L.kinds[g(r, "kind")] : null, on = g(r, "on"), ag = g(r, "again"), nx = g(r, "next");
      if (s === "same") { var o = twin(r), q = P("This is a second kind of share of a company that is already here. ", "dv"); P("Both shares own the same business. Read our view on the page of ").append((function () { var a = document.createElement("a"); a.href = "#" + o.toLowerCase(); a.textContent = o; return a; })(), "."); }
      else if (k) {
        P(tv ? "Our new method gives " + range(tv) + " a share. It is in test, and we do not buy from this number." : "We build another way to value it.", "dv"); P(k[1]); P(k[2]); if (tv) bar(own, tv, g(r, "px"), "In test, " + day(tv[3], 1) + (tv[4] ? ". How sure we are: " + tv[4] : "") + "." + (tv[5] ? " What would make it more exact: " + tv[5] : ""));
      } else if (val) {
        var far = 100 * (g(r, "px") / val[1] - 1); P("We think that one share is worth " + range(val) + ", but we do not buy it.", "dv"); if (g(r, "vk")) { var vm = tag("p", "vk", null, own); [1, 2].forEach(function (b) { if (g(r, "vk") & b) { var q = tag("em", "", null, vm); tag("i", "", "!", q).setAttribute("aria-hidden", "true"); q.append(b === 1 ? "This is a good case, not a middle case." : "Not trusted yet."); } }); } P("The last close of " + usd(g(r, "px"), 2) + " is " + (Math.abs(far) < 1 ? "about the same" : pc(Math.abs(far), 0) + (far < 0 ? " under" : " over") + " our middle case, " + usd(val[1], 2)) + ". " + (g(r, "why") || []).join(" ")); bar(own, val, g(r, "px"), "From our full study" + (val[3] ? " of " + day(val[3], 1) : "") + ".");
      } else if (T.length) {
        P(no.length ? "It passes " + ok + " of our 5 first tests, so we do not buy it now." : "It passes our first tests, but a closer look stopped it.", "dv"); P(no.length ? "A company must pass all five before we spend days on a full study. " + (no.length === 1 ? "One thing stops it: " : "These things stop it: ") + no.map(function (x) { return { size: "its size", roic: "its return on capital", debt: "its debt", fcf: "its cash", price: "its price" }[x.k]; }).join(no.length > 2 ? ", " : " and ") + "." : (g(r, "why") || []).join(" "));
      } else P(word[s][4], "dv");
      if (T.length || A.length) {
        var two = tag("div", "tw2", null, own);
        if (T.length) { var a = tag("div", "", null, two); tag("h3", "", "Our 5 first tests", a); marks(a, T.map(function (x) { return [x.ok == null ? "na" : x.ok ? "ok" : "bad", x.name, x.say, x.num, x.ok == null ? "\u2013 Not tested" : x.ok ? "\u2713 Passed" : "\u2715 Failed"]; }), "t5"); tag("p", "cn", "Numbers of our check, with the price of " + T[0].then + ".", a); }
        if (A.length) { var b = tag("div", "", null, two); tag("h3", "", "Against its sector", b); marks(b, A.map(function (x) { return [x.e > 0 ? "ok" : x.e < 0 ? "bad" : "na", x.name, "Middle of the sector: " + x.mid, x.num, x.e > 0 ? "\u25B2 Better" : x.e < 0 ? "\u25BC Weaker" : "= Similar"]; }), "sec"); tag("p", "cn", "The sector is " + g(r, "sec") + ", " + M.n + " companies. In the middle, half of them have a higher number and half a lower one. These numbers come from our own database, worked out in one way for all companies, so they can differ from the numbers of our tests.", b); }
        if (!T.length || !A.length) two.classList.add("one");
      }
      var C = cases(r, T, A), lst = function (n, x, none) { var e = pan(n, "w6"); if (!x.length) { tag("p", "none", none, e); return; } var u = tag("ul", "plain", null, e); x.forEach(function (w) { tag("li", "", w, u); }); };
      if (s !== "same" && (C[0].length || C[1].length)) { lst("What speaks for it", C[0], "We find no strong number for it in this check."); lst("What speaks against it", C[1], "We find no weak number in this check."); }
      var need = change(r, T), e = s === "same" ? null : pan(k ? "What we do next" : s === "valued" ? "What must change before we buy" : "What must change before we look again", "w12"), u;
      if (e) {
        u = tag(k ? "ol" : "ul", "plain", null, e); (k ? ["Research: we read how others value " + k[0].toLowerCase() + ", and where these ways fail.", "We write the method down before we see any result, so that we cannot bend it to the answer that we like.", "We test it on other companies and other years, and we show a bad result too.", "The team votes, on 8 Jan 2027 at the earliest. Until then a value from it is in test and gives no order."] : s === "valued" ? ["A new study passes all of our quality tests, with numbers from its own reports.", "The price is under the limit that this study then sets."] : need).forEach(function (w) { tag("li", "", w, u); });
        if (!u.children.length) { u.remove(); tag("p", "none", "The full value comes next.", e); }
        tag("p", "cn", (on ? "Last check: " + day(on, 1) + ". " : "") + (ag ? "The next check is on " + day(ag, 1) + " at the latest. " : "") + (nx ? "Its next results come on about " + day(nx, 1) + ". " : "") + (g(r, "fd") ? "Its newest report in our data is of " + day(g(r, "fd"), 1) + ". " : "") + "This is the state of a paper-money test, and not advice to buy or sell.", e);
      }
    }
    function bar(par, v, px, note) {
      var mx = Math.max(v[2], px) * 1.06, w = function (x) { return (100 * x / mx).toFixed(1) + "%"; }, b = tag("div", "val", null, par), i = function (c, l, wd) { var e = tag("i", c, null, b); e.style.left = w(l); if (wd) e.style.width = w(wd); }, lg = tag("div", "legend", null, par);
      b.setAttribute("role", "img"); b.setAttribute("aria-label", "Value from " + usd(v[0], 2) + " to " + usd(v[2], 2) + ", middle " + usd(v[1], 2) + ". Last close " + usd(px, 2) + "."); i("vr", v[0], v[2] - v[0]); i("vb", v[1]); i("vp", px);
      [["k-bar", "Value, " + usd(v[0], 2) + " to " + usd(v[2], 2)], ["k-mid", "Middle case " + usd(v[1], 2)], ["k-dot", "Last close " + usd(px, 2)]].forEach(function (x) { var e = tag("span", "", null, lg); tag("i", x[0], null, e); e.append(x[1]); }); tag("p", "cn", note, par);
    }

    /* the full view of a studied company, made by the same program as the pages of the stocks that we follow */
    function deep(p, o) { var a = p.querySelector(".own"); if (!a || !o || !o.h || p.dataset.deep) return; p.dataset.deep = 1; a.insertAdjacentHTML("afterend", o.h); a.querySelectorAll(".val,.legend").forEach(function (x) { x.remove(); }); }
    me.deep = function (t, o) { var p = document.getElementById("p-" + t.toLowerCase()); if (p) deep(p, o); };

    me.page = function (want) {
      var r = ix[want]; if (!r) return null; if (g(r, "pt")) return item(r, want); var t = g(r, "t"), s = g(r, "st"), id = "p-" + want, S = word[s], d = g(r, "day") || L.day, move = g(r, "d");
      while (made.length > 7) { var x = document.getElementById(made.shift()); if (x && x !== cur) x.remove(); }
      var X = g(r, "ix"), p = document.createElement("section"); p.className = "page stock"; p.id = id; p.dataset.code = t; p.dataset.bank = 1; p.setAttribute("aria-labelledby", "h-" + want); var ph = tag("div", "ph", null, p), h = tag("h1", "", g(r, "name"), ph); h.id = "h-" + want; h.tabIndex = -1; wide(h); var lead = tag("p", "lead", null, ph); var TT = tests(r); lead.append(sign(s), s === "not" && TT.length && TT.every(function (x) { return x.ok; }) ? "It passes our first tests, but a closer look stopped it. We look again later." : S[4]); if (X) tag("p", "ixn" + (X[0] === "out" ? " dn" : ""), X[0] === "out" ? "It left the S&P 500 on " + day(X[1], 1) + ". We keep this page. Its price and its numbers can be old." : "It joined the S&P 500 on " + day(X[1], 1) + ".", ph);
      var dl = tag("dl", "facts six", null, p), fact = function (a, b, c) { var e = tag("div", "", null, dl); tag("dt", "", a, e); var v = tag("dd", "", b, e); if (c) tag("small", "", c, v); return v; }, LT = g(r, "late"), past = g(r, "next") && g(r, "next") < L.day; fact("Last close", usd(g(r, "px"), 2), (move == null ? "" : sg(move, 1) + " in 1 day, ") + day(d)); fact("In 1 year", g(r, "y") == null ? "Not available" : sg(g(r, "y"), 0), g(r, "y") == null ? "" : "against the same day last year"); fact.apply(0, short(r)); var nr = fact("Newest report", g(r, "fd") ? day(g(r, "fd"), 1) : "Not available", LT ? lateSay(LT) : (g(r, "fd") >= L.week ? "New. " : "") + (g(r, "till") ? "Numbers up to " + day(g(r, "till"), 1) : "")); if (LT) nr.lastChild.className = "dn"; fact("Next company results", g(r, "next") ? day(g(r, "next"), 1) : "Not available", past ? "this day is over, and we wait for the numbers" : g(r, "next") ? g(r, "sure") ? "date from the company" : "our guess, from the date of last year" : ""); fact("Stock code", t, g(r, "ind") || g(r, "sec"));
      var gr = tag("div", "grid", null, p), pan = function (n, c) { var e = tag("section", "p " + c, null, gr); tag("h2", "", n, tag("header", "", null, e)); return e; }, co = function (n, k, c) { var e = tag("div", "", null, pan(n, c)); e.dataset.co = k; e.dataset.t = t; tag("p", "none", "The numbers load now.", e); };
      var ch = tag("div", "chart", null, pan("Price", "w12")); ch.dataset.chart = "stock"; ch.dataset.t = t; tag("p", "none", "Last close " + usd(g(r, "px"), 2) + ", " + day(d, 1) + ".", ch);
      if (g(r, "f") && g(r, "f") !== 1) D.files[t] = "w/" + want + ".js?v=" + g(r, "f"); co("What the company does", "about", "w5"); co("Key numbers", "key", "w7"); co("Where the money goes", "flow", "w12"); co("Sales, profit and cash", "nums", "w12");
      think(r, pan, gr); var ev = g(r, "ev"); if (ev) { var we = pan("World events that touch it", "w12"), wu = tag("ul", "dead", null, we); ev.forEach(function (x) { var li = tag("li", "", null, wu); tag("b", "", day(x[0]) + ": " + x[1], li); tag("span", "", x[2], li); }); var wl = tag("a", "go", "Open WORLD", we.querySelector("header")); wl.href = "#world"; }
      var fu = g(r, "fu"); if (fu) {
        var fe = pan("Other funds", "w12"), did = [[fu[2], "bought"], [fu[3], "sold a part"], [fu[4], "sold all"]].filter(function (x) { return x[0]; }).map(function (x) { return x[0] + " " + x[1]; });
        tag("p", "", "On " + day(L.fd, 1) + ": " + (fu[0] || "None") + " of the " + fu[1] + " slow funds that we read for this stock owned " + (!fu[0] && fu[6] ? "more than a very small amount of it" : "it") + ". " + (did.length ? "In that quarter " + did.join(", ").replace(/, ([^,]*)$/, " and $1") + "." : fu[6] ? "" : "None of them bought or sold it in that quarter."), fe);
        if (fu[5]) { var fw = tag("ul", "who", null, fe), fi = tag("li", "", null, fw); tag("b", "", "Owned it at the end", fi); tag("span", "", fu[5], fi); }
        if (fu[6]) { var fz = tag("li", "", null, fe.querySelector(".who") || tag("ul", "who", null, fe)); tag("b", "", "Very small amount", fz); tag("span", "", fu[6] + " (not in the count)", fz); }
        tag("p", "cn", L.fl, fe); var fl = tag("a", "go", "Open FUNDS", fe.querySelector("header")); fl.href = "#funds";
      }
      if (s === "valued") { gr.children[4].classList.add("own"); deep(p, got[t]); }
      near(p, r); $("#main").append(p); made.push(id); return p;
    };

    /* ----- the page of a fund, a bond fund or a stock outside the S&P 500: no company reports, but what it holds, what it cost and paid, and how it did against a fund that a buyer can take in its place */
    var WHAT = { index_fund: "Index fund", income_fund: "Income fund", bond_fund: "Bond fund", bond_company: "Bond fund", tbill_fund: "T-bill fund", gold_fund: "Metal fund" }, SPF = "S&P 500 fund";
    function rival(r) { var h = g(r, "hold"), v = h === "Nasdaq 100 stocks" ? ["QQQ", "Nasdaq 100 fund"] : h === "Small US stocks" ? ["IWM", "Small company fund"] : ["VOO", SPF]; return g(r, "t") === v[0] || !ix[v[0].toLowerCase()] ? null : { t: v[0], n: v[1], r: ix[v[0].toLowerCase()] }; }
    // a long word gets smaller letters on a phone, so that it fits the screen
    function wide(h) { var n = Math.max.apply(null, h.textContent.split(/[ -]/).map(function (w) { return w.length + (w.match(/[A-Zmw]/g) || []).length / 4; })); if (n > 11.9) { h.className = "lw"; h.style.setProperty("--lw", Math.min(10.6, 136 / n).toFixed(1) + "vw"); h.style.setProperty("--ld", (75 / n).toFixed(2) + "vw"); } }
    function item(r, want) {
      var t = g(r, "t"), id = "p-" + want, type = g(r, "pt"), fund = !!WHAT[type], W = L.more.words[type] || {}, V = L.more.views[t], R = rival(r), wait = g(r, "wait"), when = g(r, "day");
      while (made.length > 7) { var x = document.getElementById(made.shift()); if (x && x !== cur) x.remove(); }
      if (g(r, "f")) D.files[t] = "w/" + want + ".js?v=" + g(r, "f"); if (R) D.files[R.t] = "w/" + R.t.toLowerCase() + ".js?v=" + g(R.r, "f");
      var CO = g(r, "co"), p = document.createElement("section"); p.className = "page stock"; p.id = id; p.dataset.code = t; p.dataset.bank = 1; p.dataset.item = 1; p.setAttribute("aria-labelledby", "h-" + want); var ph = tag("div", "ph", null, p), h = tag("h1", "", g(r, "name"), ph); h.id = "h-" + want; h.tabIndex = -1; wide(h);
      var lead = tag("p", "lead", null, ph), b = tag("span", "b " + (V ? "mid" : ""), null, lead), i = tag("i", "", V ? "\u25CB" : "\u00B7", b); i.setAttribute("aria-hidden", "true"); b.append(V ? V.v + " (in test)" : "In our list, not judged one by one yet");
      lead.append(fund ? WHAT[type] + ". What it holds: " + g(r, "foll") + (g(r, "rng") ? ", " + g(r, "rng") : "") + "." : { "Middle-size US companies": "A company of middle size, from the S&P MidCap 400 list.", "Other US companies": "It is outside the S&P 500 and outside the list of middle-size companies.", "Companies outside the US": "A company outside the US. Its shares trade in New York." }[g(r, "kd")] + " Industry: " + (g(r, "sec") || "not known") + "." + (g(r, "cty") && g(r, "cty") !== "United States" ? " Country: " + g(r, "cty") + "." : "") + (CO ? " Stock code: " + t + "." : ""));
      if (wait) tag("p", "ixn dn", "One of our checks failed, so we show no return and no risk until it is repaired. " + (g(r, "note") || ""), ph); else if (g(r, "note")) tag("p", "ixn", g(r, "note"), ph);
      var TOLD = [g(r, "later") && "A newer report is out, for the time to " + day(g(r, "later"), 1) + ". Our source does not have its numbers yet.", g(r, "late") && "Our source has its numbers only up to " + day(g(r, "till"), 1) + ". The company can have newer results.", g(r, "old") && "Its newest company numbers in our source are more than 15 months old, so its P/E, sales growth and profit margin of today are not here.", g(r, "left") && "On " + day(g(r, "left"), 1) + " a part of the company went to its shareholders as a company of its own. The numbers from before that day hold both parts, so its P/E, sales growth and profit margin are not here until our source has enough numbers of the new company alone."].filter(Boolean).join(" ");
      if (CO && TOLD) (ph.querySelector(".ixn") || tag("p", "ixn", "", ph)).append((g(r, "note") ? " " : "") + TOLD);
      if (!fund && !CO) (ph.querySelector(".ixn") || tag("p", "ixn", "", ph)).append((g(r, "note") ? " " : "") + ({ fdic: "Its sales, profit and other company numbers are not here. It sends its reports to the FDIC, the US office that insures bank accounts, and our source has only the reports to the US SEC.", form: "Its sales, profit and other company numbers are not here yet. It sends its reports to the US SEC in a form that our program cannot read.", none: "Its sales, profit and other company numbers are not here yet. We did not find its reports in our source." }[g(r, "why0")] || "Its sales, profit and other company numbers are not collected yet. We began with the S&P 500, and we add the other companies group by group, after a check of their numbers."));
      var NA = "Not available", few = "its history is too short", dl = tag("dl", "facts six", null, p), fact = function (a, b, c) { var e = tag("div", "", null, dl); tag("dt", "", a, e); var v = tag("dd", "", b, e); if (c) tag("small", "", c, v); }, gap = R ? apart(r, R.r) : 0, other = function (k, f) { return k === "r1" && gap > 3 ? "up to " + day(when, 1) : R && g(R.r, k) != null ? "the " + R.n + " had " + f(g(R.r, k)) : ""; }, s1 = function (x) { return sg(x, 1); }, none = wait ? "it waits for a check" : few;
      fact("In 1 year", g(r, "r1") == null ? NA : s1(g(r, "r1")), g(r, "r1") == null ? none : other("r1", s1)); var K5 = g(r, "r5") == null && g(r, "r3") != null ? "r3" : "r5"; fact(K5 === "r5" ? "Each year, for 5 years" : "Each year, for 3 years", g(r, K5) == null ? NA : s1(g(r, K5)), g(r, K5) == null ? none : other(K5, s1));
      fact("Income in 1 year", g(r, "dy") == null ? NA : pc(g(r, "dy"), 2), g(r, "dy") == null ? wait ? none : g(r, "young") ? "its history is too short" : fund ? "we have no number" : "our source shows no dividend" : g(r, "dy") === 0 ? "it pays nothing" : "of the price" + (g(r, "pays") && g(r, "pays") !== "none" ? ", paid " + g(r, "pays") : "")); fact("Risk", g(r, "vol") == null ? NA : pc(g(r, "vol")), g(r, "vol") == null ? none : "swings in one year" + (R && g(R.r, "vol") != null ? ", " + R.n + " " + pc(g(R.r, "vol")) : ""));
      if (fund) fact("Yearly cost", g(r, "cost") == null ? NA : cent(g(r, "cost")), g(r, "cost") == null ? "" : "$" + g(r, "cost").toFixed(2) + " for each $100"); else fact("Market value", g(r, "mcap") == null ? NA : cap(g(r, "mcap")), "what the full company costs"); if (CO) fact(g(r, "later") || g(r, "late") ? "Newest report we have" : "Newest report", g(r, "fd") ? day(g(r, "fd"), 1) : NA, (g(r, "fd") >= L.week ? "New. " : "") + (g(r, "till") ? "Numbers up to " + day(g(r, "till"), 1) : "")); else fact("Code", t, fund ? g(r, "sub") || g(r, "hold") : g(r, "sec"));
      var gr = tag("div", "grid", null, p), pan = function (n, c) { var e = tag("section", "p " + c, null, gr); tag("h2", "", n, tag("header", "", null, e)); return e; }, co = function (n, k) { var e = tag("div", "", null, pan(n, "w12")); e.dataset.co = k; e.dataset.t = t; tag("p", "none", "The numbers load now.", e); }, line = g(r, "f") && !g(r, "nc");
      if (line) { var ch = tag("div", "chart", null, pan("What $100 became", "w12")); ch.dataset.chart = "grow"; ch.dataset.t = t; if (R) { ch.dataset.vs = R.t; ch.dataset.vn = R.n; } tag("p", "none", "The chart loads now.", ch); }
      if (CO && g(r, "f")) { co("Key numbers", "key"); co("Where the money goes", "flow"); co("Sales, profit and cash", "nums"); }

      /* what we think: a view when we have one, and always the way in which we judge this type */
      var own = pan("What we think of it", "w12"), P = function (w, c) { return tag("p", c || "", w, own); };
      if (V) { P(V.v + ". We expect about " + pc(V.n[1], 1) + (V.y > 1 ? " a year for the next " + V.y + " years." : " for the next year."), "dv"); P(V.why); guess(own, V, t); P("In test. We do not buy from these numbers." + (V.c ? " We are " + { low: "not sure", middle: "fairly sure", high: "quite sure" }[V.c] + "." : "") + (L.more.miss ? " " + L.more.miss : "") + " This view uses numbers of the fund company" + (V.d ? " of " + day(V.d, 1) : "") + ". They can differ a little from the numbers on this page, which are ours.", "cn"); }
      else P(fund ? "We have a way to judge this type of fund, and we use it first on the largest funds of each type." : CO ? "We have its company numbers, but we have not judged it yet. No order before that." : "We judge it with the method for its type, when its reports are in our data.", "dv");
      var two = tag("div", "tw2", null, own), a = tag("div", "", null, two); tag("h3", "", "How we judge " + (W.title || "it").toLowerCase().replace(/\bus\b/g, "US").replace("t-bill", "T-bill"), a); var ul = tag("ul", "who", null, a), who = function (a, b) { if (!b) return; var e = tag("li", "", null, ul); tag("b", "", a, e); tag("span", "", b, e); }; who("The question", W.question); who("How we do it", W.how); who("What pays us", W.what_pays_us); who("Main risk", W.main_risk); who("We look first at", W.look_first_at);
      var A = R && !wait ? versus(r, R) : []; if (A.length) { var c = tag("div", "", null, two); tag("h3", "", "Against the " + R.n + " (" + R.t + ")", c); marks(c, A, "sec"); if (gap) tag("p", "cn", "Our newest numbers: " + t + " " + day(when, 1) + ", " + R.t + " " + day(g(R.r, "day"), 1) + "." + (gap > 3 ? " So we do not compare the return of 1 year." : ""), c); } else two.classList.add("one");
      if (!fund && !CO) P("Our own value comes after its company numbers. No order before that.", "cn");

      /* the falls and the history, in numbers */
      var nu = pan(CO ? "Return and risk" : "The numbers", line ? "w6" : "w12"), U = tag("ul", "tst nm", null, nu), put = function (n, say, v) { if (v == null) return; var e = tag("li", "", null, U), w = tag("span", "", n, e); if (say) tag("small", "", say, w); tag("b", "", v, e); }, f1 = function (k, d) { return g(r, k) == null ? null : sg(g(r, k), d == null ? 1 : d); };
      put("This year", "From 1 January to " + day(when, 1), f1("ytd")); put("Each year, for 3 years", "Average", f1("r3")); put("Each year, for 5 years", "Average", f1("r5")); put("Each year, for 10 years", "Average", f1("r10"));
      put("Largest fall", g(r, "fxa") && g(r, "fx") <= -.05 ? day(g(r, "fxa"), 1) + " to " + day(g(r, "fxb"), 1) + ". " + (g(r, "fxc") ? "It was back on " + day(g(r, "fxc"), 1) + "." : "It is not back yet.") : "", g(r, "fx") == null ? null : g(r, "fx") > -.05 ? "0%" : pc(g(r, "fx"), 1)); put("Below its high today", "Its high point with the income put back in", g(r, "fnow") == null ? null : g(r, "fnow") === 0 ? "0%" : pc(g(r, "fnow"), 1));
      put("Moves with the S&P 500", "When the S&P 500 fund moves 1%, this one usually moves this much", g(r, "beta") == null ? null : n1(g(r, "beta"), 2) + "%"); if (fund) put("Size of the fund", "", g(r, "mcap") == null ? null : cap(g(r, "mcap"))); put("Length of the loans", "", g(r, "len") ? big1(g(r, "len")) : null); put("The fund started", "", g(r, "start") ? day(g(r, "start"), 1) : null); put("Our prices start", "", g(r, "from") ? day(g(r, "from"), 1) : null);
      tag("p", "cn", "Our own calculation, up to " + day(when, 1) + ", with the income put back in. We show no price, because our price source does not allow a public price list.", nu);
      if (line) { var ye = pan("Year by year", "w6"), yb = tag("div", "", null, ye); tag("p", "none", "The years load now.", yb); need(t, function (o) { need(R ? R.t : t, function (q) { years(yb, r, o, R, q); }); }); }
      near(p, r); $("#main").append(p); made.push(id); return p;
    }
    /* [class, name, words, number, better or not] for the two products */
    function versus(r, R) {
      return [["Return in 1 year", "r1", 1, function (x) { return sg(x, 1); }], ["Return for each year, 5 years", "r5", 1, function (x) { return sg(x, 1); }], ["Risk (price swings in one year)", "vol", 0, function (x) { return pc(x, 1); }], ["Largest fall in 5 years", "f5", 1, function (x) { return pc(x, 1); }], ["Income in one year", "dy", null, function (x) { return pc(x, 2); }], ["Yearly cost", "cost", 0, function (x) { return cent(x); }]].map(function (x) {
        var a = g(r, x[1]), b = g(R.r, x[1]), gap = apart(r, R.r), near = gap && { r1: 2, r5: .5, vol: .5, f5: .5 }[x[1]]; if (a == null || b == null || x[1] === "r1" && gap > 3) return null; var e = x[3](a) === x[3](b) || near && Math.abs(a - b) < near ? 0 : (a > b) === !!x[2] ? 1 : -1; if (x[2] == null) return ["na", x[0], R.n + ": " + x[3](b), x[3](a), a === b ? "= Same" : a > b ? "More" : "Less"];
        return [e > 0 ? "ok" : e < 0 ? "bad" : "na", x[0], R.n + ": " + x[3](b), x[3](a), e > 0 ? "\u25B2 Better" : e < 0 ? "\u25BC Weaker" : x[3](a) === x[3](b) ? "= Same" : "\u2248 Close"];
      }).filter(Boolean);
    }
    /* the return that we expect, low to high, and the middle that we expect of the S&P 500 fund */
    function guess(par, V, t) {
      var lo = Math.min(0, V.n[0]) - .5, hi = Math.max(V.n[2], V.sp || 0) * 1.06, at = function (x) { return (100 * (x - lo) / (hi - lo)).toFixed(1) + "%"; }, b = tag("div", "val", null, par), i = function (c, x, w) { var e = tag("i", c, null, b); e.style.left = at(x); if (w) e.style.width = (100 * w / (hi - lo)).toFixed(1) + "%"; }, sp = V.sp != null && t !== "VOO" && V.y > 1, lg = tag("div", "legend", null, par), f = function (x) { return pc(x, 1); };
      b.setAttribute("role", "img"); b.setAttribute("aria-label", "Expected return for each year from " + f(V.n[0]) + " to " + f(V.n[2]) + ", middle " + f(V.n[1]) + (sp ? ". S&P 500 fund " + f(V.sp) : "") + "."); i("vr", V.n[0], V.n[2] - V.n[0]); i("vb", V.n[1]); if (sp) i("vl", V.sp);
      [["k-bar", "We expect " + f(V.n[0]) + " to " + f(V.n[2]) + (V.y > 1 ? " a year" : "")], ["k-mid", "Middle " + f(V.n[1])]].concat(sp ? [["k-lim", "S&P 500 fund, middle " + f(V.sp)]] : []).forEach(function (x) { var e = tag("span", "", null, lg); tag("i", x[0], null, e); e.append(x[1]); });
    }
    /* each calendar year: a bar to the left for a loss and to the right for a gain, and the other fund in the same year */
    function years(box, r, o, R, q) {
      box.textContent = ""; if (!o || !o.y) { tag("p", "none", "The years did not load. Open the page again to try once more.", box); return; } var now = +g(r, "day").slice(0, 4), Y = o.y.concat(g(r, "ytd") == null ? [] : [[now, g(r, "ytd"), g(r, "yf"), 1]]).reverse(), Q = {}; if (R && q && q.y) { q.y.forEach(function (x) { Q[x[0]] = x; }); Q[now] = [now, apart(r, R.r) > 3 ? null : g(R.r, "ytd")]; }
      if (!Y.length) { tag("p", "none", "Its history is too short for this table.", box); return; }
      var mx = Math.max.apply(0, Y.map(function (x) { return Math.abs(x[1]); }).concat(5)), neg = Math.min.apply(0, Y.map(function (x) { return x[1]; }).concat(0)), pos = Math.max.apply(0, Y.map(function (x) { return x[1]; }).concat(0)), full = pos - neg || mx, t = tag("table", "yrs", null, tag("div", "tw", null, box)), hd = tag("tr", "", null, tag("thead", "", null, t)); ["Year", "", "Return"].concat(R ? [R.t] : []).concat("Worst fall").forEach(function (x) { tag("th", "", x, hd).scope = "col"; });
      var tb = tag("tbody", "", null, t), add = function (l) { l.forEach(function (x) { var e = tag("tr", "", null, tb), th = tag("th", "", x[0] + (x[3] ? "*" : ""), e); th.scope = "row"; var bx = tag("span", "yb", null, tag("td", "", null, e)), k = tag("i", x[1] < 0 ? "dn" : "", null, bx); k.style.left = 100 * ((x[1] < 0 ? x[1] : 0) - neg) / full + "%"; k.style.width = Math.max(.6, 100 * Math.abs(x[1]) / full) + "%"; tag("td", "n " + (x[1] < 0 ? "dn" : "up"), sg(x[1], 1), e); if (R) tag("td", "n na", Q[x[0]] && !x[3] && !Q[x[0]][3] || x[0] === now && Q[now] && Q[now][1] != null ? sg(Q[x[0]][1], 1) : "n/a", e); tag("td", "n na", x[2] == null ? "n/a" : x[2] === 0 ? "0%" : pc(x[2], 1), e); }); };
      add(Y.slice(0, 11)); if (Y.length > 11) { var m = tag("button", "wm", "Show all " + Y.length + " years", box); m.type = "button"; m.onclick = function () { add(Y.slice(11)); m.remove(); }; } if (Y.some(function (x) { return x[3]; })) tag("p", "cn", "* Not a full year. n/a: we do not have the other fund for the same days, or it was too new. The worst fall is the largest fall from a high point inside the year.", box); else tag("p", "cn", "The worst fall is the largest fall from a high point inside the year.", box);
    }
    function near(p, r) {
      var list = hits.length && hits.indexOf(r) >= 0 ? hits : group(g(r, "ty")), i = list.indexOf(r), nb = [list[(i - 1 + list.length) % list.length], list[(i + 1) % list.length]], pn = tag("p", "pn", null, p), ln = function (a, b) { tag("a", "", b, pn).href = "#" + a; }; ln(g(nb[0], "t").toLowerCase(), "Previous: " + g(nb[0], "t")); ln("watch", "Watchlist"); ln(g(nb[1], "t").toLowerCase(), "Next: " + g(nb[1], "t"));
    }
    return me;
  })();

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
    go(door ? "" : location.hash.slice(1), true); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!cur) return; charts(cur); if (calm.matches) rosette.run(cur.id === "p-home"); });
  });
})();
