const PREFIX='bars-va-shell-';
const CACHE=PREFIX+'v2';
const root=new URL(self.registration.scope);
const index=new URL('index.html',root);
const manifest=new URL('manifest.json',root);

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll([index,manifest].map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
 })());
});

self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const names=await caches.keys();
  await Promise.all(names.filter(name=>name.startsWith(PREFIX)&&name!==CACHE).map(name=>caches.delete(name)));
  await self.clients.claim();
 })());
});

self.addEventListener('fetch',event=>{
 const {request}=event;
 if(request.method!=='GET'||request.mode!=='navigate')return;
 const url=new URL(request.url);
 if(url.origin!==root.origin||(url.pathname!==root.pathname&&url.pathname!==index.pathname))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  let response;
  try{
   response=await fetch(new Request(request,{cache:'no-cache'}));
  }catch(error){
   return await cache.match(index)||Response.error();
  }
  if(response.ok && !response.redirected && response.headers.get('content-type')?.includes('text/html')){
   try{await cache.put(index,response.clone());}catch{}
  }
  return response;
 })());
});
