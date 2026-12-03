/* SevaSphere test bar. It only appears when a page is opened from test-checklist.html (link has ?ck=1). */
(function () {
  'use strict';
  var C = null, openNow = false;
  try {
    var q = new URLSearchParams(location.search);
    if (q.get('ck') === '1' && q.get('ckf')) {
      openNow = q.get('ckp') === '1';
      C = { f: q.get('ckf'), n: q.get('ckn') || q.get('ckf'), i: q.get('cki') || '', k: q.get('ckk') || '', b: q.get('ckb') || '' };
      sessionStorage.setItem('ss_ck', JSON.stringify(C));
      ['ck', 'ckf', 'ckn', 'cki', 'ckk', 'ckb', 'ckp'].forEach(function (n) { q.delete(n); });
      var qs = q.toString();
      history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
    } else {
      C = JSON.parse(sessionStorage.getItem('ss_ck') || 'null');
    }
  } catch (e) {}
  if (!C || !C.f || !/^ss_tests_v[0-9a-z]+$/.test(C.k)) return;
  try { if (new URL(C.b, location.href).origin !== location.origin) C.b = ''; } catch (e) { C.b = ''; }

  var SHOTS = [], P, pill, E, FI, T, ED = { img: null, shapes: [], tool: 'rect', cur: null, cw: 0, ch: 0 };
  var CAP = !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function S1() { try { return JSON.parse(localStorage.getItem(C.k) || '{}') || {}; } catch (e) { return {}; } }
  function upd(fn) { var S = S1(); S[C.f] = S[C.f] || {}; fn(S[C.f]); try { localStorage.setItem(C.k, JSON.stringify(S)); } catch (e) { toast('Could not save here'); } }
  function idb(cb) {
    try {
      var r = indexedDB.open(C.k, 1);
      r.onupgradeneeded = function () { if (!r.result.objectStoreNames.contains('s')) r.result.createObjectStore('s'); };
      r.onsuccess = function () { cb(r.result); };
      r.onerror = function () { cb(null); };
    } catch (e) { cb(null); }
  }
  function loadShots(cb) {
    idb(function (db) {
      if (!db) return cb([]);
      try { var g = db.transaction('s').objectStore('s').get(C.f); g.onsuccess = function () { cb(g.result || []); }; g.onerror = function () { cb([]); }; } catch (e) { cb([]); }
    });
  }
  function saveShots() {
    idb(function (db) { if (!db) return; try { db.transaction('s', 'readwrite').objectStore('s').put(SHOTS, C.f); } catch (e) {} });
  }
  function toast(t) { T.textContent = t; T.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(function () { T.style.display = 'none'; }, 3000); }

  function draw() {
    var d = S1()[C.f] || {}, s = d.s || '';
    var th = SHOTS.map(function (x, k) { return '<div><img src="' + x + '" alt="Screenshot ' + (k + 1) + '"><button data-d="' + k + '" aria-label="Delete screenshot">×</button></div>'; }).join('');
    P.innerHTML = '<div class="h"><b>' + esc(C.n) + '</b><button id="ssck-min" aria-label="Close panel">▾</button></div>' +
      '<div class="r"><button data-s="ok" class="' + (s === 'ok' ? 'on ok' : '') + '">✅ OK</button><button data-s="bad" class="' + (s === 'bad' ? 'on bad' : '') + '">❌ Problem</button><button data-s="sk" class="' + (s === 'sk' ? 'on sk' : '') + '">⏭ Skip</button></div>' +
      (s === 'bad' ? '<label>What went wrong?</label><textarea id="ssck-n" rows="2" placeholder="e.g. download button did nothing">' + esc(d.n) + '</textarea>' +
        '<label>Your idea: how can we fix it?</label><textarea id="ssck-x" rows="2" placeholder="e.g. move the gap lower, make the button bigger">' + esc(d.x) + '</textarea>' +
        '<div class="th">' + th + '</div>' +
        (SHOTS.length < 3 ? '<div class="r"><button id="ssck-pick">📷 Choose picture</button>' + '<button id="ssck-cap">📸 Capture</button>' + '</div>' : '') +
        '<p class="m"><b>Capture</b> takes a picture of this page for you. On a phone it is a close copy of the page, so if something looks missing, take a phone screenshot (Power + Volume down) and tap Choose picture. PC: Win + Shift + S, then Ctrl + V here.</p>' : '') +
      '<div class="r"><button id="ssck-back" class="pri">' + (C.b ? '💾 Save &amp; back to checklist' : '💾 Saved. Close') + '</button></div>' +
      '<p class="m"><a href="#" id="ssck-stop">Stop test mode</a></p>';
  }
  function openP(o) { P.style.display = o ? 'block' : 'none'; pill.style.display = o ? 'none' : 'block'; if (o) draw(); }

  function fitEd() {
    var cv = document.getElementById('ssck-cv'), box = cv.parentNode, sc = Math.min(box.clientWidth / ED.cw, box.clientHeight / ED.ch, 1);
    cv.style.width = Math.round(ED.cw * sc) + 'px'; cv.style.height = Math.round(ED.ch * sc) + 'px';
  }
  function shape(c, s, lw) {
    c.strokeStyle = '#ef4444'; c.fillStyle = '#ef4444'; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round';
    if (s.t === 'rect') { c.strokeRect(s.x1, s.y1, s.x2 - s.x1, s.y2 - s.y1); }
    else {
      var a = Math.atan2(s.y2 - s.y1, s.x2 - s.x1), L = lw * 5;
      c.beginPath(); c.moveTo(s.x1, s.y1); c.lineTo(s.x2, s.y2); c.stroke();
      c.beginPath(); c.moveTo(s.x2, s.y2); c.lineTo(s.x2 - L * Math.cos(a - .5), s.y2 - L * Math.sin(a - .5)); c.lineTo(s.x2 - L * Math.cos(a + .5), s.y2 - L * Math.sin(a + .5)); c.closePath(); c.fill();
    }
  }
  function redraw() {
    var cv = document.getElementById('ssck-cv'), c = cv.getContext('2d'), lw = Math.max(4, ED.cw / 150);
    c.drawImage(ED.img, 0, 0, ED.cw, ED.ch); ED.shapes.forEach(function (s) { shape(c, s, lw); }); if (ED.cur) shape(c, ED.cur, lw);
  }
  function tool(t) { ED.tool = t; document.getElementById('e-r').className = t === 'rect' ? 'on' : ''; document.getElementById('e-a').className = t === 'arrow' ? 'on' : ''; }
  function openEd(src) {
    var im = new Image();
    im.onload = function () {
      ED.img = im; ED.shapes = []; ED.cur = null;
      var s = Math.min(1, 1280 / im.width), cv = document.getElementById('ssck-cv');
      ED.cw = cv.width = Math.round(im.width * s); ED.ch = cv.height = Math.round(im.height * s);
      E.className = 'on'; P.style.display = 'none'; pill.style.display = 'none'; tool('rect'); fitEd(); redraw();
    };
    im.onerror = function () { toast('Could not open that picture.'); };
    im.src = src;
  }
  function pt(e) { var r = document.getElementById('ssck-cv').getBoundingClientRect(); return [(e.clientX - r.left) * ED.cw / r.width, (e.clientY - r.top) * ED.ch / r.height]; }
  function capture() { if (CAP) capturePc(); else snapshot(); }
  function loadH2C(cb) {
    if (window.html2canvas) return cb(true);
    var urls = ['https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js', 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js'], i = 0;
    (function next() {
      if (i >= urls.length) return cb(false);
      var s = document.createElement('script'); s.src = urls[i++]; s.onload = function () { cb(!!window.html2canvas); }; s.onerror = next; document.head.appendChild(s);
    })();
  }
  function snapshot() {
    P.style.display = 'none'; pill.style.display = 'none'; toast('Taking a picture of the page…');
    var back = function (m) { openP(true); if (m) toast(m); };
    loadH2C(function (ok) {
      if (!ok) return back('Could not load the capture tool (needs internet). Use Choose picture.');
      setTimeout(function () {
        window.html2canvas(document.body, { x: window.pageXOffset, y: window.pageYOffset, width: window.innerWidth, height: window.innerHeight, scrollX: 0, scrollY: 0, useCORS: true, logging: false, backgroundColor: '#ffffff', scale: Math.min(2, window.devicePixelRatio || 1), ignoreElements: function (el) { return !!(el.id && el.id.indexOf('ssck-') === 0); } })
          .then(function (c) { openEd(c.toDataURL('image/png')); }, function () { back('Capture did not work on this page. Use Choose picture.'); });
      }, 200);
    });
  }
  function capturePc() {
    P.style.display = 'none'; pill.style.display = 'none';
    var back = function () { openP(true); };
    navigator.mediaDevices.getDisplayMedia({ video: true }).then(function (st) {
      var v = document.createElement('video'); v.muted = true; v.srcObject = st;
      v.onloadedmetadata = function () {
        v.play().then(function () {
          setTimeout(function () {
            var c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0);
            st.getTracks().forEach(function (t) { t.stop(); }); openEd(c.toDataURL('image/png'));
          }, 500);
        });
      };
    }).catch(function () { back(); toast('Screen capture is not allowed. Use Choose picture.'); });
  }

  function build() {
    var st = document.createElement('style');
    st.textContent = '#ssck-pill,#ssck-panel,#ssck-ed,#ssck-toast{font-family:system-ui,"Segoe UI",Arial,sans-serif;box-sizing:border-box}#ssck-panel *,#ssck-ed *{box-sizing:border-box;font-family:inherit}' +
      '#ssck-pill{position:fixed;left:50%;transform:translateX(-50%);bottom:12px;z-index:2147483000;background:#0f172a;color:#fff;border:2px solid #fff;border-radius:999px;padding:10px 16px;font-size:14px;font-weight:700;box-shadow:0 4px 18px #0007;cursor:pointer;max-width:90vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#ssck-panel{display:none;position:fixed;left:0;right:0;bottom:0;z-index:2147483001;background:#fff;color:#0f172a;border-radius:16px 16px 0 0;box-shadow:0 -6px 26px #0006;padding:12px 14px 16px;max-height:88vh;overflow:auto;max-width:560px;margin:0 auto;font-size:14px}' +
      '#ssck-panel .h{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}#ssck-panel .h b{font-size:15px}#ssck-panel button{font:inherit;font-weight:800;cursor:pointer;border:2px solid #cbd5e1;background:#f8fafc;color:#0f172a;border-radius:10px;padding:10px}' +
      '#ssck-panel .r{display:flex;gap:8px;margin:8px 0;flex-wrap:wrap}#ssck-panel .r button{flex:1;min-width:90px}#ssck-panel .on.ok{background:#16a34a;border-color:#16a34a;color:#fff}#ssck-panel .on.bad{background:#dc2626;border-color:#dc2626;color:#fff}#ssck-panel .on.sk{background:#64748b;border-color:#64748b;color:#fff}' +
      '#ssck-panel .pri{background:#1a3fa6!important;border-color:#1a3fa6!important;color:#fff!important}#ssck-panel label{display:block;font-weight:700;margin-top:8px;font-size:13px}#ssck-panel textarea{width:100%;font:inherit;padding:8px;border:2px solid #cbd5e1;border-radius:10px;margin-top:4px;resize:vertical}' +
      '#ssck-panel .th{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}#ssck-panel .th div{position:relative}#ssck-panel .th img{height:70px;border:1px solid #94a3b8;border-radius:6px;display:block}#ssck-panel .th button{position:absolute;top:-6px;right:-6px;width:24px;height:24px;padding:0;border-radius:50%;background:#dc2626;color:#fff;border:0}' +
      '#ssck-panel .m{font-size:12px;color:#475569;margin:6px 0 0}#ssck-min{padding:4px 12px!important}' +
      '#ssck-ed{display:none;position:fixed;inset:0;z-index:2147483002;background:#0f172a;color:#fff;flex-direction:column;padding:8px}#ssck-ed.on{display:flex}#ssck-ed .tb{display:flex;gap:6px;flex-wrap:wrap}#ssck-ed .tb button{flex:1;min-width:70px;font:inherit;font-weight:800;border:2px solid #475569;background:#1e293b;color:#fff;border-radius:10px;padding:9px;cursor:pointer}#ssck-ed .tb .on{background:#ef4444;border-color:#ef4444}#ssck-ed .tb .pri{background:#16a34a;border-color:#16a34a}' +
      '#ssck-ed .cw{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;margin:8px 0}#ssck-ed canvas{touch-action:none;background:#fff}#ssck-ed p{margin:0;font-size:12px;text-align:center}' +
      '#ssck-toast{display:none;position:fixed;left:50%;transform:translateX(-50%);bottom:70px;z-index:2147483003;background:#111827;color:#fff;padding:10px 14px;border-radius:10px;font-size:14px;max-width:90vw}';
    document.head.appendChild(st);
    pill = document.createElement('div'); pill.id = 'ssck-pill'; pill.textContent = '🧪 Test: ' + C.n + ' ▲'; pill.setAttribute('role', 'button'); document.body.appendChild(pill);
    P = document.createElement('div'); P.id = 'ssck-panel'; document.body.appendChild(P);
    E = document.createElement('div'); E.id = 'ssck-ed';
    E.innerHTML = '<div class="tb"><button id="e-r" class="on" type="button">▭ Box</button><button id="e-a" type="button">➚ Arrow</button><button id="e-u" type="button">↶ Undo</button><button id="e-c" type="button">Clear</button><button id="e-x" type="button">Cancel</button><button id="e-s" class="pri" type="button">✔ Save</button></div><div class="cw"><canvas id="ssck-cv"></canvas></div><p>Press and drag on the picture. Red box = the part that is wrong. Arrow = what to look at.</p>';
    document.body.appendChild(E);
    T = document.createElement('div'); T.id = 'ssck-toast'; document.body.appendChild(T);
    FI = document.createElement('input'); FI.type = 'file'; FI.accept = 'image/*'; FI.style.display = 'none'; document.body.appendChild(FI);

    pill.onclick = function () { openP(true); };
    P.onclick = function (e) {
      var b = e.target.closest('button,a'); if (!b) return;
      if (b.hasAttribute('data-s')) { var v = b.getAttribute('data-s'); upd(function (o) { o.s = o.s === v ? '' : v; }); draw(); }
      else if (b.hasAttribute('data-d')) { SHOTS.splice(+b.getAttribute('data-d'), 1); saveShots(); draw(); }
      else if (b.id === 'ssck-min') openP(false);
      else if (b.id === 'ssck-pick') FI.click();
      else if (b.id === 'ssck-cap') capture();
      else if (b.id === 'ssck-back') { if (C.b) location.href = C.b + '#go=' + C.i; else openP(false); }
      else if (b.id === 'ssck-stop') { e.preventDefault(); try { sessionStorage.removeItem('ss_ck'); } catch (x) {} [pill, P, E, T, FI].forEach(function (n) { n.remove(); }); }
    };
    P.oninput = function (e) {
      var id = e.target.id; if (id === 'ssck-n') upd(function (o) { o.n = e.target.value; }); else if (id === 'ssck-x') upd(function (o) { o.x = e.target.value; });
    };
    FI.onchange = function () { var f = FI.files && FI.files[0]; FI.value = ''; if (!f) return; var rd = new FileReader(); rd.onload = function () { openEd(rd.result); }; rd.readAsDataURL(f); };
    document.addEventListener('paste', function (e) {
      if (P.style.display !== 'block') return; var its = e.clipboardData && e.clipboardData.items; if (!its) return;
      for (var k = 0; k < its.length; k++) if (its[k].type.indexOf('image') === 0) { var f = its[k].getAsFile(), rd = new FileReader(); rd.onload = function () { openEd(rd.result); }; rd.readAsDataURL(f); e.preventDefault(); return; }
    });
    var cv = document.getElementById('ssck-cv');
    cv.addEventListener('pointerdown', function (e) { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} var p = pt(e); ED.cur = { t: ED.tool, x1: p[0], y1: p[1], x2: p[0], y2: p[1] }; });
    cv.addEventListener('pointermove', function (e) { if (!ED.cur) return; var p = pt(e); ED.cur.x2 = p[0]; ED.cur.y2 = p[1]; redraw(); });
    var end = function () { if (!ED.cur) return; var s = ED.cur; ED.cur = null; if (Math.abs(s.x2 - s.x1) + Math.abs(s.y2 - s.y1) > 12) ED.shapes.push(s); redraw(); };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    document.getElementById('e-r').onclick = function () { tool('rect'); };
    document.getElementById('e-a').onclick = function () { tool('arrow'); };
    document.getElementById('e-u').onclick = function () { ED.shapes.pop(); redraw(); };
    document.getElementById('e-c').onclick = function () { ED.shapes = []; redraw(); };
    document.getElementById('e-x').onclick = function () { E.className = ''; openP(true); };
    document.getElementById('e-s').onclick = function () {
      var d = cv.toDataURL('image/jpeg', .85); SHOTS = SHOTS.concat([d]).slice(0, 3); saveShots(); E.className = ''; openP(true); toast('Screenshot saved');
    };
    window.addEventListener('resize', function () { if (E.className === 'on') fitEd(); });
    loadShots(function (a) { SHOTS = a; if (openNow) { openNow = false; openP(true); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
