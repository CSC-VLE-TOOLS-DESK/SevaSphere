/* SevaSphere Citizen Services engine (v4.19): service pages, register, rate card. All data stays in this browser. */
(function () {
  var T = CSC.tools, esc = CSC.esc, RK = 'csc_svc_rates', JK = 'csc_svc_jobs', ST = ['Received', 'Processing', 'Completed', 'Delivered', 'Rejected'];
  var S = window.CSC_SERVICES || [], DOCS = window.CSC_SVC_DOCS || {};
  function ld(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function sv(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { CSC.toast('Could not save in this browser', true); return false; } }
  function num(v) { v = parseFloat(v); return isFinite(v) && v > 0 ? v : 0; }
  function inr(v) { return '₹' + Number(v).toLocaleString('en-IN'); }
  function find(id) { return S.filter(function (x) { return x.id === id; })[0]; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function csvCell(v) { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
  function css() {
    if (document.getElementById('cz-css')) return;
    var s = document.createElement('style'); s.id = 'cz-css';
    s.textContent = '.cz-pill{display:inline-block;background:#e6f4f1;color:#0f766e;border-radius:999px;padding:3px 12px;font-size:.8rem;font-weight:600}' +
      '.cz-docs{list-style:none;margin:8px 0;padding:0}.cz-docs li{padding:6px 0;border-bottom:1px solid #e3e9f6}.cz-docs label{display:flex;gap:8px;align-items:flex-start;cursor:pointer}' +
      '.cz-tot{font-size:1.25rem;font-weight:700;color:#0f766e;margin:8px 0}.cz-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
      '.cz-tbl{width:100%;border-collapse:collapse;font-size:.9rem}.cz-tbl th,.cz-tbl td{border-bottom:1px solid #e3e9f6;padding:7px 6px;text-align:left;vertical-align:middle}.cz-tbl input{width:100%;min-width:70px}' +
      '.cz-wrap{overflow-x:auto}.cz-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:end;margin-bottom:12px}.cz-bar .field{margin:0;flex:1 1 160px}' +
      '.cz-kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:14px}.cz-kpi div{background:#f1f6ff;border-radius:12px;padding:10px;text-align:center}.cz-kpi b{display:block;font-size:1.2rem;color:#0f766e}' +
      '@media(max-width:560px){.cz-row{grid-template-columns:1fr}}';
    document.head.appendChild(s);
  }

  /* ---------- one service page ---------- */
  T.service = function (root) {
    css();
    var id = root.getAttribute('data-service'), svc = find(id);
    if (!svc) { root.innerHTML = '<p class="err">Service not found.</p>'; return; }
    var rates = ld(RK, {}), r = rates[id] || {}, docs = DOCS[svc.cat] || [];
    root.innerHTML = '<div class="t-grid"><div class="card">' +
      '<p><span class="cz-pill">' + esc(svc.cat) + '</span> <span class="hint">Service ' + svc.n + ' of ' + S.length + '</span></p>' +
      '<h3>Documents checklist</h3><ul class="cz-docs" id="dl">' + docs.map(function (d, i) { return '<li><label><input type="checkbox" data-i="' + i + '"> <span>' + esc(d) + '</span></label></li>'; }).join('') + '</ul>' +
      '<p class="hint">Draft list for this category. Confirm the exact documents on the official portal before you apply.</p>' +
      '<h3>Fees</h3><div class="cz-row"><div class="field"><label for="g">Govt. fee (₹)</label><input id="g" type="number" min="0" inputmode="decimal" value="' + esc(r.g || '') + '"></div>' +
      '<div class="field"><label for="s">Your service charge (₹)</label><input id="s" type="number" min="0" inputmode="decimal" value="' + esc(r.s || '') + '"></div></div>' +
      '<div class="cz-tot" id="tot"></div><button class="btn-line" id="rate" type="button">Save as my default rate</button></div>' +
      '<div class="card"><h3>Customer</h3>' +
      '<div class="field"><label for="nm">Customer name</label><input id="nm" maxlength="60" autocomplete="off"></div>' +
      '<div class="field"><label for="mb">Mobile (10 digits)</label><input id="mb" inputmode="numeric" maxlength="10" autocomplete="off"></div>' +
      '<div class="field"><label for="rm">Remarks</label><input id="rm" maxlength="120" autocomplete="off"></div>' +
      '<div class="btn-row"><button class="btn-accent" id="save" type="button">Save to register</button><button class="btn-wa" id="wa" type="button">WhatsApp</button>' +
      '<button class="btn-line" id="pr" type="button">Print slip</button><button class="btn-line" id="cp" type="button">Copy</button></div>' +
      '<p class="hint" id="msg"></p><p class="hint">Customer details and rates are stored only in this browser. <a href="service_register.html">Open Service Register</a> · <a href="service_rates.html">Rate Card</a></p></div></div>';
    var $ = function (q) { return root.querySelector(q); };
    function vals() { var g = num($('#g').value), s = num($('#s').value); return { g: g, s: s, t: g + s }; }
    function upd() { var v = vals(); $('#tot').textContent = 'Total to collect: ' + inr(v.t); }
    $('#g').oninput = $('#s').oninput = upd; upd();
    $('#rate').onclick = function () { var v = vals(), a = ld(RK, {}); a[id] = { g: v.g || '', s: v.s || '' }; if (sv(RK, a)) CSC.toast('Default rate saved for this service'); };
    function text() {
      var v = vals(), nm = $('#nm').value.trim(), unt = [];
      docs.forEach(function (d, i) { if (!$('#dl input[data-i="' + i + '"]').checked) unt.push(d); });
      return 'Service: ' + svc.name + '\n' + (nm ? 'Customer: ' + nm + '\n' : '') +
        (unt.length ? 'Documents still needed:\n- ' + unt.join('\n- ') + '\n' : 'All documents received.\n') +
        'Govt. fee: ' + inr(v.g) + '\nService charge: ' + inr(v.s) + '\nTotal: ' + inr(v.t);
    }
    function mobile() { var m = $('#mb').value.replace(/\D/g, ''); if (m && m.length !== 10) { CSC.toast('Enter a 10 digit mobile number', true); return null; } return m; }
    $('#wa').onclick = function () { var m = mobile(); if (m === null) return; window.open('https://wa.me/' + (m ? '91' + m : '') + '?text=' + encodeURIComponent(text()), '_blank', 'noopener'); };
    $('#cp').onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(text()) : Promise.reject()).then(function () { CSC.toast('Copied'); }, function () { CSC.toast('Copy is not available here', true); }); };
    $('#save').onclick = function () {
      var m = mobile(); if (m === null) return; var nm = $('#nm').value.trim();
      if (!nm) { CSC.toast('Enter the customer name', true); $('#nm').focus(); return; }
      var jobs = ld(JK, []), d = today(), k = jobs.filter(function (j) { return j.d === d; }).length + 1, v = vals();
      var tok = 'SS-' + d.replace(/-/g, '') + '-' + ('00' + k).slice(-3);
      jobs.unshift({ tok: tok, d: d, id: id, svc: svc.name, cust: nm, mob: m, g: v.g, s: v.s, t: v.t, st: 'Received', rm: $('#rm').value.trim() });
      if (sv(JK, jobs)) { $('#msg').textContent = 'Saved. Token ' + tok; CSC.toast('Saved to register: ' + tok); }
    };
    $('#pr').onclick = function () {
      var v = vals(), nm = $('#nm').value.trim();
      CSC.printHTML('<h2>' + esc(svc.name) + '</h2><p>' + esc(svc.cat) + ' · ' + new Date().toLocaleDateString('en-IN') + '</p>' + (nm ? '<p><b>Customer:</b> ' + esc(nm) + ' ' + esc($('#mb').value) + '</p>' : '') +
        '<table border="1" cellpadding="6" style="border-collapse:collapse;width:100%"><tr><td>Govt. fee</td><td>' + inr(v.g) + '</td></tr><tr><td>Service charge</td><td>' + inr(v.s) + '</td></tr><tr><td><b>Total</b></td><td><b>' + inr(v.t) + '</b></td></tr></table>' +
        '<h3>Documents</h3><ul>' + docs.map(function (d, i) { return '<li>' + ($('#dl input[data-i="' + i + '"]').checked ? '[x] ' : '[ ] ') + esc(d) + '</li>'; }).join('') + '</ul>', 'body{font-family:Arial,sans-serif;padding:20px}td{padding:6px}');
    };
  };

  /* ---------- register ---------- */
  T.service_register = function (root) {
    css();
    root.innerHTML = '<div class="card"><div class="cz-kpi" id="kp"></div>' +
      '<div class="cz-bar"><div class="field"><label for="q">Search</label><input id="q" type="search" placeholder="Name, mobile, token, service"></div>' +
      '<div class="field"><label for="f">Status</label><select id="f"><option value="">All</option>' + ST.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select></div>' +
      '<button class="btn-line" id="csv" type="button">Export CSV</button><button class="btn-line" id="clr" type="button">Clear all</button></div>' +
      '<div class="cz-wrap"><table class="cz-tbl"><thead><tr><th>Token</th><th>Date</th><th>Customer</th><th>Service</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody id="tb"></tbody></table></div>' +
      '<p class="empty" id="em" hidden>No entries yet. Open a service and press "Save to register".</p>' +
      '<p class="hint">Stored only in this browser. Export a CSV regularly as a backup, because clearing browser data deletes it.</p></div>';
    var $ = function (q) { return root.querySelector(q); }, jobs = ld(JK, []);
    function draw() {
      var q = $('#q').value.trim().toLowerCase(), f = $('#f').value, tb = $('#tb'), td = today(), c = 0, p = 0, sum = 0;
      jobs.forEach(function (j) { if (j.d === td) { c++; if (j.st !== 'Rejected') sum += j.t; } if (j.st === 'Received' || j.st === 'Processing') p++; });
      $('#kp').innerHTML = '<div><b>' + c + '</b>Today</div><div><b>' + inr(sum) + '</b>Today collection</div><div><b>' + p + '</b>Pending</div><div><b>' + jobs.length + '</b>All entries</div>';
      tb.innerHTML = '';
      var shown = jobs.map(function (j, i) { return { j: j, i: i }; }).filter(function (x) { var j = x.j; return (!f || j.st === f) && (!q || (j.tok + ' ' + j.cust + ' ' + j.mob + ' ' + j.svc).toLowerCase().indexOf(q) > -1); });
      shown.forEach(function (x) {
        var j = x.j, tr = document.createElement('tr');
        tr.innerHTML = '<td>' + esc(j.tok) + '</td><td>' + esc(j.d) + '</td><td>' + esc(j.cust) + '<br><small>' + esc(j.mob) + '</small></td><td><a href="service_' + esc(j.id) + '.html">' + esc(j.svc) + '</a></td><td>' + inr(j.t) + '</td>' +
          '<td><select data-i="' + x.i + '" aria-label="Status">' + ST.map(function (s) { return '<option' + (s === j.st ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></td><td><button class="btn-line" data-d="' + x.i + '" type="button" aria-label="Delete">✕</button></td>';
        tb.appendChild(tr);
      });
      $('#em').hidden = shown.length > 0;
    }
    root.onchange = function (e) { var i = e.target.getAttribute && e.target.getAttribute('data-i'); if (i != null && e.target.tagName === 'SELECT') { jobs[+i].st = e.target.value; sv(JK, jobs); draw(); } if (e.target.id === 'f') draw(); };
    root.onclick = function (e) { var b = e.target.closest('[data-d]'); if (b && confirm('Delete this entry?')) { jobs.splice(+b.getAttribute('data-d'), 1); sv(JK, jobs); draw(); } };
    $('#q').oninput = draw;
    $('#clr').onclick = function () { if (jobs.length && confirm('Delete ALL register entries? Export a CSV first.')) { jobs = []; sv(JK, jobs); draw(); } };
    $('#csv').onclick = function () {
      if (!jobs.length) { CSC.toast('Nothing to export', true); return; }
      var rows = [['Token', 'Date', 'Customer', 'Mobile', 'Service', 'Govt fee', 'Service charge', 'Total', 'Status', 'Remarks']].concat(jobs.map(function (j) { return [j.tok, j.d, j.cust, j.mob, j.svc, j.g, j.s, j.t, j.st, j.rm]; }));
      CSC.download(new Blob(['\ufeff' + rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n')], { type: 'text/csv' }), 'service-register-' + today() + '.csv');
    };
    draw();
  };

  /* ---------- rate card ---------- */
  T.service_rates = function (root) {
    css();
    var cats = []; S.forEach(function (x) { if (cats.indexOf(x.cat) < 0) cats.push(x.cat); });
    root.innerHTML = '<div class="card"><div class="cz-bar"><div class="field"><label for="q">Search</label><input id="q" type="search" placeholder="Search service"></div>' +
      '<div class="field"><label for="c">Category</label><select id="c"><option value="">All</option>' + cats.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="bs">Set service charge for shown (₹)</label><input id="bs" type="number" min="0" inputmode="decimal"></div><button class="btn-accent" id="ap" type="button">Apply</button></div>' +
      '<div class="cz-bar"><button class="btn-line" id="ex" type="button">Export rates</button><button class="btn-line" id="im" type="button">Import rates</button><input id="fi" type="file" accept="application/json,.json" hidden></div>' +
      '<div class="cz-wrap"><table class="cz-tbl"><thead><tr><th>No.</th><th>Service</th><th>Govt. fee ₹</th><th>Your charge ₹</th><th>Total</th></tr></thead><tbody id="tb"></tbody></table></div>' +
      '<p class="hint">Changes save automatically in this browser and fill the fees on every service page. Fees change often, so check the official fee before you enter it.</p></div>';
    var $ = function (q) { return root.querySelector(q); }, rates = ld(RK, {});
    function shown() { var q = $('#q').value.trim().toLowerCase(), c = $('#c').value; return S.filter(function (x) { return (!c || x.cat === c) && (!q || x.name.toLowerCase().indexOf(q) > -1); }); }
    function draw() {
      $('#tb').innerHTML = shown().map(function (x) {
        var r = rates[x.id] || {};
        return '<tr data-id="' + x.id + '"><td>' + x.n + '</td><td><a href="service_' + x.id + '.html">' + esc(x.name) + '</a></td><td><input data-k="g" type="number" min="0" aria-label="Govt fee" value="' + esc(r.g || '') + '"></td><td><input data-k="s" type="number" min="0" aria-label="Service charge" value="' + esc(r.s || '') + '"></td><td class="tt">' + inr(num(r.g) + num(r.s)) + '</td></tr>';
      }).join('');
    }
    root.oninput = function (e) {
      var i = e.target, tr = i.closest && i.closest('tr[data-id]'); if (!tr || !i.getAttribute('data-k')) return;
      var id = tr.getAttribute('data-id'), r = rates[id] = rates[id] || {}; r[i.getAttribute('data-k')] = i.value; sv(RK, rates);
      tr.querySelector('.tt').textContent = inr(num(r.g) + num(r.s));
    };
    $('#q').oninput = draw; $('#c').onchange = draw;
    $('#ap').onclick = function () { var v = $('#bs').value; if (v === '') { CSC.toast('Enter the service charge first', true); return; } shown().forEach(function (x) { (rates[x.id] = rates[x.id] || {}).s = v; }); sv(RK, rates); draw(); CSC.toast('Applied to ' + shown().length + ' services'); };
    $('#ex').onclick = function () { CSC.download(new Blob([JSON.stringify(rates, null, 1)], { type: 'application/json' }), 'sevasphere-rates.json'); };
    $('#im').onclick = function () { $('#fi').click(); };
    $('#fi').onchange = function () {
      var f = this.files[0]; if (!f) return; var fr = new FileReader();
      fr.onload = function () {
        try {
          var o = JSON.parse(fr.result), n = 0; if (!o || typeof o !== 'object' || Array.isArray(o)) throw 0;
          S.forEach(function (x) { if (o[x.id] && typeof o[x.id] === 'object') { rates[x.id] = { g: num(o[x.id].g) || '', s: num(o[x.id].s) || '' }; n++; } });
          sv(RK, rates); draw(); CSC.toast('Imported rates for ' + n + ' services');
        } catch (e) { CSC.toast('This is not a valid rates file', true); }
      };
      fr.readAsText(f); this.value = '';
    };
    draw();
  };
})();
