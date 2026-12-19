const prefix='tsmf-'+new URL(self.registration.scope).pathname,version=prefix+'20261219-v4'
const files=['panchang.js','visitors.js','readings.js','board.js','pages.js','posts.html','about.html','paath.html','index.html','app.webmanifest','body.ttf','title.ttf','site.css','community.css','features.js','community.js','devotion.js','config.js','songs.js','logo.webp','seva.webp','om.mp3','lavkush.webp','mukesh.webp','anil.webp','sonu.webp','priya.webp','icon192.png','icon512.png']
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{
const url=new URL(e.request.url),base=self.registration.scope
if(!url.href.startsWith(base)||e.request.method!=='GET')return
const file=url.href.slice(base.length)||'index.html'
if(!files.includes(file))return
e.respondWith(fetch(e.request).then(async r=>{if(r.ok){let c=await caches.open(version);await c.put(file,r.clone())}return r}).catch(()=>caches.match(file)))
}
self.onpush=e=>e.waitUntil(self.registration.showNotification('Trinetra Sena Mahasangh Foundation',{icon:'icon192.png',body:'नई सूचना • New update',tag:'tsm-news'}))
self.onnotificationclick=e=>{e.notification.close();e.waitUntil(self.clients.openWindow(new URL('./posts.html',self.registration.scope).href))}
