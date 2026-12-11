// DeID Pad service worker v1.9.0 - NETWORK-FIRST.
// Why: older versions served the cached app first and only swapped versions after every window was closed. On an iPhone
// home-screen app that can mean running an outdated de-identifier for weeks. Now every launch with signal loads the current
// app from the server; the cache is used only when offline.
// Never caches or sees pasted text, scanned images, audio or API traffic (only same-origin GETs of app files).
const V='1.9.0',C='deid-pad-v11-netfirst',SHELL=['./','index.html','manifest.webmanifest','version.json','icon-180.png','icon-192.png','icon-512.png','auth-redirect.html','auth-redirect.js','vendor/msal-browser.min.js','vendor/msal-redirect-bridge.min.js'];
const OCRF=['tesseract.min.js','worker.min.js','tesseract-core-lstm.wasm.js','tesseract-core-simd-lstm.wasm.js','eng.traineddata.gz'].map(f=>'vendor/tesseract/'+f);
const OCR=/\/vendor\/tesseract\/[\w.\-]+$/;
// cache:'reload' bypasses the browser's HTTP cache so the new cache never stores an old copy.
const fresh=u=>new Request(u,{cache:'reload'});
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(SHELL.map(f=>fetch(fresh(f)).then(r=>{if(r.ok)return c.put(f,r);}).catch(()=>{}))).then(()=>Promise.all(OCRF.map(f=>c.add(f).catch(()=>{}))))));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>{const old=k.filter(x=>x!==C);return Promise.all(old.map(x=>caches.delete(x))).then(()=>self.clients.claim())
 // Upgrade from an OLD version: reload its open pages onto this one (the typed text is saved on the device and comes back).
 .then(()=>old.length?self.clients.matchAll({type:'window'}).then(cs=>Promise.all(cs.map(c=>{try{return c.navigate(c.url);}catch(_){}}))):null);}).catch(()=>{}));});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(OCR.test(u.pathname)){ // big OCR files rarely change: cache-first
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp)).catch(()=>{});}return res;})));return;}
 const isNav=e.request.mode==='navigate';
 e.respondWith(fetch(e.request,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(isNav?'index.html':e.request,cp)).catch(()=>{});}return res;})
  .catch(()=>caches.match(isNav?'index.html':e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))));});
