/* SevaSphere School / University Record - views part 1: dashboard, admission, students, attendance, staff, settings */
(function () {
  var E = window.EDU, C = E.C, $ = E.$, esc = E.esc, money = E.money, V = E.V, S = E.S;
  var uni = C.mode === 'uni';
  function D() { return E.D; }
  function clsOpts(sel, all) { return E.opts(D().classes, sel, all); }
  function secOpts(sel, all) { return E.opts(D().sections, sel, all); }

  /* ---------- dashboard ---------- */
  V.dash = function () {
    var d = D(), t = E.today(), mo = t.slice(0, 7), act = E.active();
    var fd = 0, fm = 0, fa = 0; d.fees.forEach(function (r) { if (r.void) return; fa += r.total; if (r.date === t) fd += r.total; if (r.date.slice(0, 7) === mo) fm += r.total; });
    var em = 0; d.exp.forEach(function (x) { if (x.date.slice(0, 7) === mo) em += x.amt; });
    var due = 0; act.forEach(function (s) { due += E.dueOf(s); });
    var ab = 0, mk = 0; Object.keys(d.att).forEach(function (k) { if (k.indexOf(t + '|') === 0) { mk++; ab += d.att[k].a.length; } });
    var sab = d.satt[t] ? d.satt[t].a.length : 0;
    var by = {}; act.forEach(function (s) { by[s.cls] = (by[s.cls] || 0) + 1; });
    var mx = Math.max.apply(null, Object.values(by).concat([1]));
    var recent = d.fees.filter(function (r) { return !r.void; }).slice(-6).reverse();
    return '<div class="cards">' + [['Students', act.length], ['Staff', d.staff.filter(function (s) { return s.status !== 'Left'; }).length], ['Fee today', money(fd)], ['Fee this month', money(fm)], ['Total pending dues', money(due)], ['Expense this month', money(em)], ['Absent today', ab + (mk ? '' : ' (not marked)')], ['Staff absent today', d.satt[t] ? sab : 'not marked']].map(function (c) { return '<div class="card"><small>' + c[0] + '</small><b>' + c[1] + '</b></div>'; }).join('') + '</div>' +
      '<div class="two"><div class="box"><h3>' + (uni ? 'Programme' : 'Class') + '-wise strength</h3>' + (Object.keys(by).map(function (k) { return '<div class="brow"><span>' + esc(k) + '</span><div class="bar"><i style="width:' + by[k] / mx * 100 + '%"></i></div><b>' + by[k] + '</b></div>'; }).join('') || '<p class="muted">Add students to see this.</p>') + '</div>' +
      '<div class="box"><h3>Recent fee receipts</h3>' + (recent.map(function (r) { return '<div class="brow"><span>#' + r.no + ' · ' + esc(E.sname(r.stu)) + '</span><b>' + money(r.total) + '</b></div>'; }).join('') || '<p class="muted">No receipts yet.</p>') + '<p class="note">Net this month (fees − expenses): <b class="' + (fm - em >= 0 ? 'pos' : 'neg') + '">' + money(fm - em) + '</b></p></div></div>' +
      '<div class="box"><h3>Quick start</h3><div class="chips"><button data-act="go" data-t="adm">1. Admission</button><button data-act="go" data-t="stu">2. Students</button><button data-act="go" data-t="fee">3. Fee structure & collection</button><button data-act="go" data-t="att">4. Daily attendance</button><button data-act="go" data-t="msg">5. WhatsApp to parents</button><button data-act="go" data-t="set">Settings & backup</button></div></div>';
  };

  /* ---------- admission / enquiry ---------- */
  var enqSpec = function () { return [{ k: 'name', l: 'Student name' }, { k: 'father', l: 'Father / Guardian' }, { k: 'phone', l: 'Parent mobile (WhatsApp)', t: 'tel' }, { k: 'cls', l: uni ? 'Programme applied' : 'Class applied', t: 'select', o: D().classes }, { k: 'date', l: 'Date', t: 'date', d: E.today() }, { k: 'note', l: 'Note', w: 2 }]; };
  V.adm = function () {
    var d = D(), q = (S.q.adm || '').toLowerCase();
    var rows = d.enq.filter(function (e) { return !q || (e.name + e.father + e.phone + e.cls + e.status).toLowerCase().indexOf(q) > -1; }).slice().reverse();
    return '<div class="bar2"><button class="pri" data-act="enq-new">+ New admission enquiry</button><button data-act="adm-blank">🖨 Blank admission form</button><input id="q_adm" placeholder="Search enquiry" value="' + esc(S.q.adm || '') + '"><span class="muted">Enquiry → Admit → student gets admission number automatically.</span></div>' +
      E.table('adm', [{ h: 'Date', f: function (r) { return E.dmy(r.date); } }, { h: 'Name', f: function (r) { return r.name; } }, { h: 'Father', f: function (r) { return r.father; } }, { h: 'Mobile', f: function (r) { return r.phone; } }, { h: 'Applied for', f: function (r) { return r.cls; } }, { h: 'Status', raw: 1, f: function (r) { return '<span class="tg ' + r.status + '">' + r.status + '</span>'; } },
        { h: '', c: 'noprint', raw: 1, f: function (r) { return (r.status === 'Enquiry' ? '<button class="pri" data-act="enq-admit" data-id="' + r.id + '">Admit</button><button data-act="enq-rej" data-id="' + r.id + '">Reject</button>' : '') + '<button data-act="enq-del" data-id="' + r.id + '">✕</button>'; } }], rows, { empty: 'No enquiries yet' });
  };

  /* ---------- students ---------- */
  var stuSpec = function () {
    var f = [{ k: 'adm', l: uni ? 'Admission / Registration no' : 'Admission no' }, { k: 'roll', l: uni ? 'Roll no' : 'Roll no' }, { k: 'name', l: 'Student name' }, { k: 'father', l: 'Father name' }, { k: 'mother', l: 'Mother name' }, { k: 'phone', l: 'Parent WhatsApp no', t: 'tel' },
      { k: 'cls', l: uni ? 'Programme' : 'Class', t: 'select', o: D().classes }, { k: 'sec', l: uni ? 'Semester / Year' : 'Section', t: 'select', o: D().sections }, { k: 'dob', l: 'Date of birth', t: 'date' }, { k: 'gender', l: 'Gender', t: 'select', o: ['Male', 'Female', 'Other'] },
      { k: 'cat', l: 'Category', t: 'select', o: ['General', 'OBC', 'SC', 'ST', 'EWS', 'Other'] }, { k: 'doa', l: 'Date of admission', t: 'date', d: E.today() }, { k: 'conc', l: 'Fee concession for session (₹)', t: 'number' }];
    if (uni) f.splice(8, 0, { k: 'enroll', l: 'University enrollment no' }, { k: 'dept', l: 'Department' }, { k: 'batch', l: 'Batch (year)', ph: '2026' });
    f.push({ k: 'aadhaar', l: 'Aadhaar (last 4 digits only)', ph: 'xxxx' }, { k: 'addr', l: 'Address', t: 'area', w: 2 });
    return f;
  };
  function nextAdm() { var d = D(), p = C.admPrefix, n = d.seq.adm; while (d.students.some(function (s) { return s.adm === p + n; })) n++; return p + n; }
  V.openStu = function (id, pre) {
    var s = id ? E.stu(id) : Object.assign({ adm: nextAdm(), status: 'Active' }, pre || {});
    E.modal(id ? 'Edit student' : 'Add student / admission', E.form(stuSpec(), s) + '<p class="muted">Class fee structure is set in Fees → Structure.</p>', '<button class="pri" data-act="stu-save" data-id="' + (id || '') + '"' + (pre && pre.enq ? ' data-enq="' + pre.enq + '"' : '') + '>Save</button><button data-act="mclose">Cancel</button>');
  };
  V.stu = function () {
    var d = D(), q = (S.q.stu || '').toLowerCase(), fc = S.q.stuC || '', fs = S.q.stuS || '', fst = S.q.stuT || 'Active';
    var rows = d.students.filter(function (s) { return (!fc || s.cls === fc) && (!fs || s.sec === fs) && (fst === 'All' || (s.status || 'Active') === fst) && (!q || (s.name + s.adm + s.roll + s.father + s.phone + (s.enroll || '')).toLowerCase().indexOf(q) > -1); });
    S.stuRows = rows;
    return '<div class="bar2"><button class="pri" data-act="stu-new">+ Add student</button><input id="q_stu" placeholder="Search name / admission / mobile" value="' + esc(S.q.stu || '') + '"><select id="s_stuC">' + clsOpts(fc, uni ? 'All programmes' : 'All classes') + '</select><select id="s_stuS">' + secOpts(fs, uni ? 'All semesters' : 'All sections') + '</select><select id="s_stuT">' + E.opts(['Active', 'Left', 'All'], fst) + '</select></div>' +
      '<div class="bar2"><button data-act="stu-imp">⬆ Import CSV</button><button data-act="stu-sample">Sample CSV</button><button data-act="stu-exp">⬇ Export CSV</button><button data-act="stu-print">🖨 Print list</button><button data-act="stu-promote">⏭ Promote / change ' + (uni ? 'semester' : 'class') + '</button><input type="file" id="stuFile" accept=".csv" hidden></div>' +
      E.table('stu', [{ h: 'Adm no', f: function (r) { return r.adm; } }, { h: 'Roll', f: function (r) { return r.roll; } }, { h: 'Name', f: function (r) { return r.name; } }, { h: 'Father', f: function (r) { return r.father; } }, { h: uni ? 'Programme' : 'Class', f: function (r) { return r.cls + (r.sec ? ' / ' + r.sec : ''); } }, { h: 'Mobile', f: function (r) { return r.phone; } }, { h: 'Due', c: 'r', f: function (r) { return money(E.dueOf(r)); } },
        { h: '', c: 'noprint', raw: 1, f: function (r) { return '<button data-act="stu-edit" data-id="' + r.id + '">Edit</button><button data-act="stu-fee" data-id="' + r.id + '">Fee</button><button data-act="stu-id" data-id="' + r.id + '">ID</button><button data-act="stu-del" data-id="' + r.id + '">✕</button>'; } }], rows, { empty: 'No students found' });
  };
  function csvStudents(text) {
    var rows = E.parseCsv(text); if (rows.length < 2) { E.toast('CSV has no data rows', 1); return; }
    var h = rows[0].map(function (x) { return x.trim().toLowerCase(); }), n = 0, d = D();
    function col(r, names) { for (var i = 0; i < names.length; i++) { var j = h.indexOf(names[i]); if (j > -1) return (r[j] || '').trim(); } return ''; }
    rows.slice(1).forEach(function (r) {
      var name = col(r, ['name', 'student name']); if (!name) return;
      var cls = col(r, ['class', 'programme', 'course']) || d.classes[0]; if (d.classes.indexOf(cls) < 0) d.classes.push(cls);
      var sec = col(r, ['section', 'semester', 'sem']) || ''; if (sec && d.sections.indexOf(sec) < 0) d.sections.push(sec);
      var adm = col(r, ['adm', 'admission no', 'admission']) || nextAdm();
      d.students.push({ id: E.uid() + n, adm: adm, roll: col(r, ['roll', 'roll no']), name: name, father: col(r, ['father', 'father name']), mother: col(r, ['mother', 'mother name']), phone: col(r, ['phone', 'mobile', 'whatsapp']), cls: cls, sec: sec, dob: col(r, ['dob']), gender: col(r, ['gender']), cat: col(r, ['category']), addr: col(r, ['address']), enroll: col(r, ['enroll', 'enrollment']), dept: col(r, ['department', 'dept']), batch: col(r, ['batch']), conc: E.num(col(r, ['concession'])), doa: E.today(), status: 'Active' });
      d.seq.adm++; n++;
    });
    E.save(); E.toast(n + ' students imported'); E.render();
  }
  V.imp = csvStudents;

  /* ---------- attendance ---------- */
  V.att = function () {
    var sub = E.sub('att', 'mark'), d = D();
    var h = E.tabs('att', [['mark', 'Mark daily roll'], ['rep', 'Monthly report']]);
    var a = S.att = S.att || { date: E.today(), cls: d.classes[0], sec: '' };
    var sel = '<div class="bar2">' + (sub === 'mark' ? '<input type="date" id="a_date" value="' + a.date + '">' : '<input type="month" id="a_mon" value="' + (a.mon || E.today().slice(0, 7)) + '">') + '<select id="a_cls">' + clsOpts(a.cls) + '</select><select id="a_sec">' + secOpts(a.sec, uni ? 'All semesters' : 'All sections') + '</select></div>';
    var list = E.active().filter(function (s) { return s.cls === a.cls && (!a.sec || s.sec === a.sec); }).sort(function (x, y) { return (+x.roll || 0) - (+y.roll || 0) || x.name.localeCompare(y.name); });
    if (sub === 'mark') {
      var key = a.date + '|' + a.cls + '|' + (a.sec || ''), rec = d.att[key];
      var st = S.attDraft && S.attDraft.key === key ? S.attDraft.m : (function () { var m = {}; list.forEach(function (s) { m[s.id] = rec ? (rec.a.indexOf(s.id) > -1 ? 'A' : rec.l.indexOf(s.id) > -1 ? 'L' : 'P') : 'P'; }); return m; })();
      S.attDraft = { key: key, m: st };
      var pc = 0, ac = 0, lc = 0; list.forEach(function (s) { var v = st[s.id] || 'P'; if (v === 'A') ac++; else if (v === 'L') lc++; else pc++; });
      return h + sel + '<div class="bar2"><b>' + list.length + ' students</b><span class="tg Active">Present ' + pc + '</span><span class="tg Rejected">Absent ' + ac + '</span><span class="tg Enquiry">Leave ' + lc + '</span>' + (rec ? '<span class="muted">Already saved for this day</span>' : '') +
        '<span class="sp"></span><button data-act="att-all">All present</button><button class="pri" data-act="att-save">💾 Save attendance</button><button data-act="att-msg">WhatsApp absentees</button></div>' +
        E.table('attm', [{ h: 'Roll', f: function (r) { return r.roll; } }, { h: 'Name', f: function (r) { return r.name; } }, { h: 'Father', f: function (r) { return r.father; } }, { h: 'Mark', c: 'ctr', raw: 1, f: function (r) { var v = st[r.id] || 'P'; return ['P', 'A', 'L'].map(function (c) { return '<button class="pa ' + c + (v === c ? ' on' : '') + '" data-act="att-set" data-id="' + r.id + '" data-v="' + c + '">' + c + '</button>'; }).join(''); } }], list, { per: 200, empty: 'No students in this selection' });
    }
    var mon = a.mon || E.today().slice(0, 7), days = {};
    Object.keys(d.att).forEach(function (k) { var p = k.split('|'); if (p[0].slice(0, 7) === mon && p[1] === a.cls && (!a.sec || p[2] === a.sec)) days[k] = d.att[k]; });
    var nd = Object.keys(days).length;
    var rows = list.map(function (s) { var ab = 0, lv = 0; Object.keys(days).forEach(function (k) { if (days[k].a.indexOf(s.id) > -1) ab++; else if (days[k].l.indexOf(s.id) > -1) lv++; }); return { s: s, ab: ab, lv: lv, pr: nd - ab - lv, pc: nd ? Math.round((nd - ab - lv) / nd * 100) : 0 }; });
    S.attRows = rows;
    return h + sel + '<div class="bar2"><b>' + nd + ' days marked</b><button data-act="att-csv">⬇ CSV</button><button data-act="att-print">🖨 Print</button></div>' + E.table('attr', [{ h: 'Roll', f: function (r) { return r.s.roll; } }, { h: 'Name', f: function (r) { return r.s.name; } }, { h: 'Present', c: 'r', f: function (r) { return r.pr; } }, { h: 'Absent', c: 'r', f: function (r) { return r.ab; } }, { h: 'Leave', c: 'r', f: function (r) { return r.lv; } }, { h: '%', c: 'r', raw: 1, f: function (r) { return '<b class="' + (r.pc < 75 ? 'neg' : 'pos') + '">' + r.pc + '%</b>'; } }], rows, { per: 200 });
  };
  E.attPct = function (id, cls) { var t = 0, p = 0; Object.keys(D().att).forEach(function (k) { var x = k.split('|'); if (x[1] !== cls) return; t++; var r = D().att[k]; if (r.a.indexOf(id) < 0 && r.l.indexOf(id) < 0) p++; }); return t ? Math.round(p / t * 100) : null; };

  /* ---------- staff ---------- */
  var stfSpec = function () { return [{ k: 'code', l: 'Staff code' }, { k: 'name', l: 'Name' }, { k: 'role', l: 'Role', t: 'select', o: D().roles }, { k: 'dept', l: uni ? 'Department' : 'Subject / Dept' }, { k: 'phone', l: 'Mobile', t: 'tel' }, { k: 'qual', l: 'Qualification' }, { k: 'doj', l: 'Date of joining', t: 'date', d: E.today() }, { k: 'salary', l: 'Monthly salary (₹)', t: 'number' }, { k: 'status', l: 'Status', t: 'select', o: ['Active', 'Left'] }, { k: 'addr', l: 'Address', t: 'area', w: 2 }]; };
  V.openStf = function (id) {
    var d = D(), s = id ? d.staff.filter(function (x) { return x.id === id; })[0] : { code: 'T' + d.seq.stf, status: 'Active' };
    E.modal(id ? 'Edit staff' : 'Add staff / teacher', E.form(stfSpec(), s), '<button class="pri" data-act="stf-save" data-id="' + (id || '') + '">Save</button><button data-act="mclose">Cancel</button>');
  };
  V.staff = function () {
    var d = D(), sub = E.sub('stf', 'list'), h = E.tabs('stf', [['list', 'Master roll'], ['att', 'Daily attendance'], ['sal', 'Salary']]);
    var act = d.staff.filter(function (s) { return s.status !== 'Left'; });
    if (sub === 'list') {
      var q = (S.q.stf || '').toLowerCase(), rows = d.staff.filter(function (s) { return !q || (s.name + s.code + s.role + s.dept).toLowerCase().indexOf(q) > -1; });
      return h + '<div class="bar2"><button class="pri" data-act="stf-new">+ Add staff</button><input id="q_stf" placeholder="Search" value="' + esc(S.q.stf || '') + '"><button data-act="stf-exp">⬇ CSV</button><button data-act="stf-print">🖨 Print master roll</button></div>' +
        E.table('stf', [{ h: 'Code', f: function (r) { return r.code; } }, { h: 'Name', f: function (r) { return r.name; } }, { h: 'Role', f: function (r) { return r.role; } }, { h: uni ? 'Department' : 'Subject', f: function (r) { return r.dept; } }, { h: 'Mobile', f: function (r) { return r.phone; } }, { h: 'Salary', c: 'r', f: function (r) { return money(r.salary); } }, { h: 'Status', raw: 1, f: function (r) { return '<span class="tg ' + (r.status === 'Left' ? 'Rejected' : 'Active') + '">' + (r.status || 'Active') + '</span>'; } },
          { h: '', c: 'noprint', raw: 1, f: function (r) { return '<button data-act="stf-edit" data-id="' + r.id + '">Edit</button><button data-act="stf-del" data-id="' + r.id + '">✕</button>'; } }], rows, { empty: 'No staff added' });
    }
    if (sub === 'att') {
      var date = S.satDate || E.today(), rec = d.satt[date], st = S.satDraft && S.satDraft.date === date ? S.satDraft.m : (function () { var m = {}; act.forEach(function (s) { m[s.id] = rec ? (rec.a.indexOf(s.id) > -1 ? 'A' : rec.l.indexOf(s.id) > -1 ? 'L' : 'P') : 'P'; }); return m; })();
      S.satDraft = { date: date, m: st };
      return h + '<div class="bar2"><input type="date" id="sa_date" value="' + date + '"><button data-act="sat-all">All present</button><button class="pri" data-act="sat-save">💾 Save</button>' + (rec ? '<span class="muted">Saved for this day</span>' : '') + '</div>' +
        E.table('sat', [{ h: 'Code', f: function (r) { return r.code; } }, { h: 'Name', f: function (r) { return r.name; } }, { h: 'Role', f: function (r) { return r.role; } }, { h: 'Mark', c: 'ctr', raw: 1, f: function (r) { var v = st[r.id] || 'P'; return ['P', 'A', 'L'].map(function (c) { return '<button class="pa ' + c + (v === c ? ' on' : '') + '" data-act="sat-set" data-id="' + r.id + '" data-v="' + c + '">' + c + '</button>'; }).join(''); } }], act, { per: 200, empty: 'Add staff first' });
    }
    var mon = S.salMon || E.today().slice(0, 7), nd = 30;
    var rows2 = act.map(function (s) { var ab = 0, lv = 0; Object.keys(d.satt).forEach(function (k) { if (k.slice(0, 7) === mon) { if (d.satt[k].a.indexOf(s.id) > -1) ab++; else if (d.satt[k].l.indexOf(s.id) > -1) lv++; } }); var cut = Math.round(E.num(s.salary) / nd * ab), pay = E.num(s.salary) - cut, paid = d.salary.filter(function (x) { return x.stf === s.id && x.mon === mon; })[0]; return { s: s, ab: ab, lv: lv, cut: cut, pay: pay, paid: paid }; });
    S.salRows = rows2;
    return h + '<div class="bar2"><input type="month" id="sal_mon" value="' + mon + '"><span class="muted">Absent day cut = salary ÷ 30 per absent day (leave = no cut). Paying creates an expense entry automatically.</span></div>' +
      E.table('sal', [{ h: 'Name', f: function (r) { return r.s.name; } }, { h: 'Salary', c: 'r', f: function (r) { return money(r.s.salary); } }, { h: 'Absent', c: 'r', f: function (r) { return r.ab; } }, { h: 'Cut', c: 'r', f: function (r) { return money(r.cut); } }, { h: 'Payable', c: 'r', f: function (r) { return money(r.pay); } },
        { h: '', c: 'noprint', raw: 1, f: function (r) { return r.paid ? '<span class="tg Active">Paid ' + E.dmy(r.paid.date) + '</span><button data-act="sal-slip" data-id="' + r.s.id + '">Slip</button>' : '<button class="pri" data-act="sal-pay" data-id="' + r.s.id + '">Pay</button>'; } }], rows2, { per: 200 });
  };

  /* ---------- settings ---------- */
  V.set = function () {
    var d = D(), m = d.meta;
    return '<div class="two"><div class="box"><h3>Institution</h3><div class="fg">' + E.field({ k: 'name', l: (uni ? 'University / College' : 'School') + ' name', w: 2 }, m.name) + E.field({ k: 'addr', l: 'Address', w: 2 }, m.addr) + E.field({ k: 'phone', l: 'Phone' }, m.phone) + E.field({ k: 'session', l: 'Session', ph: '2026-27' }, m.session) + E.field({ k: 'principal', l: uni ? 'Registrar / Principal' : 'Principal', w: 2 }, m.principal) + '</div></div>' +
      '<div class="box"><h3>Lists (one per line)</h3><div class="fg">' + E.field({ k: 'classes', l: uni ? 'Programmes' : 'Classes', t: 'area' }, d.classes.join('\n')) + E.field({ k: 'sections', l: uni ? 'Semesters / Years' : 'Sections', t: 'area' }, d.sections.join('\n')) + E.field({ k: 'subjects', l: 'Subjects: name, max marks, credits', t: 'area', w: 2 }, d.subjects.map(function (s) { return s.n + ',' + s.max + ',' + s.cr; }).join('\n')) + E.field({ k: 'feeHeads', l: 'Fee heads', t: 'area' }, d.feeHeads.join('\n')) + E.field({ k: 'expCats', l: 'Expense categories', t: 'area' }, d.expCats.join('\n')) + E.field({ k: 'roles', l: 'Staff roles', t: 'area' }, d.roles.join('\n')) + '</div></div></div>' +
      '<div class="box"><h3>WhatsApp message templates</h3><p class="muted">Use {name} {father} {cls} {due} {date} {school} {exam} {result} {text}</p><div class="fg">' + E.field({ k: 'tdue', l: 'Fee due', t: 'area' }, d.tpl.due) + E.field({ k: 'tabsent', l: 'Absent', t: 'area' }, d.tpl.absent) + E.field({ k: 'tresult', l: 'Result', t: 'area' }, d.tpl.result) + E.field({ k: 'tnotice', l: 'Notice', t: 'area' }, d.tpl.notice) + '</div></div>' +
      '<div class="bar2"><button class="pri" data-act="set-save">💾 Save settings</button><button data-act="bk">⬇ Backup (JSON)</button><button data-act="rs">⬆ Restore</button><input type="file" id="rsFile" accept=".json" hidden><span class="sp"></span><button class="dng" data-act="reset">Erase all data</button></div>' +
      '<p class="note">All records stay only in this browser on this device. Take a Backup regularly and keep it in a safe place (pen drive / Google Drive).</p>';
  };
})();
