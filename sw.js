/* Service worker: кэш для работы офлайн и уведомления. Меняй VERSION при каждом обновлении. */
const VERSION='rk-v5';
const CORE=['./','index.html','manifest.json','icon-192.png'];

self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(VERSION).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))));
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  /* данные Firebase/Firestore не кэшируем */
  if(/googleapis\.com$|firebaseio\.com$|firestore/.test(u.hostname)&&!/fonts\./.test(u.hostname))return;
  const page=r.mode==='navigate'||u.pathname.endsWith('/index.html')||u.pathname.endsWith('/');
  if(page){
    /* страница: сначала сеть, чтобы обновление из GitHub подхватывалось сразу */
    e.respondWith(
      fetch(r).then(res=>{const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp));return res})
        .catch(()=>caches.match(r).then(m=>m||caches.match('index.html')))
    );
    return;
  }
  /* остальное: из кэша, в фоне обновляем */
  e.respondWith(
    caches.match(r).then(m=>{
      const net=fetch(r).then(res=>{
        if(res&&(res.status===200||res.type==='opaque')){const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp))}
        return res;
      }).catch(()=>m);
      return m||net;
    })
  );
});

self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    for(const c of cs){if('focus' in c)return c.focus()}
    return self.clients.openWindow('./');
  }));
});
