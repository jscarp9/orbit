// Orbit offline support. Bump V with every release.
// This address is shared with other apps, so only caches that start with "orbit-" are ever touched.
const V='orbit-1.4',FILES=["./", "index.html", "app.js", "foods.json", "manifest.webmanifest", "fonts/fonts.css", "lib/zxing.js", "lib/zxing_reader.wasm", "lib/amounts.json", "icons/180.png", "icons/192.png", "icons/512.png", "fonts/figtree-latin-400-normal.woff2", "fonts/figtree-latin-500-normal.woff2", "fonts/figtree-latin-600-normal.woff2", "fonts/figtree-latin-700-normal.woff2", "fonts/saira-semi-condensed-latin-500-normal.woff2", "fonts/saira-semi-condensed-latin-600-normal.woff2", "fonts/saira-semi-condensed-latin-700-normal.woff2"],OCR='orbit-ocr-1'; // the text reader is large, so it is kept only after its first use
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('orbit-')&&n!==V&&n!==OCR).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='go')self.skipWaiting()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),s=new URL(self.registration.scope);
  if(e.request.method!=='GET'||u.origin!==s.origin||!u.pathname.startsWith(s.pathname))return;
  if(u.pathname.includes('/lib/ocr/'))return e.respondWith(caches.open(OCR).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(n=>{if(n.ok)c.put(e.request,n.clone()).catch(()=>{});return n}))));
  e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'index.html':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
