// 비트 레인 서비스 워커
// 게임 파일은 항상 인터넷에서 새 버전을 먼저 받아오고(바로 업데이트 반영),
// 인터넷이 없을 때만 저장해 둔 버전으로 실행합니다.
const CACHE = 'bitlane-v3';
const CORE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  // 유튜브 같은 다른 사이트 요청은 건드리지 않음
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    // 브라우저 임시 저장(최대 10분)을 건너뛰고 항상 최신 파일을 받아옵니다
    fetch(new Request(e.request.url, {cache: 'no-cache', credentials: 'same-origin'})).then(res => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
