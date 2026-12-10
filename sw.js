// 하루기록: 먼저 새로 받고, 인터넷이 끊기면 저장해 둔 것으로 열기
const C='harugirok-v6';
const CORE=['./','./index.html','./manifest.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.hostname.endsWith('supabase.co')||u.searchParams.has('u'))return;
  const nav=r.mode==='navigate';
  e.respondWith(fetch(nav?new Request(r.url,{cache:'no-cache'}):r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(nav?'./':r,cp))}return res})
    .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(nav?caches.match('./').then(x=>x||caches.match('./index.html')):Response.error()))));
});
