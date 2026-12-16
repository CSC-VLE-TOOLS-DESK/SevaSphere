/* SevaSphere PWA: explicit visitor consent before browser installation */
(function () {
  'use strict';
  var installEvent = null;
  var standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  var style = document.createElement('style');
  style.textContent = '.ss-install-btn{position:fixed;right:18px;bottom:18px;z-index:9998;border:0;border-radius:999px;padding:13px 18px;background:linear-gradient(135deg,#0756d9,#00a875);color:#fff;font:700 15px system-ui;box-shadow:0 8px 28px #061b4560;cursor:pointer}.ss-install-layer{position:fixed;inset:0;z-index:10000;display:none;place-items:center;padding:20px;background:#06152dcc}.ss-install-layer.open{display:grid}.ss-install-card{width:min(430px,100%);padding:25px;border-radius:22px;background:#fff;color:#14213d;font:16px/1.5 system-ui;box-shadow:0 20px 70px #0006}.ss-install-card h2{margin:0 0 9px;color:#123b9a}.ss-install-actions{display:flex;gap:10px;margin-top:20px}.ss-install-actions button{flex:1;border:0;border-radius:12px;padding:12px;font-weight:700;cursor:pointer}.ss-install-yes{background:#0756d9;color:white}.ss-install-no{background:#e9eef7;color:#14213d}';
  document.head.appendChild(style);

  function showLayer() {
    var layer = document.getElementById('ss-install-layer');
    if (layer) { layer.classList.add('open'); return; }
    layer = document.createElement('div');
    layer.id = 'ss-install-layer';
    layer.className = 'ss-install-layer open';
    layer.setAttribute('role','dialog');
    layer.setAttribute('aria-modal','true');
    layer.setAttribute('aria-labelledby','ss-install-title');
    layer.innerHTML = '<section class="ss-install-card"><h2 id="ss-install-title">Install SevaSphere?</h2><p>Add SevaSphere to your device for an app-style experience. Nothing will be installed unless you choose <strong>Continue</strong> here and then approve the browser\'s own installation prompt.</p><p>You can choose Not now and keep using the website normally.</p><div class="ss-install-actions"><button type="button" class="ss-install-no">Not now</button><button type="button" class="ss-install-yes">Continue</button></div></section>';
    document.body.appendChild(layer);
    layer.querySelector('.ss-install-no').addEventListener('click', function(){ layer.classList.remove('open'); });
    layer.querySelector('.ss-install-yes').addEventListener('click', function(){
      layer.classList.remove('open');
      if (installEvent) {
        var eventToPrompt = installEvent;
        installEvent = null;
        eventToPrompt.prompt();
        eventToPrompt.userChoice.then(function(choice){
          if (choice && choice.outcome === 'accepted') {
            var b=document.getElementById('ss-install-button'); if(b) b.remove();
          }
        }).catch(function(err){ console.warn('SevaSphere install prompt was not completed.',err); });
      } else {
        showManualHelp();
      }
    });
    layer.addEventListener('click',function(e){if(e.target===layer)layer.classList.remove('open');});
  }

  function showManualHelp() {
    var layer=document.getElementById('ss-manual-help');
    if(!layer){
      layer=document.createElement('div'); layer.id='ss-manual-help'; layer.className='ss-install-layer';
      layer.setAttribute('role','dialog'); layer.setAttribute('aria-modal','true');
      layer.innerHTML='<section class="ss-install-card"><h2>Install SevaSphere</h2><p><strong>Android Chrome:</strong> Open browser menu (⋮) and choose Install app or Add to Home screen.</p><p><strong>iPhone Safari:</strong> Tap Share, then Add to Home Screen.</p><p><strong>Desktop Chrome or Edge:</strong> Use the install icon in the address bar or the browser menu.</p><p>The browser will ask you to confirm. You may decline and continue browsing.</p><div class="ss-install-actions"><button type="button" class="ss-install-no">Close</button></div></section>';
      document.body.appendChild(layer);
      layer.querySelector('button').addEventListener('click',function(){layer.classList.remove('open');});
      layer.addEventListener('click',function(e){if(e.target===layer)layer.classList.remove('open');});
    }
    layer.classList.add('open');
  }

  function addButton(){
    if(standalone || document.getElementById('ss-install-button')) return;
    var b=document.createElement('button'); b.id='ss-install-button'; b.className='ss-install-btn';
    b.type='button'; b.textContent='Install SevaSphere';
    b.addEventListener('click',showLayer); document.body.appendChild(b);
  }

  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();installEvent=e;addButton();});
  window.addEventListener('appinstalled',function(){standalone=true;var b=document.getElementById('ss-install-button');if(b)b.remove();});
  if('serviceWorker' in navigator && window.isSecureContext){
    window.addEventListener('load',function(){
      navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(function(err){console.warn('SevaSphere offline support unavailable.',err);});
    });
  }
  if(!standalone) window.setTimeout(addButton,1800);
}());
