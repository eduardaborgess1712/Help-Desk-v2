/** Service Worker: atualiza os arquivos do Help Desk e mantém o app instalável. */
const CACHE_PREFIX = "help-desk-escolar-";
const CACHE_NAME = `${CACHE_PREFIX}v4`;
const ARQUIVOS_CACHE = [
    "./",
    "./index.html",
    "./chamados.html",
    "./login.html",
    "./style.css",
    "./supabase.js",
    "./auth.js",
    "./logout.js",
    "./storage.js",
    "./app.js",
    "./chamados.js",
    "./manifest.json",
    "./icon.svg"
];

self.addEventListener("install", evento => {
    evento.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ARQUIVOS_CACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", evento => {
    evento.waitUntil(
        caches.keys()
            .then(chaves => Promise.all(chaves.filter(chave => chave.startsWith(CACHE_PREFIX) && chave !== CACHE_NAME).map(chave => caches.delete(chave))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", evento => {
    if (evento.request.method !== "GET") return;
    const url = new URL(evento.request.url);
    if (url.origin !== self.location.origin) return;

    evento.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        try {
            const resposta = await fetch(evento.request);
            if (resposta.ok) await cache.put(evento.request, resposta.clone());
            return resposta;
        } catch (erro) {
            const emCache = await cache.match(evento.request);
            if (emCache) return emCache;
            if (evento.request.mode === "navigate") {
                const inicio = await cache.match("./index.html");
                if (inicio) return inicio;
            }
            return new Response("Recurso indisponível offline.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
        }
    })());
});
