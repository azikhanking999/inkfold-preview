/* Inkfold demo shop: turns a finished design position into a print-ready PNG.

   Used when a print position is text, clip art, several things together, or a picture that was
   turned, flipped or had its white removed: there is no single uploaded file to send, so the
   position is drawn at its real printed size, at 300 dpi or more, on a see-through background.

   The studio's fonts come from Google Fonts and a picture made from an SVG cannot load them, so the
   fonts a position uses are fetched once and packed into the SVG as data (only the letters it needs). */
(function (root) {
  "use strict";

  var faceCache = {};     // "Anton|400" -> Promise of [{ css, ranges }]
  var MAX_SIDE = 8000;    // pixels: keeps even the biggest print area inside what a browser can draw

  function toBase64(buf) {
    var bytes = new Uint8Array(buf), s = "", step = 0x8000;
    for (var i = 0; i < bytes.length; i += step) s += String.fromCharCode.apply(null, bytes.subarray(i, i + step));
    return btoa(s);
  }
  /* "U+0000-00FF, U+0131" -> [[0,255],[305,305]] */
  function parseRanges(text) {
    if (!text) return null;
    return text.split(",").map(function (p) {
      var m = /U\+([0-9A-Fa-f?]+)(?:-([0-9A-Fa-f]+))?/.exec(p.trim()); if (!m) return null;
      if (m[1].indexOf("?") >= 0) return [parseInt(m[1].replace(/\?/g, "0"), 16), parseInt(m[1].replace(/\?/g, "F"), 16)];
      var a = parseInt(m[1], 16); return [a, m[2] ? parseInt(m[2], 16) : a];
    }).filter(Boolean);
  }
  function covers(ranges, text) {
    if (!ranges) return true;
    for (var i = 0; i < text.length; i++) { var c = text.codePointAt(i); for (var j = 0; j < ranges.length; j++) if (c >= ranges[j][0] && c <= ranges[j][1]) return true; }
    return false;
  }
  /* every font file Google offers for this family and weight, as data, with the letters each one covers */
  function faces(name, weight) {
    var key = name + "|" + weight;
    if (faceCache[key]) return faceCache[key];
    faceCache[key] = (async function () {
      var url = "https://fonts.googleapis.com/css2?family=" + encodeURIComponent(name).replace(/%20/g, "+") + ":wght@" + weight + "&display=swap";
      var css = await fetch(url).then(function (r) { if (!r.ok) throw new Error("font css " + r.status); return r.text(); });
      var out = [], blocks = css.match(/@font-face\s*\{[^}]*\}/g) || [];
      for (var i = 0; i < blocks.length; i++) {
        var b = blocks[i], src = /url\(([^)]+)\)/.exec(b); if (!src) continue;
        var range = /unicode-range:\s*([^;]+);/.exec(b);
        var buf = await fetch(src[1].replace(/["']/g, "")).then(function (r) { return r.arrayBuffer(); });
        var data = "data:font/woff2;base64," + toBase64(buf);
        out.push({ ranges: parseRanges(range && range[1]), css: '@font-face{font-family:"' + name + '";font-style:normal;font-weight:' + weight + ";src:url(" + data + ') format("woff2");' + (range ? "unicode-range:" + range[1] + ";" : "") + "}" });
      }
      return out;
    })();
    faceCache[key].catch(function () { delete faceCache[key]; });
    return faceCache[key];
  }
  /* css to put inside the SVG; fonts = [{ n, w, text }]. Missing fonts (offline) leave the browser's own fallback. */
  async function fontCss(fonts) {
    var css = "", missing = [];
    for (var i = 0; i < fonts.length; i++) {
      try {
        var list = await faces(fonts[i].n, fonts[i].w);
        list.forEach(function (f) { if (covers(f.ranges, fonts[i].text || "A")) css += f.css; });
      } catch (e) { missing.push(fonts[i].n); }
    }
    return { css: css, missing: missing };
  }

  /* an SVG string drawn to a PNG blob of exactly w x h pixels, background see-through */
  async function svgToPng(svg, w, h) {
    var url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
    try {
      var img = new Image();
      await new Promise(function (ok, no) { img.onload = ok; img.onerror = function () { no(new Error("The design could not be drawn.")); }; img.src = url; });
      if (img.decode) { try { await img.decode(); } catch (e) { /* drawn below anyway */ } }
      var c = document.createElement("canvas"); c.width = w; c.height = h;
      var ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      /* fonts packed in the SVG finish loading a moment after the picture: draw once more when they have */
      await new Promise(function (ok) { setTimeout(ok, 80); });
      ctx.clearRect(0, 0, w, h); ctx.drawImage(img, 0, 0, w, h);
      return await new Promise(function (ok, no) { c.toBlob(function (b) { b ? ok(b) : no(new Error("The picture was too big to make.")); }, "image/png"); });
    } finally { URL.revokeObjectURL(url); }
  }

  /* how many pixels for a print wIn x hIn inches at this density, never past MAX_SIDE */
  function pixelSize(wIn, hIn, dpi) {
    var w = Math.max(1, Math.round(wIn * dpi)), h = Math.max(1, Math.round(hIn * dpi));
    var k = Math.min(1, MAX_SIDE / Math.max(w, h));
    return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)), dpi: Math.round(dpi * k) };
  }

  /* a smaller copy of a picture (data URL in, data URL out) for the small pictures in the cart */
  function shrink(dataUrl, side) {
    return new Promise(function (ok) {
      if (/^data:image\/svg/.test(dataUrl)) return ok(dataUrl);
      var img = new Image();
      img.onload = function () {
        var k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
        if (k >= 1) return ok(dataUrl);
        var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        ok(c.toDataURL("image/png"));
      };
      img.onerror = function () { ok(dataUrl); };
      img.src = dataUrl;
    });
  }

  root.InkfoldRender = { fontCss: fontCss, svgToPng: svgToPng, pixelSize: pixelSize, shrink: shrink };
})(window);
