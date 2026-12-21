/* ソフトスコア: only cache this app's public static resources, not user data or API responses. */
const CACHE='softball-shell-v88-1';
const base=new URL('./',self.location.href);
const resources=['softball_ver8_7.html','softball-manifest.json','softball-icon-180.png','softball-icon-192.png','softball-icon-512.png'].map(p=>new URL(p,base).href);
const app=resources[0];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(resources.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('softball-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const url=new URL(req.url);const canonical=url.origin+url.pathname;
 if(req.mode==='navigate'&&canonical===app){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),3500);
   try{const response=await fetch(req,{signal:controller.signal,cache:'no-cache'});if(response.ok)await cache.put(app,response.clone());return response;}
   catch(e){return (await cache.match(app))||Response.error();}
   finally{clearTimeout(timer);}
  })());return;
 }
 if(resources.includes(canonical)||(/^https:\/\/www\.gstatic\.com\/firebasejs\/13\.4\.0\/[a-zA-Z0-9_.-]+\.js$/.test(req.url)&&req.destination==='script')){
  event.respondWith((async()=>{const cache=await caches.open(CACHE);const cached=await cache.match(req);if(cached)return cached;const response=await fetch(req);if(response.ok&&response.type!=='opaque')await cache.put(req,response.clone());return response;})());
 }
});
