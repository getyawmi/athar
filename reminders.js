// Timed reminders. They fire while the app is open: the page checks the clock
// every 20 seconds and shows the dhikr or the verse that belongs to that time.
// The phone notification is a bonus where the browser allows it; nothing here
// talks to a server, so a closed app gets no reminder.
import * as Q from './quiet.js';
import {CONTENT} from './content.js';
import * as Push from './push.js';
import {computeTimes,ADHAN,PRAYERS,loadSettings,tzOffsetAt} from './prayer.js';
import {inApp,syncNative} from './native.js';

export const SCHEDULE=[
  {id:'morning',h:5,m:0,title:'أذكار الصباح',line:'أذكار الصباح جاهزة، ابدأ بيها يومك.',kind:'adhkar',group:'morning',link:'#dhikr/morning',linkLabel:'افتح أذكار الصباح'},
  {id:'dhikr',h:13,m:0,title:'ذكر في نص اليوم',line:'دقيقة ذكر في نص اليوم.',kind:'dhikr',link:'#dhikr',linkLabel:'كل الأذكار'},
  {id:'salawat',h:14,m:0,title:'هل صليت على النبي اليوم؟',line:'سؤال بسيط قبل ما اليوم يكمل.',kind:'salawat',link:'#daily',linkLabel:'صفحة اليوم'},
  {id:'verse',h:16,m:0,title:'آية العصر',line:'آية قصيرة تقرأها وتتفكّر فيها.',kind:'verse',link:'#quran',linkLabel:'افتح القرآن'},
  {id:'evening',h:17,m:0,title:'أذكار المساء',line:'أذكار المساء جاهزة.',kind:'adhkar',group:'evening',link:'#dhikr/evening',linkLabel:'افتح أذكار المساء'}
];

// Verse references are resolved against the unchanged Tanzil text at run time,
// so the wording on screen is the same text the Quran section shows.
const VERSES=[[2,152],[13,28],[14,7],[2,186],[65,3],[94,5],[16,97],[3,139],[2,216],[39,53]];

const SETTINGS='reminders', FIRED='reminders-fired', WINDOW=10*60*1000;
// دعاء الإفطار الثابت: أبو داود ٢٣٥٧، حسّنه الألباني. والدعاء المشهور «اللهم لك صمت وعلى رزقك أفطرت» ضعيف فمش موجود.
export const IFTAR_DUA='ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ';

