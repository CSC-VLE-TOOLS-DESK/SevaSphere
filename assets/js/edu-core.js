/* SevaSphere School / University Record engine - core (v4.21)
   Data stays in this browser (localStorage). Two products use it: school-record.html and university-record.html */
(function () {
  var C = window.EDU_CFG, E = window.EDU = { C: C, V: {}, S: { tab: 'dash', pg: {}, q: {}, sub: {} } };
  var $ = function (i) { return document.getElementById(i); };
  E.$ = $;
  E.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var esc = E.esc;
  E.money = function (n) { n = Math.round((+n || 0) * 100) / 100; return '₹' + n.toLocaleString('en-IN'); };
  E.today = function () { var d = new Date(); return E.iso(d); };
  E.iso = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  E.dmy = function (s) { return s ? String(s).split('-').reverse().join('-') : ''; };
  E.uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  E.phone = function (p) { p = String(p || '').replace(/\D/g, ''); if (p.length === 10) p = '91' + p; return p; };
  E.num = function (v) { return parseFloat(v) || 0; };

  /* ---------- data ---------- */
  var defSubs = C.subjects.map(function (s) { return { n: s[0], max: s[1], cr: s[2] }; });
  function fresh() {
    return { v: 1, meta: { name: C.defName, addr: '', phone: '', session: C.session, principal: '' },
      classes: C.classes.slice(), sections: C.sections.slice(), subjects: defSubs, feeHeads: C.feeHeads.slice(), expCats: ['Salary', 'Electricity', 'Stationery', 'Maintenance', 'Events', 'Transport', 'Printing', 'Other'],
      roles: C.roles.slice(), feeStruct: {}, students: [], staff: [], enq: [], att: {}, satt: {}, fees: [], exp: [], exams: [], marks: {}, salary: [], msgLog: {}, seq: { adm: 1, rcpt: 1, stf: 1 },
      tpl: { due: 'Dear {father}, fee of {name} ({cls}) pending: {due}. Please pay at the earliest. - {school}', absent: 'Dear {father}, {name} ({cls}) was absent on {date}. Kindly inform the reason. - {school}',
        result: 'Dear {father}, result of {name} ({cls}) in {exam}: {result}. - {school}', notice: 'Dear {father}, {text} - {school}' } };
  }
  E.fresh = fresh;
  E.load = function () {
    var d = null; try { d = JSON.parse(localStorage[C.key] || 'null'); } catch (e) { }
    if (!d || !d.students) d = fresh();
    var f = fresh(); Object.keys(f).forEach(function (k) { if (d[k] === undefined) d[k] = f[k]; });
    ['due', 'absent', 'result', 'notice'].forEach(function (k) { if (!d.tpl[k]) d.tpl[k] = f.tpl[k]; });
    E.D = d;
  };
  E.save = function () {
    try { localStorage[C.key] = JSON.stringify(E.D); } catch (e) { E.toast('Browser storage is full. Download a Backup and clear old data.', 1); }
  };

  /* ---------- UI helpers ---------- */
  E.toast = function (t, bad) {
    document.querySelectorAll('.toast').forEach(function (x) { x.remove(); }); var d = document.createElement('div'); d.className = 'toast' + (bad ? ' bad' : ''); d.textContent = t; document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 3200);
  };
  E.modal = function (title, body, foot) {
    E.closeModal();
    var m = document.createElement('div'); m.className = 'mdl'; m.id = 'mdl';
    m.innerHTML = '<div class="mbox"><div class="mh"><b>' + esc(title) + '</b><button class="x" data-act="mclose">✕</button></div><div class="mb">' + body + '</div>' + (foot ? '<div class="mf">' + foot + '</div>' : '') + '</div>';
    document.body.appendChild(m);
  };
  E.closeModal = function () { var m = $('mdl'); if (m) m.remove(); };
  E.field = function (f, v) {
    v = v == null ? '' : v; var id = 'f_' + f.k, h;
    if (f.t === 'select') h = '<select id="' + id + '">' + (f.o || []).map(function (o) { var ov = typeof o === 'object' ? o.v : o, ol = typeof o === 'object' ? o.l : o; return '<option value="' + esc(ov) + '"' + (String(ov) === String(v) ? ' selected' : '') + '>' + esc(ol) + '</option>'; }).join('') + '</select>';
    else if (f.t === 'area') h = '<textarea id="' + id + '" rows="2">' + esc(v) + '</textarea>';
    else h = '<input id="' + id + '" type="' + (f.t || 'text') + '" value="' + esc(v) + '"' + (f.ph ? ' placeholder="' + esc(f.ph) + '"' : '') + (f.t === 'number' ? ' step="any" min="0"' : '') + '>';
    return '<label class="fl' + (f.w ? ' w' + f.w : '') + '"><span>' + esc(f.l) + '</span>' + h + '</label>';
  };
  E.form = function (spec, data) { data = data || {}; return '<div class="fg">' + spec.map(function (f) { return E.field(f, data[f.k] != null ? data[f.k] : f.d); }).join('') + '</div>'; };
  E.read = function (spec) { var o = {}; spec.forEach(function (f) { var e = $('f_' + f.k); o[f.k] = e ? (f.t === 'number' ? E.num(e.value) : e.value.trim()) : ''; }); return o; };
  E.opts = function (arr, sel, all) { return (all ? '<option value="">' + all + '</option>' : '') + arr.map(function (o) { return '<option' + (o === sel ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join(''); };
  E.dl = function (name, txt, type) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: type || 'text/plain' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); };
  E.csv = function (rows) { return '﻿' + rows.map(function (r) { return r.map(function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n'); };
  E.parseCsv = function (t) {
    var rows = [], r = [], c = '', q = false, i, ch; t = t.replace(/^﻿/, '');
    for (i = 0; i < t.length; i++) { ch = t[i];
      if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
      else if (ch === '"') q = true; else if (ch === ',') { r.push(c); c = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; r.push(c); c = ''; if (r.join('').trim()) rows.push(r); r = []; }
      else c += ch; }
    if (c || r.length) { r.push(c); if (r.join('').trim()) rows.push(r); }
    return rows;
  };
  E.printHtml = function (title, body) {
    var f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
    var d = f.contentWindow.document; d.open();
    d.write('<!doctype html><html><head><meta charset="utf-8"><title>' + esc(title) + '</title><style>body{font:13px Arial,sans-serif;color:#000;margin:14px}h2,h3{margin:0}table{border-collapse:collapse;width:100%;margin:8px 0}th,td{border:1px solid #444;padding:4px 7px;text-align:left}th{background:#eee}.r{text-align:right}.c{text-align:center}.hd{text-align:center;border-bottom:2px solid #000;padding-bottom:6px;margin-bottom:8px}.pb{page-break-after:always}.sig{display:flex;justify-content:space-between;margin-top:40px}.sm{font-size:11px;color:#333}@page{size:A4;margin:10mm}</style></head><body>' + body + '</body></html>');
    d.close(); setTimeout(function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { } setTimeout(function () { f.remove(); }, 4000); }, 350);
  };
  E.head = function () { var m = E.D.meta; return '<div class="hd"><h2>' + esc(m.name) + '</h2><div class="sm">' + esc(m.addr) + (m.phone ? ' · Ph: ' + esc(m.phone) : '') + '</div></div>'; };
  E.words = function (n) {
    n = Math.round(n); if (!n) return 'Zero'; var a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'], b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    function t(x) { return x < 20 ? a[x] : b[Math.floor(x / 10)] + (x % 10 ? ' ' + a[x % 10] : ''); }
    function h(x) { return (x > 99 ? a[Math.floor(x / 100)] + ' Hundred' + (x % 100 ? ' ' : '') : '') + (x % 100 ? t(x % 100) : ''); }
    var s = '', cr = Math.floor(n / 1e7); n %= 1e7; var lk = Math.floor(n / 1e5); n %= 1e5; var th = Math.floor(n / 1e3); n %= 1e3;
    if (cr) s += t(cr) + ' Crore '; if (lk) s += t(lk) + ' Lakh '; if (th) s += t(th) + ' Thousand '; if (n) s += h(n); return s.trim();
  };

  /* ---------- paged table ---------- */
  E.table = function (name, cols, rows, o) {
    o = o || {}; var per = o.per || 25, pg = E.S.pg[name] || 0, pages = Math.max(1, Math.ceil(rows.length / per));
    if (pg >= pages) pg = pages - 1; E.S.pg[name] = pg;
    var sl = rows.slice(pg * per, pg * per + per);
    var h = '<div class="tw"><table><thead><tr>' + cols.map(function (c) { return '<th class="' + (c.c || '') + '">' + esc(c.h) + '</th>'; }).join('') + '</tr></thead><tbody>';
    h += sl.map(function (r, i) { return '<tr>' + cols.map(function (c) { var v = c.f(r, pg * per + i); return '<td class="' + (c.c || '') + '">' + (c.raw ? v : esc(v)) + '</td>'; }).join('') + '</tr>'; }).join('') || '<tr><td colspan="' + cols.length + '" class="muted">' + (o.empty || 'Nothing here yet') + '</td></tr>';
    h += '</tbody></table></div>';
    if (rows.length > per) h += '<div class="pager"><button data-act="pg" data-n="' + name + '" data-d="-1"' + (pg ? '' : ' disabled') + '>‹ Prev</button><span>Page ' + (pg + 1) + ' of ' + pages + ' · ' + rows.length + ' rows</span><button data-act="pg" data-n="' + name + '" data-d="1"' + (pg < pages - 1 ? '' : ' disabled') + '>Next ›</button></div>';
    else if (rows.length) h += '<div class="pager"><span>' + rows.length + ' row' + (rows.length > 1 ? 's' : '') + '</span></div>';
    return h;
  };
  E.tabs = function (key, list) {
    var cur = E.S.sub[key] || list[0][0];
    return '<div class="subtabs">' + list.map(function (t) { return '<button data-act="sub" data-k="' + key + '" data-v="' + t[0] + '" class="' + (cur === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>';
  };
  E.sub = function (key, def) { return E.S.sub[key] || def; };

  /* ---------- student helpers ---------- */
  E.stu = function (id) { return E.D.students.filter(function (s) { return s.id === id; })[0]; };
  E.active = function () { return E.D.students.filter(function (s) { return s.status !== 'Left'; }); };
  E.sname = function (id) { var s = E.stu(id); return s ? s.name + ' (' + s.adm + ')' : '-'; };
  E.heads = function (s) {
    var st = (E.D.feeStruct[s.cls] || {}), out = [], conc = E.num(s.conc);
    E.D.feeHeads.forEach(function (h) { var fee = E.num(st[h]); if (!fee) return; out.push({ head: h, fee: fee, paid: 0, due: fee }); });
    E.D.fees.forEach(function (r) { if (r.stu !== s.id || r.void) return; r.items.forEach(function (it) { var x = out.filter(function (o) { return o.head === it.head; })[0]; if (x) { x.paid += it.amt; } }); });
    var ci = 0; out.forEach(function (o, i) { if (o.head === 'Tuition') ci = i; });
    if (out[ci] && conc) { out[ci].conc = Math.min(conc, out[ci].fee); }
    out.forEach(function (o) { o.due = Math.max(0, o.fee - (o.conc || 0) - o.paid); });
    return out;
  };
  E.dueOf = function (s) { return E.heads(s).reduce(function (a, o) { return a + o.due; }, 0); };
  E.paidOf = function (s) { var t = 0; E.D.fees.forEach(function (r) { if (r.stu === s.id && !r.void) t += r.total; }); return t; };
  E.fill = function (tpl, s, x) {
    x = x || {}; var m = E.D.meta; var map = { name: s.name, father: s.father || 'Parent', cls: s.cls + (s.sec ? ' ' + s.sec : ''), due: E.money(E.dueOf(s)), school: m.name, date: E.dmy(x.date || E.today()), exam: x.exam || '', result: x.result || '', text: x.text || '' };
    return tpl.replace(/\{(\w+)\}/g, function (a, k) { return map[k] != null ? map[k] : a; });
  };
  E.wa = function (ph, text) { return 'https://wa.me/' + E.phone(ph) + '?text=' + encodeURIComponent(text); };
})();
