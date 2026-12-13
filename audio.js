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

export function audioUI({icon,esc,N,st,say}){
 let el=null, sura=null, reciter=(st.get('audio',{})||{}).reciter||RECITERS[0].id, index=1, playing=false;
 if(typeof document!=='undefined'){
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&el&&!el.paused){el.pause()}});
  window.addEventListener('pagehide',()=>{if(el&&!el.paused)el.pause()});
 }
 function audio(){
  if(!el){el=new Audio();el.preload='none';
   el.addEventListener('ended',()=>{ if(sura&&index<sura.length){index+=1;play()} else {playing=false;update();say('انتهت السورة.')} });
   el.addEventListener('error',()=>{playing=false;update();say('تعذّر تشغيل التلاوة. تأكد من الاتصال بالإنترنت.')});
   el.addEventListener('pause',()=>{playing=false;update()});
   el.addEventListener('play',()=>{playing=true;update()});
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
  const a=audio();
  a.src=ayahUrl(reciter,sura.n,index);
  a.play().catch(()=>{playing=false;update();say('لم يبدأ التشغيل. جرّب مرة أخرى.')});
  savePos();update();
 }
 function stop(){if(el){el.pause();el.removeAttribute('src')}playing=false;update()}
 function bind(suraObj){
  sura=suraObj;
  const saved=st.get('audio',{})||{};
  if(saved.s===sura.n&&saved.a&&saved.a<=sura.length)index=saved.a;
  update();
 }
 function click(b){
  const act=b.dataset.audio;
  if(!act)return false;
  if(act==='toggle'){ if(playing){el&&el.pause()} else play(); return true }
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
   <p class="smallnote audio-credit">التلاوات متدفقة من <a href="https://everyayah.com/" target="_blank" rel="noopener noreferrer">everyayah.com</a> ولا تُحمَّل داخل التطبيق. اختر قارئًا آخر من القائمة.</p>
  </div>`;
 }
 return {bar,bind,click,change,stop};
}
