/* Service worker: guarda os arquivos do app no aparelho para ele abrir sem internet. */
const VERSAO = 'meus-gastos-v1';
const ARQUIVOS = ['./', 'index.html', 'app.js', 'logica.js', 'manifest.webmanifest', 'icones/icone-192.png', 'icones/icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(resp => {
    const copia = resp.clone(); caches.open(VERSAO).then(c => c.put(e.request, copia)); return resp;
  }).catch(() => caches.match('index.html'))));
});
