// التنبيهات الصوتية والذكر على الشاشة: بتشتغل والتطبيق مفتوح بس،
// وبتبطّل نفسها لما التاب يتخفي، عشان متاكلش بطارية.
import {computeTimes,loadSettings,PRAYERS} from './prayer.js';

const KEY='voice';
const DEFAULTS={dua:true,salawat:true,prayer:true,morning:true,evening:true,screen:true,unlocked:false};
const SALAWAT='اللهم صل وسلم على نبينا محمد';
const ADHAN_DUA='اللهم رب هذه الدعوة التامة والصلاة القائمة، آت محمدا الوسيلة والفضيلة، وابعثه مقاماما محمودا الذي وعدته، إنك لا تخلف الميعاد';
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

export function voiceUI({icon,swatch,subhead,narrow,pill,esc,N,st,say,external,render}){
 let cfg=Object.assign({},DEFAULTS,st.get(KEY,{})||{});
 const save=()=>st.set(KEY,cfg);
 const supported=typeof window!=='undefined'&&'speechSynthesis' in window;
 let voices=[], timers={}, running=false, lastScreen=0, adhanSpoken=0, observer=null;

 // أسماء الأصوات المذكّرة والمؤنّثة المعروفة (جوجل، مايكروسوفت، سامسونج، أبل)
 const MALE_NAME=/male|\bman\b|رجل|ذكر|maged|majed|tariq|hazem|naayf|shakir|hamza|ahmad|ahmed|\bali\b|omar|khalid|fahad|yousef|yusuf|youssef|mohamed|muhammad|mohammad|bassel|adel|amr\b/i;
 const FEMALE_NAME=/female|\bwoman\b|امرأة|أنثى|hoda|salma|layla|laila|zeina|amira|fatima|sana\b|hana\b|maryam|noura|zariyah/i;
 let refreshing=false;
 function isMale(v){
  const n=`${v&&v.name||''} ${v&&v.voiceURI||''}`;
  if(MALE_NAME.test(n))return true;
  if(FEMALE_NAME.test(n))return false;
  return false;
 }
 function loadVoices(){
  const before=voices.length;
  try{voices=window.speechSynthesis.getVoices()||[]}catch{voices=[]}
  // الأصوات بتوصل متأخرة على بعض الأجهزة؛ لو الصفحة مفتوحة نعيد رسمها مرة واحدة
  if(voices.length!==before&&!refreshing&&document.querySelector('[data-voice-pick]')){
   refreshing=true;
   setTimeout(()=>{refreshing=false;try{render()}catch{}},0);
  }
  return voices;
 }
 function arVoices(){
  loadVoices();
  return voices.filter(v=>/^ar/i.test(String(v&&v.lang||'')));
 }
 function defaultVoice(list){
  if(!list.length)return null;
  const eg=v=>/^ar[-_]?eg/i.test(String(v.lang||''));
  return list.find(v=>isMale(v)&&eg(v))||list.find(v=>isMale(v))||list.find(eg)||list[0];
 }
 function arVoice(){
  const list=arVoices();
  if(!list.length)return null;
  if(cfg.voiceURI){
   const pick=list.find(v=>(v.voiceURI||v.name)===cfg.voiceURI);
   if(pick)return pick;
  }
  return defaultVoice(list);
 }
 function speakWith(text,v){
  if(!supported||!text)return false;
  try{
   const u=new SpeechSynthesisUtterance(text);
   u.lang=(v&&v.lang)||'ar-EG';
   if(v)u.voice=v;
   u.rate=0.92; u.pitch=1;
   window.speechSynthesis.cancel();
   window.speechSynthesis.speak(u);
   return true;
  }catch{return false}
 }
 function speak(text){return speakWith(text,arVoice())}
 // الدعاء بعد الأذان بصوت الشيخ سليمان الشويهي (ملف واحد بس، ومش بيتنزّل غير لما يحتاجه)
 const DUA_AUDIO='./assets/audio/dua-after-adhan-shuwaish.mp3';
 let duaEl=null;
 function playDua(){
  try{
   if(!duaEl){duaEl=new Audio(DUA_AUDIO);duaEl.preload='none';duaEl.setAttribute('playsinline','');}
   try{duaEl.currentTime=0}catch{}
   const pr=duaEl.play();
   if(pr&&typeof pr.catch==='function')pr.catch(()=>speak(ADHAN_DUA));
   return true;
  }catch{return speak(ADHAN_DUA)}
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
   if(at.getTime()>now&&(!best||at<best.at))best={at,name};
  }
  if(!best){
   const fajr=atToday(times.fajr);
   if(!fajr)return;
   const t=new Date(fajr.getTime()-10*60000); t.setDate(t.getDate()+1);
   best={at:t,name:'الفجر'};
  }
  schedule('prayer',best.at,()=>{speak(`اقتربت صلاة ${best.name}`);planPrayer()});
 }
 function planAdhkar(){
  clearTimeout(timers.morning);clearTimeout(timers.evening);
  const times=nowTimes();
  if(cfg.morning&&times.fajr){const t=nextDaily(times.fajr,45);schedule('morning',t,()=>{speak('حان موعد أذكار الصباح');planAdhkar()})}
  if(cfg.evening&&times.asr){const t=nextDaily(times.asr,30);schedule('evening',t,()=>{speak('حان موعد أذكار المساء');planAdhkar()})}
 }
 function planSalawat(){
  clearTimeout(timers.salawat);
  if(!cfg.salawat)return;
  timers.salawat=setTimeout(()=>{if(!document.hidden)speak(SALAWAT);planSalawat()},3*3600*1000);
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
  if(window.AtharNative)return; // جوه التطبيق المثبَّت النظام هو اللي بينطق، مش الصفحة
  if(running||!supported)return;
  running=true;
  try{window.speechSynthesis.onvoiceschanged=loadVoices}catch{}
  loadVoices();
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
  if(observer){observer.disconnect();observer=null}
 }
 function sync(){if(window.AtharNative){stop();return}cfg.unlocked?start():stop()}

 const ROWS=[
  ['dua','الدعاء بعد الأذان','بصوت الشيخ سليمان الشويهي بعد ما الأذان يخلص.'],
  ['salawat','الصلاة على النبي ﷺ كل ٣ ساعات','«اللهم صل وسلم على نبينا محمد».'],
  ['prayer','اقتربت صلاة …','قبل كل صلاة بعشر دقايق، وينطق اسم الصلاة.'],
  ['morning','أذكار الصباح','بعد الفجر بـ٤٥ دقيقة.'],
  ['evening','أذكار المساء','بعد العصر بنص ساعة.'],
  ['screen','ذكر على الشاشة كل نص ساعة','كارت صغير يختفي لوحده بعد ٢٠ ثانية.']
 ];
 function page(){
  const v=arVoice(), list=arVoices();
  const nativeNote=window.AtharNative?'<p class="smallnote">جوه التطبيق المثبَّت، الصوت بينطق من النظام (أندرويد) في نفس المواعيد دي، فمفيش صوت تاني من الصفحة.</p>':'';
  const appNote=window.AtharNative?'<p class="smallnote">الصوت بيتظبط من إعدادات التطبيق نفسه، مش من هنا.</p>':'';
  const used=v?('<p class="smallnote">الصوت المستخدم: '+esc(v.name)+' ('+esc(v.lang)+').</p>')
   :'<p class="smallnote">المتصفح ده مش لاقي صوت عربي. التنبيهات هتشتغل بصوت المتصفح الافتراضي، وممكن النطق يطلع مش مضبوط. لو حصل كده، ثبّتي صوت عربي من إعدادات الجهاز (Google TTS ← العربية).</p>';
  // كل الأصوات العربية، اللي بيتعرف إنه مذكر الأول، وبعدين ترتيب ثابت:
  // المصري (arz) قبل باقي اللهجات، والصوت المحلي قبل صوته الشبكة، وبعدين بالاسم.
  const langRank=v=>{const l=(String(v&&v.name||'')+' '+String(v&&v.lang||'')).toLowerCase();if(l.includes('language'))return 3;if(l.includes('arz'))return 0;if(/ar-(xa|eg|sa)/.test(l))return 1;return 2};
  const ordered=list.slice().sort((a,b)=>
    (isMale(b)?1:0)-(isMale(a)?1:0)
    || langRank(a)-langRank(b)
    || (b.localService?1:0)-(a.localService?1:0)
    || String(a.name).localeCompare(String(b.name)));
  const picker=(window.AtharNative||!ordered.length)?'':('<div class="voice-pick"><span class="voice-pick-label">الصوت</span>'
   +ordered.map(x=>{const id=x.voiceURI||x.name;const on=v&&(x.voiceURI||x.name)===(v.voiceURI||v.name);return '<div class="voice-row">'
     +'<label><input type="radio" name="voice-pick" value="'+esc(id)+'"'+(on?' checked':'')+' data-voice-pick aria-label="اختيار '+esc(x.name)+'"> <b>'+esc(x.name)+'</b> <small>'+esc(x.lang)+(isMale(x)?' · صوت رجل':'')+'</small></label>'
     +'<button type="button" class="pill soft" data-voice-sample="'+esc(id)+'">اسمعيه</button></div>'}).join('')
   +'</div>'
   +'<p class="smallnote">دوسي «اسمعيه» جنب كل صوت واسمعيه، وبعدين اختاري اللي طلعه صوت راجل. اختيارك بيتحفظ ويفضل زي ما هو.</p>');
  const testBtn=window.AtharNative?'':'<div class="row-btns"><button type="button" class="pill" data-voice="test">جرّبي الصوت</button></div>';
  const sound=supported
   ?('<p class="smallnote">'+(cfg.unlocked?'الصوت مفعّل.':'فعّلي الصوت مرة واحدة، وبعدها التنبيهات هتشتغل لحالها.')+'</p>'
     +'<div class="row-btns"><button type="button" class="pill primary" data-voice="unlock">'+(cfg.unlocked?'جرّب الصوت':'فعّلي الصوت وجرّبيه')+'</button><button type="button" class="pill" data-voice="stop">إيقاف الصوت دلوقتي</button></div>'
     +used+appNote+picker+testBtn)
   :'<p>المتصفح ده ما بيدعمش النطق الصوتي. التنبيهات المكتوبة والذكر على الشاشة شغالين عادي.</p>';
  return narrow(`${subhead('info','التنبيهات الصوتية','صوت عربي للتنبيهات، وذكر بيظهر على الشاشة، كله بيشتغل والتطبيق مفتوح.','gold')}
  <article class="card">${nativeNote}${sound}</article>
  <article class="card"><h2>التنبيهات</h2>
   <div class="stack">${ROWS.map(([k,t,d])=>`<label class="salawat"><input type="checkbox" data-voice="${k}" ${cfg[k]?'checked':''}><span><b>${esc(t)}</b><small class="smallnote">${esc(d)}</small></span></label>`).join('')}</div>
  </article>
  <p class="smallnote">كل ده بيشتغل والتطبيق مفتوح بس، وبيقف لوحده أول ما تقفلي التاب أو الشاشة، عشان ميسحبش بطارية.</p>`);
 }
 function click(b){
  if(b.dataset.voice==='unlock'){
   cfg.unlocked=true;save();
   const ok=speak('بسم الله الرحمن الرحيم. التنبيهات الصوتية اشتغلت');
   say(ok?'اتفعّل الصوت.':'المتصفح ما قدرش يشغّل الصوت.');
   start();render();
   return true;
  }
  if(b.dataset.voiceSample){
   const id=b.dataset.voiceSample;
   const pick=arVoices().find(x=>(x.voiceURI||x.name)===id);
   const ok=speakWith('اللهم صل وسلم على نبينا محمد', pick||null);
   say(ok?(pick?('الصوت: '+pick.name):'بنجرّب الصوت الافتراضي.'):'المتصفح ما قدرش يشغّل الصوت.');
   return true;
  }
  if(b.dataset.voice==='test'){
   const v=arVoice();
   const ok=speakWith('اللهم صل وسلم على نبينا محمد', v);
   say(ok?(v?`الصوت: ${v.name}`:'بنجرّب الصوت الافتراضي.'):'المتصفح ما قدرش يشغّل الصوت.');
   return true;
  }
  if(b.dataset.voice==='stop'){try{window.speechSynthesis.cancel()}catch{}say('تم إيقاف الصوت.');return true}
  if(b.closest('.dhikr-x')){const el=document.getElementById('dhikr-toast');if(el){el.classList.remove('is-on');el.hidden=true}return true}
  return false;
 }
 function change(el){
  if(el.hasAttribute&&el.hasAttribute('data-voice-pick')){
   cfg.voiceURI=el.value;save();
   const picked=arVoice();
   say(picked?`اتحفظ الصوت: ${picked.name}`:'اتحفظ الصوت.');
   return true;
  }
  const k=el.dataset.voice;
  if(!k||!Object.hasOwn(DEFAULTS,k))return false;
  cfg[k]=!!el.checked;save();
  if(k==='unlocked'){}
  if(cfg.unlocked)start();
  planPrayer();planAdhkar();planSalawat();planScreen();
  return true;
 }
 return {page,click,change,start,stop,sync,showCard,supported,arVoice};
}
