/* SevaSphere visitor counter (Google Analytics 4). Loaded on every page. */
(function () {
  'use strict';
  var ID = 'G-G7ZJN6J8G7';
  try {
    // Owner switch: open any page once with ?noga=1 to stop counting your own visits on this device. Use ?noga=0 to count again.
    var m = /[?&]noga=([01])/.exec(location.search);
    if (m) localStorage.setItem('ss_noga', m[1]);
    if (localStorage.getItem('ss_noga') === '1') return;
    // Do not count checklist test sessions.
    if (sessionStorage.getItem('ss_ck') || /[?&]ck=1/.test(location.search)) return;
  } catch (e) {}
  // Do not count local previews.
  if (!/^https?:$/.test(location.protocol) || /^(localhost|127\.|192\.168\.)/.test(location.hostname)) return;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', ID);
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);
})();