// الاستماع للقرآن: تلاوات متدفقة من everyayah.com، بلا تحميل داخل التطبيق.
export const RECITERS=[
 {id:'Alafasy_128kbps',name:'مشاري العفاسي'},
 {id:'Husary_128kbps',name:'محمود خليل الحصري'},
 {id:'Minshawy_Murattal_128kbps',name:'محمد صديق المنشاوي (مرتّل)'},
 {id:'Abdul_Basit_Murattal_192kbps',name:'عبد الباسط عبد الصمد (مرتّل)'},
 {id:'Abdurrahmaan_As-Sudais_192kbps',name:'عبد الرحمن السديس'},
 {id:'Minshawy_Mujawwad_192kbps',name:'المنشاوي (مجوّد)'},
 {id:'Husary_Mujawwad_64kbps',name:'الحصري (مجوّد)'},
 {id:'Yasser_Ad-Dussary_128kbps',name:'ياسر الدوسري'}
];
const BASE='https://everyayah.com/data/';
const p3=n=>String(n).padStart(3,'0');
export const ayahUrl=(folder,s,a)=>`${BASE}${folder}/${p3(s)}${p3(a)}.mp3`;

export function audioUI({icon,esc,N,st,say,getQuranIndex}){
 let el=null, sura=null, reciter=(st.get('audio',{})||{}).reciter||RECITERS[0].id, index=1, playing=false;
 // إعادة المحاولة لما النت يقطع: بنوقف ونحاول تاني بدل ما نعلّق
 let retryTimer=null, retryDelay=0, pendingRetry=false;
 if(typeof document!=='undefined'){
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&el&&!el.paused){el.pause()}});
  window.addEventListener('pagehide',()=>{if(el&&!el.paused)el.pause()});
  window.addEventListener('online',()=>{
   if(!pendingRetry)return;
   if(retryTimer){clearTimeout(retryTimer);retryTimer=null}
   retryDelay=0;
   if(sura)play();
  });
 }
 function audio(){
  if(!el){el=new Audio();el.preload='none';
   el.addEventListener('ended',()=>{ if(sura&&index<sura.length){index+=1;play()} else advance() });
   el.addEventListener('error',()=>{playing=false;update();waitForNet()});
   el.addEventListener('pause',()=>{playing=false;update()});
   el.addEventListener('play',()=>{playing=true;pendingRetry=false;retryDelay=0;update()});
  }
  return el;
 }
 function savePos(){const cur=st.get('audio',{})||{};st.set('audio',Object.assign({},cur,{reciter,s: sura? sura.n : cur.s,a:index}))}
 function mark(){
  document.querySelectorAll('.verse-row.playing').forEach(x=>x.classList.remove('playing'));
  if(!sura)return;
  const row=document.getElementById(`ayah-${index}`);
  if(row){row.classList.add('playing');row.scrollIntoView({block:'center',behavior:'smooth'})}
 }
 function nativeState(){
  try{
   if(typeof window!=='undefined'&&window.AtharNative&&typeof AtharNative.quranState==='function')return AtharNative.quranState();
  }catch(e){}
  return '';
 }
 function update(){
  const bar=document.getElementById('audio-bar');
  if(!bar)return;
  const btn=bar.querySelector('[data-audio="toggle"]');
  if(btn)btn.innerHTML=playing?icon('close'):'<svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  const st_=bar.querySelector('[data-audio-status]');
  if(st_)st_.textContent=sura?`الآية ${N(index)} من ${N(sura.length)}`:'';
  mark();
 }
 function play(){
  if(!sura)return;
  if(index<1)index=1;
  if(index>sura.length)index=sura.length;
  const a=audio();
  a.src=ayahUrl(reciter,sura.n,index);
  a.play().catch(()=>{playing=false;update();waitForNet()});
  savePos();update();
 }
 // السورة أتممت: نكمّل على اللي بعدها بنفس القارئ لحد آخر المصحف
 async function advance(){
  if(!sura){playing=false;update();return}
  const next=await suraAt(sura.n+1);
  if(next===undefined){waitForNet();return}
  if(!next){playing=false;savePos();update();say('وصلت لآخر المصحف. تقبّل الله.') ;return}
  sura=next;index=1;savePos();
  try{ if(location.hash!==`#quran/${next.n}`)location.hash=`#quran/${next.n}` }catch(e){}
  play();
 }
 // null يعني مفيش سورة بالرقم ده، undefined يعني مش عارفين (الكتالوج مش جاهز)
 async function suraAt(n){
  if(!(n>=1&&n<=114))return null;
  try{const idx=await getQuranIndex();return idx&&idx.suras[n-1]?idx.suras[n-1]:null}catch(e){return undefined}
 }
 function waitForNet(){
  pendingRetry=true;
  say('الشبكة واقفة. هنحاول نكمّل أول ما ترجع.');
  if(retryTimer)return;
  retryDelay=retryDelay?Math.min(60000,retryDelay*2):5000;
  retryTimer=setTimeout(()=>{retryTimer=null;if(pendingRetry&&sura)play()},retryDelay);
 }
 function stop(){
  if(retryTimer){clearTimeout(retryTimer);retryTimer=null}
  pendingRetry=false;retryDelay=0;
  if(el){el.pause();el.removeAttribute('src')}
  playing=false;update();
 }
 function bind(suraObj){
  sura=suraObj;
  const saved=st.get('audio',{})||{};
  // نفس السورة اللي كنا فيها: نكمّل من الآية المحفوظة. سورة تانية: نبدأ من أولها
  if(saved.s===sura.n&&saved.a&&saved.a<=sura.length)index=saved.a;
  else index=1;
  if(nativeState()==='playing')playing=true;
  update();
 }
 function click(b){
  const act=b.dataset.audio;
  if(!act)return false;
  if(act==='toggle'){
   if(playing){
    if(el)el.pause();
    else{try{window.AtharNative&&AtharNative.quranPause&&AtharNative.quranPause()}catch(e){}playing=false;update()}
   }else play();
   return true;
  }
  if(act==='next'){ if(sura&&index<sura.length){index+=1;play()} return true }
  if(act==='prev'){ if(sura&&index>1){index-=1;play()} return true }
  if(act==='stop'){ stop(); return true }
  return false;
 }
 function change(e){
  const sel=e.target.closest('[data-audio="reciter"]');
  if(!sel)return false;
  reciter=sel.value;savePos();
  if(playing)play();
  say('التلاوة: '+ (RECITERS.find(r=>r.id===reciter)?.name||''));
  return true;
 }
 function bar(suraObj){
  return `<div class="audio-bar" id="audio-bar" data-sura="${suraObj.n}">
   <button type="button" class="circle-btn" data-audio="toggle" aria-label="تشغيل أو إيقاف التلاوة"><svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></button>
   <div class="audio-info"><b>استمع للسورة</b><small data-audio-status>الآية ${N(index)} من ${N(suraObj.length)}</small></div>
   <div class="audio-controls">
    <button type="button" class="circle-btn" data-audio="prev" aria-label="الآية السابقة">${icon('right','chev')}</button>
    <button type="button" class="circle-btn" data-audio="next" aria-label="الآية التالية">${icon('arrow','chev')}</button>
    <button type="button" class="circle-btn" data-audio="stop" aria-label="إيقاف">${icon('close','chev')}</button>
   </div>
   <label class="audio-reciter"><span class="smallnote">القارئ</span>
    <select data-audio="reciter">${RECITERS.map(r=>`<option value="${r.id}" ${r.id===reciter?'selected':''}>${esc(r.name)}</option>`).join('')}</select>
   </label>
   <p class="smallnote audio-credit">التلاوات متدفقة من <a href="https://everyayah.com/" target="_blank" rel="noopener noreferrer">everyayah.com</a> ولا تُحمَّل داخل التطبيق. التلاوة بتكمّل لوحدها للسورة اللي بعدها. اختر قارئًا آخر من القائمة.</p>
  </div>`;
 }
 return {bar,bind,click,change,stop};
}
