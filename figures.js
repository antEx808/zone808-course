/* By Grok 27.12; Claude: levels and line names on line charts, one fixed scale for all steps, round axis numbers, plain captions.
 * Z8Figure — teaching charts. No libraries, no network, no storage.
 * Z8Figure(container, spec) -> { destroy() }
 * Component words live on Z8Figure.text (replace to translate).
 * spec: { type, title?, unit?, note?, labels?:[{at?,part,text}], steps?:string[] }
 * steps use Back / Next and never autoplay. [] means no stepper.
 * candles — data:[{o,h,l,c,v?}] parts: body, upper_wick, lower_wick, open, high, low, close, volume
 *   One candle grows open → low → high → close. Many candles reveal up to the step's label.
 * levels — candles plus levels:[{price,name}], part "level"
 * line — data:[{t,p}] average?:[{t,p}] levels?:[{price,name}] names?:[line, average] parts: point, average, level
 * bars — data:[{label,value}] part "bar"
 * pool — data:{before:{quote,tokens,price}, after:{quote,tokens,price}} parts: quote, tokens, price
 * curve — data:[{s,p}] or {start,k,n} price = start*exp(k*i), part "point"
 * orderbook — data:{bids:[{p,s}], asks:[{p,s}]} best first. parts: bid, ask, spread
 * share — data:[{label,value}] part "slice"
 * steps — data:["Box","Box"] (2 to 5), part "box"
 */
