/* VibeSphere - service worker
 * - Cho phép mở app khi mất mạng (trang chính được lưu lại).
 * - Trang luôn lấy bản mới trước nếu có mạng, nên cập nhật web là thấy ngay.
 * - Không đụng tới các lệnh gọi sang máy chủ khác (đăng nhập, AI, tin tức, nhạc...). */
const VER = "vibesphere-v2";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(VER).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => {})))).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VER).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // API, Google, YouTube... đi thẳng ra mạng
  if (req.headers.has("range")) return; // video/nhạc dạng tải từng đoạn

  // Mở trang: ưu tiên bản mới từ mạng, mất mạng thì dùng bản đã lưu
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req, { cache: "no-store" })
        .then((res) => {
          if (res.ok) caches.open(VER).then((c) => c.put("./index.html", res.clone()));
          return res;
        })
        .catch(() => caches.match("./index.html").then((r) => r || caches.match("./")))
    );
    return;
  }

  // Tệp tĩnh cùng nguồn (biểu tượng, manifest...): dùng bản đã lưu, đồng thời cập nhật ngầm
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req)
        .then((res) => {
          if (res.ok) caches.open(VER).then((c) => c.put(req, res.clone()));
          return res;
        })
        .catch(() => hit);
      return hit || net;
    })
  );
});
