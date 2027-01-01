// 말못숭 서비스 워커: 앱 껍데기와 3D 라이브러리·글꼴을 기기에 저장해 두고 빨리 띄움
// 목소리 서버(Supabase)는 저장하지 않음: 늘 새로 받아야 하고, 남의 목소리를 기기에 남기지 않기 위해
const V = 'malmotsung-e769a6f848';
const SHELL = ['./', './index.html', './app.e769a6f848.js', './first.webp', './first-eve.webp', './walk.webp', './walk-eve.webp', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];
const CACHE_HOSTS = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });

self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (/\/(admin|lab|ask)\.html$/.test(url.pathname)) return;   // 관리자·목소리 시험 화면은 저장하지 않음(앱 저장본을 덮지 않게)
  if (/\.mp3$/.test(url.pathname)) return;   // 소리는 저장본으로 주면 아이폰에서 재생이 안 될 수 있음
  // 앱 화면: 새 버전을 먼저 시도하고, 안 되면 저장본
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const c2 = r.clone(); caches.open(V).then(c => c.put('./index.html', c2)); return r; }).catch(() => caches.match('./index.html')));
    return;
  }
  // 같은 주소의 파일·라이브러리·글꼴: 저장본을 바로 쓰고 뒤에서 갱신
  if (url.origin === location.origin || CACHE_HOSTS.includes(url.hostname)) {
    e.respondWith(caches.open(V).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
  }
  // 그 밖(목소리 서버 등)은 손대지 않음
});
