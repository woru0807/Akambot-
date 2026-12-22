/* VibeSphere service worker: mở được khi mất mạng, luôn ưu tiên bản mới nhất khi có mạng.
   Chỉ đụng vào file cùng nguồn bằng GET; API, đăng nhập, tin nhắn... không bao giờ bị lưu lại. */
const VER = 'vibesphere-v1';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-512-maskable.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VER)
      .then((c) => Promise.allSettled(SHELL.map((u) => c.add(new Request(u, { cache: 'reload' })))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== VER).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;       // không đụng vào API/CDN bên ngoài
  if (/\/(api|auth)\//i.test(url.pathname)) return;

  if (req.mode === 'navigate') {                          // trang chính: mạng trước, lỗi mạng thì dùng bản đã lưu
    e.respondWith(
      fetch(req).then((r) => {
        if (r.ok) { const copy = r.clone(); caches.open(VER).then((c) => c.put('index.html', copy)); }
        return r;
      }).catch(() => caches.match('index.html').then((m) => m || caches.match('./')))
    );
    return;
  }
  e.respondWith(                                          // file tĩnh: dùng bản lưu, đồng thời cập nhật ngầm
    caches.match(req).then((hit) => {
      const net = fetch(req).then((r) => {
        if (r.ok) { const copy = r.clone(); caches.open(VER).then((c) => c.put(req, copy)); }
        return r;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
