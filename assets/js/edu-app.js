/* SevaSphere School / University Record - controller */
(function () {
  var E = window.EDU, C = E.C, $ = E.$, esc = E.esc, money = E.money, V = E.V, S = E.S, uni = C.mode === 'uni';
  var NAV = [['dash', '📊', 'Dashboard'], ['adm', '📝', 'Admission'], ['stu', '🎓', uni ? 'Students master' : 'Students master'], ['att', '✅', 'Daily attendance'], ['staff', '👩‍🏫', uni ? 'Faculty & staff' : 'Teachers & staff'], ['fee', '💰', 'Fees collection'], ['exp', '🧾', 'Expenses'], ['exam', '📚', 'Examinations'], ['msg', '💬', 'WhatsApp to parents'], ['set', '⚙️', 'Settings & backup']];
  function D() { return E.D; }
  E.render = function () {
    var nav = $('nav'); nav.innerHTML = NAV.map(function (n) { return '<button data-act="go" data-t="' + n[0] + '" class="' + (S.tab === n[0] ? 'on' : '') + '"><i>' + n[1] + '</i><span>' + n[2] + '</span></button>'; }).join('');
    $('ttl').textContent = NAV.filter(function (n) { return n[0] === S.tab; })[0][2];
    var y = $('main').scrollTop; $('main').innerHTML = V[S.tab](); $('main').scrollTop = y;
    $('inst').textContent = D().meta.name + ' · ' + D().meta.session;
    var pm = document.querySelector('.pn'); void pm;
  };
  function keep(id) { var e = $(id); if (e) { var p = e.selectionStart; E.render(); var n = $(id); if (n) { n.focus(); try { n.setSelectionRange(p, p); } catch (x) { } } } }
  function sel(name, key) { return E.S.q[key] = $(name).value; }

  /* ---------- input events ---------- */
  document.addEventListener('input', function (e) {
    var id = e.target.id;
    var qm = { q_adm: 'adm', q_stu: 'stu', q_stf: 'stf', q_rcp: 'rcp' };
    if (qm[id]) { S.q[qm[id]] = e.target.value; S.pg[qm[id]] = 0; keep(id); return; }
    if (id === 'm_text') { S.msg.text = e.target.value; keep(id); return; }
    if (e.target.classList.contains('pn') && /^pay_/.test(id)) { var t = 0; document.querySelectorAll('[id^=pay_]').forEach(function (x) { t += E.num(x.value); }); var pt = $('payTot'); if (pt) pt.textContent = money(t); }
  });
  document.addEventListener('change', function (e) {
    var id = e.target.id, v = e.target.value;
    if (id === 's_stuC') { S.q.stuC = v; S.pg.stu = 0; E.render(); }
    else if (id === 's_stuS') { S.q.stuS = v; S.pg.stu = 0; E.render(); }
    else if (id === 's_stuT') { S.q.stuT = v; S.pg.stu = 0; E.render(); }
    else if (id === 'a_date') { S.att.date = v; S.attDraft = null; E.render(); }
    else if (id === 'a_mon') { S.att.mon = v; E.render(); }
    else if (id === 'a_cls') { S.att.cls = v; S.attDraft = null; E.render(); }
    else if (id === 'a_sec') { S.att.sec = v; S.attDraft = null; E.render(); }
    else if (id === 'sa_date') { S.satDate = v; S.satDraft = null; E.render(); }
    else if (id === 'sal_mon') { S.salMon = v; E.render(); }
    else if (id === 'rc_from') { S.rf = v; E.render(); } else if (id === 'rc_to') { S.rt = v; E.render(); }
    else if (id === 's_dueC') { S.q.dueC = v; E.render(); }
    else if (id === 'exp_mon') { S.expMon = v; E.render(); } else if (id === 's_expC') { S.q.expC = v; E.render(); }
    else if (id === 'ex_sel') { S.exId = v; E.render(); } else if (id === 'ex_sec') { S.exSec = v; E.render(); }
    else if (id === 'm_kind') { S.msg.kind = v; E.render(); } else if (id === 'm_cls') { S.msg.cls = v; E.render(); } else if (id === 'm_date') { S.msg.date = v; E.render(); } else if (id === 'm_exam') { S.msg.exam = v; E.render(); }
    else if (id === 'stuFile' && e.target.files[0]) { var r = new FileReader(); r.onload = function () { V.imp(r.result); }; r.readAsText(e.target.files[0]); e.target.value = ''; }
    else if (id === 'rsFile' && e.target.files[0]) { var r2 = new FileReader(); r2.onload = function () { try { var x = JSON.parse(r2.result); if (x.students && x.meta) { E.D = x; E.save(); E.load(); E.render(); E.toast('Backup restored'); } else E.toast('Not a valid backup', 1); } catch (er) { E.toast('Not a valid backup', 1); } }; r2.readAsText(e.target.files[0]); e.target.value = ''; }
    else if (e.target.classList.contains('mk')) { var ex = D().exams.filter(function (x) { return x.id === S.exId; })[0], sid = e.target.dataset.s, sub = ex.subs[+e.target.dataset.n], val = v.trim().toUpperCase() === 'AB' ? 'AB' : v.trim(), mx = E.subDef(sub).max; if (val !== 'AB' && val !== '' && (isNaN(val) || +val > mx || +val < 0)) { E.toast('Marks must be 0 to ' + mx + ' or AB', 1); e.target.value = ''; return; } e.target.value = val; D().marks[ex.id] = D().marks[ex.id] || {}; (D().marks[ex.id][sid] = D().marks[ex.id][sid] || {})[sub] = val; S.mkDirty = 1; }
  });

  /* ---------- actions ---------- */
  function goFee(id) { S.tab = 'fee'; S.sub.fee = 'col'; S.feeStu = id; E.render(); }
  var A = {
    mclose: function () { E.closeModal(); },
    go: function (b) { S.tab = b.dataset.t; E.render(); },
    sub: function (b) { S.sub[b.dataset.k] = b.dataset.v; E.render(); },
    pg: function (b) { S.pg[b.dataset.n] = (S.pg[b.dataset.n] || 0) + (+b.dataset.d); E.render(); },
    /* admission */
    'enq-new': function () { var sp = [{ k: 'name', l: 'Student name' }, { k: 'father', l: 'Father / Guardian' }, { k: 'phone', l: 'Parent mobile (WhatsApp)', t: 'tel' }, { k: 'cls', l: uni ? 'Programme applied' : 'Class applied', t: 'select', o: D().classes }, { k: 'date', l: 'Date', t: 'date', d: E.today() }, { k: 'note', l: 'Note', w: 2 }]; S.enqSpec = sp; E.modal('New admission enquiry', E.form(sp, {}), '<button class="pri" data-act="enq-save">Save</button><button data-act="mclose">Cancel</button>'); },
    'enq-save': function () { var o = E.read(S.enqSpec); if (!o.name) { E.toast('Enter student name', 1); return; } o.id = E.uid(); o.status = 'Enquiry'; D().enq.push(o); E.save(); E.closeModal(); E.render(); },
    'enq-admit': function (b) { var q = D().enq.filter(function (x) { return x.id === b.dataset.id; })[0]; V.openStu(null, { name: q.name, father: q.father, phone: q.phone, cls: q.cls, enq: q.id }); },
    'enq-rej': function (b) { D().enq.forEach(function (x) { if (x.id === b.dataset.id) x.status = 'Rejected'; }); E.save(); E.render(); },
    'enq-del': function (b) { if (confirm('Delete this enquiry?')) { D().enq = D().enq.filter(function (x) { return x.id !== b.dataset.id; }); E.save(); E.render(); } },
    'adm-blank': function () {
      var l = function (t) { return '<tr><td style="width:30%">' + t + '</td><td style="height:26px"></td></tr>'; };
      E.printHtml('Admission form', E.head() + '<h3 class="c">ADMISSION FORM — Session ' + esc(D().meta.session) + '</h3><table>' + ['Student name', 'Father name', 'Mother name', 'Date of birth', 'Gender / Category', uni ? 'Programme / Semester applied' : 'Class applied', 'Parent WhatsApp no', 'Previous ' + (uni ? 'qualification & marks' : 'school & class'), 'Address', 'Aadhaar (last 4 digits)'].map(l).join('') + '</table><p class="sm">Documents attached: ☐ Photo ☐ Birth / ID proof ☐ Previous marksheet ☐ Transfer certificate</p><div class="sig"><span>Parent signature</span><span>Principal / Registrar</span></div>');
    },
    /* students */
    'stu-new': function () { V.openStu(); },
    'stu-edit': function (b) { V.openStu(b.dataset.id); },
    'stu-save': function (b) {
      var o = E.read(stuSpecG()), d = D(); if (!o.name || !o.adm) { E.toast('Enter admission no and student name', 1); return; }
      if (d.students.some(function (s) { return s.adm === o.adm && s.id !== b.dataset.id; })) { E.toast('This admission number already exists', 1); return; }
      if (b.dataset.id) { Object.assign(E.stu(b.dataset.id), o); } else { o.id = E.uid(); o.status = 'Active'; d.students.push(o); d.seq.adm++; if (b.dataset.enq) d.enq.forEach(function (x) { if (x.id === b.dataset.enq) x.status = 'Admitted'; }); }
      E.save(); E.closeModal(); E.toast('Student saved'); E.render();
    },
    'stu-del': function (b) { var s = E.stu(b.dataset.id); if (confirm('Mark ' + s.name + ' as LEFT? (Records are kept. Use Edit to restore.)')) { s.status = 'Left'; E.save(); E.render(); } },
    'stu-fee': function (b) { goFee(b.dataset.id); },
    'stu-id': function (b) { var s = E.stu(b.dataset.id), m = D().meta; E.printHtml('ID card', '<div style="width:86mm;border:2px solid #000;border-radius:8px;padding:8px"><div class="hd"><b>' + esc(m.name) + '</b><div class="sm">' + esc(m.addr) + '</div></div><p><b>' + esc(s.name) + '</b></p><p class="sm">' + (uni ? 'Programme' : 'Class') + ': ' + esc(s.cls) + ' ' + esc(s.sec || '') + ' · Roll ' + esc(s.roll) + '<br>Adm no: ' + esc(s.adm) + '<br>Father: ' + esc(s.father) + '<br>Mobile: ' + esc(s.phone) + '<br>DOB: ' + E.dmy(s.dob) + '</p><p class="sm" style="text-align:right">Session ' + esc(m.session) + '</p></div>'); },
    'stu-imp': function () { $('stuFile').click(); },
    'stu-sample': function () { E.dl('students-sample.csv', E.csv([['name', 'father', 'mother', 'phone', uni ? 'programme' : 'class', uni ? 'semester' : 'section', 'roll', 'dob', 'gender', 'category', 'address'], ['Amit Kumar', 'Rajesh Kumar', 'Sunita', '9876543210', D().classes[0], D().sections[0], '1', '2012-05-14', 'Male', 'General', 'Rohtak']]), 'text/csv'); },
    'stu-exp': function () { E.dl('students.csv', E.csv([['Adm no', 'Roll', 'Name', 'Father', 'Mother', 'Mobile', uni ? 'Programme' : 'Class', uni ? 'Semester' : 'Section', 'DOB', 'Gender', 'Category', 'Address', 'Status', 'Due']].concat((S.stuRows || []).map(function (s) { return [s.adm, s.roll, s.name, s.father, s.mother, s.phone, s.cls, s.sec, s.dob, s.gender, s.cat, s.addr, s.status, E.dueOf(s)]; }))), 'text/csv'); },
    'stu-print': function () { E.printHtml('Student list', E.head() + '<h3 class="c">Student list</h3><table><tr><th>Adm</th><th>Roll</th><th>Name</th><th>Father</th><th>' + (uni ? 'Programme' : 'Class') + '</th><th>Mobile</th></tr>' + (S.stuRows || []).map(function (s) { return '<tr><td>' + esc(s.adm) + '</td><td>' + esc(s.roll) + '</td><td>' + esc(s.name) + '</td><td>' + esc(s.father) + '</td><td>' + esc(s.cls + ' ' + (s.sec || '')) + '</td><td>' + esc(s.phone) + '</td></tr>'; }).join('') + '</table>'); },
    'stu-promote': function () { var d = D(); E.modal(uni ? 'Move students to next semester' : 'Promote students', '<div class="fg">' + E.field({ k: 'fc', l: 'From ' + (uni ? 'programme' : 'class'), t: 'select', o: d.classes }, '') + E.field({ k: 'fs', l: 'From ' + (uni ? 'semester' : 'section'), t: 'select', o: [''].concat(d.sections) }, '') + E.field({ k: 'tc', l: 'To ' + (uni ? 'programme' : 'class'), t: 'select', o: d.classes }, '') + E.field({ k: 'ts', l: 'To ' + (uni ? 'semester' : 'section'), t: 'select', o: [''].concat(d.sections) }, '') + '</div><p class="muted">All active students of the “from” selection move to the “to” selection. Fee dues stay with the student.</p>', '<button class="pri" data-act="stu-promo-go">Move students</button><button data-act="mclose">Cancel</button>'); },
    'stu-promo-go': function () { var fc = $('f_fc').value, fs = $('f_fs').value, tc = $('f_tc').value, ts = $('f_ts').value, n = 0; D().students.forEach(function (s) { if (s.status !== 'Left' && s.cls === fc && (!fs || s.sec === fs)) { s.cls = tc; if (ts || fs) s.sec = ts; n++; } }); E.save(); E.closeModal(); E.toast(n + ' students moved'); E.render(); },
    /* attendance */
    'att-set': function (b) { S.attDraft.m[b.dataset.id] = b.dataset.v; E.render(); },
    'att-all': function () { Object.keys(S.attDraft.m).forEach(function (k) { S.attDraft.m[k] = 'P'; }); E.render(); },
    'att-save': function () { var m = S.attDraft.m, rec = { a: [], l: [] }; Object.keys(m).forEach(function (k) { if (m[k] === 'A') rec.a.push(k); else if (m[k] === 'L') rec.l.push(k); }); D().att[S.attDraft.key] = rec; E.save(); E.toast('Attendance saved: ' + rec.a.length + ' absent'); E.render(); },
    'att-msg': function () { S.tab = 'msg'; S.msg = { kind: 'absent', cls: S.att.cls, date: S.att.date, text: '' }; E.render(); },
    'att-csv': function () { E.dl('attendance.csv', E.csv([['Roll', 'Name', 'Present', 'Absent', 'Leave', '%']].concat((S.attRows || []).map(function (r) { return [r.s.roll, r.s.name, r.pr, r.ab, r.lv, r.pc]; }))), 'text/csv'); },
    'att-print': function () { E.printHtml('Attendance', E.head() + '<h3 class="c">Attendance ' + esc(S.att.mon || '') + ' — ' + esc(S.att.cls) + '</h3><table><tr><th>Roll</th><th>Name</th><th>P</th><th>A</th><th>L</th><th>%</th></tr>' + (S.attRows || []).map(function (r) { return '<tr><td>' + esc(r.s.roll) + '</td><td>' + esc(r.s.name) + '</td><td>' + r.pr + '</td><td>' + r.ab + '</td><td>' + r.lv + '</td><td>' + r.pc + '</td></tr>'; }).join('') + '</table>'); },
    /* staff */
    'stf-new': function () { V.openStf(); },
    'stf-edit': function (b) { V.openStf(b.dataset.id); },
    'stf-save': function (b) { var o = E.read(stfSpecG()); if (!o.name) { E.toast('Enter name', 1); return; } if (b.dataset.id) Object.assign(D().staff.filter(function (x) { return x.id === b.dataset.id; })[0], o); else { o.id = E.uid(); D().staff.push(o); D().seq.stf++; } E.save(); E.closeModal(); E.render(); },
    'stf-del': function (b) { if (confirm('Delete this staff record?')) { D().staff = D().staff.filter(function (x) { return x.id !== b.dataset.id; }); E.save(); E.render(); } },
    'stf-exp': function () { E.dl('staff.csv', E.csv([['Code', 'Name', 'Role', 'Dept', 'Mobile', 'Qualification', 'DOJ', 'Salary', 'Status']].concat(D().staff.map(function (s) { return [s.code, s.name, s.role, s.dept, s.phone, s.qual, s.doj, s.salary, s.status]; }))), 'text/csv'); },
    'stf-print': function () { E.printHtml('Staff master roll', E.head() + '<h3 class="c">Staff master roll</h3><table><tr><th>Code</th><th>Name</th><th>Role</th><th>Dept</th><th>Mobile</th><th>DOJ</th><th>Salary</th></tr>' + D().staff.map(function (s) { return '<tr><td>' + esc(s.code) + '</td><td>' + esc(s.name) + '</td><td>' + esc(s.role) + '</td><td>' + esc(s.dept) + '</td><td>' + esc(s.phone) + '</td><td>' + E.dmy(s.doj) + '</td><td class="r">' + s.salary + '</td></tr>'; }).join('') + '</table>'); },
    'sat-set': function (b) { S.satDraft.m[b.dataset.id] = b.dataset.v; E.render(); },
    'sat-all': function () { Object.keys(S.satDraft.m).forEach(function (k) { S.satDraft.m[k] = 'P'; }); E.render(); },
    'sat-save': function () { var m = S.satDraft.m, rec = { a: [], l: [] }; Object.keys(m).forEach(function (k) { if (m[k] === 'A') rec.a.push(k); else if (m[k] === 'L') rec.l.push(k); }); D().satt[S.satDraft.date] = rec; E.save(); E.toast('Staff attendance saved'); E.render(); },
    'sal-pay': function (b) { var r = S.salRows.filter(function (x) { return x.s.id === b.dataset.id; })[0], d = D(), mon = S.salMon || E.today().slice(0, 7); if (!confirm('Pay ' + money(r.pay) + ' to ' + r.s.name + ' for ' + mon + '?')) return; d.salary.push({ id: E.uid(), stf: r.s.id, mon: mon, amt: r.pay, cut: r.cut, date: E.today() }); d.exp.push({ id: E.uid(), date: E.today(), cat: 'Salary', desc: 'Salary ' + r.s.name + ' ' + mon, vendor: r.s.name, amt: r.pay, mode: 'Bank', src: 'salary' }); E.save(); E.render(); },
    'sal-slip': function (b) { var s = D().staff.filter(function (x) { return x.id === b.dataset.id; })[0], mon = S.salMon || E.today().slice(0, 7), p = D().salary.filter(function (x) { return x.stf === s.id && x.mon === mon; })[0]; E.printHtml('Salary slip', E.head() + '<h3 class="c">SALARY SLIP — ' + esc(mon) + '</h3><table><tr><td>Name: <b>' + esc(s.name) + '</b> (' + esc(s.code) + ')</td><td>' + esc(s.role) + ' ' + esc(s.dept) + '</td></tr><tr><td>Basic salary</td><td class="r">' + money(s.salary) + '</td></tr><tr><td>Absence deduction</td><td class="r">' + money(p.cut) + '</td></tr><tr><th>Net paid</th><th class="r">' + money(p.amt) + '</th></tr></table><p>Rupees ' + E.words(p.amt) + ' only · Paid on ' + E.dmy(p.date) + '</p><div class="sig"><span>Employee</span><span>Authorised sign</span></div>'); },
    /* fees */
    'fee-pick': function () { var s = E.findStu($('fee_q').value); if (!s) { E.toast('Student not found. Pick from the list.', 1); return; } S.feeStu = s.id; E.render(); },
    'fee-go': function () {
      var s = E.stu(S.feeStu), hs = E.heads(s), items = [];
      hs.forEach(function (o, i) { var a = E.num($('pay_' + i) && $('pay_' + i).value); if (a > 0) items.push({ head: o.head, amt: a }); });
      var oth = E.num($('f_oth').value); if (oth > 0) items.push({ head: 'Other: ' + ($('f_othl').value.trim() || 'misc'), amt: oth });
      if (!items.length) { E.toast('Enter an amount to collect', 1); return; }
      var d = D(), r = { id: E.uid(), no: d.seq.rcpt++, date: $('f_date').value || E.today(), stu: s.id, items: items, total: items.reduce(function (a, i) { return a + i.amt; }, 0), mode: $('f_mode').value, ref: $('f_ref').value.trim(), rem: $('f_rem').value.trim() };
      d.fees.push(r); E.save(); E.toast('Receipt #' + r.no + ' saved'); E.printHtml('Receipt ' + r.no, E.receiptHtml(r)); E.render();
    },
    'fee-wa': function () { var s = E.stu(S.feeStu); if (!s.phone) { E.toast('No parent mobile in student record', 1); return; } window.open(E.wa(s.phone, E.fill(D().tpl.due, s)), '_blank'); },
    'str-save': function () { var d = D(); d.classes.forEach(function (c, i) { d.feeStruct[c] = d.feeStruct[c] || {}; d.feeHeads.forEach(function (h, j) { d.feeStruct[c][h] = E.num($('fs_' + i + '_' + j).value); }); }); E.save(); E.toast('Fee structure saved'); },
    'rcp-print1': function (b) { E.printHtml('Receipt', E.receiptHtml(D().fees.filter(function (x) { return x.id === b.dataset.id; })[0])); },
    'rcp-void': function (b) { if (confirm('Cancel this receipt? Dues will come back.')) { D().fees.forEach(function (x) { if (x.id === b.dataset.id) x.void = 1; }); E.save(); E.render(); } },
    'rcp-csv': function () { E.dl('receipts.csv', E.csv([['No', 'Date', 'Student', 'Heads', 'Mode', 'Amount', 'Status']].concat((S.rcpRows || []).map(function (r) { return [r.no, r.date, E.sname(r.stu), r.items.map(function (i) { return i.head + ':' + i.amt; }).join('; '), r.mode, r.total, r.void ? 'Cancelled' : 'OK']; }))), 'text/csv'); },
    'rcp-print': function () { var t = 0; E.printHtml('Fee collection', E.head() + '<h3 class="c">Fee collection ' + E.dmy(S.rf || '') + ' to ' + E.dmy(S.rt || E.today()) + '</h3><table><tr><th>No</th><th>Date</th><th>Student</th><th>Mode</th><th>Amount</th></tr>' + (S.rcpRows || []).filter(function (r) { return !r.void; }).map(function (r) { t += r.total; return '<tr><td>' + r.no + '</td><td>' + E.dmy(r.date) + '</td><td>' + esc(E.sname(r.stu)) + '</td><td>' + esc(r.mode) + '</td><td class="r">' + r.total + '</td></tr>'; }).join('') + '<tr><th colspan="4" class="r">Total</th><th class="r">' + t + '</th></tr></table>'); },
    'due-csv': function () { E.dl('fee-dues.csv', E.csv([['Adm', 'Name', 'Father', 'Mobile', 'Class', 'Paid', 'Due']].concat((S.dueRows || []).map(function (r) { return [r.s.adm, r.s.name, r.s.father, r.s.phone, r.s.cls + ' ' + (r.s.sec || ''), r.paid, r.due]; }))), 'text/csv'); },
    'due-print': function () { E.printHtml('Fee dues', E.head() + '<h3 class="c">Fee dues list</h3><table><tr><th>Adm</th><th>Name</th><th>Father</th><th>Mobile</th><th>Class</th><th>Due</th></tr>' + (S.dueRows || []).map(function (r) { return '<tr><td>' + esc(r.s.adm) + '</td><td>' + esc(r.s.name) + '</td><td>' + esc(r.s.father) + '</td><td>' + esc(r.s.phone) + '</td><td>' + esc(r.s.cls + ' ' + (r.s.sec || '')) + '</td><td class="r">' + r.due + '</td></tr>'; }).join('') + '</table>'); },
    'due-msg': function () { S.tab = 'msg'; S.msg = { kind: 'due', cls: S.q.dueC || '', date: E.today(), text: '' }; E.render(); },
    /* expenses */
    'exp-new': function () { V.openExp(); },
    'exp-save': function () { var o = E.read(E.expSpec); if (!(o.amt > 0)) { E.toast('Enter amount', 1); return; } o.id = E.uid(); D().exp.push(o); E.save(); E.closeModal(); E.render(); },
    'exp-del': function (b) { if (confirm('Delete this expense?')) { D().exp = D().exp.filter(function (x) { return x.id !== b.dataset.id; }); E.save(); E.render(); } },
    'exp-csv': function () { E.dl('expenses.csv', E.csv([['Date', 'Category', 'Details', 'Paid to', 'Mode', 'Amount']].concat((S.expRows || []).map(function (x) { return [x.date, x.cat, x.desc, x.vendor, x.mode, x.amt]; }))), 'text/csv'); },
    'exp-print': function () { var t = 0; E.printHtml('Expenses', E.head() + '<h3 class="c">Expenses ' + esc(S.expMon || '') + '</h3><table><tr><th>Date</th><th>Category</th><th>Details</th><th>Paid to</th><th>Amount</th></tr>' + (S.expRows || []).map(function (x) { t += x.amt; return '<tr><td>' + E.dmy(x.date) + '</td><td>' + esc(x.cat) + '</td><td>' + esc(x.desc) + '</td><td>' + esc(x.vendor) + '</td><td class="r">' + x.amt + '</td></tr>'; }).join('') + '<tr><th colspan="4" class="r">Total</th><th class="r">' + t + '</th></tr></table>'); },
    /* exams */
    'ex-new': function () { V.openEx(); },
    'ex-save': function () { var n = $('f_name').value.trim(), subs = [].map.call(document.querySelectorAll('.exs:checked'), function (c) { return c.value; }); if (!n || !subs.length) { E.toast('Enter exam name and choose subjects', 1); return; } var ex = { id: E.uid(), name: n, cls: $('f_cls').value, date: $('f_date').value, subs: subs }; D().exams.push(ex); S.exId = ex.id; S.sub.ex = 'mk'; E.save(); E.closeModal(); E.render(); },
    'ex-open': function (b) { S.exId = b.dataset.id; S.sub.ex = 'mk'; E.render(); },
    'ex-del': function (b) { if (confirm('Delete this exam and its marks?')) { D().exams = D().exams.filter(function (x) { return x.id !== b.dataset.id; }); delete D().marks[b.dataset.id]; E.save(); E.render(); } },
    'mk-save': function () { E.save(); S.mkDirty = 0; E.toast('Marks saved'); },
    'res-csv': function () { var ex = curEx(); E.dl('result-' + ex.name + '.csv', E.csv([['Rank', 'Roll', 'Name'].concat(ex.subs, ['Total', 'Max', '%', uni ? 'SGPA' : 'Grade', 'Result'])].concat((S.resRows || []).map(function (x) { return [x.rank || '', x.s.roll, x.s.name].concat(x.r.rows.map(function (q) { return q.o; }), [x.r.tot, x.r.mx, x.r.pct, uni ? x.r.sgpa : x.r.grade, x.r.any ? (x.r.pass ? 'PASS' : 'FAIL') : '']); }))), 'text/csv'); },
    'res-print': function () { var ex = curEx(); E.printHtml('Result', E.head() + '<h3 class="c">Result — ' + esc(ex.name) + ' · ' + esc(ex.cls) + '</h3><table><tr><th>Rank</th><th>Roll</th><th>Name</th>' + ex.subs.map(function (n) { return '<th>' + esc(n) + '</th>'; }).join('') + '<th>Total</th><th>%</th><th>' + (uni ? 'SGPA' : 'Grade') + '</th><th>Result</th></tr>' + (S.resRows || []).map(function (x) { return '<tr><td>' + (x.rank || '') + '</td><td>' + esc(x.s.roll) + '</td><td>' + esc(x.s.name) + '</td>' + x.r.rows.map(function (q) { return '<td>' + q.o + '</td>'; }).join('') + '<td>' + x.r.tot + '/' + x.r.mx + '</td><td>' + x.r.pct + '</td><td>' + (uni ? x.r.sgpa : x.r.grade) + '</td><td>' + (x.r.any ? (x.r.pass ? 'PASS' : 'FAIL') : '') + '</td></tr>'; }).join('') + '</table>'); },
    'res-msg': function () { S.tab = 'msg'; S.msg = { kind: 'result', cls: '', exam: S.exId, date: E.today(), text: '' }; E.render(); },
    'rc-one': function (b) { var ex = curEx(), row = (S.resRows || []).filter(function (x) { return x.s.id === b.dataset.id; })[0]; E.printHtml('Report card', E.reportCard(ex, row)); },
    'rc-all': function () { var ex = curEx(); E.printHtml('Report cards', (S.resRows || []).map(function (x) { return '<div class="pb">' + E.reportCard(ex, x) + '</div>'; }).join('')); },
    /* messages */
    'msg-one': function (b) { var r = S.msgRows.filter(function (x) { return x.s.id === b.dataset.id; })[0]; markSent(r.s.id); window.open(E.wa(r.s.phone, r.t), '_blank'); E.render(); },
    'msg-next': function () { var m = S.msg, key = msgKey(), sent = D().msgLog[key] || {}, r = S.msgRows.filter(function (x) { return x.s.phone && !sent[x.s.id]; })[0]; if (!r) { E.toast('All messages in this list are done 🎉'); return; } markSent(r.s.id); window.open(E.wa(r.s.phone, r.t), '_blank'); E.render(); },
    /* settings */
    'set-save': function () {
      var d = D(), g = function (k) { return $('f_' + k).value; }, lines = function (k) { return g(k).split('\n').map(function (x) { return x.trim(); }).filter(Boolean); };
      d.meta = { name: g('name'), addr: g('addr'), phone: g('phone'), session: g('session'), principal: g('principal') };
      d.classes = lines('classes'); d.sections = lines('sections'); d.feeHeads = lines('feeHeads'); d.expCats = lines('expCats'); d.roles = lines('roles');
      d.subjects = lines('subjects').map(function (l) { var p = l.split(','); return { n: p[0].trim(), max: E.num(p[1]) || 100, cr: E.num(p[2]) || 1 }; });
      d.tpl = { due: g('tdue'), absent: g('tabsent'), result: g('tresult'), notice: g('tnotice') };
      E.save(); E.toast('Settings saved'); E.render();
    },
    bk: function () { E.dl(C.key + '-backup-' + E.today() + '.json', JSON.stringify(D()), 'application/json'); },
    rs: function () { $('rsFile').click(); },
    reset: function () { if (confirm('Erase ALL ' + (uni ? 'university' : 'school') + ' records on this browser? Take a backup first!') && prompt('Type ERASE to confirm') === 'ERASE') { E.D = E.fresh(); E.save(); E.render(); } }
  };
  function stuSpecG() { var x = []; document.querySelectorAll('#mdl [id^=f_]').forEach(function (e) { x.push({ k: e.id.slice(2), t: e.type === 'number' ? 'number' : '' }); }); return x; }
  function stfSpecG() { return stuSpecG(); }
  function curEx() { return D().exams.filter(function (x) { return x.id === S.exId; })[0]; }
  function msgKey() { var m = S.msg; return m.kind + '|' + (m.kind === 'absent' ? m.date : m.kind === 'result' ? m.exam : E.today()); }
  function markSent(id) { var k = msgKey(); D().msgLog[k] = D().msgLog[k] || {}; D().msgLog[k][id] = 1; E.save(); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) { if (e.target.id === 'mdl') E.closeModal(); return; }
    var f = A[b.dataset.act]; if (f) { try { f(b); } catch (er) { console.error(er); E.toast('Error: ' + er.message, 1); } }
  });
  $('menuBtn').onclick = function () { $('side').classList.toggle('open'); };
  $('side').addEventListener('click', function () { $('side').classList.remove('open'); });
  addEventListener('beforeunload', function (ev) { if (S.mkDirty) { E.save(); } });

  E.load(); E.render();
})();
