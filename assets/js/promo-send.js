/* SevaSphere: send the finished promo. Telegram = direct post through your own bot.
   Facebook / Instagram = poster and text made ready for Meta Business Suite.
   Uses $, PF, text(), copySync() and say() from the promo page. */
(function () {
  var card = document.createElement('div');
  card.className = 'card full';
  var anchor = $('grpCard');
  anchor.parentNode.insertBefore(card, anchor);

  function poster(done) { $('cv').toBlob(done, 'image/png'); }

  if (PF === 'facebook' || PF === 'instagram') {
    card.innerHTML = '<h1 style="font-size:18px">Post or schedule (Facebook Page / Instagram)</h1>' +
      '<p class="sub">Downloads the poster, copies the text and opens Meta Business Suite. There: Create post, add the poster, paste, then Publish or Schedule.</p>' +
      '<div class="row"><button type="button" id="mbs">Get poster + text and open Business Suite</button></div>' +
      '<p class="note">Needs a Facebook Page. For Instagram, use a Business or Creator account linked to it.</p>';
    $('mbs').onclick = function () {
      copySync(text());
      poster(function (b) {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(b); a.download = PF + '-promo.png';
        document.body.appendChild(a); a.click(); a.remove();
      });
      window.open('https://business.facebook.com/', '_blank', 'noopener');
      say('Poster downloaded and text copied.');
    };
    return;
  }
  if (PF !== 'telegram') return;

  var KEY = 'ss_tg_bot';
  card.innerHTML = '<h1 style="font-size:18px">Post directly to your Telegram channel</h1>' +
    '<p class="sub">Create a bot with @BotFather, then make it an admin of your channel with permission to post.</p>' +
    '<label>Bot token <small>(secret, never share it)</small></label><div class="row"><input type="password" id="tgTok" autocomplete="off"></div>' +
    '<label>Channel</label><div class="row"><input type="text" id="tgChat" placeholder="@yourchannel"></div>' +
    '<label style="font-weight:400"><input type="checkbox" id="tgKeep"> Remember on this device (only on your own PC or phone)</label>' +
    '<div class="row"><button type="button" id="tgSend">Post poster + text now</button><button type="button" id="tgForget" class="alt">Forget token</button></div>' +
    '<p class="note" id="tgStat" role="status"></p>';

  var stat = function (s) { $('tgStat').textContent = s; };
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved) { $('tgTok').value = saved.t; $('tgChat').value = saved.c; $('tgKeep').checked = true; }
  } catch (e) {}

  function forget() { try { localStorage.removeItem(KEY); } catch (e) {} }
  $('tgForget').onclick = function () { forget(); $('tgTok').value = ''; $('tgKeep').checked = false; stat('Token removed from this device.'); };
  $('tgKeep').onchange = function () { if (!this.checked) forget(); };

  function call(token, method, form) {
    return fetch('https://api.telegram.org/bot' + token + '/' + method, { method: 'POST', body: form })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j.ok) throw new Error(j.description || 'Telegram refused the post'); return j; });
  }

  $('tgSend').onclick = function () {
    var btn = this, token = $('tgTok').value.trim(), chat = $('tgChat').value.trim();
    chat = chat.replace(/^(https?:\/\/)?t\.me\//i, '@').replace(/\/$/, '');
    if (chat && !/^[@-]/.test(chat)) chat = '@' + chat;
    var msg = text();
    if (!/^\d+:[\w-]+$/.test(token)) { stat('Paste the full bot token from @BotFather.'); return; }
    if (!chat) { stat('Enter the channel name, like @yourchannel.'); return; }
    if (msg.length > 4096) { stat('The text is too long. Keep it within 4096 characters.'); return; }
    if (!confirm('Post this now to ' + chat + '?')) return;
    if ($('tgKeep').checked) { try { localStorage.setItem(KEY, JSON.stringify({ t: token, c: chat })); } catch (e) {} }
    btn.disabled = true; stat('Posting…');
    poster(function (blob) {
      var f = new FormData(), photoSent = false, long = msg.length > 1024;
      f.append('chat_id', chat);
      f.append('photo', blob, 'promo.png');
      if (!long) f.append('caption', msg);
      call(token, 'sendPhoto', f).then(function () {
        photoSent = true;
        if (!long) return;
        var m = new FormData(); m.append('chat_id', chat); m.append('text', msg);
        return call(token, 'sendMessage', m);
      }).then(function () { stat('Posted to ' + chat + '.'); })
        .catch(function (e) {
          stat((photoSent ? 'The poster was posted, but the text failed: ' : 'Not confirmed: ') + e.message + '. Check the channel before trying again.');
        })
        .then(function () { btn.disabled = false; });
    });
  };
})();
