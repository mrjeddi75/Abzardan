/* آذردان — Service Worker
   استراتژی:
   - ناوبری (HTML): اول شبکه، بعد کش؛ کاربر همیشه نسخه تازه‌ترین صفحه را می‌گیرد.
   - فایل‌های خود سایت: stale-while-revalidate؛ سریع از کش، به‌روزرسانی در پس‌زمینه.
   - درخواست‌های سوم‌شخص (آب‌وهوا، IP، DNS، …): دست‌نخورده می‌مانند.
   نسخه کش با تغییر فایل‌های اصلی به‌روز می‌شود؛ اگر فراموش شد، به‌روزرسانی
   پس‌زمینه در اولین بازدید بعدی جبرانش می‌کند. */
const CACHE_VERSION = 'azardan-v8.4.10';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/fonts/vazirmatn-variable.woff2',
  './assets/icons/icon.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/favicon-32.png',
  './assets/icons/favicon-16.png',
  './assets/icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(async (cache) => {
      // اگر یکی از فایل‌ها نبود، نصب کل کش خراب نشود
      for (const asset of CORE_ASSETS) {
        try {
          await cache.add(asset);
        } catch {
          /* best effort */
        }
      }
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith('azardan-') && name !== CACHE_VERSION)
            .map((name) => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())
  );
});

// به‌روزرسانی فقط با تأیید کاربر؛ نه وسط کار نیمه‌کاره
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // third-party APIs untouched

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // stale-while-revalidate برای دارایی‌های خود سایت
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
