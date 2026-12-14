const CACHE='layali-static-v21';
const files=['./','./index.html','./styles.css','./app.js','./content.js','./stories.js','./clock.js','./prayer.js','./prayerui.js','./audio.js','./tasbih.js','./library.js','./library-content.js','./books.js','./fasting.js','./khatma.js','./qibla.js','./offline.js','./nawawi40.js','./journey.js','./journey-content.js','./extras.js','./extras-content.js','./reminders.js','./push.js','./assets/prophets/sky.svg','./assets/prophets/river.svg','./assets/prophets/sea.svg','./assets/prophets/stone.svg','./assets/nature/palms.jpg','./assets/nature/rain.jpg','./assets/nature/bird.jpg','./assets/nature/stars.jpg','./assets/nature/bees.jpg','./assets/nature/nile.jpg','./assets/nature/sinai.jpg','./assets/nature/dunes.jpg','./assets/nature/dune.jpg','./assets/nature/nile2.jpg','./assets/nature/sinai2.jpg','./assets/nature/rain2.jpg','./assets/nature/moon.jpg','./assets/nature/olive.jpg','./assets/icon-maskable-512.png','./assets/art/hero.jpg','./assets/og-image.jpg','./manifest.webmanifest','./assets/icon.svg','./assets/icon-192.png','./assets/icon-512.png','./assets/apple-touch-icon.png','./assets/night.svg','./assets/fonts.css','./assets/amiri-arabic.woff2','./assets/amiri-latin.woff2','./assets/noto-ui.woff2','./assets/tanzil-uthmani.txt','./assets/tanzil-metadata.xml'];
const staticUrls=new Set(files.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(files.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('layali-static-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const r=event.request;const u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin)return;if(r.mode==='navigate'&&[new URL('./',self.registration.scope).pathname,new URL('./index.html',self.registration.scope).pathname].includes(u.pathname)){event.respondWith(caches.open(CACHE).then(cache=>cache.match('./index.html')).then(hit=>hit||fetch(r)));return}if(u.pathname.endsWith('/khatma.js')){event.respondWith(fetch(r).then(res=>{if(res.ok)caches.open(CACHE).then(c=>c.put(r,res.clone()));return res}).catch(()=>caches.match(r)));return}if(staticUrls.has(r.url)){event.respondWith(caches.open(CACHE).then(c=>c.match(r)).then(hit=>hit||fetch(r)))}});
self.addEventListener('fetch',event=>{const r=event.request;if(r.method!=='GET')return;const u=new URL(r.url);const media=u.host==='everyayah.com'||(u.host==='upload.wikimedia.org'&&/\.(mp3|oga|ogg|wav)$/.test(u.pathname));if(!media)return;event.respondWith(caches.open('athar-media-v1').then(c=>c.match(r)).then(hit=>hit||fetch(r).catch(()=>new Response('',{status:504}))))});
self.addEventListener('notificationclick',event=>{event.notification.close();const target=(event.notification.data&&event.notification.data.url)||new URL('./',self.registration.scope).href;event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{for(const client of list){if('focus' in client){if('navigate' in client)client.navigate(target).catch(()=>{});return client.focus()}}return self.clients.openWindow?self.clients.openWindow(target):undefined}))});

// الإشعار اللي بييجي من المرسِل اليومي والتطبيق مقفول.
self.addEventListener('push',event=>{
  let data={};
  try{data=event.data?event.data.json():{}}catch{data={body:event.data?event.data.text():''}}
  const title=data.title||'أثر';
  const body=data.body||'تنبيه من أثر.';
  const target=data.url?new URL(data.url,self.registration.scope).href:new URL('./',self.registration.scope).href;
  event.waitUntil(self.registration.showNotification(title,{
    body,
    icon:new URL('./assets/icon-192.png',self.registration.scope).href,
    badge:new URL('./assets/icon-192.png',self.registration.scope).href,
    lang:'ar',
    dir:'rtl',
    tag:data.tag||'athar-daily',
    renotify:false,
    vibrate:[90,60,90],
    data:{url:target}
  }));
});

// لو المتصفح جدّد الاشتراك لوحده، الإرسال مش هيعرف الاشتراك الجديد، فبننبّه
// إن محتاجة تتفعّل تاني من جوّه التطبيق.
self.addEventListener('pushsubscriptionchange',event=>{
  event.waitUntil((async()=>{
    let note=null;
    try{
      const sub=await self.registration.pushManager.subscribe(event.oldSubscription?{userVisibleOnly:true,applicationServerKey:event.oldSubscription.options.applicationServerKey}:{userVisibleOnly:true});
      if(sub)note=null;
    }catch{}
    await self.registration.showNotification('إشعارات أثر محتاجة تحديث',{
      body:'افتح أثر مرة واحدة وفعّل الإشعارات تاني من صفحة التنبيهات.',
      icon:new URL('./assets/icon-192.png',self.registration.scope).href,
      lang:'ar',
      dir:'rtl',
      tag:'athar-sub',
      data:{url:new URL('./#reminders',self.registration.scope).href}
    });
  })());
});
