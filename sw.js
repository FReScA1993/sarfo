const CACHE='sarfo-beta-shell-v4.8.28';
const FILES=['./','./index.html','./style.css?v=4.8.28','./model.js?v=4.8.28','./app.js?v=4.8.28','./sarfo-intro.js?v=4.8.28','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
const FONT_HOSTS=['fonts.googleapis.com','fonts.gstatic.com'];
async function refreshShell(){
 const cache=await caches.open(CACHE);
 await cache.addAll(FILES.map(f=>new Request(f,{cache:'reload'})));
}
async function removeOldShells(){
 const names=await caches.keys();
 await Promise.allSettled(names.filter(k=>k.startsWith('sarfo-beta-shell-')&&k!==CACHE).map(k=>caches.delete(k)));
}
self.addEventListener('install',event=>event.waitUntil(refreshShell().then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(removeOldShells().then(()=>self.clients.claim())));
self.addEventListener('message',event=>{
 const port=event.ports?.[0];
 if(event.data?.type!=='SARFO_REFRESH_APP_FILES'||!port||!event.source?.url?.startsWith(self.registration.scope))return;
 event.waitUntil(refreshShell().then(()=>removeOldShells()).then(()=>port.postMessage({ok:true}),()=>port.postMessage({ok:false})));
});
self.addEventListener('fetch',event=>{
if(event.request.method!=='GET')return;
let u=new URL(event.request.url);
if(FONT_HOSTS.includes(u.host)){event.respondWith(caches.open(CACHE).then(c=>c.match(event.request).then(r=>r||fetch(event.request).then(resp=>{if(resp.ok)c.put(event.request,resp.clone());return resp;}).catch(()=>r))));return;}
if(u.origin!==self.location.origin)return;
if(event.request.mode==='navigate'){event.respondWith(fetch(event.request,{cache:'no-store'}).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html'))));return;}
if(FILES.some(p=>new URL(p,self.registration.scope).href===u.href))event.respondWith(caches.open(CACHE).then(c=>c.match(event.request).then(r=>r||fetch(event.request))));
});



