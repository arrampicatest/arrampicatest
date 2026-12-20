const C='atimer-v111',FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','fonts/outfit-400.woff2','fonts/outfit-500.woff2','fonts/outfit-600.woff2','fonts/outfit-800.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('atimer-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// prima la rete (così gli aggiornamenti arrivano), poi la copia salvata
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin)return;
 const net=fetch(r).then(async res=>{if(res.ok||res.type==='opaque'){const c=await caches.open(C);await c.put(r,res.clone())}return res});
 e.waitUntil(net.catch(()=>{}));
 e.respondWith((async()=>{const hit=await caches.match(r,{ignoreSearch:u.origin===location.origin});
  if(!hit)return net;
  return Promise.race([net.then(x=>x.ok||x.type==='opaque'?x:hit),new Promise(ok=>setTimeout(()=>ok(hit),3000))]).catch(()=>hit)})())});
