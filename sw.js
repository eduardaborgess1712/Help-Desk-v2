
/**
 * Service Worker
 * Cache dos recursos essenciais e suporte ao funcionamento offline.
 */

const CACHE_PREFIX = "help-desk-escolar-";
const CACHE_NAME = `${CACHE_PREFIX}v2`;

const ARQUIVOS_CACHE = [
    "./",
    "./index.html",
    "./chamados.html",
    "./style.css",
    "./storage.js",
    "./app.js",
    "./chamados.js",
    "./manifest.json",
    "./icon.svg"
];

// Instalação e armazenamento dos arquivos essenciais.
self.addEventListener("install", evento => {
    evento.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(ARQUIVOS_CACHE))
            .then(() => self.skipWaiting())
    );
});

// Remove apenas caches antigos deste aplicativo.
self.addEventListener("activate", evento => {
    evento.waitUntil(
        caches.keys()
            .then(chaves =>
                Promise.all(
                    chaves
                        .filter(chave =>
                            chave.startsWith(CACHE_PREFIX) &&
                            chave !== CACHE_NAME
                        )
                        .map(chave => caches.delete(chave))
                )
            )
            .then(() => self.clients.claim())
    );
});

// Responde do cache primeiro e usa a rede quando o recurso ainda não foi salvo.
self.addEventListener("fetch", evento => {
    if (evento.request.method !== "GET") return;

    const url = new URL(evento.request.url);
    if (url.origin !== self.location.origin) return;

    evento.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        const respostaEmCache = await cache.match(evento.request);

        if (respostaEmCache) return respostaEmCache;

        let resposta;

        try {
            resposta = await fetch(evento.request);
        } catch (erro) {
            if (evento.request.mode === "navigate") {
                const urlOffline = new URL(
                    "./index.html",
                    self.registration.scope
                );
                const fallback = await cache.match(urlOffline.href);

                if (fallback) return fallback;
            }

            return new Response("Recurso indisponível offline.", {
                status: 503,
                headers: {
                    "Content-Type": "text/plain; charset=utf-8"
                }
            });
        }

        if (resposta.ok) {
            try {
                await cache.put(evento.request, resposta.clone());
            } catch (erroCache) {
                console.warn("Não foi possível atualizar o cache:", erroCache);
            }
        }

        return resposta;
    })());
});
