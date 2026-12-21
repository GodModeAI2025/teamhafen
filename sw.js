// Offline nur die eigene HTML-Datei puffern.
const cacheName='teamhafen-shell-1', home=new URL('index.html',self.registration.scope).href
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.add(home)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||![home,self.registration.scope].includes(e.request.url))return
 e.respondWith((async()=>{
  const c=await caches.open(cacheName)
  try{
   const r=await fetch(e.request)
   if(r.ok)await c.put(home,r.clone())
   return r
  }catch{return await c.match(home)||Response.error()}
 })())
})
