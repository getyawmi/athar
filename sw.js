const CACHE='layali-static-v411';
const RUNTIME='layali-runtime-v1';
const files=['./','./index.html','./styles.css','./assets/fonts.css','./app.js','./i18n.js','./quiet.js','./daily-ayah.js','./daily-hadith.js','./daily-hadith-content.js','./sunnah-content.js','./names.js','./names-content.js','./hifz.js','./quransearch.js','./content.js','./clock.js','./prayer.js','./prayerui.js','./cities.js','./journey.js','./journey-content.js','./extras.js','./extras-content.js','./reminders.js','./push.js','./native.js','./offline.js','./library.js','./library-content.js','./books-index.js','./manifest.webmanifest','./assets/icon-48.png','./assets/icon-192.png','./assets/icon-512.png','./assets/icon-maskable-512.png','./assets/apple-touch-icon.png','./assets/night.svg','./assets/amiri-arabic.woff2','./assets/amiri-latin.woff2','./assets/noto-ui.woff2','./assets/art/hero.webp','./assets/art/hero-800.webp','./assets/art/hero.jpg','./assets/og-image.jpg','./download/','./download/index.html','./privacy/','./privacy/index.html'];
const staticUrls=new Set(files.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>Promise.all(files.map(path=>fetch(new Request(path,{cache:'reload'})).then(r=>{if(r&&r.ok)return cache.put(path,r)}).catch(()=>{})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>(k.startsWith('layali-static-')&&k!==CACHE)||(k.startsWith('layali-runtime-')&&k!==RUNTIME)).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const r=event.request;const u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin)return;if(r.mode==='navigate'&&[new URL('./',self.registration.scope).pathname,new URL('./index.html',self.registration.scope).pathname].includes(u.pathname)){event.respondWith(caches.open(CACHE).then(cache=>cache.match('./index.html')).then(hit=>hit||fetch(r)));return}if(u.pathname.endsWith('/khatma.js')){event.respondWith(fetch(r).then(res=>{if(res.ok)caches.open(CACHE).then(c=>c.put(r,res.clone()));return res}).catch(()=>caches.match(r)));return}if(staticUrls.has(r.url)){event.respondWith(caches.open(CACHE).then(c=>c.match(r)).then(hit=>hit||fetch(r)));return}if(/\.(js|json|txt|xml|woff2|jpg|png|svg|webp|mp3)$/.test(u.pathname)){event.respondWith(fetch(r).then(res=>{if(res.ok)caches.open(RUNTIME).then(c=>c.put(r,res.clone()));return res}).catch(()=>caches.match(r).then(hit=>hit||new Response('',{status:504}))));return}});
self.addEventListener('fetch',event=>{const r=event.request;if(r.method!=='GET')return;const u=new URL(r.url);const media=u.host==='everyayah.com'||(u.host==='upload.wikimedia.org'&&/\.(mp3|oga|ogg|wav)$/.test(u.pathname));if(!media)return;event.respondWith(caches.open('athar-media-v1').then(c=>c.match(r)).then(hit=>hit||fetch(r).catch(()=>new Response('',{status:504}))))});
self.addEventListener('notificationclick',event=>{
  if(event.notification.data&&event.notification.data.quiet){event.notification.close();return}
  event.notification.close();const target=(event.notification.data&&event.notification.data.url)||new URL('./',self.registration.scope).href;event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{for(const client of list){if('focus' in client){if('navigate' in client)client.navigate(target).catch(()=>{});return client.focus()}}return self.clients.openWindow?self.clients.openWindow(target):undefined}))});


// ===== تنبيهات الشاشة الهادية =====
// الإشعار ده صامت تمامًا: مفيش صوت ولا اهتزاز، ومش بيفتح التطبيق لما تدوس عليه.
// القرار (مقفول؟ ساعات هدوء؟ فات وقته؟) بيتاخد هنا من إعدادات محفوظة على الجهاز،
// فالمرسِل ما بيعرفش حاجة عن إعدادات صاحبه.
const QUIET_CACHE='athar-quiet', QUIET_FILE='./__quiet-state';
async function quietState(){
 try{const c=await caches.open(QUIET_CACHE);const r=await c.match(QUIET_FILE);return r?await r.json():{on:true,every:30,from:23,to:6,lastShown:0}}catch{return {on:true,every:30,from:23,to:6,lastShown:0}}
}
async function quietSave(patch){
 try{const c=await caches.open(QUIET_CACHE);const cur=await quietState();await c.put(QUIET_FILE,new Response(JSON.stringify({...cur,...patch}),{headers:{'Content-Type':'application/json'}}))}catch{}
}
function inQuiet(s){
 const h=new Date().getHours();
 if(s.from===s.to)return false;
 if(s.from<s.to)return h>=s.from&&h<s.to;
 return h>=s.from||h<s.to;
}
async function quietDecision(){
 const s=await quietState();
 if(!s.on)return {show:false,why:'off',s};
 if(inQuiet(s))return {show:false,why:'quiet-hours',s};
 if(Date.now()-(s.lastShown||0)<(s.every||30)*60*1000)return {show:false,why:'too-soon',s};
 return {show:true,why:'due',s};
}