(function (global) {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var TYPES = {
    candles: 1, line: 1, bars: 1, levels: 1, pool: 1,
    curve: 1, orderbook: 1, share: 1, steps: 1
  };
  var TEXT = {
    back: "Back", next: "Next", open: "Open", high: "High", low: "Low", close: "Close",
    volume: "Volume", step: "Step", rising: "Rising", falling: "Falling", unchanged: "Unchanged",
    upMark: "▲", downMark: "▼", body: "Body", upper_wick: "Upper wick", lower_wick: "Lower wick",
    point: "Point", average: "Average", bar: "Bar", level: "Level", quote: "Quote side",
    tokens: "Token side", price: "Price", bid: "Bid", ask: "Ask", spread: "Spread",
    slice: "Share", box: "Step", supply: "Supply",
    empty: "Nothing to draw", bad: "This figure could not be drawn", tap: "Tap a part"
  };

  function words() {
    var bag = global.Z8Figure && global.Z8Figure.text;
    return bag && typeof bag === "object" ? bag : TEXT;
  }

  // length of a word on the drawing: a Chinese character takes the room of almost two Latin letters
  function textLen(v) {
    v = String(v);
    return v.length + 0.8 * (v.match(/[\u2e80-\uffef]/g) || []).length;
  }

  function tx(key) {
    var v = words()[key];
    if (typeof v === "string") return v;
    return typeof TEXT[key] === "string" ? TEXT[key] : key;
  }

  function num(v) {
    return typeof v === "number" && isFinite(v);
  }

  function trim(n) {
    return String(Math.round(n * 100) / 100);
  }

  function formatNum(n) {
    if (!num(n)) return "–";
    var sign = n < 0 ? "-" : "";
    var a = Math.abs(n);
    if (a === 0) return "0";
    if (a >= 1e9) return sign + trim(a / 1e9) + "B";
    if (a >= 1e6) return sign + trim(a / 1e6) + "M";
    if (a >= 1000) return sign + String(Math.round(a)).replace(/\B(?=(\d{3})+$)/g, ",");
    if (a >= 0.01) {
      var s = a.toFixed(a >= 100 ? 1 : 2).replace(/0+$/, "").replace(/\.$/, "");
      return sign + s;
    }
    var tiny = a.toFixed(8).replace(/0+$/, "").replace(/\.$/, "");
    if (!tiny || tiny === "0") return sign + a.toExponential(2);
    return sign + tiny;
  }

  function dirOf(o, c) {
    if (c > o) return "up";
    if (c < o) return "down";
    return "flat";
  }

  function samePart(a, b) {
    if (a === b) return true;
    var alias = {
      high: "upper_wick", upper_wick: "high",
      low: "lower_wick", lower_wick: "low",
      close: "body", body: "close"
    };
    return alias[a] === b;
  }

  function findLabel(labels, part, at) {
    if (!labels) return null;
    for (var i = 0; i < labels.length; i++) {
      var L = labels[i];
      if (!L || !samePart(L.part, part)) continue;
      if (at == null || L.at == null || L.at === at) return L;
    }
    return null;
  }

  function svgEl(name, attrs) {
    var node = document.createElementNS(NS, name);
    if (attrs) {
      for (var k in attrs) {
        if (attrs[k] != null) node.setAttribute(k, String(attrs[k]));
      }
    }
    return node;
  }

  function htmlEl(name, attrs) {
    var node = document.createElement(name);
    if (attrs) {
      for (var k in attrs) {
        if (k === "text") node.textContent = attrs.text;
        else if (attrs[k] != null) node.setAttribute(k, String(attrs[k]));
      }
    }
    return node;
  }

  function svgText(x, y, content, fill, anchor) {
    var node = svgEl("text", {
      x: x, y: y, fill: fill || "#a3adc2", "font-size": 12,
      "font-family": "system-ui, sans-serif", "text-anchor": anchor || "start"
    });
    node.textContent = content;
    return node;
  }

  function curvePoints(data) {
    if (!data) return [];
    if (typeof data.length === "number") {
      var out = [];
      for (var i = 0; i < data.length; i++) {
        if (data[i] && num(data[i].p)) {
          out.push({ s: num(data[i].s) ? data[i].s : i, p: data[i].p });
        }
      }
      return out;
    }
    var n = data.n > 1 ? Math.min(80, data.n) : 24;
    var start = num(data.start) ? data.start : 0.001;
    var k = num(data.k) ? data.k : 0.04;
    var pts = [];
    for (var j = 0; j < n; j++) pts.push({ s: j, p: start * Math.exp(k * j) });
    return pts;
  }

  function Z8Figure(container, spec) {
    if (!container || !container.appendChild) return { destroy: function () {} };
    var alive = true;
    var step = 0;
    var lastW = -1;
    var ro = null;
    var root = htmlEl("div", { class: "z8f" });
    root.style.cssText = "box-sizing:border-box;width:100%;background:#111736;border:1px solid rgba(124,58,237,.24);border-radius:14px;padding:12px;color:#f3f4f6;font-family:system-ui,sans-serif";
    container.appendChild(root);
    function destroy() {
      alive = false;
      if (ro) ro.disconnect();
      ro = null;
      if (root.parentNode) root.parentNode.removeChild(root);
    }
    function fail(message) {
      while (root.firstChild) root.removeChild(root.firstChild);
      var p = htmlEl("p", { text: message || tx("bad") });
      p.style.cssText = "margin:8px 4px;color:#a3adc2;font-size:14px;line-height:1.4";
      root.appendChild(p);
      root.setAttribute("aria-label", message || tx("bad"));
    }
    function stepsOf() {
      if (!spec || !spec.steps || typeof spec.steps.length !== "number" || !spec.steps.length) return null;
      var out = [];
      for (var i = 0; i < spec.steps.length; i++) {
        if (typeof spec.steps[i] === "string" && spec.steps[i]) out.push(spec.steps[i]);
      }
      return out.length ? out : null;
    }
    function phaseAndCount(n) {
      var steps = stepsOf();
      if (!steps) return { count: n, phase: 1, last: true };
      var last = step >= steps.length - 1;
      if (spec.type === "bars" || spec.type === "share") {
        return { count: n, phase: 1, last: last };
      }
      if (n === 1 && (spec.type === "candles" || spec.type === "levels")) {
        return { count: 1, phase: (step + 1) / steps.length, last: last };
      }
      if (last) return { count: n, phase: 1, last: true };
      var labels = spec.labels || [];
      if (labels.length) {
        var bucket = Math.ceil(((step + 1) / steps.length) * labels.length) - 1;
        if (bucket < 0) bucket = 0;
        if (bucket >= labels.length) bucket = labels.length - 1;
        var at = -1;
        var focus = null;
        for (var li = 0; li <= bucket; li++) {
          if (labels[li] && typeof labels[li].at === "number") {
            if (labels[li].at > at) at = labels[li].at;
          }
        }
        if (labels[bucket] && typeof labels[bucket].at === "number") focus = labels[bucket].at;
        if (at >= 0) return { count: Math.min(n, at + 1), phase: 1, last: false, focus: focus };
      }
      var count = Math.max(1, Math.ceil(((step + 1) / steps.length) * n));
      return { count: Math.min(n, count), phase: 1, last: false };
    }
    function describe() {
      var title = (spec && (spec.title || spec.type)) || tx("bad");
      return spec && spec.note ? title + ". " + spec.note : title;
    }
    function highlightForStep() {
      var steps = stepsOf();
      if (!steps || !spec) return null;
      var one = spec.data && spec.data.length === 1 && steps.length > 1;
      if (one && (spec.type === "candles" || spec.type === "levels")) return null;
      if (spec.type === "share" && spec.data && spec.data.length) {
        return { part: "slice", at: step >= steps.length - 1 ? null : Math.min(step, spec.data.length - 1) };
      }
      if (spec.type === "steps" && spec.data && spec.data.length) return { part: "box", at: Math.min(step, spec.data.length - 1) };
      if (spec.type === "orderbook") {
        if (step <= 0) return { part: "bid", at: 0 };
        return step < steps.length - 1 ? { part: "ask", at: 0 } : { part: "spread", at: null };
      }
      var labels = spec.labels || [];
      if (!labels.length) return null;
      var bucket = Math.ceil(((step + 1) / steps.length) * labels.length) - 1;
      if (bucket < 0) bucket = 0;
      var L = labels[Math.min(bucket, labels.length - 1)];
      if (!L || !L.part) return null;
      return { part: L.part, at: L.at };
    }
    function emptyData() {
      var data = spec && spec.data;
      if (data == null) return true;
      if (typeof data.length === "number") return data.length === 0;
      return false;
    }
    function draw() {
      if (!alive) return;
      while (root.firstChild) root.removeChild(root.firstChild);
      if (!spec || !TYPES[spec.type]) {
        fail(tx("bad"));
        return;
      }
      if (spec.title) {
        var title = htmlEl("h3", { text: spec.title });
        title.style.cssText = "margin:0 0 4px;font-size:16px;line-height:1.3;font-weight:650";
        root.appendChild(title);
      }
      if (spec.unit || spec.note) {
        var meta = htmlEl("p");
        meta.style.cssText = "margin:0 0 8px;color:#a3adc2;font-size:14px;line-height:1.4";
        var bits = [];
        if (spec.note) bits.push(spec.note);
        if (spec.unit) bits.push(spec.unit);
        meta.textContent = bits.join(" · ");
        root.appendChild(meta);
      }
      var W = root.clientWidth - 24;
      if (!(W > 40)) W = Math.max(240, (container.clientWidth || 320) - 24);
      W = Math.floor(W);
      var svg = svgEl("svg", {
        viewBox: "0 0 " + W + " 160",
        width: "100%",
        role: "group",
        "aria-label": describe()
      });
      svg.style.cssText = "display:block;width:100%;overflow:hidden";
      root.appendChild(svg);
      var detail = htmlEl("p", { class: "z8f-detail" });
      detail.style.cssText = "margin:8px 0 0;min-height:44px;color:#a3adc2;font-size:14px;line-height:1.4";
      detail.setAttribute("aria-live", "polite");
      detail.textContent = tx("tap");
      root.appendChild(detail);
      function setCaption(part, at, valueText) {
        var L = findLabel(spec.labels, part, at);
        var value = L && L.text ? L.text : valueText;
        var mark = "";
        var row = spec.data && spec.data[at];
        var candle = part === "body" || part === "upper_wick" || part === "lower_wick";
        var grow = spec.data && spec.data.length === 1 && stepsOf() && step < stepsOf().length - 1;
        if (candle && row && !grow) {
          if (row.c > row.o) mark = " " + tx("upMark");
          else if (row.c < row.o) mark = " " + tx("downMark");
        }
        detail.style.color = "#f3f4f6";
        detail.textContent = (L && L.text && !candle ? "" : tx(part) + mark + " · ") + value;
      }
      function addHit(node, part, at, valueText) {
        node.setAttribute("data-part", part);
        if (at != null) node.setAttribute("data-at", String(at));
        node.setAttribute("tabindex", "0");
        node.setAttribute("role", "button");
        node.setAttribute("pointer-events", "all");
        node.style.cursor = "pointer";
        function go(ev) {
          if (ev && ev.type === "keydown" && ev.key !== "Enter" && ev.key !== " ") return;
          if (ev && ev.preventDefault) ev.preventDefault();
          setCaption(part, at, valueText);
          markSelected(svg, part, at);
        }
        node.addEventListener("click", go);
        node.addEventListener("keydown", go);
      }
      try {
        var H = render(svg, W, addHit);
        svg.setAttribute("viewBox", "0 0 " + W + " " + H);
        svg.setAttribute("height", String(H));
      } catch (err) {
        fail(emptyData() ? tx("empty") : tx("bad"));
        return;
      }
      var auto = highlightForStep();
      if (auto) {
        markSelected(svg, auto.part, auto.at);
        var Lauto = findLabel(spec.labels, auto.part, auto.at);
        if (Lauto && Lauto.text) {
          detail.style.color = "#f3f4f6";
          detail.textContent = Lauto.text;
        }
      }
      var steps = stepsOf();
      if (steps) {
        var bar = htmlEl("div");
        bar.style.cssText = "display:flex;align-items:center;gap:8px;margin-top:8px";
        bar.setAttribute("role", "group");
        bar.setAttribute("aria-label", tx("step"));
        var back = htmlEl("button", { type: "button", class: "z8f-back", text: tx("back") });
        var next = htmlEl("button", { type: "button", class: "z8f-next", text: tx("next") });
        paintButton(back);
        paintButton(next);
        back.disabled = step <= 0;
        next.disabled = step >= steps.length - 1;
        back.style.opacity = back.disabled ? "0.4" : "1";
        next.style.opacity = next.disabled ? "0.4" : "1";
        back.addEventListener("click", function () { if (step > 0) { step -= 1; draw(); } });
        next.addEventListener("click", function () { if (step < steps.length - 1) { step += 1; draw(); } });
        var lab = htmlEl("p", { class: "z8f-step" });
        lab.style.cssText = "margin:0;flex:1;min-width:0;font-size:14px;line-height:1.35;color:#f3f4f6";
        lab.textContent = steps[step];
        bar.appendChild(back);
        bar.appendChild(lab);
        bar.appendChild(next);
        root.appendChild(bar);
      }
      root.setAttribute("aria-label", describe());
    }
    function paintButton(btn) {
      btn.style.cssText = "box-sizing:border-box;min-width:44px;height:44px;padding:0 14px;border-radius:8px;border:1px solid rgba(124,58,237,.5);background:#1a1033;color:#f3f4f6;font:600 14px/1 system-ui,sans-serif;cursor:pointer;flex:0 0 auto";
    }
    function markSelected(svg, part, at) {
      var nodes = svg.querySelectorAll("[data-part]");
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        var fill = n.getAttribute("fill");
        var painted = fill && fill !== "none" && fill !== "transparent";
        var stroked = n.getAttribute("stroke") && n.getAttribute("stroke") !== "none";
        if (!painted && !stroked) continue;
        var atOk = at == null || String(at) === n.getAttribute("data-at");
        if (samePart(n.getAttribute("data-part"), part) && atOk) {
          n.setAttribute("stroke", "#f3f4f6");
          n.setAttribute("stroke-width", "2.5");
        }
      }
    }
    function render(svg, W, addHit) {
      if (spec.type === "candles" || spec.type === "levels") return drawCandles(svg, W, addHit);
      if (spec.type === "line") return drawLine(svg, W, addHit);
      if (spec.type === "bars") return drawBars(svg, W, addHit);
      if (spec.type === "pool") return drawPool(svg, W, addHit);
      if (spec.type === "curve") return drawCurve(svg, W, addHit);
      if (spec.type === "orderbook") return drawBook(svg, W, addHit);
      if (spec.type === "share") return drawShare(svg, W, addHit);
      if (spec.type === "steps") return drawFlow(svg, W, addHit);
      throw new Error("type");
    }
    function yScale(min, max, top, height) {
      var span = max - min || 1;
      return function (v) { return top + (max - v) / span * height; };
    }
    function axisLabelWidth(min, max) {
      var w = 0;
      ticksOf(min, max).forEach(function (v) { w = Math.max(w, formatNum(v).length); });
      return Math.max(36, Math.min(112, Math.ceil(w * 7.3 + 10)));
    }
    function ticksOf(min, max) {                       // round numbers: 0.8, 1, 1.2
      var raw = (max - min) / 4, mag = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), f = raw / mag;
      var st = (f <= 1.2 ? 1 : f <= 2.4 ? 2 : f <= 3 ? 2.5 : f <= 6 ? 5 : 10) * mag, out = [];
      for (var k = Math.ceil(min / st - 1e-9); k * st <= max + st * 1e-6 && out.length < 8; k++) out.push(Number((k * st).toPrecision(12)));
      return out;
    }
    function paintGrid(svg, padL, y, top, height, ex, plotW) {
      ticksOf(ex.min, ex.max).forEach(function (v) {
        var yy = y(v);
        svg.appendChild(svgEl("line", { x1: padL, x2: padL + plotW, y1: yy, y2: yy, stroke: "rgba(124,58,237,.22)", "stroke-width": 1 }));
        svg.appendChild(svgText(2, yy + 4, formatNum(v), "#a3adc2"));
      });
    }
    function extent(values) {
      var min = Infinity;
      var max = -Infinity;
      for (var i = 0; i < values.length; i++) {
        if (!num(values[i])) continue;
        if (values[i] < min) min = values[i];
        if (values[i] > max) max = values[i];
      }
      if (!isFinite(min) || !isFinite(max)) return { min: 0, max: 1 };
      if (min === max) {
        var pad = Math.abs(min) * 0.08 || 1;
        return { min: min - pad, max: max + pad };
      }
      var g = (max - min) * 0.12;
      return { min: min >= 0 ? Math.max(0, min - g) : min - g, max: max + g };   // no negative prices
    }
    function candlePhase(row, phase) {
      var o = row.o;
      var c = row.c;
      var hi = row.h;
      var lo = row.l;
      if (phase >= 0.99) return { o: o, c: c, hi: hi, lo: lo, dir: dirOf(o, c) };
      if (phase < 0.26) return { o: o, c: o, hi: o, lo: o, dir: "flat" };
      if (phase < 0.51) return { o: o, c: o, hi: o, lo: Math.min(o, lo), dir: "flat" };
      if (phase < 0.76) return { o: o, c: o, hi: hi, lo: lo, dir: "flat" };
      return { o: o, c: c, hi: hi, lo: lo, dir: dirOf(o, c) };
    }
    function drawCandles(svg, W, addHit) {
      var data = spec.data;
      if (!data || !data.length) throw new Error("empty");
      var rows = [];
      for (var i = 0; i < data.length; i++) {
        var d = data[i];
        if (d && num(d.o) && num(d.h) && num(d.l) && num(d.c)) {
          rows.push({ o: d.o, h: Math.max(d.h, d.o, d.c), l: Math.min(d.l, d.o, d.c), c: d.c, v: num(d.v) ? d.v : null, i: i });
        }
      }
      if (!rows.length) throw new Error("empty");
      var reveal = phaseAndCount(rows.length);
      var shown = rows.slice(0, reveal.count);
      var vals = [];
      var levels = spec.type === "levels" && spec.levels ? spec.levels : [];
      var padR = 8;
      for (var r = 0; r < shown.length; r++) vals.push(shown[r].h, shown[r].l);
      for (var q = 0; q < levels.length; q++) {
        if (num(levels[q].price)) vals.push(levels[q].price);
        padR = Math.max(padR, Math.min(120, textLen(levels[q].name || tx("level")) * 7 + 12));
      }
      var ex = extent(vals);
      var volMax = 0;
      var volOn = false;
      for (var vi = 0; vi < shown.length; vi++) {
        if (shown[vi].v != null) {
          volOn = true;
          if (shown[vi].v > volMax) volMax = shown[vi].v;
        }
      }
      var plotH = 176;
      var volH = volOn ? 32 : 0;
      var padT = 14;
      var padL = axisLabelWidth(ex.min, ex.max);
      var H = padT + plotH + (volH ? volH + 10 : 0) + 22;
      var plotW = Math.max(24, W - padL - padR);
      var y = yScale(ex.min, ex.max, padT, plotH);
      paintGrid(svg, padL, y, padT, plotH, ex, plotW);
      var slot = plotW / shown.length;
      var cw = Math.max(1.5, Math.min(18, slot * 0.62));
      var sw = cw < 5 ? 1 : 1.5;
      var hits = [];
      function tap(x, y0, w, h, part, at, text) {
        hits.push([svgEl("rect", { x: x, y: y0, width: w, height: h, fill: "transparent" }), part, at, text]);
      }
      function rule(x1, y1, x2, y2, color, part, at, width) {
        svg.appendChild(svgEl("line", {
          x1: x1, x2: x2, y1: y1, y2: y2, stroke: color, "stroke-width": width,
          "data-part": part, "data-at": at
        }));
      }
      for (var c = 0; c < shown.length; c++) {
        var row = shown[c];
        var phase = shown.length === 1 ? reveal.phase : 1;
        var geom = candlePhase(row, phase);
        var cx = padL + slot * c + slot / 2;
        var x0 = padL + slot * c;
        var color = geom.dir === "up" ? "#34d399" : geom.dir === "down" ? "#f87171" : "#a3adc2";
        var top = Math.max(geom.o, geom.c);
        var bot = Math.min(geom.o, geom.c);
        var yHi = y(geom.hi);
        var yLo = y(geom.lo);
        var yTop = y(top);
        var yBot = y(bot);
        if (geom.dir !== "flat" && yBot - yTop < 2) {
          var mid = (yTop + yBot) / 2;
          yTop = Math.max(yHi, mid - 1);
          yBot = Math.min(yLo, mid + 1);
        }
        if (yTop < yHi) yTop = yHi;
        if (yBot > yLo) yBot = yLo;
        if (yBot < yTop) yBot = yTop;
        if (geom.hi > top) rule(cx, yHi, cx, yTop, color, "upper_wick", row.i, sw);
        if (geom.lo < bot) rule(cx, yBot, cx, yLo, color, "lower_wick", row.i, sw);
        if (geom.dir === "flat") rule(cx - cw / 2, yTop, cx + cw / 2, yTop, color, "body", row.i, 2);
        else svg.appendChild(svgEl("rect", {
          x: cx - cw / 2, y: yTop, width: cw, height: Math.max(1, yBot - yTop),
          fill: geom.dir === "down" ? color : "none", stroke: color, "stroke-width": sw,
          "data-part": "body", "data-at": row.i
        }));
        var word = geom.dir === "up" ? tx("rising") : geom.dir === "down" ? tx("falling") : tx("unchanged");
        var cap = word + " · " + tx("open") + " " + formatNum(row.o) + " · " + tx("close") + " " + formatNum(geom.c);
        var wide = Math.max(slot, 1);
        tap(x0, padT, wide, plotH, "body", row.i, cap);
        if (geom.hi > top) tap(x0, yHi, wide, Math.max(8, yTop - yHi), "upper_wick", row.i, tx("high") + " " + formatNum(row.h));
        if (geom.lo < bot) {
          var lh = Math.max(8, yLo - yBot);
          tap(x0, yLo - lh, wide, lh, "lower_wick", row.i, tx("low") + " " + formatNum(row.l));
        }
        if (volH && phase >= 0.99 && row.v != null) {
          var vh = row.v > 0 && volMax > 0 ? (row.v / volMax) * (volH - 6) : 2;
          svg.appendChild(svgEl("rect", {
            x: cx - cw / 2, y: padT + plotH + 4 + volH - vh, width: Math.max(cw, 1.5), height: Math.max(vh, 2),
            fill: "rgba(168,85,247,.75)", "data-part": "volume", "data-at": row.i
          }));
          tap(x0, padT + plotH + 6, wide, volH, "volume", row.i, formatNum(row.v));
        }
      }
      var lastNameY = -999;
      for (var lv = 0; lv < levels.length; lv++) {
        var level = levels[lv];
        if (!level || !num(level.price) || level.price < ex.min || level.price > ex.max) continue;
        var ly = y(level.price);
        var name = level.name || tx("level");
        svg.appendChild(svgEl("line", {
          x1: padL, x2: padL + plotW, y1: ly, y2: ly, stroke: lv % 2 ? "#38bdf8" : "#a855f7",
          "stroke-width": 1.25, "stroke-dasharray": "5 4", "data-part": "level", "data-at": lv
        }));
        var ny = Math.max(ly + 4, lastNameY + 14);
        lastNameY = ny;
        svg.appendChild(svgText(padL + plotW + 6, ny, name, "#f3f4f6"));
        tap(padL, ly - 8, plotW, 16, "level", lv, name + " " + formatNum(level.price));
      }
      var capN = Math.min(4, shown.length);
      var lastRight = -1e9;
      for (var k = 0; k < capN; k++) {
        var idx = capN === 1 ? 0 : Math.round(k * (shown.length - 1) / (capN - 1));
        var label = String(shown[idx].i + 1);
        var x = padL + slot * idx + slot / 2;
        var half = textLen(label) * 3.6 + 4;
        if (x - half < lastRight || x + half > W - 2) continue;
        lastRight = x + half;
        svg.appendChild(svgText(x, H - 4, label, "#a3adc2", "middle"));
      }
      for (var h = 0; h < hits.length; h++) {
        svg.appendChild(hits[h][0]);
        addHit(hits[h][0], hits[h][1], hits[h][2], hits[h][3]);
      }
      return H;
    }
    function drawLine(svg, W, addHit) {
      var data = spec.data || [];
      var pts = [];
      for (var i = 0; i < data.length; i++) {
        if (data[i] && num(data[i].p)) pts.push({ t: num(data[i].t) ? data[i].t : i, p: data[i].p, i: i });
      }
      if (pts.length < 2) throw new Error("empty");
      var reveal = phaseAndCount(pts.length);
      var shown = pts.slice(0, reveal.count);
      var avg = [];
      var avgAll = spec.average || [];
      var tMax = shown[shown.length - 1].t;
      for (var a = 0; a < avgAll.length; a++) {
        if (!avgAll[a] || !num(avgAll[a].p)) continue;
        var tt = num(avgAll[a].t) ? avgAll[a].t : a;
        if (tt <= tMax) avg.push({ t: tt, p: avgAll[a].p });
      }
      var vals = [];
      for (var s = 0; s < pts.length; s++) vals.push(pts[s].p);            // the scale does not jump between steps
      for (var av = 0; av < avgAll.length; av++) if (avgAll[av] && num(avgAll[av].p)) vals.push(avgAll[av].p);
      var lvls = (spec.levels || []).filter(function (d) { return d && num(d.price); });
      var padR = 8;
      lvls.forEach(function (d) { vals.push(d.price); padR = Math.max(padR, Math.min(110, textLen(d.name || "") * 7 + 12)); });
      var ex = extent(vals);
      var padL = axisLabelWidth(ex.min, ex.max);
      var plotH = 168;
      var padT = 16;
      var H = padT + plotH + 28;
      var plotW = Math.max(24, W - padL - padR);
      var y = yScale(ex.min, ex.max, padT, plotH);
      paintGrid(svg, padL, y, padT, plotH, ex, plotW);
      var t0 = pts[0].t;
      var t1 = pts[pts.length - 1].t;
      if (t1 === t0) t1 = t0 + 1;
      function xOf(t) { return padL + (t - t0) / (t1 - t0) * plotW; }
      lvls.forEach(function (d, li) {
        var ly = y(d.price), col = li % 2 ? "#a3adc2" : "#38bdf8";
        svg.appendChild(svgEl("line", { x1: padL, x2: padL + plotW, y1: ly, y2: ly, stroke: col, "stroke-width": 1.5, "stroke-dasharray": "5 4", "data-part": "level", "data-at": li }));
        svg.appendChild(svgText(padL + plotW + 6, ly + 4, String(d.name || ""), "#f3f4f6", "start"));
      });
      svg.appendChild(svgEl("polyline", {
        fill: "none", stroke: "#a855f7", "stroke-width": 2, "stroke-linejoin": "round",
        points: shown.map(function (p) { return xOf(p.t) + "," + y(p.p); }).join(" ")
      }));
      if (avg.length > 1) {
        svg.appendChild(svgEl("polyline", {
          fill: "none", stroke: "#38bdf8", "stroke-width": 2, "stroke-dasharray": "5 4",
          points: avg.map(function (p) { return xOf(p.t) + "," + y(p.p); }).join(" ")
        }));
      }
      var keyY = H - 6, nm = spec.names || [tx("price"), tx("average")];
      var keyP = svgText(padL, keyY, nm[0], "#c084fc", "start");
      svg.appendChild(keyP);
      if (avg.length > 1) {
        var keyA = svgText(padL + textLen(nm[0]) * 7.5 + 18, keyY, nm[1], "#38bdf8", "start");
        svg.appendChild(keyA);
      }
      for (var n = 0; n < shown.length; n++) {
        var p = shown[n];
        var dot = svgEl("circle", {
          cx: xOf(p.t), cy: y(p.p), r: shown.length > 24 ? 2.5 : 4,
          fill: "#f3f4f6", stroke: "#a855f7", "stroke-width": 2,
          "data-part": "point", "data-at": p.i
        });
        svg.appendChild(dot);
        var hit = svgEl("circle", {
          cx: xOf(p.t), cy: y(p.p), r: 14, fill: "transparent"
        });
        svg.appendChild(hit);
        addHit(hit, "point", p.i, formatNum(p.p));
      }
      return H;
    }
    function drawBars(svg, W, addHit) {
      var data = spec.data || [];
      var rows = [];
      for (var i = 0; i < data.length; i++) {
        if (data[i] && num(data[i].value)) {
          rows.push({ label: data[i].label || String(i + 1), value: data[i].value, i: i });
        }
      }
      if (!rows.length) throw new Error("empty");
      var reveal = phaseAndCount(rows.length);
      var shown = rows.slice(0, reveal.count);
      var max = 0;
      for (var m = 0; m < rows.length; m++) if (rows[m].value > max) max = rows[m].value;
      if (max <= 0) max = 1;
      var plotH = 148;
      var padT = 22;
      var slot = W / rows.length;
      var maxC = Math.max(1, Math.floor((slot - 6) / 7));
      function cutLabel(t) {
        if (t.length <= maxC) return [t];
        var w = t.split(" "), a = w.shift();
        while (w.length && (a + " " + w[0]).length <= maxC) a += " " + w.shift();
        var b2 = w.join(" ");
        return [a.length > maxC ? a.slice(0, maxC - 1) + "…" : a].concat(b2 ? [b2.length > maxC ? b2.slice(0, maxC - 1) + "…" : b2] : []);
      }
      var two = rows.some(function (q) { return cutLabel(String(q.label).split(":")[0]).length > 1; });
      var padB = two ? 44 : 28;
      var H = padT + plotH + padB;
      svg.appendChild(svgEl("line", {
        x1: 0, x2: W, y1: padT + plotH, y2: padT + plotH,
        stroke: "rgba(124,58,237,.35)", "stroke-width": 1
      }));
      for (var b = 0; b < shown.length; b++) {
        var row = shown[b];
        var bh = Math.max(3, (Math.max(row.value, 0) / max) * (plotH - 8));
        var bw = Math.max(8, Math.min(56, slot * 0.5));
        var x = slot * b + (slot - bw) / 2;
        var y = padT + plotH - bh;
        svg.appendChild(svgEl("rect", {
          x: x, y: y, width: bw, height: bh, rx: 6,
          fill: b % 2 ? "#38bdf8" : "#a855f7",
          "data-part": "bar", "data-at": row.i
        }));
        if (slot >= 48) {
          svg.appendChild(svgText(x + bw / 2, Math.max(12, y - 6), formatNum(row.value), "#f3f4f6", "middle"));
        }
        var raw = String(row.label).split(":")[0];
        if (slot >= 28) {
          cutLabel(raw).forEach(function (t, li) { svg.appendChild(svgText(x + bw / 2, padT + plotH + 18 + li * 16, t, "#a3adc2", "middle")); });
        }
        var zone = svgEl("rect", {
          x: slot * b, y: 0, width: Math.max(slot, 44), height: H, fill: "transparent"
        });
        if (slot * b + Math.max(slot, 44) > W) zone.setAttribute("width", String(Math.max(1, W - slot * b)));
        svg.appendChild(zone);
        addHit(zone, "bar", row.i, raw + " " + formatNum(row.value));
      }
      return H;
    }
    function drawPool(svg, W, addHit) {
      var raw = spec.data;
      if (!raw || !raw.before || !raw.after) throw new Error("empty");
      var b = raw.before;
      var a = raw.after;
      if (!num(b.quote) || !num(b.tokens) || !num(b.price) || !num(a.quote) || !num(a.tokens) || !num(a.price)) {
        throw new Error("bad");
      }
      var steps = stepsOf();
      var t = !steps ? 1 : step / Math.max(1, steps.length - 1);
      function mix(key) { return b[key] + (a[key] - b[key]) * t; }
      var quote = mix("quote");
      var tokens = mix("tokens");
      var price = mix("price");
      var word = tx("price") + " " + formatNum(price);
      var chipW = Math.min(W - 8, Math.max(120, textLen(word) * 8 + 20));
      var top = 44;
      var tankH = 112;
      var H = top + tankH + 52;
      var gap = 18;
      var tankW = Math.max(64, (W - gap) / 2);
      var x1 = 0;
      var x2 = tankW + gap;
      var chip = svgEl("rect", {
        x: Math.max(0, (W - chipW) / 2), y: 6, width: chipW, height: 28, rx: 8,
        fill: "#0d1024", stroke: "rgba(168,85,247,.5)", "stroke-width": 1,
        "data-part": "price"
      });
      svg.appendChild(chip);
      var pt = svgText(W / 2, 25, word, "#f3f4f6", "middle");
      svg.appendChild(pt);
      var priceHit = svgEl("rect", {
        x: Math.max(0, (W - Math.max(chipW, 44)) / 2), y: 0,
        width: Math.max(chipW, 44), height: 44, fill: "transparent"
      });
      svg.appendChild(priceHit);
      addHit(priceHit, "price", null, formatNum(b.price) + " → " + formatNum(a.price));
      function tank(x, amount, maxAmount, color, part, caption) {
        svg.appendChild(svgEl("rect", {
          x: x, y: top, width: tankW, height: tankH, rx: 12,
          fill: "none", stroke: "rgba(168,85,247,.45)", "stroke-width": 1.5
        }));
        var h = maxAmount > 0 ? Math.max(6, (amount / maxAmount) * (tankH - 10)) : 6;
        svg.appendChild(svgEl("rect", {
          x: x + 5, y: top + tankH - 5 - h, width: Math.max(1, tankW - 10), height: h, rx: 8,
          fill: color, "data-part": part
        }));
        var value = svgText(x + tankW / 2, top + tankH + 18, formatNum(amount), "#f3f4f6", "middle");
        svg.appendChild(value);
        var name = svgText(x + tankW / 2, top + tankH + 36, tx(part), "#a3adc2", "middle");
        svg.appendChild(name);
        var zone = svgEl("rect", {
          x: x, y: top, width: tankW, height: tankH, fill: "transparent"
        });
        svg.appendChild(zone);
        addHit(zone, part, null, caption);
      }
      tank(x1, quote, Math.max(b.quote, a.quote), "#a855f7", "quote", formatNum(b.quote) + " → " + formatNum(a.quote));
      tank(x2, tokens, Math.max(b.tokens, a.tokens), "#38bdf8", "tokens", formatNum(b.tokens) + " → " + formatNum(a.tokens));
      return H;
    }
    function drawCurve(svg, W, addHit) {
      var pts = curvePoints(spec.data);
      if (pts.length < 2) throw new Error("empty");
      var reveal = phaseAndCount(pts.length);
      var shown = pts.slice(0, Math.max(2, reveal.count));
      var ex = extent(shown.map(function (p) { return p.p; }));
      var padL = axisLabelWidth(ex.min, ex.max);
      var plotH = 160;
      var padT = 16;
      var H = padT + plotH + 24;
      var plotW = Math.max(24, W - padL - 8);
      var y = yScale(ex.min, ex.max, padT, plotH);
      paintGrid(svg, padL, y, padT, plotH, ex, plotW);
      var s0 = shown[0].s;
      var s1 = shown[shown.length - 1].s;
      if (s1 === s0) s1 = s0 + 1;
      function xOf(s) { return padL + (s - s0) / (s1 - s0) * plotW; }
      svg.appendChild(svgEl("polyline", {
        fill: "none", stroke: "#a855f7", "stroke-width": 2.5, "stroke-linejoin": "round",
        points: shown.map(function (p) { return xOf(p.s) + "," + y(p.p); }).join(" ")
      }));
      var focus = reveal.focus != null ? reveal.focus : shown.length - 1;
      if (focus < 0 || focus >= shown.length) focus = shown.length - 1;
      var dotP = shown[focus];
      svg.appendChild(svgEl("circle", {
        cx: xOf(dotP.s), cy: y(dotP.p), r: 6,
        fill: "#f3f4f6", stroke: "#38bdf8", "stroke-width": 2,
        "data-part": "point", "data-at": focus
      }));
      var zone = svgEl("circle", {
        cx: xOf(dotP.s), cy: y(dotP.p), r: 18, fill: "transparent"
      });
      svg.appendChild(zone);
      addHit(zone, "point", focus, formatNum(dotP.p));
      var xlab = svgText(padL + plotW, H - 4, tx("supply"), "#a3adc2", "end");
      svg.appendChild(xlab);
      return H;
    }
    function drawBook(svg, W, addHit) {
      var data = spec.data || {};
      var bids = (data.bids || []).filter(function (d) { return d && num(d.p) && num(d.s); });
      var asks = (data.asks || []).filter(function (d) { return d && num(d.p) && num(d.s); });
      if (!bids.length || !asks.length) throw new Error("empty");
      var steps = stepsOf();
      var showAsks = !steps || step >= 1;
      var showSpread = !steps || step >= steps.length - 1;
      var visAsks = showAsks ? asks : [];
      var maxS = 1;
      visAsks.concat(bids).forEach(function (d) { if (d.s > maxS) maxS = d.s; });
      var rowH = 28;
      var mid = showSpread || showAsks ? 28 : 8;
      var H = 12 + visAsks.length * rowH + mid + bids.length * rowH + 8;
      var labelW = 36;
      visAsks.concat(bids).forEach(function (d) {
        labelW = Math.max(labelW, formatNum(d.p).length * 7.3 + 10);
      });
      labelW = Math.min(labelW, Math.max(48, W * 0.46));
      var barMax = Math.max(24, W - labelW - 8);
      function row(d, i, y, color, part) {
        var bw = Math.max(4, (d.s / maxS) * barMax);
        svg.appendChild(svgEl("rect", {
          x: labelW, y: y, width: bw, height: 16, rx: 4, fill: color,
          "data-part": part, "data-at": i
        }));
        svg.appendChild(svgText(2, y + 13, formatNum(d.p), "#a3adc2", "start"));
        var zone = svgEl("rect", { x: 0, y: y - 4, width: W, height: Math.max(rowH - 2, 24), fill: "transparent" });
        svg.appendChild(zone);
        addHit(zone, part, i, formatNum(d.p) + " · " + formatNum(d.s));
      }
      for (var a = visAsks.length - 1; a >= 0; a--) {
        row(asks[a], a, 8 + (visAsks.length - 1 - a) * rowH, "rgba(56,189,248,.88)", "ask");
      }
      var spreadY = 8 + visAsks.length * rowH;
      var bestAsk = Math.min.apply(null, asks.map(function (d) { return d.p; }));
      var bestBid = Math.max.apply(null, bids.map(function (d) { return d.p; }));
      var spread = bestAsk - bestBid;
      if (showSpread) {
        svg.appendChild(svgEl("line", {
          x1: 0, x2: W, y1: spreadY + mid / 2, y2: spreadY + mid / 2,
          stroke: "#f3f4f6", "stroke-width": 1.25, "stroke-dasharray": "3 3",
          "data-part": "spread"
        }));
        var st = svgText(W - 2, spreadY + 12, tx("spread") + " " + formatNum(spread), "#f3f4f6", "end");
        svg.appendChild(st);
        var sHit = svgEl("rect", { x: 0, y: spreadY, width: W, height: mid, fill: "transparent" });
        svg.appendChild(sHit);
        addHit(sHit, "spread", null, formatNum(bestBid) + " – " + formatNum(bestAsk));
      }
      for (var b = 0; b < bids.length; b++) {
        row(bids[b], b, spreadY + mid + b * rowH, "rgba(168,85,247,.92)", "bid");
      }
      return H;
    }
    function drawShare(svg, W, addHit) {
      var data = spec.data || [];
      var rows = [];
      var total = 0;
      for (var i = 0; i < data.length; i++) {
        if (data[i] && num(data[i].value) && data[i].value > 0) {
          rows.push({ label: String(data[i].label || i + 1), value: data[i].value, i: i });
          total += data[i].value;
        }
      }
      if (!rows.length || total <= 0) throw new Error("empty");
      var colors = ["#a855f7", "#38bdf8", "#c4b5fd", "#818cf8", "#67e8f9"];
      var H = 64 + rows.length * 26;
      var x = 0;
      var y = 12;
      for (var s = 0; s < rows.length; s++) {
        var w = Math.max(1, (rows[s].value / total) * W);
        if (s === rows.length - 1) w = Math.max(1, W - x);
        svg.appendChild(svgEl("rect", {
          x: x, y: y, width: w, height: 32, fill: colors[s % colors.length],
          "data-part": "slice", "data-at": rows[s].i
        }));
        var zone = svgEl("rect", { x: x, y: y - 6, width: w, height: 44, fill: "transparent" });
        svg.appendChild(zone);
        var pct = Math.round(rows[s].value / total * 100);
        addHit(zone, "slice", rows[s].i, rows[s].label + " " + pct + "%");
        x += w;
      }
      for (var L = 0; L < rows.length; L++) {
        var ly = 62 + L * 26;
        svg.appendChild(svgEl("rect", {
          x: 0, y: ly - 10, width: 12, height: 12, rx: 2, fill: colors[L % colors.length]
        }));
        var name = svgText(18, ly, rows[L].label + "  " + Math.round(rows[L].value / total * 100) + "%", "#f3f4f6", "start");
        svg.appendChild(name);
      }
      return H;
    }
    function drawFlow(svg, W, addHit) {
      var boxes = [];
      var data = spec.data || [];
      for (var i = 0; i < data.length && boxes.length < 5; i++) {
        if (typeof data[i] === "string" && data[i]) boxes.push(data[i]);
      }
      if (boxes.length < 2) throw new Error("empty");
      var active = Math.min(step, boxes.length - 1);
      var H = boxes.length * 68 + 8;
      function boxAt(x, y, w, h, label, index) {
        var on = index === active;
        svg.appendChild(svgEl("rect", {
          x: x, y: y, width: w, height: h, rx: 10,
          fill: on ? "rgba(168,85,247,.28)" : "#0d1024",
          stroke: on ? "#a855f7" : "rgba(124,58,237,.45)",
          "stroke-width": on ? 2 : 1,
          "data-part": "box", "data-at": index
        }));
        var maxC = Math.max(4, Math.floor((w - 16) / 7.2));
        var shown = label.length > maxC ? label.slice(0, maxC - 1) + "…" : label;
        var text = svgText(x + w / 2, y + h / 2 + 4, shown, "#f3f4f6", "middle");
        text.setAttribute("font-size", "13");
        svg.appendChild(text);
        var zone = svgEl("rect", { x: x, y: y, width: w, height: Math.max(h, 44), fill: "transparent" });
        svg.appendChild(zone);
        addHit(zone, "box", index, label);
      }
      var bw = Math.min(W, 240);
      var x = Math.max(0, (W - bw) / 2);
      for (var b = 0; b < boxes.length; b++) {
        var y = 4 + b * 68;
        boxAt(x, y, bw, 44, boxes[b], b);
        if (b < boxes.length - 1) {
          svg.appendChild(svgEl("line", {
            x1: W / 2, x2: W / 2, y1: y + 44, y2: y + 68,
            stroke: "#a855f7", "stroke-width": 1.5
          }));
        }
      }
      return H;
    }
    try {
      draw();
    } catch (err) {
      fail(emptyData() ? tx("empty") : tx("bad"));
    }
    if (typeof ResizeObserver === "function") {
      ro = new ResizeObserver(function () {
        if (!alive) return;
        var w = container.clientWidth;
        if (Math.abs(w - lastW) < 2) return;
        lastW = w;
        try { draw(); } catch (e) { fail(tx("bad")); }
      });
      ro.observe(container);
    }
    return { destroy: destroy };
  }
  Z8Figure.text = TEXT;
  global.Z8Figure = Z8Figure;
})(typeof window !== "undefined" ? window : this);
