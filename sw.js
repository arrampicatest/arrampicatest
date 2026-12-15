const C='arrampicatest-v7',FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('arrampicatest-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// prima la rete (così gli aggiornamenti arrivano), poi la copia salvata
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||!(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)))return;
 const net=fetch(r).then(async res=>{if(res.ok||res.type==='opaque'){const c=await caches.open(C);await c.put(r,res.clone())}return res});
 e.waitUntil(net.catch(()=>{}));
 e.respondWith((async()=>{const hit=await caches.match(r,{ignoreSearch:u.origin===location.origin});
  if(!hit)return net;
  return Promise.race([net.then(x=>x.ok||x.type==='opaque'?x:hit),new Promise(ok=>setTimeout(()=>ok(hit),3000))]).catch(()=>hit)})())});
