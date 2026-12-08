// Service worker do Controle Financeiro: cache do app para uso offline.
// Ao publicar uma nova versão dos arquivos, aumente o número em VERSAO.
const VERSAO = 'cf-v3';
const ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon.svg',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png',
  'icons/apple-touch-icon.png', 'icons/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Responde do cache na hora e atualiza em segundo plano quando há internet.
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => {
    const rede = fetch(r).then(res => {
      if (res.ok) { const c = res.clone(); caches.open(VERSAO).then(ca => ca.put(r, c)); }
      return res;
    }).catch(() => hit || caches.match('index.html'));
    return hit || rede;
  }));
});
