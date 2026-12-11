// 하루기록: index.html은 항상 네트워크에서, 나머지만 캐시
const C='harugirok-v10';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim())
  .then(()=>self.clients.matchAll().then(cs=>cs.forEach(c=>c.postMessage({type:'SW_UPDATED'}))))
));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.hostname.endsWith('supabase.co')||u.searchParams.has('u'))return;
  const nav=r.mode==='navigate';
  if(nav){
    e.respondWith(fetch(new Request(r.url,{cache:'no-store'})).catch(()=>caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(cached=>{
    if(cached)return cached;
    return fetch(r).then(res=>{
      if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}
      return res;
    });
  }));
});
