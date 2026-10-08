/* GA4 loads only after the visitor allows analytics. */
(function () {
  'use strict';
  var id = 'G-WR9W29TTLW';
  var key = 'bluemoment-analytics-consent';
  var loaded = false;
  function readChoice() { try { return localStorage.getItem(key); } catch (_) { return null; } }
  function saveChoice(value) { try { localStorage.setItem(key, value); } catch (_) {} }
  function start() {
    window['ga-disable-' + id] = false;
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(script);
  }
  function stop() {
    window['ga-disable-' + id] = true;
    document.cookie.split(';').forEach(function (cookie) {
      var name = cookie.split('=')[0].trim();
      if (!/^_ga(?:_|$)/.test(name)) return;
      ['','; domain=' + location.hostname,'; domain=.' + location.hostname].forEach(function (domain) {
        document.cookie = name + '=; Max-Age=0; path=/' + domain + '; SameSite=Lax';
      });
    });
  }
  function show() {
    if (document.getElementById('analytics-choice')) return;
    var box = document.createElement('section');
    box.id = 'analytics-choice';
    box.setAttribute('aria-label', '방문 통계 수집 선택');
    box.innerHTML = '<p>방문 통계 수집</p><div>사이트 개선을 위해 Google Analytics로 방문 수와 유입 경로를 분석합니다. 동의하지 않아도 모든 서비스를 이용할 수 있습니다. <a href="/privacy.html">개인정보 안내</a></div><div class="analytics-actions"><button type="button" data-choice="denied">동의하지 않음</button><button type="button" data-choice="granted">동의</button></div>';
    box.addEventListener('click', function (event) {
      var button = event.target.closest('button[data-choice]');
      if (!button) return;
      var choice = button.getAttribute('data-choice');
      saveChoice(choice);
      if (choice === 'granted') start(); else stop();
      box.remove();
    });
    document.body.appendChild(box);
  }
  var style = document.createElement('style');
  style.textContent = '#analytics-choice{position:fixed;z-index:10000;bottom:20px;right:20px;width:min(400px,calc(100vw - 40px));padding:20px;background:#fff;color:#182538;border:1px solid #dce1e9;border-radius:16px;box-shadow:0 8px 36px #0002;font:14px/1.7 Arial,sans-serif}#analytics-choice p{margin:0 0 8px;font-weight:700;font-size:16px}#analytics-choice a{text-decoration:underline;color:#243ca4}.analytics-actions{display:flex;gap:10px;margin-top:14px}.analytics-actions button{flex:1;padding:10px;border:1px solid #bac4d5;border-radius:8px;background:#f5f7fb;color:#182538;font:inherit;cursor:pointer}.analytics-actions button:focus-visible{outline:3px solid #172ed2;outline-offset:2px}@media(max-width:800px){#analytics-choice{bottom:76px;right:16px;width:calc(100vw - 32px)}}';
  document.head.appendChild(style);
  document.addEventListener('click', function (event) {
    var link = event.target.closest('[data-analytics-settings]');
    if (link) { event.preventDefault(); show(); }
  });
  if (readChoice() === 'granted') start();
  else if (readChoice() !== 'denied') show();
})();
