/* Inkfold demo shop: the hand-off of a placed order to the order automation (n8n webhooks).

   For each order line (one request per line; a two-line order is INK-2001-A and INK-2001-B):
     1. the order itself goes to the order webhook as a small message (customer_files is an empty list,
        preview_html is included);
     2. then every artwork file, one at a time: ask for an upload link (webhook A), PUT the file straight to
        that link (no key), then tell the automation the file is uploaded (webhook B, "add file").
   A file may be up to 50 MB. What was saved is remembered per file in the order's local record, so a
   retry ("Send now") sends only what is missing and never uploads a file twice.

   The key is never in this file: it comes from prototype/inkfold-config.js, which is kept out of git and
   out of the public copy (window.INKFOLD_ORDER_API = { url, key, demo, debug }).

   Demo mode (on by default, and always on when there is no key): nothing is sent and the order is still
   saved. With debug on, a window shows the order request and the list of files. */
(function (root) {
  "use strict";

  var S = root.InkfoldShop;
  var DEFAULT_URL = "";
  var MAX_FILE = 50 * 1024 * 1024;        // one artwork file may be up to 50 MB
  var LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  var inflight = {};                      // order id -> promise: a double press never sends twice
  var progress = {};                      // order id -> { text, pct } while files are going

  function config() {
    var c = root.INKFOLD_ORDER_API || {}, key = String(c.key || "").trim();
    return { url: c.url || DEFAULT_URL, key: key, hasKey: !!key, demo: c.demo !== false || !key, debug: c.debug === true, uploadUrl: c.uploadUrl, addFileUrl: c.addFileUrl };
  }
  /* the three webhooks: the order one is set; the other two sit beside it unless the config names them */
  function urls() {
    var c = config(), m = /^(.*\/webhook\/)/.exec(c.url), base = m ? m[1] : c.url.replace(/[^\/]*$/, "");
    return { order: c.url, upload: c.uploadUrl || base + "inkfold-upload-url", add: c.addFileUrl || base + "inkfold-add-file" };
  }
  /* the quiet note under the order button and on the order page, or "" when sending is live */
  function note() {
    var c = config();
    if (!c.debug) return "";   // developer notes: customers never see them
    if (!c.hasKey) return "Order hand-off is off (no key set).";
    if (c.demo) return "Demo mode: the order is shown, not sent. Set demo to false in inkfold-config.js to send it.";
    return "";
  }
  function requestId(order, index) { return order.lines.length > 1 ? order.id + "-" + LETTERS.charAt(index) : order.id; }
  function mb(n) { return (n / 1048576).toFixed(n >= 10485760 ? 0 : 1) + " MB"; }

  /* ---------- progress, shown on the order page ---------- */
  function setProgress(id, text, pct) {
    if (text == null) delete progress[id]; else progress[id] = { text: text, pct: pct || 0 };
    try { root.dispatchEvent(new CustomEvent("inkfold-progress", { detail: { id: id } })); } catch (e) { /* older browser: the page redraws when sending ends */ }
  }
  function progressOf(id) { return progress[id] || null; }

  /* ---------- the request ---------- */
  var PREVIEW_NAME = "order-preview.html";
  /* the files a line sends, each once and in this order: the artwork (and any original kept beside a changed upload),
     then the order preview. The names were set when the order was built (D01 Front.png). */
  function listFiles(line) {
    var out = [], seen = {}, named = {};
    line.designs.forEach(function (d) { d.positions.forEach(function (p) { if (p.file) named[p.file] = true; }); });
    var recs = line.files || [];
    recs.forEach(function (rec, i) {
      if (seen[rec.name]) return;
      var isPos = !!named[rec.name], isOrig = rec.kind === "original" && i > 0;
      if (!isPos && !isOrig) return;
      seen[rec.name] = true; out.push({ name: rec.name, rec: rec });
    });
    line.designs.forEach(function (d) { d.positions.forEach(function (p) { if (p.file && !seen[p.file]) { seen[p.file] = true; out.push({ name: p.file, rec: null }); } }); });   // a name with no stored file: caught before sending
    out.push({ name: PREVIEW_NAME, preview: true });
    return out;
  }
  /* the bytes of one file, or null when it is no longer kept */
  async function blobOf(line, f) {
    if (f.preview) { var html = await S.get(line.blobs && line.blobs.preview); return html ? new Blob([html], { type: "text/html" }) : null; }
    return f.rec ? await S.get(f.rec.key) : null;
  }
  async function buildBody(order, line, index) {
    var designs = line.designs.map(function (d) {
      return {
        number: d.number,
        colours: d.colours.map(function (c) { return { name: c.name, sizes: c.sizes }; }),
        positions: d.positions.map(function (p) { return { label: p.label, width_cm: p.width_cm, height_cm: p.height_cm, customer_file: p.file || "" }; })
      };
    });
    var c = order.contact;
    return {
      order: {
        order_id: requestId(order, index),
        placed_on: order.placedOn,
        customer: { name: c.name, email: c.email, phone: S.e164(c.phone), whatsapp: S.e164(c.whatsapp || c.phone) },
        item: { name: line.title, brand: line.brand, code: line.code },
        decoration: line.decoration,
        pieces_total: S.sizesTotal(line.designs),
        designs: designs,
        pricing: { currency: "GBP", sale_total: S.round2(line.pricing.sale_total) }
      },
      customer_files: [],          // the files go separately, one at a time
      preview_html: ""             // the preview goes with them, as order-preview.html
    };
  }
  /* the automation's own checks, run first so the customer hears about a problem at once */
  function checkLocally(order) {
    var c = order.contact, errs = [];
    if (!String(c.name || "").trim()) errs.push("Add your name.");
    if (!String(c.email || "").trim()) errs.push("Add your email.");
    if (!String(c.phone || "").trim()) errs.push("Add your phone number.");
    return errs;
  }

  /* ---------- plain words for the automation's reasons ---------- */
  function plain(e) {
    var t = typeof e === "string" ? e : (e && (e.message || e.error || e.reason || e.detail)) || JSON.stringify(e), l = t.toLowerCase(), say = null;
    if (/pieces_total/.test(l)) say = "The number of pieces does not match the sizes in the order.";
    else if (/width_cm|height_cm/.test(l)) say = "A print position has no real printed size.";
    else if (/customer_file/.test(l)) say = "A print position is missing its artwork file.";
    else if (/order_id/.test(l)) say = "The order number was not accepted.";
    else if (/placed_on/.test(l)) say = "The order date was not accepted.";
    else if (/label/.test(l)) say = "A print position name is not accepted or is listed twice in one design.";
    else if (/phone|email|customer/.test(l)) say = "The contact details were not accepted.";
    return say || t;
  }

  /* ---------- the network ---------- */
  var NETWORK = "We could not send your order to the print team, try again.";
  async function postJson(url, obj, ms) {
    var cfg = config(), ctl = root.AbortController ? new AbortController() : null, timer = ctl && setTimeout(function () { ctl.abort(); }, ms || 90000);
    try {
      var res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "X-Inkfold-Key": cfg.key }, body: JSON.stringify(obj), signal: ctl ? ctl.signal : undefined });
      var data = null; try { data = await res.json(); } catch (e) { data = null; }
      return { status: res.status, data: data };
    } finally { if (timer) clearTimeout(timer); }
  }
  /* The file itself, straight to the storage link. No key here, on purpose. */
  function putFile(url, blob, onPct, type) {
    return new Promise(function (ok, no) {
      var x = new XMLHttpRequest();
      x.open("PUT", url);
      x.setRequestHeader("Content-Type", type || blob.type || "application/octet-stream");
      if (x.upload) x.upload.onprogress = function (e) { if (e.lengthComputable && onPct) onPct(Math.round(e.loaded / e.total * 100)); };
      x.onload = function () { ok(x.status); };
      x.onerror = function () { no(new Error("network")); };
      x.ontimeout = x.onerror; x.timeout = 20 * 60 * 1000;
      x.send(blob);
    });
  }
  /* like postJson, but a network failure comes back as status 0 instead of an error */
  async function tryPost(url, obj, ms) { try { return await postJson(url, obj, ms); } catch (e) { return { status: 0, data: null }; } }
  function reasonsOf(data) { return ((data && data.errors) || ["The print team could not accept this."]).map(plain); }

  /* One file: link, upload, tell the automation. Returns null when saved, or a result object to stop on.
     The storage refuses object names ending in .html or .htm (it answers 404 with no CORS headers, which a browser
     shows as a plain network error), so the preview is stored as order-preview.txt and is only called
     order-preview.html in the add-file request, where it gets its real name in Drive. */
  async function sendFile(order, index, f, entry, onPct, save) {
    var id = requestId(order, index), u = urls(), blob = await blobOf(order.lines[index], f), storeName = f.preview ? "order-preview.txt" : f.name;
    var label = f.preview ? "the order preview" : "the file “" + f.name + "”";
    function fail(step, status, why) { return { state: "failed", reason: "network", message: step === "link" ? "We could not get an upload link for " + label + ", try again." : step === "put" ? "The upload of " + label + " failed, try again." : cap(label) + " was uploaded but could not be added to the order, try again.", detail: step + " " + (status ? "status " + status : "no answer") + (why ? " " + why : "") }; }
    if (!entry.storage_path) {
      for (var attempt = 0; attempt < 2; attempt++) {                     // a failed upload gets one fresh link
        var a = await tryPost(u.upload, { order_id: id, file_name: storeName }, 60000);
        if (a.status === 400) return { state: "rejected", errors: reasonsOf(a.data) };
        if (a.status === 403) return { state: "failed", reason: "not_set_up", message: "Order hand-off is not set up." };
        if (a.status !== 200 || !a.data || !a.data.upload_url) return fail("link", a.status);
        var put;
        try { put = await putFile(a.data.upload_url, blob, onPct, f.preview ? "text/html" : ""); } catch (e) { put = 0; }
        if (put >= 200 && put < 300) { entry.storage_path = a.data.storage_path; save(); break; }
        if (attempt === 1) return fail("put", put, put ? "" : "(the browser got no answer from the storage link)");
      }
    }
    var c = await tryPost(u.add, { order_id: id, file: { name: f.name, storage_path: entry.storage_path } }, 90000);
    if (c.status === 201 || (c.status === 200 && c.data && c.data.status === "already_saved")) { entry.state = "saved"; save(); return null; }
    if (c.status === 404) return { state: "failed", reason: "order_missing", message: "The order has not reached the print team yet.", resend: true, detail: "add-file status 404" };
    if (c.status === 400) return { state: "rejected", errors: reasonsOf(c.data) };
    if (c.status === 403) return { state: "failed", reason: "not_set_up", message: "Order hand-off is not set up." };
    return fail("add", c.status);
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* ---------- sending ---------- */
  /* One line. opts.orderOnly: send the order request and stop (the files follow on the order page). */
  async function sendLine(order, index, opts) {
    var line = order.lines[index], cfg = config(), now = new Date().toISOString(), save = function () { S.orders.save(order); };
    var h = line.handoff = Object.assign({ files: {}, orderSent: false }, line.handoff || {});
    delete h.errors; delete h.message; delete h.reason; delete h.detail;
    var files = listFiles(line);
    /* every file must be there and within 50 MB before anything goes, so no order is left half sent for that reason */
    for (var i = 0; i < files.length; i++) {
      var blob = await blobOf(line, files[i]);
      if (!blob) return Object.assign(h, { state: "failed", reason: "files", message: "The file “" + files[i].name + "” is no longer kept in this browser. Please add the design to the cart again.", at: now });
      if (blob.size > MAX_FILE) return Object.assign(h, { state: "failed", reason: "too_big", message: "The file “" + ((files[i].rec && files[i].rec.orig) || files[i].name) + "” is " + mb(blob.size) + ", over the 50 MB limit. Please use a smaller version of it and add the design to the cart again.", at: now });
      h.files[files[i].name] = h.files[files[i].name] || { state: "pending", size: blob.size };
      h.files[files[i].name].size = blob.size;
    }
    save();
    /* 1. the order */
    if (!h.orderSent) {
      var body = await buildBody(order, line, index), res;
      try { res = await postJson(urls().order, body, 90000); }
      catch (e) { return Object.assign(h, { state: "failed", reason: "network", message: NETWORK, at: now }); }
      var d = res.data;
      if (res.status === 201 || res.status === 200) { h.orderSent = true; h.status = (d && d.status) || (res.status === 201 ? "created" : "ok"); }
      else if (res.status === 400) return Object.assign(h, { state: "rejected", errors: reasonsOf(d), at: now });
      else if (res.status === 403) return Object.assign(h, { state: "failed", reason: "not_set_up", message: "Order hand-off is not set up.", at: now });
      else return Object.assign(h, { state: "failed", reason: "network", message: NETWORK, at: now });
      save();
    }
    var left = files.filter(function (f) { return h.files[f.name].state !== "saved"; });
    h.state = left.length ? "partial" : "sent"; h.at = now; save();
    if (opts && opts.orderOnly) return h;
    /* 2. the files, one at a time */
    var total = files.length, done = total - left.length;
    for (var k = 0; k < left.length; k++) {
      var f = left[k], n = done + k + 1;
      setProgress(order.id, "Sending files " + n + " of " + total, 0);
      var stop = await sendFile(order, index, f, h.files[f.name], function (pct) { setProgress(order.id, "Sending files " + n + " of " + total, pct); }, save);
      if (stop) {
        if (stop.resend) h.orderSent = false;                              // the next try sends the order request again (safe: it answers already_received)
        Object.assign(h, stop, { at: new Date().toISOString() });
        if (stop.state === "failed") h.state = h.orderSent ? "partial" : "failed";
        save(); return h;
      }
    }
    h.state = "sent"; h.at = new Date().toISOString(); delete h.message; save();
    return h;
  }

  /* what the customer is told, from the lines' results */
  function summary(order) {
    var lines = order.lines, sent = 0, orderSent = 0, filesTotal = 0, filesLeft = 0;
    lines.forEach(function (l) {
      var h = l.handoff || {}, fs = h.files || {};
      if (h.state === "sent") { sent++; orderSent++; return; }
      if (h.orderSent) orderSent++;
      Object.keys(fs).forEach(function (k) { filesTotal++; if (fs[k].state !== "saved") filesLeft++; });
    });
    var first = lines.filter(function (l) { return !(l.handoff && l.handoff.state === "sent"); })[0], h0 = first && first.handoff;
    return {
      allSent: sent === lines.length, sent: sent, total: lines.length, orderSentLines: orderSent, orderSent: orderSent === lines.length,
      filesTotal: filesTotal, filesLeft: filesLeft, sending: !!progress[order.id],
      state: sent === lines.length ? "sent" : (h0 && h0.state) || "unsent",
      reason: h0 && (h0.message || (h0.errors && h0.errors.join(" "))) || "",
      errors: lines.reduce(function (a, l) { return a.concat((l.handoff && l.handoff.errors) || []); }, [])
    };
  }

  /* Send what has not gone yet. opts.orderOnly sends just the order requests (the checkout does this, then the
     order page sends the files and shows the progress). Returns the summary; the order is saved after each step. */
  function sendOrder(order, opts) {
    if (inflight[order.id]) return inflight[order.id];
    var cfg = config();
    inflight[order.id] = (async function () {
      try {
        var bad = checkLocally(order);
        if (bad.length) { order.lines.forEach(function (l) { l.handoff = { state: "rejected", errors: bad, at: new Date().toISOString() }; }); S.orders.save(order); return summary(order); }
        if (cfg.demo) {
          var bodies = [];
          for (var i = 0; i < order.lines.length; i++) bodies.push(await demoBody(order, order.lines[i], i));
          order.lines.forEach(function (l) { if (!l.handoff || l.handoff.state !== "sent") l.handoff = { state: cfg.hasKey ? "demo" : "off", at: new Date().toISOString() }; });
          S.orders.save(order);
          if (cfg.debug) await showJson(bodies);
          return summary(order);
        }
        for (var j = 0; j < order.lines.length; j++) {
          if (order.lines[j].handoff && order.lines[j].handoff.state === "sent") continue;
          var h = await sendLine(order, j, opts);
          S.orders.save(order);
          if (h.state !== "sent" && !(h.state === "partial" && opts && opts.orderOnly)) break;   // stop at the first problem: the customer can fix it and Send now finishes the rest
        }
        return summary(order);
      } finally { delete inflight[order.id]; setProgress(order.id, null); }
    })();
    return inflight[order.id];
  }

  /* ---------- demo mode: the order request and the file list, in a window with a Copy button ---------- */
  async function demoBody(order, line, index) {
    var b = await buildBody(order, line, index), list = [];
    for (var i = 0, fs = listFiles(line); i < fs.length; i++) { var blob = await blobOf(line, fs[i]); list.push({ name: fs[i].name, size_bytes: blob ? blob.size : 0 }); }
    b._files_sent_one_at_a_time_after_the_order = list;      // information only: these are not part of the order request
    return b;
  }
  function shorten(body) {
    var c = JSON.parse(JSON.stringify(body));
    if (c.preview_html) c.preview_html = "<" + c.preview_html.length.toLocaleString("en-GB") + " characters of HTML, shortened on screen; Copy gives all of it>";
    return JSON.stringify(c, null, 2);
  }
  function copyText(text) {
    if (root.navigator && navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (ok) {
      var t = document.createElement("textarea"); t.value = text; t.style.cssText = "position:fixed;left:-9999px"; document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); } catch (e) { /* nothing more to try */ } t.remove(); ok();
    });
  }
  function showJson(bodies) {
    return new Promise(function (done) {
      var cfg = config(), at = 0;
      var modal = document.createElement("div"); modal.className = "modal ik-json-modal";
      var box = document.createElement("div"); box.className = "modal__box stack ik-json"; modal.appendChild(box);
      var tabs = document.createElement("div"); tabs.className = "ik-json__tabs";
      var pre = document.createElement("pre"); pre.className = "ik-json__pre";
      function draw() {
        pre.textContent = shorten(bodies[at]);
        [].forEach.call(tabs.children, function (b, i) { b.classList.toggle("is-on", i === at); });
      }
      bodies.forEach(function (b, i) {
        var t = document.createElement("button"); t.type = "button"; t.className = "chip"; t.textContent = b.order.order_id;
        t.addEventListener("click", function () { at = i; draw(); }); tabs.appendChild(t);
      });
      var head = document.createElement("div"); head.className = "stack"; head.style.setProperty("--gap", "6px");
      head.innerHTML = '<div class="t-eyebrow">Demo mode</div><h2 class="t-h2">This is what we would send to the print team</h2>' +
        '<p class="t-small t-muted">' + (cfg.hasKey ? "A key is set, but demo is on in inkfold-config.js, so nothing was sent." : "No key is set in inkfold-config.js, so nothing was sent.") +
        " Your order is saved. " + (bodies.length > 1 ? "A two-line order sends one request per line. " : "") + "The order goes first; the files (names and sizes below, not their contents) are then sent one at a time.</p>";
      var row = document.createElement("div"); row.className = "ik-json__actions";
      var copy = document.createElement("button"); copy.type = "button"; copy.className = "btn btn--white"; copy.textContent = "Copy JSON";
      copy.addEventListener("click", function () { copyText(JSON.stringify(bodies[at], null, 2)).then(function () { copy.textContent = "Copied"; setTimeout(function () { copy.textContent = "Copy JSON"; }, 1800); }); });
      var close = document.createElement("button"); close.type = "button"; close.className = "btn btn--accent"; close.textContent = "Continue to my order";
      close.addEventListener("click", function () { modal.remove(); done(); });
      row.appendChild(copy); row.appendChild(close);
      box.appendChild(head); if (bodies.length > 1) box.appendChild(tabs); box.appendChild(pre); box.appendChild(row);
      document.body.appendChild(modal); draw(); close.focus();
    });
  }

  root.InkfoldHandoff = { config: config, note: note, sendOrder: sendOrder, summary: summary, buildBody: buildBody, requestId: requestId, plain: plain, showJson: showJson, progressOf: progressOf, MAX_FILE: MAX_FILE };
})(window);