// نص الكارت الهادي: ذكر من القائمة، أو آية اليوم، أو حديث اليوم.
// الآية بتتحسب بنفس طريقة التطبيق (رقم اليوم في المصحف كله) والنص بيتجيب من ملفات
// المصحف نفسها، والحديث من نفس قائمة التطبيق في assets/quiet-pool.json.
let POOL=null;
async function pool(){
 if(POOL)return POOL;
 try{const r=await fetch(new URL('./assets/quiet-pool.json',self.registration.scope));POOL=await r.json()}catch{POOL={hadith:[],dhikr:[]}}
 return POOL;
}
function dayNumber(){
 const d=new Date();
 const start=Date.UTC(2024,0,1);
 const today=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());
 return Math.max(0,Math.floor((today-start)/86400000));
}
async function ayahOfDay(){
 const base=new URL('./assets/quran/',self.registration.scope);
 const idx=await fetch(new URL('index.json',base)).then(r=>r.json());
 const total=idx.suras.reduce((n,s)=>n+s.length,0);
 let k=dayNumber()%total, s=1;
 for(const su of idx.suras){if(k<su.length){s=su.n;break}k-=su.length}
 const a=k+1;
 const sura=await fetch(new URL(String(s).padStart(3,'0')+'.json',new URL('s/',base))).then(r=>r.json());
 const text=(sura.v||[])[a-1]||'';
 const name=(idx.suras[s-1]||{}).name||'';
 return {text,name,a};
}
async function quietContent(what){
 const p=await pool();
 if(what==='ayah'){
  try{const ay=await ayahOfDay();if(ay.text)return {title:'آية اليوم',body:ay.text}}catch{}
 }
 if(what==='hadith'&&p.hadith.length){
  const h=p.hadith[dayNumber()%p.hadith.length];
  return {title:'حديث اليوم',body:h.t};
 }
 const raw=(p.dhikr&&p.dhikr.length)?p.dhikr:[{t:'سُبْحَانَ اللهِ وَبِحَمْدِهِ',s:'صحيح مسلم ٢٦٩٤'}];
 const list=raw.map(x=>typeof x==='string'?{t:x,s:''}:x).filter(x=>x&&x.t);
 const st=await quietState();
 let hist=Array.isArray(st.dhikrHistory)?st.dhikrHistory.slice(-8):[];
 const last=hist.length?hist[hist.length-1]:-1;
 let idxs=list.map((_,i)=>i).filter(i=>!hist.includes(i)&&i!==last);
 if(!idxs.length)idxs=list.map((_,i)=>i).filter(i=>i!==last);
 if(!idxs.length)idxs=list.map((_,i)=>i);
 const i=idxs[Math.floor(Math.random()*idxs.length)];
 await quietSave({dhikrHistory:[...hist,i].slice(-12)});
 return {title:'ذكر',body:list[i].t};
}

async function showQuiet(data){
 const d=await quietDecision();
 if(!d.show)return d;
 let title=data.title||'أثر';
 let body=data.body||'';
 if(!body){try{const c=await quietContent(data.what||'dhikr');title=c.title;body=c.body}catch{}}
 await self.registration.showNotification(title,{
  body,
  icon:new URL('./assets/icon-192.png',self.registration.scope).href,
  badge:new URL('./assets/icon-192.png',self.registration.scope).href,
  lang:'ar',dir:'rtl',tag:'athar-quiet',renotify:false,
  silent:true,requireInteraction:false,actions:[],
  data:{quiet:true}
 });
 await quietSave({lastShown:Date.now()});
 return {...d,shown:true};
}
self.addEventListener('message',event=>{
 const d=event.data||{};
 if(d.type!=='athar-quiet-test')return;
 const reply=port=>showQuiet({what:d.what||'dhikr',title:d.title,body:d.body||''}).then(r=>{if(port)port.postMessage(r)}).catch(e=>{if(port)port.postMessage({show:false,why:String(e)})});
 event.waitUntil(reply(event.ports&&event.ports[0]));
});

// الإشعار اللي بييجي من المرسِل اليومي والتطبيق مقفول.
self.addEventListener('push',event=>{
  let data={};
  try{data=event.data?event.data.json():{}}catch{data={body:event.data?event.data.text():''}}
  if(data.kind==='quiet'){event.waitUntil(showQuiet(data));return}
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
