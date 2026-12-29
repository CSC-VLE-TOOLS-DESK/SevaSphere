/* SevaSphere Face Guide v4.22
   Draws a head-and-shoulders guide (oval, crown line, eye line, chin line, centre line, shoulders)
   so a face can be placed correctly in passport / form photos.
   - CSC.FG.draw(ctx,x,y,w,h)       draw the guide inside a rectangle of a canvas
   - CSC.FG.button()                small ON/OFF button (all buttons stay in step)
   - CSC.FG.watch(box, opts)        keeps a guide over the picture (img / canvas) inside box, even when the tool redraws it
   A canvas can carry  canvas._fg = {x,y,w,h}  (fractions 0..1) when the photo is only part of it (for example photo + name strip). */
(function () {
  'use strict';
  var CSC = window.CSC = window.CSC || {}, KEY = 'ss_faceguide', LINE = '#37f2b4';
  function on() { try { return localStorage.getItem(KEY) !== '0'; } catch (e) { return true; } }
  function set(v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { } window.dispatchEvent(new Event('fgchange')); }

  function pass(ctx, fn, dash, k) {
    ctx.save(); ctx.setLineDash(dash || []);
    ctx.lineWidth = 3.4 * k; ctx.strokeStyle = 'rgba(0,0,0,.6)'; fn();
    ctx.lineWidth = 1.7 * k; ctx.strokeStyle = LINE; fn();
    ctx.restore();
  }

  /* Geometry (fractions of the photo box). Head about 70 % of the photo height, eyes a little above the middle. */
  function geo(x, y, w, h) {
    var ry = h * 0.35, cy = y + h * 0.47, rx = Math.min(ry * 0.74, w * 0.36);
    return { cx: x + w / 2, cy: cy, rx: rx, ry: ry, crown: cy - ry, chin: cy + ry, eye: y + h * 0.43 };
  }

  function draw(ctx, x, y, w, h, o) {
    if (!(w > 20 && h > 20)) return; o = o || {};
    var g = geo(x, y, w, h), k = Math.max(0.7, Math.min(1.5, Math.min(w, h) / 260)), fs = Math.max(9, Math.round(Math.min(h * 0.05, 15)));
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    /* shoulders */
    pass(ctx, function () {
      ctx.beginPath(); ctx.moveTo(x + w * 0.03, y + h);
      ctx.bezierCurveTo(x + w * 0.06, y + h * 0.87, x + w * 0.22, y + h * 0.86, g.cx - g.rx * 0.45, y + h * 0.83);
      ctx.moveTo(x + w * 0.97, y + h);
      ctx.bezierCurveTo(x + w * 0.94, y + h * 0.87, x + w * 0.78, y + h * 0.86, g.cx + g.rx * 0.45, y + h * 0.83);
      ctx.stroke();
    }, [], k);
    /* head oval */
    pass(ctx, function () { ctx.beginPath(); ctx.ellipse(g.cx, g.cy, g.rx, g.ry, 0, 0, Math.PI * 2); ctx.stroke(); }, [], k);
    /* centre line */
    pass(ctx, function () { ctx.beginPath(); ctx.moveTo(g.cx, y + h * 0.04); ctx.lineTo(g.cx, y + h * 0.96); ctx.stroke(); }, [4 * k, 6 * k], k * 0.7);
    /* crown, eye, chin lines */
    [[g.crown, 'CROWN'], [g.eye, 'EYES'], [g.chin, 'CHIN']].forEach(function (L) {
      pass(ctx, function () { ctx.beginPath(); ctx.moveTo(x + w * 0.06, L[0]); ctx.lineTo(x + w * 0.94, L[0]); ctx.stroke(); }, L[1] === 'EYES' ? [] : [7 * k, 5 * k], k * (L[1] === 'EYES' ? 1 : 0.8));
      if (!o.noLabels && w > 200) {
        ctx.font = '700 ' + fs + 'px Arial,sans-serif'; ctx.textBaseline = 'bottom'; ctx.textAlign = 'left';
        ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.65)'; ctx.strokeText(L[1], x + w * 0.07, L[0] - 2); ctx.fillStyle = LINE; ctx.fillText(L[1], x + w * 0.07, L[0] - 2);
      }
    });
    ctx.restore();
  }

  /* ON/OFF button. One look everywhere, labels follow the saved state. */
  function label(b) { b.innerHTML = '&#128100; Face guide: <b>' + (on() ? 'ON' : 'OFF') + '</b>'; b.setAttribute('aria-pressed', on() ? 'true' : 'false'); }
  function button() {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'btn alt fg-btn no-print';
    b.title = 'Show or hide the face guide: keep the face inside the oval, eyes on the EYES line, head between CROWN and CHIN.';
    b.style.cssText = 'padding:6px 12px;font-size:13px;margin:8px 0 0';
    label(b); b.onclick = function () { set(!on()); };
    var upd = function () { if (!b.isConnected && b._seen) return window.removeEventListener('fgchange', upd); if (b.isConnected) b._seen = 1; label(b); };
    window.addEventListener('fgchange', upd); return b;
  }

  /* Overlay for pictures that the tool draws as an <img> or <canvas> inside a box. */
  function watch(box, opts) {
    if (!box || box._fgw) return; box._fgw = 1; opts = opts || {};
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    var ov = document.createElement('canvas'); ov.className = 'fg-ov'; ov.setAttribute('aria-hidden', 'true');
    ov.style.cssText = 'position:absolute;pointer-events:none;z-index:6;display:none;max-width:none';
    var busy = false;
    function target() { var t = box.querySelectorAll(opts.sel || 'canvas, img'), i; for (i = 0; i < t.length; i++) if (t[i] !== ov && t[i].offsetWidth > 40) return t[i]; return null; }
    function paint() {
      if (busy) return; busy = true;
      try {
        var t = target(); if (!t || !on() || (opts.when && !opts.when())) { ov.style.display = 'none'; return; }
        if (ov.parentNode !== box) box.appendChild(ov);
        var dpr = Math.min(2, window.devicePixelRatio || 1), W = t.offsetWidth, H = t.offsetHeight;
        var f = t._fg || (opts.region ? opts.region(t) : null) || { x: 0, y: 0, w: 1, h: 1 };
        ov.style.left = t.offsetLeft + 'px'; ov.style.top = t.offsetTop + 'px'; ov.style.width = W + 'px'; ov.style.height = H + 'px'; ov.style.display = '';
        ov.width = Math.round(W * dpr); ov.height = Math.round(H * dpr);
        var x = ov.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
        draw(x, f.x * W, f.y * H, f.w * W, f.h * H);
      } finally { busy = false; }
    }
    var tm; function later() { clearTimeout(tm); tm = setTimeout(paint, 30); }
    new MutationObserver(function (m) {
      for (var i = 0; i < m.length; i++) { var r = m[i], n = [].slice.call(r.addedNodes).concat([].slice.call(r.removedNodes)); if (r.type === 'attributes' || n.some(function (z) { return z !== ov; })) return later(); }
    }).observe(box, { childList: true, attributes: true, attributeFilter: ['src', 'width', 'height'], subtree: true });
    window.addEventListener('resize', later); window.addEventListener('fgchange', later);
    box.addEventListener('load', later, true);
    if (window.ResizeObserver) new ResizeObserver(later).observe(box);
    later();
  }

  /* Put the ON/OFF button above a box and start watching it. */
  function attach(box, opts) {
    if (!box || box._fga) return; box._fga = 1; watch(box, opts);
    var b = button(); b.style.margin = '0 0 8px'; box.parentNode.insertBefore(b, box);
  }

  CSC.FG = { on: on, set: set, draw: draw, button: button, watch: watch, attach: attach };

  /* Pages that draw their own pictures: start the guide without touching the tool code. */
  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
  var page = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  if (page === 'tools_bg_remover_pro' || page === 'tools_ai_bg_remover') ready(function () {
    var pv = [].slice.call(document.querySelectorAll('#nt .pv')); if (!pv.length) return;
    pv.forEach(function (b) { watch(b, { sel: 'canvas' }); });
    var two = document.querySelector('#nt .two'); if (two) { var b = button(); b.style.margin = '8px 0 0'; two.parentNode.insertBefore(b, two); }
  });
  if (page === 'pro-studio') ready(function () {
    [1, 2].forEach(function (n) {
      var c = document.getElementById('container-' + n); if (!c) return;
      watch(c, { sel: '#canvas-' + n, when: function () { var p = document.getElementById('preset-' + n); return !!p && (p.value === 'passport' || p.value === 'square'); } });
    });
    document.addEventListener('change', function (e) { if (e.target && /^preset-/.test(e.target.id || '')) window.dispatchEvent(new Event('fgchange')); });
    var sync = function () { [].slice.call(document.querySelectorAll('[id^="t-face-"]')).forEach(function (b) { b.setAttribute('aria-pressed', on() ? 'true' : 'false'); b.innerHTML = '&#128100; Face: ' + (on() ? 'ON' : 'OFF'); }); };
    window.addEventListener('fgchange', sync); sync();
  });
})();
