/* Fabiz Collection — service worker (app works offline).
   Bump the number in C on every change so phones pick up the new version.
   Another shop app can live on the same web address, so only this app's own
   caches (names starting with "fabiz-") are ever cleared. */
const P='fabiz-';
const C=P+'v7';
const FONTS=P+'fonts';
const SHELL=['./','index.html','brand.js','pdf.js','lock.js','jspdf.umd.min.js','manifest.json','logo.jpg','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))));
  self.skipWaiting();
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.indexOf(P)===0&&k!==C&&k!==FONTS).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.open(FONTS).then(c=>c.match(r).then(hit=>{
      const net=fetch(r).then(res=>{ if(res.ok||res.type==='opaque')c.put(r,res.clone()); return res; }).catch(()=>hit);
      return hit||net;
    })));
    return;
  }
  if(u.origin!==location.origin||!u.pathname.startsWith(new URL(self.registration.scope).pathname))return;
  e.respondWith(caches.open(C).then(c=>c.match(r,{ignoreSearch:true}).then(hit=>{
    const net=fetch(r).then(res=>{ if(res.ok)c.put(r,res.clone()); return res; }).catch(()=>hit||c.match('index.html'));
    return hit||net;
  })));
});
