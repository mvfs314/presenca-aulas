/* Presença das Aulas — funciona sem internet.
   A página e os ícones: busca na rede primeiro (para pegar a versão nova) e usa a cópia guardada se estiver offline.
   Bibliotecas (Firebase, PDF, fonte): usa a cópia guardada e atualiza por trás.
   Dados (Firestore, Google Agenda, login) nunca passam por aqui: o Firebase cuida do offline deles. */
const VERSAO = "presenca-v1";
const BASE = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];
const LIBS = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|cdnjs\.cloudflare\.com\/ajax\/libs\/jspdf\/|fonts\.googleapis\.com\/|fonts\.gstatic\.com\/)/;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    e.respondWith(
      fetch(req).then((r) => {
        if (r.ok) { const cp = r.clone(); caches.open(VERSAO).then((c) => c.put(req, cp)); }
        return r;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || (req.mode === "navigate" ? caches.match("./") : Response.error())))
    );
    return;
  }
  if (LIBS.test(req.url)) {
    e.respondWith(
      caches.open(VERSAO).then((c) => c.match(req).then((hit) => {
        const rede = fetch(req).then((r) => { if (r.ok || r.type === "opaque") c.put(req, r.clone()); return r; }).catch(() => hit);
        return hit || rede;
      }))
    );
  }
});
