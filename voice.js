// التنبيهات الصوتية والذكر على الشاشة: بتشتغل والتطبيق مفتوح بس،
// وبتبطّل نفسها لما التاب يتخفي، عشان متاكلش بطارية.
// التنبيهات الثابتة بقت ملفات صوتية جاهزة (صوت راجل واحد)، مش نطق آلي.
import {computeTimes,loadSettings,PRAYERS} from './prayer.js';

const KEY='voice';
const DEFAULTS={dua:true,salawat:true,prayer:true,morning:true,evening:true,screen:true,unlocked:false};
const SALAWAT='اللهم صل وسلم على نبينا محمد';
const ADHAN_DUA='اللهم رب هذه الدعوة التامة والصلاة القائمة، آت محمدا الوسيلة والفضيلة، وابعثه مقاما محمودا الذي وعدته، إنك لا تخلف الميعاد';
const SCREEN=[
 {t:'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',s:'صحيح البخاري ٦٦٨٢'},
 {t:'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',s:'صحيح البخاري ٣٢٩٣'},
 {t:'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',s:'صحيح البخاري ٦٣٠٧'},
 {t:'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',s:'الصلاة على النبي ﷺ'},
 {t:'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',s:'صحيح البخاري ٦٣٨٤'},
 {t:'سُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ وَلَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ',s:'صحيح مسلم ٢١٣٧'},
 {t:'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',s:'سورة البقرة ٢٠١'},
 {t:'اللَّهُمَّ أَنْتَ رَبِّي، لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي، فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',s:'سيّد الاستغفار · صحيح البخاري ٦٣٠٦'}
];

// مقاطع التنبيهات الثابتة: ملفات قصيرة جاهزة، وكل ملف بيتنزّل أول مرة يحتاجه بس.
const ALERT_AUDIO={
 fajr:'./assets/audio/alerts/fajr.mp3',
 dhuhr:'./assets/audio/alerts/dhuhr.mp3',
 asr:'./assets/audio/alerts/asr.mp3',
 maghrib:'./assets/audio/alerts/maghrib.mp3',
 isha:'./assets/audio/alerts/isha.mp3',
 sabah:'./assets/audio/alerts/sabah.mp3',
 masa:'./assets/audio/alerts/masa.mp3',
 salawat:'./assets/audio/alerts/salawat.mp3'
};

