// سجل الصيام: علامة اليوم، عدد الأيام، والقضاء. يُحفظ على الجهاز.
const KEY='layali.fasting';
const SKEY='layali.sadaqat';
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const todayIso=()=>iso(new Date());
const WEEK=['أحد','اثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت'];
export function fastingUI({icon,subhead,narrow,pill,esc,N,st,say,external}){
 function load(){const raw=st.get(KEY,null)||{};return {log:raw.log||{},owed:Number.isInteger(raw.owed)?raw.owed:0}}
 let s=load();
 const now=new Date();
 let view={y:now.getFullYear(),m:now.getMonth()};
 const save=()=>st.set(KEY,s);
 const SADAQAT=[
  {id:'fast',label:'صمت'},
  {id:'money',label:'تصدقت'},
  {id:'smile',label:'ابتسمت'},
  {id:'harm',label:'شلت أذى عن الطريق'},
  {id:'word',label:'كلمة طيبة'},
  {id:'fair',label:'عدلت بين اتنين'},
  {id:'help',label:'عاونت حد في حاجته'}
 ];
 function loadSad(){const raw=st.get(SKEY,null)||{};const log=raw&&typeof raw.log==='object'&&raw.log?raw.log:{};return {log}}
 let sad=loadSad();
 const sadSave=()=>st.set(SKEY,sad);
 const sadList=()=>{const l=sad.log[todayIso()];return Array.isArray(l)?l.filter(id=>SADAQAT.some(x=>x.id===id)):[]};
 const sadDone=id=>id==='fast'?s.log[todayIso()]==='fasted':sadList().includes(id);
 const sadCount=()=>SADAQAT.filter(x=>sadDone(x.id)).length;
 const sadDayCount=k=>{const l=sad.log[k];const n=Array.isArray(l)?l.filter(id=>SADAQAT.some(x=>x.id===id)&&id!=='fast').length:0;return n+(s.log[k]==='fasted'?1:0)};
 function sadWeek(){const out=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=iso(d);const n=sadDayCount(k);out.push(`<div class="sad-day${n?' has':''}"><span>${WEEK[d.getDay()]}</span><b>${N(n)}</b></div>`)}return out.join('')}
 function sadCard(){return `<article class="card" id="sadaqat">
   <div class="row"><h2>الصدقات</h2><span class="smallnote">النهارده ${N(sadCount())} من ${N(SADAQAT.length)}</span></div>
   <p class="smallnote">عملت إيه النهارده من الصدقات؟ دوسي على اللي عملتيه، وبيتسجّل على الجهاز.</p>
   <div class="row-btns">${SADAQAT.map(x=>{const on=sadDone(x.id);return `<button type="button" class="pill ${on?'primary':''}" data-sadaqa="${x.id}" aria-pressed="${on}">${on?icon('check','chev'):''}${esc(x.label)}</button>`}).join('')}</div>
   <div class="sad-week" aria-label="آخر ٧ أيام">${sadWeek()}</div>
   <p class="smallnote">آخر ٧ أيام، ورقم كل يوم هو عدد الصدقات المسجّلة فيه.</p>
   <details class="sad-src"><summary>الأنواع دي جاية من فين؟</summary>
    <p class="smallnote">«كلُّ معروفٍ صدقة» — ${external('https://sunnah.com/bukhari:6021','صحيح البخاري ٦٠٢١')}.</p>
    <p class="smallnote">وعن أبي هريرة رضي الله عنه: «يعدل بين الاثنين صدقة، ويعين الرجل على دابته فيحمل عليها أو يرفع عليها متاعه صدقة، والكلمة الطيبة صدقة، وكل خطوة يخطوها إلى الصلاة صدقة، ويميط الأذى عن الطريق صدقة» — ${external('https://sunnah.com/bukhari:2989','صحيح البخاري ٢٩٨٩')}.</p>
    <p class="smallnote">وعن أبي ذر رضي الله عنه: «تبسُّمك في وجه أخيك لك صدقة» — ${external('https://sunnah.com/tirmidhi:1956','سنن الترمذي ١٩٥٦')}، وقال الترمذي: هذا حديث حسن غريب.</p>
    <p class="smallnote">والصدقة بالمال داخلة في عموم الصدقة، و«كل معروف صدقة» يعني أي عمل خير بتعمليه بيتحسب صدقة.</p>
   </details>
  </article>`}

 const fasted=()=>Object.values(s.log).filter(v=>v==='fasted').length;
 const broke=()=>Object.values(s.log).filter(v=>v==='broke').length;
 function monthLabel(y,m){return new Intl.DateTimeFormat('ar-EG',{month:'long',year:'numeric'}).format(new Date(y,m,1))}
 function grid(){
  const first=new Date(view.y,view.m,1);
  const days=new Date(view.y,view.m+1,0).getDate();
  const offset=first.getDay();
  const t=todayIso();
  const cells=[];
  for(let i=0;i<offset;i++)cells.push('<span class="cal-pad" aria-hidden="true"></span>');
  for(let d=1;d<=days;d++){
   const key=`${view.y}-${String(view.m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
   const status=s.log[key]||'';
   const future=key>t;
   cells.push(`<button type="button" class="cal-day ${status}${key===t?' is-today':''}${future?' is-future':''}" data-fast-day="${key}" ${future?'disabled aria-disabled="true"':''} aria-label="${key}${status==='fasted'?' صمت':status==='broke'?' أفطرت':''}"><b>${N(d)}</b>${status?`<i class="cal-dot" aria-hidden="true"></i>`:''}</button>`);
  }
  return cells.join('');
 }
 function page(){
  const t=todayIso(), today=s.log[t]||'none';
  return narrow(`${subhead('star','الصيام','سجلّك الشخصي: صمتِ النهارده ولا لأ، وعدد الأيام، واللي عليك من قضاء.','gold')}
  <article class="card fast-today">
   <small>النهارده · ${new Intl.DateTimeFormat('ar-EG',{weekday:'long',day:'numeric',month:'long'}).format(new Date())}</small>
   <div class="row-btns fast-btns">
    <button type="button" class="pill ${today==='fasted'?'primary':''}" data-fast="fasted" aria-pressed="${today==='fasted'}">صمت</button>
    <button type="button" class="pill ${today==='broke'?'primary':''}" data-fast="broke" aria-pressed="${today==='broke'}">أفطرت</button>
    <button type="button" class="pill" data-fast="none" aria-pressed="${today==='none'}">مسح</button>
   </div>
  </article>
  ${sadCard()}
  <article class="card">
   <div class="cal-head">
    <button type="button" class="cal-nav" data-month="1" aria-label="الشهر التالي">${icon('arrow','chev')}</button>
    <div class="cal-title"><b>${monthLabel(view.y,view.m)}</b><button type="button" class="cal-today-btn" data-month="0">الشهر الحالي</button></div>
    <button type="button" class="cal-nav" data-month="-1" aria-label="الشهر السابق">${icon('right','chev')}</button>
   </div>
   <div class="cal-week">${WEEK.map(w=>`<span>${w}</span>`).join('')}</div>
   <div class="cal-grid">${grid()}</div>
   <p class="smallnote">اضغطي على أي يوم لتغيير علامته: مرة صمت، ومرة أفطرت، ومرة مسح. الأيام اللي جاية مش بتتعلّم.</p>
   <div class="cal-legend"><span><i class="cal-dot fasted"></i> صمت</span><span><i class="cal-dot broke"></i> أفطرت</span><span><i class="cal-dot is-today"></i> النهارده</span></div>
  </article>
  <article class="card">
   <h2>الحساب</h2>
   <ul class="fast-stats">
    <li><span>أيام صمتها</span><b>${N(fasted())}</b></li>
    <li><span>أيام أفطرتها</span><b>${N(broke())}</b></li>
    <li><span>عليّ قضاء</span><b>${N(s.owed)}</b></li>
   </ul>
   <div class="row-btns"><button type="button" class="pill" data-owed="1">+ يوم قضاء</button><button type="button" class="pill" data-owed="-1">− يوم</button><button type="button" class="pill" data-owed="0">تصفير القضاء</button></div>
   <p class="smallnote">ده سجلّ شخصي للمتابعة، مش فتوى. أحكام القضاء تختلف بحسب العذر (سفر، مرض، حمل)، ولو مش متأكدة اسألي أهل العلم. السجل محفوظ على جهازك بس.</p>
  </article>`);
 }
 function refresh(){const v=document.getElementById('view');if(v&&v.querySelector('.fast-today'))v.innerHTML=page()}
 function click(b){
  if(b.dataset.month!==undefined){
   const step=Number(b.dataset.month);
   if(step===0){const d=new Date();view={y:d.getFullYear(),m:d.getMonth()}}
   else {const d=new Date(view.y,view.m+step,1);view={y:d.getFullYear(),m:d.getMonth()}}
   refresh();return true;
  }
  if(b.dataset.fast){const t=todayIso();const v=b.dataset.fast;if(v==='none')delete s.log[t];else s.log[t]=v;save();refresh();say(v==='fasted'?'تم تسجيل صيام اليوم.':v==='broke'?'تم تسجيل الفطر اليوم.':'تم مسح علامة اليوم.');return true}
  if(b.dataset.fastDay){const k=b.dataset.fastDay;if(k>todayIso()){say('ما ينفعش تعلّمي يوم لسه ما جاش.');return true}const cur=s.log[k];const next=cur===undefined?'fasted':cur==='fasted'?'broke':undefined;if(next)s.log[k]=next;else delete s.log[k];save();refresh();return true}
  if(b.dataset.sadaqa){
   const id=b.dataset.sadaqa,t=todayIso();
   if(id==='fast'){
    if(s.log[t]==='fasted'){say('الصيام مسجّل فوق في كارت النهارده.');return true}
    s.log[t]='fasted';save();refresh();say('اتسجّل صيام النهارده.');return true;
   }
   const list=new Set(sadList());
   if(list.has(id))list.delete(id);else list.add(id);
   if(list.size)sad.log[t]=[...list];else delete sad.log[t];
   sadSave();refresh();say(list.has(id)?'اتسجّلت الصدقة النهارده.':'اتشالت من النهارده.');return true;
  }
  if(b.dataset.owed!==undefined){
   if(b.dataset.owed==='0')s.owed=0; else s.owed=Math.max(0,s.owed+Number(b.dataset.owed));
   save();refresh();return true;
  }
  return false;
 }
 return {page,click};
}
