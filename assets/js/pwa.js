/* SevaSphere PWA install experience */
(function () {
  'use strict';
  var deferredPrompt = null;
  var standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

  function addStyles() {
    if (document.getElementById('ss-pwa-styles')) return;
    var style = document.createElement('style');
    style.id = 'ss-pwa-styles';
    style.textContent = '.ss-pwa-install{position:fixed;right:18px;bottom:18px;z-index:9998;display:none;align-items:center;gap:10px;padding:12px 17px;border:0;border-radius:999px;background:linear-gradient(135deg,#1748c7,#087d69);color:#fff;font:800 14px/1.2 system-ui,sans-serif;box-shadow:0 8px 28px #061b4560;cursor:pointer}.ss-pwa-install.is-visible{display:flex}.ss-pwa-install:focus-visible,.ss-pwa-close:focus-visible{outline:3px solid #facc15;outline-offset:3px}.ss-pwa-install svg{width:19px;height:19px;flex:none}.ss-pwa-help{position:fixed;inset:0;z-index:9999;display:none;place-items:center;padding:20px;background:#06152dcc}.ss-pwa-help.is-open{display:grid}.ss-pwa-help-card{width:min(440px,100%);padding:24px;border-radius:22px;background:#fff;color:#14213d;box-shadow:0 20px 70px #0006;font:16px/1.55 system-ui,sans-serif}.ss-pwa-help-card h2{margin:0 38px 10px 0;font-size:22px;color:#123b9a}.ss-pwa-help-card p{margin:8px 0}.ss-pwa-help-card ol{padding-left:23px}.ss-pwa-close{float:right;border:0;background:#edf2ff;border-radius:50%;width:34px;height:34px;font-size:20px;cursor:pointer}@media(max-width:480px){.ss-pwa-install{right:12px;bottom:12px;padding:11px 14px}}';
    document.head.appendChild(style);
  }

  function showHelp() {
    var overlay = document.getElementById('ss-pwa-help');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'ss-pwa-help';
      overlay.className = 'ss-pwa-help';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-labelledby', 'ss-pwa-title');
      overlay.innerHTML = '<section class="ss-pwa-help-card"><button class="ss-pwa-close" type="button" aria-label="Close">×</button><h2 id="ss-pwa-title">Install SevaSphere</h2><p><strong>Android (Chrome):</strong> Tap the browser menu (⋮), then choose <em>Install app</em> or <em>Add to Home screen</em>.</p><p><strong>iPhone / iPad (Safari):</strong> Tap Share, then choose <em>Add to Home Screen</em>.</p><p><strong>Computer (Chrome / Edge):</strong> Select the install icon in the address bar, or use the browser menu and choose <em>Install SevaSphere</em>.</p><p>Your browser controls installation. The option appears only when supported.</p></section>';
      document.body.appendChild(overlay);
      overlay.querySelector('.ss-pwa-close').addEventListener('click', function () { overlay.classList.remove('is-open'); });
      overlay.addEventListener('click', function (event) { if (event.target === overlay) overlay.classList.remove('is-open'); });
    }
    overlay.classList.add('is-open');
  }

  function addInstallButton() {
    if (standalone || document.getElementById('ss-pwa-install')) return;
    var button = document.createElement('button');
    button.id = 'ss-pwa-install';
    button.className = 'ss-pwa-install is-visible';
    button.type = 'button';
    button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 17v3h14v-3"/></svg><span>Install SevaSphere</span>';
    button.addEventListener('click', async function () {
      if (!deferredPrompt) { showHelp(); return; }
      deferredPrompt.prompt();
      try {
        var result = await deferredPrompt.userChoice;
        if (result && result.outcome === 'accepted') button.remove();
      } catch (error) { console.warn('SevaSphere install prompt was not completed.', error); }
      deferredPrompt = null;
    });
    document.body.appendChild(button);
  }

  addStyles();
  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
    addInstallButton();
  });
  window.addEventListener('appinstalled', function () {
    standalone = true;
    var button = document.getElementById('ss-pwa-install');
    if (button) button.remove();
  });
  if ('serviceWorker' in navigator && window.isSecureContext) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js', { scope: './' })
        .then(function (registration) {
          console.info('SevaSphere offline support is ready.', registration.scope);
        })
        .catch(function (error) {
          console.warn('SevaSphere offline support could not be enabled.', error);
        });
    });
  }

  if (!standalone) window.setTimeout(addInstallButton, 1800);
}());
