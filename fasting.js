import {FASTING_RULES} from './fasting-content.js';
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
  {id:'money',label:'صدقة بالمال',q:'الَّذِينَ يُنفِقُونَ أَمْوَالَهُم بِاللَّيْلِ وَالنَّهَارِ سِرًّا وَعَلَانِيَةً',ref:'البقرة ٢٧٤',url:'https://quran.com/2/274'},
  {id:'food',label:'إطعام الطعام',q:'وَيُطْعِمُونَ الطَّعَامَ عَلَىٰ حُبِّهِ مِسْكِينًا وَيَتِيمًا وَأَسِيرًا',ref:'الإنسان ٨',url:'https://quran.com/76/8'},
  {id:'water',label:'سقاية الماء',q:'وإفراغك من دلوك في دلو أخيك لك صدقة',ref:'الترمذي ١٩٥٦، حسن',url:'https://sunnah.com/tirmidhi:1956'},
  {id:'smile',label:'التبسّم في وجه أخيك',q:'تبسُّمك في وجه أخيك لك صدقة',ref:'الترمذي ١٩٥٦، حسن',url:'https://sunnah.com/tirmidhi:1956'},
  {id:'harm',label:'إماطة الأذى عن الطريق',q:'ويُميط الأذى عن الطريق صدقة',ref:'البخاري ٢٩٨٩، ومسلم ١٩١٤',url:'https://sunnah.com/bukhari:2989'},
  {id:'word',label:'كلمة طيبة',q:'والكلمة الطيبة صدقة',ref:'البخاري ٢٩٨٩',url:'https://sunnah.com/bukhari:2989'},
  {id:'fair',label:'العدل بين اثنين',q:'يعدل بين الاثنين صدقة',ref:'البخاري ٢٩٨٩',url:'https://sunnah.com/bukhari:2989'},
  {id:'help',label:'إعانة المسلم في حاجته',q:'ويعين الرجل على دابته فيحمل عليها أو يرفع عليها متاعه صدقة',ref:'البخاري ٢٩٨٩',url:'https://sunnah.com/bukhari:2989'},
  {id:'silence',label:'كل معروف صدقة',q:'كلُّ معروفٍ صدقة',ref:'البخاري ٦٠٢١',url:'https://sunnah.com/bukhari:6021'},
  {id:'dhikr',label:'التسبيح والتحميد والتهليل والتكبير',q:'كل تسبيحة صدقة، كل تحميدة صدقة، وكل تهليلة صدقة، وكل تكبيرة صدقة',ref:'مسلم ٧٢٠',url:'https://sunnah.com/muslim:720'}
 ];
 function loadSad(){const raw=st.get(SKEY,null)||{};const log=raw&&typeof raw.log==='object'&&raw.log?raw.log:{};return {log}}
 let sad=loadSad();
 const sadSave=()=>st.set(SKEY,sad);
 const sadList=()=>{const l=sad.log[todayIso()];return Array.isArray(l)?l.filter(id=>SADAQAT.some(x=>x.id===id)):[]};
 const sadDone=id=>sadList().includes(id);
 const sadCount=()=>SADAQAT.filter(x=>sadDone(x.id)).length;
 const sadDayCount=k=>{const l=sad.log[k];return Array.isArray(l)?l.filter(id=>SADAQAT.some(x=>x.id===id)).length:0};
 function sadWeek(){const out=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=iso(d);const n=sadDayCount(k);out.push(`<div class="sad-day${n?' has':''}"><span>${WEEK[d.getDay()]}</span><b>${N(n)}</b></div>`)}return out.join('')}
 function sadCard(){return `<article class="card" id="sadaqat">
   <div class="row"><h2>الصدقات</h2><span class="smallnote">النهارده ${N(sadCount())} من ${N(SADAQAT.length)}</span></div>
   <p class="smallnote">سجِّل ما فعلته اليوم من الصدقات: اضغط على ما فعلته فيُسجَّل على جهازك، وجنب كل نوع دليله.</p>
   <div class="sad-list">${SADAQAT.map(x=>{const on=sadDone(x.id);return `<button type="button" class="sad-item${on?' on':''}" data-sadaqa="${x.id}" aria-pressed="${on}"><span class="sad-tick">${on?icon('check','chev'):''}</span><span class="sad-body"><b>${esc(x.label)}</b><small>«${esc(x.q)}» — ${external(x.url,x.ref)}</small></span></button>`}).join('')}</div>
   <div class="sad-week" aria-label="آخر ٧ أيام">${sadWeek()}</div>
   <p class="smallnote">آخر سبعة أيام، والرقم عند كل يوم هو عدد الصدقات المسجَّلة فيه. والأنواع المذكورة أعلاه ثابتة بدليل من القرآن أو حديث صحيح.</p>
  </article>`}

 function ruleItem(x){
  const ref=x.kind==='quran'
   ?`<a href="${x.ref.href}">${esc(x.ref.label)}</a>`
   :esc(x.ref.label);
  return `<div class="rule-item">
   <b>${esc(x.t)}</b>
   <p class="quote">«${esc(x.q)}»</p>
   ${x.who?`<p class="rule-who">${esc(x.who)}</p>`:''}
   ${x.ex?`<p class="rule-ex">${esc(x.ex)}</p>`:''}
   <p class="rule-ref">الدليل: ${ref}</p>
  </div>`;
 }
 function rulesCard(){
  return `<article class="card" id="fasting-rules">
   <div class="row"><h2>أحكام الصيام</h2><span class="smallnote">بدليل من القرآن والسنة</span></div>
   <p class="smallnote">اللي محتاجه الصائم في رمضان: اللي بيفطّر، واللي ما بيفطّرش، والأعذار، والكفارة. تحت كل حكم دليله، والنص القرآني والحديث منقولين بلفظهم.</p>
   <div class="stack rules">
    ${FASTING_RULES.map(sec=>`<details class="rule-sec"><summary>${esc(sec.title)}</summary>${sec.items.map(ruleItem).join('')}</details>`).join('')}
   </div>
   <p class="smallnote">المسائل اللي فيها خلاف بين أهل العلم مش موجودة هنا عن قصد (زي الحجامة والقطرة والحقن، والحامل والمرضع، والكبير اللي ما يقدرش). ولو عندك حالة خاصة اسألي أهل العلم.</p>
  </article>`;
 }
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
  ${rulesCard()}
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
   if(!SADAQAT.some(x=>x.id===id))return true;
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
