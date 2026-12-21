// Nhận thông báo nhắc học và mở đúng trang khi bấm vào.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data.json(); } catch { /* không có nội dung */ }
  e.waitUntil(self.registration.showNotification(d.title || "Sổ Tay IELTS", { body: d.body || "Đến giờ học rồi.", icon: "/icon-192.png", badge: "/icon-192.png", tag: "nhac-hoc", data: { url: d.url || "/tu-vung" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL(e.notification.data.url, self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: "window" }).then((l) => (l[0] ? l[0].focus().then((c) => c.navigate(url)).catch(() => self.clients.openWindow(url)) : self.clients.openWindow(url))));
});
