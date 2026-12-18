const prefix='pocketlab:'+self.registration.scope+':';
const version=prefix+'v4';
const files=['./','./index.html','./styles.css','./manifest.json','./js/main.js',
  './js/lab-optics.js','./js/lab-circuits.js','./js/lab-kinetics.js'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(version).then(cache=>cache.addAll(files.map(path=>new Request(path,{cache:'reload'})))));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const names=await caches.keys();
    await Promise.all(names.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return;
  event.respondWith((async()=>{
    const cache=await caches.open(version);
    return await cache.match(event.request,{ignoreSearch:true})||fetch(event.request);
  })());
});
self.addEventListener('message',event=>{
  if(event.data==='verify')event.waitUntil((async()=>{
    const cache=await caches.open(version);
    const items=await Promise.all(files.map(url=>cache.match(url)));
    event.ports[0].postMessage(items.every(item=>item?.ok));
  })());
});