export function voiceUI({icon,swatch,subhead,narrow,pill,esc,N,st,say,external,render}){
 let cfg=Object.assign({},DEFAULTS,st.get(KEY,{})||{});
 const save=()=>st.set(KEY,cfg);
 const AUDIO_OK=typeof window!=='undefined'&&typeof window.Audio==='function';
 const TTS_OK=typeof window!=='undefined'&&'speechSynthesis' in window;
 let timers={}, running=false, lastScreen=0, adhanSpoken=0, observer=null, clips={};

 // كل مقطع بيتعمل مرة واحدة عند أول استخدام، وبـ preload none عشان ميتنزّلش غير لما يحتاجه
 function clip(key){
  const src=ALERT_AUDIO[key];
  if(!src)return null;
  if(!clips[key]){
   try{
    const a=new Audio(src);
    a.preload='none';
    a.setAttribute('playsinline','');
    clips[key]=a;
   }catch{return null}
  }
  return clips[key];
 }
 // لو الملف الصوتي مشي، بننطق النص آليًا؛ ولو ده كمان فشل بنطلع كارت مكتوب بدل ما نسكت
 function fallback(text){
  if(TTS_OK&&text){
   try{
    const u=new SpeechSynthesisUtterance(text);
    u.lang='ar-EG';u.rate=0.92;u.pitch=1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
    return true;
   }catch{}
  }
  showCard();
  return false;
 }
 // بترجع Promise<boolean>: true لو الملف اشتغل، false لو اتسددنا فجرّبنا البديل
 function play(key,text){
  if(!AUDIO_OK)return Promise.resolve(fallback(text));
  const a=clip(key);
  if(!a)return Promise.resolve(fallback(text));
  try{
   try{a.currentTime=0}catch{}
   const pr=a.play();
   if(pr&&typeof pr.then==='function')return pr.then(()=>true,()=>fallback(text));
   return Promise.resolve(true);
  }catch{return Promise.resolve(fallback(text))}
 }
 // الدعاء بعد الأذان بصوت الشيخ سليمان الشويهي (ملف واحد بس، ومش بيتنزّل غير لما يحتاجه)
 const DUA_AUDIO='./assets/audio/dua-after-adhan-shuwaish.mp3';
 let duaEl=null;
 function playDua(){
  try{
   if(!duaEl){duaEl=new Audio(DUA_AUDIO);duaEl.preload='none';duaEl.setAttribute('playsinline','');}
   try{duaEl.currentTime=0}catch{}
   const pr=duaEl.play();
   if(pr&&typeof pr.catch==='function')pr.catch(()=>fallback(ADHAN_DUA));
   return true;
  }catch{return fallback(ADHAN_DUA)}
 }

 function nowTimes(){
  try{
   const s=loadSettings(st);
   const tz=Number.isFinite(s.tz)?s.tz:-new Date().getTimezoneOffset()/60;
   const {times}=computeTimes(new Date(),Object.assign({},s,{tz}));
   return times;
  }catch{return {}}
 }
 function atToday(d){return d&&!isNaN(d.getTime())?d:null}
 function nextDaily(target,offsetMin){
  const now=new Date();
  const d=new Date(target.getTime()+offsetMin*60000);
  if(d.getTime()<=now.getTime())d.setDate(d.getDate()+1);
  return d;
 }
 function schedule(key,when,fn){
  clearTimeout(timers[key]);
  const ms=Math.max(1000,when.getTime()-Date.now());
  if(ms>6*3600*1000){timers[key]=setTimeout(()=>schedule(key,when,fn),6*3600*1000);return}
  timers[key]=setTimeout(()=>{if(!document.hidden)fn()},ms);
 }

 function planPrayer(){
  clearTimeout(timers.prayer);
  if(!cfg.prayer)return;
  const times=nowTimes();
  const now=Date.now();
  let best=null;
  for(const [k,name] of PRAYERS){
   if(k==='sunrise')continue;
   const t=atToday(times[k]);
   if(!t)continue;
   const at=new Date(t.getTime()-10*60000);
   if(at.getTime()>now&&(!best||at<best.at))best={at,name,key:k};
  }
  if(!best){
   const fajr=atToday(times.fajr);
   if(!fajr)return;
   const t=new Date(fajr.getTime()-10*60000); t.setDate(t.getDate()+1);
   best={at:t,name:'الفجر',key:'fajr'};
  }
  schedule('prayer',best.at,()=>{play(best.key,`اقتربت صلاة ${best.name}`);planPrayer()});
 }
 function planAdhkar(){
  clearTimeout(timers.morning);clearTimeout(timers.evening);
  const times=nowTimes();
  if(cfg.morning&&times.fajr){const t=nextDaily(times.fajr,45);schedule('morning',t,()=>{play('sabah','حان موعد أذكار الصباح');planAdhkar()})}
  if(cfg.evening&&times.asr){const t=nextDaily(times.asr,30);schedule('evening',t,()=>{play('masa','حان موعد أذكار المساء');planAdhkar()})}
 }
 function planSalawat(){
  clearTimeout(timers.salawat);
  if(!cfg.salawat)return;
  timers.salawat=setTimeout(()=>{if(!document.hidden)play('salawat',SALAWAT);planSalawat()},3*3600*1000);
 }
 function planScreen(){
  clearTimeout(timers.screen);
  if(!cfg.screen)return;
  const wait=Math.max(60000,lastScreen+30*60000-Date.now());
  timers.screen=setTimeout(()=>{if(!document.hidden)showCard();planScreen()},wait);
 }
 function showCard(){
  if(document.hidden)return;
  const item=SCREEN[Math.floor(Math.random()*SCREEN.length)];
  lastScreen=Date.now();
  let el=document.getElementById('dhikr-toast');
  if(!el){el=document.createElement('div');el.id='dhikr-toast';el.className='dhikr-toast';el.setAttribute('role','status');document.body.appendChild(el)}
  el.innerHTML=`<button class="dhikr-x" type="button" aria-label="إغلاق">${icon('close')}</button><p class="dhikr-text">${esc(item.t)}</p><small>${esc(item.s)}</small>`;
  el.hidden=false;
  el.classList.add('is-on');
  clearTimeout(timers.hide);
  timers.hide=setTimeout(()=>{el.classList.remove('is-on');el.hidden=true},20000);
 }

 document.addEventListener('click',e=>{
  if(!e.target.closest('.dhikr-x'))return;
  const el=document.getElementById('dhikr-toast');
  if(el){el.classList.remove('is-on');el.hidden=true}
 });
 function start(){
  if(window.AtharNative)return; // جوه التطبيق المثبَّت التنبيهات بتطلع من التطبيق نفسه، مش من الصفحة
  if(running||!AUDIO_OK)return;
  running=true;
  planPrayer();planAdhkar();planSalawat();planScreen();
  if(!observer&&'MutationObserver' in window){
   observer=new MutationObserver(()=>{
    const box=document.getElementById('after-adhan');
    if(!box||box.hidden)return;
    const stamp=Date.now();
    if(stamp-adhanSpoken<120000)return;
    adhanSpoken=stamp;
    if(cfg.dua)playDua();
   });
   observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden'],childList:true});
  }
 }
 function stop(){
  running=false;
  for(const k of Object.keys(timers)){clearTimeout(timers[k]);delete timers[k]}
  try{window.speechSynthesis.cancel()}catch{}
  for(const k of Object.keys(clips)){try{clips[k].pause();clips[k].currentTime=0}catch{}}
  if(observer){observer.disconnect();observer=null}
 }
 function sync(){if(window.AtharNative){stop();return}cfg.unlocked?start():stop()}

 const ROWS=[
  ['dua','الدعاء بعد الأذان','بصوت الشيخ سليمان الشويهي بعد ما الأذان يخلص.'],
  ['salawat','الصلاة على النبي ﷺ كل ٣ ساعات','«اللهم صل وسلم على نبينا محمد».'],
  ['prayer','اقتربت صلاة …','قبل كل صلاة بعشر دقايق، وبينطق اسم الصلاة.'],
  ['morning','أذكار الصباح','بعد الفجر بـ٤٥ دقيقة.'],
  ['evening','أذكار المساء','بعد العصر بنص ساعة.'],
  ['screen','ذكر على الشاشة كل نص ساعة','كارت صغير يختفي لوحده بعد ٢٠ ثانية.']
 ];
 function page(){
  const nativeNote=window.AtharNative?'<p class="smallnote">جوه التطبيق المثبَّت، التنبيهات الصوتية بتطلع من التطبيق نفسه، والصفحة دي بتظبط التشغيل والإيقاف بس.</p>':'';
  const sound=AUDIO_OK
   ?('<p class="smallnote">'+(cfg.unlocked?'الصوت مفعّل.':'فعّلي الصوت مرة واحدة، وبعدها التنبيهات هتشتغل لحالها.')+'</p>'
     +'<div class="row-btns"><button type="button" class="pill primary" data-voice="unlock">'+(cfg.unlocked?'جرّب الصوت':'فعّلي الصوت وجرّبيه')+'</button><button type="button" class="pill" data-voice="stop">إيقاف الصوت دلوقتي</button></div>')
   :'<p>المتصفح ده ما بيدعمش تشغيل الصوت. التنبيهات المكتوبة والذكر على الشاشة شغالين عادي.</p>';
  return narrow(`${subhead('info','التنبيهات الصوتية','تنبيهات صوتية جاهزة، وذكر بيظهر على الشاشة، كله بيشتغل والتطبيق مفتوح.','gold')}
  <article class="card">${nativeNote}${sound}</article>
  <article class="card"><h2>التنبيهات</h2>
   <div class="stack">${ROWS.map(([k,t,d])=>`<label class="salawat"><input type="checkbox" data-voice="${k}" ${cfg[k]?'checked':''}><span><b>${esc(t)}</b><small class="smallnote">${esc(d)}</small></span></label>`).join('')}</div>
  </article>
  <p class="smallnote">كل ده بيشتغل والتطبيق مفتوح بس، وبيقف لوحده أول ما تقفلي التاب أو الشاشة، عشان ميسحبش بطارية.</p>
  <p class="smallnote">الصوتيات: من إنتاج أثر</p>`);
 }
 function click(b){
  if(b.dataset.voice==='unlock'){
   play('salawat',SALAWAT).then(ok=>{
    cfg.unlocked=!!ok;save();
    say(ok?'اتفعّل الصوت.':'المتصفح منع التشغيل. دوسي على الزرار تاني.');
    if(ok)start();else stop();
    try{render()}catch{}
   });
   return true;
  }
  if(b.dataset.voice==='stop'){
   stop();
   say('تم إيقاف الصوت.');
   return true;
  }
  if(b.closest('.dhikr-x')){const el=document.getElementById('dhikr-toast');if(el){el.classList.remove('is-on');el.hidden=true}return true}
  return false;
 }
 function change(el){
  const k=el.dataset.voice;
  if(!k||!Object.prototype.hasOwnProperty.call(DEFAULTS,k))return false;
  cfg[k]=!!el.checked;save();
  if(cfg.unlocked)start();
  planPrayer();planAdhkar();planSalawat();planScreen();
  return true;
 }
 return {page,click,change,start,stop,sync,showCard,supported:AUDIO_OK};
}
