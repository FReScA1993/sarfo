const CACHE='sarfo-beta-shell-v4.8.9';
const FILES=['./','./index.html','./style.css?v=4.8.9','./model.js?v=4.8.9','./app.js?v=4.8.9','./sarfo-intro.js?v=4.8.9','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
const FONT_HOSTS=['fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('sarfo-beta-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
if(event.request.method!=='GET')return;
let u=new URL(event.request.url);
if(FONT_HOSTS.includes(u.host)){event.respondWith(caches.open(CACHE).then(c=>c.match(event.request).then(r=>r||fetch(event.request).then(resp=>{if(resp.ok)c.put(event.request,resp.clone());return resp;}).catch(()=>r))));return;}
if(u.origin!==self.location.origin)return;
if(event.request.mode==='navigate'){event.respondWith(fetch(event.request).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html'))));return;}
if(FILES.some(p=>new URL(p,self.registration.scope).href===u.href))event.respondWith(caches.open(CACHE).then(c=>c.match(event.request).then(r=>r||fetch(event.request))));
});


