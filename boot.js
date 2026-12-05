(function () {
  // Biology unit 8 (geology lessons) was removed from the biology subject; its old addresses go to the geology subject.
  try {
    var m = /^#\/biology\/u8(?:\/l([1-4]))?(?:\/[^?]*)?$/.exec(location.hash || '');
    if (m) {
      var u = { '1': '1', '2': '2', '3': '3', '4': '3' }[m[1]] || '';
      location.replace(location.pathname + location.search + '#/geology' + (u ? '/u' + u : ''));
    }
  } catch (e) {}
})();
(function () {
  // Biology chapter-2 fix: the endocrine lesson moved to u4/l1; its old address redirects there.
  try {
    var m = /^#\/biology\/u4\/l3(\/(?:q|t|t5|a))?\/?$/.exec(location.hash || '');
    if (m) { location.replace(location.pathname + location.search + '#/biology/u4/l1' + (m[1] || '')); return; }
  } catch (e) {}
})();
(function () {
  // 0) Never run inside someone else's frame (clickjacking). The YouTube players are our own children and are not affected.
  try { if (window.top !== window.self) { document.documentElement.style.display = 'none'; window.top.location.href = window.self.location.href; } } catch (e) { document.documentElement.style.display = 'none'; }
  // 1) Storage that throws (blocked cookies / private modes) must not kill the app.
  ['localStorage', 'sessionStorage'].forEach(function (n) {
    var ok = true;
    try { var s = window[n]; s.setItem('__t', '1'); s.removeItem('__t'); } catch (e) { ok = false; }
    if (!ok) {
      var mem = {};
      var fake = { getItem: function (k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; }, setItem: function (k, v) { mem[k] = String(v); }, removeItem: function (k) { delete mem[k]; }, clear: function () { mem = {}; }, key: function (i) { return Object.keys(mem)[i] || null; } };
      Object.defineProperty(fake, 'length', { get: function () { return Object.keys(mem).length; } });
      try { Object.defineProperty(window, n, { value: fake, configurable: true }); } catch (e) {}
      window.__hzStore = 'mem';
    }
  });
  function root() { return document.getElementById('root'); }
  function loading() { return !!document.getElementById('hz-boot'); }
  function blank() { var r = root(); return !!r && (loading() || r.children.length === 0); }
  var errors = [];
  function ua() { var m = (navigator.userAgent || '').match(/(Chrome|Firefox|Version|SamsungBrowser|CriOS|FxiOS)\/[\d.]+/); var a = (navigator.userAgent.match(/Android [\d.]+|iPhone OS [\d_]+/) || [''])[0]; return (m ? m[0] : 'ua?') + ' ' + a; }
  function feat() {
    var f = [];
    f.push('mod:' + (('noModule' in HTMLScriptElement.prototype) ? 'y' : 'n'));
    f.push('sw:' + ('serviceWorker' in navigator ? 'y' : 'n'));
    f.push('fetch:' + (typeof fetch));
    if (window.__hzStore) f.push('store:mem');
    return f.join(' ');
  }
  function res() {
    try {
      var out = [];
      performance.getEntriesByType('resource').forEach(function (e) {
        if (/assets\/index-.*\.(js|css)/.test(e.name)) out.push(e.name.split('/').pop().replace(/-[A-Za-z0-9_]+\./, '.') + ':' + Math.round(e.duration) + 'ms/' + (e.transferSize || 0) + 'B');
      });
      return out.join(' ');
    } catch (e) { return ''; }
  }
  function diag() {
    var d = document.getElementById('hz-dg'); if (!d) return;
    d.textContent = 'code: ' + (errors.slice(-2).join(' | ') || 'none') + ' | ' + ua() + ' | ' + feat() + ' | ' + res();
  }
  function ensureBox() {
    var r = root(); if (!r) return null;
    var d = document.getElementById('hz-boot');
    if (!d) {
      r.innerHTML = '';
      d = document.createElement('div'); d.id = 'hz-boot';
      var b = document.createElement('b'); b.textContent = 'علمنا'; d.appendChild(b);
      var s = document.createElement('span'); s.id = 'hz-bt'; d.appendChild(s);
      r.appendChild(d);
    }
    if (!document.getElementById('hz-dg')) {
      var g = document.createElement('small'); g.id = 'hz-dg'; g.setAttribute('dir', 'ltr');
      g.style.cssText = 'max-width:92%;word-break:break-all;font-size:11px;opacity:.8;user-select:all';
      d.appendChild(g);
    }
    return d;
  }
  function note(msg) { ensureBox(); var t = document.getElementById('hz-bt'); if (t) t.textContent = msg; }
  function addButton() {
    var d = ensureBox();
    if (!d || document.getElementById('hz-rb')) return;
    var k = document.createElement('button'); k.id = 'hz-rb'; k.textContent = 'حاول تاني';
    k.onclick = function () { location.reload(); }; d.appendChild(k);
  }
  // 1b) Self-heal: a stale service worker can serve an old page that points at a file the new deploy removed.
  // Unregister the workers, drop the caches and reload once. The guard stops any reload loop.
  var HEAL = 'hz-heal';
  function heal(why) {
    try { if (sessionStorage.getItem(HEAL)) return false; sessionStorage.setItem(HEAL, String(Date.now())); } catch (e) { return false; }
    errors.push('heal ' + String(why).slice(0, 80));
    note('بنحدّث نسخة الموقع...');
    var done = false;
    function go() { if (done) return; done = true; location.reload(); }
    setTimeout(go, 3000);
    try {
      var jobs = [];
      if ('serviceWorker' in navigator) jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); }).catch(function () { return 0; }));
      if (window.caches && caches.keys) jobs.push(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); }).catch(function () { return 0; }));
      Promise.all(jobs).then(function () { setTimeout(go, 200); }).catch(go);
    } catch (e) { go(); }
    return true;
  }
  // A healthy boot clears the guard so the next deploy can heal again.
  setTimeout(function () { if (!loading()) { try { sessionStorage.removeItem(HEAL); } catch (e) {} } }, 6000);
  function fail(msg) {
    errors.push(String(msg).slice(0, 180));
    if (!blank()) return;
    var asset = /load-fail/.test(String(msg)) || /assets\//.test(String(msg));
    if (asset && heal(msg)) { diag(); return; }
    note('حصلت مشكلة في التحميل. ابعت الكود اللي تحت لحمزة.');
    addButton(); diag();
  }
  window.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t !== window && (t.src || t.href)) { fail('load-fail ' + String(t.src || t.href).split('/').pop()); return; }
    fail((e.message || 'error') + (e.filename ? ' @' + String(e.filename).split('/').pop() + ':' + e.lineno : ''));
  }, true);
  window.addEventListener('unhandledrejection', function (e) { fail('rej ' + (e.reason && (e.reason.message || e.reason))); });
  // 2) Retry the entry script a few times if it fails outright.
  var tries = 0;
  function retryScript() {
    if (!loading() || tries >= 3) return false;
    tries++;
    var m = document.querySelector('script[type=module]');
    if (!m) return false;
    var src = (m.getAttribute('src') || '').split('?')[0];
    setTimeout(function () {
      if (!loading()) return;
      var s = document.createElement('script');
      s.type = 'module'; s.src = src + '?r=' + tries;
      s.addEventListener('error', function () { retryScript(); });
      document.head.appendChild(s);
    }, 3000 * tries);
    return true;
  }
  var m0 = document.querySelector('script[type=module]');
  if (m0) m0.addEventListener('error', function () { retryScript(); });
  if (!('noModule' in HTMLScriptElement.prototype)) { note('المتصفح قديم ومش بيشغّل الموقع. حدّث Chrome أو افتحه من متصفح تاني.'); addButton(); }
  setTimeout(function () { if (loading()) { note('لسه بيحمّل... النت بطيء شوية. متقفلش الصفحة.'); ensureBox(); diag(); } }, 15000);
  setTimeout(function () { if (loading()) { if (!heal('timeout')) { note('لسه مفتحش. لو ده طول، ابعت الكود اللي تحت لحمزة.'); addButton(); } diag(); } }, 40000);
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function () {}); });
  }
})();