export function remindersUI({icon,swatch,pill,subhead,narrow,esc,N,external,st,getSura,say,render}){
  const dayKey=d=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
  const dayIndex=d=>Math.floor((d-new Date(d.getFullYear(),0,0))/86400000);
  const timeLabel=r=>{try{return new Intl.DateTimeFormat('ar-EG',{hour:'numeric',minute:'2-digit',hour12:true}).format(new Date(2000,0,1,r.h,r.m))}catch{return `${r.h}:${String(r.m).padStart(2,'0')}`}};
  const byId=id=>SCHEDULE.find(r=>r.id===id);
  const IFTAR='iftar';
  const iftarSet=()=>{const v=st.get(IFTAR,{})||{};return {on:v.on!==false,mins:Number.isFinite(v.mins)?v.mins:10}};
  const saveIftar=patch=>{const cur=iftarSet();return st.set(IFTAR,{on:patch.on===undefined?cur.on:!!patch.on,mins:patch.mins===undefined?cur.mins:Number(patch.mins)})};
  function iftarAt(now){
    const t=prayerToday(now).times, mg=t&&t.maghrib;
    if(!mg)return null;
    return new Date(mg.getTime()-iftarSet().mins*60000);
  }
  function iftarReminder(at){
    return {id:'iftar',h:at.getHours(),m:at.getMinutes(),title:'قرّب الإفطار',line:`فاضل ${N(Math.max(1,Math.round((prayerToday(at).times.maghrib-at)/60000)))} دقيقة للمغرب.`,kind:'iftar',link:'#prayer',linkLabel:'مواقيت الصلاة'};
  }
  const isOn=id=>{const s=st.get(SETTINGS,{})||{};return s[id]!==false};
  const todayStr=()=>{const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
  const salawatDone=()=>st.get('salawat-date','')===todayStr();
  const sources=item=>`<div class="cites">${(item.sources||[]).map(s=>external(s.url,s.label)).join('')}</div>`;

  function adhkarItem(group){
    const list=CONTENT.dhikr[group]||[];
    return list.find(x=>typeof x.text==='string')||null;
  }
  function dhikrOfDay(now){
    const pool=['morning','evening','sleep'].flatMap(g=>(CONTENT.dhikr[g]||[]).filter(x=>typeof x.text==='string'));
    return pool.length?pool[dayIndex(now)%pool.length]:null;
  }
  async function verseOfDay(now){
    const [s,a]=VERSES[dayIndex(now)%VERSES.length];
    const sura=await getSura(s);
    return {text:sura.v[a-1],name:sura.name,s,a};
  }

  function nextReminder(){
    const now=new Date();
    let best=null;
    for(const r of SCHEDULE){
      if(!isOn(r.id))continue;
      const t=new Date(now);t.setHours(r.h,r.m,0,0);
      if(t>now&&(!best||t<best.t))best={r,t};
    }
    const ifs=iftarSet();
    if(ifs.on){
      const at=iftarAt(now);
      if(at&&at>now&&(!best||at<best.t))best={r:iftarReminder(at),t:at};
    }
    return best?best.r:null;
  }

  function overlay(r,inner){
    const glyph=r.kind==='verse'?'book':r.kind==='adhkar'?'beads':r.kind==='salawat'?'heart':'star';
    return `<div class="reminder-backdrop" data-reminder-close></div>
<section class="reminder-card" role="dialog" aria-modal="true" aria-labelledby="reminder-title">
  <div class="reminder-head"><span class="reminder-time">${icon(glyph,'chev')}${esc(timeLabel(r))}</span><button class="circle" type="button" data-reminder-close aria-label="إغلاق التنبيه">${icon('close')}</button></div>
  <h2 id="reminder-title">${esc(r.title)}</h2>
  ${inner}
  <div class="tools">${r.link?`<a class="pill primary" href="${r.link}" data-reminder-close>${esc(r.linkLabel)}</a>`:''}<button class="pill" type="button" data-reminder-close>تمام</button></div>
  <p class="smallnote">تنبيه من أثر.</p>
</section>`;
  }

  async function bodyFor(r){
    if(r.kind==='iftar'){
      const mg=prayerToday(new Date()).times.maghrib;
      return `<p class="smallnote">${mg?`المغرب اليوم ${esc(clockLabel(mg))} بتوقيت جهازك.`:'راجع مواقيت الصلاة في صفحة المواقيت.'}</p>
      <p class="quote">${esc(IFTAR_DUA)}</p>
      <div class="cites"><a href="https://sunnah.com/abudawud:2357" target="_blank" rel="noopener noreferrer">سنن أبي داود ٢٣٥٧، حسّنه الألباني</a><a href="#prayer" data-reminder-close>المواقيت</a></div>
      <p class="smallnote">هذا الدعاء يُقال بعد الفطر. والدعاء المشهور «اللهم لك صمت وعلى رزقك أفطرت» ضعّفه الألباني (أبو داود ٢٣٥٨) فتركناه.</p>`;
    }
    if(r.kind==='adhkar'){
      const item=adhkarItem(r.group);
      return item?`<p class="quote">${esc(item.text)}</p>${sources(item)}`:'';
    }
    if(r.kind==='dhikr'){
      const item=dhikrOfDay(new Date());
      return item?`<p class="smallnote">${esc(item.title)}</p><p class="quote">${esc(item.text)}</p>${sources(item)}`:'';
    }
    if(r.kind==='salawat'){
      return `<label class="reminder-check"><input type="checkbox" data-reminder-salawat ${salawatDone()?'checked':''}> <span>أيوه، صلّيت اليوم</span></label><p class="smallnote">علامة شخصية على جهازك، وبتتجدّد كل يوم.</p>`;
    }
    if(r.kind==='verse'){
      try{
        const v=await verseOfDay(new Date());
        return `<p class="quote">${esc(v.text)}</p><div class="cites"><a href="#quran/${v.s}/${v.a}">سورة ${esc(v.name)} · ${N(v.a)}</a>${external('https://tanzil.net/download/','النص: مشروع تنزيل')}</div>`;
      }catch{return '<p class="smallnote">تعذّر فتح نص الآية الآن.</p>'}
    }
    return '';
  }

  async function notify(r){
    if(!('Notification' in window)||Notification.permission!=='granted')return;
    const url=new URL('./'+(r.link||''),location.href).href;
    try{
      const reg=await navigator.serviceWorker.ready;
      if(reg&&reg.showNotification){
        await reg.showNotification(r.title,{body:r.line,icon:'./assets/icon-192.png',badge:'./assets/icon-192.png',lang:'ar',dir:'rtl',tag:`athar-${r.id}`,data:{url}});
        return;
      }
    }catch{}
    try{new Notification(r.title,{body:r.line,icon:'./assets/icon-192.png'})}catch{}
  }

  async function fire(r){
    const layer=document.getElementById('reminder-layer');
    if(!layer||!r)return;
    layer.innerHTML=overlay(r,await bodyFor(r));
    layer.hidden=false;
    document.body.classList.add('reminder-open');
    const first=layer.querySelector('[data-reminder-close]');
    if(first)first.focus({preventScroll:true});
    notify(r);
  }

  function close(){
    const layer=document.getElementById('reminder-layer');
    if(!layer||layer.hidden)return;
    layer.hidden=true;layer.innerHTML='';
    document.body.classList.remove('reminder-open');
    const box=document.getElementById('salawat-today');
    if(box)box.checked=salawatDone();
  }

  // One check of the clock. Marks reminders that passed long ago as done so a
  // late open does not stack old cards, and fires the most recent one that is due.
  function tick(){
    const now=new Date(), today=dayKey(now);
    const rec=st.get(FIRED,{});
    const same=rec&&rec.date===today&&Array.isArray(rec.ids);
    const done=same?rec.ids.slice():[];
    let changed=!same, pick=null;
    for(const r of SCHEDULE){
      if(!isOn(r.id)||done.includes(r.id))continue;
      const t=new Date(now);t.setHours(r.h,r.m,0,0);
      const diff=now-t;
      if(diff<0)continue;
      if(diff<=WINDOW){if(!pick||diff>pick.diff)pick={r,diff}}
      else{done.push(r.id);changed=true}
    }
    const ifs=iftarSet();
    if(ifs.on&&!done.includes('iftar')){
      const at=iftarAt(now), mg=prayerToday(now).times.maghrib;
      if(at&&mg){
        const diff=now-at;
        if(diff>=0&&now<mg){if(!pick||diff>pick.diff)pick={r:iftarReminder(at),diff}}
        else if(diff>WINDOW){done.push('iftar');changed=true}
      }
    }
    if(pick){done.push(pick.r.id);changed=true}
    if(changed)st.set(FIRED,{date:today,ids:done});
    if(pick)fire(pick.r);
    prayerTick();
    quietTick();
    return pick?pick.r:null;
  }

  // ---- الكارت الهادي: ذكر كل نص ساعة، وآية وحديث مرة في اليوم ----
  async function showQuiet(){
    const layer=document.getElementById('reminder-layer');
    if(!layer)return;
    const c=await Q.content();
    layer.innerHTML=Q.cardHtml(c);
    layer.hidden=false;
    document.body.classList.add('reminder-open');
    Q.writeState({lastShown:Date.now()});
  }
  async function quietTick(){
    const s=Q.settings(st);
    if(!s.on)return;
    if(Q.inQuietHours(s))return;
    const state=(await Q.readState())||{};
    if(Date.now()-(state.lastShown||0)<s.every*60*1000)return;
    const layer=document.getElementById('reminder-layer');
    if(!layer||!layer.hidden)return;   // مفيش كارت فوق كارت
    await showQuiet();
  }
  let poll=null;
  function startPoll(){if(poll)return;poll=setInterval(()=>{if(!document.hidden)tick()},20000)}
  function stopPoll(){if(poll){clearInterval(poll);poll=null}}
  function init(){
    Q.mirror(Q.settings(st));
    setTimeout(()=>{if(!document.hidden)tick()},2500);
    startPoll();
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPoll();else{startPoll();tick()}});
  }

  function permissionLine(){
    if(!('Notification' in window))return '<p class="smallnote">هذا المتصفح لا يدعم إشعارات الهاتف. وسيظهر التنبيه داخل التطبيق فقط.</p>';
    if(Notification.permission==='granted')return '<p class="smallnote">إشعارات الهاتف مفعّلة على المتصفح ده.</p>';
    if(Notification.permission==='denied')return '<p class="smallnote">إشعارات الهاتف مرفوضة من إعدادات المتصفح. ويمكن السماح بها من إعدادات الموقع.</p>';
    return '<button class="pill" type="button" data-reminder-permission>اسمح بإشعارات الهاتف</button>';
  }

  // ---- الأذان لما التطبيق مفتوح ----
  // التنبيه على التليفون قبل الصلاة بخمس دقائق بييجي من الـ worker. هنا بس:
  // لو التطبيق مفتوح في وقت الصلاة نفسه، بيشغّل الأذان بالصوت اللي اختارته.
  const PRAYER_FIRED='prayer-fired';
  let prayerCache=null, adhanEl=null;
  function prayerToday(now){
    const key=dayKey(now);
    if(prayerCache&&prayerCache.key===key)return prayerCache;
    const s=loadSettings(st);
    const tz=tzOffsetAt(s.tz,now);
    let times={};
    try{times=computeTimes(now,{lat:s.lat,lng:s.lng,tz,method:s.method,offsets:s.offsets||{}}).times}catch{}
    prayerCache={key,times};
    return prayerCache;
  }
  function adhanChoice(){const id=st.get('adhan',null);return ADHAN.find(a=>a.id===id)||ADHAN[0]}
  const DUA_ADHAN='اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ، إِنَّكَ لَا تُخْلِفُ الْمِيعَادَ';
  const SALAWAT_ADHAN='اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ';
  function revealAfterAdhan(){
    const el=document.getElementById('after-adhan');
    if(el)el.hidden=false;
    const h=document.getElementById('after-adhan-hint');
    if(h)h.hidden=true;
  }
  function playAdhan(){
    const a=adhanChoice();
    try{
      if(!adhanEl)adhanEl=new Audio();
      adhanEl.src=a.url;
      adhanEl.onended=revealAfterAdhan;
      return adhanEl.play().then(()=>true).catch(()=>false);
    }catch{return Promise.resolve(false)}
  }
  function stopAdhan(){try{if(adhanEl){adhanEl.pause();adhanEl.removeAttribute('src')}}catch{}revealAfterAdhan()}
  function clockLabel(d){
    try{return new Intl.DateTimeFormat('ar-EG',{hour:'numeric',minute:'2-digit',hour12:true}).format(d)}catch{return ''}
  }
  async function fireAdhan(name,at){
    const layer=document.getElementById('reminder-layer');
    if(!layer)return;
    const ok=await playAdhan();
    layer.innerHTML=`<div class="reminder-backdrop" data-reminder-close></div>
<section class="reminder-card" role="dialog" aria-modal="true" aria-labelledby="adhan-title">
  <div class="reminder-head"><span class="reminder-time">${icon('moon','chev')}${esc(clockLabel(at))}</span><button class="circle" type="button" data-reminder-close aria-label="إغلاق">${icon('close')}</button></div>
  <h2 id="adhan-title">حان الآن وقت صلاة ${esc(name)}</h2>
  <p class="smallnote">${ok?'الأذان يعمل الآن.':'منع المتصفح التشغيل التلقائي. اضغط تشغيل الأذان.'}</p>
  <div class="tools">${ok?'':'<button class="pill primary" type="button" data-adhan-play>تشغيل الأذان</button>'}<button class="pill" type="button" data-adhan-stop>إيقاف الأذان</button><a class="pill" href="#prayer" data-reminder-close>صفحة المواقيت</a></div>
  <p class="smallnote" id="after-adhan-hint" ${ok?'':'hidden'}>لما الأذان يخلص، الصلاة على النبي ﷺ وبعدها الدعاء.</p>
  <div class="after-adhan" id="after-adhan" ${ok?'hidden':''}>
   <b>بعد الأذان</b>
   <p class="quote">${esc(SALAWAT_ADHAN)}</p>
   <p class="quote">${esc(DUA_ADHAN)}</p>
   <div class="cites"><a href="https://sunnah.com/bukhari:3370" target="_blank" rel="noopener noreferrer">الصلاة: صحيح البخاري ٣٣٧٠</a><a href="https://sunnah.com/bukhari:614" target="_blank" rel="noopener noreferrer">الدعاء: صحيح البخاري ٦١٤</a></div>
   <p class="smallnote">من قالها حين يسمع النداء حلت له شفاعة النبي ﷺ يوم القيامة.</p>
   <p class="smallnote">الدعاء بعد الأذان — قراءة الشيخ سليمان الشويهي، من حصن المسلم الصوتي. المصدر: IslamHouse.com</p>
   <p class="smallnote">زيادة «إنك لا تخلف الميعاد» ليست في رواية البخاري المشهورة، وجاءت في بعض النسخ وفي سنن البيهقي، وضعّفها الألباني.</p>
  </div>
  <p class="smallnote">الأذان يعمل داخل التطبيق فقط. والتطبيق مغلق تصلك تنبيه قبل الصلاة بخمس دقائق.</p>
</section>`;
    layer.hidden=false;
    document.body.classList.add('reminder-open');
  }
  function prayerTick(){
    if(inApp())return; // جوه التطبيق المثبَّت الأذان بيتشغّل من أندرويد نفسه، مش من الصفحة
    const now=new Date();
    const {times}=prayerToday(now);
    const today=dayKey(now);
    const rec=st.get(PRAYER_FIRED,{})||{};
    const done=rec&&rec.date===today&&Array.isArray(rec.ids)?rec.ids.slice():[];
    let changed=!(rec&&rec.date===today), pick=null;
    for(const [k,name] of PRAYERS){
      if(k==='sunrise')continue;
      const t=times[k];
      if(!t||done.includes(k))continue;
      const diff=now-t;
      if(diff<0)continue;
      if(diff<=90000){if(!pick||diff<pick.diff)pick={k,name,t,diff}}
      else{done.push(k);changed=true}
    }
    if(pick){done.push(pick.k);changed=true}
    if(changed)st.set(PRAYER_FIRED,{date:today,ids:done});
    if(pick)fireAdhan(pick.name,pick.t);
    return pick;
  }

  // ---- إشعارات الهاتف والتطبيق مقفول ----
  function pushBody(s){
    if(s.state==='unsupported')return '<p class="smallnote">هذا المتصفح لا يدعم إشعارات الهاتف. والتنبيهات تظهر داخل التطبيق فقط.</p>';
    if(s.state==='denied')return '<p>إشعارات الموقع مرفوضة من إعدادات المتصفح. من كروم: ⋮ ← الإعدادات ← إعدادات المواقع ← الإشعارات ← اسمحي للموقع، وبعدين ارجعي هنا.</p><div class="row-btns"><button class="pill" type="button" data-push-enable>حاولي تاني</button></div>';
    if(s.state==='subscribed')return `<p>الإشعارات مفعّلة على الجهاز ده، والتنبيهات الخمسة بتوصل في مواعيدها حتى لو التطبيق مقفول.</p>
<div class="row-btns"><button class="pill" type="button" data-push-test>جرّب إشعار</button></div>
<details class="push-need"><summary>محتاجة الكود تاني؟</summary>
<div id="push-need-body"><p class="smallnote">الكود بيتبعت لأثر على واتساب مرة واحدة بس. لو غيّرت المتصفح أو مسحت بيانات الموقع، الاشتراك بيتغيّر وبيطلع كود جديد.</p>
<div class="row-btns"><button class="pill soft" type="button" data-push-reveal>اعرض الكود</button></div></div>
</details>`;
    return `<p>التنبيهات الخمسة توصل على شاشة التليفون في مواعيدها حتى لو التطبيق مقفول. محتاجة إذن الإشعارات من المتصفح مرة واحدة.</p>
<div class="row-btns"><button class="pill primary" type="button" data-push-enable>شغّل إشعارات الهاتف</button><button class="pill" type="button" data-push-test>جرّب إشعار</button></div>`;
  }
  async function paintPush(){
    const box=document.getElementById('push-box');
    if(!box)return;
    let s;
    try{s=await Push.current()}catch{s={state:'unsupported'}}
    box.innerHTML=pushBody(s);
  }
  function after(){if(!inApp())paintPush();Q.mirror(Q.settings(st))}
  // جوه التطبيق المثبَّت، الإشعارات بتيجي من أندرويد نفسه مش من المتصفح
  function nativeNote(){
    return `<p>في التطبيق المثبَّت تصلك هذه التنبيهات من أندرويد نفسه، فتبقى عاملة والتطبيق مغلق، وكذلك بعد إغلاق الهاتف وفتحه مرة أخرى.</p><p class="smallnote">والمفتاح الذي بجانب كل تنبيه يوقف إشعاره على الهاتف كذلك. وإن كانت الإشعارات مرفوضة من إعدادات أندرويد، فاسمح بها للتطبيق من إعدادات الهاتف.</p>`;
  }

  function page(){
    const rows=SCHEDULE.map(r=>`<article class="card reminder-row"><div class="row"><div><span class="reminder-time">${icon('star','chev')}${esc(timeLabel(r))}</span><h2>${esc(r.title)}</h2><p class="smallnote">${esc(r.line)}</p></div><label class="switch"><input type="checkbox" data-reminder-toggle="${r.id}" ${isOn(r.id)?'checked':''} aria-label="تشغيل ${esc(r.title)}"><span aria-hidden="true"></span></label></div><div class="tools"><button class="pill" type="button" data-reminder-preview="${r.id}">اعرض شكله</button></div></article>`).join('');
    return narrow(`${subhead('star','تنبيهات اليوم','خمس تنبيهات في أوقات محددة، والتطبيق مفتوح أو مقفول.','gold')}
<div class="stack">
<article class="card"><h2>إشعارات والتطبيق مقفول</h2><div id="push-box">${inApp()?nativeNote():'<p class="smallnote">بنتحقق من حالة الإشعارات…</p>'}</div></article>
${rows}
<article class="card"><h2>على الشاشة بهدوء</h2>
<p>ذكر يظهر على الشاشة من غير صوت، وآية اليوم وحديث اليوم مرة لكل واحد في يومه. اضغط البطاقة فتُغلق، ولا تفتح شيئًا آخر.</p>
<div class="quiet-row"><label class="switch"><input type="checkbox" data-quiet-toggle ${Q.settings(st).on?'checked':''} aria-label="تشغيل الذكر على الشاشة"><span aria-hidden="true"></span></label><div><b>ذكر على الشاشة</b><small>${Q.everyLabel(Q.settings(st).every)}${Q.settings(st).on?'':' · مقفول'}</small></div></div>
<div class="hifz-tools quiet-tools">
<label class="hifz-pick">كل <select data-quiet-every aria-label="كل قد إيه">${[15,30,60,120].map(m=>`<option value="${m}" ${Q.settings(st).every===m?'selected':''}>${Q.everyLabel(m)}</option>`).join('')}</select></label>
<label class="hifz-pick">ساعات الهدوء من <select data-quiet-from aria-label="ساعات الهدوء من">${Array.from({length:24},(_,h)=>`<option value="${h}" ${Q.settings(st).from===h?'selected':''}>${String(h).padStart(2,'0')}:00</option>`).join('')}</select></label>
<label class="hifz-pick">لـ <select data-quiet-to aria-label="ساعات الهدوء لـ">${Array.from({length:24},(_,h)=>`<option value="${h}" ${Q.settings(st).to===h?'selected':''}>${String(h).padStart(2,'0')}:00</option>`).join('')}</select></label>
</div>
<div class="tools"><button class="pill" type="button" data-quiet-preview>اعرض شكل البطاقة</button></div>
<p class="smallnote">يظهر والتطبيق مفتوح، ويصل كإشعار صامت على شاشة الهاتف والتطبيق مغلق. وفي ساعات الهدوء لا يظهر شيء على الإطلاق. والتنبيهات الصوتية (الأذان والدعاء والصلاة على النبي وأذكار الصباح والمساء) كما هي لم تتغير.</p></article>
<article class="card"><h2>تنبيه قبل الإفطار</h2>
<p>تنبيه قبل المغرب بالوقت الذي تختاره، وفيه دعاء الإفطار الثابت.</p>
<div class="quiet-row"><label class="switch"><input type="checkbox" data-iftar-toggle ${iftarSet().on?'checked':''} aria-label="تشغيل تنبيه الإفطار"><span aria-hidden="true"></span></label><div><b>تنبيه قبل الإفطار</b><small>${iftarSet().on?`قبل المغرب بـ${N(iftarSet().mins)} دقيقة`:'مقفول'}</small></div></div>
<div class="hifz-tools"><label class="hifz-pick">قبل المغرب بـ <select data-iftar-mins aria-label="قبل المغرب بكام دقيقة">${[5,10,15,20,30].map(m=>`<option value="${m}" ${iftarSet().mins===m?'selected':''}>${N(m)} دقيقة</option>`).join('')}</select></label></div>
<div class="tools"><button class="pill" type="button" data-reminder-preview="iftar">اعرض شكله</button></div>
<p class="smallnote">بيوصل جوه التطبيق والتطبيق مفتوح، وكإشعار على شاشة التليفون لو الإشعارات مفعّلة. ولو التطبيق مقفول تمامًا، الإشعار بييجي من تطبيق أندرويد المثبَّت بعد ما تحدّثيه.</p></article>
<article class="card"><h2>كيف تعمل؟</h2><p>عندما يبلغ الوقت المحدد والتطبيق مفتوح، تظهر لك بطاقة فيها الذكر أو الآية. وإن فعّلت إشعارات الهاتف، وصل التنبيه كذلك على شاشة الهاتف والتطبيق مغلق.</p><p class="smallnote">هذه الأوقات بتوقيت جهازك. ويمكن إيقاف أي تنبيه من غير إيقاف الباقي.</p></article>
<article class="card"><h2>قبل الصلاة بخمس دقائق</h2><p>يصلك تنبيه «اقتربت صلاة الفجر» ومعه وقت الأذان، قبل كل صلاة بخمس دقائق، محسوبًا على المدينة والطريقة التي اخترتها. وقبل الفجر يخبرك كذلك بأنه آخر وقت السحور (الإمساك). والضغط على التنبيه يفتح صفحة المواقيت.</p><p class="smallnote">وإذا كان التطبيق مفتوحًا في وقت الصلاة نفسه، عمل الأذان داخله بالتسجيل الذي اخترته من صفحة المواقيت. أما الأذان نفسه فلا يعمل والتطبيق مغلق.</p></article>
</div>`);
  }

  function homeCard(){
    const n=nextReminder();
    return `<a class="home-feature reminders-cta" href="#reminders">${swatch('star','gold')}<div><b>تنبيهات اليوم</b><span>${n?`الجاي ${esc(timeLabel(n))} · ${esc(n.title)}`:'كل التنبيهات مقفولة'}</span></div>${icon('arrow','chev')}</a>`;
  }

  function click(b){
    if(b.closest('[data-reminder-close]')||b.hasAttribute('data-reminder-close')||b.closest('[data-quiet-card]')){close();return true}
    if('quietPreview' in b.dataset){showQuiet();return true}
    if(b.dataset.reminderPreview){
      if(b.dataset.reminderPreview==='iftar'){const at=iftarAt(new Date());if(at)fire(iftarReminder(at));return true}
      const r=byId(b.dataset.reminderPreview);if(r)fire(r);return true
    }
    if(b.hasAttribute('data-adhan-stop')){stopAdhan();say('تم إيقاف الأذان.');close();return true}
    if(b.hasAttribute('data-adhan-play')){playAdhan().then(ok=>{
      if(!ok){say('المتصفح منع التشغيل. جرّب من صفحة المواقيت.');return}
      const n=document.querySelector('.reminder-card .smallnote');
      if(n)n.textContent='الأذان يعمل الآن.';
      if(b.parentNode)b.parentNode.removeChild(b);
      say('جارٍ تشغيل الأذان.');
    });return true}
    if('pushEnable' in b.dataset){
      b.disabled=true;
      Push.enable().then(r=>{if(r.ok){say('اتفعّلت الإشعارات.');render({focus:false})}else{say(r.error==='denied'?'الإشعارات مرفوضة من إعدادات المتصفح.':'ما قدرناش نفعّل الإشعارات.');paintPush()}}).catch(()=>{say('ما قدرناش نفعّل الإشعارات.');paintPush()});
      return true;
    }
    if('pushTest' in b.dataset){Push.test().then(r=>say(r.ok?'أرسلناه، انظر الشاشة.':'لم يتمكن المتصفح من إرسال الإشعار.')).catch(()=>say('لم يتمكن المتصفح من إرسال الإشعار.'));return true}
    if('pushReveal' in b.dataset){revealCode();return true}
    if('pushCopy' in b.dataset){copyCode();return true}
    if('pushShare' in b.dataset){shareCode();return true}
    if('reminderPermission' in b.dataset){
      try{Notification.requestPermission().then(()=>{say('تم');render({focus:false})}).catch(()=>say('لم نتمكن من طلب الإذن.'))}catch{say('هذا المتصفح لا يدعم هذا الإذن.')}
      return true;
    }
    return false;
  }

  function change(e){
    const t=e.target;
    if(t.dataset.reminderToggle){const on=!!t.checked;if(!setOn(t.dataset.reminderToggle,on))say('لم نتمكن من حفظ الإعداد.');return true}
    if('iftarToggle' in t.dataset){const ok=saveIftar({on:!!t.checked});say(ok?(t.checked?'تم تفعيل تنبيه الإفطار.':'تم إيقاف تنبيه الإفطار.'):'لم نتمكن من حفظ الإعداد.');render({focus:false});return true}
    if(t.matches&&t.matches('[data-iftar-mins]')){const ok=saveIftar({mins:Number(t.value)});say(ok?'تم':'لم نتمكن من حفظ الإعداد.');render({focus:false});return true}
    if('quietToggle' in t.dataset){const ok=Q.save(st,{on:!!t.checked});say(ok?(t.checked?'تم تفعيل الذكر على الشاشة.':'تم إيقاف الذكر على الشاشة.'):'لم نتمكن من حفظ الإعداد.');render({focus:false});return true}
    if(t.matches&&t.matches('[data-quiet-every]')){const ok=Q.save(st,{every:Number(t.value)});say(ok?'تم':'لم نتمكن من حفظ الإعداد.');render({focus:false});return true}
    if(t.matches&&t.matches('[data-quiet-from]')){const ok=Q.save(st,{from:Number(t.value)});say(ok?'تم':'لم نتمكن من حفظ الإعداد.');render({focus:false});return true}
    if(t.matches&&t.matches('[data-quiet-to]')){const ok=Q.save(st,{to:Number(t.value)});say(ok?'تم':'لم نتمكن من حفظ الإعداد.');render({focus:false});return true}
    if(t.hasAttribute('data-reminder-salawat')){if(!st.set('salawat-date',t.checked?todayStr():''))say('لم يتم حفظ العلامة في هذا المتصفح.');return true}
    return false;
  }

  function setOn(id,on){const s=st.get(SETTINGS,{})||{};s[id]=!!on;const ok=st.set(SETTINGS,s);syncNative(st);return ok}

  function codeText(){const t=document.getElementById('push-code');return t?t.value:''}
  // الكود لازم يكون اشتراك واحد صالح: لو اتكرر ورا بعضه بنرجّعه نسخة واحدة.
  function oneCopy(raw){
    const t=String(raw||'').trim();
    if(!t)return '';
    for(let n=2;n<=6;n++){
      if(t.length%n===0){
        const part=t.slice(0,t.length/n);
        if(part&&part.repeat(n)===t)return part;
      }
    }
    return t;
  }
  function looksLikeCode(t){
    try{
      const b=atob(t.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-t.length%4)%4));
      const j=JSON.parse(new TextDecoder().decode(Uint8Array.from(b,c=>c.charCodeAt(0))));
      return !!(j&&j.endpoint&&j.keys&&j.keys.p256dh&&j.keys.auth);
    }catch{return false}
  }
  async function codeValue(){
    let raw='';
    try{const s=await Push.current();if(s&&s.state==='subscribed'&&s.code)raw=s.code}catch{}
    if(!raw)raw=codeText();
    const t=oneCopy(raw);
    return looksLikeCode(t)?t:'';
  }
  async function revealCode(){
    const box=document.getElementById('push-need-body');
    if(!box)return;
    const code=await codeValue();
    if(!code){say('لا يوجد كود متاح الآن. جرّب تفعيل الإشعارات مرة أخرى.');return}
    box.innerHTML=`<textarea class="push-code" id="push-code" readonly rows="3" aria-label="كود تفعيل الإشعارات">${esc(code)}</textarea>
<div class="row-btns"><button class="pill primary" type="button" data-push-copy>انسخ الكود</button><button class="pill" type="button" data-push-share>ابعته</button></div>`;
  }
  let copying=false;
  async function copyCode(){
    if(copying)return;
    copying=true;
    try{
      const text=await codeValue();
      if(!text){say('لا يوجد كود متاح الآن. اضغط «اعرض الكود» مرة أخرى.');return}
      const done=()=>say('اتنسخ. ابعته لأثر على واتساب.');
      if(navigator.clipboard&&navigator.clipboard.writeText){
        try{await navigator.clipboard.writeText(text);done();return}catch{}
      }
      const t=document.getElementById('push-code');
      if(t){try{t.focus();t.select();t.setSelectionRange(0,text.length);document.execCommand('copy');done();return}catch{}}
      say('انسخ الكود بيدك من الصندوق.');
    } finally { copying=false }
  }
  async function shareCode(){
    const text=await codeValue(); if(!text)return;
    if(navigator.share){navigator.share({text:`كود إشعارات أثر:\n${text}`}).catch(()=>{});return}
    copyCode();
  }

  return {page,homeCard,init,tick,fire,close,click,change,nextReminder,after,SCHEDULE};
}
