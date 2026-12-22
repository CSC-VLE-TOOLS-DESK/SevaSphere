/* SevaSphere: Running Subtitle Maker. Text scrolls from right to left over a video-size screen.
   Hindi / English / both, ready scripts, speed or "match my voice", green screen, WebM recording. */
(function () {
  'use strict';
  var CSC = window.CSC, T = CSC.tools;

  /* ---------- ready scripts: [Hindi, English] per line. {name} {phone} {address} {time} are filled from your details ---------- */
  var TPL = [
    { id: 'welcome', n: 'CSC सेवा केंद्र: स्वागत और सेवाएं / CSC centre welcome', L: [
      ['{name} में आपका स्वागत है', 'Welcome to {name}'],
      ['डिजिटल सेवाएं एक ही जगह', 'Digital services in one place'],
      ['आधार, पैन, ऑनलाइन फॉर्म, प्रिंट और स्कैन में मदद', 'Help with Aadhaar, PAN, online forms, print and scan'],
      ['सरकारी योजनाओं और ऑनलाइन आवेदन में मार्गदर्शन', 'Guidance for government schemes and online applications'],
      ['सही दस्तावेज़ साथ लाएं, हम पूरी मदद करेंगे', 'Bring the right documents and we will help you'],
      ['समय: {time}', 'Timings: {time}'],
      ['संपर्क: {phone}', 'Call: {phone}'],
      ['पता: {address}', 'Address: {address}'],
      ['धन्यवाद', 'Thank you']] },
    { id: 'forms', n: 'नौकरी / परीक्षा / स्कॉलरशिप फॉर्म / Job, exam and scholarship forms', L: [
      ['नौकरी, परीक्षा और स्कॉलरशिप के ऑनलाइन फॉर्म भरवाएं', 'Get job, exam and scholarship forms filled online'],
      ['फोटो और हस्ताक्षर सही साइज़ में तैयार करें', 'Prepare photo and signature in the right size'],
      ['फॉर्म भरने से पहले सभी दस्तावेज़ जांच लें', 'Check all documents before filling the form'],
      ['आख़िरी तारीख से पहले आवेदन ज़रूर करें', 'Apply before the last date'],
      ['संपर्क: {phone}', 'Call: {phone}'],
      ['{name}', '{name}']] },
    { id: 'print', n: 'फोटो, प्रिंट और स्कैन / Photo, print and scan', L: [
      ['पासपोर्ट साइज़ फोटो और फोटो प्रिंट', 'Passport size photos and photo printing'],
      ['दस्तावेज़ स्कैन करें और PDF बनवाएं', 'Scan documents and get a PDF'],
      ['ID कार्ड प्रिंट और फोटोकॉपी', 'ID card printing and photocopy'],
      ['जल्दी और साफ़ काम', 'Quick and clean work'],
      ['{name} · {phone}', '{name} · {phone}']] },
    { id: 'offer', n: 'ऑफर / सूचना / Offer or notice', L: [
      ['खास सूचना!', 'Special notice!'],
      ['सीमित समय के लिए ऑफर', 'Offer for a limited time'],
      ['पूरी जानकारी के लिए आज ही संपर्क करें', 'Contact us today for full details'],
      ['संपर्क: {phone}', 'Call: {phone}'],
      ['{name} · {address}', '{name} · {address}']] },
    { id: 'hours', n: 'समय और पता / Opening hours and address', L: [
      ['{name}', '{name}'],
      ['हम खुले हैं: {time}', 'We are open: {time}'],
      ['पता: {address}', 'Address: {address}'],
      ['फोन: {phone}', 'Phone: {phone}'],
      ['आपका इंतज़ार रहेगा', 'We look forward to seeing you']] },
    { id: 'otp', n: 'सावधानी: OTP / PIN न बताएं / Safety tip: never share OTP', L: [
      ['अपना OTP किसी को न बताएं', 'Never share your OTP with anyone'],
      ['बैंक कभी फोन पर PIN या पासवर्ड नहीं मांगता', 'A bank never asks for your PIN or password on a call'],
      ['संदेह हो तो सीधे बैंक से संपर्क करें', 'If in doubt, contact your bank directly'],
      ['सतर्क रहें, सुरक्षित रहें', 'Stay alert, stay safe']] },
    { id: 'diwali', n: 'दीपावली की शुभकामनाएं / Diwali wishes', L: [
      ['दीपावली की हार्दिक शुभकामनाएं', 'Happy Diwali'],
      ['आपका जीवन रोशनी और खुशियों से भरा रहे', 'May your life be full of light and joy'],
      ['शुभकामनाओं सहित: {name}', 'With best wishes: {name}']] },
    { id: 'holi', n: 'होली की शुभकामनाएं / Holi wishes', L: [
      ['होली की हार्दिक शुभकामनाएं', 'Happy Holi'],
      ['रंगों का त्योहार आपके जीवन में खुशियां लाए', 'May the festival of colours bring joy to your life'],
      ['शुभकामनाओं सहित: {name}', 'With best wishes: {name}']] },
    { id: 'indep', n: 'स्वतंत्रता दिवस / Independence Day', L: [
      ['स्वतंत्रता दिवस की हार्दिक शुभकामनाएं', 'Happy Independence Day'],
      ['जय हिंद', 'Jai Hind'],
      ['शुभकामनाओं सहित: {name}', 'With best wishes: {name}']] },
    { id: 'repub', n: 'गणतंत्र दिवस / Republic Day', L: [
      ['गणतंत्र दिवस की हार्दिक शुभकामनाएं', 'Happy Republic Day'],
      ['जय हिंद', 'Jai Hind'],
      ['शुभकामनाओं सहित: {name}', 'With best wishes: {name}']] },
    { id: 'newyear', n: 'नव वर्ष की शुभकामनाएं / Happy New Year', L: [
      ['नव वर्ष की हार्दिक शुभकामनाएं', 'Happy New Year'],
      ['नया साल आपके लिए खुशियां और सफलता लाए', 'May the new year bring you happiness and success'],
      ['शुभकामनाओं सहित: {name}', 'With best wishes: {name}']] },
    { id: 'youtube', n: 'यूट्यूब / रील: लाइक, सब्सक्राइब / YouTube or reel outro', L: [
      ['वीडियो पसंद आए तो लाइक करें', 'Like the video if you enjoyed it'],
      ['चैनल को सब्सक्राइब करें', 'Subscribe to the channel'],
      ['बेल आइकन दबाएं', 'Press the bell icon'],
      ['अपने दोस्तों के साथ शेयर करें', 'Share it with your friends'],
      ['धन्यवाद', 'Thank you']] },
    { id: 'seva', n: 'SevaSphere टूल्स का परिचय / SevaSphere tools intro', L: [
      ['SevaSphere – CSC VLE टूल्स', 'SevaSphere – CSC VLE Tools'],
      ['फोटो रीसाइज़, PDF और रिज्यूमे जैसे मुफ़्त टूल्स', 'Free tools like photo resizer, PDF and resume maker'],
      ['सीधे ब्राउज़र में चलते हैं, लॉगिन की ज़रूरत नहीं', 'They run in your browser, no login needed'],
      ['csc-vle-tools-desk.github.io/SevaSphere', 'csc-vle-tools-desk.github.io/SevaSphere']] },
    { id: 'kids', n: 'किड्स कॉर्नर का परिचय / Kids Corner intro', L: [
      ['किड्स कॉर्नर – बच्चों के लिए खेल और पाठ', 'Kids Corner – games and lessons for children'],
      ['KG से कक्षा 5 तक, हिंदी और अंग्रेज़ी में', 'From KG to Class 5, in Hindi and English'],
      ['पूरी तरह मुफ़्त, साइन-अप की ज़रूरत नहीं', 'Completely free, no sign-up needed'],
      ['csc-vle-tools-desk.github.io/Kids-Corner', 'csc-vle-tools-desk.github.io/Kids-Corner']] }
  ];

  var SPEEDS = [110, 170, 240, 320, 410, 510, 630, 770, 930, 1120];   /* pixels per second on a 1280 px wide screen */
  var SIZES = { '16:9': [1280, 720], '9:16': [720, 1280], '1:1': [1080, 1080] };
  var KEY = 'sevasphere_subtitle_v1';
  var FONT = 'Mukta, "Noto Sans Devanagari", "Nirmala UI", "Segoe UI", Arial, sans-serif';

  function css() {
    if (document.getElementById('ss-css')) return;
    var s = document.createElement('style'); s.id = 'ss-css';
    s.textContent =
      '.ss-wrap{display:grid;grid-template-columns:minmax(300px,430px) minmax(0,1fr);gap:16px;align-items:start}' +
      '.ss-stage{position:sticky;top:8px;order:2}.ss-left{order:1;display:grid;gap:14px}' +
      '@media(max-width:900px){.ss-wrap{grid-template-columns:1fr}.ss-stage{order:-1;top:0;z-index:6}}' +
      '.ss-wrap h3{margin:0 0 8px;font-size:1rem;color:var(--brand,#1a3fa6)}.ss-wrap label{display:block;font-weight:700;font-size:.86rem;margin:8px 0 3px}' +
      '.ss-wrap textarea,.ss-wrap select,.ss-wrap input[type=text]{width:100%;box-sizing:border-box;font:inherit;padding:8px;border:1px solid #c9d3ea;border-radius:8px;background:#fff;color:#14213d}' +
      '.ss-wrap textarea{min-height:128px;line-height:1.45}.ss-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.ss-row>*{flex:1 1 120px}' +
      '.ss-seg{display:flex;gap:6px}.ss-seg button{flex:1;padding:9px 6px;border:1.5px solid #c9d3ea;background:#fff;border-radius:10px;font:inherit;font-weight:800;cursor:pointer}' +
      '.ss-seg button.on{background:#1a3fa6;color:#fff;border-color:#1a3fa6}' +
      '.ss-wrap input[type=range]{width:100%}.ss-wrap input[type=color]{width:100%;height:36px;border:1px solid #c9d3ea;border-radius:8px;padding:2px;background:#fff}' +
      '.ss-chk{display:flex;gap:8px;align-items:center;font-weight:600;margin:6px 0}.ss-chk input{width:18px;height:18px}' +
      '.ss-cv{display:block;width:100%;height:auto;border-radius:10px;background:#000;cursor:pointer;max-height:62vh;object-fit:contain}' +
      '.ss-fs:fullscreen{background:#000;display:flex;align-items:center;justify-content:center}.ss-fs:fullscreen .ss-cv{max-height:100vh;height:100vh;width:100vw;border-radius:0}' +
      '.ss-ctl{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}.ss-ctl button{flex:1 1 auto;min-width:48px}' +
      '.ss-st{font-size:.86rem;color:#4a5878;margin-top:8px;min-height:1.3em}.ss-note{font-size:.8rem;color:#5a6785;margin-top:6px;line-height:1.4}' +
      '.ss-dl a{display:inline-block;margin-top:8px;font-weight:800}.ss-rec{background:#c62828!important;color:#fff!important}';
    document.head.appendChild(s);
  }

  T.subtitle_scroller = function (root) {
    css();
    var opts = TPL.map(function (t) { return '<option value="' + t.id + '">' + CSC.esc(t.n) + '</option>'; }).join('');
    root.innerHTML =
      '<div class="ss-wrap"><div class="ss-left">' +
      '<div class="card"><h3>1. भाषा / Language</h3><div class="ss-seg" id="lang"><button type="button" data-v="hi">हिंदी</button><button type="button" data-v="en">English</button><button type="button" data-v="both">दोनों / Both</button></div>' +
      '<p class="ss-note">भाषा बदलते ही स्क्रीन पर वही लाइन दूसरी भाषा में चलेगी। / The same line runs in the other language as soon as you switch.</p></div>' +
      '<div class="card"><h3>2. स्क्रिप्ट / Script</h3><label for="tpl">तैयार स्क्रिप्ट चुनें / Pick a ready script</label>' +
      '<select id="tpl"><option value="">— चुनें / Choose —</option>' + opts + '<option value="blank">खाली (मैं खुद लिखूंगा) / Blank (I will write)</option></select>' +
      '<div class="ss-row"><div><label for="d-name">नाम / Name</label><input type="text" id="d-name" placeholder="Seva Kendra"></div><div><label for="d-phone">फोन / Phone</label><input type="text" id="d-phone" placeholder="98XXXXXXXX"></div></div>' +
      '<div class="ss-row"><div><label for="d-time">समय / Timings</label><input type="text" id="d-time" placeholder="9 AM – 7 PM"></div><div><label for="d-addr">पता / Address</label><input type="text" id="d-addr" placeholder="Rohtak, Haryana"></div></div>' +
      '<div class="ss-row"><button class="btn alt" id="fill" type="button">स्क्रिप्ट में भरें / Fill into script</button></div>' +
      '<label for="thi">हिंदी (एक लाइन = एक सबटाइटल) / Hindi (one line = one subtitle)</label><textarea id="thi" spellcheck="false"></textarea>' +
      '<label for="ten">English (one line = one subtitle)</label><textarea id="ten" spellcheck="false"></textarea>' +
      '<p class="ss-note">पहली हिंदी लाइन के साथ पहली English लाइन जुड़ी रहती है। / Line 1 in Hindi goes with line 1 in English.</p></div>' +
      '<div class="card"><h3>3. चलने का तरीका और गति / How it runs and speed</h3>' +
      '<label for="mode">तरीका / Mode</label><select id="mode"><option value="line">एक-एक लाइन चले / One line at a time</option><option value="ticker">लगातार पट्टी (न्यूज़ टिकर) / Continuous ticker</option><option value="manual">अपने हाथ से अगली लाइन / Manual: tap Next line</option></select>' +
      '<div class="ss-seg" style="margin-top:8px" id="smode"><button type="button" data-v="manual">गति चुनें / Set speed</button><button type="button" data-v="wpm">मेरी आवाज़ के हिसाब से / Match my voice</button></div>' +
      '<div id="sp-manual"><label for="speed">गति / Speed: <span id="speed-v"></span></label><input type="range" id="speed" min="1" max="10" step="1"></div>' +
      '<div id="sp-wpm"><label for="wpm">बोलने की गति / Speaking pace: <span id="wpm-v"></span> शब्द/मिनट / words per minute</label><input type="range" id="wpm" min="60" max="220" step="5"><p class="ss-note">धीमे बोलते हैं तो 80–100, आम तौर पर 120–140, तेज़ 160+। / Slow speakers 80–100, normal 120–140, fast 160+.</p></div>' +
      '<label class="ss-chk"><input type="checkbox" id="loop"> बार-बार दोहराएं / Repeat again and again</label>' +
      '<label class="ss-chk"><input type="checkbox" id="voice"> 🔊 आवाज़ में पढ़कर सुनाएं (एक-एक लाइन) / Read aloud with voice (line modes)</label></div>' +
      '<div class="card"><h3>4. रूप / Look</h3><div class="ss-row"><div><label for="vsize">वीडियो साइज़ / Video shape</label><select id="vsize"><option value="16:9">16:9 – YouTube / TV</option><option value="9:16">9:16 – Reel / Shorts</option><option value="1:1">1:1 – Square</option></select></div>' +
      '<div><label for="pos">जगह / Position</label><select id="pos"><option value="bottom">नीचे / Bottom</option><option value="middle">बीच में / Middle</option><option value="top">ऊपर / Top</option></select></div></div>' +
      '<label for="size">अक्षर का आकार / Text size: <span id="size-v"></span></label><input type="range" id="size" min="24" max="120" step="2">' +
      '<div class="ss-row"><div><label for="tcol">अक्षर का रंग / Text colour</label><input type="color" id="tcol"></div><div><label for="bcol">पट्टी का रंग / Bar colour</label><input type="color" id="bcol"></div></div>' +
      '<label class="ss-chk"><input type="checkbox" id="bar"> रंगीन पट्टी दिखाएं / Show a colour bar behind the text</label>' +
      '<label class="ss-chk"><input type="checkbox" id="stroke"> अक्षर के चारों ओर काली लाइन / Dark outline around text</label>' +
      '<div class="ss-row"><div><label for="bg">पीछे का रंग / Background</label><select id="bg"><option value="green">हरा परदा (Chroma) / Green screen</option><option value="black">काला / Black</option><option value="blue">गहरा नीला / Dark blue</option><option value="custom">अपना रंग / Custom colour</option></select></div><div><label for="bgc">अपना रंग / Custom</label><input type="color" id="bgc"></div></div></div>' +
      '</div>' +
      '<div class="ss-stage card"><div class="ss-fs" id="fs"><canvas class="ss-cv" id="cv" width="1280" height="720" aria-label="Running subtitle preview"></canvas></div>' +
      '<div class="ss-ctl"><button class="btn" id="go" type="button">▶ शुरू / Start</button><button class="btn alt" id="prev" type="button" title="Previous line">⏮</button><button class="btn alt" id="next" type="button">⏭ अगली लाइन / Next line</button><button class="btn alt" id="rs" type="button">⟲</button><button class="btn alt" id="fsb" type="button">⛶ फुल स्क्रीन / Full screen</button></div>' +
      '<div class="ss-ctl"><button class="btn alt" id="rec" type="button">⏺ वीडियो फ़ाइल बनाएं (WebM) / Record video file</button></div>' +
      '<div class="ss-st" id="st" role="status" aria-live="polite"></div><div class="ss-dl" id="dl"></div>' +
      '<p class="ss-note"><b>कीबोर्ड / Keys:</b> Space = शुरू/रुको, → या N = अगली लाइन, ← या B = पिछली, R = फिर से। &nbsp; स्क्रीन पर क्लिक = शुरू/रुको.</p>' +
      '<p class="ss-note"><b>अपने वीडियो पर कैसे लगाएं / Using it on your video:</b> हरा परदा चुनकर रिकॉर्ड करें, फिर CapCut / Kinemaster / Premiere में इस फ़ाइल को अपने वीडियो के ऊपर डालें और <b>Chroma Key</b> से हरा रंग हटा दें। / Record with the green screen, add the file above your video in your editor and remove the green with <b>Chroma Key</b>. फ़ाइल में आवाज़ नहीं होती। / The file has no sound.</p></div></div>';

    var $ = function (s) { return root.querySelector(s); };
    var cv = $('#cv'), ctx = cv.getContext('2d');

    /* ---------- settings ---------- */
    var S = { lang: 'hi', mode: 'line', smode: 'manual', speed: 5, wpm: 120, loop: true, voice: false, vsize: '16:9', pos: 'bottom', size: 60,
      tcol: '#ffffff', bcol: '#0b2a9c', bar: true, stroke: true, bg: 'green', bgc: '#101a40', hi: '', en: '' };
    try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) for (var k in sv) if (k in S) S[k] = sv[k]; } catch (e) {}
    function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
    if (!S.hi && !S.en) { fillTemplate('welcome', true); }

    function details() { return { name: $('#d-name').value.trim(), phone: $('#d-phone').value.trim(), address: $('#d-addr').value.trim(), time: $('#d-time').value.trim() }; }
    function fillTemplate(id, silent) {
      var t = TPL.filter(function (x) { return x.id === id; })[0];
      if (id === 'blank') { S.hi = ''; S.en = ''; }
      else if (t) {
        var d = silent ? { name: '', phone: '', address: '', time: '' } : details(), hi = [], en = [];
        t.L.forEach(function (p) {
          var skip = false;
          ['phone', 'address', 'time'].forEach(function (k) { if (p[0].indexOf('{' + k + '}') >= 0 && !d[k]) skip = true; });
          if (skip) return;
          function f(s, lg) { return s.replace(/\{name\}/g, d.name || (lg === 'hi' ? 'हमारा केंद्र' : 'our centre')).replace(/\{phone\}/g, d.phone).replace(/\{address\}/g, d.address).replace(/\{time\}/g, d.time); }
          hi.push(f(p[0], 'hi')); en.push(f(p[1], 'en'));
        });
        S.hi = hi.join('\n'); S.en = en.join('\n');
      }
    }

    /* ---------- the subtitle items ---------- */
    function items() {
      var h = S.hi.split('\n').map(function (x) { return x.trim(); }), e = S.en.split('\n').map(function (x) { return x.trim(); });
      while (h.length && !h[h.length - 1]) h.pop(); while (e.length && !e[e.length - 1]) e.pop();
      var n = Math.max(h.length, e.length), out = [];
      for (var i = 0; i < n; i++) {
        var a = h[i] || '', b = e[i] || '';
        if (!a && !b) continue;
        var rows = S.lang === 'hi' ? [a || b] : S.lang === 'en' ? [b || a] : (a && b ? [a, b] : [a || b]);
        out.push({ rows: rows, hi: a || b, en: b || a });
      }
      return out;
    }
    function words(s) { return (s.match(/\S+/g) || []).length; }

    /* ---------- drawing ---------- */
    var W = 1280, H = 720, SC = 1, idx = 0, x = 0, playing = false, phase = 'idle', waitUntil = 0, last = 0, ended = false;
    var widthCache = {};
    function fontPx() { return Math.round(S.size * SC); }
    function setFont() { ctx.font = '800 ' + fontPx() + 'px ' + FONT; }
    function tw(s) { var k = ctx.font + '|' + s; return widthCache[k] || (widthCache[k] = ctx.measureText(s).width); }
    function resize() {
      var d = SIZES[S.vsize] || SIZES['16:9']; W = d[0]; H = d[1]; cv.width = W; cv.height = H; SC = Math.min(W, H) / 720; widthCache = {};
    }
    function bgColor() { return S.bg === 'green' ? '#00ff00' : S.bg === 'black' ? '#000000' : S.bg === 'blue' ? '#07164a' : S.bgc; }
    function rect(it) { setFont(); var lh = Math.round(fontPx() * 1.35), rows = it ? it.rows.length : 1, bh = rows * lh + Math.round(fontPx() * 0.5); var m = Math.round(48 * SC); var y = S.pos === 'top' ? m : S.pos === 'middle' ? Math.round((H - bh) / 2) : H - bh - m; return { lh: lh, bh: bh, y: y }; }
    function paintBase() { ctx.fillStyle = bgColor(); ctx.fillRect(0, 0, W, H); }
    function drawBar(r) { if (!S.bar) return; ctx.save(); ctx.globalAlpha = 0.88; ctx.fillStyle = S.bcol; ctx.fillRect(0, r.y, W, r.bh); ctx.restore(); }
    function drawRows(rows, px, r) {
      setFont(); ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
      rows.forEach(function (t, i) {
        var by = r.y + Math.round(fontPx() * 0.25) + (i + 1) * r.lh - Math.round(r.lh * 0.28);
        if (S.stroke) { ctx.lineWidth = Math.max(3, fontPx() * 0.14); ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.strokeText(t, px, by); }
        ctx.fillStyle = S.tcol; ctx.fillText(t, px, by);
      });
    }
    function tickerRows(it) { return S.lang === 'both' ? [it.map(function (z) { return z.rows.join('  |  '); }).join('   ★   ') + '   ★   '] : [it.map(function (z) { return z.rows[0]; }).join('   ★   ') + '   ★   ']; }

    /* ---------- speed ---------- */
    function pxPerSec(textW, wordsN, loopRun) {
      if (S.smode === 'wpm') { var dur = Math.max(1.8, wordsN * 60 / S.wpm); return ((loopRun ? 0 : W) + textW) / dur; }
      return SPEEDS[S.speed - 1] * (W / 1280);
    }

    /* ---------- voice ---------- */
    function speak(it) {
      if (!S.voice || !window.speechSynthesis || !it) return;
      try {
        speechSynthesis.cancel();
        var rate = S.smode === 'wpm' ? Math.max(0.5, Math.min(1.8, S.wpm / 150)) : 1;
        var texts = S.lang === 'both' ? [[it.hi, 'hi-IN'], [it.en, 'en-IN']] : S.lang === 'hi' ? [[it.hi, 'hi-IN']] : [[it.en, 'en-IN']];
        texts.forEach(function (p) { var u = new SpeechSynthesisUtterance(p[0]); u.lang = p[1]; u.rate = rate; speechSynthesis.speak(u); });
      } catch (e) {}
    }
    function hush() { try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} }

    /* ---------- the animation ---------- */
    var cur = null, curSpeed = 0, curW = 0;
    function startLine(i) {
      var list = items(); if (!list.length) { phase = 'idle'; return; }
      idx = (i + list.length) % list.length; cur = list[idx]; setFont();
      curW = Math.max.apply(null, cur.rows.map(tw)); x = W; curSpeed = pxPerSec(curW, words(cur.rows.join(' ')), false); phase = 'run'; speak(cur);
    }
    function startTicker() {
      var list = items(); if (!list.length) { phase = 'idle'; return; }
      setFont(); cur = list; var row = tickerRows(list)[0]; curW = tw(row); x = W;
      curSpeed = pxPerSec(curW, list.reduce(function (n, z) { return n + words(z.rows.join(' ')); }, 0), S.loop); phase = 'run';
    }
    function begin() { ended = false; hush(); if (S.mode === 'ticker') startTicker(); else startLine(0); }
    function step(dt, now) {
      if (phase === 'wait') { if (now >= waitUntil) { if (S.mode === 'ticker') startTicker(); else startLine(idx + 1); } return; }
      if (phase !== 'run') return;
      x -= curSpeed * dt;
      if (S.mode === 'ticker') {
        if (S.loop) { if (x <= -curW) x += curW; }
        else if (x + curW <= 0) finish();
      } else if (x + curW <= 0) {
        var n = items().length;
        if (S.mode === 'manual') { phase = 'idle'; return; }
        if (idx + 1 >= n) { if (S.loop) { phase = 'wait'; waitUntil = now + 900; } else finish(); }
        else { phase = 'wait'; waitUntil = now + 250; }
      }
    }
    function recalc() {
      if (phase !== 'run' || !cur) return;
      if (S.mode === 'ticker') curSpeed = pxPerSec(curW, cur.reduce(function (n, z) { return n + words(z.rows.join(' ')); }, 0), S.loop);
      else curSpeed = pxPerSec(curW, words(cur.rows.join(' ')), false);
    }
    function finish() { phase = 'idle'; playing = false; ended = true; hush(); if (recorder && recorder.state === 'recording') stopRec(); setGo(); }

    function frame(now) {
      var dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (playing) step(dt, now);
      paintBase();
      var list = items();
      if (!list.length) { ctx.fillStyle = '#fff'; ctx.font = '700 ' + Math.round(34 * SC) + 'px ' + FONT; ctx.fillText('स्क्रिप्ट लिखें / Write your script', 40, H / 2); }
      else if (S.mode === 'ticker') {
        var rows = tickerRows(list), r = rect({ rows: rows }); drawBar(r);
        if (phase === 'run' || !ended) { drawRows(rows, x, r); if (S.loop && phase === 'run') drawRows(rows, x + curW, r); }
      } else if (cur && phase === 'run') { var r2 = rect(cur); drawBar(r2); drawRows(cur.rows, x, r2); }
      else { var it0 = list[Math.min(idx, list.length - 1)], rr = rect(it0); drawBar(rr); if (phase === 'idle' && !ended && !playing) drawRows(it0.rows, Math.round(40 * SC), rr); }
      status();
      requestAnimationFrame(frame);
    }
    function status() {
      var n = items().length, t;
      if (!n) t = 'स्क्रिप्ट खाली है / The script is empty';
      else if (S.mode === 'ticker') t = (playing ? 'चल रहा है / Running' : ended ? 'पूरा हुआ / Finished' : 'तैयार / Ready') + ' · ' + n + ' लाइन / lines';
      else t = (playing ? 'चल रहा है / Running' : ended ? 'पूरा हुआ / Finished' : 'तैयार / Ready') + ' · लाइन / Line ' + (Math.min(idx, n - 1) + 1) + ' / ' + n;
      if (S.smode === 'wpm') t += ' · ' + S.wpm + ' शब्द/मिनट / wpm'; else t += ' · गति / speed ' + S.speed;
      var el = $('#st'); if (el.textContent !== t) el.textContent = t;
    }
    function setGo() { $('#go').textContent = playing ? '⏸ रुकें / Pause' : (ended ? '▶ फिर से / Play again' : '▶ शुरू / Start'); }
    function play() {
      if (!items().length) return;
      if (S.mode === 'manual') { if (phase !== 'run') { startLine(ended ? 0 : idx); } playing = true; ended = false; setGo(); return; }
      if (phase === 'idle' || ended) begin();
      playing = true; ended = false; setGo();
    }
    function pause() { playing = false; hush(); setGo(); }
    function toggle() { if (playing) pause(); else play(); }
    function nextLine(d) {
      var n = items().length; if (!n) return; hush(); ended = false;
      if (S.mode === 'ticker') { begin(); playing = true; setGo(); return; }
      var to = (phase === 'idle' && idx === 0 && !cur) ? 0 : idx + d; startLine(Math.max(0, Math.min(n - 1, to)) === to ? to : (to < 0 ? 0 : n - 1)); playing = true; setGo();
    }
    function restart() { hush(); ended = false; phase = 'idle'; cur = null; idx = 0; begin(); playing = true; setGo(); }

    /* ---------- recording (WebM) ---------- */
    var recorder = null, chunks = [];
    function stopRec() { try { recorder.stop(); } catch (e) {} }
    function record() {
      var btn = $('#rec'), dl = $('#dl');
      if (recorder && recorder.state === 'recording') { stopRec(); return; }
      if (!window.MediaRecorder || !cv.captureStream) { dl.textContent = 'इस ब्राउज़र में रिकॉर्डिंग नहीं है, कृपया Chrome खोलें या फोन की स्क्रीन रिकॉर्डिंग इस्तेमाल करें। / Recording is not available in this browser. Use Chrome, or your phone screen recorder.'; return; }
      var type = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].filter(function (t) { return MediaRecorder.isTypeSupported(t); })[0];
      try { recorder = new MediaRecorder(cv.captureStream(30), type ? { mimeType: type, videoBitsPerSecond: 6000000 } : {}); } catch (e) { dl.textContent = 'Recording could not start: ' + e.message; return; }
      chunks = []; dl.textContent = '';
      recorder.ondataavailable = function (ev) { if (ev.data && ev.data.size) chunks.push(ev.data); };
      recorder.onstop = function () {
        btn.classList.remove('ss-rec'); btn.textContent = '⏺ वीडियो फ़ाइल बनाएं (WebM) / Record video file';
        var blob = new Blob(chunks, { type: 'video/webm' }); if (!blob.size) { dl.textContent = 'Nothing was recorded.'; return; }
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'running-subtitle.webm'; a.textContent = '⬇ डाउनलोड करें / Download running-subtitle.webm (' + Math.round(blob.size / 1024) + ' KB)';
        dl.innerHTML = ''; dl.appendChild(a); a.id = 'dl-link';
      };
      var wasLoop = S.loop; if (wasLoop) { S.loop = false; $('#loop').checked = false; }
      restart(); recorder.start(250);
      btn.classList.add('ss-rec'); btn.textContent = '⏹ रोकें और फ़ाइल लें / Stop and get file';
      dl.textContent = 'रिकॉर्ड हो रहा है… स्क्रिप्ट पूरी होते ही अपने आप रुक जाएगा। / Recording… it stops by itself when the script ends. (इस टैब को खुला रखें / keep this tab open)';
    }

    /* ---------- wire up the controls ---------- */
    function syncUi() {
      $('#thi').value = S.hi; $('#ten').value = S.en;
      ['mode', 'vsize', 'pos', 'bg'].forEach(function (k) { $('#' + k).value = S[k]; });
      $('#speed').value = S.speed; $('#wpm').value = S.wpm; $('#size').value = S.size;
      $('#tcol').value = S.tcol; $('#bcol').value = S.bcol; $('#bgc').value = S.bgc;
      $('#loop').checked = S.loop; $('#voice').checked = S.voice; $('#bar').checked = S.bar; $('#stroke').checked = S.stroke;
      [].forEach.call(root.querySelectorAll('#lang button'), function (b) { b.classList.toggle('on', b.dataset.v === S.lang); });
      [].forEach.call(root.querySelectorAll('#smode button'), function (b) { b.classList.toggle('on', b.dataset.v === S.smode); });
      $('#sp-manual').style.display = S.smode === 'manual' ? '' : 'none'; $('#sp-wpm').style.display = S.smode === 'wpm' ? '' : 'none';
      $('#speed-v').textContent = S.speed + ' / 10'; $('#wpm-v').textContent = S.wpm; $('#size-v').textContent = S.size;
      $('#next').style.display = ''; setGo();
    }
    [].forEach.call(root.querySelectorAll('#lang button'), function (b) { b.onclick = function () { S.lang = b.dataset.v; widthCache = {}; if (cur && S.mode !== 'ticker') { var keep = x; startLine(idx); x = keep; } else if (S.mode === 'ticker' && playing) { var kx = x; startTicker(); x = kx; } save(); syncUi(); }; });
    [].forEach.call(root.querySelectorAll('#smode button'), function (b) { b.onclick = function () { S.smode = b.dataset.v; save(); syncUi(); if (playing) { var kx = x; if (S.mode === 'ticker') startTicker(); else startLine(idx); x = kx; } }; });
    $('#tpl').onchange = function () { var v = this.value; if (!v) return; fillTemplate(v, false); save(); hush(); phase = 'idle'; cur = null; idx = 0; ended = false; playing = false; syncUi(); };
    $('#fill').onclick = function () { var v = $('#tpl').value; if (v && v !== 'blank') { fillTemplate(v, false); save(); syncUi(); } };
    $('#thi').oninput = function () { S.hi = this.value; save(); }; $('#ten').oninput = function () { S.en = this.value; save(); };
    $('#mode').onchange = function () { S.mode = this.value; save(); hush(); phase = 'idle'; cur = null; idx = 0; ended = false; if (playing) { begin(); } syncUi(); };
    $('#speed').oninput = function () { S.speed = +this.value; save(); syncUi(); recalc(); };
    $('#wpm').oninput = function () { S.wpm = +this.value; save(); syncUi(); recalc(); };
    $('#size').oninput = function () { S.size = +this.value; widthCache = {}; save(); syncUi(); };
    ['vsize'].forEach(function (k) { $('#' + k).onchange = function () { S[k] = this.value; resize(); save(); }; });
    ['pos', 'bg'].forEach(function (k) { $('#' + k).onchange = function () { S[k] = this.value; save(); }; });
    ['tcol', 'bcol', 'bgc'].forEach(function (k) { $('#' + k).oninput = function () { S[k] = this.value; save(); }; });
    ['loop', 'voice', 'bar', 'stroke'].forEach(function (k) { $('#' + k).onchange = function () { S[k] = this.checked; if (k === 'voice' && !S.voice) hush(); save(); if (k === 'loop') recalc(); }; });
    $('#go').onclick = toggle; $('#next').onclick = function () { nextLine(1); }; $('#prev').onclick = function () { nextLine(-1); }; $('#rs').onclick = restart;
    cv.onclick = toggle; $('#rec').onclick = record;
    $('#fsb').onclick = function () { var el = $('#fs'); try { if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen(); } catch (e) {} };
    document.addEventListener('keydown', function (e) {
      if (!root.isConnected || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || ''))) return;
      if (e.code === 'Space') { e.preventDefault(); toggle(); } else if (e.key === 'ArrowRight' || e.key === 'n' || e.key === 'N') nextLine(1);
      else if (e.key === 'ArrowLeft' || e.key === 'b' || e.key === 'B') nextLine(-1); else if (e.key === 'r' || e.key === 'R') restart();
    });
    resize(); syncUi();
    if (document.fonts && document.fonts.load) { document.fonts.load('800 40px Mukta', 'अआabc').then(function () { widthCache = {}; }, function () {}); }
    last = performance.now(); requestAnimationFrame(frame);
    root.__ss = { state: S, get x() { return x; }, get phase() { return phase; }, get idx() { return idx; }, get speed() { return curSpeed; }, play: play, pause: pause };
  };
})();
