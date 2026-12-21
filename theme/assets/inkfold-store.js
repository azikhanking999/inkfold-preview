/* Inkfold demo shop: the cart and the orders, kept in this browser.

   Small facts (lines, totals, the customer, the order status) live in localStorage as plain JSON.
   Big things (the artwork the customer uploaded, the print-ready pictures, the downloadable order
   preview, the small pictures shown in the cart) live in IndexedDB, because localStorage holds only
   about 5 MB. If IndexedDB is not allowed (private windows), they stay in memory until the page is
   closed: the cart still works, a reload would lose the big files.

   Nothing here talks to a server. The hand-off to the order automation is inkfold-handoff.js. */
(function (root) {
  "use strict";

  var KEY = { cart: "inkfold:cart", orders: "inkfold:orders", counter: "inkfold:orderCounter" };
  var START = 2001;                       // the first order number (INK-2001)
  var STATUS = ["Order received", "Artwork checked", "Printing", "Packed", "Shipped", "Delivered"];

  /* ---------- big files: IndexedDB with a memory fallback ---------- */
  var mem = {}, dbPromise = null;
  function db() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (ok) {
      try {
        var r = indexedDB.open("inkfold", 1);
        r.onupgradeneeded = function () { r.result.createObjectStore("blobs"); };
        r.onsuccess = function () { ok(r.result); };
        r.onerror = r.onblocked = function () { ok(null); };
      } catch (e) { ok(null); }
    });
    return dbPromise;
  }
  function put(key, value) {
    return db().then(function (d) {
      if (!d) { mem[key] = value; return; }
      return new Promise(function (ok) {
        try {
          var t = d.transaction("blobs", "readwrite");
          t.objectStore("blobs").put(value, key);
          t.oncomplete = function () { ok(); };
          t.onerror = t.onabort = function () { mem[key] = value; ok(); };
        } catch (e) { mem[key] = value; ok(); }
      });
    });
  }
  function get(key) {
    return db().then(function (d) {
      if (!d) return mem[key];
      return new Promise(function (ok) {
        try {
          var r = d.transaction("blobs").objectStore("blobs").get(key);
          r.onsuccess = function () { ok(r.result !== undefined ? r.result : mem[key]); };
          r.onerror = function () { ok(mem[key]); };
        } catch (e) { ok(mem[key]); }
      });
    });
  }
  function del(key) {
    delete mem[key];
    return db().then(function (d) {
      if (!d) return;
      return new Promise(function (ok) {
        try { var t = d.transaction("blobs", "readwrite"); t.objectStore("blobs").delete(key); t.oncomplete = t.onerror = t.onabort = function () { ok(); }; } catch (e) { ok(); }
      });
    });
  }

  /* ---------- plain JSON in localStorage ---------- */
  function read(key, fallback) { try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; } }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch (e) { throw new Error("This browser has no room left to keep the cart. Clear some old orders and try again."); }
    try { root.dispatchEvent(new Event("inkfold-change")); } catch (e) { /* old browsers */ }
  }

  /* every big thing a line owns is listed here, so removing a line removes them all */
  function blobKeys(line) {
    var keys = [];
    var b = line.blobs || {};
    if (b.preview) keys.push(b.preview);
    if (b.thumbs) keys.push(b.thumbs);
    (line.files || []).forEach(function (f) { if (f.key) keys.push(f.key); });
    return keys;
  }
  function dropBlobs(line) { return Promise.all(blobKeys(line).map(del)); }
  /* a copy of a line with its own copies of the big files (used by "Reorder") */
  function cloneLine(line, newId) {
    var copy = JSON.parse(JSON.stringify(line));
    var jobs = [];
    function rekey(k) { if (!k) return k; var nk = k.replace("line:" + line.id + ":", "line:" + newId + ":"); jobs.push(get(k).then(function (v) { return v === undefined ? undefined : put(nk, v); })); return nk; }
    copy.id = newId;
    if (copy.blobs) { copy.blobs.preview = rekey(copy.blobs.preview); copy.blobs.thumbs = rekey(copy.blobs.thumbs); }
    (copy.files || []).forEach(function (f) { f.key = rekey(f.key); });
    delete copy.handoff; delete copy.requestId;
    return Promise.all(jobs).then(function () { return copy; });
  }

  /* ---------- the cart ---------- */
  var cart = {
    list: function () { return read(KEY.cart, []); },
    count: function () { return cart.list().length; },
    pieces: function () { return cart.list().reduce(function (n, l) { return n + (l.pieces || 0); }, 0); },
    find: function (id) { return cart.list().filter(function (l) { return l.id === id; })[0]; },
    /* the same finished design (same signature) only updates its line, so a double press does not make two */
    add: function (line) {
      var list = cart.list(), at = -1, i;
      for (i = 0; i < list.length; i++) if (list[i].sig && list[i].sig === line.sig) { at = i; break; }
      var old = at >= 0 ? list[at] : null;
      if (old) { line.addedAt = old.addedAt; list[at] = line; } else list.push(line);
      write(KEY.cart, list);
      if (old && old.id !== line.id) dropBlobs(old);
      return { replaced: !!old, line: line };
    },
    remove: function (id) {
      var list = cart.list(), gone = list.filter(function (l) { return l.id === id; })[0];
      write(KEY.cart, list.filter(function (l) { return l.id !== id; }));
      return gone ? dropBlobs(gone) : Promise.resolve();
    },
    /* the lines leave the cart but keep their files: the order now owns them */
    empty: function () { write(KEY.cart, []); }
  };

  /* ---------- orders ---------- */
  function numberOf(id) { var m = /^INK-(\d+)/.exec(id || ""); return m ? parseInt(m[1], 10) : 0; }
  var orders = {
    list: function () { return read(KEY.orders, []); },
    get: function (id) { return orders.list().filter(function (o) { return o.id === id; })[0]; },
    save: function (order) {
      var list = orders.list(), at = -1;
      for (var i = 0; i < list.length; i++) if (list[i].id === order.id) { at = i; break; }
      if (at >= 0) list[at] = order; else list.unshift(order);
      write(KEY.orders, list);
      return order;
    },
    remove: function (id) { write(KEY.orders, orders.list().filter(function (o) { return o.id !== id; })); },
    /* INK-2001, INK-2002 ... from a counter in this browser; a number is never used twice */
    nextId: function () {
      var c = parseInt(localStorage.getItem(KEY.counter), 10);
      if (!c || c < START - 1) c = START - 1;
      orders.list().forEach(function (o) { c = Math.max(c, numberOf(o.id)); });
      c += 1;
      try { localStorage.setItem(KEY.counter, String(c)); } catch (e) { /* the orders list still keeps it from repeating */ }
      return "INK-" + c;
    }
  };

  /* ---------- small helpers shared by the pages ---------- */
  function money(n) { return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n || 0); }
  function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }
  /* today's date in London, as 2026-12-19 */
  function londonDate(d) { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" }).format(d || new Date()); }
  function londonStamp(d) { return new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", dateStyle: "long", timeStyle: "short" }).format(d ? new Date(d) : new Date()); }
  /* the phone as the automation wants it: +44 and digits */
  function e164(v) {
    var s = String(v || "").replace(/[\s().\-]/g, "");
    if (!s) return "";
    if (s.charAt(0) === "+") return s;
    if (s.slice(0, 2) === "00") return "+" + s.slice(2);
    if (s.charAt(0) === "0") return "+44" + s.slice(1);
    if (s.slice(0, 2) === "44") return "+" + s;
    return s;
  }
  var POSTCODE = /^(GIR ?0AA|[A-PR-UWYZ]([0-9]{1,2}|([A-HK-Y][0-9]([0-9ABEHMNPRV-Y])?)|[0-9][A-HJKPS-UW]) ?[0-9][ABD-HJLNP-UW-Z]{2})$/i;
  function tidyPostcode(v) { var s = String(v || "").toUpperCase().replace(/\s+/g, ""); return s.length > 3 ? s.slice(0, -3) + " " + s.slice(-3) : s; }
  function uid(prefix) { return (prefix || "x") + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  /* file names the automation accepts: no \ / : * ? " < > | */
  function cleanName(n) { return String(n || "").replace(/[\\\/:*?"<>|]/g, "").replace(/\s+/g, " ").trim() || "file"; }
  function esc(t) { return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function sizesTotal(designs) {
    var n = 0;
    (designs || []).forEach(function (d) { (d.colours || []).forEach(function (c) { for (var k in c.sizes || {}) n += parseInt(c.sizes[k], 10) || 0; }); });
    return n;
  }
  function blobToBase64(blob) {
    return new Promise(function (ok, no) {
      var fr = new FileReader();
      fr.onload = function () { var s = String(fr.result); ok(s.slice(s.indexOf(",") + 1)); };
      fr.onerror = function () { no(fr.error); };
      fr.readAsDataURL(blob);
    });
  }
  function download(blobOrText, name, type) {
    var blob = blobOrText instanceof Blob ? blobOrText : new Blob([blobOrText], { type: type || "text/plain" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }

  root.InkfoldShop = {
    KEY: KEY, STATUS: STATUS, put: put, get: get, del: del, read: read, write: write,
    cart: cart, orders: orders, cloneLine: cloneLine, dropBlobs: dropBlobs,
    money: money, round2: round2, londonDate: londonDate, londonStamp: londonStamp, e164: e164,
    POSTCODE: POSTCODE, tidyPostcode: tidyPostcode, uid: uid, cleanName: cleanName, esc: esc,
    sizesTotal: sizesTotal, blobToBase64: blobToBase64, download: download
  };
})(window);
