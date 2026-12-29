const CACHE='word-pocket-v25';
const shell=['./runtime.mjs','./transport.mjs','./sync-core.mjs','./sync.mjs','./','./index.html','./style.css','./app.mjs','./cards.mjs','./ai.mjs','./backup.mjs','./approved-cards.mjs','./pronunciation.mjs','./feedback.mjs','./vendor/pinyin-pro/core/pinyin/all.mjs','./vendor/pinyin-pro/common/constant.mjs','./vendor/pinyin-pro/data/dict1.mjs','./vendor/pinyin-pro/data/dict2.mjs','./vendor/pinyin-pro/data/dict3.mjs','./vendor/pinyin-pro/data/dict4.mjs','./vendor/pinyin-pro/data/dict5.mjs','./vendor/pinyin-pro/core/pinyin/handle.mjs','./vendor/pinyin-pro/common/segmentit/index.mjs','./vendor/pinyin-pro/core/convert/index.mjs','./vendor/pinyin-pro/core/custom/index.mjs','./vendor/pinyin-pro/core/dict/index.mjs','./vendor/pinyin-pro/core/html/index.mjs','./vendor/pinyin-pro/core/match/index.mjs','./vendor/pinyin-pro/core/pinyin/index.mjs','./vendor/pinyin-pro/core/polyphonic/index.mjs','./vendor/pinyin-pro/core/segment/index.mjs','./vendor/pinyin-pro/core/traditional/index.mjs','./vendor/pinyin-pro/index.mjs','./vendor/pinyin-pro/common/segmentit/max-probability.mjs','./vendor/pinyin-pro/core/pinyin/middlewares.mjs','./vendor/pinyin-pro/core/segment/middlewares.mjs','./vendor/pinyin-pro/common/segmentit/min-tokenization.mjs','./vendor/pinyin-pro/data/patterns.mjs','./vendor/pinyin-pro/common/segmentit/reverse-max-match.mjs','./vendor/pinyin-pro/data/special.mjs','./vendor/pinyin-pro/core/custom/state.mjs','./vendor/pinyin-pro/data/surname.mjs','./vendor/pinyin-pro/common/utils.mjs','./lookup.mjs','./lexicon-data.mjs','./lexicon-license.html','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png'];
shell.push('./reviews.mjs','./review-sync.mjs','./theme.js','./theme.css','./sharing.mjs','./friend.html','./friend.mjs');
shell.push('./study-updates.mjs','./understanding-words.mjs','./frequency-words.mjs','./recent-chat-words.mjs');
shell.push('./dual.mjs','./english-model.mjs','./english-storage.mjs','./english-study.mjs','./english-sync.mjs','./english.html','./english.mjs','./languages.css');
// Revalidate the changed shell even if an older HTTP response is still fresh.
const updated=new Set(['./','./index.html','./transport.mjs','./friend.mjs','./dual.mjs',
  './english.html','./english.mjs','./english-sync.mjs','./english-model.mjs','./english-study.mjs','./languages.css',
  './guest.html','./guest-home.mjs','./guest-return.mjs','./guest-refresh.mjs','./guest-routing.mjs']);
const installAsset=path=>updated.has(path)
  ? new Request(new URL(path,self.registration.scope),{cache:'reload'}) : path;
shell.push('./guest.html','./guest-home.mjs','./guest-return.mjs','./guest-refresh.mjs','./guest-routing.mjs');
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(shell.map(installAsset))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('word-pocket-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const req=e.request, u=new URL(req.url), base=new URL(self.registration.scope);
  if(req.method!=='GET'||u.origin!==base.origin)return;
  if(req.mode==='navigate'){
    const page=['./','./index.html','./english.html','./friend.html','./guest.html','./lexicon-license.html']
      .map(path=>new URL(path,base)).find(url=>url.pathname===u.pathname);
    if(page)e.respondWith(fetch(req,{cache:'no-cache'}).then(r=>r.ok?r:Promise.reject()).catch(()=>caches.match(page.href,{cacheName:CACHE})));
    return;
  }
  const asset=shell.find(p=>new URL(p,base).href===u.href);
  if(asset){
    const fresh=updated.has(asset);
    e.respondWith(fetch(req,fresh?{cache:'no-cache'}:undefined).then(r=>{
      if(!r.ok||r.redirected||r.headers.get('content-type')?.includes('text/html'))return Promise.reject();
      const copy=r.clone();
      caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{});
      return r;
    }).catch(()=>caches.match(req,{cacheName:CACHE})));
  }
});
