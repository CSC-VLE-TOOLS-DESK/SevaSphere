/* SevaSphere School / University Record - views part 2: fees, expenses, exams, messages */
(function () {
  var E = window.EDU, C = E.C, $ = E.$, esc = E.esc, money = E.money, V = E.V, S = E.S, uni = C.mode === 'uni';
  function D() { return E.D; }

  /* ---------- fees ---------- */
  function stuList() { return '<datalist id="stuDl">' + E.active().map(function (s) { return '<option value="' + esc(s.name + ' | ' + s.adm + ' | ' + s.cls + (s.sec ? ' ' + s.sec : '')) + '">'; }).join('') + '</datalist>'; }
  E.findStu = function (v) { v = (v || '').trim(); var p = v.split(' | '); return E.D.students.filter(function (s) { return p[1] ? s.adm === p[1] : s.name.toLowerCase() === v.toLowerCase() || s.adm === v; })[0]; };
  V.fee = function () {
    var d = D(), sub = E.sub('fee', 'col'), h = E.tabs('fee', [['col', 'Collect fee'], ['rcp', 'Receipts & daily report'], ['due', 'Dues / defaulters'], ['str', 'Fee structure']]);
    if (sub === 'col') {
      var s = S.feeStu ? E.stu(S.feeStu) : null, body = '<div class="bar2"><input id="fee_q" list="stuDl" placeholder="Type student name / admission no and pick" value="' + (s ? esc(s.name + ' | ' + s.adm + ' | ' + s.cls + (s.sec ? ' ' + s.sec : '')) : '') + '" style="min-width:320px"><button data-act="fee-pick" class="pri">Select</button></div>' + stuList();
      if (!s) return h + body + '<p class="muted">Select a student to see head-wise dues and collect the fee. Set up fee amounts first in the “Fee structure” tab.</p>';
      var hs = E.heads(s), tot = hs.reduce(function (a, o) { return a + o.due; }, 0);
      body += '<div class="box"><h3>' + esc(s.name) + ' <small class="muted">' + esc(s.adm) + ' · ' + esc(s.cls) + ' ' + esc(s.sec || '') + ' · Father: ' + esc(s.father) + '</small></h3>' +
        (hs.length ? '<div class="tw"><table><thead><tr><th>Fee head</th><th class="r">Fee</th><th class="r">Concession</th><th class="r">Paid</th><th class="r">Due</th><th class="r">Pay now ₹</th></tr></thead><tbody>' + hs.map(function (o, i) { return '<tr><td>' + esc(o.head) + '</td><td class="r">' + money(o.fee) + '</td><td class="r">' + (o.conc ? money(o.conc) : '-') + '</td><td class="r">' + money(o.paid) + '</td><td class="r"><b>' + money(o.due) + '</b></td><td class="r"><input class="pn" type="number" min="0" id="pay_' + i + '" value="' + o.due + '"></td></tr>'; }).join('') + '<tr><th colspan="4" class="r">Total due</th><th class="r">' + money(tot) + '</th><th class="r" id="payTot">' + money(tot) + '</th></tr></tbody></table></div>' : '<p class="muted">No fee structure for ' + esc(s.cls) + ' yet. Add it in the Fee structure tab, or use “Other” below.</p>') +
        '<div class="fg">' + E.field({ k: 'oth', l: 'Other amount (late fine, books…)', t: 'number' }, '') + E.field({ k: 'othl', l: 'Other description' }, '') + E.field({ k: 'date', l: 'Date', t: 'date' }, E.today()) + E.field({ k: 'mode', l: 'Mode', t: 'select', o: ['Cash', 'UPI', 'Bank', 'Cheque', 'Card'] }, 'Cash') + E.field({ k: 'ref', l: 'Reference / cheque no' }, '') + E.field({ k: 'rem', l: 'Remark' }, '') + '</div>' +
        '<div class="bar2"><button class="pri" data-act="fee-go">💰 Collect & print receipt</button><button data-act="fee-wa">WhatsApp due reminder</button></div></div>';
      return h + body;
    }
    if (sub === 'rcp') {
      var from = S.rf || E.today().slice(0, 8) + '01', to = S.rt || E.today(), q = (S.q.rcp || '').toLowerCase();
      var rows = d.fees.filter(function (r) { return r.date >= from && r.date <= to && (!q || (E.sname(r.stu) + r.no + r.mode).toLowerCase().indexOf(q) > -1); }).slice().reverse();
      var tot = 0, bm = {}; rows.forEach(function (r) { if (!r.void) { tot += r.total; bm[r.mode] = (bm[r.mode] || 0) + r.total; } });
      S.rcpRows = rows;
      return h + '<div class="bar2">From <input type="date" id="rc_from" value="' + from + '"> To <input type="date" id="rc_to" value="' + to + '"><input id="q_rcp" placeholder="Search" value="' + esc(S.q.rcp || '') + '"><button data-act="rcp-csv">⬇ CSV</button><button data-act="rcp-print">🖨 Print report</button></div>' +
        '<div class="cards"><div class="card"><small>Collected</small><b>' + money(tot) + '</b></div>' + Object.keys(bm).map(function (k) { return '<div class="card"><small>' + esc(k) + '</small><b>' + money(bm[k]) + '</b></div>'; }).join('') + '</div>' +
        E.table('rcp', [{ h: 'No', f: function (r) { return r.no; } }, { h: 'Date', f: function (r) { return E.dmy(r.date); } }, { h: 'Student', f: function (r) { return E.sname(r.stu); } }, { h: 'Heads', f: function (r) { return r.items.map(function (i) { return i.head; }).join(', '); } }, { h: 'Mode', f: function (r) { return r.mode; } }, { h: 'Amount', c: 'r', raw: 1, f: function (r) { return r.void ? '<s>' + money(r.total) + '</s> <span class="tg Rejected">Cancelled</span>' : money(r.total); } },
          { h: '', c: 'noprint', raw: 1, f: function (r) { return '<button data-act="rcp-print1" data-id="' + r.id + '">Print</button>' + (r.void ? '' : '<button data-act="rcp-void" data-id="' + r.id + '">Cancel</button>'); } }], rows, { empty: 'No receipts in this period' });
    }
    if (sub === 'due') {
      var fc = S.q.dueC || '', rows2 = E.active().filter(function (s) { return !fc || s.cls === fc; }).map(function (s) { return { s: s, due: E.dueOf(s), paid: E.paidOf(s) }; }).filter(function (r) { return r.due > 0; }).sort(function (a, b) { return b.due - a.due; });
      S.dueRows = rows2; var td = rows2.reduce(function (a, r) { return a + r.due; }, 0);
      return h + '<div class="bar2"><select id="s_dueC">' + E.opts(d.classes, fc, uni ? 'All programmes' : 'All classes') + '</select><b>Total pending: ' + money(td) + '</b><span class="sp"></span><button data-act="due-csv">⬇ CSV</button><button data-act="due-print">🖨 Print</button><button data-act="due-msg" class="pri">WhatsApp reminders →</button></div>' +
        E.table('due', [{ h: 'Adm', f: function (r) { return r.s.adm; } }, { h: 'Name', f: function (r) { return r.s.name; } }, { h: 'Father', f: function (r) { return r.s.father; } }, { h: uni ? 'Programme' : 'Class', f: function (r) { return r.s.cls + ' ' + (r.s.sec || ''); } }, { h: 'Paid', c: 'r', f: function (r) { return money(r.paid); } }, { h: 'Due', c: 'r', raw: 1, f: function (r) { return '<b class="neg">' + money(r.due) + '</b>'; } }, { h: '', c: 'noprint', raw: 1, f: function (r) { return '<button data-act="stu-fee" data-id="' + r.s.id + '">Collect</button>'; } }], rows2, { empty: 'No pending dues 🎉' });
    }
    return h + '<p class="muted">Yearly fee for each ' + (uni ? 'programme' : 'class') + ' (₹). Leave 0 where a head does not apply. Concession is given per student in the student record.</p><div class="tw"><table><thead><tr><th>' + (uni ? 'Programme' : 'Class') + '</th>' + d.feeHeads.map(function (x) { return '<th class="r">' + esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>' + d.classes.map(function (c, i) { return '<tr><td>' + esc(c) + '</td>' + d.feeHeads.map(function (x, j) { return '<td><input class="pn" type="number" min="0" id="fs_' + i + '_' + j + '" value="' + (E.num((d.feeStruct[c] || {})[x]) || '') + '"></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div><div class="bar2"><button class="pri" data-act="str-save">💾 Save fee structure</button></div>';
  };
  E.receiptHtml = function (r) {
    var s = E.stu(r.stu) || {}, d = D();
    return E.head() + '<h3 class="c" style="margin:4px 0">FEE RECEIPT</h3><table><tr><td>Receipt No: <b>' + r.no + '</b></td><td class="r">Date: <b>' + E.dmy(r.date) + '</b></td></tr><tr><td>Student: <b>' + esc(s.name) + '</b> (' + esc(s.adm) + ')</td><td class="r">' + (uni ? 'Programme: ' : 'Class: ') + esc(s.cls) + ' ' + esc(s.sec || '') + '</td></tr><tr><td colspan="2">Father: ' + esc(s.father) + ' · Session: ' + esc(d.meta.session) + '</td></tr></table>' +
      '<table><tr><th>#</th><th>Particulars</th><th class="r">Amount (₹)</th></tr>' + r.items.map(function (i, n) { return '<tr><td>' + (n + 1) + '</td><td>' + esc(i.head) + '</td><td class="r">' + i.amt.toLocaleString('en-IN') + '</td></tr>'; }).join('') + '<tr><th colspan="2" class="r">Total</th><th class="r">' + r.total.toLocaleString('en-IN') + '</th></tr></table><p>Rupees ' + E.words(r.total) + ' only · Mode: ' + esc(r.mode) + (r.ref ? ' (' + esc(r.ref) + ')' : '') + (r.rem ? ' · ' + esc(r.rem) : '') + '</p><div class="sig"><span>Parent / Student sign</span><span>Cashier / Authorised sign</span></div>';
  };

  /* ---------- expenses ---------- */
  V.exp = function () {
    var d = D(), mon = S.expMon || E.today().slice(0, 7), cat = S.q.expC || '';
    var rows = d.exp.filter(function (x) { return x.date.slice(0, 7) === mon && (!cat || x.cat === cat); }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var tot = 0, by = {}; rows.forEach(function (x) { tot += x.amt; by[x.cat] = (by[x.cat] || 0) + x.amt; });
    var mx = Math.max.apply(null, Object.values(by).concat([1])); S.expRows = rows;
    var inc = 0; d.fees.forEach(function (r) { if (!r.void && r.date.slice(0, 7) === mon) inc += r.total; });
    return '<div class="bar2"><button class="pri" data-act="exp-new">+ Add expense</button><input type="month" id="exp_mon" value="' + mon + '"><select id="s_expC">' + E.opts(d.expCats, cat, 'All categories') + '</select><button data-act="exp-csv">⬇ CSV</button><button data-act="exp-print">🖨 Print</button></div>' +
      '<div class="cards"><div class="card"><small>Expenses</small><b class="neg">' + money(tot) + '</b></div><div class="card"><small>Fee income</small><b class="pos">' + money(inc) + '</b></div><div class="card"><small>Net</small><b class="' + (inc - tot >= 0 ? 'pos' : 'neg') + '">' + money(inc - tot) + '</b></div></div>' +
      '<div class="box">' + (Object.keys(by).sort(function (a, b) { return by[b] - by[a]; }).map(function (k) { return '<div class="brow"><span>' + esc(k) + '</span><div class="bar"><i style="width:' + by[k] / mx * 100 + '%"></i></div><b>' + money(by[k]) + '</b></div>'; }).join('') || '<span class="muted">No expenses this month</span>') + '</div>' +
      E.table('exp', [{ h: 'Date', f: function (r) { return E.dmy(r.date); } }, { h: 'Category', f: function (r) { return r.cat; } }, { h: 'Details', f: function (r) { return r.desc; } }, { h: 'Paid to', f: function (r) { return r.vendor; } }, { h: 'Mode', f: function (r) { return r.mode; } }, { h: 'Amount', c: 'r', f: function (r) { return money(r.amt); } }, { h: '', c: 'noprint', raw: 1, f: function (r) { return '<button data-act="exp-del" data-id="' + r.id + '">✕</button>'; } }], rows, { empty: 'No expenses' });
  };
  V.openExp = function () {
    var sp = [{ k: 'date', l: 'Date', t: 'date', d: E.today() }, { k: 'cat', l: 'Category', t: 'select', o: D().expCats }, { k: 'desc', l: 'Details', w: 2 }, { k: 'vendor', l: 'Paid to' }, { k: 'amt', l: 'Amount (₹)', t: 'number' }, { k: 'mode', l: 'Mode', t: 'select', o: ['Cash', 'UPI', 'Bank', 'Cheque'] }];
    E.modal('Add expense', E.form(sp, {}), '<button class="pri" data-act="exp-save">Save</button><button data-act="mclose">Cancel</button>'); E.expSpec = sp;
  };

  /* ---------- exams ---------- */
  function gradeS(p) { return p >= 90 ? 'A+' : p >= 80 ? 'A' : p >= 70 ? 'B+' : p >= 60 ? 'B' : p >= 50 ? 'C' : p >= 33 ? 'D' : 'E'; }
  function gp(p) { return p >= 90 ? [10, 'O'] : p >= 80 ? [9, 'A+'] : p >= 70 ? [8, 'A'] : p >= 60 ? [7, 'B+'] : p >= 50 ? [6, 'B'] : p >= 45 ? [5, 'C'] : p >= 40 ? [4, 'P'] : [0, 'F']; }
  E.subDef = function (n) { return D().subjects.filter(function (s) { return s.n === n; })[0] || { n: n, max: 100, cr: 1 }; };
  E.result = function (ex, s) {
    var mk = (D().marks[ex.id] || {})[s.id] || {}, tot = 0, mx = 0, fail = false, cr = 0, pts = 0, any = false, rows = [];
    ex.subs.forEach(function (n) {
      var df = E.subDef(n), v = mk[n], ab = v === 'AB', o = ab || v === undefined || v === '' ? null : E.num(v), p = o == null ? 0 : o / df.max * 100, g, f;
      if (v !== undefined && v !== '') any = true;
      if (uni) { var x = gp(p); g = ab ? 'AB' : o == null ? '-' : x[1]; f = o == null || ab || x[0] === 0; if (o != null && !ab) { cr += df.cr; pts += x[0] * df.cr; } else if (ab) cr += df.cr; }
      else { g = ab ? 'AB' : o == null ? '-' : gradeS(p); f = o == null || ab || p < 33; }
      if (f) fail = true; tot += o || 0; mx += df.max; rows.push({ n: n, o: ab ? 'AB' : o == null ? '' : o, max: df.max, cr: df.cr, g: g, f: f });
    });
    var pct = mx ? tot / mx * 100 : 0;
    return { rows: rows, tot: tot, mx: mx, pct: Math.round(pct * 10) / 10, grade: uni ? '' : gradeS(pct), sgpa: uni && cr ? Math.round(pts / cr * 100) / 100 : 0, pass: !fail && any, any: any };
  };
  function classStudents(ex, sec) { return E.active().filter(function (s) { return s.cls === ex.cls && (!sec || s.sec === sec); }).sort(function (a, b) { return (+a.roll || 0) - (+b.roll || 0) || a.name.localeCompare(b.name); }); }
  E.ranked = function (ex, sec) {
    var rows = classStudents(ex, sec).map(function (s) { return { s: s, r: E.result(ex, s) }; });
    var sorted = rows.filter(function (x) { return x.r.any; }).sort(function (a, b) { return uni ? b.r.sgpa - a.r.sgpa || b.r.pct - a.r.pct : b.r.tot - a.r.tot; });
    sorted.forEach(function (x, i) { x.rank = i + 1; }); return rows;
  };
  V.exam = function () {
    var d = D(), sub = E.sub('ex', 'list'), h = E.tabs('ex', [['list', 'Exams'], ['mk', 'Marks entry'], ['res', 'Results'], ['rc', uni ? 'Marksheet' : 'Report card']]);
    var exSel = function (id) { return '<select id="' + id + '">' + d.exams.map(function (e) { return '<option value="' + e.id + '"' + (S.exId === e.id ? ' selected' : '') + '>' + esc(e.name + ' — ' + e.cls) + '</option>'; }).join('') + '</select>'; };
    if (sub === 'list') return h + '<div class="bar2"><button class="pri" data-act="ex-new">+ Create exam</button></div>' + E.table('exl', [{ h: 'Exam', f: function (r) { return r.name; } }, { h: uni ? 'Programme' : 'Class', f: function (r) { return r.cls; } }, { h: 'Date', f: function (r) { return E.dmy(r.date); } }, { h: 'Subjects', f: function (r) { return r.subs.join(', '); } }, { h: '', raw: 1, c: 'noprint', f: function (r) { return '<button data-act="ex-open" data-id="' + r.id + '">Marks</button><button data-act="ex-del" data-id="' + r.id + '">✕</button>'; } }], d.exams.slice().reverse(), { empty: 'Create your first exam (e.g. ' + (uni ? 'Mid-Sem Sem 1' : 'Half Yearly') + ')' });
    if (!d.exams.length) return h + '<p class="muted">Create an exam first.</p>';
    var ex = d.exams.filter(function (e) { return e.id === S.exId; })[0] || d.exams[d.exams.length - 1]; S.exId = ex.id;
    var sec = S.exSec || '', top = '<div class="bar2">' + exSel('ex_sel') + '<select id="ex_sec">' + E.opts(d.sections, sec, uni ? 'All semesters' : 'All sections') + '</select></div>';
    if (sub === 'mk') {
      var list = classStudents(ex, sec), mm = d.marks[ex.id] || {};
      return h + top + '<p class="muted">Enter marks (type <b>AB</b> for absent). Max marks: ' + ex.subs.map(function (n) { return esc(n) + ' ' + E.subDef(n).max; }).join(' · ') + '</p><div class="tw"><table><thead><tr><th>Roll</th><th>Name</th>' + ex.subs.map(function (n) { return '<th class="r">' + esc(n) + '</th>'; }).join('') + '</tr></thead><tbody>' + (list.map(function (s) { return '<tr><td>' + esc(s.roll) + '</td><td>' + esc(s.name) + '</td>' + ex.subs.map(function (n, j) { return '<td><input class="pn mk" data-s="' + s.id + '" data-n="' + j + '" value="' + esc((mm[s.id] || {})[n] == null ? '' : mm[s.id][n]) + '"></td>'; }).join('') + '</tr>'; }).join('') || '<tr><td colspan="9" class="muted">No students in this ' + (uni ? 'programme' : 'class') + '</td></tr>') + '</tbody></table></div><div class="bar2"><button class="pri" data-act="mk-save">💾 Save marks</button></div>';
    }
    var rk = E.ranked(ex, sec); S.resRows = rk;
    if (sub === 'res') return h + top + '<div class="bar2"><button data-act="res-csv">⬇ CSV</button><button data-act="res-print">🖨 Print result sheet</button><button data-act="res-msg" class="pri">WhatsApp results →</button></div>' + E.table('res', [{ h: 'Rank', f: function (r) { return r.rank || '-'; } }, { h: 'Roll', f: function (r) { return r.s.roll; } }, { h: 'Name', f: function (r) { return r.s.name; } }, { h: 'Total', c: 'r', f: function (r) { return r.r.any ? r.r.tot + '/' + r.r.mx : '-'; } }, { h: '%', c: 'r', f: function (r) { return r.r.any ? r.r.pct : '-'; } }, { h: uni ? 'SGPA' : 'Grade', c: 'r', f: function (r) { return r.r.any ? (uni ? r.r.sgpa : r.r.grade) : '-'; } }, { h: 'Result', raw: 1, f: function (r) { return r.r.any ? '<span class="tg ' + (r.r.pass ? 'Active' : 'Rejected') + '">' + (r.r.pass ? 'PASS' : 'FAIL') + '</span>' : '-'; } }], rk, { per: 100 });
    return h + top + '<div class="bar2"><button class="pri" data-act="rc-all">🖨 Print all (' + rk.length + ')</button><span class="muted">Or print one student:</span></div>' + E.table('rcs', [{ h: 'Roll', f: function (r) { return r.s.roll; } }, { h: 'Name', f: function (r) { return r.s.name; } }, { h: '', raw: 1, c: 'noprint', f: function (r) { return '<button data-act="rc-one" data-id="' + r.s.id + '">Print</button>'; } }], rk, { per: 100 });
  };
  V.openEx = function () {
    var d = D();
    E.modal('Create exam', '<div class="fg">' + E.field({ k: 'name', l: 'Exam name', ph: uni ? 'Mid-Sem / End-Sem' : 'Half Yearly' }, '') + E.field({ k: 'cls', l: uni ? 'Programme' : 'Class', t: 'select', o: d.classes }, '') + E.field({ k: 'date', l: 'Date', t: 'date' }, E.today()) + '</div><p><b>Subjects</b></p><div class="chips">' + d.subjects.map(function (s, i) { return '<label class="ck"><input type="checkbox" class="exs" value="' + esc(s.n) + '" checked> ' + esc(s.n) + ' (' + s.max + ')</label>'; }).join('') + '</div>', '<button class="pri" data-act="ex-save">Create</button><button data-act="mclose">Cancel</button>');
  };
  E.reportCard = function (ex, row) {
    var s = row.s, r = row.r, d = D(), ap = E.attPct(s.id, s.cls);
    return E.head() + '<h3 class="c" style="margin:4px 0">' + (uni ? 'STATEMENT OF MARKS' : 'REPORT CARD') + ' — ' + esc(ex.name) + ' (' + esc(d.meta.session) + ')</h3><table><tr><td>Name: <b>' + esc(s.name) + '</b></td><td>Adm no: ' + esc(s.adm) + (uni && s.enroll ? ' · Enrol: ' + esc(s.enroll) : '') + '</td></tr><tr><td>Father: ' + esc(s.father) + '</td><td>' + (uni ? 'Programme / Sem: ' : 'Class / Sec: ') + esc(s.cls) + ' ' + esc(s.sec || '') + ' · Roll: ' + esc(s.roll) + '</td></tr></table>' +
      '<table><tr><th>Subject</th><th class="r">Max</th>' + (uni ? '<th class="r">Credits</th>' : '') + '<th class="r">Obtained</th><th class="r">Grade</th></tr>' + r.rows.map(function (x) { return '<tr><td>' + esc(x.n) + '</td><td class="r">' + x.max + '</td>' + (uni ? '<td class="r">' + x.cr + '</td>' : '') + '<td class="r">' + x.o + '</td><td class="r">' + x.g + '</td></tr>'; }).join('') + '<tr><th>Total</th><th class="r">' + r.mx + '</th>' + (uni ? '<th></th>' : '') + '<th class="r">' + r.tot + '</th><th class="r">' + (uni ? '' : r.grade) + '</th></tr></table>' +
      '<p><b>Percentage: ' + r.pct + '%</b> ' + (uni ? '· <b>SGPA: ' + r.sgpa + '</b> ' : '· Grade: <b>' + r.grade + '</b> ') + (row.rank ? '· Rank: <b>' + row.rank + '</b> ' : '') + '· Result: <b>' + (r.pass ? 'PASS' : 'FAIL / INCOMPLETE') + '</b>' + (ap != null ? ' · Attendance: ' + ap + '%' : '') + '</p><div class="sig"><span>Class teacher</span><span>Parent</span><span>' + (uni ? 'Controller of Exams' : 'Principal') + '</span></div>';
  };

  /* ---------- WhatsApp messages ---------- */
  V.msg = function () {
    var d = D(), m = S.msg = S.msg || { kind: 'due', cls: '', date: E.today(), text: '' };
    var rows = [];
    if (m.kind === 'due') rows = E.active().filter(function (s) { return (!m.cls || s.cls === m.cls) && E.dueOf(s) > 0; }).map(function (s) { return { s: s, t: E.fill(d.tpl.due, s) }; });
    else if (m.kind === 'absent') { var ids = {}; Object.keys(d.att).forEach(function (k) { var p = k.split('|'); if (p[0] === m.date && (!m.cls || p[1] === m.cls)) d.att[k].a.forEach(function (i) { ids[i] = 1; }); }); rows = Object.keys(ids).map(E.stu).filter(Boolean).map(function (s) { return { s: s, t: E.fill(d.tpl.absent, s, { date: m.date }) }; }); }
    else if (m.kind === 'result') { var ex = d.exams.filter(function (e) { return e.id === m.exam; })[0] || d.exams[d.exams.length - 1]; if (ex) { m.exam = ex.id; rows = E.ranked(ex, '').filter(function (x) { return x.r.any && (!m.cls || x.s.cls === m.cls); }).map(function (x) { return { s: x.s, t: E.fill(d.tpl.result, x.s, { exam: ex.name, result: x.r.tot + '/' + x.r.mx + ' (' + x.r.pct + '%)' + (uni ? ', SGPA ' + x.r.sgpa : ', Grade ' + x.r.grade) + (x.rank ? ', Rank ' + x.rank : '') + ', ' + (x.r.pass ? 'PASS' : 'FAIL') }) }; }); } }
    else rows = E.active().filter(function (s) { return !m.cls || s.cls === m.cls; }).map(function (s) { return { s: s, t: E.fill(d.tpl.notice, s, { text: m.text || '...' }) }; });
    S.msgRows = rows;
    var sent = d.msgLog[m.kind + '|' + (m.kind === 'absent' ? m.date : m.kind === 'result' ? m.exam : E.today())] || {};
    return '<div class="bar2"><select id="m_kind">' + [['due', 'Fee due reminder'], ['absent', 'Absent today / on date'], ['result', 'Exam result'], ['notice', 'Notice / custom message']].map(function (k) { return '<option value="' + k[0] + '"' + (m.kind === k[0] ? ' selected' : '') + '>' + k[1] + '</option>'; }).join('') + '</select><select id="m_cls">' + E.opts(d.classes, m.cls, uni ? 'All programmes' : 'All classes') + '</select>' +
      (m.kind === 'absent' ? '<input type="date" id="m_date" value="' + m.date + '">' : '') + (m.kind === 'result' ? '<select id="m_exam">' + d.exams.map(function (e) { return '<option value="' + e.id + '"' + (m.exam === e.id ? ' selected' : '') + '>' + esc(e.name + ' — ' + e.cls) + '</option>'; }).join('') + '</select>' : '') + '</div>' +
      (m.kind === 'notice' ? '<div class="bar2"><input id="m_text" style="flex:1;min-width:260px" placeholder="Type the notice, e.g. School closed on Monday for holiday" value="' + esc(m.text) + '"></div>' : '') +
      '<div class="bar2"><b>' + rows.length + ' parents</b><button class="pri" data-act="msg-next">▶ Open next unsent in WhatsApp</button><span class="muted">WhatsApp opens one chat at a time (no bulk spam). Click Send inside WhatsApp, then come back and press Next.</span></div>' +
      E.table('msg', [{ h: 'Student', f: function (r) { return r.s.name + ' (' + r.s.cls + ')'; } }, { h: 'Mobile', f: function (r) { return r.s.phone || 'no number'; } }, { h: 'Message', f: function (r) { return r.t; } }, { h: '', raw: 1, c: 'noprint', f: function (r) { return r.s.phone ? '<button class="' + (sent[r.s.id] ? '' : 'pri') + '" data-act="msg-one" data-id="' + r.s.id + '">' + (sent[r.s.id] ? '✔ Sent · again' : 'Send ▶') + '</button>' : '<span class="muted">add mobile</span>'; } }], rows, { per: 50, empty: 'Nobody to message for this selection' });
  };
})();
