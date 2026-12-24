import {METHODS,PRAYERS,ADHAN,HL_LABEL,adhanCreditLine,computeTimes,nextPrayer,fmt,loadSettings,saveSettings,tzOffsetAt,deviceTz} from './prayer.js';
import {CITIES,searchCities} from './cities.js';
import {inApp,syncNative} from './native.js';
export function prayerUI({icon,subhead,narrow,pill,esc,N,st,external,say}){
 let settings=loadSettings(st), adhanEl=null;
 const storedAdhan=st.get('adhan',null);
 let adhanId=(ADHAN.find(a=>a.id===storedAdhan)||ADHAN[0]).id;
 if(storedAdhan&&storedAdhan!==adhanId){st.set('adhan',adhanId);syncNative(st)} // اختيار قديم اتشال من القائمة
 function tzOffset(date){return tzOffsetAt(settings.tz,date||new Date())}
 function canExact(){try{return !inApp()||!window.AtharNative.canExact||window.AtharNative.canExact()}catch(e){return true}}
 function notifAllowed(){try{return !inApp()||!window.AtharNative.notificationsAllowed||window.AtharNative.notificationsAllowed()}catch(e){return true}}
 const DUA_ADHAN='اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ';
 const SALAWAT_ADHAN='اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ';
 function migrateTz(){
  if(settings.tz)return;
  const c=CITIES.find(x=>x.ar===settings.label);
  if(c&&c.tz){settings=Object.assign({},settings,{tz:c.tz});saveSettings(st,settings);syncNative(st)}
 }
 function today(){
  const now=new Date();
  const t=computeTimes(now,{lat:settings.lat,lng:settings.lng,tz:tzOffset(),method:settings.method,offsets:settings.offsets||{}});
  const tomorrow=new Date(now.getTime()+86400000);
  const t2=computeTimes(tomorrow,{lat:settings.lat,lng:settings.lng,tz:tzOffset(),method:settings.method,offsets:settings.offsets||{}});
  return {now,t:t2?t.times:t.times,next:nextPrayer(now,t.times),tomorrowTimes:t2.times};
 }
 function label(key){return (PRAYERS.find(p=>p[0]===key)||['',''])[1]}
 function missingNames(t){const m=[];if(!t.fajr)m.push('الفجر');if(!t.isha)m.push('العشاء');return m}
 function highLatNote(names){
  if(!names.length)return '';
  const who=names.join(' و'), verb=names.length>1?'مالهمش':'مالهوش';
  return `<div class="hl-note"><b>${who} ${verb} علامة في الفترة دي في مكانك</b><p>في الصيف في خطوط العرض العالية (زي ألمانيا وشمال أوروبا) الشمس ما بتنزلش للزاوية اللي بيتحسب بيها الوقت ده، فمفيش وقت محسوب. الطريقة دي ملهاش قاعدة تقدير منشورة، فمفيش تقدير منسوب لحد. الحكم في الحالة دي مسألة تقدير شرعي فيها خلاف بين أهل العلم؛ اسألي مسجدك أو أهل العلم عن القاعدة المتبعة عندكم. ولو عايزة تقدير جاهز، فيه طرق في القايمة ليها تقدير منشور ومكتوب تحت كل واحدة. والموضوع ده بيأثر على بداية الصيام كمان.</p></div>`;
 }
 function countdownText(target){
  if(!target)return '';
  const diff=target-new Date();
  if(diff<=0)return 'الآن';
  const h=Math.floor(diff/3600000), m=Math.floor(diff%3600000/60000), s=Math.floor(diff%60000/1000);
  return `${h>0?N(h)+' ساعة ':''}${N(m)} دقيقة${h===0?' و'+N(s)+' ثانية':''}`;
 }
 function homeCard(){
  const {t,next,tomorrowTimes}=today();
  let at=next.at, key=next.key, tomorrow=false;
  if(!at){at=tomorrowTimes[key];tomorrow=true}
  const miss=missingNames(t);
  const when=at?`${label(key)} · ${fmt(at)}`:(miss.length?`${miss.join(' و')} ${miss.length>1?'مالهمش':'مالهوش'} علامة في الفترة دي`:'—');
  const sub=at?`${when}${tomorrow?' · غدًا':''}`:when;
  return `<a class="card prayer-home" href="#prayer">
   <span class="swatch gold">${icon('moon')}</span>
   <div><b>الصلاة القادمة</b><span>${sub}</span>
   <small data-countdown="${at?at.toISOString():''}">${at?countdownText(at):(miss.length?'خطوط العرض العالية · اضغطي للتفاصيل':'')}</small></div>
   ${icon('arrow','chev')}</a>`;
 }
 function page(){
  migrateTz();
  const {t,next}=today();
  const miss=missingNames(t);
  const M=METHODS.find(m=>m.id===settings.method)||METHODS[0];
  let at=next.at,key=next.key,tomorrow=false;
  if(!at){const tm=computeTimes(new Date(Date.now()+86400000),{lat:settings.lat,lng:settings.lng,tz:tzOffset(),method:settings.method,offsets:settings.offsets||{}});at=tm.times[key];tomorrow=true}
  return narrow(`${subhead('moon','مواقيت الصلاة','محسوبة فلكيًا على جهازك بحسب موقعك، ومعها الطريقة والمكان حتى تراجعها.','blue')}
  <article class="card next-prayer">
   <div><small>الصلاة القادمة</small><b>${label(key)}</b><span class="next-time">${at?fmt(at)+(tomorrow?' · غدًا':''):(miss.length?miss.join(' و')+' '+(miss.length>1?'مالهمش':'مالهوش')+' علامة في الفترة دي':'—')}</span></div>
   <div class="countdown" data-countdown="${at?at.toISOString():''}">${at?countdownText(at):''}</div>
  </article>
  <article class="card">
   <h2>مواقيت اليوم</h2>
   <ul class="prayer-list">${t.fajr?`<li class="imsak-row"><span>الإمساك (آخر وقت السحور)</span><b>${fmt(t.imsak||t.fajr)}</b></li>`:''}${PRAYERS.map(([k,name])=>`<li ${k===key?'class="is-next"':''}><span>${name}</span><b>${fmt(t[k])}</b></li>`).join('')}</ul>
   ${t.fajr?`<p class="smallnote">الإمساك احتياط، والفجر هو بداية الصيام. ${t.imsakRule==='diyanet'?'والوقت ده محسوب بتقدير ديانت لخطوط العرض العالية.':'والوقت ده هو وقت الفجر نفسه، والاحتياط مسؤوليتك.'}</p>`:''}
   <p class="smallnote">التاريخ: ${new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'long',year:'numeric'}).format(new Date())} · المنطقة الزمنية: ${Intl.DateTimeFormat().resolvedOptions().timeZone||'محلية'}</p>
  </article>
  <article class="card">
   <h2>المكان والطريقة</h2>
   <p class="place-line">${icon('star','chev')} <b>${esc(settings.label)}</b> <span class="smallnote">(${settings.lat.toFixed(4)}, ${settings.lng.toFixed(4)})</span></p>
   <label class="field"><span>طريقة الحساب</span>
    <select data-prayer="method">${METHODS.map(m=>`<option value="${m.id}" ${m.id===settings.method?'selected':''}>${esc(m.name)}</option>`).join('')}</select>
   </label>
   <p class="smallnote">${esc(M.note)} زاوية الفجر ${M.fajr}° ${M.isha==='90min'?'والعشاء بعد المغرب ٩٠ دقيقة':'وزاوية العشاء '+M.isha+'°'}.</p>
   ${t.highLat?`<p class="smallnote hl-attr">${esc(HL_LABEL[t.highLat]||'تقدير لخطوط العرض العالية')}.</p>`:(miss.length?highLatNote(miss):'')}
   <details class="adv"><summary>إعدادات متقدمة</summary>
    <p class="smallnote">تعديل يدوي بالدقايق لكل صلاة: رقم بالسالب بيقدّم الوقت، وبالموجب بيأخّره. التعديل بيتحفظ على جهازك، ومسؤوليته عليك، والأرقام دي مش ناتجة عن طريقة حساب معتمدة.</p>
    <div class="adv-grid">${['fajr','dhuhr','asr','maghrib','isha'].map(k=>`<label class="field"><span>${label(k)}</span><input type="number" inputmode="numeric" step="1" min="-60" max="60" data-prayer="offset" data-key="${k}" value="${Number((settings.offsets||{})[k]||0)}"></label>`).join('')}</div>
   </details>
   <label class="field"><span>دوّري على مدينتك</span>
    <input type="search" data-prayer="city-q" placeholder="اكتبي اسم المدينة بالعربي أو بالإنجليزي، مثل برلين أو Berlin" autocomplete="off" enterkeyhint="search">
   </label>
   <div class="city-results" data-prayer="city-results" hidden></div>
   <div class="row-btns">
    <button type="button" class="pill" data-prayer="geo">استخدم موقعي الحالي</button><a class="pill" href="#qibla">القبلة</a>
   </div>
   <p class="smallnote">الحساب يجري داخل التطبيق من مواضع الشمس (الميل والانحراف) وتحويلها إلى توقيت محلي، ولا يُرسل موقعك إلى أي خادم. راجعنا الحساب على طريقة الهيئة المصرية العامة للمساحة، ويمكنك مقارنته بـ${external('https://aladhan.com/prayer-times-api','خدمة مواقيت مستقلة')} أو بأذان مسجدك.</p>
  </article>
  <article class="card">
   <h2>الأذان</h2>
   <p>${inApp()?'التسجيلات محفوظة جوه التطبيق، وتشتغل بدون إنترنت.':'يمكنك تشغيل أذان عند اقتراب وقت الصلاة من هذه الصفحة. الملفات متدفقة من ويكيميديا كومنز، ومصدر كل تسجيل مكتوب تحته.'}</p>
   <label class="field"><span>التسجيل</span>
    <select data-prayer="adhan">${ADHAN.map(a=>`<option value="${a.id}" ${a.id===adhanId?'selected':''}>${esc(a.name)}</option>`).join('')}</select>
   </label>
   <div class="row-btns">
    <button type="button" class="pill primary" data-prayer="adhan-play">تشغيل الأذان</button>
    <button type="button" class="pill" data-prayer="adhan-stop">إيقاف</button>
   </div>
   ${adhanCredit()?`<p class="smallnote" id="adhan-credit">${esc(adhanCredit())}</p>`:''}
   <div class="dua-adhan">
    <b>بعد الأذان: الصلاة على النبي ﷺ ثم الدعاء</b>
    <p class="quote">${esc(SALAWAT_ADHAN)}</p>
    <p class="quote">${esc(DUA_ADHAN)}</p>
    <div class="cites">${external('https://sunnah.com/bukhari:3370','الصلاة: صحيح البخاري ٣٣٧٠')}${external('https://sunnah.com/bukhari:614','الدعاء: صحيح البخاري ٦١٤')}</div>
    <p class="smallnote">${inApp()?'النص ده بيظهر في التطبيق بعد الأذان كمان.':'نفس النص بيظهر في التطبيق المثبَّت بعد الأذان.'}</p>
   </div>
   ${inApp()?`<p class="smallnote">في التطبيق المثبَّت، الأذان بيتشغّل من التطبيق نفسه في وقته والتطبيق مقفول، بنفس التسجيل المختار هنا. وتنبيهات الأذكار الخمسة بتوصلك كإشعارات من التطبيق.</p>${!canExact()?`<div class="row-btns"><button type="button" class="pill primary" data-prayer="exact">اسمحي بالمنبهات الدقيقة</button></div><p class="smallnote">من غير الإذن ده، أندرويد بيأخّر الأذان شوية عشان يوفّر البطارية.</p>`:''}${!notifAllowed()?`<div class="row-btns"><button type="button" class="pill primary" data-prayer="notif">فعّلي إشعارات أثر</button></div><p class="smallnote">من غير إذن الإشعارات، تنبيهات الأذكار والخمس دقايق اللي قبل الأذان مش هتوصلك.</p>`:''}
   <div class="row-btns"><button type="button" class="pill" data-prayer="test">جرّبي الأذان بعد دقيقة</button></div>
   <p class="smallnote">اضغطي الزرار، واقفلي التطبيق واقفلي الشاشة. الأذان هيشتغل لوحده بعد دقيقة من غير ما تفتحي حاجة، وده نفس اللي بيحصل في ميعاد الصلاة.</p>`:''}
  </article>`);
 }
 function adhanCredit(){
  const a=ADHAN.find(x=>x.id===adhanId)||ADHAN[0];
  return adhanCreditLine(a);
 }
 function input(e){
  const el=e.target.closest('[data-prayer="city-q"]');
  if(!el)return false;
  const box=document.querySelector('[data-prayer="city-results"]');
  if(!box)return true;
  const q=el.value.trim();
  const list=q?searchCities(q,8):[];
  if(!list.length){
   box.hidden=false;
   box.innerHTML=q?'<p class="smallnote">مفيش مدينة بالاسم ده. جرّبي اسم تاني، أو استخدمي موقعك الحالي.</p>':'';
   if(!q)box.hidden=true;
   return true;
  }
  box.hidden=false;
  box.innerHTML=list.map(c=>`<button type="button" class="city-pick" data-city="${esc(c.ar)}"><b>${esc(c.ar)}</b><small>${esc(c.en)}</small></button>`).join('');
  return true;
 }
 function click(b){
  const city=b.closest('[data-city]');
  if(city){
   const c=CITIES.find(x=>x.ar===city.dataset.city);
   if(c){settings=Object.assign({},settings,{lat:c.lat,lng:c.lng,label:c.ar,tz:c.tz});saveSettings(st,settings);syncNative(st);document.getElementById('view').innerHTML=page();say('تم اختيار '+c.ar+'.')}
   return true;
  }
  const act=b.dataset.prayer;
  if(!act)return false;
  if(act==='geo'){
   if(!navigator.geolocation){say('المتصفح لا يدعم تحديد الموقع.');return true}
   say('جارٍ تحديد موقعك…');
   navigator.geolocation.getCurrentPosition(pos=>{
    settings=Object.assign({},settings,{lat:pos.coords.latitude,lng:pos.coords.longitude,label:'موقعي الحالي',tz:deviceTz()});
    saveSettings(st,settings);syncNative(st);
    document.getElementById('view').innerHTML=page();
    say('تم تحديث الموقع.');
   },()=>say('لم نتمكن من تحديد الموقع. يمكنك اختيار مدينة من القائمة.'),{timeout:12000,maximumAge:600000});
   return true;
  }
  if(act==='cairo'||act==='makkah-city'){
   const preset=act==='cairo'?{lat:30.0444,lng:31.2357,label:'القاهرة، مصر'}:{lat:21.4225,lng:39.8262,label:'مكة المكرمة'};
   settings=Object.assign({},settings,preset);saveSettings(st,settings);syncNative(st);
   document.getElementById('view').innerHTML=page();say('تم تغيير المكان.');
   return true;
  }
  if(act==='test'){try{window.AtharNative.testAdhan(60)}catch(e){}say('تمام. اقفلي التطبيق، والأذان هيشتغل بعد دقيقة.');return true}
  if(act==='exact'){try{window.AtharNative.openExactSettings()}catch(e){}say('اسمحي لأثر بالمنبهات الدقيقة من الإعدادات.');return true}
  if(act==='notif'){try{window.AtharNative.openNotificationSettings()}catch(e){}say('فعّلي الإشعارات لأثر من الإعدادات.');return true}
  if(act==='adhan-play'){
   if(inApp()){try{window.AtharNative.playAdhan(adhanId);say('جارٍ تشغيل الأذان.')}catch(e){say('تعذّر تشغيل الأذان.')}return true}
   const a=ADHAN.find(x=>x.id===adhanId)||ADHAN[0];
   if(!adhanEl)adhanEl=new Audio();
   adhanEl.src=a.url;
   adhanEl.play().then(()=>say('جارٍ تشغيل الأذان.')).catch(()=>say('تعذّر تشغيل الأذان. تأكد من الاتصال بالإنترنت.'));
   return true;
  }
  if(act==='adhan-stop'){if(inApp()){try{window.AtharNative.stopAdhan()}catch(e){}}if(adhanEl){adhanEl.pause();adhanEl.removeAttribute('src')}say('تم إيقاف الأذان.');return true}
  return false;
 }
 function change(e){
  const el=e.target.closest('[data-prayer]');
  if(!el)return false;
  if(el.dataset.prayer==='offset'){
   const k=el.dataset.key;
   const v=Math.max(-60,Math.min(60,Math.round(Number(el.value)||0)));
   const off=Object.assign({},settings.offsets||{});off[k]=v;
   settings=Object.assign({},settings,{offsets:off});saveSettings(st,settings);syncNative(st);
   setTimeout(()=>{const v=document.getElementById('view');if(!v)return;v.innerHTML=page();const d=document.querySelector('details.adv');if(d)d.open=true},0);
   say('تم حفظ تعديل '+label(k)+'.');
   return true;
  }
  if(el.dataset.prayer==='method'){
   settings=Object.assign({},settings,{method:el.value});saveSettings(st,settings);syncNative(st);
   document.getElementById('view').innerHTML=page();say('تم تغيير طريقة الحساب.');
   return true;
  }
  if(el.dataset.prayer==='adhan'){
   adhanId=el.value;
   if(!st.set('adhan',adhanId))say('لم يتم حفظ اختيار الأذان في هذا المتصفح.');syncNative(st);
   const c=document.getElementById('adhan-credit');
   if(c)c.innerHTML=adhanCredit();
   return true;
  }
  return false;
 }
 return {homeCard,page,click,change,input,countdownText};
}
