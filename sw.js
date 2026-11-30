// Offline cache: hashed assets are cache-first, pages are stale-while-revalidate.
var C = 'hz-v3';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== C && k !== 'hz-media'; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  var u = new URL(r.url);
  if (u.origin !== location.origin) return;
  if (/version\.json$/.test(u.pathname) || /sw\.js$/.test(u.pathname)) return;
  if (/\.(mp4|webm)$/.test(u.pathname)) {
    e.respondWith(caches.open('hz-media').then(function (mc) {
      return mc.match(u.href).then(function (m) {
        if (!m) return fetch(r);
        return m.blob().then(function (b) {
          var rg = /bytes=(\d*)-(\d*)/.exec(r.headers.get('range') || '');
          var ty = m.headers.get('content-type') || 'video/mp4';
          if (!rg) return new Response(b, { status: 200, headers: { 'Content-Type': ty, 'Content-Length': String(b.size), 'Accept-Ranges': 'bytes' } });
          var st = rg[1] ? parseInt(rg[1], 10) : 0, en = rg[2] ? Math.min(parseInt(rg[2], 10), b.size - 1) : b.size - 1;
          return new Response(b.slice(st, en + 1), { status: 206, headers: { 'Content-Type': ty, 'Content-Range': 'bytes ' + st + '-' + en + '/' + b.size, 'Content-Length': String(en - st + 1), 'Accept-Ranges': 'bytes' } });
        });
      });
    }));
    return;
  }
  if (/\/assets\//.test(u.pathname)) {
    e.respondWith(caches.open(C).then(function (c) {
      return c.match(r).then(function (m) {
        return m || fetch(r).then(function (res) { if (res.ok) c.put(r, res.clone()); return res; });
      });
    }));
    return;
  }
  e.respondWith(caches.open(C).then(function (c) {
    return c.match(r, { ignoreSearch: true }).then(function (m) {
      var net = fetch(r).then(function (res) { if (res.ok) c.put(r, res.clone()); return res; }).catch(function () { return m; });
      return m || net;
    });
  }));
});

// Study reminder push (no payload): the worker wakes us, we show a fixed message.
self.addEventListener('push', function (e) {
  e.waitUntil(caches.open(C).then(function (c) { return c.match(new URL('./__hz-role', self.registration.scope).href); }).then(function (m) { return m ? m.text() : ''; }).catch(function () { return ''; }).then(function (role) {
    if (role === 'parent') return self.registration.showNotification('علمنا · جديد عن ابنك', { body: 'فيه نشاط جديد. افتح صفحة ولي الأمر.', icon: './icon-192.png', badge: './favicon-48.png', tag: 'hz-parent', renotify: true, lang: 'ar', dir: 'rtl', data: { url: './#/parent' } });
    return self.registration.showNotification('علمنا · وقت مذاكرتك', {
    body: 'ابدأ بتحدي النهاردة أو كمّل من آخر درس.',
    icon: './icon-192.png', badge: './favicon-48.png', tag: 'hz-study', renotify: false, lang: 'ar', dir: 'rtl', data: { url: './#/challenge' }
    });
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if ('focus' in cs[i]) { cs[i].navigate(url).catch(function () {}); return cs[i].focus(); } }
    return self.clients.openWindow(url);
  }));
});
