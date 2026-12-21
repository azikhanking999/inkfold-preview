/* UK store design studio.
   A self-contained designer drawn in SVG: no outside library, no build step.
   Everything it needs arrives as plain data (product, pricing, clipart), so the
   same file runs in the local prototype and inside the Shopify theme, and a
   product's customisation can be changed by editing that data.

   Units: design positions are stored in hundredths of an inch inside each
   view's print area, so a saved design is the real print size. */
(function () {
  "use strict";

  var P = window.LevPricing;
  var NS = "http://www.w3.org/2000/svg";
  var U = 100; // units per inch

  var FONTS = [
    { n: "Anton", w: 400, c: "Bold" }, { n: "Bebas Neue", w: 400, c: "Bold" }, { n: "Archivo Black", w: 400, c: "Bold" },
    { n: "Oswald", w: 700, c: "Bold" }, { n: "Montserrat", w: 800, c: "Clean" }, { n: "Poppins", w: 700, c: "Clean" },
    { n: "Inter", w: 700, c: "Clean" }, { n: "Barlow Condensed", w: 700, c: "Clean" },
    { n: "Graduate", w: 400, c: "Team" }, { n: "Staatliches", w: 400, c: "Team" }, { n: "Black Ops One", w: 400, c: "Team" },
    { n: "Alfa Slab One", w: 400, c: "Team" }, { n: "Bungee", w: 400, c: "Team" },
    { n: "Playfair Display", w: 700, c: "Classic" }, { n: "Abril Fatface", w: 400, c: "Classic" }, { n: "Bitter", w: 700, c: "Classic" },
    { n: "Pacifico", w: 400, c: "Script" }, { n: "Lobster", w: 400, c: "Script" }, { n: "Dancing Script", w: 700, c: "Script" },
    { n: "Satisfy", w: 400, c: "Script" }, { n: "Permanent Marker", w: 400, c: "Script" }, { n: "Caveat", w: 700, c: "Script" },
    { n: "Fredoka", w: 600, c: "Fun" }, { n: "Luckiest Guy", w: 400, c: "Fun" }, { n: "Righteous", w: 400, c: "Fun" },
    { n: "Creepster", w: 400, c: "Fun" }, { n: "Press Start 2P", w: 400, c: "Fun" },
    { n: "Heebo", w: 800, c: "Hebrew" }, { n: "Rubik", w: 700, c: "Hebrew" }, { n: "Secular One", w: 400, c: "Hebrew" },
    { n: "Suez One", w: 400, c: "Hebrew" }, { n: "Frank Ruhl Libre", w: 700, c: "Hebrew" }, { n: "Karantina", w: 700, c: "Hebrew" }
  ];
  var INKS = ["#000000", "#ffffff", "#4a4a4a", "#9b9b9b", "#c8102e", "#ff5a1f", "#f5a623", "#ffd60a", "#b7e21a", "#2e9e4f", "#12805c", "#19c3b2", "#4a90e2", "#1f4fd8", "#0f2d48", "#5b3df5", "#8e24aa", "#f0379b", "#ff9ecd", "#7b4a26", "#c7a26b", "#f1e9d4"];
  var KEYBOARDS = {
    Hebrew: "א ב ג ד ה ו ז ח ט י כ ך ל מ ם נ ן ס ע פ ף צ ץ ק ר ש ת".split(" "),
    Greek: "Α Β Γ Δ Ε Ζ Η Θ Ι Κ Λ Μ Ν Ξ Ο Π Ρ Σ Τ Υ Φ Χ Ψ Ω".split(" ")
  };
  var ICON = {
    product: '<path d="M8 3 3 6l2 4 2-1v11h10V9l2 1 2-4-5-3a4 4 0 0 1-8 0Z"/>',
    text: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
    upload: '<path d="M12 16V5m0 0-4 4m4-4 4 4M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"/>',
    art: '<path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7Z"/>',
    names: '<path d="M4 18V7l4 6 4-6v11M16 8h4l-3 4a3 3 0 1 1-2 5"/>',
    undo: '<path d="M9 7 4 12l5 5M4 12h10a6 6 0 0 1 0 12h-2" transform="translate(0 -4)"/>',
    redo: '<path d="m15 7 5 5-5 5m5-5H10a6 6 0 0 0 0 12h2" transform="translate(0 -4)"/>',
    zoom: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5M11 8.5v5M8.5 11h5"/>',
    trash: '<path d="M5 7h14M10 7V4h4v3m-7 0 1 13h8l1-13"/>',
    copy: '<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M5 15V6a1 1 0 0 1 1-1h9"/>',
    center: '<path d="M12 3v18M7 8h10v3H7zM9 14h6v3H9z"/>',
    up: '<path d="m6 14 6-6 6 6"/>', down: '<path d="m6 10 6 6 6-6"/>',
    flip: '<path d="M12 3v18M8 7 3 12l5 5V7Zm8 0 5 5-5 5V7Z"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    move: '<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    save: '<path d="M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6"/>',
    phone: '<path d="M6 3h4l1 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 1v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2Z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    rotate: '<path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v5h-5"/>'
  };

  /* ---------- tiny DOM helpers ---------- */
  function h(tag, props, kids) {
    var e = document.createElement(tag);
    for (var k in props || {}) {
      var v = props[k];
      if (v == null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k === "text") e.textContent = v;
      else if (k === "html") e.innerHTML = v;
      else if (k === "style" && typeof v === "object") for (var sk in v) e.style.setProperty(sk, v[sk]);
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
      else if (k === "value") e.value = v;
      else if (k === "checked") e.checked = !!v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    add(e, kids);
    return e;
  }
  function add(e, kids) {
    if (kids == null) return;
    if (!Array.isArray(kids)) kids = [kids];
    kids.forEach(function (c) { if (c == null || c === false) return; e.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c); });
  }
  function s(tag, attrs, kids) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs || {}) if (attrs[k] != null && attrs[k] !== false) e.setAttribute(k, attrs[k]);
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  function icon(name, size) {
    return '<svg class="ls-ico" width="' + (size || 22) + '" height="' + (size || 22) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[name] + "</svg>";
  }
  function uid() { return "i" + Math.random().toString(36).slice(2, 9); }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function inches(units) { return (units / U).toFixed(1).replace(/\.0$/, ""); }
  function deepCopy(o) { return JSON.parse(JSON.stringify(o)); }
  function fontOf(name) { for (var i = 0; i < FONTS.length; i++) if (FONTS[i].n === name) return FONTS[i]; return FONTS[0]; }

  function toast(msg) {
    var box = document.querySelector(".toasts") || document.body.appendChild(h("div", { class: "toasts" }));
    var t = box.appendChild(h("div", { class: "toast", text: msg }));
    setTimeout(function () { t.classList.add("is-out"); setTimeout(function () { t.remove(); }, 260); }, 2600);
  }

  /* Garments with a plain Front (tees, long sleeves, crews, hoodies, kids' tops) also get Left chest and Right chest print
     areas, drawn on the same front picture. In the studio they are picked with the buttons over the picture, next to
     "Full front"; the side strip keeps a single Front picture. Polos and zip hoodies already have their own chest views. */
  var CHEST_KINDS = { tee: 1, longsleeve: 1, crew: 1, hoodie: 1, "youth-tee": 1, "youth-crew": 1, "youth-hoodie": 1, "toddler-tee": 1, "toddler-hoodie": 1, "infant-tee": 1 };
  function chestArea(a, left) {
    var inch = Math.max(2.5, Math.min(4, Math.round(a.widthIn * 0.286 * 2) / 2));
    if (a.widthIn >= 14) inch = 5;   // adult left and right chest can be 5 x 5 in
    var pw = a.w * inch / a.widthIn, ph = a.h * inch / a.heightIn;
    var cx = a.x + a.w / 2 + (left ? 1 : -1) * a.w * 0.3214;   // the wearer's left side is the right side of the picture
    return { x: +(cx - pw / 2).toFixed(2), y: +(a.y + a.h * 0.5 / a.heightIn).toFixed(2), w: +pw.toFixed(2), h: +ph.toFixed(2), widthIn: inch, heightIn: inch };
  }
  function addFrontAreas(product) {
    var vs = product.views, fi = -1, i;
    for (i = 0; i < vs.length; i++) { if (vs[i].key === "front") fi = i; if (vs[i].key === "left_chest") return; }
    if (fi < 0 || !CHEST_KINDS[product.kind]) return;
    var f = vs[fi], made = [["left_chest", "Left chest", true], ["right_chest", "Right chest", false]].map(function (c) {
      var v = { key: c[0], label: c[1], image: f.image, crop: f.crop, area: chestArea(f.area, c[2]), maxTier: "s", sub: "front" };
      if (f.byColour) { v.byColour = {}; for (var code in f.byColour) v.byColour[code] = { area: chestArea(f.byColour[code].area || f.area, c[2]), crop: f.byColour[code].crop || f.crop }; }
      return v;
    });
    f.areaLabel = "Full front"; made[0].areaLabel = "Left chest"; made[1].areaLabel = "Right chest";
    product.views = vs.slice(0, fi + 1).concat(made, vs.slice(fi + 1));
  }

  /* ====================================================================== */
  function mount(root, opts) {
    var product = opts.product, pricing = opts.pricing, clipart = opts.clipart || { categories: [] };
    addFrontAreas(product);
    var IMG = product.imageSize || [1200, 1800];
    var storeKey = "lev-studio:" + product.sku;
    var designable = product.colours.filter(function (c) { return c.designable; });
    var firstColour = (opts.colour && designable.filter(function (c) { return c.code === opts.colour; })[0]) || designable[0];

    var st = {
      step: "design",
      method: product.methods.indexOf(opts.method) >= 0 ? opts.method : product.methods[0],
      colours: [firstColour.code],
      colour: firstColour.code,
      view: product.views[0].key,
      items: {},          // the main design
      extra: {},          // more designs, by id, when a colour gets its own
      use: {},            // colour code -> id in extra (missing = the main design)
      sel: null,
      panel: window.matchMedia("(max-width: 900px)").matches ? null : "product",
      sizes: {},
      names: { on: false, rows: [{ name: "", number: "", size: "" }] },
      notes: "",
      zoom: false,
      unlocked: false,
      designName: "",
      email: "",
      phone: "",          // required: we may need to call about the order or the design
      whatsapp: ""        // optional
    };
    product.views.forEach(function (v) { st.items[v.key] = []; });
    if (opts.panel && ["product", "text", "upload", "art", "names"].indexOf(opts.panel) >= 0) st.panel = opts.panel;

    var STEPS = ["design", "quantity", "preview", "review"];
    var hist = [], histAt = -1;
    var nodes = {};          // id -> svg group on the live stage
    var el = {};             // named chrome elements
    var drag = null, raf = 0, snapX = false, snapY = false;

    /* measuring svg for text lengths */
    var meas = document.body.appendChild(s("svg", { width: 0, height: 0, style: "position:absolute;left:-9999px;top:-9999px;overflow:hidden" }));

    /* fonts */
    (function loadFonts() {
      var q = FONTS.map(function (f) { return "family=" + f.n.replace(/ /g, "+") + (f.w !== 400 ? ":wght@" + f.w : ""); }).join("&");
      document.head.appendChild(h("link", { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?" + q + "&display=swap" }));
    })();
    function ensureFont(name, then) {
      var f = fontOf(name);
      if (document.fonts && document.fonts.load) document.fonts.load(f.w + ' 40px "' + f.n + '"').then(then, then); else then();
    }

    /* ---------- lookups ---------- */
    function viewCfg(key) { key = key || st.view; for (var i = 0; i < product.views.length; i++) if (product.views[i].key === key) return product.views[i]; }
    /* A colour can be in the order more than once, each time with a different design.
       Entries in st.colours are keys: the colour code, or "code#2" for its second entry. */
    function baseOf(key) { return String(key).split("#")[0]; }
    function newKey(base) { if (st.colours.indexOf(base) < 0) return base; var n = 2; while (st.colours.indexOf(base + "#" + n) >= 0) n++; return base + "#" + n; }
    function colourCfg(code) { code = baseOf(code || st.colour); for (var i = 0; i < product.colours.length; i++) if (product.colours[i].code === code) return product.colours[i]; }
    function designId(code) { var id = st.use[code || st.colour]; return id && st.extra[id] ? id : "main"; }
    function designFor(code) { var id = designId(code); return id === "main" ? st.items : st.extra[id]; }
    function items(key, code) { return designFor(code)[key || st.view]; }
    function blankDesign() { var d = {}; product.views.forEach(function (v) { d[v.key] = []; }); return d; }
    /* colours grouped by the design they carry, in the order the colours were added */
    function designGroups() {
      var out = [], at = {};
      st.colours.forEach(function (c) { var id = designId(c); if (at[id] == null) { at[id] = out.length; out.push({ id: id, colours: [] }); } out[at[id]].colours.push(c); });
      return out;
    }
    function colourNames(codes) { var n = []; codes.forEach(function (c) { var nm = colourCfg(c).name; if (n.indexOf(nm) < 0) n.push(nm); }); return n.length > 1 ? n.slice(0, -1).join(", ") + " and " + n[n.length - 1] : n[0]; }
    /* drop designs no colour uses; if nothing uses the main design, the first colour's design becomes the main one */
    function tidyDesigns() {
      var k; for (k in st.use) if (st.colours.indexOf(k) < 0 || !st.extra[st.use[k]]) delete st.use[k];
      var used = {}; st.colours.forEach(function (c) { used[designId(c)] = true; });
      if (!used.main && st.colours.length) { var id = st.use[st.colours[0]]; st.items = st.extra[id]; for (k in st.use) if (st.use[k] === id) delete st.use[k]; delete used[id]; }
      for (k in st.extra) if (!used[k]) delete st.extra[k];
    }
    function setDesign(code, id) { if (id === "main") delete st.use[code]; else { if (id === "new") { id = "d" + uid(); st.extra[id] = blankDesign(); } st.use[code] = id; } tidyDesigns(); }
    function showColour(code) { st.colour = code; st.sel = null; clearNodes(); }
    function selected() { var l = items(); for (var i = 0; i < l.length; i++) if (l[i].id === st.sel) return l[i]; return null; }
    /* The maker's flat photos are stretched taller than the real garment. squash (per photo, from the size chart)
       is how much, and the studio draws the photo that much shorter so inches are true in both directions. */
    function squashOf(v) { return (product.squash && product.squash[v.image]) || 1; }
    function imgH(v) { return IMG[1] / squashOf(v); }
    function geom(v, colourCode) {
      // Sleeves are shown on a model, who stands a little differently in each
      // colour's photo, so those views carry their own box per colour.
      var own = v.byColour && v.byColour[baseOf(colourCode || st.colour)];
      var crop = (own && own.crop) || v.crop || { x: 0, y: 0, w: 100, h: 100 };
      var IH = imgH(v), vb = { x: crop.x * IMG[0] / 100, y: crop.y * IH / 100, w: crop.w * IMG[0] / 100, h: crop.h * IH / 100 };
      var a = (own && own.area) || v.area, axPct = a.x;
      if (v.mirror) axPct = 2 * (crop.x + crop.w / 2) - (a.x + a.w);
      var ax = axPct * IMG[0] / 100, ay = a.y * IH / 100, aw = a.w * IMG[0] / 100, ah = a.h * IH / 100;
      /* maxHeightIn: the photo is stretched tall, so the dashed box is drawn taller than the real printable height.
         The box keeps its drawn size, but designs scale the same both ways and cannot go below the real height. */
      var W = a.widthIn * U, H = (a.maxHeightIn ? Math.min(a.maxHeightIn, a.heightIn) : a.heightIn) * U;
      var sxv = aw / W, syv = a.maxHeightIn ? sxv : ah / H;
      return { vb: vb, ax: ax, ay: ay, aw: aw, ah: ah, W: W, H: H, boxH: a.maxHeightIn ? H : ah / syv, sx: sxv, sy: syv, mirrorX: v.mirror ? 2 * (vb.x + vb.w / 2) : null };
    }
    function inkDefault() { return colourCfg().dark ? "#ffffff" : "#000000"; }

    /* ---------- history ---------- */
    function snapshot() { return JSON.stringify({ items: st.items, extra: st.extra, use: st.use, method: st.method, names: st.names }); }
    function commit() {
      var snap = snapshot();
      if (hist[histAt] === snap) return;
      var before = hist[histAt];
      hist = hist.slice(0, histAt + 1); hist.push(snap); histAt = hist.length - 1;
      if (hist.length > 80) { hist.shift(); histAt--; }
      if (!scopeMute) scopeWatch(before);
      persist(); renderChrome();
    }
    function restore(snap) {
      var d = JSON.parse(snap);
      st.items = d.items; st.extra = d.extra || {}; st.use = d.use || {}; st.method = d.method; st.names = d.names; st.sel = null; scope = null;
      clearNodes(); renderAll(); persist();
    }
    function undo() { if (histAt > 0) restore(hist[--histAt]); }
    function redo() { if (histAt < hist.length - 1) restore(hist[++histAt]); }
    var commitSoonT = 0;
    function commitSoon() { clearTimeout(commitSoonT); commitSoonT = setTimeout(commit, 450); }

    function persist() {
      try {
        localStorage.setItem(storeKey, JSON.stringify({ v: 1, at: Date.now(), items: st.items, extra: st.extra, use: st.use, method: st.method, colours: st.colours, colour: st.colour, sizes: st.sizes, names: st.names, notes: st.notes, designName: st.designName, email: st.email, phone: st.phone, whatsapp: st.whatsapp, unlocked: st.unlocked }));
      } catch (e) { /* storage full (large pictures): the design still lives in this tab */ }
    }
    function loadSaved() {
      try {
        var d = JSON.parse(localStorage.getItem(storeKey) || "null");
        if (!d || !d.items) return false;
        var any = false;
        product.views.forEach(function (v) { if ((d.items[v.key] || []).length) any = true; else d.items[v.key] = d.items[v.key] || []; });
        if (!any) return false;
        st.items = d.items; st.method = product.methods.indexOf(d.method) >= 0 ? d.method : st.method;
        var ok = (d.colours || []).filter(function (c) { var cc = colourCfg(c); return cc && cc.designable; });
        if (ok.length && !opts.colour) { st.colours = ok; st.colour = ok.indexOf(d.colour) >= 0 ? d.colour : ok[0]; }
        if (d.extra && d.use) { for (var id in d.extra) { product.views.forEach(function (v) { d.extra[id][v.key] = d.extra[id][v.key] || []; }); } st.extra = d.extra; st.use = d.use; tidyDesigns(); }
        st.sizes = d.sizes || {}; st.names = d.names || st.names; st.notes = d.notes || ""; st.designName = d.designName || ""; st.email = d.email || ""; st.phone = d.phone || ""; st.whatsapp = d.whatsapp || ""; st.unlocked = !!d.unlocked;
        return true;
      } catch (e) { return false; }
    }

    /* ---------- item drawing ---------- */
    function textString(it) {
      if (it.nn === "name") return (st.names.rows[0] && st.names.rows[0].name) || "NAME";
      if (it.nn === "number") return (st.names.rows[0] && st.names.rows[0].number) || "00";
      return it.text || "";
    }
    function buildText(it, suffix) {
      var f = fontOf(it.font);
      var attrs = {
        "font-family": '"' + f.n + '", sans-serif', "font-weight": f.w, "font-size": it.size, fill: it.colour,
        "text-anchor": "middle", "letter-spacing": (it.spacing || 0) * it.size / 100,
        "xml:space": "preserve"
      };
      if (it.outline && it.outlineW > 0) { attrs.stroke = it.outline; attrs["stroke-width"] = it.outlineW * it.size / 100; attrs["stroke-linejoin"] = "round"; attrs["paint-order"] = "stroke"; }
      var str = textString(it), lines = str.split("\n");
      var t = s("text", attrs);
      if (it.arc && Math.abs(it.arc) > 1) {
        var one = lines.join(" ");
        var probe = s("text", attrs); probe.textContent = one; meas.appendChild(probe);
        var L = Math.max(10, probe.getComputedTextLength()); meas.removeChild(probe);
        var theta = Math.abs(it.arc) / 100 * (300 * Math.PI / 180);
        var r = L / theta, half = theta / 2, sx = r * Math.sin(half), dy = r - r * Math.cos(half), large = theta > Math.PI ? 1 : 0;
        var d = it.arc > 0
          ? "M" + (-sx) + " " + dy + " A" + r + " " + r + " 0 " + large + " 1 " + sx + " " + dy
          : "M" + (-sx) + " " + (-dy) + " A" + r + " " + r + " 0 " + large + " 0 " + sx + " " + (-dy);
        var id = "arc-" + it.id + (suffix || "");
        var tp = s("textPath", { href: "#" + id, startOffset: "50%" }); tp.textContent = one;
        t.appendChild(tp);
        return s("g", {}, [s("path", { id: id, d: d, fill: "none" }), t]);
      }
      var lh = it.size * 1.08, y0 = -((lines.length - 1) * lh) / 2 + it.size * 0.35;
      lines.forEach(function (ln, i) { var ts = s("tspan", { x: 0, y: y0 + i * lh }); ts.textContent = ln || " "; t.appendChild(ts); });
      return t;
    }
    function buildInner(it, suffix) {
      if (it.type === "text") return buildText(it, suffix);
      if (it.type === "image") return s("image", { href: it.src, x: -it.w / 2, y: -it.h / 2, width: it.w, height: it.h, preserveAspectRatio: "none" });
      var k = it.w / (clipart.viewBox || 256);
      return s("g", { transform: "translate(" + (-it.w / 2) + " " + (-it.h / 2) + ") scale(" + k + ")" }, [s("path", { d: it.d, fill: it.colour }), s("rect", { width: 256, height: 256, fill: "transparent" })]);
    }
    function itemTransform(it) { return "translate(" + it.x + " " + it.y + ") rotate(" + (it.rot || 0) + ") scale(" + (it.flipX ? -1 : 1) + " " + (it.flipY ? -1 : 1) + ")"; }
    function measure(it, node) {
      var inner = node.firstChild, bb = null;
      if (it.type === "text") { try { bb = inner.getBBox(); } catch (e) { bb = null; } }
      if (!bb || (!bb.width && !bb.height)) bb = { x: -(it.w || 100) / 2, y: -(it.h || 100) / 2, width: it.w || 100, height: it.h || 100 };
      it.bb = { x: it.flipX ? -(bb.x + bb.width) : bb.x, y: it.flipY ? -(bb.y + bb.height) : bb.y, w: bb.width, h: bb.height };
    }
    function corners(it) {
      var b = it.type === "text" ? (it.bb || { x: -50, y: -50, w: 100, h: 100 }) : { x: -it.w / 2, y: -it.h / 2, w: it.w, h: it.h };
      var a = (it.rot || 0) * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a);
      return [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]].map(function (p) { return [it.x + p[0] * c - p[1] * sn, it.y + p[0] * sn + p[1] * c]; });
    }
    function viewBounds(key, code) {
      var list = items(key, code); if (!list.length) return null;
      var g = geom(viewCfg(key), code), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, out = false;
      list.forEach(function (it) { corners(it).forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }); });
      if (x0 < -1 || y0 < -1 || x1 > g.W + 1 || y1 > g.H + 1) out = true;
      x0 = clamp(x0, 0, g.W); x1 = clamp(x1, 0, g.W); y0 = clamp(y0, 0, g.H); y1 = clamp(y1, 0, g.H);
      return { x: x0, y: y0, w: Math.max(0, x1 - x0), h: Math.max(0, y1 - y0), out: out };
    }
    function locationInfo(key, code) {
      var b = viewBounds(key, code); if (!b) return null;
      var v = viewCfg(key), tiers = pricing.methods[st.method].tiers;
      var t = P.tierForSize(pricing, st.method, b.w / U, b.h / U, v.maxTier) || tiers[tiers.length - 1];
      return { key: key, label: v.label, tier: t.key, tierLabel: t.label, size: t.size, wIn: b.w / U, hIn: b.h / U, out: b.out };
    }
    function locations(code) { return product.views.map(function (v) { return locationInfo(v.key, code); }).filter(Boolean); }

    /* ---------- stage ---------- */
    function clearNodes() { for (var k in nodes) { nodes[k].remove(); } nodes = {}; }
    function buildStage() {
      el.svg = s("svg", { class: "ls-svg", xmlns: NS });
      el.defs = el.svg.appendChild(s("defs"));
      el.clipRect = s("rect", { x: 0, y: 0 });
      el.defs.appendChild(s("clipPath", { id: "ls-clip" }, [el.clipRect]));
      /* the item sits on a white board with round corners, so the studio's pattern shows around it */
      el.boardRect = s("rect", {});
      el.defs.appendChild(s("clipPath", { id: "ls-board" }, [el.boardRect]));
      el.boardBg = el.svg.appendChild(s("rect", { class: "ls-board" }));
      el.board = el.svg.appendChild(s("g", { "clip-path": "url(#ls-board)" }));
      el.garment = el.board.appendChild(s("image", { class: "ls-garment", preserveAspectRatio: "xMidYMid slice" }));
      /* designs on the other print areas of the same side stay visible here, not editable */
      el.ghost = el.svg.appendChild(s("g", { class: "ls-ghost", "pointer-events": "none" }));
      el.area = el.svg.appendChild(s("g", { class: "ls-area" }));
      el.areaBox = el.area.appendChild(s("rect", { class: "ls-area-box", x: 0, y: 0, rx: 8 }));
      el.areaDead = el.area.appendChild(s("rect", { class: "ls-area-dead", x: 0, rx: 0, fill: "rgba(120,120,120,0.16)", "pointer-events": "none" }));
      el.guideV = el.area.appendChild(s("line", { class: "ls-guide" }));
      el.guideH = el.area.appendChild(s("line", { class: "ls-guide" }));
      el.layer = el.area.appendChild(s("g", { "clip-path": "url(#ls-clip)" }));
      el.over = el.svg.appendChild(s("g", { class: "ls-over" }));
      el.svg.addEventListener("pointerdown", onDown);
      el.svg.addEventListener("dblclick", function (e) { if (e.target.closest(".ls-it") && selected() && selected().type === "text" && !selected().nn) { openPanel("text"); var ta = root.querySelector(".ls-textarea"); if (ta) { ta.focus(); ta.select(); } } });
      return el.svg;
    }
    function renderStage() {
      var v = viewCfg(), g = geom(v), col = colourCfg();
      var vb = g.vb;
      if (st.zoom) { var pad = 0.16; vb = { x: g.ax - g.aw * pad, y: g.ay - g.ah * pad, w: g.aw * (1 + 2 * pad), h: g.ah * (1 + 2 * pad) }; }
      el.svg.setAttribute("viewBox", vb.x + " " + vb.y + " " + vb.w + " " + vb.h);
      [el.boardRect, el.boardBg].forEach(function (r) { r.setAttribute("x", vb.x); r.setAttribute("y", vb.y); r.setAttribute("width", vb.w); r.setAttribute("height", vb.h); r.setAttribute("rx", vb.w * 0.028); });
      var src = product.base + col.images[v.image];
      if (el.garment.getAttribute("href") !== src) { el.garment.setAttribute("href", src); el.svg.classList.remove("is-swapped"); void el.svg.getBoundingClientRect(); el.svg.classList.add("is-swapped"); }
      el.garment.setAttribute("width", IMG[0]); el.garment.setAttribute("height", imgH(v)); el.garment.setAttribute("preserveAspectRatio", "none");
      if (g.mirrorX != null) el.garment.setAttribute("transform", "translate(" + g.mirrorX + " 0) scale(-1 1)"); else el.garment.removeAttribute("transform");
      var tf = "translate(" + g.ax + " " + g.ay + ") scale(" + g.sx + " " + g.sy + ")";
      el.area.setAttribute("transform", tf); el.over.setAttribute("transform", tf);
      el.areaBox.setAttribute("width", g.W); el.areaBox.setAttribute("height", g.boxH);
      el.areaDead.setAttribute("y", g.H); el.areaDead.setAttribute("width", g.W); el.areaDead.setAttribute("height", Math.max(0, g.boxH - g.H));
      el.clipRect.setAttribute("width", g.W); el.clipRect.setAttribute("height", g.H);
      el.areaBox.classList.toggle("is-dark", !!col.dark);
      el.guideV.setAttribute("x1", g.W / 2); el.guideV.setAttribute("x2", g.W / 2); el.guideV.setAttribute("y1", 0); el.guideV.setAttribute("y2", g.H);
      el.guideH.setAttribute("x1", 0); el.guideH.setAttribute("x2", g.W); el.guideH.setAttribute("y1", g.H / 2); el.guideH.setAttribute("y2", g.H / 2);
      el.guideV.style.opacity = snapX ? 1 : 0; el.guideH.style.opacity = snapY ? 1 : 0;

      var list = items(), keep = {};
      list.forEach(function (it, i) {
        keep[it.id] = 1;
        var node = nodes[it.id];
        var sig = it.type === "text" ? [textString(it), it.font, it.size, it.colour, it.outline, it.outlineW, it.arc, it.spacing].join("|") : it.type === "image" ? it.w + "|" + it.h + "|" + it.src.length : it.w + "|" + it.colour;
        if (!node) { node = nodes[it.id] = s("g", { class: "ls-it", "data-id": it.id }); node._sig = null; }
        if (node._sig !== sig) { while (node.firstChild) node.removeChild(node.firstChild); node.appendChild(buildInner(it)); node._sig = sig; }
        node.setAttribute("transform", itemTransform(it));
        if (el.layer.children[i] !== node) el.layer.insertBefore(node, el.layer.children[i] || null);
        measure(it, node);
      });
      for (var id in nodes) if (!keep[id]) { nodes[id].remove(); delete nodes[id]; }
      renderGhost(v);
      renderOverlay();
      renderStatus();
    }
    /* draw the designs of the other areas on this side (Full front, Left chest, Right chest) so they do not vanish */
    var ghostSig = null;
    function renderGhost(v) {
      var others = groupViews(railKey(v.key)).filter(function (o) { return o.key !== v.key && items(o.key).length; });
      var sig = v.key + "|" + st.colour + "|" + others.map(function (o) {
        return o.key + ":" + items(o.key).map(function (it) { return [it.id, itemTransform(it), it.type === "text" ? [textString(it), it.font, it.size, it.colour, it.outline, it.outlineW, it.arc, it.spacing].join(",") : it.type === "image" ? it.w + "," + it.h + "," + it.src.length : it.w + "," + it.colour].join("~"); }).join(";");
      }).join("||");
      if (sig === ghostSig) return;
      ghostSig = sig;
      while (el.ghost.firstChild) el.ghost.removeChild(el.ghost.firstChild);
      others.forEach(function (o) {
        var g = geom(o), cid = "ls-gh-" + o.key;
        var layer = s("g", { "clip-path": "url(#" + cid + ")" });
        items(o.key).forEach(function (it) { layer.appendChild(s("g", { transform: itemTransform(it) }, [buildInner(it, "-gh" + o.key)])); });
        el.ghost.appendChild(s("defs", {}, [s("clipPath", { id: cid }, [s("rect", { x: 0, y: 0, width: g.W, height: g.H })])]));
        el.ghost.appendChild(s("g", { transform: "translate(" + g.ax + " " + g.ay + ") scale(" + g.sx + " " + g.sy + ")" }, [layer]));
      });
    }
    function pxPerUnit() { var r = el.svg.getBoundingClientRect(), vb = el.svg.viewBox.baseVal, g = geom(viewCfg()); return (r.width / (vb.width || 1)) * g.sx || 0.3; }
    function renderOverlay() {
      while (el.over.firstChild) el.over.removeChild(el.over.firstChild);
      syncTouch();
      var it = selected(); if (!it || !it.bb || st.step !== "design") return;
      var hr = isPhone() ? 11 : 7;
      var k = 1 / pxPerUnit(), b = it.bb, pad = 6 * k;
      var x = b.x - pad, y = b.y - pad, w = b.w + 2 * pad, hh = b.h + 2 * pad;
      var g = s("g", { transform: "translate(" + it.x + " " + it.y + ") rotate(" + (it.rot || 0) + ")" });
      g.appendChild(s("rect", { class: "ls-sel", x: x, y: y, width: w, height: hh, "stroke-width": 1.5 * k, "stroke-dasharray": 5 * k + " " + 4 * k }));
      if (!it.locked) {
        [[x, y], [x + w, y], [x + w, y + hh], [x, y + hh]].forEach(function (p, i) {
          g.appendChild(s("circle", { class: "ls-handle", "data-handle": "scale", cx: p[0], cy: p[1], r: hr * k, "stroke-width": 2 * k, style: "cursor:" + (i % 2 ? "nesw-resize" : "nwse-resize") }));
        });
        var ry = y - 28 * k;
        g.appendChild(s("line", { class: "ls-sel", x1: x + w / 2, y1: y, x2: x + w / 2, y2: ry, "stroke-width": 1.5 * k }));
        g.appendChild(s("circle", { class: "ls-handle ls-handle--rot", "data-handle": "rotate", cx: x + w / 2, cy: ry, r: (hr + 1) * k, "stroke-width": 2 * k }));
      }
      el.over.appendChild(g);
    }
    function schedule() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; renderStage(); syncPanelValues(); }); }

    /* ---------- pointer interaction ---------- */
    function localPoint(e) {
      var pt = el.svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      return pt.matrixTransform(el.area.getScreenCTM().inverse());
    }
    function onDown(e) {
      if (st.step !== "design") return;
      var handle = e.target.closest("[data-handle]"), itNode = e.target.closest(".ls-it"), p = localPoint(e), it;
      if (handle && (it = selected())) {
        drag = { mode: handle.getAttribute("data-handle"), it: it, p0: p, start: deepCopy(it), d0: Math.hypot(p.x - it.x, p.y - it.y) || 1, a0: Math.atan2(p.y - it.y, p.x - it.x) };
      } else if (itNode) {
        var id = itNode.getAttribute("data-id");
        if (st.sel !== id) {
          st.sel = id; it = selected();
          /* on a phone the sheet would cover half the item: pick it first, open its options with "Edit" */
          if (!isPhone() || root.classList.contains("has-panel")) openPanel(panelFor(it), true);
        }
        it = selected();
        if (!it.locked) drag = { mode: "move", it: it, p0: p, start: deepCopy(it) };
        renderOverlay();
      } else {
        if (st.sel) { st.sel = null; renderOverlay(); renderPanel(); }
        return;
      }
      e.preventDefault();
      el.svg.setPointerCapture(e.pointerId);
      el.svg.addEventListener("pointermove", onMove);
      el.svg.addEventListener("pointerup", onUp);
      el.svg.addEventListener("pointercancel", onUp);
    }
    function snapCentre(it, g) {
      var tol = 6 / pxPerUnit();
      var cx = it.x + (it.bb ? it.bb.x + it.bb.w / 2 : 0), cy = it.y + (it.bb ? it.bb.y + it.bb.h / 2 : 0);
      snapX = Math.abs(cx - g.W / 2) < tol && !(it.rot % 180); if (snapX) it.x += g.W / 2 - cx;
      snapY = Math.abs(cy - g.H / 2) < tol && !(it.rot % 180); if (snapY) it.y += g.H / 2 - cy;
      if (it.rot % 180) { snapX = Math.abs(it.x - g.W / 2) < tol; if (snapX) it.x = g.W / 2; snapY = false; }
    }

    /* ---------- phone controls: a size slider and a see-through move pad, so fingers stay off the design ---------- */
    function isPhone() { return window.matchMedia("(max-width: 900px), (pointer: coarse)").matches; }
    function panelFor(it) { return it.nn ? "names" : it.type === "text" ? "text" : it.type === "image" ? "upload" : "art"; }
    function sizeOf(it) { return it.type === "text" ? it.size : it.w; }
    function sizeRange(it) { var g = geom(viewCfg()); return it.type === "text" ? [14, Math.max(1200, it.size)] : [30, Math.max(g.W * 1.3, it.w)]; }
    function setSize(it, v) {
      var r = sizeRange(it); v = clamp(v, r[0], r[1]);
      if (it.type === "text") it.size = v; else { it.h = it.h * v / it.w; it.w = v; }
    }
    function buildTouch() {
      var padDrag = null;
      el.sizeIn = h("input", { type: "range", min: 0, max: 1000, step: 1, "aria-label": "Design size", oninput: function () {
        var it = selected(); if (!it || it.locked) return;
        var r = sizeRange(it); setSize(it, r[0] * Math.pow(r[1] / r[0], el.sizeIn.value / 1000)); schedule(); commitSoon();
      } });
      function bump(f) { return function () { var it = selected(); if (!it || it.locked) return; setSize(it, sizeOf(it) * f); renderStage(); commitSoon(); }; }
      el.sizeOut = h("output", { class: "t-num" });
      el.pad = h("div", { class: "ls-pad", role: "application", "aria-label": "Move pad: drag here to move the design" }, [h("span", { html: icon("move", 20) }), h("em", { text: "Drag to move" })]);
      el.pad.addEventListener("pointerdown", function (e) {
        var it = selected(); if (!it || it.locked) return;
        e.preventDefault(); el.pad.setPointerCapture(e.pointerId); el.pad.classList.add("is-on");
        padDrag = { x: e.clientX, y: e.clientY, sx: it.x, sy: it.y, k: 1 / pxPerUnit(), it: it };
      });
      el.pad.addEventListener("pointermove", function (e) {
        if (!padDrag) return; var it = padDrag.it;
        it.x = padDrag.sx + (e.clientX - padDrag.x) * padDrag.k; it.y = padDrag.sy + (e.clientY - padDrag.y) * padDrag.k;
        snapCentre(it, geom(viewCfg())); schedule();
      });
      function padUp(e) { if (!padDrag) return; padDrag = null; el.pad.classList.remove("is-on"); try { el.pad.releasePointerCapture(e.pointerId); } catch (x) { /* already released */ } snapX = snapY = false; renderStage(); commit(); }
      el.pad.addEventListener("pointerup", padUp); el.pad.addEventListener("pointercancel", padUp);
      el.touch = h("div", { class: "ls-touch" }, [
        h("div", { class: "ls-touch__left" }, [
          h("div", { class: "ls-touch__acts" }, [
            h("button", { class: "ls-touch__btn", html: icon("text", 16) + "<span>Edit</span>", onclick: function () { var it = selected(); if (it) openPanel(panelFor(it), true); } }),
            h("button", { class: "ls-touch__btn", text: "Centre", onclick: centerSel }),
            h("button", { class: "ls-touch__btn", "aria-label": "Delete", html: icon("close", 16), onclick: removeSel })
          ]),
          h("div", { class: "ls-touch__size" }, [
            h("button", { class: "ls-touch__step", "aria-label": "Smaller", text: "−", onclick: bump(1 / 1.06) }),
            h("label", {}, [h("span", {}, [h("b", { text: "Size" }), el.sizeOut]), el.sizeIn]),
            h("button", { class: "ls-touch__step", "aria-label": "Bigger", text: "+", onclick: bump(1.06) })
          ])
        ]),
        el.pad
      ]);
      return el.touch;
    }
    function syncTouch() {
      var it = selected(), on = !!it && st.step === "design";
      root.classList.toggle("has-sel", on);
      if (!on || !el.sizeIn) return;
      el.touch.classList.toggle("is-locked", !!it.locked);
      var r = sizeRange(it);
      if (document.activeElement !== el.sizeIn) el.sizeIn.value = Math.round(1000 * Math.log(sizeOf(it) / r[0]) / Math.log(r[1] / r[0]));
      el.sizeOut.textContent = it.bb ? inches(it.bb.w) + " in wide" : "";
    }
    function onMove(e) {
      if (!drag) return;
      var p = localPoint(e), it = drag.it, s0 = drag.start, g = geom(viewCfg());
      if (drag.mode === "move") {
        it.x = s0.x + (p.x - drag.p0.x); it.y = s0.y + (p.y - drag.p0.y);
        snapCentre(it, g);
      } else if (drag.mode === "scale") {
        var f = clamp(Math.hypot(p.x - it.x, p.y - it.y) / drag.d0, 0.05, 20);
        if (it.type === "text") it.size = clamp(s0.size * f, 12, 2400);
        else { var nw = clamp(s0.w * f, 20, 4000); it.h = s0.h * nw / s0.w; it.w = nw; }
      } else if (drag.mode === "rotate") {
        var a = s0.rot + (Math.atan2(p.y - it.y, p.x - it.x) - drag.a0) * 180 / Math.PI;
        a = ((a + 180) % 360 + 360) % 360 - 180;
        var near = Math.round(a / 45) * 45; if (Math.abs(a - near) < 4) a = near;
        it.rot = Math.round(a);
      }
      schedule();
    }
    function onUp(e) {
      el.svg.removeEventListener("pointermove", onMove); el.svg.removeEventListener("pointerup", onUp); el.svg.removeEventListener("pointercancel", onUp);
      try { el.svg.releasePointerCapture(e.pointerId); } catch (x) { /* already released */ }
      drag = null; snapX = snapY = false; renderStage(); commit();
    }
    function onKey(e) {
      if (st.step !== "design") return;
      var tag = (e.target.tagName || "").toLowerCase(), typing = tag === "input" || tag === "textarea" || tag === "select";
      var mod = e.ctrlKey || e.metaKey, key = e.key.toLowerCase();
      if (mod && key === "z" && !typing) { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
      if (mod && key === "y" && !typing) { e.preventDefault(); redo(); return; }
      var it = selected(); if (!it || typing) return;
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); removeSel(); }
      else if (mod && key === "d") { e.preventDefault(); duplicateSel(); }
      else if (e.key.indexOf("Arrow") === 0 && !it.locked) {
        e.preventDefault(); var step = e.shiftKey ? 25 : 5;
        if (e.key === "ArrowLeft") it.x -= step; if (e.key === "ArrowRight") it.x += step; if (e.key === "ArrowUp") it.y -= step; if (e.key === "ArrowDown") it.y += step;
        renderStage(); commitSoon();
      } else if (e.key === "Escape") { st.sel = null; renderOverlay(); renderPanel(); }
    }

    /* ---------- item actions ---------- */
    function addItem(it) {
      var g = geom(viewCfg());
      it.id = uid(); it.rot = it.rot || 0;
      if (it.x == null) it.x = g.W / 2;
      if (it.y == null) it.y = viewCfg().maxTier ? g.H / 2 : g.H * 0.3;
      items().push(it); st.sel = it.id;
      renderStage(); commit();
      var n = nodes[it.id]; if (n) { n.classList.add("is-new"); setTimeout(function () { n.classList.remove("is-new"); }, 400); }
      return it;
    }
    function addText(str, extra) {
      var g = geom(viewCfg());
      var it = { type: "text", text: str || "Your text", font: "Anton", size: Math.round(Math.min(g.W, g.H) * 0.13), colour: inkDefault(), outline: "", outlineW: 0, arc: 0, spacing: 0 };
      for (var k in extra || {}) it[k] = extra[k];
      ensureFont(it.font, function () { renderStage(); });
      return addItem(it);
    }
    function removeSel() {
      var it = selected(); if (!it) return;
      designFor()[st.view] = items().filter(function (x) { return x.id !== it.id; });
      st.sel = null; renderStage(); renderPanel(); commit();
    }
    function duplicateSel() {
      var it = selected(); if (!it || it.nn) return;
      var c = deepCopy(it); c.id = uid(); c.x += 40; c.y += 40; items().push(c); st.sel = c.id; renderStage(); renderPanel(); commit();
    }
    function layer(dir) {
      var it = selected(), l = items(), i = l.indexOf(it), j = i + dir; if (!it || j < 0 || j >= l.length) return;
      l.splice(i, 1); l.splice(j, 0, it); renderStage(); commit();
    }
    function centerSel() {
      var it = selected(); if (!it) return; var g = geom(viewCfg());
      it.x = g.W / 2 - (it.rot % 180 ? 0 : (it.bb ? it.bb.x + it.bb.w / 2 : 0)); renderStage(); commit();
    }
    function setProp(key, val, live) {
      var it = selected(); if (!it) return;
      it[key] = val; if (key === "font") ensureFont(val, function () { renderStage(); });
      renderStage(); live ? commitSoon() : commit();
    }

    /* ---------- panels ---------- */
    function openPanel(name, keepSel) {
      if (!keepSel && st.sel) {
        var it = selected();
        var fits = it && ((name === "text" && it.type === "text" && !it.nn) || (name === "upload" && it.type === "image") || (name === "art" && it.type === "art") || (name === "names" && it.nn));
        if (!fits) st.sel = null;
      }
      st.panel = name; renderPanel(); renderRail(); renderOverlay();
    }
    function panelHead(eyebrow, title) {
      return h("div", { class: "ls-panel__head" }, [h("div", {}, [h("div", { class: "t-eyebrow", text: eyebrow }), h("h2", { class: "t-h3", text: title })]), h("button", { class: "ls-iconbtn", "aria-label": "Close panel", html: icon("close", 20), onclick: function () { st.panel = null; renderPanel(); renderRail(); } })]);
    }
    function colourRow(current, onPick, withNone) {
      var row = h("div", { class: "ls-inks" });
      if (withNone) row.appendChild(h("button", { class: "ls-ink ls-ink--none" + (!current ? " is-on" : ""), title: "None", onclick: function () { onPick(""); } }));
      INKS.forEach(function (c) { row.appendChild(h("button", { class: "ls-ink" + (current && current.toLowerCase() === c ? " is-on" : ""), style: { "--c": c }, title: c, onclick: function () { onPick(c); } })); });
      var custom = h("label", { class: "ls-ink ls-ink--custom", title: "Any colour" }, [h("input", { type: "color", value: /^#[0-9a-f]{6}$/i.test(current || "") ? current : "#ff5a1f", oninput: function (e) { onPick(e.target.value, true); } })]);
      row.appendChild(custom);
      return row;
    }
    function slider(label, key, min, max, step, fmt) {
      var it = selected(), val = it[key] || 0;
      var out = h("output", { class: "t-num", text: fmt(val) });
      var input = h("input", { type: "range", class: "range", "data-key": key, min: min, max: max, step: step, value: val, oninput: function (e) { var v = parseFloat(e.target.value); out.textContent = fmt(v); fill(e.target); setProp(key, v, true); } });
      fill(input);
      return h("label", { class: "ls-slider" }, [h("span", { text: label }), input, out]);
    }
    function fill(input) { var mn = +input.min, mx = +input.max; input.style.setProperty("--fill", ((input.value - mn) / (mx - mn)) * 100 + "%"); }
    function syncPanelValues() {
      var it = selected(); if (!it || !el.panel) return;
      el.panel.querySelectorAll("input[type=range][data-key]").forEach(function (inp) {
        if (document.activeElement === inp) return;
        var key = inp.getAttribute("data-key"); inp.value = it[key] || 0; fill(inp);
        var out = inp.parentNode.querySelector("output"); if (out) out.textContent = key === "size" ? inches(it.size) + " in" : key === "rot" ? Math.round(it.rot) + "°" : Math.round(it[key] || 0);
      });
    }
    function actionBar(it) {
      function b(name, label, fn, on) { return h("button", { class: "ls-act" + (on ? " is-on" : ""), title: label, onclick: fn, html: icon(name, 18) + "<span>" + label + "</span>" }); }
      return h("div", { class: "ls-acts" }, [
        b("center", "Center", centerSel),
        b("up", "Forward", function () { layer(1); }),
        b("down", "Back", function () { layer(-1); }),
        b("flip", "Flip", function () { setProp("flipX", !it.flipX); }),
        it.nn ? null : b("copy", "Copy", duplicateSel),
        b("trash", "Delete", removeSel)
      ]);
    }

    function panelProduct() {
      var box = h("div", { class: "ls-panel__body" });
      var col = colourCfg();
      box.appendChild(h("div", { class: "ls-prod" }, [
        h("img", { src: product.base + (col.images.flat_front || col.images[product.views[0].image]), alt: "", width: 72, height: 108 }),
        h("div", {}, [h("div", { class: "t-micro t-muted", text: product.brand + " · " + product.sku }), h("div", { class: "ls-prod__title", text: product.title }), h("a", { class: "ls-link", href: opts.productUrl || "#", text: "Change product" })])
      ]));
      box.appendChild(h("div", { class: "ls-label", text: "Colour: " + col.name }));
      var grid = h("div", { class: "ls-swatches" });
      /* colours the other entries on this same design already use: one design, each colour once */
      var hereId = designId(st.colour), lockedHere = st.colours.filter(function (k) { return k !== st.colour && designId(k) === hereId; }).map(baseOf);
      designable.forEach(function (c) {
        var on = c.code === baseOf(st.colour), locked = !on && lockedHere.indexOf(c.code) >= 0;
        grid.appendChild(h("button", { class: "swatch" + (on ? " is-on" : "") + (locked ? " is-locked" : "") + (c.dark ? "" : " is-light"), style: { "--c": c.hex }, disabled: locked, title: locked ? c.name + " is already on this design" : c.name, "aria-label": locked ? c.name + ", already on this design" : c.name, onclick: function () {
          if (on || locked) return;
          var i = st.colours.indexOf(st.colour), old = st.colour;
          st.colours[i] = ""; var k = newKey(c.code); st.colours[i] = k;
          if (k !== old) { if (st.use[old]) { st.use[k] = st.use[old]; delete st.use[old]; } if (st.sizes[old]) { st.sizes[k] = st.sizes[old]; delete st.sizes[old]; } }
          showColour(k); retintForGarment(); hist[histAt] = snapshot(); renderAll(); persist();   // the studio's own recolouring is not a customer edit
        } }));
      });
      box.appendChild(grid);
      if (st.colours.length > 1) {
        box.appendChild(h("div", { class: "ls-label", text: "In this order" }));
        var chips = h("div", { class: "ls-chips" });
        st.colours.forEach(function (code) {
          var c = colourCfg(code);
          chips.appendChild(h("span", { class: "chip" + (code === st.colour ? " is-on" : "") }, [
            h("button", { class: "ls-chipbtn", onclick: function () { showColour(code); renderAll(); } }, [h("i", { class: "ls-dot", style: { "--c": c.hex } }), c.name + (designGroups().length > 1 ? " · " + designLabel(code) : "")]),
            h("button", { class: "ls-chipx", "aria-label": "Remove " + c.name, html: icon("close", 14), onclick: function () { st.colours = st.colours.filter(function (x) { return x !== code; }); delete st.sizes[code]; tidyDesigns(); showColour(st.colour === code ? st.colours[0] : st.colour); renderAll(); commit(); persist(); } })
          ]));
        });
        box.appendChild(chips);
        var groups = designGroups(), mine = groups.filter(function (g) { return g.colours.indexOf(st.colour) >= 0; })[0];
        box.appendChild(h("div", { class: "ls-designnote" }, [
          h("span", { class: "t-small", text: groups.length === 1 ? "One design on all " + st.colours.length + " colours." : mine.colours.length > 1 ? "Same design on " + colourNames(mine.colours) + "." : col.name + " has its own design." }),
          h("button", { class: "ls-link", text: "Change", onclick: function () { designChoice(st.colour, false); } })
        ]));
      }
      box.appendChild(h("button", { class: "btn btn--ghost btn--sm btn--block", html: icon("plus", 16) + "Add another colour or design", onclick: function () {
        designChoice(null, true);
      } }));

      box.appendChild(h("div", { class: "ls-label", text: "How we decorate it" }));
      var methods = h("div", { class: "ls-methods" });
      Object.keys(pricing.methods).forEach(function (key) {
        var m = pricing.methods[key], ok = product.methods.indexOf(key) >= 0;
        methods.appendChild(h("button", { class: "ls-method" + (st.method === key ? " is-on" : "") + (ok ? "" : " is-off"), disabled: !ok, onclick: function () { st.method = key; renderAll(); commit(); } }, [
          h("strong", { text: m.label }), h("span", { text: ok ? m.blurb : "Not offered on this item." })
        ]));
      });
      box.appendChild(methods);
      box.appendChild(h("p", { class: "t-micro t-muted", text: "Minimum " + product.min + " pieces. Need screen printing for a large run? Ask us for a quote." }));
      return [panelHead("Product", "Your item"), box];
    }

    function panelText() {
      var it = selected(); if (it && (it.type !== "text" || it.nn)) it = null;
      var box = h("div", { class: "ls-panel__body" });
      var ta = h("textarea", { class: "textarea ls-textarea", placeholder: "Type your text…", dir: "auto", value: it ? it.text : "", oninput: function (e) {
        var v = e.target.value;
        if (!selected() || selected().type !== "text" || selected().nn) { if (!v.trim()) return; addText(v); renderPanel(); var again = root.querySelector(".ls-textarea"); if (again) { again.focus(); again.setSelectionRange(v.length, v.length); } return; }
        selected().text = v; renderStage(); commitSoon();
      } });
      box.appendChild(ta);
      var kb = h("div", { class: "ls-kb" });
      var kbTabs = h("div", { class: "ls-kb__tabs" }, [h("span", { class: "t-micro t-muted", text: "On-screen keys:" })]);
      var keys = h("div", { class: "ls-kb__keys", hidden: true });
      Object.keys(KEYBOARDS).forEach(function (lang) {
        kbTabs.appendChild(h("button", { class: "chip", text: lang, onclick: function (e) {
          var open = keys.getAttribute("data-lang") === lang && !keys.hidden;
          kbTabs.querySelectorAll(".chip").forEach(function (c) { c.classList.remove("is-on"); });
          keys.hidden = open; if (open) return;
          e.currentTarget.classList.add("is-on"); keys.setAttribute("data-lang", lang); keys.innerHTML = "";
          KEYBOARDS[lang].concat(["␣", "⌫"]).forEach(function (ch) {
            keys.appendChild(h("button", { text: ch, onclick: function () {
              var a = ta.selectionStart, b = ta.selectionEnd, v = ta.value;
              if (ch === "⌫") { if (a === b && a > 0) a--; ta.value = v.slice(0, a) + v.slice(b); ta.setSelectionRange(a, a); }
              else { var c = ch === "␣" ? " " : ch; ta.value = v.slice(0, a) + c + v.slice(b); ta.setSelectionRange(a + c.length, a + c.length); }
              ta.dispatchEvent(new Event("input")); ta.focus();
            } }));
          });
        } }));
      });
      kb.appendChild(kbTabs); kb.appendChild(keys); box.appendChild(kb);
      if (!it) { box.appendChild(h("p", { class: "t-small t-muted", text: "Start typing and your text appears on the shirt. Drag it to move, pull a corner to resize." })); return [panelHead("Text", "Add text"), box]; }

      box.appendChild(actionBar(it));
      box.appendChild(h("div", { class: "ls-label", text: "Font" }));
      var cats = [], seen = {}; FONTS.forEach(function (f) { if (!seen[f.c]) { seen[f.c] = 1; cats.push(f.c); } });
      var cur = fontOf(it.font), activeCat = cur.c;
      var catRow = h("div", { class: "ls-chips ls-chips--scroll" }), fontList = h("div", { class: "ls-fonts" });
      function drawFonts() {
        catRow.innerHTML = ""; fontList.innerHTML = "";
        cats.forEach(function (c) { catRow.appendChild(h("button", { class: "chip" + (c === activeCat ? " is-on" : ""), text: c, onclick: function () { activeCat = c; drawFonts(); } })); });
        FONTS.filter(function (f) { return f.c === activeCat; }).forEach(function (f) {
          fontList.appendChild(h("button", { class: "ls-font" + (f.n === it.font ? " is-on" : ""), style: { "font-family": '"' + f.n + '"', "font-weight": f.w }, text: activeCat === "Hebrew" ? "שלום " + f.n : f.n, onclick: function () { setProp("font", f.n); drawFonts(); } }));
        });
      }
      drawFonts(); box.appendChild(catRow); box.appendChild(fontList);
      box.appendChild(h("div", { class: "ls-label", text: "Colour" }));
      box.appendChild(colourRow(it.colour, function (c, live) { setProp("colour", c, live); if (!live) renderPanel(); }));
      box.appendChild(h("div", { class: "ls-label", text: "Outline" }));
      box.appendChild(colourRow(it.outline, function (c, live) { var s0 = selected(); s0.outline = c; if (c && !s0.outlineW) s0.outlineW = 6; if (!c) s0.outlineW = 0; renderStage(); live ? commitSoon() : (commit(), renderPanel()); }, true));
      if (it.outline) box.appendChild(slider("Outline width", "outlineW", 1, 20, 1, function (v) { return Math.round(v); }));
      box.appendChild(slider("Size", "size", 12, Math.round(geom(viewCfg()).H * 0.8), 1, function (v) { return inches(v) + " in"; }));
      box.appendChild(slider("Arc", "arc", -100, 100, 1, function (v) { return Math.round(v); }));
      box.appendChild(slider("Rotate", "rot", -180, 180, 1, function (v) { return Math.round(v) + "°"; }));
      box.appendChild(slider("Spacing", "spacing", -10, 60, 1, function (v) { return Math.round(v); }));
      box.appendChild(h("button", { class: "btn btn--ghost btn--sm btn--block", html: icon("plus", 16) + "Add another text", onclick: function () { st.sel = null; addText("New text", { y: geom(viewCfg()).H * 0.5 }); renderPanel(); } }));
      return [panelHead("Text", "Edit your text"), box];
    }

    /* ---------- print-ready files (optional): AI, PDF, SVG or TIFF kept with the order, not drawn on the item ---------- */
    var printFiles = [], PRINT_EXT = /\.(ai|pdf|svg|tiff?)$/i, PRINT_MAX = 50 * 1024 * 1024, PRINT_COUNT = 5;
    function fileSize(n) { return n < 1024 * 1024 ? Math.max(1, Math.round(n / 1024)) + " KB" : (n / 1024 / 1024).toFixed(1) + " MB"; }
    function addPrintFile(file) {
      if (!PRINT_EXT.test(file.name)) { toast("Print files can be AI, PDF, SVG or TIFF."); return false; }
      if (file.size > PRINT_MAX) { toast("That file is over 50 MB. Email it to us instead and we will match it to your order."); return false; }
      if (printFiles.length >= PRINT_COUNT) { toast("You can add up to " + PRINT_COUNT + " files."); return false; }
      if (printFiles.some(function (f) { return f.name === file.name && f.size === file.size; })) { toast("That file is already added."); return false; }
      printFiles.push(file); toast("Added " + file.name + ". Our art team will use it for printing."); return true;
    }
    function printFilesBox(redraw) {
      var wrap = h("div", { class: "ls-pf" });
      var input = h("input", { type: "file", accept: ".ai,.pdf,.svg,.tif,.tiff,application/pdf,application/postscript,image/svg+xml,image/tiff", multiple: true, hidden: true, onchange: function (e) { Array.prototype.forEach.call(e.target.files, addPrintFile); e.target.value = ""; redraw(); } });
      wrap.appendChild(h("div", { class: "ls-pf__head" }, [h("strong", { text: "Original design file" }), h("span", { class: "tag", text: "Optional" })]));
      wrap.appendChild(h("p", { class: "t-small t-muted", text: "For the best print, share your original file if you have one: AI, PDF, SVG or TIFF. No file? No problem, we can work from what you add in the studio." }));
      if (printFiles.length) {
        var list = h("ul", { class: "ls-pf__list" });
        printFiles.forEach(function (f, i) {
          list.appendChild(h("li", { class: "ls-pf__file" }, [
            h("span", { class: "ls-pf__ext", text: (f.name.split(".").pop() || "").toUpperCase().slice(0, 4) }),
            h("span", { class: "ls-pf__name" }, [h("strong", { text: f.name }), h("span", { class: "t-micro t-muted t-num", text: fileSize(f.size) })]),
            h("button", { class: "ls-iconbtn", type: "button", title: "Remove this file", "aria-label": "Remove " + f.name, html: icon("close", 16), onclick: function () { printFiles.splice(i, 1); redraw(); } })
          ]));
        });
        wrap.appendChild(list);
      }
      var btn = h("button", { class: "btn btn--ghost btn--sm btn--block", type: "button", html: icon("upload", 16) + (printFiles.length ? "Add another file" : "Add AI, PDF, SVG or TIFF"), onclick: function () { input.click(); } });
      wrap.addEventListener("dragover", function (e) { e.preventDefault(); wrap.classList.add("is-over"); });
      wrap.addEventListener("dragleave", function () { wrap.classList.remove("is-over"); });
      wrap.addEventListener("drop", function (e) { e.preventDefault(); e.stopPropagation(); wrap.classList.remove("is-over"); Array.prototype.forEach.call(e.dataTransfer.files, addPrintFile); redraw(); });
      wrap.appendChild(btn); wrap.appendChild(input);
      return wrap;
    }

    function readFile(file) {
      if (/\.(ai|pdf|tiff?)$/i.test(file.name)) { if (addPrintFile(file)) renderPanel(); return; }
      if (!/^image\/(png|jpeg|svg\+xml|webp|gif)$/.test(file.type)) { toast("That file type can't be shown here. Use PNG, JPG or SVG, or email us the file."); return; }
      if (file.size > 12 * 1024 * 1024) { toast("That picture is over 12 MB. Try a smaller copy."); return; }
      var fr = new FileReader();
      fr.onload = function () {
        var img = new Image();
        img.onload = function () {
          var g = geom(viewCfg()), nw = img.naturalWidth || 600, nh = img.naturalHeight || 600;
          var w = Math.min(g.W * 0.7, g.H * 0.7 * nw / nh);
          addItem({ type: "image", src: fr.result, name: file.name, mime: file.type, natW: nw, natH: nh, w: w, h: w * nh / nw });
          openPanel("upload", true);
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    }
    function knockOutWhite(it) {
      var img = new Image();
      img.onload = function () {
        var c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
        var ctx = c.getContext("2d"); ctx.drawImage(img, 0, 0);
        var d = ctx.getImageData(0, 0, c.width, c.height), px = d.data;
        for (var i = 0; i < px.length; i += 4) { var m = Math.min(px[i], px[i + 1], px[i + 2]); if (m > 235) px[i + 3] = 0; else if (m > 205) px[i + 3] = Math.round(px[i + 3] * (235 - m) / 30); }
        ctx.putImageData(d, 0, 0); if (!it.orig) it.orig = it.src; it.src = c.toDataURL("image/png"); it.cut = true; renderStage(); renderPanel(); commit();
      };
      img.src = it.src;
    }
    function panelUpload() {
      var it = selected(); if (it && it.type !== "image") it = null;
      var box = h("div", { class: "ls-panel__body" });
      var input = h("input", { type: "file", accept: "image/png,image/jpeg,image/svg+xml,image/webp", hidden: true, onchange: function (e) { if (e.target.files[0]) readFile(e.target.files[0]); e.target.value = ""; } });
      var drop = h("button", { class: "ls-drop", onclick: function () { input.click(); } }, [h("span", { html: icon("upload", 28) }), h("strong", { text: "Upload your art" }), h("span", { class: "t-small t-muted", text: "PNG, JPG or SVG. Drop a file here or tap to choose." })]);
      drop.addEventListener("dragover", function (e) { e.preventDefault(); drop.classList.add("is-over"); });
      drop.addEventListener("dragleave", function () { drop.classList.remove("is-over"); });
      drop.addEventListener("drop", function (e) { e.preventDefault(); drop.classList.remove("is-over"); if (e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0]); });
      box.appendChild(drop); box.appendChild(input);
      if (it) {
        var dpi = Math.round(it.natW / (it.w / U));
        box.appendChild(h("div", { class: "ls-filecard" }, [h("img", { src: it.src, alt: "" }), h("div", {}, [h("div", { class: "ls-prod__title", text: it.name || "Your picture" }), h("div", { class: "t-micro t-muted", text: inches(it.w) + " × " + inches(it.h) + " in on the shirt" }), /svg/.test(it.src.slice(0, 30)) ? h("span", { class: "tag tag--good", text: "Vector: prints sharp at any size" }) : dpi < 120 ? h("div", { class: "ls-lownote", role: "status" }, [h("strong", { text: "Low resolution at this size" }), h("span", { text: "We will sharpen it for you. If we cannot, we will contact you to change the design." })]) : h("span", { class: "tag tag--good", text: "Sharp at this size" })])]));
        box.appendChild(actionBar(it));
        box.appendChild(slider("Rotate", "rot", -180, 180, 1, function (v) { return Math.round(v) + "°"; }));
        if (!it.cut && !/svg/.test(it.src.slice(0, 30))) box.appendChild(h("button", { class: "btn btn--ghost btn--sm btn--block", text: "Remove white background", onclick: function () { knockOutWhite(it); } }));
      }
      box.appendChild(printFilesBox(renderPanel));
      return [panelHead("Upload", it ? "Your picture" : "Add your art"), box];
    }

    function panelArt() {
      var it = selected(); if (it && it.type !== "art") it = null;
      var box = h("div", { class: "ls-panel__body" });
      if (it) {
        box.appendChild(actionBar(it));
        box.appendChild(h("div", { class: "ls-label", text: "Colour" }));
        box.appendChild(colourRow(it.colour, function (c, live) { setProp("colour", c, live); if (!live) renderPanel(); }));
        box.appendChild(slider("Rotate", "rot", -180, 180, 1, function (v) { return Math.round(v) + "°"; }));
        box.appendChild(h("hr", { class: "hairline" }));
      }
      var cat = panelArt.cat || (clipart.categories[0] || {}).category, q = panelArt.q || "";
      var search = h("input", { class: "input", type: "search", placeholder: "Search 200+ shapes and icons", value: q, oninput: function (e) { panelArt.q = e.target.value; draw(); } });
      var catRow = h("div", { class: "ls-chips ls-chips--scroll" }), grid = h("div", { class: "ls-artgrid" });
      function draw() {
        var query = (panelArt.q || "").trim().toLowerCase();
        catRow.innerHTML = ""; grid.innerHTML = "";
        clipart.categories.forEach(function (c) { catRow.appendChild(h("button", { class: "chip" + (!query && c.category === cat ? " is-on" : ""), text: c.category, onclick: function () { cat = panelArt.cat = c.category; panelArt.q = ""; search.value = ""; draw(); } })); });
        var list = [];
        clipart.categories.forEach(function (c) { c.items.forEach(function (a) { if (query ? a.name.indexOf(query) >= 0 : c.category === cat) list.push(a); }); });
        if (!list.length) grid.appendChild(h("p", { class: "t-small t-muted", text: "Nothing matches. Try another word, or upload your own art." }));
        list.slice(0, 120).forEach(function (a) {
          grid.appendChild(h("button", { class: "ls-artbtn", title: a.name, "aria-label": a.name, html: '<svg viewBox="0 0 256 256" width="36" height="36"><path d="' + a.d + '" fill="currentColor"/></svg>', onclick: function () {
            var g = geom(viewCfg()), w = Math.min(g.W, g.H) * 0.45;
            st.sel = null; addItem({ type: "art", d: a.d, name: a.name, colour: inkDefault() === "#ffffff" ? "#ffffff" : "#000000", w: w, h: w }); renderPanel();
          } }));
        });
      }
      draw(); box.appendChild(search); box.appendChild(catRow); box.appendChild(grid);
      return [panelHead("Art", it ? "Edit your art" : "Add art"), box];
    }

    function nnItems() { var out = { name: null, number: null }; product.views.forEach(function (v) { items(v.key).forEach(function (it) { if (it.nn) { out[it.nn] = it; out[it.nn + "View"] = v.key; } }); }); return out; }
    function setNN(part, on) {
      var cur = nnItems();
      if (on && !cur[part]) {
        var key = product.views.filter(function (v) { return v.key === "back"; })[0] ? "back" : product.views[0].key;
        st.view = key; var g = geom(viewCfg(key));
        addItem(part === "name"
          ? { type: "text", nn: "name", font: "Graduate", size: Math.round(Math.min(200, g.H * 0.14)), colour: inkDefault(), arc: 0, spacing: 4, outline: "", outlineW: 0, y: g.H * 0.12 }
          : { type: "text", nn: "number", font: "Graduate", size: Math.round(Math.min(800, g.H * 0.44)), colour: inkDefault(), arc: 0, spacing: 0, outline: "", outlineW: 0, y: g.H * 0.44 });
        ensureFont("Graduate", function () { renderStage(); });
      } else if (!on && cur[part]) {
        var vk = cur[part + "View"]; designFor()[vk] = items(vk).filter(function (x) { return x !== cur[part]; }); st.sel = null; commit();
      }
      st.names.on = !!(nnItems().name || nnItems().number);
      renderAll();
    }
    function panelNames() {
      var box = h("div", { class: "ls-panel__body" }), cur = nnItems();
      box.appendChild(h("p", { class: "t-small t-muted", text: "For team shirts: every piece gets its own name, number or both. We place them on the back; drag to move them." }));
      box.appendChild(h("div", { class: "ls-toggles" }, [
        h("label", { class: "ls-toggle" }, [h("input", { type: "checkbox", checked: !!cur.name, onchange: function (e) { setNN("name", e.target.checked); } }), h("span", { text: "Names" })]),
        h("label", { class: "ls-toggle" }, [h("input", { type: "checkbox", checked: !!cur.number, onchange: function (e) { setNN("number", e.target.checked); } }), h("span", { text: "Numbers" })])
      ]));
      if (!cur.name && !cur.number) return [panelHead("Names & numbers", "Personalise each piece"), box];
      var styleOf = cur.name || cur.number;
      box.appendChild(h("div", { class: "ls-label", text: "Colour" }));
      box.appendChild(colourRow(styleOf.colour, function (c) { if (cur.name) cur.name.colour = c; if (cur.number) cur.number.colour = c; renderStage(); commit(); renderPanel(); }));
      box.appendChild(h("div", { class: "ls-label", text: "Font" }));
      var fl = h("div", { class: "ls-fonts" });
      ["Graduate", "Staatliches", "Anton", "Bebas Neue", "Black Ops One", "Alfa Slab One"].forEach(function (n) {
        var f = fontOf(n);
        fl.appendChild(h("button", { class: "ls-font" + (styleOf.font === n ? " is-on" : ""), style: { "font-family": '"' + n + '"', "font-weight": f.w }, text: "RIVERA 21", onclick: function () { if (cur.name) cur.name.font = n; if (cur.number) cur.number.font = n; ensureFont(n, function () { renderStage(); }); renderStage(); commit(); renderPanel(); } }));
      });
      box.appendChild(fl);
      box.appendChild(h("div", { class: "ls-label", text: "Your list (" + st.names.rows.length + ")" }));
      var table = h("div", { class: "ls-nn" });
      st.names.rows.forEach(function (row, i) {
        table.appendChild(h("div", { class: "ls-nn__row" }, [
          cur.name ? h("input", { class: "input", placeholder: "Name", value: row.name, maxlength: 16, oninput: function (e) { row.name = e.target.value.toUpperCase(); e.target.value = row.name; if (i === 0) renderStage(); commitSoon(); } }) : null,
          cur.number ? h("input", { class: "input ls-nn__num", placeholder: "00", value: row.number, maxlength: 3, inputmode: "numeric", oninput: function (e) { row.number = e.target.value.replace(/\D/g, ""); e.target.value = row.number; if (i === 0) renderStage(); commitSoon(); } }) : null,
          h("select", { class: "select ls-nn__size", onchange: function (e) { row.size = e.target.value; commitSoon(); } }, [h("option", { value: "", text: "Size" })].concat(product.sizes.map(function (z) { var o = h("option", { value: z, text: z }); if (row.size === z) o.selected = true; return o; }))),
          h("button", { class: "ls-iconbtn", "aria-label": "Remove row", html: icon("close", 16), onclick: function () { st.names.rows.splice(i, 1); if (!st.names.rows.length) st.names.rows.push({ name: "", number: "", size: "" }); renderStage(); renderPanel(); commit(); } })
        ]));
      });
      box.appendChild(table);
      box.appendChild(h("button", { class: "btn btn--ghost btn--sm btn--block", html: icon("plus", 16) + "Add a row", onclick: function () { st.names.rows.push({ name: "", number: "", size: "" }); renderPanel(); var ins = el.panel.querySelectorAll(".ls-nn__row"); var last = ins[ins.length - 1]; if (last) last.querySelector("input").focus(); } }));
      box.appendChild(h("p", { class: "t-micro t-muted", text: "The first row shows on the preview. Sizes on this list are counted in the next step." }));
      return [panelHead("Names & numbers", "Personalise each piece"), box];
    }

    function renderPanel() {
      if (!el.panel) return;
      el.panel.innerHTML = "";
      root.classList.toggle("has-panel", !!st.panel && st.step === "design");
      if (!st.panel || st.step !== "design") return;
      var parts = st.panel === "product" ? panelProduct() : st.panel === "text" ? panelText() : st.panel === "upload" ? panelUpload() : st.panel === "art" ? panelArt() : panelNames();
      add(el.panel, parts);
      el.panel.classList.remove("is-in"); void el.panel.offsetWidth; el.panel.classList.add("is-in");
    }
    function renderRail() {
      el.rail.querySelectorAll("button").forEach(function (b) { b.classList.toggle("is-on", b.getAttribute("data-panel") === st.panel && st.step === "design"); });
    }
    /* Same design or its own? Asked when a colour is added, and again from "Change" under the colour list. */
    function designChoice(code, adding) {
      var c = adding ? null : colourCfg(code), groups = designGroups().map(function (g) { return { id: g.id, colours: g.colours.filter(function (x) { return x !== code; }) }; }).filter(function (g) { return g.colours.length; });
      var now = adding ? null : designId(code), alone = !adding && designGroups().filter(function (g) { return g.id === now; })[0].colours.length === 1;
      var modal = h("div", { class: "modal", onclick: function (e) { if (e.target === modal) modal.remove(); } });
      function pick(id) {
        modal.remove();
        var inGroup = id === "new" ? [] : st.colours.filter(function (k) { return k !== code && designId(k) === id; }).map(baseOf);
        if (adding) {
          var all = st.colours.map(baseOf), free = designable.filter(function (x) { return inGroup.indexOf(x.code) < 0; });
          if (!free.length) { toast("Every colour is already on this design."); return; }
          /* start on a colour not in the order yet when there is one; with a different design, any colour may be used again */
          code = newKey((free.filter(function (x) { return all.indexOf(x.code) < 0; })[0] || free[0]).code);
          st.colours.push(code);
        } else if (inGroup.indexOf(baseOf(code)) >= 0) { toast(c.name + " is already on that design."); return; }
        setDesign(code, id); showColour(code);
        if (id !== "new" && !adding) retintForGarment();
        renderAll(); scopeMute = true; commit(); scopeMute = false; persist();
        toast(id === "new" ? (adding ? "Pick any colour above, even one you already have. This design starts blank." : c.name + " now has its own blank design.") : (adding ? "Pick the colour above. Colours already on this design are locked." : c.name + " now carries the shared design."));
      }
      function option(id, title, note, g) {
        var b = h("button", { class: "ls-choice" + (id === now ? " is-on" : ""), type: "button", onclick: function () { if (id === now) { modal.remove(); return; } pick(id); } }, [
          h("span", { class: "ls-choice__pic" }, g ? [staticView(product.views[0].key, g.colours[0], "c" + g.id)] : [h("span", { class: "ls-choice__blank", html: icon("plus", 22) })]),
          h("span", { class: "ls-choice__txt" }, [h("strong", { text: title }), h("span", { class: "t-small t-muted", text: note })])
        ]);
        return b;
      }
      var kids = [
        h("div", { class: "t-eyebrow", text: adding ? "Adding a colour" : c.name }),
        h("h2", { class: "t-h2", text: adding ? "Same design, or a different one?" : "Which design goes on " + c.name + "?" }),
        h("p", { class: "t-small t-muted", text: adding ? "Choose what goes on the new colour. You can change this later." : alone ? "If you switch, the design made only for " + c.name + " is removed." : "You can change this at any time." })
      ];
      groups.forEach(function (g) {
        kids.push(option(g.id, groups.length === 1 && adding ? "Same design as my other colour" + (g.colours.length > 1 ? "s" : "") : "Same design as " + colourNames(g.colours), "One design, printed on " + (g.colours.length > 1 ? "all of them" : "both") + ". Edit it once and every colour updates." + (adding ? " Colours already on it are locked." : ""), g));
      });
      if (!alone) kids.push(option("new", "Different design for this colour", adding ? "A new blank design. You can put it on any colour, even one you already picked." : "Design this colour on its own, starting from a blank item.", null));
      else kids.push(option(now, c.name + " keeps its own design", "Leave it as it is.", { id: now, colours: [code] }));
      kids.push(h("button", { class: "btn btn--ghost btn--block", type: "button", text: "Cancel", onclick: function () { modal.remove(); } }));
      modal.appendChild(h("div", { class: "modal__box stack", role: "dialog", "aria-modal": "true" }, kids));
      document.body.appendChild(modal);
      var first = modal.querySelector(".ls-choice"); if (first) first.focus();
    }
    function retintForGarment() {
      // when the garment flips between light and dark, keep pure black/white art readable
      var want = inkDefault(), other = want === "#ffffff" ? "#000000" : "#ffffff";
      product.views.forEach(function (v) { items(v.key).forEach(function (it) { if (it.colour === other && (it.type === "text" || it.type === "art")) it.colour = want; }); });
    }


    /* ---------- editing a design that several colours share ---------- */
    /* The first time a shared design is changed we ask: all the colours, or only this one?
       The change is already on the shared design; "only this colour" moves it to a design of its own and puts the shared one back. */
    var scope = null;        // { id, colour, base } while we wait for the answer
    var scopeMute = false;   // true while the studio itself changes a design (adding a colour, recolouring for the shirt)
    var scopeAsked = {};     // design + colours -> true once the customer said "all colours"
    function scopeSig(g) { return g.id + "|" + g.colours.map(baseOf).sort().join(","); }
    function designIn(d, id) { return id === "main" ? d.items : (d.extra || {})[id]; }
    function hasInk(d) { for (var k in d) if (d[k] && d[k].length) return true; return false; }
    function scopeWatch(beforeSnap) {
      var id = designId(st.colour), g = designGroups().filter(function (x) { return x.id === id; })[0];
      if (!g || g.colours.length < 2) return;
      if (scope && scope.id === id) return;                 // already asked, still waiting
      if (scopeAsked[scopeSig(g)]) return;                  // they already said "all colours" for this group
      var prev = designIn(JSON.parse(beforeSnap), id), now = designFor(st.colour);
      if (!prev || !hasInk(prev) || JSON.stringify(prev) === JSON.stringify(now)) return;   // nothing to protect, or no change to the design itself
      scope = { id: id, colour: st.colour, base: prev };
    }
    function scopeAll() {
      if (!scope) return;
      var g = designGroups().filter(function (x) { return x.id === scope.id; })[0]; if (g) scopeAsked[scopeSig(g)] = true;
      scope = null; closeScopeModal(); toast("The change applies to every colour on this design.");
    }
    function scopeOnly() {
      if (!scope) return;
      var colour = scope.colour, id = scope.id, base = JSON.parse(JSON.stringify(scope.base)), mine = JSON.parse(JSON.stringify(designFor(colour)));
      if (id === "main") st.items = base; else st.extra[id] = base;       // the other colours go back to how it was
      var nid = "d" + uid(); st.extra[nid] = mine; st.use[colour] = nid;  // this colour keeps the change, as its own design
      tidyDesigns(); scope = null; closeScopeModal(); clearNodes(); renderAll(); commit(); persist();
      toast(colourCfg(colour).name + " now has its own design. The other colours keep the earlier one.");
    }
    /* a pop-up, not a banner: it has to be answered. It does not take the keyboard focus, so someone who is still typing is not cut off. */
    var scopeModal = null, scopeModalSig = "";
    function closeScopeModal() { if (scopeModal) { scopeModal.remove(); scopeModal = null; scopeModalSig = ""; } }
    function renderScope() {
      var g = scope && designGroups().filter(function (x) { return x.id === scope.id; })[0];
      if (scope && !g) scope = null;
      if (!scope || st.step !== "design") { closeScopeModal(); return; }
      var name = colourCfg(scope.colour).name, n = g.colours.length, sig = scope.id + "|" + scope.colour + "|" + g.colours.join(",");
      if (scopeModal && scopeModalSig === sig) return;
      closeScopeModal(); scopeModalSig = sig;
      scopeModal = h("div", { class: "modal ls-scope-modal" }, [h("div", { class: "modal__box stack", role: "alertdialog", "aria-modal": "true", "aria-label": "Change all colours or only " + name }, [
        h("div", { class: "t-eyebrow", text: "This design is on " + n + " colours" }),
        h("h2", { class: "t-h2", text: "Change all " + n + " colours, or only " + name + "?" }),
        h("p", { class: "t-small t-muted", text: "You changed a design that is on " + colourNames(g.colours) + "." }),
        h("button", { class: "ls-choice", type: "button", onclick: scopeAll }, [h("span", { class: "ls-choice__txt" }, [h("strong", { text: "All " + n + " colours" }), h("span", { class: "t-small t-muted", text: "The change goes on " + colourNames(g.colours) + "." })])]),
        h("button", { class: "ls-choice", type: "button", onclick: scopeOnly }, [h("span", { class: "ls-choice__txt" }, [h("strong", { text: "Only " + name }), h("span", { class: "t-small t-muted", text: name + " gets its own design with this change. The other colours keep the earlier one." })])])
      ])]);
      document.body.appendChild(scopeModal);
    }

    /* ---------- colour clash: a design that is hard to see on the shirt ---------- */
    function rgbOf(hex) { hex = String(hex || "").replace("#", ""); if (hex.length === 3) hex = hex.replace(/(.)/g, "$1$1"); var n = parseInt(hex, 16); if (isNaN(n) || hex.length !== 6) return null; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
    function lin(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
    function lumOf(c) { return 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]); }
    function contrastOf(a, b) { var x = lumOf(a), y = lumOf(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
    function labOf(c) {
      var r = lin(c[0]), g = lin(c[1]), b = lin(c[2]);
      var X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, Y = 0.2126 * r + 0.7152 * g + 0.0722 * b, Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
      function f(t) { return t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; }
      return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
    }
    /* two colours "clash" when they are nearly the same, or one is too faint on the other */
    function clashes(a, b) {
      /* "hard to see" only: the design is nearly the shirt colour, or has almost the same lightness as a shirt it is close to in colour.
         A different shade that still stands out (blue on aqua, red on pink) is fine and is left alone. */
      var A = labOf(a), B = labOf(b), de = Math.sqrt(Math.pow(A[0] - B[0], 2) + Math.pow(A[1] - B[1], 2) + Math.pow(A[2] - B[2], 2)), dl = Math.abs(A[0] - B[0]);
      var ca = Math.sqrt(A[1] * A[1] + A[2] * A[2]), cb = Math.sqrt(B[1] * B[1] + B[2] * B[2]), ct = contrastOf(a, b);
      if (de < 25) return true;                                                  // practically the same colour
      if (Math.max(ca, cb) < 25 && ct < 1.6) return true;                        // white, grey or black on white, grey or black
      if (lumOf(a) > 0.55 && lumOf(b) > 0.55 && ct < 1.5) return true;           // light on light (white on yellow, cream, pale blue)
      if (ct < 1.4 && de < 45) return true;                                      // same brightness and a close colour
      if (de < 38 && dl < 10) return true;                                       // close colour at the same lightness
      return false;
    }
    function colourWord(c) {
      var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, hue = 0, sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
      if (d) { if (mx === r) hue = ((g - b) / d) % 6; else if (mx === g) hue = (b - r) / d + 2; else hue = (r - g) / d + 4; hue *= 60; if (hue < 0) hue += 360; }
      if (l > 0.9 && sat < 0.3) return "white"; if (l < 0.12) return "black"; if (sat < 0.15) return l < 0.35 ? "dark grey" : l < 0.7 ? "grey" : "light grey";
      var n = hue < 15 || hue >= 345 ? "red" : hue < 40 ? "orange" : hue < 65 ? "yellow" : hue < 165 ? "green" : hue < 200 ? "teal" : hue < 255 ? "blue" : hue < 290 ? "purple" : "pink";
      if (n === "red" && l > 0.7) n = "pink"; if (n === "orange" && l < 0.3) n = "brown";
      return (l < 0.25 && n !== "brown" ? "dark " : l > 0.75 ? "light " : "") + n;
    }
    /* what we print it in instead: white or black, whichever shows on the shirt */
    function swapFor(shirt) {
      var w = contrastOf([255, 255, 255], shirt), b = contrastOf([0, 0, 0], shirt);
      return w >= 2.2 && b >= 2.2 ? "white or black" : w >= b ? "white" : "black";
    }
    /* Read an uploaded picture once: which colours are in it, ignoring transparent pixels and a plain
       background that touches the edge (white, black or any solid colour). */
    /* The swatch colours in the catalogue are only approximate (the Red swatch is maroon, the shirt in the photo is bright red),
       so the check uses the colour of the shirt as the customer sees it: the middle of the front photo. */
    var shirtCache = {};
    function shirtRgb(code) {
      var cc = colourCfg(code), key = baseOf(code), fb = cc && rgbOf(cc.hex);
      if (shirtCache[key]) return shirtCache[key].rgb || fb;
      var rec = shirtCache[key] = { rgb: null }, v = viewCfg("front") || product.views[0], src = cc && cc.images && cc.images[v.image];
      if (!src) return fb;
      var img = new Image();
      img.onload = function () {
        try {
          var nw = img.naturalWidth, nh = img.naturalHeight, sc = Math.min(1, 200 / nw), w = Math.max(1, Math.round(nw * sc)), hh = Math.max(1, Math.round(nh * sc));
          var c = document.createElement("canvas"); c.width = w; c.height = hh; var ctx = c.getContext("2d"); ctx.drawImage(img, 0, 0, w, hh);
          var a = ((v.byColour && v.byColour[key] && v.byColour[key].area) || v.area), x0 = Math.round((a.x + a.w * 0.2) / 100 * w), x1 = Math.round((a.x + a.w * 0.8) / 100 * w), y0 = Math.round((a.y + a.h * 0.2) / 100 * hh), y1 = Math.round((a.y + a.h * 0.8) / 100 * hh);
          var d = ctx.getImageData(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0)).data, ch = [[], [], []];
          for (var i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; ch[0].push(d[i]); ch[1].push(d[i + 1]); ch[2].push(d[i + 2]); }
          if (ch[0].length > 20) { rec.rgb = ch.map(function (arr) { arr.sort(function (p, q) { return p - q; }); return arr[arr.length >> 1]; }); cnoteSig = ""; renderColourNote(); }
        } catch (e) { /* keep the swatch colour */ }
      };
      img.src = product.base + src;
      return fb;
    }
    var inkCache = {};
    function inkKey(it) { return it.src.length + ":" + it.src.slice(-48); }
    function analyseImage(it) {
      var k = inkKey(it); if (inkCache[k]) return inkCache[k];
      var rec = inkCache[k] = { state: "wait" }, img = new Image();
      img.onload = function () {
        try {
          var nw = img.naturalWidth || 96, nh = img.naturalHeight || 96, sc = Math.min(1, 96 / Math.max(nw, nh)), w = Math.max(1, Math.round(nw * sc)), hh = Math.max(1, Math.round(nh * sc));
          var c = document.createElement("canvas"); c.width = w; c.height = hh; var ctx = c.getContext("2d"); ctx.drawImage(img, 0, 0, w, hh);
          var px = ctx.getImageData(0, 0, w, hh).data, N = w * hh, skip = new Uint8Array(N), i, x, y;
          for (i = 0; i < N; i++) if (px[i * 4 + 3] < 128) skip[i] = 1;
          /* a solid background: most of the edge is one colour */
          var edge = [], bins = {}, best = null;
          for (x = 0; x < w; x++) { edge.push(x); edge.push((hh - 1) * w + x); }
          for (y = 1; y < hh - 1; y++) { edge.push(y * w); edge.push(y * w + w - 1); }
          var solid = 0;
          edge.forEach(function (e) { if (skip[e]) return; solid++; var kk = (px[e * 4] >> 4) + "," + (px[e * 4 + 1] >> 4) + "," + (px[e * 4 + 2] >> 4); (bins[kk] = bins[kk] || { n: 0, r: 0, g: 0, b: 0 }); var q = bins[kk]; q.n++; q.r += px[e * 4]; q.g += px[e * 4 + 1]; q.b += px[e * 4 + 2]; if (!best || q.n > best.n) best = q; });
          var bg = null;
          var bc = best ? [best.r / best.n, best.g / best.n, best.b / best.n] : null;
          if (bc && solid >= edge.length * 0.5 && best.n >= solid * 0.6 && (Math.min(bc[0], bc[1], bc[2]) > 225 || Math.max(bc[0], bc[1], bc[2]) < 40)) {   // only a plain white or black background
            bg = bc;
            var stack = [], seen = new Uint8Array(N);
            var near = function (j) { return Math.abs(px[j * 4] - bg[0]) + Math.abs(px[j * 4 + 1] - bg[1]) + Math.abs(px[j * 4 + 2] - bg[2]) < 100; };
            edge.forEach(function (e) { if (!skip[e] && !seen[e] && near(e)) { seen[e] = 1; stack.push(e); } });
            while (stack.length) {
              var j = stack.pop(); skip[j] = 1; x = j % w; y = (j - x) / w;
              [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].forEach(function (p) { if (p[0] < 0 || p[1] < 0 || p[0] >= w || p[1] >= hh) return; var jj = p[1] * w + p[0]; if (!seen[jj] && !skip[jj] && near(jj)) { seen[jj] = 1; stack.push(jj); } });
            }
          }
          var tally = {}, total = 0;
          for (i = 0; i < N; i++) { if (skip[i]) continue; var kq = (px[i * 4] >> 4) + "," + (px[i * 4 + 1] >> 4) + "," + (px[i * 4 + 2] >> 4); var t = tally[kq] = tally[kq] || { n: 0, r: 0, g: 0, b: 0 }; t.n++; t.r += px[i * 4]; t.g += px[i * 4 + 1]; t.b += px[i * 4 + 2]; total++; }
          if (total < N * 0.01) {   // almost nothing left: the picture is one solid shape, keep every opaque pixel
            tally = {}; total = 0; bg = null;
            for (i = 0; i < N; i++) { if (px[i * 4 + 3] < 128) continue; var k2 = (px[i * 4] >> 4) + "," + (px[i * 4 + 1] >> 4) + "," + (px[i * 4 + 2] >> 4); var t2 = tally[k2] = tally[k2] || { n: 0, r: 0, g: 0, b: 0 }; t2.n++; t2.r += px[i * 4]; t2.g += px[i * 4 + 1]; t2.b += px[i * 4 + 2]; total++; }
          }
          rec.cols = []; for (var kk2 in tally) rec.cols.push({ n: tally[kk2].n, c: [tally[kk2].r / tally[kk2].n, tally[kk2].g / tally[kk2].n, tally[kk2].b / tally[kk2].n] });
          rec.total = total; rec.frac = total / N; rec.bg = bg; rec.state = "ready";
        } catch (e) { rec.state = "fail"; }
        renderColourNote();
      };
      img.onerror = function () { rec.state = "fail"; };
      img.src = it.src;
      return rec;
    }
    /* how much of the design (by area) is the shirt's colour, and what colour is it */
    function clashFor(shirt, list) {
      var ink = 0, bad = 0, seen = {};
      list.forEach(function (it) {
        var area, frac, share = 0, dom = null;
        if (it.type === "image") {
          var rec = analyseImage(it); if (rec.state !== "ready" || !rec.total) return;
          area = it.w * it.h; frac = rec.frac;
          var badN = 0, top = 0; rec.cols.forEach(function (q) { if (clashes(q.c, shirt)) { badN += q.n; if (q.n > top) { top = q.n; dom = q.c; } } });
          share = badN / rec.total;
        } else {
          var bb = it.type === "text" ? it.bb : null; area = bb ? bb.w * bb.h : it.w * it.h; if (!(area > 0)) area = (it.size || 100) * (it.size || 100); frac = 0.5;
          var c = rgbOf(it.colour); if (!c) return;
          var hidden = it.type === "text" && it.outline && it.outlineW > 0 && rgbOf(it.outline) && !clashes(rgbOf(it.outline), shirt);
          if (clashes(c, shirt) && !hidden) { share = 1; dom = c; }
        }
        ink += area * frac; bad += area * frac * share;
        if (share > 0 && dom) { var w = colourWord(dom); seen[w] = (seen[w] || 0) + area * frac * share; }
      });
      var word = null, m = 0; for (var w2 in seen) if (seen[w2] > m) { m = seen[w2]; word = w2; }
      return { share: ink ? bad / ink : 0, word: word };
    }
    var CLASH_AT = 0.4;     // "a major part of the design" starts at 40% of its ink
    function colourClashes(grp) {
      var g = grp || designGroups().filter(function (x) { return x.colours.indexOf(st.colour) >= 0; })[0]; if (!g) return [];
      var d = designFor(g.colours[0]), views = product.views.filter(function (v) { return (d[v.key] || []).length; }), out = [], done = {};
      if (!views.length) return [];
      g.colours.forEach(function (code) {
        var base = baseOf(code); if (done[base]) return; done[base] = 1;
        var cc = colourCfg(code), shirt = cc && shirtRgb(code); if (!shirt) return;
        /* each print location is judged on its own: a big front picture must not hide a black back print */
        views.forEach(function (v) {
          var r = clashFor(shirt, d[v.key]);
          if (r.share >= CLASH_AT && r.word) out.push({ code: base, name: cc.name, word: r.word, swap: swapFor(shirt), flex: !(Math.max(shirt[0], shirt[1], shirt[2]) - Math.min(shirt[0], shirt[1], shirt[2]) < 30 && (lumOf(shirt) > 0.6 || lumOf(shirt) < 0.05)), whole: r.share >= 0.85, where: views.length > 1 ? (v.areaLabel || v.label) : "", key: v.key });
        });
      });
      return out;
    }
    /* the note, in the studio and on the last step; withField adds a box that fills in the order notes */
    function showView(key) { if (st.view === key) return; st.view = key; st.sel = null; clearNodes(); renderAll(); }
    function colourNoteBox(list, withField) {
      var one = list.length === 1, first = list[0], anyFlex = list.some(function (c) { return c.flex; }), anyFixed = list.some(function (c) { return !c.flex; });
      var ask = withField ? "leave us a note." : st.step === "preview" ? "leave us a note in the Design step." : "leave us a note in the box below.";
      var own = "Want it printed exactly as it is? Just " + ask + (!withField && st.notes.trim() ? " We have your note and will read it before we print." : "");
      var tail = (anyFixed ? " We usually switch dark designs to white on dark shirts, and white designs to black on light shirts." : "") + (anyFlex ? " On colours other than white or black, our designer decides what shows best: white, black, or your design as it is." : "") + " " + own;
      var jump = function (c) { return withField && c.where && c.key !== st.view ? h("button", { type: "button", class: "ls-cnote__go", text: "Show the " + c.where.toLowerCase(), onclick: function () { showView(c.key); } }) : null; };
      var head;
      if (one) {
        var who = (first.where ? "Your " + first.where.toLowerCase() + " design" : "Your design") + (first.whole ? " is " : " is mostly ") + first.word;
        head = first.flex
          ? who + ", close to the colour of the " + first.name + " shirt, so it may be hard to see. Our designer will check it and may print it in white, in black, or leave it as it is, whichever shows best on this shirt. " + own
          : who + ", too close to the colour of the " + first.name + " shirt, so it would be hard to see. To keep it clear, we will print it in " + first.swap + "." + tail;
      } else head = "Some of your design is close to the shirt colour and may be hard to see. To keep it clear, we change or check its colour:";
      var box = h("div", { class: "ls-cnote", role: "status" }, [h("p", {}, [h("strong", { text: "Colour check: " }), head, one ? jump(first) : null])]);
      if (!one) { var ul = h("ul", {}); list.forEach(function (c) { ul.appendChild(h("li", {}, [(c.where ? c.where + ": " : "") + (c.whole ? "" : "mostly ") + c.word + " on " + c.name + (c.flex ? ", we may print it in white, black or as it is" : ", we print it in " + c.swap), jump(c)])); }); box.appendChild(ul); box.appendChild(h("p", { text: tail.trim() })); }
      if (withField) {
        var ok = h("span", { class: "ls-cnote__ok", text: st.notes.trim() ? "Thanks, we will read your note before we print." : "" });
        var ta = h("textarea", { class: "textarea", rows: 1, placeholder: "Your note, for example: print it exactly as I uploaded it", "aria-label": "Note for our art team", value: st.notes, oninput: function (e) { st.notes = e.target.value; ok.textContent = st.notes.trim() ? "Thanks, we will read your note before we print." : ""; persist(); } });
        box.appendChild(ta); box.appendChild(ok);
      }
      return box;
    }
    var cnoteSig = "";
    function renderColourNote() {
      if (!el.cnote) return;
      var list = st.step === "design" ? colourClashes() : [], sig = JSON.stringify(list) + "|" + st.view;
      el.cnote.hidden = !list.length;
      if (el.cnote.parentNode) el.cnote.parentNode.classList.toggle("has-cnote", !!list.length);
      if (sig === cnoteSig) return;
      cnoteSig = sig; el.cnote.innerHTML = "";
      if (list.length) el.cnote.appendChild(colourNoteBox(list, true));
    }

    /* ---------- status, thumbnails, chrome ---------- */
    function renderStatus() { renderStatusBar(); renderColourNote(); }
    function renderStatusBar() {
      if (!el.status) return;
      el.status.innerHTML = "";
      var locs = locations();
      /* the shirt in the studio is always a Large, so every size shown is measured on a Large */
      var sizeNote = h("span", { class: "ls-sizenote", title: "We adjust the print slightly for each size so every shirt looks consistent. You will see the exact print size for each size you order in the Preview step.", text: "You are designing on a size " + (refSize() === "L" ? "Large" : refSize()) + ", so the print sizes shown here are for a " + (refSize() === "L" ? "Large" : refSize()) + ". We adjust the print slightly for other sizes so every shirt looks consistent. You will see the exact size for each size you order in the Preview step." });
      if (!locs.length) { el.status.appendChild(h("span", { class: "t-muted", text: "Add text or art to start. The dashed box is the printable area." })); el.status.appendChild(sizeNote); return; }
      locs.forEach(function (l) {
        el.status.appendChild(h("button", { class: "ls-stat" + (l.key === st.view ? " is-on" : ""), onclick: function () { st.view = l.key; st.sel = null; clearNodes(); renderAll(); } }, [
          h("strong", { text: l.label }), h("span", { class: "t-num", text: l.wIn.toFixed(1) + " × " + l.hIn.toFixed(1) + " in" }), h("span", { class: "tag " + (l.out ? "tag--warn" : "tag--violet"), text: l.out ? "Outside the box is cut off" : l.tierLabel + " " + pricing.methods[st.method].label.toLowerCase() })
        ]));
      });
      el.status.appendChild(sizeNote);
    }
    function staticView(key, colourCode, suffix) {
      suffix = String(suffix || "").replace(/[^A-Za-z0-9_-]/g, "_");
      var v = viewCfg(key), g = geom(v, colourCode), col = colourCfg(colourCode), vb = g.vb;
      var svg = s("svg", { viewBox: vb.x + " " + vb.y + " " + vb.w + " " + vb.h, class: "ls-static", xmlns: NS });
      var cid = "c-" + key + "-" + (suffix || "");
      svg.appendChild(s("defs", {}, [s("clipPath", { id: cid }, [s("rect", { x: 0, y: 0, width: g.W, height: g.H })])]));
      var im = s("image", { href: product.base + col.images[v.image], width: IMG[0], height: imgH(v), preserveAspectRatio: "none" });
      if (g.mirrorX != null) im.setAttribute("transform", "translate(" + g.mirrorX + " 0) scale(-1 1)");
      svg.appendChild(im);
      var layer = s("g", { "clip-path": "url(#" + cid + ")" });
      items(key, colourCode).forEach(function (it) { layer.appendChild(s("g", { transform: itemTransform(it) }, [buildInner(it, "-" + (suffix || "s") + key)])); });
      svg.appendChild(s("g", { transform: "translate(" + g.ax + " " + g.ay + ") scale(" + g.sx + " " + g.sy + ")" }, [layer]));
      return svg;
    }
    /* a chest area belongs to the Front button in the side strip */
    function railKey(key) { var v = viewCfg(key); return (v && v.sub) || key; }
    function groupViews(key) { return product.views.filter(function (v) { return v.key === key || v.sub === key; }); }
    function renderViews() {
      el.views.innerHTML = "";
      product.views.filter(function (v) { return !v.sub; }).forEach(function (v) {
        var any = groupViews(v.key).some(function (g) { return items(g.key).length; });
        el.views.appendChild(h("button", { class: "ls-view" + (v.key === railKey(st.view) ? " is-on" : ""), onclick: function () { if (railKey(st.view) === v.key) return; st.view = v.key; st.sel = null; clearNodes(); renderAll(); } }, [
          staticView(v.key, st.colour, "t"), h("span", { text: v.label }), any ? h("i", { class: "ls-view__dot" }) : null
        ]));
      });
      renderAreas();
    }
    /* Left chest / Right chest / Full front buttons, shown while the Front is open */
    function renderAreas() {
      if (!el.areas) return;
      el.areas.innerHTML = "";
      var group = groupViews(railKey(st.view));
      el.areas.hidden = group.length < 2;
      if (el.areas.parentNode) el.areas.parentNode.classList.toggle("has-areas", group.length > 1);
      if (group.length < 2) return;
      var order = ["left_chest", "right_chest", "front"], list = order.map(function (k) { return viewCfg(k); }).filter(Boolean);
      list.forEach(function (v) {
        el.areas.appendChild(h("button", { type: "button", class: "ls-area-btn" + (v.key === st.view ? " is-on" : ""), onclick: function () { if (st.view === v.key) return; st.view = v.key; st.sel = null; clearNodes(); renderAll(); } }, [
          h("span", { text: v.areaLabel || v.label }), items(v.key).length ? h("i", { class: "ls-view__dot" }) : null
        ]));
      });
      var fullHas = items("front").length, chestHas = items("left_chest").length || items("right_chest").length, msg = "";
      if (fullHas && chestHas) msg = "Full front already covers the chest. Keep one or the other.";
      else if (fullHas && st.view !== "front") msg = "You have a design on the Full front, and it covers the chest. Pick one or the other.";
      else if (chestHas && st.view === "front") msg = "You have a chest design. A Full front design would print over it. Pick one or the other.";
      if (el.areas.parentNode) el.areas.parentNode.classList.toggle("has-warn", !!msg);
      if (msg) el.areas.appendChild(h("span", { class: "ls-area-note is-warn", role: "status", text: msg }));
    }
    function renderChrome() {
      el.undo.disabled = histAt <= 0; el.redo.disabled = histAt >= hist.length - 1;
      el.steps.querySelectorAll("button").forEach(function (b) { var k = b.getAttribute("data-step"); b.classList.toggle("is-on", k === st.step); b.classList.toggle("is-done", STEPS.indexOf(k) < STEPS.indexOf(st.step)); });
      var label = st.step === "design" ? "Next: sizes" : st.step === "quantity" ? "Preview my order" : st.step === "preview" ? "See my price" : "Add to cart";
      el.next.querySelector("span").textContent = label;
      root.setAttribute("data-step", st.step);
      renderViews(); renderScope();
    }
    function renderAll() {
      root.setAttribute("data-step", st.step);
      // the live stage is hidden on the other steps, and hidden text cannot be measured
      if (st.step === "design") renderStage();
      renderPanel(); renderRail(); renderChrome(); renderStepBody(); renderColourNote();
    }

    /* ---------- quantity + review ---------- */
    function totalQty() { var n = 0; st.colours.forEach(function (c) { var z = st.sizes[c] || {}; for (var k in z) n += parseInt(z[k], 10) || 0; }); return n; }
    function mergedSizes() { var out = {}; st.colours.forEach(function (c) { var z = st.sizes[c] || {}; for (var k in z) out[k] = (out[k] || 0) + (parseInt(z[k], 10) || 0); }); return out; }
    function sizesOf(codes) { var out = {}; codes.forEach(function (c) { var z = st.sizes[c] || {}; for (var k in z) out[k] = (out[k] || 0) + (parseInt(z[k], 10) || 0); }); return out; }
    /* One price for the whole order. Every design is priced by its own print locations; the bulk
       discount counts all the pieces in the order together. Setup is charged once for the order,
       not once per design: each print location is counted one time (the dearest, if they differ). */
    function quote() {
      var groups = designGroups(), all = totalQty();
      groups.forEach(function (g) { g.locations = locations(g.colours[0]); g.quote = P.quote(pricing, { blank: product.price, method: st.method, sizes: sizesOf(g.colours), upcharges: product.upcharges, locations: g.locations, min: product.min, discountQty: all }); });
      var q;
      if (groups.length === 1) q = groups[0].quote;
      else {
        var f = groups[0].quote, sum = function (k) { return P.round2(groups.reduce(function (n, g) { return n + g.quote[k]; }, 0)); };
        q = { qty: all, min: f.min, meetsMin: all >= f.min, method: f.method, blank: f.blank, discountPct: f.discountPct, unit: null, goods: sum("goods"), setup: sum("setup"), upcharge: sum("upcharge"), total: sum("total"), listTotal: sum("listTotal"), locations: [].concat.apply([], groups.map(function (g) { return g.quote.locations; })), addons: [], nextTier: f.nextTier ? { from: f.nextTier.from, pct: f.nextTier.pct, add: f.nextTier.add, unit: null } : null };
        var setupBy = {}; q.locations.forEach(function (l) { setupBy[l.key] = Math.max(setupBy[l.key] || 0, l.setup); });
        var once = 0, nSetup = 0; for (var sk in setupBy) { once += setupBy[sk]; nSetup++; }
        once = P.round2(once); q.total = P.round2(q.total - q.setup + once); q.listTotal = P.round2(q.listTotal - q.setup + once); q.setup = once; q.setupLocations = nSetup;
        q.saved = P.round2(q.listTotal - q.total); q.perPiece = all ? P.round2(q.total / all) : 0;
      }
      q.groups = groups;
      q.empty = groups.filter(function (g) { return !g.locations.length; });   // designs with nothing on them yet
      return q;
    }
    function designLabel(code) { var gs = designGroups(); for (var i = 0; i < gs.length; i++) if (gs[i].colours.indexOf(code) >= 0) return "Design " + (i + 1); return ""; }
    function ladder(q) {
      var wrap = h("div", { class: "ls-ladder" });
      pricing.discountTiers.forEach(function (t, i) {
        var nextFrom = (pricing.discountTiers[i + 1] || {}).from, on = q.qty >= t.from && (!nextFrom || q.qty < nextFrom);
        wrap.appendChild(h("div", { class: "ls-ladder__step" + (on ? " is-on" : "") + (q.qty >= t.from ? " is-reached" : "") }, [h("strong", { text: t.pct ? "-" + Math.round(t.pct) + "%" : "Base" }), h("span", { class: "t-num", text: t.from + (nextFrom ? "–" + (nextFrom - 1) : "+") })]));
      });
      return wrap;
    }
    function stepQuantity() {
      var wrap = h("div", { class: "ls-step" });
      wrap.appendChild(h("div", { class: "ls-step__head" }, [h("div", { class: "t-eyebrow", text: "Step 2 of 4" }), h("h2", { class: "t-h1", text: "How many do you need?" }), h("p", { class: "t-lead", text: "Enter a quantity for each size. The more you order, the lower the price per piece." })]));
      var grid = h("div", { class: "ls-step__grid" }), left = h("div", { class: "stack", style: { "--gap": "16px" } });
      var side = h("aside", { class: "ls-sum card" });
      function drawSide() {
        var q = quote(); side.innerHTML = "";
        add(side, [
          h("div", { class: "ls-sum__qty" }, [h("span", { class: "t-eyebrow", text: "Pieces" }), h("strong", { class: "t-num", text: q.qty })]),
          ladder(q),
          q.qty < product.min ? h("p", { class: "tag tag--warn", text: "Add " + (product.min - q.qty) + " more to reach the minimum of " + product.min }) :
            q.nextTier ? h("p", { class: "tag tag--accent", text: "Add " + q.nextTier.add + " more for " + Math.round(q.nextTier.pct) + "% off every piece" }) : h("p", { class: "tag tag--good", text: "You have our best bulk price" }),
          h("button", { class: "btn btn--accent btn--block btn--lg", disabled: q.qty < product.min, html: "<span>Preview my order</span>" + icon("arrow", 18), onclick: next }),
          h("p", { class: "t-micro t-muted", text: "Free design check on every order. Nothing is charged at this step." })
        ]);
      }
      st.colours.forEach(function (code) {
        var c = colourCfg(code); st.sizes[code] = st.sizes[code] || {};
        var card = h("div", { class: "ls-sizecard card" });
        card.appendChild(h("div", { class: "ls-sizecard__head" }, [h("div", { class: "ls-thumb" }, [staticView(product.views[0].key, code, "q" + code)]), h("div", {}, [h("div", { class: "ls-prod__title", text: product.title }), h("div", { class: "t-small t-muted" }, [h("i", { class: "ls-dot", style: { "--c": c.hex } }), " " + c.name + (designGroups().length > 1 ? " · " + designLabel(code) : "")])])]));
        var row = h("div", { class: "ls-sizes" });
        product.sizes.forEach(function (z) {
          row.appendChild(h("label", { class: "ls-size" }, [h("span", { text: z }), h("input", { class: "input t-num", type: "number", min: 0, max: 999, inputmode: "numeric", placeholder: "0", value: st.sizes[code][z] || "", oninput: function (e) { var n = clamp(parseInt(e.target.value, 10) || 0, 0, 999); if (n) st.sizes[code][z] = n; else delete st.sizes[code][z]; drawSide(); persist(); } }), h("em", { class: "t-micro t-num", text: product.upcharges[z] ? "+" + P.money(product.upcharges[z]) : "" })]));
        });
        card.appendChild(row); left.appendChild(card);
      });
      var listed = st.names.on ? st.names.rows.filter(function (r) { return r.size; }).length : 0;
      if (st.names.on) left.appendChild(h("p", { class: "t-small t-muted", text: "Your names list has " + st.names.rows.length + " row" + (st.names.rows.length === 1 ? "" : "s") + (listed ? ", " + listed + " with a size." : ".") + " Make sure the quantities above cover it." }));
      left.appendChild(h("button", { class: "btn btn--ghost btn--sm", html: icon("plus", 16) + "Add another colour or design", onclick: function () { st.step = "design"; st.panel = "product"; renderAll(); } }));
      drawSide(); grid.appendChild(left); grid.appendChild(side); wrap.appendChild(grid);
      return wrap;
    }
    /* The price lines of an order as [text, amount, class] rows: shown on the Price step and kept with the cart line. */
    function priceRows(q) {
      var out = [], many = q.groups.length > 1;
      function line(a, b, cls) { out.push([a, b, cls || ""]); }
      if (!many) {
        line(product.title + " × " + q.qty, P.money(q.blank) + " each");
        q.locations.forEach(function (l) { line(l.label + " · " + l.tierLabel.toLowerCase() + " (" + l.size.toLowerCase() + ")", "+" + P.money(l.price) + " each"); });
        if (q.discountPct) line("Bulk discount, " + q.qty + " pieces", "-" + q.discountPct + "%", "is-good");
        line("Price per piece", P.money(q.unit), "is-strong");
        line("Pieces", "× " + q.qty);
      } else {
        q.groups.forEach(function (g, gi) {
          line("Design " + (gi + 1) + " · " + colourNames(g.colours), "× " + g.quote.qty, "is-strong is-head");
          line(product.title, P.money(q.blank) + " each");
          g.quote.locations.forEach(function (l) { line(l.label + " · " + l.tierLabel.toLowerCase() + " (" + l.size.toLowerCase() + ")", "+" + P.money(l.price) + " each"); });
          line("Price per piece" + (q.discountPct ? " after discount" : ""), P.money(g.quote.unit));
        });
        if (q.discountPct) line("Bulk discount, " + q.qty + " pieces across all designs", "-" + q.discountPct + "%", "is-good");
        line("Pieces", "× " + q.qty, "is-strong");
      }
      var nSet = many ? q.setupLocations : q.locations.length;
      if (q.setup) line("One-time setup (" + nSet + " location" + (nSet === 1 ? "" : "s") + (many ? ", once for all designs" : "") + ")", P.money(q.setup));
      if (q.upcharge) line("Larger sizes", P.money(q.upcharge));
      return out;
    }
    function stepReview() {
      var q = quote(), wrap = h("div", { class: "ls-step" }), d = P.delivery(pricing);
      wrap.appendChild(h("div", { class: "ls-step__head" }, [h("div", { class: "t-eyebrow", text: "Step 4 of 4" }), h("h2", { class: "t-h1", text: st.designName ? "“" + st.designName + "” is ready" : "Your order" }), h("p", { class: "t-lead", text: "Check the preview and the price. We review every design by hand before it prints." })]));
      var grid = h("div", { class: "ls-step__grid" }), left = h("div", { class: "stack", style: { "--gap": "16px" } });
      var many = q.groups.length > 1;
      q.groups.forEach(function (g, gi) {
        var code = many ? g.colours[0] : st.colour, mocks = h("div", { class: "ls-mocks" }), shown = g.locations.length ? g.locations.map(function (l) { return l.key; }) : [product.views[0].key];
        if (many) left.appendChild(h("div", { class: "ls-designhead" }, [h("strong", { text: "Design " + (gi + 1) }), h("span", { class: "t-small t-muted", text: "on " + colourNames(g.colours) })]));
        shown.forEach(function (key) { var l = locationInfo(key, code); mocks.appendChild(h("figure", { class: "ls-mock card" }, [staticView(key, code, "r" + gi), h("figcaption", {}, [h("strong", { text: viewCfg(key).label }), l ? h("span", { class: "t-small t-muted t-num", text: l.wIn.toFixed(1) + " × " + l.hIn.toFixed(1) + " in · " + l.tierLabel }) : null])])); });
        left.appendChild(mocks);
      });
      var clashList = colourClashes(); if (clashList.length) left.appendChild(colourNoteBox(clashList, false));
      left.appendChild(h("label", { class: "field" }, [h("span", { text: "Notes for our art team (optional)" }), h("textarea", { class: "textarea", placeholder: "Example: match the blue to our logo, keep the text 3 inches below the collar.", value: st.notes, oninput: function (e) { st.notes = e.target.value; persist(); } })]));
      left.appendChild(h("div", { class: "card ls-pf-card" }, [printFilesBox(renderStepBody)]));
      var rows = h("div", { class: "ls-lines" });
      priceRows(q).forEach(function (r) { rows.appendChild(h("div", { class: "ls-line " + (r[2] || "") }, [h("span", { text: r[0] }), h("span", { class: "t-num", text: r[1] })])); });
      var side = h("aside", { class: "ls-sum card" }, [
        h("div", { class: "ls-price" }, [h("span", { class: "t-eyebrow", text: "Total" }), h("strong", { class: "t-num", text: P.money(q.total) }), h("span", { class: "t-small t-muted t-num", text: P.money(q.perPiece) + (many ? " per piece on average, all in" : " per piece, all in") })]),
        q.saved > 0 ? h("p", { class: "tag tag--good", text: "You save " + P.money(q.saved) + " with the bulk discount" }) : null,
        rows,
        h("div", { class: "ls-deliver" }, [h("strong", { text: "Free standard delivery" }), h("span", { class: "t-num", text: "Arrives " + P.shortDate(d.earliest) + " – " + P.shortDate(d.latest) })]),
        h("button", { class: "btn btn--accent btn--block btn--lg", disabled: !q.meetsMin || !!q.empty.length, html: "<span>Add to cart</span>" + icon("arrow", 18), onclick: addToCart }),
        q.empty.length ? h("p", { class: "tag tag--warn", text: many ? "The design for " + colourNames(q.empty[0].colours) + " is empty. Go back and add text or art." : "Your design is empty. Go back and add text or art." }) : null,
        h("button", { class: "btn btn--ghost btn--block", text: "Email me this quote", onclick: function () { toast(st.email ? "We'll send this quote to " + st.email + " once the store is connected." : "Save your design first so we know where to send it."); } }),
        q.nextTier ? h("p", { class: "t-micro t-muted", text: "Tip: " + q.nextTier.add + " more pieces " + (q.nextTier.unit == null ? "takes " + Math.round(q.nextTier.pct) + "% off every piece." : "brings the price to " + P.money(q.nextTier.unit) + " each.") }) : null
      ]);
      grid.appendChild(left); grid.appendChild(side); wrap.appendChild(grid);
      return wrap;
    }
    /* ---------- preview: the whole order on one page, printable as a PDF ---------- */
    function describeItem(it) {
      if (it.type === "text") return (it.nn ? (it.nn === "name" ? "Names (one per piece)" : "Numbers (one per piece)") : "Text: “" + String(it.text || "").replace(/\n/g, " / ") + "”") + (it.font ? " · " + it.font : "");
      if (it.type === "art") return "Art" + (it.name ? ": " + it.name : " from our library");
      return "Your picture" + (it.name ? ": " + it.name : "");
    }
    /* How much bigger or smaller the print is on each garment size, as the maker's chest width for that size
       divided by the chest width of the Large (the size the studio shows). 1 = same as designed. */
    function sizeChart() { return product.sizeChart && product.sizeChart.chest ? product.sizeChart : null; }
    function refSize() { var c = sizeChart(); return c ? c.ref : "L"; }
    function printScale(size) {
      var c = sizeChart(); if (!c || !c.chest[size] || !c.chest[c.ref]) return 1;
      return c.chest[size] / c.chest[c.ref];
    }
    function sizeText(w, hh) { return w.toFixed(1) + " × " + hh.toFixed(1) + " in"; }
    /* A small table: for each garment size that was ordered and each print position, the print area and the design
       worked out from the Large. The design keeps its place and its share of the print area on every size. */
    function sizePrintTable(g, z) {
      var sizes = product.sizes.filter(function (s) { return (parseInt(z[s], 10) || 0) > 0; });
      if (!sizes.length || !g.locations.length) return null;
      var cols = "70px repeat(" + g.locations.length + ", minmax(0, 1fr))", box = h("div", { class: "ls-prev__locs" });
      box.appendChild(h("div", { class: "ls-prev__row is-head", style: { gridTemplateColumns: cols } }, [h("span", { text: "Size" })].concat(g.locations.map(function (l) { return h("span", { text: l.label }); }))));
      sizes.forEach(function (s) {
        var k = printScale(s);
        box.appendChild(h("div", { class: "ls-prev__row", style: { gridTemplateColumns: cols } }, [h("strong", { text: s })].concat(g.locations.map(function (l) {
          var a = (viewCfg(l.key) || {}).area, kids = [h("span", { class: "t-num", text: "Design " + sizeText(l.wIn * k, l.hIn * k) })];
          if (a && a.widthIn) kids.push(h("small", { class: "t-muted", text: "Print area " + sizeText(a.widthIn * k, (a.maxHeightIn || a.heightIn) * k) }));
          return h("span", { class: "ls-prev__cell" }, kids);
        }))));
      });
      return h("div", { class: "ls-prev__sizeprint" }, [h("div", { class: "t-eyebrow", text: "Print size on each garment size" }),
        h("p", { class: "t-muted ls-prev__sizehelp", text: "Worked out from your design on the " + (refSize() === "L" ? "Large" : refSize()) + ", using each size's chest width. Your design keeps the same place and the same share of the print area on every size." }), box]);
    }
    /* The preview as one HTML file the customer keeps: pictures are packed inside it, so it opens anywhere. */
    var PREVIEW_CSS = "*{box-sizing:border-box}body{margin:0;padding:32px 20px 48px;background:#f4f1ea;color:#111;font:15px/1.5 'Instrument Sans',system-ui,-apple-system,'Segoe UI',Arial,sans-serif}" +
      ".page{max-width:860px;margin:0 auto;padding:36px 40px;background:#fff;border:1.5px solid #111;border-radius:18px}" +
      ".ls-prev>*{margin:0 0 28px}.ls-prev>*:last-child{margin-bottom:0}" +
      ".ls-prev__printhead{display:flex;justify-content:space-between;align-items:baseline;gap:16px;padding-bottom:12px;margin-bottom:24px;border-bottom:2px solid #111;font-size:14px}.ls-prev__printhead strong{font-size:24px}" +
      "h2,h3{font-family:'Bricolage Grotesque','Instrument Sans',system-ui,sans-serif;margin:0;line-height:1.1}h2{font-size:34px}h3{font-size:20px}" +
      ".t-muted{color:#6b6b6b}.t-micro{font-size:12px}.t-small{font-size:13px}.t-num{font-variant-numeric:tabular-nums}" +
      ".ls-facts{display:grid;grid-template-columns:repeat(3,1fr);gap:16px 28px;padding:20px 22px;border:1.5px solid #111;border-radius:14px}.ls-fact{display:grid;gap:2px}" +
      ".ls-prev__design{padding-top:22px;border-top:2px solid #111}.ls-prev__design>*{margin:0 0 20px}.ls-prev__design>*:last-child{margin-bottom:0}.ls-prev__design>h3{margin-bottom:10px}" +
      ".ls-designhead{display:flex;align-items:baseline;gap:8px}" +
      ".ls-prev__locs{border:1.5px solid #111;border-radius:12px;overflow:hidden}.ls-prev__row{display:grid;grid-template-columns:110px 120px 210px 1fr;gap:14px;padding:10px 14px;font-size:14px;border-top:1px solid #d9d5cc}.ls-prev__row.is-3{grid-template-columns:2fr 1fr 1fr}.ls-prev__row.is-head{border-top:0;background:#f4f1ea;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.04em}" +
      ".ls-prev__sizeprint{display:grid;gap:8px;margin-top:-6px}.ls-prev__sizeprint .t-eyebrow{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#6b6b6b}" +
      ".ls-prev__colour{display:grid;grid-template-columns:210px 1fr;grid-template-rows:auto 1fr;column-gap:28px;row-gap:12px;padding-top:20px;border-top:1px dashed #bdb8ad}" +
      ".ls-prev__colourhead{grid-column:1;display:flex;align-items:center;gap:8px;font-size:17px}.ls-dot{display:inline-block;width:13px;height:13px;border-radius:50%;background:var(--c);border:1px solid #111}" +
      ".ls-prev__sizes{grid-column:1;display:flex;flex-wrap:wrap;align-content:start;gap:8px}.ls-prev__size{display:inline-flex;gap:6px;padding:4px 12px;border:1.5px solid #111;border-radius:999px;font-size:14px}" +
      ".ls-mocks{grid-column:2;grid-row:1/span 2;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}.ls-mock{margin:0;padding:8px;border:1.5px solid #111;border-radius:12px}.ls-mock svg{display:block;width:100%;height:auto}.ls-mock figcaption{padding:8px 4px 2px;font-size:13px}" +
      ".tag{display:inline-block;padding:4px 10px;border-radius:999px;background:#fff1cc;font-size:13px}.ls-prev__foot{padding-top:16px;border-top:1px solid #bdb8ad}" +
      ".contact{display:grid;grid-template-columns:132px 1fr;gap:28px;align-items:center;padding:22px;border:1.5px solid #111;border-radius:14px;background:#f4f1ea}.contact__qr{display:grid;gap:6px;justify-items:center;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.04em}.contact__qr svg{display:block;width:132px;height:132px;border-radius:8px}" +
      ".contact h3{margin-bottom:12px}.contact__list{display:grid;grid-template-columns:1fr 1fr;gap:10px 28px;margin:0}.contact__list div{display:grid;gap:1px}.contact__list dt{font-size:12px;color:#6b6b6b}.contact__list dd{margin:0;font-weight:700;word-break:break-word}.contact a{color:inherit}" +
      "@media(max-width:700px){.contact{grid-template-columns:1fr;justify-items:start}.contact__list{grid-template-columns:1fr}.page{padding:22px 18px}.ls-facts{grid-template-columns:1fr 1fr}.ls-prev__row,.ls-prev__row.is-3{grid-template-columns:1fr 1fr}.ls-prev__row.is-head{display:none}.ls-prev__colour{grid-template-columns:1fr}.ls-mocks{grid-column:1;grid-row:auto}}" +
      "@media print{body{padding:0;background:#fff}.page{border:0;padding:0;max-width:none}.ls-prev__colour,.ls-prev__locs,.ls-facts,.ls-mock,.contact{break-inside:avoid}}";
    /* the shop's own details, closing the downloaded preview: QR code to the website, phone, WhatsApp, email, social names */
    function contactBlock(qrSvg) {
      var B = opts.brand || {}, esc = function (t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); };
      function row(label, text, href) { return text ? "<div><dt>" + esc(label) + "</dt><dd>" + (href ? '<a href="' + esc(href) + '">' + esc(text) + "</a>" : esc(text)) + "</dd></div>" : ""; }
      var rows = row("Website", B.website, B.websiteUrl) + row("Phone", B.phone, B.tel ? "tel:" + B.tel : "") + row("WhatsApp", B.whatsappShown || (B.whatsapp ? "+" + B.whatsapp : ""), B.whatsapp ? "https://wa.me/" + B.whatsapp : "") + row("Email", B.email, B.email ? "mailto:" + B.email : "");
      (B.social || []).forEach(function (x) { rows += row(x.name, x.handle, x.url); });
      if (!rows) return "";
      return '<section class="contact">' + (qrSvg ? '<div class="contact__qr">' + qrSvg + "<span>Scan for our website</span></div>" : "<div></div>") + "<div><h3>Questions about this order? Talk to " + esc(B.name || "us") + '</h3><dl class="contact__list">' + rows + "</dl></div></section>";
    }
    function asDataUrl(url) {
      return fetch(url).then(function (r) { return r.blob(); }).then(function (b) { return new Promise(function (ok) { var fr = new FileReader(); fr.onload = function () { ok(fr.result); }; fr.onerror = function () { ok(url); }; fr.readAsDataURL(b); }); }).catch(function () { return url; });
    }
    /* The preview as one standalone HTML text (and a file name). Built from the Preview step; with no step on
       screen, from a fresh copy of it. Used by the Download button and kept with every cart line. */
    /* In the downloaded preview, a click on any item picture opens it large; a second click zooms in further. */
    var ZOOM_SNIPPET = "<style>.ls-mock{cursor:zoom-in}.zoomhint{margin:0 0 14px;font-size:13px;color:#6b6b6b}" +
      ".zb{position:fixed;inset:0;z-index:9999;display:none;background:rgba(14,14,16,.82);overflow:auto;padding:56px 16px 24px;-webkit-overflow-scrolling:touch}.zb.on{display:block}" +
      ".zb__in{margin:0 auto;width:min(92vw,82vh);max-width:none;background:#fff;border:1.5px solid #111;border-radius:16px;padding:12px;cursor:zoom-in}.zb__in.big{width:min(220vw,2000px);cursor:zoom-out}.zb__in svg{display:block;width:100%;height:auto}" +
      ".zb__cap{margin:10px 4px 2px;font:600 14px/1.3 system-ui,sans-serif}.zb__x{position:fixed;top:12px;right:14px;z-index:10000;width:40px;height:40px;border:1.5px solid #111;border-radius:50%;background:#fff;font:600 20px/1 system-ui,sans-serif;cursor:pointer}" +
      "@media print{.zb,.zb__x,.zoomhint{display:none!important}.ls-mock{cursor:auto}}</style>" +
      "<div class=zb id=zb><button class=zb__x type=button aria-label=Close>&times;</button><div class=zb__in id=zbin></div></div><script>(function(){var zb=document.getElementById('zb'),zi=document.getElementById('zbin');" +
      "function close(){zb.classList.remove('on');zi.classList.remove('big');zi.innerHTML='';document.body.style.overflow=''}" +
      "function open(f){var s=f.querySelector('svg');if(!s)return;zi.innerHTML='';zi.appendChild(s.cloneNode(true));var c=f.querySelector('figcaption');if(c){var d=document.createElement('div');d.className='zb__cap';d.textContent=c.textContent;zi.appendChild(d)}zb.classList.add('on');zb.scrollTop=0;document.body.style.overflow='hidden'}" +
      "[].forEach.call(document.querySelectorAll('.ls-mock'),function(f){f.setAttribute('tabindex','0');f.setAttribute('role','button');f.setAttribute('aria-label','Zoom in on this picture');f.addEventListener('click',function(){open(f)});f.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(f)}})});" +
      "zi.addEventListener('click',function(e){e.stopPropagation();zi.classList.toggle('big')});zb.addEventListener('click',close);zb.querySelector('.zb__x').addEventListener('click',function(e){e.stopPropagation();close()});document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});" +
      "var first=document.querySelector('.ls-mocks');if(first){var p=document.createElement('p');p.className='zoomhint';p.textContent='Click any item picture to see it close up.';first.parentNode.insertBefore(p,first.parentNode.querySelector('.ls-prev__colour')||first)}})();<\/script>";
    function previewHtml(srcNode) {
      var node = (srcNode || stepPreview()).cloneNode(true);
      node.querySelectorAll(".ls-prev__actions, .t-eyebrow, .t-lead").forEach(function (x) { x.remove(); });
      node.removeAttribute("style"); node.className = "ls-prev";
      var imgs = [].slice.call(node.querySelectorAll("image")), urls = {};
      imgs.forEach(function (im) { var u = im.getAttribute("href"); if (u && u.indexOf("data:") !== 0) urls[new URL(u, location.href).href] = null; });
      var list = Object.keys(urls);
      var qrUrl = (opts.brand || {}).qr, getQr = qrUrl ? fetch(qrUrl).then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) { return t.indexOf("<svg") >= 0 ? t.slice(t.indexOf("<svg")) : ""; }).catch(function () { return ""; }) : Promise.resolve("");
      return Promise.all([getQr].concat(list.map(asDataUrl))).then(function (data) {
        var qrSvg = data.shift();
        list.forEach(function (u, i) { urls[u] = data[i]; });
        imgs.forEach(function (im) { var u = im.getAttribute("href"); if (u && u.indexOf("data:") !== 0) im.setAttribute("href", urls[new URL(u, location.href).href]); });
        var esc = function (t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); };
        var brand = (opts.brand || {}).name || "Order", title = brand + " order preview" + (st.designName ? " - " + st.designName : "") + " - " + product.title;
        var fonts = [].slice.call(document.querySelectorAll('link[rel="stylesheet"][href*="fonts.googleapis.com"]')).map(function (l) { return '<link rel="stylesheet" href="' + esc(l.href) + '">'; }).join("");
        var html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + esc(title) + "</title>" + fonts + "<style>" + PREVIEW_CSS + '</style></head><body><div class="page">' + node.outerHTML.replace(/<\/div>\s*$/, contactBlock(qrSvg) + "</div>") + "</div>" + ZOOM_SNIPPET + "</body></html>";
        return { html: html, name: title.replace(/[^A-Za-z0-9 _-]/g, "").replace(/[\s-]+/g, "-").toLowerCase() + ".html" };
      });
    }
    function downloadPreview() {
      var src = el.stepBody.querySelector(".ls-prev"); if (!src) return;
      toast("Making your preview…");
      previewHtml(src).then(function (r) {
        var a = h("a", { href: URL.createObjectURL(new Blob([r.html], { type: "text/html" })), download: r.name });
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
        toast("Preview downloaded. Open the file in any browser.");
      });
    }
    function stepPreview() {
      var q = quote(), many = q.groups.length > 1, d = P.delivery(pricing), wrap = h("div", { class: "ls-step ls-prev" });
      var today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
      wrap.appendChild(h("div", { class: "ls-prev__printhead" }, [h("strong", { text: (opts.brand || {}).name || "" }), h("span", { text: "Order preview · " + today })]));
      wrap.appendChild(h("div", { class: "ls-step__head" }, [h("div", { class: "t-eyebrow", text: "Step 3 of 4" }), h("h2", { class: "t-h1", text: "Check your order" }), h("p", { class: "t-lead", text: "Everything you chose, on one page. Check it, then download it to keep or share." })]));
      wrap.appendChild(h("div", { class: "ls-prev__actions" }, [
        h("button", { class: "btn btn--white", html: icon("save", 18) + "<span>Download preview</span>", onclick: downloadPreview }),
        h("button", { class: "btn btn--accent", html: "<span>See my price</span>" + icon("arrow", 18), onclick: next }),
        h("button", { class: "btn btn--ghost", text: "Edit the design", onclick: function () { go("design"); } }),
        h("button", { class: "btn btn--ghost", text: "Change sizes", onclick: function () { go("quantity"); } })
      ]));
      function fact(a, b) { return h("div", { class: "ls-fact" }, [h("span", { class: "t-micro t-muted", text: a }), h("strong", { text: b })]); }
      var facts = h("div", { class: "ls-facts card" }, [
        fact("Item", product.title), fact("Brand and code", product.brand + " · " + product.sku), fact("Decoration", pricing.methods[st.method].label),
        fact("Colours", colourNames(st.colours)), fact("Pieces in total", String(q.qty)), fact("Designs", many ? q.groups.length + " different designs" : "One design" + (st.colours.length > 1 ? " on every colour" : "")),
        st.designName ? fact("Design name", st.designName) : null, st.email ? fact("Email", st.email) : null, st.phone ? fact("Phone", st.phone) : null, st.whatsapp ? fact("WhatsApp", st.whatsapp) : null, fact("Estimated delivery", P.shortDate(d.earliest) + " – " + P.shortDate(d.latest)), fact("Preview made", today)
      ]);
      wrap.appendChild(facts);
      q.groups.forEach(function (g, gi) {
        var sec = h("section", { class: "ls-prev__design card" });
        sec.appendChild(h("div", { class: "ls-designhead" }, [h("h3", { class: "t-h3", text: many ? "Design " + (gi + 1) : "Your design" }), h("span", { class: "t-small t-muted", text: "on " + colourNames(g.colours) })]));
        var table = h("div", { class: "ls-prev__locs" });
        var topCols = { gridTemplateColumns: "minmax(70px, 110px) minmax(0, 1fr) minmax(0, 1.4fr)" };
        table.appendChild(h("div", { class: "ls-prev__row is-head", style: topCols }, [h("span", { text: "Print position" }), h("span", { text: "Price band" }), h("span", { text: "What is printed" })]));
        g.locations.forEach(function (l) {
          table.appendChild(h("div", { class: "ls-prev__row", style: topCols }, [
            h("strong", { text: l.label }),
            h("span", { text: l.tierLabel + " (" + l.size.toLowerCase() + ")" }),
            h("span", { text: items(l.key, g.colours[0]).map(describeItem).join("; ") + (l.out ? " (part of it sits outside the print area and will be cut off)" : "") })
          ]));
        });
        sec.appendChild(table);
        g.colours.forEach(function (code) {
          var c = colourCfg(code), z = st.sizes[code] || {}, n = 0, chips = h("div", { class: "ls-prev__sizes" });
          product.sizes.forEach(function (size) { var v = parseInt(z[size], 10) || 0; if (v) { n += v; chips.appendChild(h("span", { class: "ls-prev__size" }, [h("strong", { text: size }), h("span", { class: "t-num", text: "× " + v })])); } });
          if (!n) chips.appendChild(h("span", { class: "tag tag--warn", text: "No sizes entered for this colour" }));
          var mocks = h("div", { class: "ls-mocks" }), shown = g.locations.length ? g.locations.map(function (l) { return l.key; }) : [product.views[0].key];
          shown.forEach(function (key) { mocks.appendChild(h("figure", { class: "ls-mock" }, [staticView(key, code, "p" + code), h("figcaption", {}, [h("strong", { text: viewCfg(key).label })])])); });
          var mine = colourClashes(g).filter(function (x) { return x.code === baseOf(code); });
          sec.appendChild(h("div", { class: "ls-prev__colour" }, [
            h("div", { class: "ls-prev__colourhead" }, [h("i", { class: "ls-dot", style: { "--c": c.hex } }), h("strong", { text: c.name }), h("span", { class: "t-small t-muted t-num", text: n + " piece" + (n === 1 ? "" : "s") })]),
            chips, mine.length ? colourNoteBox(mine, false) : null, mocks
          ]));
          var sp = sizePrintTable(g, z); if (sp) sec.appendChild(sp);
        });
        wrap.appendChild(sec);
      });
      if (st.names.on) {
        var rows = st.names.rows.filter(function (r) { return r.name || r.number; }), nt = h("div", { class: "ls-prev__locs" });
        nt.appendChild(h("div", { class: "ls-prev__row is-head is-3" }, [h("span", { text: "Name" }), h("span", { text: "Number" }), h("span", { text: "Size" })]));
        rows.forEach(function (r) { nt.appendChild(h("div", { class: "ls-prev__row is-3" }, [h("strong", { text: r.name || "–" }), h("span", { class: "t-num", text: r.number || "–" }), h("span", { text: r.size || "–" })])); });
        wrap.appendChild(h("section", { class: "ls-prev__design card" }, [h("h3", { class: "t-h3", text: "Names and numbers (" + rows.length + ")" }), rows.length ? nt : h("p", { class: "t-small t-muted", text: "The list is still empty." })]));
      }
      if (st.notes) wrap.appendChild(h("section", { class: "ls-prev__design card" }, [h("h3", { class: "t-h3", text: "Your notes for our art team" }), h("p", { text: st.notes })]));
      if (printFiles.length) wrap.appendChild(h("section", { class: "ls-prev__design card" }, [h("h3", { class: "t-h3", text: "Print files you attached" }), h("p", { text: printFiles.map(function (f) { return f.name; }).join(", ") })]));
      wrap.appendChild(h("p", { class: "t-small t-muted ls-prev__foot", text: "This is a preview, not the final proof. Colours on screen can differ a little from the printed item. We check every design by hand before it prints. The price is on the next step." }));
      return wrap;
    }
    function renderStepBody() {
      el.stepBody.innerHTML = "";
      if (st.step === "quantity") el.stepBody.appendChild(stepQuantity());
      if (st.step === "preview") el.stepBody.appendChild(stepPreview());
      if (st.step === "review") el.stepBody.appendChild(stepReview());
    }
    /* mode "price": asked before the price; name and email are needed to see it, the phone number can wait.
       mode "cart": asked again at "Add to cart" when there is still no phone number; the phone is needed here. */
    function gate(then, mode) {
      var cart = mode === "cart";
      var name = h("input", { class: "input", placeholder: "Example: Spring fundraiser tees", maxlength: 40, value: st.designName, required: true });
      var email = h("input", { class: "input", type: "email", placeholder: "you@example.com", value: st.email, required: true, autocomplete: "email" });
      var telRule = "[0-9+ \\(\\)\\.\\-]{7,20}";
      var phone = h("input", { class: "input", type: "tel", placeholder: "07123 456789", value: st.phone, required: cart, autocomplete: "tel", inputmode: "tel", pattern: telRule, title: "A phone number, digits only (spaces and + are fine)" });
      var whats = h("input", { class: "input", type: "tel", placeholder: "Same number, or a different one", value: st.whatsapp, autocomplete: "off", inputmode: "tel", pattern: telRule, title: "A WhatsApp number, digits only (spaces and + are fine)" });
      var modal = h("div", { class: "modal" }, [h("form", { class: "modal__box stack", onsubmit: function (e) {
        e.preventDefault(); st.designName = name.value.trim(); st.email = email.value.trim(); st.phone = phone.value.trim(); st.whatsapp = whats.value.trim(); st.unlocked = true; persist(); modal.remove(); toast("Design saved."); then();
      } }, [
        h("div", { class: "t-eyebrow", text: cart ? "One last thing" : "Almost there" }), h("h2", { class: "t-h2", text: cart ? "Your phone number, then the cart" : mode === "price" ? "Save your design to see the price" : "Save your design" }),
        h("p", { class: "t-small t-muted", text: cart ? "We need a phone number before we take the order, in case we have a question about it or about your design." : "We keep it so you can pick it up later on any device, and so our art team can check it." }),
        h("label", { class: "field" }, [h("span", { text: "Name your design" }), name]),
        h("label", { class: "field" }, [h("span", { text: "Email" }), email]),
        h("label", { class: "field" }, [h("span", { text: cart ? "Phone number" : "Phone number (needed before you add to cart)" }), phone, h("small", { class: "t-micro t-muted", text: "Only used if we need to ask about your order or design." })]),
        h("label", { class: "field" }, [h("span", { text: "WhatsApp number (optional, but preferred)" }), whats, h("small", { class: "t-micro t-muted", text: "The quickest way for us to send you a proof or a question." })]),
        h("button", { class: "btn btn--accent btn--block btn--lg", type: "submit", html: "<span>" + (cart ? "Save and add to cart" : mode === "price" ? "Save and see my price" : "Save my design") + "</span>" + icon("arrow", 18) }),
        h("button", { class: "btn btn--ghost btn--block", type: "button", text: cart ? "Back to my order" : "Not now", onclick: function () { modal.remove(); } })
      ])]);
      document.body.appendChild(modal); name.focus();
    }
    function cartPayload() {
      var q = quote();
      return { sku: product.sku, handle: product.handle, method: st.method, designName: st.designName, email: st.email, phone: st.phone, whatsapp: st.whatsapp, notes: st.notes, colours: st.colours.map(function (c) { return { code: baseOf(c), key: c, name: colourCfg(c).name, sizes: st.sizes[c] || {}, design: designLabel(c) }; }), locations: locations(), designs: q.groups.map(function (g, i) { return { label: "Design " + (i + 1), colours: g.colours, locations: g.locations, items: designFor(g.colours[0]), quote: g.quote }; }), names: st.names.on ? st.names.rows : [], printFiles: printFiles.map(function (f) { return { name: f.name, size: f.size, type: f.type }; }), quote: q };
    }

    /* ---------- the cart line: a finished design, kept for the cart, the order page and the order automation ----------
       Everything about the design goes into one plain record (sizes, print positions with their real printed size in cm,
       prices, contact) and the big things go to IndexedDB through InkfoldShop: the file the customer uploaded exactly as
       it was, a print-ready PNG for every position that is not a single untouched upload, the downloadable preview, and
       small pictures for the cart. See inkfold-store.js and inkfold-handoff.js. */
    function hashText(str) { var a = 5381, b = 52711; for (var i = 0; i < str.length; i++) { var c = str.charCodeAt(i); a = ((a << 5) + a + c) | 0; b = ((b << 5) ^ b ^ c) | 0; } return (a >>> 0).toString(36) + (b >>> 0).toString(36) + str.length.toString(36); }
    function cartSignature() {
      return hashText(JSON.stringify([product.sku, st.method, st.colours, st.sizes, st.items, st.extra, st.use, st.names.on ? st.names.rows : null, st.notes, st.email, st.phone, st.whatsapp, printFiles.map(function (f) { return f.name + ":" + f.size; })]));
    }
    function fontsIn(list) {
      var out = {};
      list.forEach(function (it) { if (it.type !== "text") return; var f = fontOf(it.font), k = f.n + "|" + f.w; out[k] = out[k] || { n: f.n, w: f.w, text: "" }; out[k].text += textString(it); });
      return Object.keys(out).map(function (k) { return out[k]; });
    }
    function extFor(mime) { return { "image/png": "png", "image/jpeg": "jpg", "image/svg+xml": "svg", "image/webp": "webp", "image/gif": "gif" }[mime] || "png"; }
    function dataToBlob(src) { return fetch(src).then(function (r) { return r.blob(); }); }
    function xmlOf(node) { return new XMLSerializer().serializeToString(node); }
    /* a name nobody in this order has used yet: logo.png, then logo-2.png */
    function freeName(name, taken) {
      var base = name, n = 1, dot = name.lastIndexOf("."), stem = dot > 0 ? name.slice(0, dot) : name, ext = dot > 0 ? name.slice(dot) : "";
      while (taken[name.toLowerCase()]) { n++; name = stem + "-" + n + ext; }
      taken[name.toLowerCase()] = true; return name;
    }
    /* The file for one print position: the customer's own upload when the position is that one untouched picture,
       otherwise the position drawn at its printed size on a see-through background (300 dpi, or the picture's own
       density when that is finer). */
    async function positionFile(key, code, designNo, label, taken, store) {
      var S = window.InkfoldShop, R = window.InkfoldRender, list = items(key, code), it = list[0];
      var whole = list.length === 1 && it.type === "image" && !it.cut && !(Math.abs(it.rot || 0) > 0.5) && !it.flipX && !it.flipY && Math.abs((it.w / it.h) / (it.natW / it.natH) - 1) < 0.02;
      if (whole) {
        var blob = await dataToBlob(it.src), mime = it.mime || blob.type || "image/png";
        var nm = S.cleanName(it.name || ("artwork." + extFor(mime)));
        if (!/\.[A-Za-z0-9]{2,5}$/.test(nm)) nm += "." + extFor(mime);
        return store(freeName(nm, taken), it.name || nm, "upload", blob, mime);
      }
      var b = viewBounds(key, code), g = geom(viewCfg(key), code), dpi = 300;
      list.forEach(function (x) { if (x.type === "image" && x.natW) dpi = Math.max(dpi, Math.min(600, x.natW / (x.w / U))); });
      var px = R.pixelSize(b.w / U, b.h / U, dpi), fonts = fontsIn(list), fc = await R.fontCss(fonts);
      list.forEach(function (x) { if (x.type === "text") ensureFont(x.font, function () { }); });
      var svg = s("svg", { xmlns: NS, viewBox: b.x + " " + b.y + " " + b.w + " " + b.h, width: px.w, height: px.h });
      svg.appendChild(s("defs", {}, [s("clipPath", { id: "pc" }, [s("rect", { x: 0, y: 0, width: g.W, height: g.H })])]));
      var layerG = s("g", { "clip-path": "url(#pc)" });
      list.forEach(function (x) { layerG.appendChild(s("g", { transform: itemTransform(x) }, [buildInner(x, "-pr")])); });
      svg.appendChild(layerG);
      var text = xmlOf(svg).replace("<defs>", "<defs><style><![CDATA[" + fc.css + "]]></style>");
      var png = await R.svgToPng(text, px.w, px.h);
      var file = freeName(("design-" + designNo + "-" + label).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "") + ".png", taken);
      return store(file, file, "rendered", png, "image/png", fc.missing);
    }
    /* small pictures of every design on every colour: kept as drawings, with pictures made small */
    async function makeThumbs(groups) {
      var R = window.InkfoldRender, out = [], small = {};
      for (var gi = 0; gi < groups.length; gi++) {
        var g = groups[gi], shown = g.locations.length ? g.locations.map(function (l) { return l.key; }) : [product.views[0].key];
        for (var ci = 0; ci < g.colours.length; ci++) {
          for (var ki = 0; ki < shown.length; ki++) {
            var svg = staticView(shown[ki], g.colours[ci], "k" + gi + ci + ki + uid()), imgs = [].slice.call(svg.querySelectorAll("image"));
            for (var ii = 0; ii < imgs.length; ii++) {
              var u = imgs[ii].getAttribute("href") || "";
              if (u.indexOf("data:") === 0) { small[u] = small[u] || await R.shrink(u, 360); imgs[ii].setAttribute("href", small[u]); }
              else imgs[ii].setAttribute("href", new URL(u, location.href).href);
            }
            out.push({ design: gi + 1, colourKey: g.colours[ci], colourName: colourCfg(g.colours[ci]).name, view: shown[ki], label: viewCfg(shown[ki]).label, svg: xmlOf(svg) });
          }
        }
      }
      return out;
    }
    async function buildCartLine(sig) {
      var S = window.InkfoldShop, q = quote(), id = S.uid("L"), stored = [], taken = {}, k = 0;
      function store(name, orig, kind, blob, mime, missingFonts) {
        var key = "line:" + id + ":f:" + (k++), rec = { name: name, orig: orig, kind: kind, mime: mime || blob.type, size: blob.size, key: key };
        if (missingFonts && missingFonts.length) rec.missingFonts = missingFonts;
        stored.push(S.put(key, blob)); return rec;
      }
      var files = [], designs = [], allItems = [];
      for (var gi = 0; gi < q.groups.length; gi++) {
        var g = q.groups[gi], code = g.colours[0], positions = [];
        for (var li = 0; li < g.locations.length; li++) {
          var l = g.locations[li], list = items(l.key, code);
          list.forEach(function (x) { allItems.push(x); });
          var f = await positionFile(l.key, code, gi + 1, l.label, taken, store);
          files.push(f);
          /* an upload that was changed (white removed) also keeps the original as the customer gave it */
          for (var oi = 0; oi < list.length; oi++) if (list[oi].type === "image" && list[oi].orig) {
            var ob = await dataToBlob(list[oi].orig), on = S.cleanName(list[oi].name || "artwork.png");
            files.push(store(freeName(on, taken), list[oi].name || on, "original", ob, list[oi].mime || ob.type));
          }
          positions.push({ key: l.key, label: l.label, width_cm: Math.max(0.1, Math.round(l.wIn * 2.54 * 10) / 10), height_cm: Math.max(0.1, Math.round(l.hIn * 2.54 * 10) / 10), band: l.tierLabel + " (" + l.size.toLowerCase() + ")", what: list.map(describeItem), out: !!l.out, file: f.name });
        }
        designs.push({
          number: gi + 1, label: "Design " + (gi + 1),
          colours: g.colours.map(function (c) { var sz = {}, z = st.sizes[c] || {}; product.sizes.forEach(function (n) { var v = parseInt(z[n], 10) || 0; if (v) sz[n] = v; }); return { key: c, code: baseOf(c), name: colourCfg(c).name, hex: colourCfg(c).hex, sizes: sz }; }),
          positions: positions
        });
      }
      for (var pi = 0; pi < printFiles.length; pi++) { var pf = printFiles[pi]; files.push(store(freeName(S.cleanName(pf.name), taken), pf.name, "print file", pf, pf.type)); }
      var thumbs = await makeThumbs(q.groups), pv = await previewHtml();
      var thumbsKey = "line:" + id + ":thumbs", previewKey = "line:" + id + ":preview";
      stored.push(S.put(thumbsKey, JSON.stringify(thumbs))); stored.push(S.put(previewKey, pv.html));
      await Promise.all(stored);
      var fontMap = {}; allItems.forEach(function (x) { fontsIn([x]).forEach(function (f) { fontMap[f.n + "|" + f.w] = { n: f.n, w: f.w }; }); });
      return {
        id: id, sig: sig, addedAt: new Date().toISOString(),
        sku: product.sku, handle: product.handle, title: product.title, brand: product.brand, code: product.sku,
        method: st.method, decoration: pricing.methods[st.method].label,
        designName: st.designName, notes: st.notes, studioUrl: opts.studioUrl || ("studio.html?sku=" + encodeURIComponent(product.sku)),
        contact: { email: st.email, phone: st.phone, whatsapp: st.whatsapp },
        pieces: q.qty,
        pricing: { currency: "GBP", sale_total: q.total, list_total: q.listTotal, saved: q.saved, discount_pct: q.discountPct, per_piece: q.perPiece, setup: q.setup, upcharge: q.upcharge, rows: priceRows(q) },
        names: st.names.on ? st.names.rows.filter(function (r) { return r.name || r.number; }) : [],
        designs: designs, files: files, previewName: pv.name,
        blobs: { preview: previewKey, thumbs: thumbsKey },
        fonts: Object.keys(fontMap).map(function (x) { return fontMap[x]; })
      };
    }
    async function addToInkfoldCart() {
      var S = window.InkfoldShop, sig = cartSignature(), go = function (id) { location.href = (opts.cartUrl || "cart.html") + "?added=" + encodeURIComponent(id); };
      var same = S.cart.list().filter(function (l) { return l.sig === sig; })[0];
      if (same) { toast("This design is already in your cart."); go(same.id); return; }
      var busy = h("div", { class: "modal" }, [h("div", { class: "modal__box stack" }, [h("div", { class: "t-eyebrow", text: "One moment" }), h("h2", { class: "t-h2", text: "Adding your design to the cart" }), h("p", { class: "t-small t-muted", text: "We are saving your design, your artwork and a print-ready picture of each print position." })])]);
      document.body.appendChild(busy);
      try {
        var line = await buildCartLine(sig);
        S.cart.add(line); persist(); go(line.id);
      } catch (e) {
        busy.remove();
        var fail = h("div", { class: "modal", onclick: function (ev) { if (ev.target === fail) fail.remove(); } }, [h("div", { class: "modal__box stack" }, [
          h("div", { class: "t-eyebrow", text: "Not added" }), h("h2", { class: "t-h2", text: "We could not add this to the cart" }),
          h("p", { class: "t-small t-muted", text: (e && e.message) || "Something went wrong while saving the design. Your design is still here: try again." }),
          h("button", { class: "btn btn--block", text: "Back to my order", onclick: function () { fail.remove(); } })
        ])]);
        document.body.appendChild(fail);
      }
    }
    function addToCart() {
      /* owner's rule: no order goes to the cart without a phone number */
      if (!st.unlocked || !st.phone) { gate(addToCart, "cart"); return; }
      var payload = cartPayload();
      if (typeof opts.onAddToCart === "function") return opts.onAddToCart(payload);
      if (window.InkfoldShop && window.InkfoldRender) return addToInkfoldCart();
      var modal = h("div", { class: "modal", onclick: function (e) { if (e.target === modal) modal.remove(); } }, [h("div", { class: "modal__box stack" }, [
        h("div", { class: "t-eyebrow", text: "Prototype" }), h("h2", { class: "t-h2", text: "This is where checkout starts" }),
        h("p", { class: "t-small t-muted", text: "On the live store this button puts " + payload.quote.qty + " pieces in the Shopify cart at " + P.money(payload.quote.total) + " with the design attached. That link is the next build step." }),
        h("button", { class: "btn btn--block", text: "Close", onclick: function () { modal.remove(); } })
      ])]);
      document.body.appendChild(modal);
    }
    function go(step) {
      if (step === st.step) return;
      if (scope && step !== "design") { toast("First choose: change all " + designGroups().filter(function (x) { return x.id === scope.id; })[0].colours.length + " colours, or only " + colourCfg(scope.colour).name + "."); return; }
      if (step !== "design") {
        var blank = designGroups().filter(function (g) { return !locations(g.colours[0]).length; })[0];
        if (blank) {
          if (designGroups().length > 1) { st.step = "design"; showColour(blank.colours[0]); renderAll(); toast("Add text or art to the " + colourNames(blank.colours) + " design first."); }
          else toast("Add text or art first.");
          return;
        }
      }
      if (step === "review" || step === "preview") {
        if (totalQty() < product.min) { st.step = "quantity"; renderAll(); toast("Enter at least " + product.min + " pieces."); return; }
        if (step === "review" && !st.unlocked) { gate(function () { st.step = "review"; st.sel = null; renderAll(); window.scrollTo(0, 0); }, "price"); return; }
      }
      st.step = step; st.sel = null; renderAll(); window.scrollTo(0, 0);
    }
    function next() { if (st.step === "design") go("quantity"); else if (st.step === "quantity") go("preview"); else if (st.step === "preview") go("review"); else addToCart(); }

    /* ---------- build the chrome ---------- */
    function build() {
      root.classList.add("ls");
      var rail = [["product", "Product"], ["text", "Text"], ["upload", "Upload"], ["art", "Art"], ["names", "Names"]];
      el.rail = h("nav", { class: "ls-rail", "aria-label": "Design tools" }, rail.map(function (r) { return h("button", { "data-panel": r[0], onclick: function () { if (st.step !== "design") { st.step = "design"; } openPanel(st.panel === r[0] && root.classList.contains("has-panel") ? null : r[0]); renderChrome(); renderStepBody(); }, html: icon(r[0] === "names" ? "names" : r[0], 24) + "<span>" + r[1] + "</span>" }); }));
      el.panel = h("aside", { class: "ls-panel", "aria-label": "Tool options" });
      el.steps = h("ol", { class: "ls-steps" }, [["design", "Design"], ["quantity", "Sizes"], ["preview", "Preview"], ["review", "Price"]].map(function (x, i) { return h("li", {}, [h("button", { "data-step": x[0], onclick: function () { go(x[0]); } }, [h("i", { text: i + 1 }), h("span", { text: x[1] })])]); }));
      el.undo = h("button", { class: "ls-iconbtn", title: "Undo (Ctrl+Z)", "aria-label": "Undo", html: icon("undo", 20), onclick: undo });
      el.redo = h("button", { class: "ls-iconbtn", title: "Redo (Ctrl+Y)", "aria-label": "Redo", html: icon("redo", 20), onclick: redo });
      el.next = h("button", { class: "btn btn--accent", html: "<span>Next: sizes</span>" + icon("arrow", 18), onclick: next });
      var top = h("header", { class: "ls-top" }, [
        h("a", { class: "ls-logo", href: opts.homeUrl || "#", "aria-label": ((opts.brand || {}).name || "Shop") + " home" }, [h("strong", { text: (opts.brand || {}).name || "Home" })]),
        el.steps,
        h("div", { class: "ls-top__right" }, [
          h("a", { class: "ls-help", href: "tel:" + ((opts.brand || {}).tel || ""), html: icon("phone", 18) + "<span>" + ((opts.brand || {}).phone || "") + "</span>" }),
          h("button", { class: "btn btn--white btn--sm", html: icon("save", 16) + "<span>Save</span>", onclick: function () { if (st.unlocked) { persist(); toast("Saved on this device."); } else gate(function () { }, "save"); } }),
          el.next
        ])
      ]);
      el.status = h("div", { class: "ls-status" });
      el.cnote = h("div", { class: "ls-cnote-wrap", hidden: true });
      el.notes = h("div", { class: "ls-notes" }, [el.cnote]);
      el.views = h("div", { class: "ls-views" });
      el.areas = h("div", { class: "ls-areas", role: "group", "aria-label": "Where on the front", hidden: true });
      var stageWrap = h("div", { class: "ls-stage" }, [
        h("div", { class: "ls-tools" }, [el.undo, el.redo, h("button", { class: "ls-iconbtn", title: "Start over", "aria-label": "Start over", html: icon("rotate", 20), onclick: function () {
          if (!locations().length) return; if (!window.confirm("Clear this design and start over?")) return;
          product.views.forEach(function (v) { designFor()[v.key] = []; }); st.sel = null; st.names = { on: false, rows: [{ name: "", number: "", size: "" }] }; clearNodes(); renderAll(); commit();
        } }), h("button", { class: "ls-iconbtn", title: "Zoom to the print area", "aria-label": "Zoom", html: icon("zoom", 20), onclick: function (e) { st.zoom = !st.zoom; e.currentTarget.classList.toggle("is-on", st.zoom); renderStage(); } })]),
        el.areas,
        h("div", { class: "ls-canvas" }, [buildStage(), buildTouch()]),
        el.views,
        el.notes,
        el.status
      ]);
      el.stepBody = h("main", { class: "ls-stepbody" });
      add(root, [top, h("div", { class: "ls-work" }, [el.rail, el.panel, stageWrap]), el.stepBody]);
      document.addEventListener("keydown", onKey);
      window.addEventListener("resize", function () { renderOverlay(); });
    }

    build();
    var resumed = loadSaved();
    hist = [snapshot()]; histAt = 0;
    renderAll();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { for (var k in nodes) nodes[k]._sig = null; if (st.step === "design") renderStage(); renderViews(); });
    if (resumed) toast("Welcome back. We kept your design.");

    return { state: st, quote: quote, payload: cartPayload, printFiles: function () { return printFiles.slice(); }, addText: addText, addItem: addItem, go: go, locations: locations, render: function () { clearNodes(); renderAll(); }, commit: commit, undo: undo, redo: redo };
  }

  window.LevStudio = { mount: mount, FONTS: FONTS };
})();
