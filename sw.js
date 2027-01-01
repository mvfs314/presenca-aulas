/* Presença das Aulas — funciona sem internet.
   A página e os ícones: busca na rede primeiro (para pegar a versão nova) e usa a cópia guardada se estiver offline.
   Bibliotecas (Firebase, PDF, fonte): usa a cópia guardada e atualiza por trás.
   Dados (Firestore, Google Agenda, login) nunca passam por aqui: o Firebase cuida do offline deles. */
const APP = "presenca-"; // o endereço é dividido com outros apps: só mexer nos caches que começam assim
const VERSAO = APP + "v13";
const BASE = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];
const LIBS = /^https:\/\/(www\.gstatic\.com\/firebasejs\/|cdnjs\.cloudflare\.com\/ajax\/libs\/jspdf\/|fonts\.googleapis\.com\/|fonts\.gstatic\.com\/)/;
// já guarda as bibliotecas na instalação, para o app abrir sem internet logo depois de atualizar
const LIBS_BASE = [
  "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
  "https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js",
  "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth-compat.js",
  "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore-compat.js"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(BASE.map((u) => new Request(u, { cache: "no-cache" }))).then(() => Promise.all(LIBS_BASE.map((u) => c.add(u).catch(() => {}))))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(APP) && k !== VERSAO).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    e.respondWith(
      // no-cache: sempre confere com o site se há versão nova (o GitHub deixa o navegador guardar a página por 10 minutos)
      (req.mode === "navigate" ? fetch(req.url, { cache: "no-cache" }) : fetch(req, { cache: "no-cache" })).then((r) => {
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
