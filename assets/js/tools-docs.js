/* SevaSphere: document, billing, card and print tools built on one small form + live A4 preview engine */
(function () {
  'use strict';
  var CSC = window.CSC, T = CSC.tools, h = CSC.h, esc = CSC.esc;
  var inr = function (n) { return Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var num = function (v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; };
  var nl2br = function (s) { return esc(s).replace(/\n/g, '<br>'); };
  function dmy(s) { if (!s) return ''; var a = s.split('-'); return a.length === 3 ? a[2] + '/' + a[1] + '/' + a[0] : s; }
  function today() { return new Date().toISOString().slice(0, 10); }

  /* Indian number to words (rupees) */
  function words(n) {
    n = Math.round(num(n)); if (n === 0) return 'Zero';
    var ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    var tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    function two(x) { return x < 20 ? ones[x] : tens[Math.floor(x / 10)] + (x % 10 ? ' ' + ones[x % 10] : ''); }
    function three(x) { return (x >= 100 ? ones[Math.floor(x / 100)] + ' Hundred' + (x % 100 ? ' ' : '') : '') + (x % 100 ? two(x % 100) : ''); }
    var out = [], parts = [[1e7, 'Crore'], [1e5, 'Lakh'], [1e3, 'Thousand']];
    parts.forEach(function (p) { var q = Math.floor(n / p[0]); if (q) { out.push(three(q) + ' ' + p[1]); n %= p[0]; } });
    if (n) out.push(three(n)); return out.join(' ');
  }
  CSC.words = words;

  /* Photo input -> small JPEG data URL */
  function readPhoto(file, max) {
    return CSC.fileToImage(file).then(function (img) {
      var s = Math.min(1, (max || 500) / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img._url); return c.toDataURL('image/jpeg', 0.9);
    });
  }

  /* ---------- the engine ----------
     cfg: { key, fields:[{id,label,type,def,opts,cols,rows,hint}], render(v)->html, css, print(v)->html (optional), paper:true|false, btn }  */
  function docTool(root, cfg) {
    var store = 'csc_doc_' + cfg.key, saved = CSC.safe.get(store, {}) || {}, files = {};
    var form = cfg.fields.map(function (f) {
      var val = saved[f.id] != null ? saved[f.id] : (f.def == null ? '' : f.def), id = 'f_' + f.id, lab = '<label for="' + id + '">' + esc(f.label) + '</label>';
      if (f.type === 'section') return '<h3 style="margin:14px 0 6px;color:var(--brand)">' + esc(f.label) + '</h3>';
      if (f.type === 'textarea') return '<div class="field">' + lab + '<textarea id="' + id + '" rows="' + (f.rows || 3) + '">' + esc(val) + '</textarea>' + (f.hint ? '<span class="hint">' + esc(f.hint) + '</span>' : '') + '</div>';
      if (f.type === 'select') return '<div class="field">' + lab + '<select id="' + id + '">' + f.opts.map(function (o) { o = [].concat(o); return '<option value="' + esc(o[0]) + '"' + (String(val) === String(o[0]) ? ' selected' : '') + '>' + esc(o[o.length > 1 ? 1 : 0]) + '</option>'; }).join('') + '</select></div>';
      if (f.type === 'photo') return '<div class="field">' + lab + '<input type="file" id="' + id + '" accept="image/*"><span class="hint">' + esc(f.hint || 'Optional. Stays on this device.') + '</span></div>';
      if (f.type === 'items') return '<div class="field"><label>' + esc(f.label) + '</label><div id="' + id + '" data-items="1"></div><div class="t-actions" style="margin-top:4px"><button type="button" class="btn alt" data-add="' + f.id + '"><i class="fa-solid fa-plus"></i> Add row</button></div></div>';
      if (f.type === 'color') return '<div class="field">' + lab + '<input type="color" id="' + id + '" value="' + esc(val) + '"></div>';
      return '<div class="field">' + lab + '<input id="' + id + '" type="' + (f.type || 'text') + '" value="' + esc(val) + '"' + (f.type === 'number' ? ' step="any"' : '') + '></div>';
    }).join('');
    root.innerHTML = '<div class="t-grid"><div class="card no-print"><div id="frm">' + form + '</div><div class="t-actions"><button class="btn" id="pr"><i class="fa-solid fa-print"></i> ' + esc(cfg.btn || 'Print / Save as PDF') + '</button>' +
      '<button class="btn alt" id="rs" type="button">Clear form</button></div><p class="hint" style="margin-top:8px">In the print window choose "Save as PDF" to get a PDF file. Details stay on this device only.</p></div>' +
      '<div><div id="pv" class="' + (cfg.paper === false ? '' : 't-paper') + '" style="overflow:auto"></div></div></div>';
    var $ = function (s) { return root.querySelector(s); };
    cfg.fields.forEach(function (f) { if (f.demos) CSC.addDemo(root, 'f_' + f.id, f.demos, 'Demo for ' + f.label); });
    if (cfg.zoom) {
      var zb = document.createElement('div'), zs0 = CSC.safe.get('csc_pvzoom_' + cfg.key, null); zb.className = 'pvbar no-print'; if (zs0 == null) zs0 = cfg.zoom;
      zb.innerHTML = '<label>Preview size</label><select id="zs" aria-label="Preview size"><option value="0.4">Small</option><option value="0.55">Medium</option><option value="0.75">Large</option><option value="1">Full page</option></select>';
      $('#pv').parentNode.insertBefore(zb, $('#pv')); $('#zs').value = String(zs0); if ($('#zs').value !== String(zs0)) $('#zs').value = '0.55';
      $('#zs').onchange = function () { CSC.safe.set('csc_pvzoom_' + cfg.key, +this.value); update(); };
    }
    var itemsData = {};
    cfg.fields.filter(function (f) { return f.type === 'items'; }).forEach(function (f) {
      itemsData[f.id] = (saved[f.id] && saved[f.id].length ? saved[f.id] : (f.def || [{}]));
      drawItems(f);
    });
    function drawItems(f) {
      var host = $('#f_' + f.id); host.innerHTML = '';
      itemsData[f.id].forEach(function (row, i) {
        var d = h('div', { style: 'display:grid;grid-template-columns:' + f.cols.map(function (c) { return c.w || '1fr'; }).join(' ') + ' 28px;gap:6px;margin-bottom:6px' });
        f.cols.forEach(function (c) {
          var inp = h(c.type === 'textarea' ? 'textarea' : 'input', { type: c.type || 'text', placeholder: c.label, 'aria-label': c.label, step: 'any', rows: '2' }); inp.value = row[c.id] == null ? '' : row[c.id];
          if (c.list) { var dlid = 'dl_' + f.id + '_' + c.id; inp.setAttribute('list', dlid); if (!document.getElementById(dlid)) { var dl = document.createElement('datalist'); dl.id = dlid; dl.innerHTML = c.list.map(function (x) { return '<option value="' + esc(x) + '">'; }).join(''); document.body.appendChild(dl); } }
          inp.addEventListener('input', function () { row[c.id] = inp.value; update(); }); d.appendChild(inp);
        });
        d.appendChild(h('button', { type: 'button', 'aria-label': 'Remove row', style: 'border:0;background:transparent;cursor:pointer;color:var(--danger)', onclick: function () { itemsData[f.id].splice(i, 1); if (!itemsData[f.id].length) itemsData[f.id].push({}); drawItems(f); update(); } }, '✕'));
        host.appendChild(d);
      });
    }
    [].forEach.call(root.querySelectorAll('[data-add]'), function (b) { b.onclick = function () { var f = cfg.fields.filter(function (x) { return x.id === b.getAttribute('data-add'); })[0]; itemsData[f.id].push({}); drawItems(f); update(); }; });
    function values() {
      var v = {}; cfg.fields.forEach(function (f) {
        if (f.type === 'section') return;
        if (f.type === 'items') v[f.id] = itemsData[f.id]; else if (f.type === 'photo') v[f.id] = files[f.id] || ''; else { var e = $('#f_' + f.id); v[f.id] = e ? e.value : ''; }
      }); return v;
    }
    function update() {
      var v = values(), keep = {}; Object.keys(v).forEach(function (k) { if (typeof v[k] === 'string' && v[k].length > 2000 && v[k].indexOf('data:') === 0) return; keep[k] = v[k]; });
      CSC.safe.set(store, keep);
      try { var html = '<style>' + (cfg.css || '') + '</style>' + cfg.render(v); if (cfg.zoom) { var z = +$('#zs').value || 0.55; html = '<div style="width:' + Math.round(793.7 * z) + 'px;height:' + Math.round(1122.5 * z) + 'px;margin:0 auto;overflow:hidden"><div style="width:210mm;height:297mm;transform:scale(' + z + ');transform-origin:0 0">' + html + '</div></div>'; } $('#pv').innerHTML = html; } catch (e) { $('#pv').innerHTML = '<p class="err">' + esc(e.message) + '</p>'; }
    }
    cfg.fields.filter(function (f) { return f.type === 'photo'; }).forEach(function (f) {
      $('#f_' + f.id).addEventListener('change', function () { var fl = this.files[0]; if (!fl) { files[f.id] = ''; return update(); } readPhoto(fl, f.max).then(function (u) { files[f.id] = u; update(); }, function (e) { CSC.toast(e.message, true); }); });
    });
    $('#frm').addEventListener('input', update); $('#frm').addEventListener('change', update);
    $('#pr').onclick = function () { var v = values(); CSC.printHTML(cfg.print ? cfg.print(v) : cfg.render(v), (cfg.css || '') + (cfg.printCss || ' .pg{padding:14mm 16mm}')); };
    $('#rs').onclick = function () { if (confirm('Clear all fields?')) { CSC.safe.set(store, {}); location.reload(); } };
    update();
  }

  /* =============== Cover letter =============== */
  T.cover_letter_generator = function (root) {
    docTool(root, {
      key: 'cover', css: '.cl{font-family:"Times New Roman",serif;font-size:12pt;line-height:1.55;color:#000}.cl p{margin:0 0 10px}.cl.m{font-family:Arial,sans-serif;font-size:11pt}.cl.f{border-top:5px solid #1a3fa6;padding-top:8mm}.cl.f b{color:#1a3fa6}.cl.e{font-family:Georgia,serif;font-size:12.5pt;line-height:1.75}.cl.b{border-left:5px solid #1a3fa6;padding-left:8mm}',
      fields: [
        { id: 'st', label: 'Letter style', type: 'select', opts: [['', 'Classic (Times)'], ['m', 'Modern (Arial)'], ['f', 'Formal with blue top line'], ['e', 'Elegant (Georgia)'], ['b', 'Side line']], def: '' }, { id: 'name', label: 'Your name', def: '' }, { id: 'addr', label: 'Your address', type: 'textarea', rows: 2 }, { id: 'ph', label: 'Mobile', type: 'tel' }, { id: 'em', label: 'Email', type: 'email' },
        { id: 'dt', label: 'Date', type: 'date', def: today() }, { id: 'to', label: 'To (person or "The Hiring Manager")', def: 'The Hiring Manager' }, { id: 'co', label: 'Company / Office name' }, { id: 'ca', label: 'Company address', type: 'textarea', rows: 2 },
        { id: 'pos', label: 'Post applied for' }, { id: 'ed', label: 'Qualification', def: '' }, { id: 'ex', label: 'Experience (years or "Fresher")', def: 'Fresher' }, { id: 'sk', label: 'Key skills (comma separated)', type: 'textarea', rows: 2 },
        { id: 'ex2', label: 'Extra line (optional)', type: 'textarea', rows: 2 }],
      render: function (v) {
        var fresher = /fresh/i.test(v.ex), sk = v.sk ? '<p>My key skills include ' + esc(v.sk) + '.</p>' : '';
        return '<div class="cl pg ' + esc(v.st || '') + '"><p><b>' + esc(v.name) + '</b><br>' + nl2br(v.addr) + (v.ph ? '<br>Mobile: ' + esc(v.ph) : '') + (v.em ? '<br>Email: ' + esc(v.em) : '') + '</p><p>Date: ' + dmy(v.dt) + '</p>' +
          '<p>To,<br>' + esc(v.to) + '<br>' + esc(v.co) + '<br>' + nl2br(v.ca) + '</p><p><b>Subject: Application for the post of ' + esc(v.pos || '________') + '</b></p><p>Respected Sir/Madam,</p>' +
          '<p>I am writing to apply for the post of ' + esc(v.pos || '________') + (v.co ? ' in ' + esc(v.co) : '') + '. I have completed ' + esc(v.ed || 'my education') + (fresher ? ' and I am eager to begin my career with a good organisation.' : ' and I have ' + esc(v.ex) + ' of experience in this field.') + '</p>' + sk +
          (v.ex2 ? '<p>' + nl2br(v.ex2) + '</p>' : '') + '<p>I am hardworking, punctual and willing to learn. I request you to kindly consider my application and give me a chance to prove myself. I will be grateful for an interview at your convenience.</p><p>Thank you for your time.</p><p>Yours faithfully,<br><br><br><b>' + esc(v.name) + '</b></p></div>';
      }
    });
  };

  /* =============== Invoice =============== */
  T.invoice_generator = function (root) {
    docTool(root, {
      key: 'invoice', css: '.iv{font-family:Arial,sans-serif;font-size:10.5pt;color:#000}.iv h2{margin:0;font-size:18pt}.iv table{width:100%;border-collapse:collapse;margin-top:10px}.iv th,.iv td{border:1px solid #444;padding:5px 7px;text-align:left}.iv th{background:#eee}.iv .r{text-align:right}.iv .t{width:100%;border:0}.iv .t td{border:0;padding:2px 0;vertical-align:top}',
      fields: [
        { id: 'sn', label: 'Seller / shop name', def: '' }, { id: 'sa', label: 'Seller address & phone', type: 'textarea', rows: 2 }, { id: 'sg', label: 'Seller GSTIN (optional)' },
        { id: 'bn', label: 'Customer name' }, { id: 'ba', label: 'Customer address', type: 'textarea', rows: 2 }, { id: 'bg', label: 'Customer GSTIN (optional)' },
        { id: 'no', label: 'Invoice number', def: '001' }, { id: 'dt', label: 'Date', type: 'date', def: today() },
        { id: 'gst', label: 'GST % (0 for none)', type: 'number', def: 0 }, { id: 'disc', label: 'Discount (₹)', type: 'number', def: 0 },
        { id: 'items', label: 'Items', type: 'items', cols: [{ id: 'd', label: 'Item', w: '2fr' }, { id: 'q', label: 'Qty', type: 'number' }, { id: 'r', label: 'Rate', type: 'number' }], def: [{ d: '', q: 1, r: '' }] },
        { id: 'nt', label: 'Notes / bank details', type: 'textarea', rows: 2 }],
      render: function (v) {
        var sub = 0, rows = v.items.map(function (it, i) { var a = num(it.q) * num(it.r); sub += a; return '<tr><td>' + (i + 1) + '</td><td>' + esc(it.d) + '</td><td class="r">' + esc(it.q) + '</td><td class="r">' + inr(num(it.r)) + '</td><td class="r">' + inr(a) + '</td></tr>'; }).join('');
        var disc = num(v.disc), tax = Math.max(0, sub - disc), g = tax * num(v.gst) / 100, tot = tax + g;
        return '<div class="iv pg"><table class="t"><tr><td><h2>' + esc(v.sn || 'Shop Name') + '</h2>' + nl2br(v.sa) + (v.sg ? '<br>GSTIN: ' + esc(v.sg) : '') + '</td><td style="text-align:right"><b style="font-size:15pt">' + (num(v.gst) ? 'TAX INVOICE' : 'INVOICE') + '</b><br>No: ' + esc(v.no) + '<br>Date: ' + dmy(v.dt) + '</td></tr></table>' +
          '<p style="margin:12px 0 0"><b>Bill to:</b><br>' + esc(v.bn) + '<br>' + nl2br(v.ba) + (v.bg ? '<br>GSTIN: ' + esc(v.bg) : '') + '</p>' +
          '<table><tr><th>#</th><th>Description</th><th class="r">Qty</th><th class="r">Rate (₹)</th><th class="r">Amount (₹)</th></tr>' + rows + '<tr><td colspan="4" class="r">Sub total</td><td class="r">' + inr(sub) + '</td></tr>' + (disc ? '<tr><td colspan="4" class="r">Discount</td><td class="r">-' + inr(disc) + '</td></tr>' : '') +
          (num(v.gst) ? '<tr><td colspan="4" class="r">CGST ' + num(v.gst) / 2 + '%</td><td class="r">' + inr(g / 2) + '</td></tr><tr><td colspan="4" class="r">SGST ' + num(v.gst) / 2 + '%</td><td class="r">' + inr(g / 2) + '</td></tr>' : '') +
          '<tr><th colspan="4" class="r">Total</th><th class="r">₹ ' + inr(tot) + '</th></tr></table><p><b>Amount in words:</b> Rupees ' + words(tot) + ' Only</p>' + (v.nt ? '<p>' + nl2br(v.nt) + '</p>' : '') + '<p style="margin-top:50px;text-align:right">Authorised signatory</p></div>';
      }
    });
  };

  /* =============== Salary slip =============== */
  T.salary_slip_generator = function (root) {
    var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    docTool(root, {
      key: 'salary', css: '.sl{font-family:Arial,sans-serif;font-size:10.5pt;color:#000}.sl table{width:100%;border-collapse:collapse;margin-top:8px}.sl th,.sl td{border:1px solid #444;padding:5px 7px;text-align:left}.sl th{background:#eee}.sl .r{text-align:right}',
      fields: [
        { id: 'co', label: 'Company name' }, { id: 'ca', label: 'Company address', type: 'textarea', rows: 2 },
        { id: 'mo', label: 'Month', type: 'select', opts: months.map(function (m, i) { return [m]; }), def: months[new Date().getMonth()] }, { id: 'yr', label: 'Year', type: 'number', def: new Date().getFullYear() },
        { id: 'en', label: 'Employee name' }, { id: 'ei', label: 'Employee ID' }, { id: 'ds', label: 'Designation' }, { id: 'dp', label: 'Department' }, { id: 'jd', label: 'Date of joining', type: 'date' }, { id: 'bk', label: 'Bank name & A/c no. (optional)' },
        { id: 'wd', label: 'Working days', type: 'number', def: 30 }, { id: 'pd', label: 'Days paid', type: 'number', def: 30 },
        { id: 'ea', label: 'Earnings', type: 'items', cols: [{ id: 'n', label: 'Head', w: '2fr' }, { id: 'a', label: 'Amount', type: 'number' }], def: [{ n: 'Basic', a: '' }, { n: 'HRA', a: '' }, { n: 'Other allowance', a: '' }] },
        { id: 'de', label: 'Deductions', type: 'items', cols: [{ id: 'n', label: 'Head', w: '2fr' }, { id: 'a', label: 'Amount', type: 'number' }], def: [{ n: 'PF', a: '' }, { n: 'Professional tax', a: '' }] }],
      render: function (v) {
        var te = 0, td = 0, rows = Math.max(v.ea.length, v.de.length), body = '';
        v.ea.forEach(function (x) { te += num(x.a); }); v.de.forEach(function (x) { td += num(x.a); });
        for (var i = 0; i < rows; i++) { var a = v.ea[i] || {}, d = v.de[i] || {}; body += '<tr><td>' + esc(a.n || '') + '</td><td class="r">' + (a.a === undefined || a.a === '' ? '' : inr(num(a.a))) + '</td><td>' + esc(d.n || '') + '</td><td class="r">' + (d.a === undefined || d.a === '' ? '' : inr(num(d.a))) + '</td></tr>'; }
        return '<div class="sl pg"><div style="text-align:center"><b style="font-size:16pt">' + esc(v.co || 'Company Name') + '</b><br>' + nl2br(v.ca) + '<br><b>Salary Slip for ' + esc(v.mo) + ' ' + esc(v.yr) + '</b></div>' +
          '<table><tr><td>Employee name</td><td>' + esc(v.en) + '</td><td>Employee ID</td><td>' + esc(v.ei) + '</td></tr><tr><td>Designation</td><td>' + esc(v.ds) + '</td><td>Department</td><td>' + esc(v.dp) + '</td></tr><tr><td>Date of joining</td><td>' + dmy(v.jd) + '</td><td>Bank / A/c</td><td>' + esc(v.bk) + '</td></tr><tr><td>Working days</td><td>' + esc(v.wd) + '</td><td>Days paid</td><td>' + esc(v.pd) + '</td></tr></table>' +
          '<table><tr><th>Earnings</th><th class="r">Amount (₹)</th><th>Deductions</th><th class="r">Amount (₹)</th></tr>' + body + '<tr><th>Total earnings</th><th class="r">' + inr(te) + '</th><th>Total deductions</th><th class="r">' + inr(td) + '</th></tr></table>' +
          '<p><b>Net pay: ₹ ' + inr(te - td) + '</b><br>Rupees ' + words(te - td) + ' Only</p><p style="margin-top:50px;display:flex;justify-content:space-between"><span>Employee signature</span><span>Authorised signatory</span></p><p class="hint" style="font-size:8pt">This is a computer generated slip.</p></div>';
      }
    });
  };

  /* =============== Biodata =============== */
  T.biodata_maker = function (root) {
    var F = [['nm', 'Full name'], ['fa', "Father's name"], ['mo', "Mother's name"], ['dob', 'Date of birth', 'date'], ['tob', 'Time of birth'], ['pob', 'Place of birth'], ['ht', 'Height'], ['cx', 'Complexion'], ['rl', 'Religion / Caste'], ['gt', 'Gotra'], ['ed', 'Education'], ['oc', 'Occupation'], ['inc', 'Annual income'], ['br', 'Brothers / Sisters'], ['ad', 'Address', 'textarea'], ['ph', 'Contact number'], ['ex', 'Other details', 'textarea']];
    docTool(root, {
      key: 'biodata', css: '.bd{font-family:"Times New Roman",serif;font-size:13pt;color:#000;border:3px double #8a1c1c;padding:12mm;min-height:250mm}.bd h2{text-align:center;color:#8a1c1c;margin:0 0 8px;font-size:20pt}.bd table{width:100%;border-collapse:collapse}.bd td{padding:6px 4px;vertical-align:top}.bd td:first-child{width:38%;font-weight:bold}.bd img{width:34mm;height:42mm;flex:none;object-fit:cover;border:1px solid #000}.bd table{flex:1}',
      fields: [{ id: 'hd', label: 'Heading', def: 'Bio-Data' }, { id: 'ph0', label: 'Photo', type: 'photo' }].concat(F.map(function (f) { return { id: f[0], label: f[1], type: f[2] }; })),
      render: function (v) {
        var rows = F.filter(function (f) { return v[f[0]]; }).map(function (f) { return '<tr><td>' + esc(f[1]) + '</td><td>: ' + (f[0] === 'dob' ? dmy(v.dob) : nl2br(v[f[0]])) + '</td></tr>'; }).join('');
        return '<div class="bd pg"><h2>' + esc(v.hd) + '</h2><div style="display:flex;gap:12px;justify-content:space-between"><table>' + rows + '</table>' + (v.ph0 ? '<img alt="Photo" src="' + v.ph0 + '">' : '') + '</div></div>';
      }
    });
  };

  /* =============== Service rate list =============== */
  T.service_rate_list = function (root) {
    docTool(root, {
      key: 'rates', css: '.rl{font-family:Arial,sans-serif;font-size:12pt;color:#000}.rl h2{text-align:center;margin:0;font-size:22pt;color:#1a3fa6}.rl table{width:100%;border-collapse:collapse;margin-top:12px}.rl th,.rl td{border:1px solid #444;padding:6px 9px;text-align:left}.rl th{background:#1a3fa6;color:#fff}.rl .r{text-align:right}',
      fields: [{ id: 'sn', label: 'Shop / centre name', def: 'CSC Centre' }, { id: 'sa', label: 'Address & phone', type: 'textarea', rows: 2 }, { id: 'tt', label: 'Heading', def: 'Service Rate List' },
        { id: 'it', label: 'Services and rates', type: 'items', cols: [{ id: 's', label: 'Service', w: '2fr', list: ["Aadhaar update", "Aadhaar print", "PAN card application", "PAN card correction", "Voter ID card", "Passport photo (set)", "Photocopy (per page)", "Black and white print (per page)", "Colour print (per page)", "Scanning (per page)", "Lamination", "Typing (per page)", "Online form filling", "Resume making", "Income certificate", "Caste certificate", "Residence (domicile) certificate", "Ayushman card", "Ration card service", "Pension form", "Bank account opening", "Money transfer (AEPS)", "Electricity bill payment", "Mobile recharge", "Insurance (PMJJBY / PMSBY)", "E-Shram card", "Driving licence form", "Railway ticket booking", "Exam form filling", "Scholarship form"] }, { id: 'r', label: 'Rate (₹)' }], def: [{ s: 'Aadhaar update', r: '' }, { s: 'PAN card application', r: '' }, { s: 'Photocopy (per page)', r: '2' }, { s: 'Colour print (per page)', r: '10' }] },
        { id: 'nt', label: 'Note at bottom', def: 'Rates may change without notice.' }],
      render: function (v) {
        return '<div class="rl pg"><h2>' + esc(v.sn) + '</h2><p style="text-align:center;margin:2px 0">' + nl2br(v.sa) + '</p><h3 style="text-align:center;margin:14px 0 0">' + esc(v.tt) + '</h3><table><tr><th>#</th><th>Service</th><th class="r">Rate</th></tr>' +
          v.it.filter(function (x) { return x.s || x.r; }).map(function (x, i) { return '<tr><td>' + (i + 1) + '</td><td>' + esc(x.s) + '</td><td class="r">' + (/^[\d.]+$/.test(String(x.r).trim()) ? '₹ ' : '') + esc(x.r) + '</td></tr>'; }).join('') + '</table><p class="hint" style="font-size:10pt">' + esc(v.nt) + '</p></div>';
      }
    });
  };

  /* =============== Question paper =============== */
  T.question_paper_maker = function (root) {
    docTool(root, {
      key: 'qpaper', css: '.qp{font-family:"Times New Roman",serif;font-size:12.5pt;color:#000;line-height:1.5}.qp h2{text-align:center;margin:0;font-size:18pt}.qp .c{text-align:center}.qp .row{display:flex;justify-content:space-between;border-top:1px solid #000;border-bottom:1px solid #000;padding:4px 0;margin:8px 0}.qp h3{margin:14px 0 4px;font-size:13pt}.qp ol{margin:0;padding-left:24px}.qp li{margin-bottom:4px}',
      fields: [{ id: 'sc', label: 'School name' }, { id: 'ex', label: 'Exam name', def: 'Annual Examination' }, { id: 'cl', label: 'Class' }, { id: 'sb', label: 'Subject' }, { id: 'tm', label: 'Time', def: '3 Hours' }, { id: 'mm', label: 'Maximum marks (leave blank to add up)', type: 'number' },
        { id: 'in', label: 'General instructions', type: 'textarea', rows: 2, def: 'All questions are compulsory.' },
        { id: 'sec', label: 'Sections', type: 'items', cols: [{ id: 't', label: 'Section title (e.g. Section A: Very short, 1 mark each)', w: '1fr' }, { id: 'm', label: 'Marks each', type: 'number' }, { id: 'q', label: 'One question per line', type: 'textarea' }], def: [{ t: 'Section A', m: 1, q: '' }] }],
      render: function (v) {
        var total = 0, qn = 0, body = v.sec.map(function (s) {
          var qs = String(s.q || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); total += qs.length * num(s.m); var start = qn; qn += qs.length;
          return '<h3>' + esc(s.t) + (num(s.m) ? ' &nbsp;<span style="font-weight:normal">[' + num(s.m) + ' mark' + (num(s.m) > 1 ? 's' : '') + ' each]</span>' : '') + '</h3><ol start="' + (start + 1) + '">' + qs.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ol>';
        }).join('');
        return '<div class="qp pg"><h2>' + esc(v.sc || 'School Name') + '</h2><div class="c"><b>' + esc(v.ex) + '</b></div><div class="row"><span>Class: ' + esc(v.cl) + '</span><span>Subject: ' + esc(v.sb) + '</span><span>Time: ' + esc(v.tm) + '</span><span>Max. marks: ' + esc(v.mm || total) + '</span></div>' + (v.in ? '<p><b>Instructions:</b> ' + nl2br(v.in) + '</p>' : '') + body + '</div>';
      }
    });
  };

  /* =============== Notebook sticker (8 labels per A4) =============== */
  T.notebook_sticker = function (root) {
    var one = function (v) { return '<div class="nb">' + (v.ph ? '<img class="np" alt="" src="' + v.ph + '">' : '') + '<div class="sc">' + esc(v.sc) + '</div><table><tr><td>Name</td><td>' + esc(v.nm) + '</td></tr><tr><td>Class</td><td>' + esc(v.cl) + (v.sec ? ' / ' + esc(v.sec) : '') + '</td></tr><tr><td>Roll No.</td><td>' + esc(v.rn) + '</td></tr><tr><td>Subject</td><td>' + esc(v.sb) + '</td></tr></table></div>'; };
    var css = '.nb{position:relative;border:1.5px solid ' + '#1a3fa6' + ';border-radius:6px;padding:4mm;font-family:Arial,sans-serif;font-size:11pt;color:#000}.nb .sc{text-align:center;font-weight:bold;font-size:12pt;border-bottom:1.5px solid #1a3fa6;padding-bottom:2mm;margin-bottom:2mm}.nb table{width:100%;border-collapse:collapse}.nb td{padding:2mm 1mm;border-bottom:1px dotted #777}.nb td:first-child{width:28%;font-weight:bold}.nb .np{position:absolute;right:3mm;top:3mm;width:11mm;height:14mm;object-fit:cover;border:1px solid #888}.nb .sc{min-height:9mm;padding-right:13mm;padding-left:13mm}.sheet{display:grid;grid-template-columns:1fr 1fr;gap:6mm;padding:10mm}';
    docTool(root, {
      key: 'sticker', css: css, paper: false,
      fields: [{ id: 'ph', label: 'Small photo (optional)', type: 'photo', max: 200 }, { id: 'sc', label: 'School name' }, { id: 'nm', label: 'Student name' }, { id: 'cl', label: 'Class' }, { id: 'sec', label: 'Section' }, { id: 'rn', label: 'Roll no.' }, { id: 'sb', label: 'Subject (blank = leave empty to write by hand)' }],
      render: function (v) { var s = ''; for (var i = 0; i < 8; i++) s += one(v); return '<div class="sheet" style="background:#fff;border:1px solid var(--line)">' + s + '</div>'; }
    });
  };

  /* =============== Visiting card (10 per A4) =============== */
  T.visiting_card_maker = function (root) {
    var css = '.vc{width:90mm;height:50mm;box-sizing:border-box;padding:5mm 6mm;font-family:Arial,sans-serif;color:#000;position:relative;overflow:hidden;border:1px solid #ccc;background:#fff}.vc .bar{position:absolute;left:0;top:0;bottom:0;width:4mm}.vc h4{margin:0 0 1mm 3mm;font-size:14pt}.vc .d{margin-left:3mm;font-size:9pt;color:#444;margin-bottom:3mm}.vc .co{margin-left:3mm;font-weight:bold;font-size:10pt}.vc .l{margin-left:3mm;font-size:8.5pt;line-height:1.5}.vc img{position:absolute;right:5mm;top:5mm;width:20mm;height:24mm;object-fit:cover;border:1px solid #999}.vc img.lg{top:auto;bottom:4mm;width:18mm;height:16mm;object-fit:contain;border:0}.vsheet{display:grid;grid-template-columns:repeat(2,90mm);gap:0;justify-content:center;padding:8mm 0}';
    function card(v) { return '<div class="vc"><div class="bar" style="background:' + esc(v.col) + '"></div>' + (v.ph ? '<img alt="" src="' + v.ph + '">' : '') + (v.lg ? '<img class="lg" alt="" src="' + v.lg + '">' : '') + '<h4 style="color:' + esc(v.col) + '">' + esc(v.nm || 'Your Name') + '</h4><div class="d">' + esc(v.ds) + '</div><div class="co">' + esc(v.co) + '</div><div class="l">' + (v.ph1 ? '☎ ' + esc(v.ph1) + '<br>' : '') + (v.em ? '✉ ' + esc(v.em) + '<br>' : '') + (v.web ? esc(v.web) + '<br>' : '') + nl2br(v.ad) + '</div></div>'; }
    docTool(root, {
      key: 'vcard', css: css, paper: false, btn: 'Print 10 cards on A4',
      fields: [{ id: 'nm', label: 'Name' }, { id: 'ds', label: 'Designation' }, { id: 'co', label: 'Business name' }, { id: 'ph1', label: 'Phone' }, { id: 'em', label: 'Email', type: 'email' }, { id: 'web', label: 'Website' }, { id: 'ad', label: 'Address', type: 'textarea', rows: 2 }, { id: 'col', label: 'Colour', type: 'color', def: '#1a3fa6' }, { id: 'lg', label: 'Second image or logo (optional, bottom right)', type: 'photo', max: 300 }, { id: 'ph', label: 'Photo / logo (optional)', type: 'photo' }],
      render: function (v) { return '<div style="background:#fff;border:1px solid var(--line);padding:10px;overflow:auto">' + card(v) + '<p class="hint">Preview of one card. Printing gives 10 cards (2 × 5) on A4.</p></div>'; },
      print: function (v) { var s = ''; for (var i = 0; i < 10; i++) s += card(v); return '<div class="vsheet">' + s + '</div>'; }
    });
  };

  /* =============== MPPEB / free text A4 editor =============== */
  T.mppeb_template = function (root) {
    root.innerHTML = '<div class="card no-print"><div class="row2"><div class="field"><label for="fs">Font size (pt)</label><input type="number" id="fs" value="12" min="8" max="30"></div><div class="field"><label for="ff">Font</label><select id="ff"><option>Times New Roman</option><option>Arial</option><option>Verdana</option><option>Courier New</option></select></div></div>' +
      '<div class="row2"><div class="field"><label for="lh">Line spacing</label><select id="lh"><option>1</option><option selected>1.3</option><option>1.5</option><option>2</option></select></div><div class="field"><label for="mg">Page margin (mm)</label><input type="number" id="mg" value="20" min="5" max="40"></div></div>' +
      '<div class="t-actions"><button class="btn alt" data-c="bold"><b>B</b></button><button class="btn alt" data-c="italic"><i>I</i></button><button class="btn alt" data-c="underline"><u>U</u></button><button class="btn alt" data-c="justifyLeft">Left</button><button class="btn alt" data-c="justifyCenter">Centre</button><button class="btn alt" data-c="justifyFull">Justify</button><button class="btn alt" data-c="insertUnorderedList">• List</button><button class="btn" id="pr"><i class="fa-solid fa-print"></i> Print / Save as PDF</button></div>' +
      '<p class="hint">Type or paste your text on the sheet below. Click the sheet and edit it directly. Text is saved on this device.</p></div>' +
      '<div class="t-paper" id="ed" contenteditable="true" style="min-height:260mm;max-width:210mm;outline:none" aria-label="Document text"></div>';
    var $ = function (s) { return root.querySelector(s); }, ed = $('#ed');
    ed.innerHTML = CSC.safe.get('csc_mppeb', '<p>Click here and start typing...</p>');
    function style() { ed.style.fontFamily = $('#ff').value; ed.style.fontSize = $('#fs').value + 'pt'; ed.style.lineHeight = $('#lh').value; ed.style.padding = $('#mg').value + 'mm'; }
    ['fs', 'ff', 'lh', 'mg'].forEach(function (i) { $('#' + i).oninput = style; $('#' + i).onchange = style; }); style();
    [].forEach.call(root.querySelectorAll('[data-c]'), function (b) { b.onmousedown = function (e) { e.preventDefault(); document.execCommand(b.getAttribute('data-c')); }; });
    ed.addEventListener('input', function () { CSC.safe.set('csc_mppeb', ed.innerHTML); });
    ed.addEventListener('paste', function (e) { e.preventDefault(); var t = (e.clipboardData || window.clipboardData).getData('text/plain'); document.execCommand('insertText', false, t); });
    $('#pr').onclick = function () { CSC.printHTML('<div style="font-family:' + $('#ff').value + ';font-size:' + $('#fs').value + 'pt;line-height:' + $('#lh').value + ';padding:' + $('#mg').value + 'mm">' + ed.innerHTML + '</div>'); };
  };

  /* =============== CSC stamp maker =============== */
  T.csc_stamp_maker = function (root) {
    root.innerHTML = '<div class="t-grid"><div class="card no-print">' +
      '<div class="field"><label for="shape">Shape</label><select id="shape"><option value="rect">Rectangle</option><option value="round">Round</option></select></div>' +
      '<div class="field"><label for="l1">Line 1 (large)</label><input id="l1" value="CSC CENTRE"></div><div class="field"><label for="l2">Line 2</label><input id="l2" placeholder="VLE name"></div><div class="field"><label for="l3">Line 3</label><input id="l3" placeholder="Village / Block / District"></div><div class="field"><label for="l4">Line 4</label><input id="l4" placeholder="Mobile / VLE ID"></div>' +
      '<div class="field"><label for="lg">Logo or image (optional)</label><input type="file" id="lg" accept="image/*"></div><div class="row2"><div class="field"><label for="lp">Image place</label><select id="lp"><option value="tl">Top left</option><option value="tc">Top centre</option><option value="tr">Top right</option><option value="bl">Bottom left</option><option value="bc">Bottom centre</option><option value="br">Bottom right</option><option value="cc">Centre (light, behind text)</option></select></div><div class="field"><label for="ls">Image size (%)</label><input id="ls" type="range" min="10" max="60" value="25"></div></div><div class="row2"><div class="field"><label for="col">Ink colour</label><select id="col"><option value="#1a3fb5">Blue</option><option value="#b3261e">Red</option><option value="#111111">Black</option><option value="#1a3fa6">Green</option></select></div><div class="field"><label for="sz">Size (mm wide)</label><input id="sz" type="number" value="60" min="25" max="120"></div></div>' +
      '<div class="t-actions"><button class="btn" id="dl"><i class="fa-solid fa-download"></i> Download PNG</button><button class="btn alt" id="pr">Print</button></div><p class="hint">PNG has a clear background so you can place it on documents.</p></div><div class="card"><div class="t-preview" id="pv"></div></div></div>';
    var $ = function (s) { return root.querySelector(s); };
    var logo = null;
    function build() {
      var round = $('#shape').value === 'round', col = $('#col').value, W = 900, Hh = round ? 900 : 560, c = document.createElement('canvas'); c.width = W; c.height = Hh;
      var x = c.getContext('2d'); x.strokeStyle = x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle';
      var L = ['l1', 'l2', 'l3', 'l4'].map(function (i) { return $('#' + i).value.trim(); }).filter(Boolean);
      if (round) { x.lineWidth = 14; x.beginPath(); x.arc(450, 450, 430, 0, 7); x.stroke(); x.lineWidth = 5; x.beginPath(); x.arc(450, 450, 400, 0, 7); x.stroke(); } else { x.lineWidth = 14; x.strokeRect(12, 12, W - 24, Hh - 24); x.lineWidth = 5; x.strokeRect(36, 36, W - 72, Hh - 72); }
      var inner = round ? 560 : 740, gap = (round ? 560 : 400) / Math.max(L.length, 1), y0 = Hh / 2 - gap * (L.length - 1) / 2;
      L.forEach(function (t, i) { var size = i === 0 ? 96 : 60; x.font = 'bold ' + size + 'px Arial'; while (x.measureText(t).width > inner && size > 18) { size -= 2; x.font = 'bold ' + size + 'px Arial'; } x.fillText(t, W / 2, y0 + gap * i, inner); });
      if (logo) { var lsz = (+$('#ls').value || 25) / 100 * W, ar = logo.naturalWidth / logo.naturalHeight, lw = ar >= 1 ? lsz : lsz * ar, lh = ar >= 1 ? lsz / ar : lsz, p = $('#lp').value, px = p.charAt(1) === 'l' ? 70 : p.charAt(1) === 'r' ? W - 70 - lw : (W - lw) / 2, py = p.charAt(0) === 't' ? 70 : p.charAt(0) === 'b' ? Hh - 70 - lh : (Hh - lh) / 2; if (p === 'cc') x.globalAlpha = 0.25; x.drawImage(logo, px, py, lw, lh); x.globalAlpha = 1; }
      return c;
    }
    var cur; function show() { cur = build(); cur.style.maxWidth = '100%'; $('#pv').innerHTML = ''; $('#pv').appendChild(cur); }
    root.addEventListener('input', show); show();
    $('#lg').onchange = async function () { var f = this.files[0]; try { logo = f ? await CSC.fileToImage(f) : null; } catch (e) { logo = null; CSC.toast(e.message, true); } show(); };
    $('#dl').onclick = async function () { CSC.download(await CSC.canvasBlob(cur, 'image/png'), 'stamp.png'); };
    $('#pr').onclick = function () { var mm = +$('#sz').value || 60; CSC.printHTML('<div style="padding:15mm"><img src="' + cur.toDataURL('image/png') + '" style="width:' + mm + 'mm"></div>'); };
  };

  /* =============== ID cards (shared) =============== */
  var CARD_CSS = '.idc{width:85.6mm;height:54mm;box-sizing:border-box;border:.3mm solid #999;border-radius:3mm;overflow:hidden;position:relative;font-family:Arial,sans-serif;background:#fff;color:#000;page-break-inside:avoid}' +
    '.idc .hd{padding:2mm 3mm;color:#fff;text-align:center;font-weight:bold;font-size:9.5pt;line-height:1.15}.idc .hd small{display:block;font-weight:normal;font-size:6.5pt}.idc .bd{display:flex;gap:3mm;padding:2.5mm 3mm}' +
    '.idc .ph{width:20mm;height:25mm;border:.3mm solid #666;object-fit:cover;flex:none;background:#eee}.idc table{font-size:7.5pt;border-collapse:collapse;width:100%}.idc td{padding:.5mm .8mm;vertical-align:top}.idc td:first-child{font-weight:bold;white-space:nowrap;width:1%}' +
    '.idc .ft{position:absolute;bottom:0;left:0;right:0;height:5mm;color:#fff;font-size:6.5pt;text-align:center;line-height:5mm}.idc .sg{position:absolute;right:3mm;bottom:6mm;font-size:6pt;text-align:center}.idc .sg img{height:6mm;display:block;margin:0 auto}' +
    '.idc.bk{padding:3mm 4mm;font-size:7.5pt;line-height:1.35}.idc.bk b{font-size:8pt}.csheet{display:grid;grid-template-columns:repeat(2,85.6mm);gap:5mm 6mm;justify-content:center;padding:10mm 0}.cpair{display:contents}';
  function phSz(z) { var m = { s: '16mm;height:20mm', m: '20mm;height:25mm', l: '24mm;height:30mm' }[z] || '20mm;height:25mm'; return 'width:' + m + ';object-fit:cover'; }
  function sgSz(z) { var h = { s: '4mm', m: '6mm', l: '9mm' }[z] || '6mm'; return 'height:' + h + ' !important;width:auto !important;max-width:34mm !important;object-fit:contain'; }
  function idCard(v, cfg) {
    var rows = cfg.rows.filter(function (r) { return v[r[0]]; }).map(function (r) { return '<tr><td>' + esc(r[1]) + '</td><td>: ' + (r[2] === 'date' ? dmy(v[r[0]]) : esc(v[r[0]])) + '</td></tr>'; }).join('');
    var front = '<div class="idc"><div class="hd" style="background:' + esc(v.col) + '">' + esc(v.org || cfg.orgDef) + (v.sub ? '<small>' + esc(v.sub) + '</small>' : '') + '</div><div class="bd">' + (v.ph ? '<img class="ph" alt="" style="' + phSz(v.pz) + '" src="' + v.ph + '">' : '<div class="ph" style="' + phSz(v.pz) + '"></div>') + '<table>' + rows + '</table></div>' +
      (v.sg ? '<div class="sg"><img alt="" style="' + sgSz(v.sz) + '" src="' + v.sg + '">Signature</div>' : '') + '<div class="ft" style="background:' + esc(v.col) + '">' + esc(cfg.title) + '</div></div>';
    var back = '<div class="idc bk"><b>' + esc(v.org || cfg.orgDef) + '</b><br>' + (v.ad ? '<b>Address:</b> ' + nl2br(v.ad) + '<br>' : '') + (v.ph1 ? '<b>Phone:</b> ' + esc(v.ph1) + '<br>' : '') + (v.val ? '<b>Valid up to:</b> ' + dmy(v.val) + '<br>' : '') + '<br>' + esc(v.tc || 'If found, please return to the address above.') + '</div>';
    return [front, back];
  }
  function cardFields(cfg) {
    return [{ id: 'org', label: cfg.orgLabel || 'Organisation name', def: cfg.orgDef }, { id: 'sub', label: 'Sub line (affiliation / address)' }, { id: 'col', label: 'Header colour', type: 'color', def: cfg.col || '#1a3fa6' },
      { id: 'ph', label: 'Photo', type: 'photo', max: 400 }, { id: 'pz', label: 'Photo size on card', type: 'select', opts: [['s', 'Small (16 x 20 mm)'], ['m', 'Medium (20 x 25 mm)'], ['l', 'Large (24 x 30 mm)']], def: 'm' }, { id: 'sg', label: 'Signature (optional)', type: 'photo', max: 300 },
      { id: 'sz', label: 'Signature size on card', type: 'select', opts: [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']], def: 's' }]
      .concat(cfg.rows.map(function (r) { return { id: r[0], label: r[1], type: r[2] }; }))
      .concat([{ id: 'ad', label: 'Address (back of card)', type: 'textarea', rows: 2 }, { id: 'ph1', label: 'Contact phone (back)' }, { id: 'val', label: 'Valid up to (optional)', type: 'date' }, { id: 'tc', label: 'Back note', def: 'If found, please return to the address above.' },
        { id: 'cp', label: 'Number of cards to print (1 to 10)', type: 'number', def: 2 }]);
  }
  function idTool(key, cfg) {
    return function (root) {
      docTool(root, {
        key: key, css: CARD_CSS, paper: false, btn: 'Print cards (front + back)', fields: cardFields(cfg),
        render: function (v) { var c = idCard(v, cfg); return '<div style="display:flex;gap:14px;flex-wrap:wrap;padding:6px;background:#fff;border:1px solid var(--line)">' + c[0] + c[1] + '</div><p class="hint">Card size 85.6 × 54 mm (standard PVC / ID size). Each row prints front and back side by side.</p>'; },
        print: function (v) { var c = idCard(v, cfg), n = Math.max(1, Math.min(10, Math.round(num(v.cp)) || 1)), s = ''; for (var i = 0; i < n; i++) s += c[0] + c[1]; return '<div class="csheet">' + s + '</div>'; }
      });
    };
  }
  var BASE = [['nm', 'Name'], ['fa', "Father's / Guardian name"], ['dob', 'Date of birth', 'date'], ['bg', 'Blood group'], ['mb', 'Mobile']];
  T.student_id_creator = idTool('student1', { title: 'STUDENT IDENTITY CARD', orgDef: 'School Name', rows: [['nm', 'Name'], ['fa', "Father's name"], ['cl', 'Class / Section'], ['rn', 'Roll / Adm. no.'], ['dob', 'D.O.B.', 'date'], ['bg', 'Blood group'], ['mb', 'Mobile'], ['ss', 'Session']] });
  T.student_id_card = idTool('student2', { title: 'STUDENT IDENTITY CARD', orgDef: 'School / College Name', col: '#1a3fb5', rows: [['nm', 'Name'], ['fa', "Father's name"], ['cl', 'Class / Course'], ['rn', 'Roll no.'], ['dob', 'D.O.B.', 'date'], ['mb', 'Mobile']] });
  T.farmer_id_maker = idTool('farmer', { title: 'FARMER IDENTITY CARD', orgDef: 'Farmer Registry / Kisan Card', orgLabel: 'Heading', col: '#2e7d32', rows: [['nm', 'Name'], ['fa', "Father's name"], ['vl', 'Village'], ['ds', 'District'], ['ln', 'Land area'], ['kid', 'Farmer ID'], ['ad2', 'Aadhaar (last 4 digits)'], ['mb', 'Mobile']] });
  T.pvc_id_print = idTool('pvc', { title: 'IDENTITY CARD', orgDef: 'Organisation Name', rows: BASE.concat([['dg', 'Designation / ID no.']]) });
  T.id_card_print = idTool('idcard', { title: 'IDENTITY CARD', orgDef: 'Organisation Name', col: '#7b1fa2', rows: BASE.concat([['dg', 'Designation / ID no.']]) });

  /* Multiple ID cards: paste a list, add photos in the same order */
  T.multiple_id_card_print = function (root) {
    root.innerHTML = '<div class="t-grid"><div class="card no-print"><div class="field"><label for="org">Organisation name</label><input id="org" value="School / Organisation Name"></div><div class="field"><label for="col">Header colour</label><input type="color" id="col" value="#1a3fa6"></div>' +
      '<div class="field"><label for="ti">Footer text</label><input id="ti" value="IDENTITY CARD"></div><div class="field"><label for="ls">One person per line: Name | Father name | Class or ID | Mobile</label><textarea id="ls" rows="7" placeholder="Rahul Kumar | Ramesh Kumar | 10-A | 9876543210"></textarea></div>' +
      '<div class="field"><label for="ph">Photos (select all, same order as the list; sorted by file name)</label><input type="file" id="ph" accept="image/*" multiple></div><div class="t-actions"><button class="btn" id="pr"><i class="fa-solid fa-print"></i> Print cards</button></div><p class="hint">10 cards per A4 page (front side). Missing photos leave an empty box.</p></div><div><div id="pv" style="background:#fff;border:1px solid var(--line);overflow:auto"></div></div></div>';
    var $ = function (s) { return root.querySelector(s); }, photos = [];
    CSC.addDemo(root, 'org', ['Government Senior Secondary School, Rohtak', 'Saraswati Public School, Haryana', 'Sharma CSC Training Centre'], 'Demo organisation names');
    CSC.addDemo(root, 'ti', ['IDENTITY CARD', 'STUDENT IDENTITY CARD', 'STAFF IDENTITY CARD'], 'Demo footer text');
    CSC.addDemo(root, 'ls', ['Rahul Kumar | Ramesh Kumar | 10-A | 9876543210\nPriya Sharma | Mahesh Sharma | 9-B | 9812345678\nAman Singh | Vijay Singh | 8-C | 9899001122', 'Sunita Devi | Ram Lal | Teacher | 9876501234\nRajesh Kumar | Mohan Lal | Clerk | 9812300045\nMeena Rani | Hari Singh | Principal | 9899012345', 'Vikas Malik | Satbir Malik | Member 101 | 9876000011\nPooja Rani | Ramphal | Member 102 | 9812000022\nSandeep Kumar | Dalbir Singh | Member 103 | 9899000033'], 'Demo lists');
    function cards() {
      return $('#ls').value.split('\n').map(function (l) { return l.trim(); }).filter(Boolean).map(function (l, i) {
        var p = l.split('|').map(function (x) { return x.trim(); });
        return idCard({ org: $('#org').value, col: $('#col').value, ph: photos[i] || '', nm: p[0], fa: p[1], dg: p[2], mb: p[3] }, { title: $('#ti').value, orgDef: '', rows: [['nm', 'Name'], ['fa', "Father's name"], ['dg', 'Class / ID'], ['mb', 'Mobile']] })[0];
      });
    }
    function show() { var c = cards(); $('#pv').innerHTML = '<style>' + CARD_CSS + '</style><div class="csheet" style="padding:8px">' + (c.join('') || '<p class="hint">Add names to see cards.</p>') + '</div>'; }
    root.addEventListener('input', show);
    $('#ph').onchange = async function () {
      var fl = [].slice.call(this.files).sort(function (a, b) { return a.name.localeCompare(b.name, undefined, { numeric: true }); }); photos = [];
      for (var i = 0; i < fl.length; i++) { try { photos.push(await readPhoto(fl[i], 400)); } catch (e) { photos.push(''); CSC.toast(e.message, true); } } show();
    };
    $('#pr').onclick = function () { var c = cards(); if (!c.length) return CSC.toast('Add at least one name', true); var out = ''; for (var i = 0; i < c.length; i += 10) out += '<div class="csheet" style="page-break-after:always">' + c.slice(i, i + 10).join('') + '</div>'; CSC.printHTML(out, CARD_CSS); };
    show();
  };

  /* =============== PAN / Aadhaar actual-size print =============== */
  T.pan_aadhaar_print = function (root) {
    root.innerHTML = '<div class="t-grid"><div class="card no-print"><div class="field"><label>Front side image</label><div id="d1"></div></div><div class="field"><label>Back side image (optional)</label><div id="d2"></div></div>' +
      '<div class="field"><label for="sz">Card size</label><select id="sz"><option value="85.6x54">Standard card 85.6 × 54 mm (PAN, ATM, PVC)</option><option value="90x58">Aadhaar print 90 × 58 mm</option><option value="100x65">Large 100 × 65 mm</option></select></div>' +
      '<div class="field"><label for="lay">Layout</label><select id="lay"><option value="side">Front and back side by side</option><option value="stack">Front above back</option></select></div><div class="field"><label for="bd">Border</label><select id="bd"><option value="1">Thin cut line</option><option value="0">No border</option></select></div>' +
      '<div class="field"><label for="gp">Gap between front and back: <span id="gpv">25</span> mm</label><input type="range" id="gp" min="0" max="100" value="25"></div>' +
      '<div class="field"><label><input type="checkbox" id="ns"> Remove shadow (even out the light)</label></div>' +
      '<div class="row2"><div class="field"><label for="br">Brightness: <span id="brv">0</span></label><input type="range" id="br" min="-60" max="60" value="0"></div><div class="field"><label for="ct">Contrast: <span id="ctv">0</span></label><input type="range" id="ct" min="-60" max="60" value="0"></div></div>' +
      '<div class="t-actions"><button class="btn alt" id="fxr" type="button">Reset light</button></div>' +
      '<div class="t-actions"><button class="btn" id="pr"><i class="fa-solid fa-print"></i> Print on A4</button><button class="btn alt" id="pdf">Download PDF</button></div><p class="hint">Upload an image, drag the 4 pins to the card corners and press Set. Cards print at exact size. Set the printer scale to 100% (Actual size).</p></div><div class="card"><div class="adj-wrap no-print" id="adj"></div><div class="t-preview" id="pv"></div></div></div>';
    var $ = function (s) { return root.querySelector(s); };
    var raws = [null, null], adj = [null, null];
    function cardPx() { var s = $('#sz').value.split('x'); return [Math.round(+s[0] / 25.4 * 300), Math.round(+s[1] / 25.4 * 300)]; }
    /* Perspective warp: the 4 pins (TL, TR, BR, BL) are stretched to a straight card rectangle */
    function warp(src, q, cw, ch) {
      var sw = src.width, sh = src.height, sd = src.getContext('2d').getImageData(0, 0, sw, sh).data;
      var out = document.createElement('canvas'); out.width = cw; out.height = ch; var ox = out.getContext('2d'), od = ox.createImageData(cw, ch), o = od.data;
      var x0 = q[0][0], y0 = q[0][1], x1 = q[1][0], y1 = q[1][1], x2 = q[2][0], y2 = q[2][1], x3 = q[3][0], y3 = q[3][1];
      var dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, g = 0, h = 0;
      if (Math.abs(dx3) > 1e-9 || Math.abs(dy3) > 1e-9) { var dn = dx1 * dy2 - dx2 * dy1; g = (dx3 * dy2 - dx2 * dy3) / dn; h = (dx1 * dy3 - dx3 * dy1) / dn; }
      var a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, c = x0, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3, f = y0;
      for (var y = 0; y < ch; y++) {
        var v = (y + 0.5) / ch;
        for (var x = 0; x < cw; x++) {
          var u = (x + 0.5) / cw, den = g * u + h * v + 1, X = (a * u + b * v + c) / den - 0.5, Y = (d * u + e * v + f) / den - 0.5;
          var ix = Math.floor(X), iy = Math.floor(Y), fx = X - ix, fy = Y - iy, xa = Math.min(sw - 1, Math.max(0, ix)), xb = Math.min(sw - 1, Math.max(0, ix + 1)), ya = Math.min(sh - 1, Math.max(0, iy)), yb = Math.min(sh - 1, Math.max(0, iy + 1));
          var p00 = (ya * sw + xa) * 4, p10 = (ya * sw + xb) * 4, p01 = (yb * sw + xa) * 4, p11 = (yb * sw + xb) * 4, k = (y * cw + x) * 4;
          for (var t = 0; t < 3; t++) o[k + t] = (sd[p00 + t] * (1 - fx) + sd[p10 + t] * fx) * (1 - fy) + (sd[p01 + t] * (1 - fx) + sd[p11 + t] * fx) * fy;
          o[k + 3] = 255;
        }
      }
      ox.putImageData(od, 0, 0); return out;
    }
    function makeAdjuster(n, im) {
      var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, sc = Math.min(1, 2400 / Math.max(iw, ih));
      var src = document.createElement('canvas'); src.width = Math.round(iw * sc); src.height = Math.round(ih * sc); src.getContext('2d').drawImage(im, 0, 0, src.width, src.height);
      var DW = 420, DH = Math.round(DW * src.height / src.width), k = DW / src.width, mx = src.width * 0.04, my = src.height * 0.04;
      var q = [[mx, my], [src.width - mx, my], [src.width - mx, src.height - my], [mx, src.height - my]], isSet = false;
      var box = document.createElement('div'); box.className = 'adj';
      box.innerHTML = '<div class="adj-h">Pane ' + n + ' &bull; ' + (n === 1 ? 'Front' : 'Back') + ': drag the 4 pins to the corners of the card</div><div class="adj-cv"><canvas width="' + DW + '" height="' + DH + '" tabindex="0" aria-label="Pane ' + n + ' corner pins"></canvas></div>' +
        '<div class="t-actions"><button type="button" class="btn" data-a="set"><i class="fa-solid fa-check"></i> Set (Enter)</button><button type="button" class="btn alt" data-a="reset">Reset pins</button></div>' +
        '<div class="t-actions"><button type="button" class="btn alt" data-a="rl" title="Rotate 90 degrees to the left"><i class="fa-solid fa-rotate-left"></i> Rotate left</button><button type="button" class="btn alt" data-a="rr" title="Rotate 90 degrees to the right"><i class="fa-solid fa-rotate-right"></i> Rotate right</button><button type="button" class="btn alt" data-a="r180" title="Turn upside down">180&deg;</button><button type="button" class="btn alt" data-a="del" title="Remove this image" style="color:#b3261e"><i class="fa-solid fa-trash"></i> Remove image</button></div><p class="hint adj-st">Pins not set yet. The full image is used until you press Set.</p>';
      var cv = box.querySelector('canvas'), cx = cv.getContext('2d'), st = box.querySelector('.adj-st'), drag = -1;
      function draw() {
        cx.clearRect(0, 0, DW, DH); cx.drawImage(src, 0, 0, DW, DH); cx.beginPath(); q.forEach(function (p, i) { cx[i ? 'lineTo' : 'moveTo'](p[0] * k, p[1] * k); }); cx.closePath();
        cx.fillStyle = 'rgba(255,152,0,.14)'; cx.fill(); cx.strokeStyle = '#ff9800'; cx.lineWidth = 2; cx.stroke();
        q.forEach(function (p, i) { cx.beginPath(); cx.arc(p[0] * k, p[1] * k, 10, 0, 7); cx.fillStyle = '#1a3fa6'; cx.fill(); cx.lineWidth = 2.5; cx.strokeStyle = '#fff'; cx.stroke(); cx.fillStyle = '#fff'; cx.font = 'bold 11px Arial'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(['TL', 'TR', 'BR', 'BL'][i], p[0] * k, p[1] * k + 0.5); });
      }
      function pos(ev) { var r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) * DW / r.width, (ev.clientY - r.top) * DH / r.height]; }
      cv.addEventListener('pointerdown', function (ev) { var m = pos(ev), best = -1, bd = 1e9; q.forEach(function (p, i) { var dd = Math.hypot(p[0] * k - m[0], p[1] * k - m[1]); if (dd < bd) { bd = dd; best = i; } }); if (bd < 34) { drag = best; cv.setPointerCapture(ev.pointerId); ev.preventDefault(); } });
      cv.addEventListener('pointermove', function (ev) { if (drag < 0) return; var m = pos(ev); q[drag] = [Math.max(0, Math.min(src.width, m[0] / k)), Math.max(0, Math.min(src.height, m[1] / k))]; draw(); });
      ['pointerup', 'pointercancel'].forEach(function (t) { cv.addEventListener(t, function () { drag = -1; }); });
      function apply() { var s = cardPx(); imgs[n - 1] = warp(src, q, s[0], s[1]); isSet = true; st.textContent = 'Set. Pane ' + n + ' is fixed to the card size. Move a pin and press Set again to change it.'; st.className = 'hint adj-st ok'; build(); }
      box.querySelector('[data-a=set]').onclick = apply;
      box.querySelector('[data-a=reset]').onclick = function () { q = [[mx, my], [src.width - mx, my], [src.width - mx, src.height - my], [mx, src.height - my]]; isSet = false; imgs[n - 1] = raws[n - 1]; st.textContent = 'Pins reset. The full image is used until you press Set.'; st.className = 'hint adj-st'; draw(); build(); };
      function rotate(deg) {
        var w = src.width, h = src.height, sw = deg === 180 ? w : h, sh = deg === 180 ? h : w, t = document.createElement('canvas');
        t.width = sw; t.height = sh; var tx = t.getContext('2d'); tx.translate(sw / 2, sh / 2); tx.rotate(deg * Math.PI / 180); tx.drawImage(src, -w / 2, -h / 2);
        src.width = sw; src.height = sh; src.getContext('2d').drawImage(t, 0, 0);
        DH = Math.round(DW * sh / sw); k = DW / sw; mx = sw * 0.04; my = sh * 0.04; cv.height = DH;
        q = [[mx, my], [sw - mx, my], [sw - mx, sh - my], [mx, sh - my]]; isSet = false;
        raws[n - 1] = t; imgs[n - 1] = t;
        st.textContent = 'Rotated. Move the pins to the card corners and press Set.'; st.className = 'hint adj-st';
        draw(); build();
      }
      box.querySelector('[data-a=rl]').onclick = function () { rotate(-90); };
      box.querySelector('[data-a=rr]').onclick = function () { rotate(90); };
      box.querySelector('[data-a=r180]').onclick = function () { rotate(180); };
      box.querySelector('[data-a=del]').onclick = function () { removePane(n); };
      box.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && ev.target.tagName !== 'BUTTON') { ev.preventDefault(); apply(); } });
      draw();
      return { el: box, isSet: function () { return isSet; }, reapply: function () { if (isSet) apply(); } };
    }
    var imgs = [null, null], pv0 = $('#pv').innerHTML;
    function showPanes() { var wrap = $('#adj'); wrap.innerHTML = ''; adj.forEach(function (a) { if (a) wrap.appendChild(a.el); }); }
    function removePane(n) { raws[n - 1] = null; imgs[n - 1] = null; adj[n - 1] = null; showPanes(); build(); CSC.toast('Pane ' + n + ' image removed'); }
    [1, 2].forEach(function (n) { $('#d' + n).appendChild(CSC.dropzone({ accept: 'image/*', icon: 'fa-id-card', label: n === 1 ? 'Choose front image' : 'Choose back image', onFiles: async function (f) {
      try {
        var im = await CSC.fileToImage(f[0]); raws[n - 1] = im; imgs[n - 1] = im; adj[n - 1] = makeAdjuster(n, im);
        showPanes(); build();
      } catch (e) { CSC.toast(e.message, true); }
    } })); });
    /* Remove shadow (divide by the blurred light), then brightness and contrast */
    function fx(im, cw, ch) {
      var ns = $('#ns').checked, b = +$('#br').value, k = +$('#ct').value; if (!ns && !b && !k) return im;
      var c = document.createElement('canvas'); c.width = cw; c.height = ch; var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, cw, ch);
      var id = x.getImageData(0, 0, cw, ch), d = id.data, n = cw * ch, i, j;
      if (ns) {
        var L = new Float32Array(n); for (i = 0, j = 0; j < n; i += 4, j++) L[j] = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        var S = cw + 1, I = new Float64Array(S * (ch + 1)), y, xx; for (y = 1; y <= ch; y++) { var rs = 0; for (xx = 1; xx <= cw; xx++) { rs += L[(y - 1) * cw + xx - 1]; I[y * S + xx] = I[(y - 1) * S + xx] + rs; } }
        var R = Math.max(20, Math.round(Math.min(cw, ch) / 6)), tot = 0;
        var M = new Float32Array(n); for (y = 0; y < ch; y++) { var y0 = Math.max(0, y - R), y1 = Math.min(ch - 1, y + R) + 1; for (xx = 0; xx < cw; xx++) { var x0 = Math.max(0, xx - R), x1 = Math.min(cw - 1, xx + R) + 1, m = (I[y1 * S + x1] - I[y0 * S + x1] - I[y1 * S + x0] + I[y0 * S + x0]) / ((x1 - x0) * (y1 - y0)); M[y * cw + xx] = m; tot += m; } }
        var T = tot / n;
        for (j = 0, i = 0; j < n; j++, i += 4) { var f = Math.min(1.6, Math.max(0.8, T / Math.max(40, M[j]))); d[i] = Math.min(255, d[i] * f); d[i + 1] = Math.min(255, d[i + 1] * f); d[i + 2] = Math.min(255, d[i + 2] * f); }
      }
      var cf = (259 * (k + 255)) / (255 * (259 - k));
      if (b || k) for (i = 0; i < d.length; i += 4) { for (var t = 0; t < 3; t++) { var v = cf * (d[i + t] + b * 1.5 - 128) + 128; d[i + t] = v < 0 ? 0 : v > 255 ? 255 : v; } }
      x.putImageData(id, 0, 0); return c;
    }
    var page = null, fxT = 0;
    function build() {
      if (!imgs[0] && !imgs[1]) { page = null; $('#pv').innerHTML = pv0; return; } var d = 300, W = Math.round(210 / 25.4 * d), H = Math.round(297 / 25.4 * d), s = $('#sz').value.split('x'), cw = Math.round(+s[0] / 25.4 * d), ch = Math.round(+s[1] / 25.4 * d);
      var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
      var side = $('#lay').value === 'side', list = imgs.filter(Boolean).map(function (im) { return fx(im, cw, ch); }), g = Math.round((+$('#gp').value || 0) / 25.4 * d), tw = side ? list.length * cw + (list.length - 1) * g : cw, th = side ? ch : list.length * ch + (list.length - 1) * g, ox = Math.round((W - tw) / 2), oy = Math.round(20 / 25.4 * d);
      list.forEach(function (im, i) { var px = side ? ox + i * (cw + g) : ox, py = side ? oy : oy + i * (ch + g); x.drawImage(im, px, py, cw, ch); if ($('#bd').value === '1') { x.strokeStyle = '#999'; x.lineWidth = 2; x.setLineDash([10, 8]); x.strokeRect(px, py, cw, ch); x.setLineDash([]); } });
      page = c; c.style.maxWidth = '100%'; $('#pv').innerHTML = ''; $('#pv').appendChild(c);
    }
    ['gp', 'br', 'ct'].forEach(function (i) { $('#' + i).oninput = function () { $('#' + i + 'v').textContent = this.value; clearTimeout(fxT); fxT = setTimeout(build, 120); }; });
    $('#ns').onchange = function () { build(); };
    $('#fxr').onclick = function () { $('#ns').checked = false; ['br', 'ct'].forEach(function (i) { $('#' + i).value = 0; $('#' + i + 'v').textContent = 0; }); build(); };
    ['sz', 'lay', 'bd'].forEach(function (i) { $('#' + i).onchange = function () { if (i === 'sz') adj.forEach(function (a) { if (a) a.reapply(); }); build(); }; });
    $('#pr').onclick = function () { if (!page) return CSC.toast('Choose an image first', true); CSC.printHTML('<img src="' + page.toDataURL('image/jpeg', 0.95) + '" style="width:210mm;height:297mm;display:block">'); };
    $('#pdf').onclick = async function () {
      if (!page) return CSC.toast('Choose an image first', true); await CSC.loadScript(CSC.libs.pdflib); var doc = await PDFLib.PDFDocument.create(), im = await doc.embedJpg(await (await CSC.canvasBlob(page, 'image/jpeg', 0.95)).arrayBuffer()), pg = doc.addPage([595.28, 841.89]);
      pg.drawImage(im, { x: 0, y: 0, width: 595.28, height: 841.89 }); CSC.download(new Blob([await doc.save()], { type: 'application/pdf' }), 'card-print.pdf');
    };
  };


  /* =============== v27: AI Marriage Biodata Creator (8 border styles, 4 templates, English / Hindi) =============== */
  CSC.docTool = docTool; CSC.readPhoto = readPhoto;
  T.ai_marriage_biodata = function (root) {
    var G = [
      ['Personal Details', 'व्यक्तिगत विवरण', [['nm', 'Name', 'नाम'], ['dob', 'Date of Birth', 'जन्म तिथि', 'date'], ['tob', 'Time of Birth', 'जन्म समय'], ['pob', 'Place of Birth', 'जन्म स्थान'], ['ht', 'Height', 'कद'], ['wt', 'Weight', 'वज़न'], ['cx', 'Complexion', 'रंग'], ['bg', 'Blood Group', 'ब्लड ग्रुप'], ['diet', 'Diet', 'आहार'], ['ms', 'Marital Status', 'वैवाहिक स्थिति']]],
      ['Religion & Horoscope', 'धर्म व कुंडली', [['rl', 'Religion / Caste', 'धर्म / जाति'], ['gt', 'Gotra', 'गोत्र'], ['rs', 'Rashi / Nakshatra', 'राशि / नक्षत्र'], ['mg', 'Manglik', 'मांगलिक']]],
      ['Education & Career', 'शिक्षा व व्यवसाय', [['ed', 'Education', 'शिक्षा'], ['oc', 'Occupation / Company', 'व्यवसाय / कंपनी'], ['inc', 'Annual Income', 'वार्षिक आय']]],
      ['Family Details', 'पारिवारिक विवरण', [['fa', "Father's Name", 'पिता का नाम'], ['fo', "Father's Occupation", 'पिता का व्यवसाय'], ['mo', "Mother's Name", 'माता का नाम'], ['mc', "Mother's Occupation", 'माता का व्यवसाय'], ['br', 'Brothers', 'भाई'], ['sr', 'Sisters', 'बहन'], ['ft', 'Family Type', 'परिवार का प्रकार'], ['nat', 'Native Place', 'पैतृक स्थान']]],
      ['Contact', 'संपर्क', [['ad', 'Address', 'पता', 'textarea'], ['ph', 'Mobile', 'मोबाइल']]]
    ];
    var DEITY = [['', 'None'], ['॥ श्री गणेशाय नमः ॥', 'श्री गणेशाय नमः'], ['॥ ॐ ॥', 'ॐ'], ['॥ जय श्री राम ॥', 'जय श्री राम'], ['॥ जय श्री कृष्ण ॥', 'जय श्री कृष्ण'], ['॥ ॐ नमः शिवाय ॥', 'ॐ नमः शिवाय'], ['॥ जय माता दी ॥', 'जय माता दी'], ['॥ ੴ ਸਤਿ ਨਾਮੁ ॥', 'ੴ (Sikh)'], ['786', '786 (Muslim)']];
    var fields = [
      { id: 'lang', label: 'Language of headings', type: 'select', opts: [['en', 'English'], ['hi', 'हिन्दी (Hindi)']], def: 'en' },
      { id: 'tpl', label: 'Template', type: 'select', opts: [['classic', 'Classic table'], ['two', 'Two columns'], ['side', 'Side panel with photo'], ['center', 'Centred (traditional)']], def: 'classic' },
      { id: 'bd', label: 'Border style', type: 'select', opts: Object.keys(CSC.borders ? CSC.borders.info : { gold: { name: 'Golden Royal' } }).map(function (k) { return [k, CSC.borders.info[k].name]; }), def: 'gold' },
      { id: 'fs', label: 'Text size', type: 'select', opts: [['10', 'Small'], ['11.5', 'Medium'], ['13', 'Large']], def: '11.5' },
      { id: 'dy', label: 'Top blessing line', type: 'select', opts: DEITY, def: '॥ श्री गणेशाय नमः ॥' },
      { id: 'hd', label: 'Heading (blank = Marriage Bio-Data)' },
      { id: 'gd', label: 'Boy or girl (for the smart intro line)', type: 'select', opts: [['m', 'Boy / Groom'], ['f', 'Girl / Bride']], def: 'm' },
      { id: 'ai', label: 'Smart intro line at the top', type: 'select', opts: [['y', 'Yes, write it from my details'], ['n', 'No']], def: 'y' },
      { id: 'ph0', label: 'Photo', type: 'photo' }
    ];
    G.forEach(function (g) { fields.push({ id: 's_' + g[0], label: g[0], type: 'section' }); g[2].forEach(function (f) { fields.push({ id: f[0], label: f[1], type: f[3] || undefined, rows: f[3] === 'textarea' ? 2 : undefined }); }); });
    fields.push({ id: 's_x', label: 'Extra', type: 'section' }, { id: 'ex', label: 'Expectations / About (optional)', type: 'textarea', rows: 3 },
      { id: 'xr', label: 'Add your own rows (e.g. Hobbies, Languages)', type: 'items', cols: [{ id: 'l', label: 'Title', w: '1fr' }, { id: 'v', label: 'Details', w: '2fr' }], def: [{}] });
    var css = '.bm{position:relative;width:210mm;height:297mm;box-sizing:border-box;overflow:hidden;color:#222;font-family:"Mukta","Noto Sans Devanagari","Nirmala UI","Times New Roman",serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;line-height:1.35}' +
      '.bm .bb{position:absolute;inset:0}.bm .bc{position:absolute;inset:0;padding:21mm 21mm 20mm;display:flex;flex-direction:column}' +
      '.bm .dy{text-align:center;font-weight:800;font-size:1.1em}.bm h2{margin:2px 0 4px;text-align:center;font-size:2em;letter-spacing:.02em}.bm .in{text-align:center;font-style:italic;margin:2px 4mm 6px;font-size:.95em}' +
      '.bm table{width:100%;border-collapse:collapse}.bm td{padding:3px 4px;vertical-align:top}.bm td:first-child{width:38%;font-weight:700}.bm .gt{font-weight:800;padding:3px 8px;margin:7px 0 2px;border-radius:3px;font-size:1em}' +
      '.bm img.ph{object-fit:cover;border:2px solid;padding:2px;background:#fff;display:block}.bm .row{display:flex;gap:10px;align-items:flex-start}.bm .grow{flex:1;min-width:0}';
    CSC.docTool(root, {
      key: 'aibiodata', zoom: 0.55, css: css, printCss: ' .nop{}', fields: fields,
      render: function (v) {
        var hi = v.lang === 'hi', bd = v.bd || 'gold', I = (CSC.borders && CSC.borders.info[bd]) || { c1: '#7b1e1e', c2: '#d4a017', soft: '#fff', ink: '#333' }, fs = +v.fs || 11.5, tpl = v.tpl || 'classic';
        var groups = G.map(function (g) {
          var rows = g[2].filter(function (f) { return v[f[0]]; }).map(function (f) { return [hi ? f[2] : f[1], f[0] === 'dob' ? dmy(v.dob) : nl2br(v[f[0]])]; });
          if (g[0] === 'Education & Career') { (v.xr || []).filter(function (x) { return x.l || x.v; }).forEach(function (x) { rows.push([esc(x.l), nl2br(x.v)]); }); }
          return { t: hi ? g[1] : g[0], rows: rows };
        }).filter(function (g) { return g.rows.length; });
        var head = v.hd || (hi ? 'विवाह बायोडाटा' : 'Marriage Bio-Data'), dy = v.dy ? '<div class="dy" style="color:' + I.c1 + '">' + esc(v.dy) + '</div>' : '';
        var intro = '';
        if (v.ai !== 'n' && v.nm) {
          var son = v.gd === 'f' ? (hi ? 'सुपुत्री' : 'daughter') : (hi ? 'सुपुत्र' : 'son'), par = [v.fa, v.mo].filter(Boolean).join(hi ? ' व ' : ' and ');
          intro = hi ? esc(v.nm) + (par ? ', ' + esc(par) + ' के ' + son : '') + (v.dob ? ', जन्म ' + dmy(v.dob) : '') + (v.pob ? ' (' + esc(v.pob) + ')' : '') + (v.ed ? '। शिक्षा: ' + esc(v.ed) : '') + (v.oc ? ', व्यवसाय: ' + esc(v.oc) : '') + '।'
            : esc(v.nm) + (par ? ', ' + son + ' of ' + esc(par) : '') + (v.dob ? ', born on ' + dmy(v.dob) : '') + (v.pob ? ' at ' + esc(v.pob) : '') + (v.ed ? '. Education: ' + esc(v.ed) : '') + (v.oc ? ', working as ' + esc(v.oc) : '') + '.';
          intro = '<div class="in" style="color:' + I.ink + '">' + intro + '</div>';
        }
        var ex = v.ex ? '<div class="gt" style="background:' + I.c1 + ';color:#fff">' + (hi ? 'अपेक्षाएँ / परिचय' : 'Expectations / About') + '</div><div style="padding:2px 6px">' + nl2br(v.ex) + '</div>' : '';
        var photo = function (w, h, round) { return v.ph0 ? '<img class="ph" alt="Photo" src="' + v.ph0 + '" style="width:' + w + 'mm;height:' + h + 'mm;border-color:' + I.c2 + (round ? ';border-radius:50%' : '') + '">' : ''; };
        var tbl = function (g) { return '<div class="gt" style="background:' + I.c1 + ';color:#fff">' + esc(g.t) + '</div><table>' + g.rows.map(function (r) { return '<tr><td style="color:' + I.ink + '">' + esc(r[0]) + '</td><td>: ' + r[1] + '</td></tr>'; }).join('') + '</table>'; };
        var body;
        if (tpl === 'two') {
          body = dy + '<h2 style="color:' + I.c1 + '">' + esc(head) + '</h2>' + intro + (v.ph0 ? '<div style="text-align:center;margin:2px 0 4px">' + photo(34, 42, false) + '</div>' : '') +
            '<div style="columns:2;column-gap:8mm">' + groups.map(function (g) { return '<div style="break-inside:avoid;margin-bottom:4px">' + tbl(g) + '</div>'; }).join('') + '</div>' + ex;
        } else if (tpl === 'side') {
          var nm = groups.length && groups[0].rows.length ? '' : '';
          var contact = groups.filter(function (g) { return g.t === (hi ? 'संपर्क' : 'Contact'); })[0], others = groups.filter(function (g) { return g !== contact; });
          body = '<div class="row" style="flex:1;gap:7mm"><div style="width:52mm;flex:none;background:' + I.c1 + ';color:#fff;border-radius:6px;padding:8mm 5mm;text-align:center;align-self:stretch"><div style="font-weight:800;margin-bottom:6px;color:' + I.c2 + '">' + esc(v.dy || '') + '</div>' + (v.ph0 ? photo(40, 50, false).replace('background:#fff', 'background:#fff') : '') +
            '<div style="font-size:1.35em;font-weight:800;margin:8px 0 2px">' + esc(v.nm || '') + '</div><div style="opacity:.9">' + esc(head) + '</div>' + (contact ? '<div style="margin-top:12px;text-align:left;font-size:.92em">' + contact.rows.map(function (r) { return '<div style="margin-bottom:5px"><b style="color:' + I.c2 + '">' + esc(r[0]) + '</b><br>' + r[1] + '</div>'; }).join('') + '</div>' : '') + '</div>' +
            '<div class="grow">' + intro.replace('text-align:center', '') + others.map(tbl).join('') + ex + '</div></div>';
        } else if (tpl === 'center') {
          body = dy + '<h2 style="color:' + I.c1 + '">' + esc(head) + '</h2><div style="text-align:center;margin:4px 0">' + photo(38, 38, true) + '</div>' + (v.nm ? '<div style="text-align:center;font-size:1.5em;font-weight:800;color:' + I.ink + '">' + esc(v.nm) + '</div>' : '') + intro +
            groups.map(function (g) { return '<div style="text-align:center;margin-top:6px"><div style="font-weight:800;color:' + I.c2 + ';border-bottom:1px solid ' + I.c2 + ';display:inline-block;padding:0 14px;margin-bottom:2px">' + esc(g.t) + '</div>' + g.rows.filter(function (r) { return r[0] !== (hi ? 'नाम' : 'Name'); }).map(function (r) { return '<div><b style="color:' + I.ink + '">' + esc(r[0]) + ':</b> ' + r[1] + '</div>'; }).join('') + '</div>'; }).join('') + (v.ex ? '<div style="text-align:center;margin-top:8px"><b style="color:' + I.c2 + '">' + (hi ? 'अपेक्षाएँ / परिचय' : 'Expectations / About') + '</b><br>' + nl2br(v.ex) + '</div>' : '');
        } else {
          body = dy + '<h2 style="color:' + I.c1 + '">' + esc(head) + '</h2>' + intro + '<div class="row"><div class="grow">' + groups.map(tbl).join('') + '</div>' + (v.ph0 ? '<div style="margin-top:8px">' + photo(36, 44, false) + '</div>' : '') + '</div>' + ex;
        }
        return '<div class="bm" style="font-size:' + fs + 'pt;background:' + I.soft + '"><div class="bb">' + (bd !== 'none' ? CSC.borders.svg(bd, 210, 297) : '') + '</div><div class="bc">' + body + '</div></div>';
      }
    });
  };

  /* =============== Aliases: duplicate file names from the original 58-template set =============== */
  ['pdf_merge:pdf_merger', 'pdf_split:pdf_splitter', 'photo_signature_joiner:photo_sign_joiner', 'photo_name_joiner:name_date_photo', 'passport_photo_sheet:ai_passport_studio'].forEach(function (p) {
    var a = p.split(':'); T[a[0]] = function (root) { return T[a[1]](root); };
  });
  T.resume_builder = function (root) { root.innerHTML = '<div class="card"><p>The resume maker has several templates.</p><p><a class="btn" href="haryana-resume-generator.html"><i class="fa-solid fa-id-badge"></i> Open Resume Builder</a></p></div>'; };
})();
