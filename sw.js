const CACHE='anshin-v1.7.1';const FILES=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('anshin-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url),scope=new URL(self.registration.scope);
 if(e.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 if(url.pathname===new URL('./version.json',scope).pathname)return;
 const nav=e.request.mode==='navigate';
 const isAsset=FILES.slice(1).some(path=>new URL(path,scope).pathname===url.pathname);
 if(!nav&&!isAsset)return;
 const key=nav?new URL('./index.html',scope).href:url.origin+url.pathname;
 e.respondWith((async()=>{try{const r=await fetch(e.request,nav?{cache:'no-cache'}:{});if(r.ok){try{const c=await caches.open(CACHE);await c.put(key,r.clone())}catch{}}return r}catch{const c=await caches.open(CACHE);return await c.match(key)||Response.error()}})());
});
