const C='v29-hero-no-terminal';const F=[".","index.html","data.js","manifest.json","icon-192.png","icon-512.png","icon-192.webp","icon-512.webp","logo.png","logo.webp","ads.txt"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(url.pathname.startsWith('/.netlify/functions/'))return; // backend API: network only, cache nagarne
  const isAdmin=url.pathname.endsWith('/admin.html');
  const isIndex=!isAdmin&&(e.request.mode==='navigate'||url.pathname.endsWith('/')||url.pathname.endsWith('/index.html'));
  if(isAdmin){e.respondWith(fetch(e.request,{cache:'no-store'}).catch(()=>caches.match('admin.html')));return;}
  if(isIndex){
    // Network-first for index.html so refresh always gets newest version; fall back to cache offline.
    e.respondWith(fetch(e.request).then(res=>{const cp=res.clone();caches.open(C).then(c=>{c.put('index.html',cp.clone());c.put('.',cp)});return res}).catch(()=>caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp));return res}).catch(()=>caches.match('index.html'))));
});
