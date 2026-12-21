/* Moz Carreiras · service worker
   Para publicar uma versão nova, mude VERSION (ex.: 'v2'). */
const VERSION = 'v18';
const STATIC = 'moz-static-' + VERSION;
const RUNTIME = 'moz-runtime-' + VERSION;
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png',
  'fonts/fonts.css', 'fonts/plus-jakarta-sans-latin.woff2', 'fonts/bricolage-grotesque-latin.woff2'];
const APPS = ['apps/cv.html', 'apps/flyers.html', 'apps/redator-brasil.html', 'apps/redator-mocambique.html'];
const NEVER = ['generativelanguage.googleapis.com', 'api.languagetool.org', 'api.allorigins.win'];
/* Ficheiros locais com versão no nome: ficam guardados e não mudam. */
const BASE = new URL('./', self.location).pathname;
const LOCAL_FIXED = [BASE + 'fonts/', BASE + 'vendor/'];
/* Guardados já na instalação, para funcionarem offline mesmo sem nunca terem sido usados.
   O leitor de PDF do CV (vendor/pdfjs-3.11.174, cerca de 1,4 MB) fica guardado na primeira utilização. */
const VENDOR = ['vendor/html2canvas-1.4.1.min.js', 'vendor/qrcode-generator-1.4.4.js'];
const FONTS_EXTRA = ['fonts/plus-jakarta-sans-latin-ext.woff2', 'fonts/bricolage-grotesque-latin-ext.woff2'];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil((async function () {
    const c = await caches.open(STATIC);
    await Promise.all(CORE.map(function (u) { return precache(c, u); }));
    await Promise.allSettled(APPS.concat(VENDOR, FONTS_EXTRA).map(function (u) { return precache(c, u); }));
  })());
});

self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    const keys = await caches.keys();
    await Promise.all(keys.filter(function (k) { return k !== STATIC && k !== RUNTIME; }).map(function (k) { return caches.delete(k); }));
    await self.clients.claim();
  })());
});

function keep(res) { return res && (res.ok || res.type === 'opaque'); }

/* Alojamentos como a Cloudflare Pages redirecionam /x.html para /x. Uma resposta guardada com essa marca
   de redirecionamento não pode ser usada para abrir uma página, por isso guardamos sempre uma cópia limpa. */
async function clean(res) {
  if (!res || !res.redirected) return res;
  return new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers });
}

async function precache(c, u) {
  const rq = new Request(u, { cache: 'reload' });
  const res = await fetch(rq);
  if (!res.ok) throw new Error('precache ' + u + ' ' + res.status);
  await c.put(rq, await clean(res));
}

async function swr(e, name) {
  const req = e.request;
  const cache = await caches.open(name);
  const hit = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
  const net = fetch(req, { cache: 'no-cache' }).then(function (res) {
    if (keep(res)) return clean(res.clone()).then(function (cp) { return cache.put(req, cp); }).catch(function () {}).then(function () { return res; });
    return res;
  }).catch(function () { return null; });
  if (hit) { e.waitUntil(net); return hit; }
  const res = await net;
  if (res) return res;
  if (req.mode === 'navigate') {
    const idx = await cache.match('index.html');
    if (idx) return idx;
  }
  return Response.error();
}

async function cacheFirst(req, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(req.url);
  if (hit) return hit;
  try {
    let res;
    try { res = await fetch(new Request(req.url, { mode: 'cors', credentials: 'omit' })); if (!res.ok) throw 0; }
    catch (_) { res = await fetch(req); }
    if (keep(res)) { try { await cache.put(req.url, await clean(res.clone())); } catch (_) {} }
    return res;
  } catch (_) { return Response.error(); }
}

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (NEVER.indexOf(url.hostname) > -1) return;
  if (url.origin === self.location.origin) {
    if (LOCAL_FIXED.some(function (p) { return url.pathname.indexOf(p) === 0; })) { e.respondWith(cacheFirst(req, STATIC)); return; }
    e.respondWith(swr(e, STATIC));
  }
});
