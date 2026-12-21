/* Inkfold demo shop: the cart page, the demo checkout, the order page and the list of orders.
   Each page calls one function from here (InkfoldPages.cart / checkout / order / orders) with the element to fill.
   Nothing is paid: "Place demo order" saves the order in this browser and hands it to the order automation
   (inkfold-handoff.js) when a key is set. */
(function (root) {
  "use strict";

  var S = root.InkfoldShop, H = root.InkfoldHandoff, D = root.LEV_DATA || {};
  var money = S.money;

  /* ---------- tiny DOM helper ---------- */
  function h(tag, props, kids) {
    var e = document.createElement(tag);
    for (var k in props || {}) {
      var v = props[k]; if (v == null || v === false) continue;
      if (k === "class") e.className = v; else if (k === "text") e.textContent = v; else if (k === "html") e.innerHTML = v;
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
      else if (k === "value") e.value = v; else if (k === "checked") e.checked = !!v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    (Array.isArray(kids) ? kids : kids == null ? [] : [kids]).forEach(function (c) { if (c == null || c === false) return; e.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c); });
    return e;
  }
  function toast(msg) {
    var box = document.querySelector(".toasts") || document.body.appendChild(h("div", { class: "toasts" }));
    var t = box.appendChild(h("div", { class: "toast", text: msg }));
    setTimeout(function () { t.classList.add("is-out"); setTimeout(function () { t.remove(); }, 260); }, 2800);
  }
  var ARROW = '<svg class="arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
  function url(name, arg) { var u = D.url || {}; return typeof u[name] === "function" ? u[name](arg) : (u[name] || name + ".html"); }

  /* the studio's fonts, for the text in the small pictures */
  function loadFonts(lines) {
    var seen = {};
    lines.forEach(function (l) { (l.fonts || []).forEach(function (f) {
      var k = f.n + "|" + f.w; if (seen[k]) return; seen[k] = true;
      var href = "https://fonts.googleapis.com/css2?family=" + encodeURIComponent(f.n).replace(/%20/g, "+") + ":wght@" + f.w + "&display=swap";
      if (!document.querySelector('link[href="' + href + '"]')) document.head.appendChild(h("link", { rel: "stylesheet", href: href }));
    }); });
  }
  var thumbMemo = {};
  function thumbsOf(line) {
    var k = line.blobs && line.blobs.thumbs; if (!k) return Promise.resolve([]);
    if (!thumbMemo[k]) thumbMemo[k] = S.get(k).then(function (j) { try { return JSON.parse(j) || []; } catch (e) { return []; } });
    return thumbMemo[k];
  }
  function thumbFigure(t, caption) {
    var f = h("figure", { class: "ik-thumb" });
    f.innerHTML = t.svg;
    if (caption) f.appendChild(h("figcaption", { text: caption }));
    return f;
  }
  function noPicture() { return h("div", { class: "ik-thumb ik-thumb--none", text: "No picture saved" }); }


  /* ---------- artwork file names: D01 Front.png ----------
     The print team finds a file by design and position, so every artwork file is renamed when the order is built
     (after the merge, so the design numbers are the final ones). The customer's own file name is kept in rec.orig
     for display only. */
  var BAD_NAME = /[\\\/:*?"<>|']/g;
  function extOf(rec) {
    var m = /\.([A-Za-z0-9]{1,5})$/.exec(rec.kind === "upload" || rec.kind === "original" ? (rec.orig || rec.name) : rec.name) || /\.([A-Za-z0-9]{1,5})$/.exec(rec.name);
    if (m) return "." + m[1].toLowerCase();
    return "." + ({ "image/jpeg": "jpg", "image/svg+xml": "svg", "image/webp": "webp", "image/gif": "gif" }[rec.mime] || "png");
  }
  function plainLabel(s) { return String(s || "").replace(BAD_NAME, "").replace(/\s+/g, " ").trim(); }
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function nameFiles(line) {
    var rename = {}, used = {}, last = null, count = {};
    line.designs.forEach(function (d) { d.positions.forEach(function (p) {
      var rec = fileRec(line, p.file);
      if (!rec) return;
      var nm = "D" + two(d.number) + " " + plainLabel(p.label) + extOf(rec);
      if (used[nm.toLowerCase()]) throw new Error("Two print positions would get the same file name (" + nm + "). Please check the design.");
      used[nm.toLowerCase()] = true; rename[rec.key] = nm;
    }); });
    /* an original kept beside a changed (white removed) upload follows its position file in the list */
    (line.files || []).forEach(function (f) {
      if (rename[f.key]) { last = rename[f.key]; count[last] = 0; return; }
      if (f.kind !== "original" || !last) return;
      var stem = last.replace(/\.[^.]*$/, ""), n = ++count[last], nm = stem + " original" + (n > 1 ? " " + n : "") + extOf(f);
      used[nm.toLowerCase()] = true; rename[f.key] = nm;
    });
    var byOld = {};
    (line.files || []).forEach(function (f) { if (rename[f.key]) byOld[f.name] = rename[f.key]; });
    line.designs.forEach(function (d) { d.positions.forEach(function (p) { if (byOld[p.file]) p.file = byOld[p.file]; }); });
    (line.files || []).forEach(function (f) { if (rename[f.key]) f.name = rename[f.key]; });
  }
  /* the preview lists the files, next to the customer's own file names */
  async function listFilesInPreview(line) {
    var html = await S.get(line.blobs && line.blobs.preview); if (!html) return;
    var mark = '<section class="ls-prev__design card" data-ik-files', a;
    while ((a = html.indexOf(mark)) >= 0) { var b = html.indexOf("</section>", a); html = html.slice(0, a) + html.slice(b + 10); }
    var rows = [];
    line.designs.forEach(function (d) { d.positions.forEach(function (p) {
      var f = fileRec(line, p.file); if (!f) return;
      rows.push('<div class="ls-prev__row is-3"><strong>' + S.esc(f.name) + "</strong><span>Design " + d.number + " · " + S.esc(p.label) + "</span><span>" + (f.kind === "upload" && f.orig && f.orig !== f.name ? "your file: " + S.esc(f.orig) : f.kind === "rendered" ? "drawn from your design" : "") + "</span></div>");
    }); });
    if (!rows.length) return;
    var sec = '<section class="ls-prev__design card" data-ik-files><h3 class="t-h3">Artwork files for the print team</h3><div class="ls-prev__locs"><div class="ls-prev__row is-head is-3"><span>File name</span><span>Used for</span><span>Your file</span></div>' + rows.join("") + "</div></section>";
    var foot = html.lastIndexOf('<p class="t-small t-muted ls-prev__foot"');
    html = foot >= 0 ? html.slice(0, foot) + sec + html.slice(foot) : html.replace("</body>", sec + "</body>");
    await S.put(line.blobs.preview, html);
  }

  /* Lines for the same item go into one section of the order, with the designs numbered on
     (Design 1, 2, 3 ...). Sizes, prices, files, pictures and the downloadable preview are joined; the
     original lines are not kept. */
  async function mergeLines(lines) {
    var groups = [], at = {};
    lines.forEach(function (l) { var k = l.sku + "|" + l.method; if (at[k] == null) { at[k] = groups.length; groups.push([]); } groups[at[k]].push(l); });
    var out = [];
    for (var gi = 0; gi < groups.length; gi++) {
      var g = groups[gi];
      if (g.length === 1) { out.push(g[0]); continue; }
      var m = JSON.parse(JSON.stringify(g[0])), taken = {};
      m.files.forEach(function (f) { taken[f.name.toLowerCase()] = true; });
      var thumbs = await thumbsOf(g[0]), previews = [await S.get(g[0].blobs.preview) || ""];
      thumbs = JSON.parse(JSON.stringify(thumbs));
      for (var i = 1; i < g.length; i++) {
        var l = JSON.parse(JSON.stringify(g[i])), base = m.designs.length, rename = {};
        l.files.forEach(function (f) {
          var nm = f.name, dot = nm.lastIndexOf("."), stem = dot > 0 ? nm.slice(0, dot) : nm, ext = dot > 0 ? nm.slice(dot) : "";
          if (f.kind === "rendered") stem = stem.replace(/^design-(\d+)/, function (_, n) { return "design-" + (parseInt(n, 10) + base); });
          var n2 = 1, cand = stem + ext; while (taken[cand.toLowerCase()]) { n2++; cand = stem + "-" + n2 + ext; }
          taken[cand.toLowerCase()] = true; rename[f.name] = cand; f.name = cand; m.files.push(f);
        });
        l.designs.forEach(function (d) { d.number += base; d.label = "Design " + d.number; d.positions.forEach(function (p) { p.file = rename[p.file] || p.file; }); m.designs.push(d); });
        (await thumbsOf(g[i])).forEach(function (x) { var c = JSON.parse(JSON.stringify(x)); c.design += base; thumbs.push(c); });
        previews.push(await S.get(g[i].blobs.preview) || "");
        m.pieces += l.pieces;
        ["sale_total", "list_total", "saved", "setup", "upcharge"].forEach(function (k) { m.pricing[k] = S.round2((m.pricing[k] || 0) + (l.pricing[k] || 0)); });
        m.pricing.per_piece = m.pieces ? S.round2(m.pricing.sale_total / m.pieces) : 0;
        m.pricing.discount_pct = Math.max(m.pricing.discount_pct || 0, l.pricing.discount_pct || 0);
        m.pricing.rows = (m.pricing.rows || []).concat([["Next set of designs", "", "is-head"]], l.pricing.rows || []);
        m.names = (m.names || []).concat(l.names || []);
        if (l.notes && m.notes !== l.notes) m.notes = m.notes ? m.notes + " / " + l.notes : l.notes;
        l.fonts.forEach(function (f) { if (!m.fonts.some(function (x) { return x.n === f.n && x.w === f.w; })) m.fonts.push(f); });
        if (l.designName && l.designName !== m.designName) m.designName = m.designName ? m.designName + ", " + l.designName : l.designName;
      }
      /* one preview page after another in a single file */
      var inner = function (h) { var a = h.indexOf("<body"), b = h.lastIndexOf("</body>"); return a < 0 || b < 0 ? h : h.slice(h.indexOf(">", a) + 1, b); };
      var html = previews[0]; if (html.lastIndexOf("</body>") > 0) html = html.slice(0, html.lastIndexOf("</body>")) + previews.slice(1).map(inner).join("\n") + "</body></html>";
      m.blobs = { preview: "line:" + m.id + ":preview", thumbs: "line:" + m.id + ":thumbs" };
      await S.put(m.blobs.preview, html); await S.put(m.blobs.thumbs, JSON.stringify(thumbs));
      delete thumbMemo["line:" + m.id + ":thumbs"];
      m.sig = g.map(function (x) { return x.sig; }).join("+");
      out.push(m);
    }
    return out;
  }

  function totals(lines) {
    var sub = 0, saved = 0, total = 0;
    lines.forEach(function (l) { sub += l.pricing.list_total; saved += l.pricing.saved; total += l.pricing.sale_total; });
    return { subtotal: S.round2(sub), discount: S.round2(saved), delivery: 0, total: S.round2(total), pieces: lines.reduce(function (n, l) { return n + l.pieces; }, 0) };
  }
  /* the order record keeps centimetres for the print team; customers see inches */
  function inch(n) { return String(Math.round(n / 2.54 * 10) / 10); }
  function sizeCols(design) {
    var order = [], seen = {};
    design.colours.forEach(function (c) { for (var k in c.sizes) if (!seen[k]) { seen[k] = 1; order.push(k); } });
    return order;
  }
  function sizeTable(design) {
    var cols = sizeCols(design), t = h("table", { class: "ik-sizes" }), head = h("tr");
    head.appendChild(h("th", { text: "Colour" }));
    cols.forEach(function (c) { head.appendChild(h("th", { text: c })); });
    head.appendChild(h("th", { text: "Pieces" }));
    t.appendChild(h("thead", {}, head));
    var body = h("tbody");
    design.colours.forEach(function (c) {
      var n = 0, tr = h("tr");
      tr.appendChild(h("th", { scope: "row" }, [h("i", { class: "ik-dot", style: "--c:" + (c.hex || "#ccc") }), " " + c.name]));
      cols.forEach(function (k) { var v = c.sizes[k] || 0; n += v; tr.appendChild(h("td", { class: "t-num", text: v ? String(v) : "–" })); });
      tr.appendChild(h("td", { class: "t-num ik-strong", text: String(n) }));
      body.appendChild(tr);
    });
    t.appendChild(body);
    return h("div", { class: "ik-tablewrap" }, t);
  }
  function fileRec(line, name) { return (line.files || []).filter(function (f) { return f.name === name; })[0]; }
  function fileLabel(line, p) {
    var f = fileRec(line, p.file);
    if (!f) return p.file || "No file";
    return f.kind === "upload" && f.orig && f.orig !== f.name ? f.name + " (your file: " + f.orig + ")" : f.kind === "upload" ? f.name : f.name + " (drawn from your design)";
  }
  function designsSummary(line) {
    return line.designs.length === 1 ? "One design" : line.designs.length + " different designs";
  }

  /* ====================================================================== the cart */
  function cartPage(mount) {
    var params = new URLSearchParams(location.search), added = params.get("added");
    function draw() {
      var lines = S.cart.list(); loadFonts(lines);
      mount.innerHTML = "";
      mount.appendChild(h("h1", { class: "t-h1 ik-title", text: "Your cart" }));
      if (!lines.length) {
        mount.appendChild(h("div", { class: "ik-empty card" }, [
          h("h2", { class: "t-h2", text: "Your cart is empty." }),
          h("p", { class: "t-lead", text: "Design something in the studio and it will wait for you here." }),
          h("a", { class: "btn btn--accent btn--lg", href: url("studio", "PC54"), html: "<span>Back to the design studio</span>" + ARROW })
        ]));
        return;
      }
      if (added) mount.appendChild(h("p", { class: "ik-banner ik-banner--good", role: "status", text: "Added to your cart. You can keep designing, or check out when you are ready." }));
      var grid = h("div", { class: "ik-grid" }), list = h("div", { class: "ik-lines" });
      lines.forEach(function (l) { list.appendChild(cartLine(l, l.id === added, draw)); });
      var t = totals(lines);
      var side = h("aside", { class: "ik-side card" }, [
        h("h2", { class: "t-h3", text: "Order summary" }),
        summaryRows(t),
        h("a", { class: "btn btn--accent btn--block btn--lg", href: url("checkout"), html: "<span>Checkout</span>" + ARROW }),
        h("p", { class: "t-micro t-muted", text: "Demo checkout, no payment is taken." }),
        h("a", { class: "btn btn--ghost btn--block", href: url("studio", lines[lines.length - 1].sku), text: "Keep designing" })
      ]);
      grid.appendChild(list); grid.appendChild(side); mount.appendChild(grid);
    }
    draw();
    window.addEventListener("storage", function (e) { if (e.key === S.KEY.cart) draw(); });
  }
  function summaryRows(t, opts) {
    opts = opts || {};
    var box = h("dl", { class: "ik-rows" });
    function row(a, b, cls) { box.appendChild(h("div", { class: "ik-row " + (cls || "") }, [h("dt", { text: a }), h("dd", { class: "t-num", text: b })])); }
    row("Subtotal (" + t.pieces + " pieces)", money(t.subtotal));
    if (t.discount > 0) row("Bulk discount", "-" + money(t.discount), "is-good");
    row("Delivery", opts.delivery || "Free", t.delivery ? "" : "is-good");
    row("Total", money(t.total), "is-total");
    return box;
  }
  function cartLine(line, isNew, redraw) {
    var card = h("article", { class: "ik-line card" + (isNew ? " is-new" : ""), "data-line": line.id });
    var pic = h("div", { class: "ik-line__pic" }, noPicture());
    thumbsOf(line).then(function (ts) { if (!ts.length) return; pic.innerHTML = ""; pic.appendChild(thumbFigure(ts[0])); if (ts.length > 1) pic.appendChild(h("span", { class: "tag ik-more", text: "+" + (ts.length - 1) + " more view" + (ts.length > 2 ? "s" : "") })); });
    var colours = []; line.designs.forEach(function (d) { d.colours.forEach(function (c) { if (colours.indexOf(c.name) < 0) colours.push(c.name); }); });
    var printed = [];
    line.designs.forEach(function (d) { d.positions.forEach(function (p) { printed.push((line.designs.length > 1 ? d.label + " " : "") + p.label + " " + inch(p.width_cm) + " × " + inch(p.height_cm) + " in"); }); });
    var body = h("div", { class: "ik-line__body" }, [
      h("h2", { class: "t-h3", text: line.title }),
      h("p", { class: "t-small t-muted", text: line.brand + " · " + line.code + " · " + line.decoration }),
      h("p", { class: "ik-line__meta" }, [h("strong", { class: "t-num", text: line.pieces + " pieces" }), " · " + designsSummary(line) + " · " + colours.join(", ")]),
      h("p", { class: "t-small", text: "Printed: " + printed.join("; ") }),
      line.designName ? h("p", { class: "t-micro t-muted", text: "Design name: " + line.designName }) : null,
      h("div", { class: "ik-line__acts" }, [
        h("a", { class: "btn btn--ghost btn--sm", href: line.studioUrl, text: "Edit in the studio" }),
        h("button", { class: "btn btn--ghost btn--sm", type: "button", text: "Remove", onclick: function () { S.cart.remove(line.id).then(function () { toast("Removed from your cart."); redraw(); }); } })
      ])
    ]);
    var price = h("div", { class: "ik-line__price" }, [
      h("strong", { class: "t-num", text: money(line.pricing.sale_total) }),
      line.pricing.saved > 0 ? h("span", { class: "t-small t-muted t-num", text: "was " + money(line.pricing.list_total) }) : null,
      h("span", { class: "t-small t-muted t-num", text: money(line.pricing.per_piece) + " a piece" })
    ]);
    card.appendChild(pic); card.appendChild(body); card.appendChild(price);
    return card;
  }

  /* ====================================================================== checkout */
  function checkoutPage(mount) {
    var lines = S.cart.list(), first = lines[0];
    mount.innerHTML = "";
    mount.appendChild(h("h1", { class: "t-h1 ik-title", text: "Checkout" }));
    if (!lines.length) {
      mount.appendChild(h("div", { class: "ik-empty card" }, [
        h("h2", { class: "t-h2", text: "Your cart is empty." }),
        h("p", { class: "t-lead", text: "There is nothing to check out yet." }),
        h("a", { class: "btn btn--accent btn--lg", href: url("studio", "PC54"), html: "<span>Back to the design studio</span>" + ARROW })
      ]));
      return;
    }
    loadFonts(lines);
    mount.appendChild(h("p", { class: "ik-banner ik-banner--demo", role: "note", html: "<strong>Demo checkout, no payment is taken.</strong> Please never type card numbers here: this page does not ask for them." }));
    var pending = null, submitting = false, errors = {};
    var c0 = (first && first.contact) || {};

    /* ---- fields ---- */
    function field(label, input, name, hint) {
      var err = h("small", { class: "ik-err", id: "err-" + name, role: "alert" });
      input.setAttribute("aria-describedby", "err-" + name); input.name = name; input.id = "f-" + name;
      errors[name] = err;
      return h("label", { class: "field", for: "f-" + name }, [h("span", { text: label }), input, hint ? h("small", { class: "t-micro t-muted", text: hint }) : null, err]);
    }
    function input(type, value, extra) { var props = { class: "input", type: type, value: value || "" }; for (var k in extra || {}) props[k] = extra[k]; return h("input", props); }
    var f = {
      name: input("text", "", { autocomplete: "name" }),
      email: input("email", c0.email, { autocomplete: "email", placeholder: "you@example.com" }),
      phone: input("tel", c0.phone, { autocomplete: "tel", inputmode: "tel", placeholder: "07123 456789" }),
      whatsapp: input("tel", c0.whatsapp, { autocomplete: "off", inputmode: "tel", placeholder: "Same number, or a different one" }),
      shipName: input("text", "", { autocomplete: "shipping name" }),
      address1: input("text", "", { autocomplete: "address-line1" }),
      address2: input("text", "", { autocomplete: "address-line2" }),
      city: input("text", "", { autocomplete: "address-level2" }),
      county: input("text", "", { autocomplete: "address-level1" }),
      postcode: input("text", "", { autocomplete: "postal-code", placeholder: "SW1A 1AA", maxlength: 8 }),
      country: input("text", "United Kingdom", { readonly: true }),
      notes: h("textarea", { class: "textarea", rows: 3, placeholder: "Anything we should know about the order or delivery." })
    };
    var shipTouched = false;
    f.shipName.addEventListener("input", function () { shipTouched = true; });
    f.name.addEventListener("input", function () { if (!shipTouched) f.shipName.value = f.name.value; });

    /* ---- delivery: the site's own option, free standard delivery with its estimated window ---- */
    var eta = "";
    var method = { key: "standard", label: "Standard delivery", price: 0, eta: "" };
    var etaBox = h("small", { class: "t-micro t-muted", text: "Estimated arrival is shown once the delivery time is known." });
    var P = root.LevPricing;
    if (P && D.pricing) fetch(D.pricing).then(function (r) { return r.json(); }).then(function (cfg) { var d = P.delivery(cfg); eta = "Estimated arrival " + P.shortDate(d.earliest) + " to " + P.shortDate(d.latest); method.eta = eta; etaBox.textContent = eta; }).catch(function () { });
    var deliveryCard = h("section", { class: "card ik-sec" }, [
      h("h2", { class: "t-h3", text: "Delivery method" }),
      h("label", { class: "ik-radio is-on" }, [
        h("input", { type: "radio", name: "delivery", value: "standard", checked: true }),
        h("span", { class: "ik-radio__text" }, [h("strong", { text: "Standard delivery" }), etaBox]),
        h("strong", { class: "t-num", text: "Free" })
      ])
    ]);

    var errBox = h("div", { class: "ik-errors", role: "alert", hidden: true });
    var note = H.note();
    var button = h("button", { class: "btn btn--accent btn--block btn--lg", type: "submit", html: "<span>Place demo order</span>" + ARROW });
    var form = h("form", { class: "ik-form", novalidate: true }, [
      h("section", { class: "card ik-sec" }, [h("h2", { class: "t-h3", text: "Contact" }), h("div", { class: "ik-two" }, [field("Your name", f.name, "name"), field("Email", f.email, "email")]), h("div", { class: "ik-two" }, [field("Phone number", f.phone, "phone", "In case we need to ask about your order or your design."), field("WhatsApp number (optional, but preferred)", f.whatsapp, "whatsapp", "The quickest way for us to send you a proof or a question.")])]),
      h("section", { class: "card ik-sec" }, [h("h2", { class: "t-h3", text: "Delivery address" }), field("Full name", f.shipName, "shipName"), field("Address line 1", f.address1, "address1"), field("Address line 2 (optional)", f.address2, "address2"), h("div", { class: "ik-two" }, [field("Town or city", f.city, "city"), field("County (optional)", f.county, "county")]), h("div", { class: "ik-two" }, [field("Postcode", f.postcode, "postcode"), field("Country", f.country, "country")])]),
      deliveryCard,
      h("section", { class: "card ik-sec" }, [h("h2", { class: "t-h3", text: "Order notes (optional)" }), h("label", { class: "field" }, [h("span", { class: "sr-only", text: "Order notes" }), f.notes])]),
      h("div", { class: "ik-place" }, [
        button,
        h("p", { class: "t-small t-muted", text: "Your artwork is checked by a person before printing." }),
        note ? h("p", { class: "t-micro t-muted ik-handoffnote", text: note }) : null,
        errBox
      ])
    ]);

    /* ---- order summary ---- */
    var t = totals(lines);
    var side = h("aside", { class: "ik-side card" }, [h("h2", { class: "t-h3", text: "Order summary" })]);
    var mini = h("ul", { class: "ik-mini" });
    lines.forEach(function (l) {
      var pic = h("span", { class: "ik-mini__pic" });
      thumbsOf(l).then(function (ts) { if (ts[0]) pic.appendChild(thumbFigure(ts[0])); });
      mini.appendChild(h("li", {}, [pic, h("span", { class: "ik-mini__txt" }, [h("strong", { text: l.title }), h("span", { class: "t-small t-muted", text: l.pieces + " pieces · " + designsSummary(l).toLowerCase() })]), h("strong", { class: "t-num", text: money(l.pricing.sale_total) })]));
    });
    side.appendChild(mini); side.appendChild(summaryRows(t));
    side.appendChild(h("a", { class: "t-small", href: url("cart"), text: "Change something in the cart" }));
    mount.appendChild(h("div", { class: "ik-grid ik-grid--checkout" }, [form, side]));

    /* ---- checks, in plain words ---- */
    function setErr(name, msg) { errors[name].textContent = msg || ""; var inp = document.getElementById("f-" + name); if (inp) inp.setAttribute("aria-invalid", msg ? "true" : "false"); return !msg; }
    function validate() {
      var ok = true, v = function (cond, name, msg) { var good = setErr(name, cond ? "" : msg); if (!good) ok = false; };
      v(f.name.value.trim().length > 1, "name", "Add your name.");
      v(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim()), "email", "Add a real email address, like you@example.com.");
      v(/^[0-9+ ().\-]{7,20}$/.test(f.phone.value.trim()), "phone", "Add a phone number, digits only (spaces and + are fine).");
      v(!f.whatsapp.value.trim() || /^[0-9+ ().\-]{7,20}$/.test(f.whatsapp.value.trim()), "whatsapp", "A WhatsApp number uses digits only (spaces and + are fine).");
      v(f.shipName.value.trim().length > 1, "shipName", "Add the name for the delivery.");
      v(f.address1.value.trim().length > 2, "address1", "Add the first line of the address.");
      v(f.city.value.trim().length > 1, "city", "Add the town or city.");
      v(S.POSTCODE.test(f.postcode.value.trim()), "postcode", "Add a UK postcode, like SW1A 1AA.");
      if (!ok) { var bad = form.querySelector('[aria-invalid="true"]'); if (bad) bad.focus(); }
      return ok;
    }
    [f.name, f.email, f.phone, f.whatsapp, f.shipName, f.address1, f.city, f.postcode].forEach(function (i) { i.addEventListener("input", function () { if (i.getAttribute("aria-invalid") === "true") errors[i.name].textContent = ""; }); });

    async function buildOrder() {
      var id = S.orders.nextId(), now = new Date();
      var merged = await mergeLines(lines);
      for (var mi = 0; mi < merged.length; mi++) { nameFiles(merged[mi]); await listFilesInPreview(merged[mi]); }
      var t2 = totals(merged);
      return {
        id: id, placedAt: now.toISOString(), placedOn: S.londonDate(now), step: 0,
        contact: {}, delivery: {}, notes: "",
        lines: merged,
        totals: { subtotal: t2.subtotal, discount: t2.discount, delivery: 0, total: t2.total, pieces: t2.pieces },
        paid: "Demo order, no payment taken"
      };
    }
    function fillOrder(order) {
      order.contact = { name: f.name.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim(), whatsapp: f.whatsapp.value.trim() };
      order.delivery = { fullName: f.shipName.value.trim(), line1: f.address1.value.trim(), line2: f.address2.value.trim(), city: f.city.value.trim(), county: f.county.value.trim(), postcode: S.tidyPostcode(f.postcode.value), country: "United Kingdom", method: { key: method.key, label: method.label, price: 0, eta: method.eta } };
      order.notes = f.notes.value.trim();
    }
    function showErrors(list) {
      errBox.innerHTML = ""; errBox.hidden = false;
      errBox.appendChild(h("strong", { text: "The print team could not take this order yet:" }));
      errBox.appendChild(h("ul", {}, list.map(function (e) { return h("li", { text: e }); })));
      errBox.appendChild(h("p", { class: "t-small", text: "Please fix this and press Place demo order again." }));
    }
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (submitting) return;                       // a second press while the first is still sending does nothing
      errBox.hidden = true;
      if (!validate()) return;
      submitting = true; button.disabled = true; button.querySelector("span").textContent = "Sending your order…";
      try {
        var order = pending || await buildOrder();
        fillOrder(order);
        S.orders.save(order);
        var res = await H.sendOrder(order, { orderOnly: true });     // the order first; the files follow on the order page, with progress
        if (res.state === "rejected" && res.orderSentLines === 0) {
          pending = order; S.orders.remove(order.id);   // nothing reached the print team: stay here and let the customer fix it
          showErrors(res.errors.length ? res.errors : ["The order was not accepted."]);
          return;
        }
        S.cart.empty();
        location.href = url("order", order.id) + "&placed=1" + (!res.allSent && res.orderSent && res.state === "partial" ? "&send=1" : "");
      } catch (err) {
        errBox.hidden = false; errBox.textContent = "Something went wrong: " + (err && err.message ? err.message : err) + " Your cart is untouched, please try again.";
      } finally { submitting = false; button.disabled = false; button.querySelector("span").textContent = "Place demo order"; }
    });
  }

  /* ====================================================================== the order page */
  function orderPage(mount) {
    var params = new URLSearchParams(location.search), id = params.get("id");
    var order = S.orders.get(id);
    mount.innerHTML = "";
    if (!order) {
      mount.appendChild(h("div", { class: "ik-empty card" }, [
        h("h1", { class: "t-h2", text: "We could not find that order." }),
        h("p", { class: "t-lead", text: "Orders are kept in the browser they were placed in. Check the number, or open your orders list." }),
        h("a", { class: "btn btn--accent btn--lg", href: url("orders"), text: "My orders" })
      ]));
      return;
    }
    loadFonts(order.lines);
    /* closed "details" would print closed: open them all for the print window, then put them back */
    window.addEventListener("beforeprint", function () { [].forEach.call(document.querySelectorAll("details"), function (d) { d.dataset.was = d.open ? "1" : ""; d.open = true; }); });
    window.addEventListener("afterprint", function () { [].forEach.call(document.querySelectorAll("details"), function (d) { d.open = !!d.dataset.was; }); });
    document.title = "Order " + order.id + " · " + ((D.brand || {}).name || "");
    var placed = params.get("placed") === "1";

    function draw() {
      mount.innerHTML = "";
      var sum = H.summary(order), t = order.totals, status = S.STATUS[order.step || 0];
      /* head */
      mount.appendChild(h("div", { class: "ik-printhead" }, [h("strong", { text: (D.brand || {}).name || "" }), h("span", { text: "Order " + order.id })]));
      mount.appendChild(h("div", { class: "ik-head" }, [
        h("div", {}, [h("div", { class: "t-eyebrow", text: "Order status" }), h("h1", { class: "t-h1", text: "Order " + order.id }), h("p", { class: "t-lead", text: "Placed " + S.londonStamp(order.placedAt) + " (London time)" })]),
        h("span", { class: "ik-badge", text: status })
      ]));
      if (placed) {
        if (sum.allSent && sum.state === "sent") mount.appendChild(h("p", { class: "ik-banner ik-banner--good", role: "status", text: "Order " + order.id + " received. Our team checks your artwork this evening and we message you on WhatsApp if we need anything." }));
        else if (sum.state === "off" || sum.state === "demo") mount.appendChild(h("p", { class: "ik-banner ik-banner--good", role: "status", text: "Order " + order.id + " received (demo order, no payment taken). Our team checks your artwork this evening and we message you on WhatsApp if we need anything." }));
        else if (sum.sending || (sum.orderSent && sum.filesLeft && !sum.reason)) mount.appendChild(h("p", { class: "ik-banner ik-banner--demo", role: "status", text: "Order " + order.id + " is in. We are sending your artwork files now: please keep this page open until it says “Sent to the print team”." }));
        else if (sum.orderSent) mount.appendChild(h("p", { class: "ik-banner ik-banner--bad", role: "alert", text: "Your order " + order.id + " is saved and sent, but " + sum.filesLeft + (sum.filesLeft === 1 ? " file" : " files") + " still to send. Press “Send now” below." + (sum.reason ? " (" + sum.reason + ")" : "") }));
        else mount.appendChild(h("p", { class: "ik-banner ik-banner--bad", role: "alert", text: "Your order " + order.id + " is saved, but " + (sum.reason ? sum.reason.charAt(0).toLowerCase() + sum.reason.slice(1) : "we could not send it to the print team yet.") + " Press “Send now” below." }));
      }
      /* the progress track */
      var track = h("ol", { class: "ik-track", "aria-label": "Order progress" });
      S.STATUS.forEach(function (s, i) { track.appendChild(h("li", { class: i < order.step ? "is-done" : i === order.step ? "is-now" : "", "aria-current": i === order.step ? "step" : null }, [h("i", { text: i < order.step ? "✓" : String(i + 1) }), h("span", { text: s })])); });
      mount.appendChild(h("section", { class: "card ik-sec ik-trackcard" }, [track, h("div", { class: "ik-noprint ik-demo" }, [
        h("button", { class: "btn btn--ghost btn--sm", type: "button", disabled: order.step >= S.STATUS.length - 1, text: "Demo: move to next step", onclick: function () { order.step = Math.min(S.STATUS.length - 1, (order.step || 0) + 1); S.orders.save(order); draw(); } }),
        h("span", { class: "t-micro t-muted", text: "For showing the progress track in a demo. It does not change anything for the print team." })
      ])]));

      var grid = h("div", { class: "ik-grid ik-grid--order" }), left = h("div", { class: "ik-stack" }), right = h("div", { class: "ik-stack" });
      /* items */
      var items = h("section", { class: "card ik-sec" }, [h("h2", { class: "t-h3", text: order.lines.length > 1 ? "Items (" + order.lines.length + ")" : "Item" })]);
      order.lines.forEach(function (line, li) { items.appendChild(orderLine(order, line, li)); });
      left.appendChild(items);
      if (order.notes) left.appendChild(h("section", { class: "card ik-sec" }, [h("h2", { class: "t-h3", text: "Order notes" }), h("p", { text: order.notes })]));
      if (order.lines.some(function (l) { return l.notes; })) left.appendChild(h("section", { class: "card ik-sec" }, [h("h2", { class: "t-h3", text: "Notes for the art team" }), h("div", {}, order.lines.filter(function (l) { return l.notes; }).map(function (l) { return h("p", {}, [order.lines.length > 1 ? h("strong", { text: l.title + ": " }) : null, l.notes]); }))]));
      left.appendChild(documentsCard(order));

      /* pricing */
      var pricing = h("section", { class: "card ik-sec" }, [h("h2", { class: "t-h3", text: "Pricing" })]);
      if (order.lines.length > 1) { var ul = h("ul", { class: "ik-plain" }); order.lines.forEach(function (l, i) { ul.appendChild(h("li", {}, [h("span", { text: H.requestId(order, i) + " · " + l.title + " × " + l.pieces }), h("span", { class: "t-num", text: money(l.pricing.list_total) })])); }); pricing.appendChild(ul); }
      pricing.appendChild(summaryRows({ subtotal: t.subtotal, discount: t.discount, delivery: 0, total: t.total, pieces: t.pieces }, { delivery: "Free" }));
      pricing.appendChild(h("p", { class: "ik-paid", html: "<strong>Paid:</strong> " + S.esc(order.paid) + "." }));
      right.appendChild(pricing);
      var c = order.contact, d = order.delivery;
      right.appendChild(h("section", { class: "card ik-sec" }, [h("h2", { class: "t-h3", text: "Customer" }), h("dl", { class: "ik-facts" }, [fact("Name", c.name), fact("Email", c.email), fact("Phone", c.phone), fact("WhatsApp", c.whatsapp || "Not given")])]));
      right.appendChild(h("section", { class: "card ik-sec" }, [h("h2", { class: "t-h3", text: "Delivery" }), h("address", { class: "ik-address" }, addressLines(d)), h("p", { class: "t-small", html: "<strong>" + S.esc(d.method.label) + "</strong> · Free" })]));
      /* hand-off */
      var hc = handoffCard(order, sum, draw); if (hc) right.appendChild(hc);
      /* actions */
      right.appendChild(h("div", { class: "ik-acts ik-noprint" }, [
        h("button", { class: "btn btn--accent btn--block", type: "button", text: "Reorder", onclick: function () { reorder(order); } }),
        h("button", { class: "btn btn--ghost btn--block", type: "button", text: "Print order", onclick: function () { window.print(); } }),
        h("a", { class: "btn btn--ghost btn--block", href: url("orders"), text: "My orders" })
      ]));
      grid.appendChild(left); grid.appendChild(right); mount.appendChild(grid);
    }
    draw();

    /* while files are going, only the "Print team" card is redrawn, so the page does not jump */
    window.addEventListener("inkfold-progress", function (e) {
      if (!e.detail || e.detail.id !== order.id) return;
      var old = document.querySelector(".ik-hand"); if (!old) return;
      var fresh = handoffCard(order, H.summary(order), draw); if (fresh) old.replaceWith(fresh);
    });
    /* straight from checkout: the order is in, now send the files and show how far it is */
    if (params.get("send") === "1") {
      var p2 = new URLSearchParams(location.search); p2.delete("send"); history.replaceState(null, "", location.pathname + "?" + p2.toString());
      var s0 = H.summary(order);
      if (!s0.allSent && s0.orderSent && !H.config().demo) H.sendOrder(order).then(draw, draw);
    }
  }
  /* the address as text lines with a line break between each */
  function addressLines(d) {
    var rows = [d.fullName, d.line1, d.line2, d.city + (d.county ? ", " + d.county : ""), d.postcode, d.country].filter(Boolean), out = [];
    rows.forEach(function (r, i) { if (i) out.push(h("br")); out.push(r); });
    return out;
  }
  function fact(a, b) { return h("div", {}, [h("dt", { text: a }), h("dd", { text: b || "–" })]); }

  function orderLine(order, line, li) {
    var box = h("article", { class: "ik-oline" });
    box.appendChild(h("div", { class: "ik-oline__head" }, [
      h("div", {}, [order.lines.length > 1 ? h("span", { class: "tag", text: H.requestId(order, li) }) : null, h("h3", { class: "t-h3", text: line.title }), h("p", { class: "t-small t-muted", text: line.brand + " · style code " + line.code + " · " + line.decoration + (line.designName ? " · design name “" + line.designName + "”" : "") })]),
      h("div", { class: "ik-oline__price" }, [h("strong", { class: "t-num", text: money(line.pricing.sale_total) }), h("span", { class: "t-small t-muted", text: line.pieces + " pieces" })])
    ]));
    var thumbsHolder = h("div", { class: "ik-oline__designs" });
    box.appendChild(thumbsHolder);
    thumbsOf(line).then(function (ts) {
      line.designs.forEach(function (d) {
        var sec = h("section", { class: "ik-design" }, [h("h4", { class: "ik-design__title", text: line.designs.length > 1 ? d.label : "Your design" })]);
        sec.appendChild(sizeTable(d));
        var strip = h("div", { class: "ik-strip" });
        ts.filter(function (x) { return x.design === d.number; }).forEach(function (x) { strip.appendChild(thumbFigure(x, x.colourName + " · " + x.label)); });
        if (!strip.children.length) strip.appendChild(noPicture());
        sec.appendChild(strip);
        var pos = h("table", { class: "ik-pos" }), hd = h("tr");
        ["Print position", "Printed size", "What is printed", "File"].forEach(function (x) { hd.appendChild(h("th", { text: x })); });
        pos.appendChild(h("thead", {}, hd));
        var pb = h("tbody");
        d.positions.forEach(function (p) { pb.appendChild(h("tr", {}, [h("th", { scope: "row", text: p.label }), h("td", { class: "t-num", "data-label": "Printed size", text: inch(p.width_cm) + " × " + inch(p.height_cm) + " in" }), h("td", { "data-label": "What is printed", text: p.what.join("; ") + (p.out ? " (part of it sits outside the print area and will be cut off)" : "") }), h("td", { "data-label": "File", text: fileLabel(line, p) })])); });
        pos.appendChild(pb);
        sec.appendChild(h("div", { class: "ik-tablewrap" }, pos));
        thumbsHolder.appendChild(sec);
      });
    });
    if (line.names && line.names.length) {
      var nt = h("table", { class: "ik-pos" }); nt.appendChild(h("thead", {}, h("tr", {}, ["Name", "Number", "Size"].map(function (x) { return h("th", { text: x }); }))));
      var nb = h("tbody"); line.names.forEach(function (r) { nb.appendChild(h("tr", {}, [h("td", { "data-label": "Name", text: r.name || "–" }), h("td", { class: "t-num", "data-label": "Number", text: r.number || "–" }), h("td", { "data-label": "Size", text: r.size || "–" })])); }); nt.appendChild(nb);
      box.appendChild(h("details", { class: "ik-details" }, [h("summary", { text: "Names and numbers (" + line.names.length + ")" }), h("div", { class: "ik-tablewrap" }, nt)]));
    }
    var rows = h("dl", { class: "ik-rows ik-rows--small" });
    (line.pricing.rows || []).forEach(function (r) { rows.appendChild(h("div", { class: "ik-row " + (r[2] || "") }, [h("dt", { text: r[0] }), h("dd", { class: "t-num", text: r[1] })])); });
    box.appendChild(h("details", { class: "ik-details" }, [h("summary", { text: "How this line is priced" }), rows]));
    return box;
  }

  function documentsCard(order) {
    var card = h("section", { class: "card ik-sec" }, [h("h2", { class: "t-h3", text: "Documents" })]);
    var previews = h("div", { class: "ik-docs" });
    order.lines.forEach(function (l, i) {
      previews.appendChild(h("button", { class: "btn btn--white", type: "button", text: "Download order preview" + (order.lines.length > 1 ? " (" + H.requestId(order, i) + ")" : ""), onclick: function () {
        S.get(l.blobs && l.blobs.preview).then(function (html) { if (!html) { toast("The order preview is no longer kept in this browser."); return; } S.download(html, l.previewName || (order.id + "-preview.html"), "text/html"); });
      } }));
    });
    card.appendChild(previews);
    var customer = [], made = [];
    order.lines.forEach(function (l) { (l.files || []).forEach(function (f) { (f.kind === "rendered" ? made : customer).push({ line: l, f: f }); }); });
    function fileLink(x) {
      var shown = x.f.name, yours = x.f.kind !== "rendered" && x.f.orig && x.f.orig !== x.f.name ? " (your file: " + x.f.orig + ")" : "";
      return h("li", {}, [h("button", { class: "ik-link", type: "button", text: shown, onclick: function () {
        S.get(x.f.key).then(function (b) { if (!b) { toast("That file is no longer kept in this browser."); return; } S.download(b, shown); });
      } }), h("span", { class: "t-micro t-muted", text: yours + " " + ({ upload: "your upload", original: "your original (before the white was removed)", "print file": "print file you attached", rendered: "drawn from your design" }[x.f.kind] || "") + " · " + Math.max(1, Math.round(x.f.size / 1024)) + " KB" })]);
    }
    card.appendChild(h("h3", { class: "t-small ik-sub", text: "Download artwork files" }));
    if (customer.length) card.appendChild(h("ul", { class: "ik-plain ik-files" }, customer.map(fileLink)));
    else card.appendChild(h("p", { class: "t-small t-muted", text: "No files were uploaded: the design was made in the studio." }));
    if (made.length) card.appendChild(h("details", { class: "ik-details" }, [h("summary", { text: "Print-ready pictures made from your design (" + made.length + ")" }), h("ul", { class: "ik-plain ik-files" }, made.map(fileLink))]));
    return card;
  }

  function handoffCard(order, sum, redraw) {
    if (!H.config().debug && (sum.state === "off" || sum.state === "demo")) return null;   // hand-off switched off: a developer matter, not for customers
    var card = h("section", { class: "card ik-sec ik-hand" }, [h("h2", { class: "t-h3", text: "Print team" })]), pr = H.progressOf(order.id);
    if (sum.allSent) {
      card.appendChild(h("p", { class: "ik-hand__line is-good" }, [h("i"), "Sent to the print team"]));
    } else if (pr) {
      card.appendChild(h("p", { class: "ik-hand__line is-wait", role: "status" }, [h("i"), pr.text]));
      card.appendChild(h("div", { class: "ik-bar", role: "progressbar", "aria-valuenow": String(pr.pct), "aria-valuemin": "0", "aria-valuemax": "100" }, h("i", { style: "width:" + pr.pct + "%" })));
      card.appendChild(h("p", { class: "t-small t-muted", text: "Your order is saved here the whole time." }));
    } else {
      var partial = sum.orderSent && sum.filesLeft > 0;
      card.appendChild(h("p", { class: "ik-hand__line is-wait" }, [h("i"), partial ? "Order sent, " + sum.filesLeft + (sum.filesLeft === 1 ? " file" : " files") + " still to send" : "Not sent yet"]));
      var why = sum.state === "off" ? H.note() : sum.state === "demo" ? H.note() : sum.reason;
      if (H.config().debug) { var dt = order.lines.map(function (l) { return l.handoff && l.handoff.detail; }).filter(Boolean)[0]; if (dt) card.appendChild(h("p", { class: "t-micro t-muted", text: "Debug: " + dt })); }
      if (why && !sum.errors.length) card.appendChild(h("p", { class: "t-small t-muted", text: why }));
      if (sum.errors.length) card.appendChild(h("ul", { class: "ik-errlist" }, sum.errors.map(function (e) { return h("li", { text: e }); })));
      var btn = h("button", { class: "btn btn--accent btn--sm ik-noprint", type: "button", text: "Send now", onclick: function () {
        if (btn.disabled) return; btn.disabled = true; btn.textContent = "Sending…";
        var run = H.sendOrder(order);
        run.then(function () { redraw(); }).catch(function (e) { redraw(); toast((e && e.message) || "Could not send. Try again."); });
      } });
      card.appendChild(btn);
    }
    if (order.lines.length > 1) card.appendChild(h("ul", { class: "ik-plain ik-small" }, order.lines.map(function (l, i) { var st = (l.handoff && l.handoff.state) || "unsent"; return h("li", {}, [h("span", { text: H.requestId(order, i) }), h("span", { class: "t-micro " + (st === "sent" ? "ik-ok" : "t-muted"), text: st === "sent" ? "Sent" : st === "partial" ? "Order sent, files to send" : "Not sent" })]); })));
    return card;
  }

  function reorder(order) {
    var jobs = order.lines.map(function (l) { return S.cloneLine(l, S.uid("L")); });
    Promise.all(jobs).then(function (copies) {
      copies.forEach(function (c) { c.addedAt = new Date().toISOString(); S.cart.add(c); });
      location.href = url("cart") + "?added=" + encodeURIComponent(copies[0].id);
    }).catch(function (e) { toast((e && e.message) || "Could not add these back to the cart."); });
  }

  /* ====================================================================== My orders */
  function ordersPage(mount) {
    var list = S.orders.list();
    mount.innerHTML = "";
    mount.appendChild(h("h1", { class: "t-h1 ik-title", text: "My orders" }));
    if (!list.length) {
      mount.appendChild(h("div", { class: "ik-empty card" }, [
        h("h2", { class: "t-h2", text: "No orders yet." }),
        h("p", { class: "t-lead", text: "Orders you place in this browser will be listed here." }),
        h("a", { class: "btn btn--accent btn--lg", href: url("studio", "PC54"), html: "<span>Start designing</span>" + ARROW })
      ]));
      return;
    }
    loadFonts(list.reduce(function (a, o) { return a.concat(o.lines); }, []));
    mount.appendChild(h("p", { class: "t-small t-muted", text: "These are the orders placed in this browser. They are kept here, not in an account." }));
    var ul = h("div", { class: "ik-orders" });
    list.forEach(function (o) {
      var sum = H.summary(o), pic = h("span", { class: "ik-mini__pic ik-mini__pic--lg" });
      thumbsOf(o.lines[0]).then(function (ts) { if (ts[0]) pic.appendChild(thumbFigure(ts[0])); });
      ul.appendChild(h("a", { class: "ik-order card", href: url("order", o.id) }, [
        pic,
        h("span", { class: "ik-order__main" }, [h("strong", { class: "t-h3", text: "Order " + o.id }), h("span", { class: "t-small t-muted", text: S.londonStamp(o.placedAt) + " · " + o.totals.pieces + " pieces · " + o.lines.map(function (l) { return l.title; }).join(", ") })]),
        h("span", { class: "ik-order__side" }, [h("span", { class: "ik-badge", text: S.STATUS[o.step || 0] }), h("strong", { class: "t-num", text: money(o.totals.total) }), (sum.allSent || H.config().debug || (sum.state !== "off" && sum.state !== "demo")) ? h("span", { class: "t-micro " + (sum.allSent ? "ik-ok" : "t-muted"), text: sum.allSent ? "Sent to the print team" : "Not sent yet" }) : null])
      ]));
    });
    mount.appendChild(ul);
  }

  root.InkfoldPages = { cart: cartPage, checkout: checkoutPage, order: orderPage, orders: ordersPage };
})(window);
