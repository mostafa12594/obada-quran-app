const SHELL=["./","index.html","manifest.json","icon.png","icon-192.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open("app").then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
async function audio(req){
  const hit=await (await caches.open("audio")).match(req.url);
  if(!hit)return fetch(req);
  const m=/bytes=(\d*)-(\d*)/.exec(req.headers.get("range")||"");
  if(!m)return hit;
  const blob=await hit.blob(),size=blob.size;
  const start=m[1]?+m[1]:size-+m[2], end=m[1]&&m[2]?Math.min(+m[2],size-1):size-1;
  return new Response(blob.slice(start,end+1),{status:206,headers:{"Content-Type":"audio/mpeg","Accept-Ranges":"bytes","Content-Range":`bytes ${start}-${end}/${size}`,"Content-Length":String(end-start+1)}});
}
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  if(new URL(r.url).pathname.endsWith(".mp3")){
    if(r.headers.has("range")||r.destination==="audio")e.respondWith(audio(r));
    return;
  }
  e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open("app").then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r,{ignoreSearch:true})));
});
