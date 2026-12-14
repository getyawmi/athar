// الختمة: مجموعة واحدة بتتقاسم الـ٣٠ جزء. الاسم والجزء بس، من غير حسابات.
// الحالة المشتركة على خدمة جوجل (Apps Script) وبتتقرأ بـ JSONP عشان تشتغل
// على أي شبكة من غير أي إعداد في المتصفح.
export const KHATMA_API='https://script.google.com/macros/s/AKfycbz9oYehwpmQbS0dALIBOZloAxGznEuOztcg_MP-ouZlXqCllvURjKhO-xCtnGlIrI1T-A/exec';
const KEY_API='khatma.api', KEY_NAME='khatma.name', KEY_DEV='khatma.dev', KEY_CACHE='khatma.cache', KEY_LOCAL='khatma.local';
const cleanName=raw=>String(raw||'').replace(/[<>"'&\\]/g,'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,24);
let state=null, meta=null, stamp=0, busy=false, err='';
function juzMeta(){
 if(meta)return Promise.resolve(meta);
 return fetch('./assets/tanzil-metadata.xml').then(r=>{if(!r.ok)throw 0;return r.text()}).then(xml=>{
  const d=new DOMParser().parseFromString(xml,'application/xml');
  const names={};
  for(const s of d.querySelectorAll('suras > sura'))names[s.getAttribute('index')]=s.getAttribute('name');
  const out={};
  for(const j of d.querySelectorAll('juzs > juz'))out[+j.getAttribute('index')]={s:+j.getAttribute('sura'),a:+j.getAttribute('aya'),sura:names[j.getAttribute('sura')]||''};
  if(Object.keys(out).length!==30)throw 0;
  meta=out;return out;
 }).catch(()=>{meta={};return meta});
}
export function khatmaUI({icon,swatch,subhead,narrow,pill,esc,N,st,say,render}){
 const api=()=>KHATMA_API||st.get(KEY_API,'')||'';
 const myName=()=>cleanName(st.get(KEY_NAME,''));
 const myDev=()=>{
  let d=st.get(KEY_DEV,'');
  if(!d){d='d'+Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);st.set(KEY_DEV,d)}
  return d;
 };
 const blank=()=>({juz:{}});
 function local(){return st.get(KEY_LOCAL,null)||blank()}
 function saveLocal(s){st.set(KEY_LOCAL,s)}
 function current(){
  if(state)return state;
  const cached=st.get(KEY_CACHE,null);
  if(cached&&cached.juz)return cached;
  return api()?blank():local();
 }
 const mine=()=>Object.entries(current().juz).filter(([,v])=>v&&v.d===myDev()).map(([k])=>+k);
 const counts=()=>{
  const j=current().juz;
  let done=0,taken=0;
  for(const k in j){taken++;if(j[k].done)done++}
  return {done,taken,free:30-taken};
 };
 function call(params){
  const url=new URL(api());
  for(const k in params)if(params[k]!==undefined&&params[k]!==null)url.searchParams.set(k,String(params[k]));
  const cb='__khatma_'+Math.random().toString(36).slice(2,10);
  url.searchParams.set('cb',cb);
  url.searchParams.set('t',String(Date.now()));
  return new Promise((resolve,reject)=>{
   const s=document.createElement('script');
   let settled=false;
   const finish=()=>{if(settled)return true;settled=true;clearTimeout(timer);try{delete window[cb]}catch{}s.remove();return false};
   const timer=setTimeout(()=>{if(!finish())reject(new Error('انتهت المهلة'))},20000);
   window[cb]=data=>{if(finish())return;resolve(data)};
   s.onerror=()=>{if(finish())return;reject(new Error('الشبكة'))};
   s.src=url.href;
   document.head.appendChild(s);
  });
 }
 function absorb(data){
  if(!data||data.ok!==true||!data.juz)throw new Error((data&&data.error)||'رد غير مفهوم');
  state={juz:data.juz};
  stamp=Date.now();
  err='';
  if(!api())saveLocal(state); else st.set(KEY_CACHE,state);
 }
 async function sync(){
  if(!api()){state=local();return}
  try{absorb(await call({op:'state'}))}
  catch(e){err=e.message||'تعذّر الاتصال'}
 }
 function openJuz(n){
  const m=meta&&meta[n];
  if(!m||!m.s){say('تعذّر فتح الجزء دلوقتي. جرّب تاني بعد لحظة.');return}
  location.hash=`#quran/${m.s}/${m.a}`;
 }
 function tile(n){
  const s=current().juz[n]||current().juz[String(n)];
  const m=meta&&meta[n];
  const label=m?`${m.sura} · ${N(m.a)}`:'';
  const cls=s?(s.done?'done':s.d===myDev()?'mine':'taken'):'free';
  const who=s?esc(s.n):'متاح';
  return `<button type="button" class="juz ${cls}" data-k="juz" data-juz="${n}" aria-label="الجزء ${N(n)}${s?`، ${who}، افتح القراءة`:'، متاح، احجزه واقرأه'}${s&&s.done?'، خلص':''}">
   <span class="juz-n">${N(n)}</span>
   ${label?`<span class="juz-sura">${esc(label)}</span>`:''}
   <span class="juz-foot"><span class="juz-who">${s&&s.done?icon('check','chev'):''}${who}</span>${s?`<span class="juz-read">اقرأ</span>`:''}</span>
  </button>`;
 }
 function progress(){
  const c=counts();
  const pct=Math.round(c.done/30*100);
  return `<article class="card khatma-progress">
   <div class="row"><div><b>${N(c.done)} من ${N(30)}</b><small class="smallnote">جزء خلص</small></div><div class="khatma-pct">${N(pct)}٪</div></div>
   <div class="khatma-bar" role="img" aria-label="${N(c.done)} من ${N(30)} خلصوا"><span style="width:${pct}%"></span></div>
   <ul class="khatma-stats">
    <li><span>خلصوا</span><b>${N(c.done)}</b></li>
    <li><span>محجوزين</span><b>${N(c.taken)}</b></li>
    <li><span>فاضلين</span><b>${N(c.free)}</b></li>
   </ul>
  </article>`;
 }
 function mineCard(){
  const list=mine();
  if(!list.length)return '';
  const j=current().juz;
  return `<article class="card">
   <h2>أجزائي</h2>
   <div class="khatma-mine">${list.sort((a,b)=>a-b).map(n=>`<span class="chip${j[n].done?' is-done':''}"><button type="button" class="chip-go" data-k="juz" data-juz="${n}">الجزء ${N(n)}${j[n].done?icon('check','chev'):''}</button><button type="button" class="chip-btn" data-k="done" data-juz="${n}" aria-pressed="${j[n].done?'true':'false'}" aria-label="${j[n].done?'إلغاء تعليم الخلاص':'علّم الجزء خلص'}">${icon('check','chev')}</button><button type="button" class="chip-btn" data-k="release" data-juz="${n}" aria-label="سيب الجزء ${N(n)}">${icon('close','chev')}</button></span>`).join('')}</div>
   <p class="smallnote">دوس على رقم الجزء تفتحه وتقراه. الصح تعلّم بيه إنك خلّصت، والضربة تسيبه لحد تاني.</p>
  </article>`;
 }
 function setup(){
  const code='https://github.com/getyawmi/athar/blob/main/apps-script/Code.gs';
  return `<details class="card khatma-setup">
   <summary>توصيل المجموعة</summary>
   <p class="smallnote">الختمة المشتركة محتاجة رابط مجموعة. لحد ما يتحفظ هنا، كل اللي بتعمله محفوظ على الجهاز ده بس.</p>
   <ol class="khatma-steps">
    <li>افتح <a href="https://script.new" target="_blank" rel="noopener noreferrer">script.new</a> بحساب جوجل، وامسح اللي في المحرر.</li>
    <li>دوس «انسخ كود المجموعة» تحت، والصقه في المحرر.</li>
    <li>من فوق: <b>Deploy</b> ← <b>New deployment</b> ← الترس ← <b>Web app</b>. خلّي <b>Execute as</b> = Me، و<b>Who has access</b> = Anyone، وبعدين Deploy ووافق على الصلاحيات.</li>
    <li>انسخ رابط الـ Web app (بينتهي بـ <code dir="ltr">/exec</code>)، والصقه هنا.</li>
   </ol>
   <div class="row-btns"><button type="button" class="pill soft" data-k="copy-code">انسخ كود المجموعة</button><a class="pill" href="${code}" target="_blank" rel="noopener noreferrer">الكود على جيت هاب</a></div>
   <label for="khatma-api">رابط المجموعة</label>
   <input id="khatma-api" type="url" inputmode="url" dir="ltr" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(st.get(KEY_API,''))}">
   <div class="row-btns"><button type="button" class="pill primary" data-k="save-api">حفظ الرابط</button><button type="button" class="pill" data-k="clear-api">مسح</button></div>
  </details>`;
 }
 function page(){
  const name=myName(), connected=!!api();
  const banner=connected?'':
   `<div class="card khatma-note"><b>${icon('info','chev')} وضع الجهاز</b><p>المجموعة لسه مش متوصّلة، فاللي بتعمله هنا مش هيشوفه حد تاني.</p></div>`;
  if(!name)return narrow(`${subhead('book','الختمة','٣٠ جزءًا نتقاسمها بينا: كل واحد ياخد جزء، والكل يشوف مين خلّص.','green')}${banner}
   <article class="card">
    <h2>اسمك إيه؟</h2>
    <p class="smallnote">أول اسم بس، هو اللي هيظهر جنب الجزء اللي هتاخده.</p>
    <label class="searchbar" for="khatma-name"><input id="khatma-name" type="text" maxlength="24" autocomplete="given-name" placeholder="مثلًا: سارة" value=""></label>
    <button type="button" class="pill primary" data-k="save-name">يلا نبدأ</button>
   </article>${connected?'':setup()}`);
  const upd=stamp?new Date(stamp).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'}):'';
  return narrow(`${subhead('book','الختمة','٣٠ جزءًا نتقاسمها بينا: كل واحد ياخد جزء، والكل يشوف مين خلّص.','green')}${banner}
   ${progress()}
   <article class="card">
    <div class="row khatma-head"><h2>الأجزاء</h2><span class="smallnote">${name?`إنت: ${esc(name)}`:'من غير اسم'}</span></div>
    <div class="juz-grid">${Array.from({length:30},(_,i)=>tile(i+1)).join('')}</div>
    <div class="khatma-foot">
     <button type="button" class="pill" data-k="refresh">${icon('beads','chev')} تحديث</button>
     ${upd?`<span class="smallnote">آخر تحديث ${upd}</span>`:''}
    </div>
    ${err?`<p class="form-error">${esc(err)}</p>`:''}
    <p class="smallnote">دوس على أي جزء يفتحلك المصحف من أول الجزء. الجزء الفاضي بيتحجز باسمك الأول، والجزء اللي مع حد تاني بيتقرا عادي من غير ما يتغيّر.</p>
   </article>
   ${mineCard()}
   ${connected?`<div class="cites">${pill('#info','عن أثر وحفظ البيانات','soft')}</div>`:setup()}`);
 }
 function paint(){
  const v=document.getElementById('view');
  if(!v||!v.querySelector('.juz-grid')&&!v.querySelector('#khatma-name'))return false;
  v.innerHTML=page();
  return true;
 }
 async function act(op,extra={}){
  if(busy)return;
  busy=true;
  try{
   if(!api()){
    const s=local();
    const juz=extra.juz;
    if(op==='claim'){if(s.juz[juz])return;s.juz[juz]={n:myName(),d:myDev(),done:false,t:Date.now()};saveLocal(s);state=s}
    if(op==='done'){if(s.juz[juz]){s.juz[juz].done=true;saveLocal(s);state=s}}
    if(op==='undo'){if(s.juz[juz]){s.juz[juz].done=false;saveLocal(s);state=s}}
    if(op==='release'){delete s.juz[juz];saveLocal(s);state=s}
    return;
   }
   const data=await call({op,juz:extra.juz,dev:myDev(),name:op==='claim'?myName():undefined});
   absorb(data);
   if(data.note==='taken')say('الجزء ده مع حد تاني.');
   else if(data.note==='notyours')say('الجزء ده مش معاك.');
  }catch(e){err=e.message||'تعذّر الحفظ'}
  finally{busy=false}
 }
 function after(){
  if(!api())state=local();
  Promise.all([juzMeta(),api()?sync():null]).then(()=>{paint()}).catch(()=>{paint()});
 }
 function click(b){
  const k=b.dataset.k;
  if(!k)return false;
  const juz=b.dataset.juz?+b.dataset.juz:null;
  if(k==='save-name'){
   const input=document.getElementById('khatma-name');
   const name=cleanName(input?input.value:'');
   if(name.length<2){say('اكتب اسمك الأول.');input&&input.focus();return true}
   st.set(KEY_NAME,name);
   say(`أهلًا ${name}`);
   render();
   return true;
  }
  if(k==='save-api'){
   const input=document.getElementById('khatma-api');
   const raw=(input?input.value:'').trim();
   let url='';
   try{const u=new URL(raw);if(u.protocol==='https:')url=u.href}catch{}
   if(!url){say('الرابط مش صحيح. لازم يبدأ بـ https:// وينتهي بـ /exec');return true}
   st.set(KEY_API,url);
   state=null;err='';
   say('اتوصّلت المجموعة.');
   render();
   return true;
  }
  if(k==='copy-code'){
   const copy=t=>{
    if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t);
    return Promise.reject(new Error('clipboard'));
   };
   fetch('./apps-script/Code.gs').then(r=>r.text()).then(copy)
    .then(()=>say('اتنسخ. الصقه في محرر Apps Script.'))
    .catch(()=>say('ما قدرناش ننسخ هنا. افتح «الكود على جيت هاب» وانسخه من هناك.'));
   return true;
  }
  if(k==='clear-api'){st.set(KEY_API,'');state=null;render();return true}
  if(k==='refresh'){if(!api()){state=local();paint();return true}sync().then(()=>paint());return true}
  if(k==='juz'){
   const s=current().juz[juz];
   if(!s){act('claim',{juz}).then(()=>{paint();say(`الجزء ${N(juz)} بقى معاك.`);openJuz(juz)});return true}
   openJuz(juz);
   return true;
  }
  if(k==='done'){
   const s=current().juz[juz];
   if(!s||s.d!==myDev()){say('الجزء ده مش معاك.');return true}
   const back=!!s.done;
   act(back?'undo':'done',{juz}).then(()=>{paint();say(back?`رجعنا الجزء ${N(juz)} مفتوح.`:`تمّ الجزء ${N(juz)}.`)});
   return true;
  }
  if(k==='release'){act('release',{juz}).then(()=>{paint();say(`سيبت الجزء ${N(juz)}.`)});return true}
  return false;
 }
 return {page,after,click};
}
