/* Funciona sem internet: guarda o próprio app no aparelho. Dados do Google e bibliotecas externas passam direto. */
const C='planner-v12';const FILES=['./','index.html','app.css','config.js','app.js','views.js','views2.js','views3.js','views4.js','views5.js','views6.js','views7.js','bncc.json','manifest.json','icon-192.png','icon-512.png','privacidade.html'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))))});
