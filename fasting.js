// سجل الصيام: علامة اليوم، عدد الأيام، والقضاء. يُحفظ على الجهاز.
const KEY='layali.fasting';
const day=()=>new Date().toISOString().slice(0,10);
export function fastingUI({icon,subhead,narrow,pill,esc,N,st,say}){
 function load(){const raw=st.get(KEY,null)||{};return {log:raw.log||{},owed:Number.isInteger(raw.owed)?raw.owed:0}}
 let s=load();
 const save=()=>st.set(KEY,s);
 const fasted=()=>Object.values(s.log).filter(v=>v==='fasted').length;
 const broke=()=>Object.values(s.log).filter(v=>v==='broke').length;
 function days(n){const out=[];for(let i=n-1;i>=0;i--){const d=new Date(Date.now()-i*86400000);out.push({iso:d.toISOString().slice(0,10),d})}return out}
 function page(){
  const t=day(), today=s.log[t]||'none';
  const list=days(14);
  return narrow(`${subhead('star','الصيام','سجلّك الشخصي: صمتِ النهارده ولا لأ، وعدد الأيام، واللي عليك من قضاء.','gold')}
  <article class="card fast-today">
   <small>النهارده · ${new Intl.DateTimeFormat('ar-EG',{weekday:'long',day:'numeric',month:'long'}).format(new Date())}</small>
   <div class="row-btns fast-btns">
    <button type="button" class="pill ${today==='fasted'?'primary':''}" data-fast="fasted" aria-pressed="${today==='fasted'}">صمت</button>
    <button type="button" class="pill ${today==='broke'?'primary':''}" data-fast="broke" aria-pressed="${today==='broke'}">أفطرت</button>
    <button type="button" class="pill" data-fast="none" aria-pressed="${today==='none'}">مسح</button>
   </div>
  </article>
  <article class="card">
   <h2>الأيام الأخيرة</h2>
   <div class="fast-grid">${list.map(x=>`<button type="button" class="fast-day ${s.log[x.iso]||''}" data-fast-day="${x.iso}" aria-label="${x.iso}"><b>${N(Number(x.iso.slice(8)))}</b><span>${new Intl.DateTimeFormat('ar-EG',{weekday:'short'}).format(x.d)}</span></button>`).join('')}</div>
   <p class="smallnote">اضغطي على أي يوم لتغيير علامته: مرة صمت، ومرة أفطرت، ومرة مسح.</p>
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
  if(b.dataset.fast){const t=day();const v=b.dataset.fast;if(v==='none')delete s.log[t];else s.log[t]=v;save();refresh();say(v==='fasted'?'تم تسجيل صيام اليوم.':v==='broke'?'تم تسجيل الفطر اليوم.':'تم مسح علامة اليوم.');return true}
  if(b.dataset.fastDay){const k=b.dataset.fastDay;const cur=s.log[k];const next=cur===undefined?'fasted':cur==='fasted'?'broke':undefined;if(next) s.log[k]=next;else delete s.log[k];save();refresh();return true}
  if(b.dataset.owed!==undefined){
   if(b.dataset.owed==='0')s.owed=0; else s.owed=Math.max(0,s.owed+Number(b.dataset.owed));
   save();refresh();return true;
  }
  return false;
 }
 return {page,click};
}
