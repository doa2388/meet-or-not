const CACHE='our-promise-v7';
const STATIC=['./','./index.html','./style.css?v=20261223-7','./app.js?v=20261223-7','./store.js?v=20261223-7','./cat-art.js?v=20261223-7','./config.js?v=20261223-7','./manifest.webmanifest','./assets/icon-192.png','./assets/icon-512.png',...['white','black','tuxedo','orange','calico','cow'].flatMap(c=>['./assets/characters/cats/'+c+'.png','./assets/characters/cats/'+c+'-iris.png'])];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(STATIC)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('our-promise-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request,{cache:'no-store'}).catch(()=>caches.match(e.request).then(r=>r||(e.request.mode==='navigate'?caches.match('./index.html'):Response.error()))));});

