// الختمة: مجموعة واحدة بتتقاسم الـ٣٠ جزء، وكل جزء يستوعب ١٠ قرّاء.
// الاسم الأول بس، من غير حسابات. الحالة المشتركة على خدمة جوجل (Apps Script)
// وبتتقرأ بـ JSONP عشان تشتغل على أي شبكة من غير أي إعداد في المتصفح.
// القراءة مفتوحة للكل، والحجز هو اللي بيحفظ الجزء. القارئ بيعرض الجزء لوحده
// من أول آية لآخر آية، ومش بيكمّل على باقي القرآن.
export const KHATMA_API='https://script.google.com/macros/s/AKfycbz9oYehwpmQbS0dALIBOZloAxGznEuOztcg_MP-ouZlXqCllvURjKhO-xCtnGlIrI1T-A/exec';
const KEY_API='khatma.api', KEY_NAME='khatma.name', KEY_DEV='khatma.dev', KEY_CACHE='khatma.cache', KEY_LOCAL='khatma.local', KEY_META='khatma.meta';
const MAX=10, JUZ=30;
const cleanName=raw=>String(raw||'').replace(/[<>"'&\\]/g,'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,24);
let state=null, meta=null, stamp=0, busy=false, err='';
let relJuz=0, relUntil=0;
function juzMeta(){
 if(meta)return Promise.resolve(meta);
 let cached=null;
 try{cached=JSON.parse(localStorage.getItem('layali.'+KEY_META))}catch{}
 if(cached&&Object.keys(cached).length===JUZ){meta=cached;return Promise.resolve(meta)}
 return fetch('./assets/quran/juz.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(out=>{
  if(!out||Object.keys(out).length!==JUZ)throw 0;
  meta=out;try{localStorage.setItem('layali.'+KEY_META,JSON.stringify(out))}catch{};return out;
 }).catch(()=>{meta={};return meta});
}
export function khatmaUI({icon,swatch,subhead,narrow,pill,esc,N,st,say,render,getQuranIndex,getSura}){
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
 // كل جزء بقى فيه لغاية ١٠ أعضاء، وبنقبل الشكل القديم (عضو واحد) كمان.
 const membersOf=n=>{
  const v=current().juz[n]||current().juz[String(n)];
  if(!v)return [];
  return Array.isArray(v)?v:v.n?[v]:[];
 };
 const mine=()=>{const out=[];for(let n=1;n<=JUZ;n++)if(membersOf(n).some(m=>m.d===myDev()))out.push(n);return out};
 const counts=()=>{
  let full=0,taken=0,reads=0;
  for(let n=1;n<=JUZ;n++){
   const l=membersOf(n);
   if(l.length){taken++;if(l.length>=MAX)full++;reads+=l.filter(m=>m.done).length}
  }
  return {full,taken,reads,free:JUZ-taken};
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
 function openJuz(n){location.hash=`#khatma/${n}`}
 function tile(n){
  const list=membersOf(n);
  const m=meta&&meta[n];
  const label=m?`${m.sura} · ${N(m.a)}`:'';
  const mineHere=list.some(x=>x.d===myDev());
  const full=list.length>=MAX;
  const cls=list.length?(full?'full':mineHere?'mine':'taken'):'free';
  const names=list.map(x=>esc(x.n));
  const who=list.length?(names.slice(0,2).join('، ')+(names.length>2?` +${N(names.length-2)}`:'')):'متاح';
  const badge=full?'مكتمل':list.length?`${N(list.length)}/${N(MAX)}`:'';
  const spoken=list.length?`، ${names.slice(0,3).join('، ')}، ${N(list.length)} من ${N(MAX)}`:'، متاح';
  return `<button type="button" class="juz ${cls}" data-k="juz" data-juz="${n}" aria-label="الجزء ${N(n)}${spoken}${full?'، مكتمل':'، افتح القراءة'}">
   <span class="juz-top"><span class="juz-n">${N(n)}</span>${badge?`<span class="juz-badge${full?' is-full':''}">${badge}</span>`:''}</span>
   ${label?`<span class="juz-sura">${esc(label)}</span>`:''}
   <span class="juz-foot"><span class="juz-who">${who}</span>${mineHere?`<span class="juz-read">اقرأ</span>`:''}</span>
  </button>`;
 }
 function progress(){
  const c=counts();
  const pct=Math.round(c.full/JUZ*100);
  return `<article class="card khatma-progress">
   <div class="row"><div><b>${N(c.full)} من ${N(JUZ)}</b><small class="smallnote">جزء مكتمل · ${N(MAX)} من ${N(MAX)}</small></div><div class="khatma-pct">${N(pct)}٪</div></div>
   <div class="khatma-bar" role="img" aria-label="${N(c.full)} من ${N(JUZ)} جزء مكتمل"><span style="width:${pct}%"></span></div>
   <ul class="khatma-stats">
    <li><span>فيهم حد</span><b>${N(c.taken)}</b></li>
    <li><span>مكتملين</span><b>${N(c.full)}</b></li>
    <li><span>فاضلين</span><b>${N(c.free)}</b></li>
   </ul>
   <p class="smallnote">${N(c.reads)} قراءة اتعلّمت خلص لحد دلوقتي.</p>
  </article>`;
 }
 function mineCard(){
  const list=mine();
  if(!list.length)return '';
  const rows=list.sort((a,b)=>a-b).map(n=>{
   const me=membersOf(n).find(x=>x.d===myDev());
   return `<span class="chip${me&&me.done?' is-done':''}"><button type="button" class="chip-go" data-k="juz" data-juz="${n}">الجزء ${N(n)}${me&&me.done?icon('check','chev'):''}</button><button type="button" class="chip-btn" data-k="done" data-juz="${n}" aria-pressed="${me&&me.done?'true':'false'}" aria-label="${me&&me.done?'إلغاء تعليم الخلاص':'علّم قراءتك أتممت'}">${icon('check','chev')}</button><button type="button" class="chip-btn" data-k="release" data-juz="${n}" aria-label="سيب الجزء ${N(n)}">${icon('close','chev')}</button></span>`;
  }).join('');
  return `<article class="card">
   <h2>أجزائي</h2>
   <div class="khatma-mine">${rows}</div>
   <p class="smallnote">دوس على رقم الجزء تفتحه وتقراه. الصح تعلّم إن قراءتك أتممت، والضربة تسيب الجزء لحد تاني.</p>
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
 function grid(){
  const name=myName(), connected=!!api();
  const banner=connected?'':`<div class="card khatma-note"><b>${icon('info','chev')} وضع الجهاز</b><p>المجموعة لسه مش متوصّلة، فاللي بتعمله هنا مش هيشوفه حد تاني.</p></div>`;
  if(!name)return narrow(`${subhead('book','الختمة','٣٠ جزءًا نتقاسمها: كل جزء يستوعب ١٠ قرّاء، واللي حجز الجزء هو اللي يفتحه ويقراه.','green')}${banner}
   <article class="card">
    <h2>اسمك إيه؟</h2>
    <p class="smallnote">أول اسم بس، هو اللي هيظهر جنب الجزء اللي هتاخده.</p>
    <label class="searchbar" for="khatma-name"><input id="khatma-name" type="text" maxlength="24" autocomplete="given-name" placeholder="مثلًا: سارة" value=""></label>
    <button type="button" class="pill primary" data-k="save-name">يلا نبدأ</button>
   </article>
   <article class="card">
    <div class="row"><h2>دعاء ختم القرآن</h2>${pill('#khatmdua','افتح الدعاء')}</div>
    <p class="smallnote">لما تخلّص جزءك أو تخلّص المصحف: أدعية من القرآن والسنة الصحيحة تناسب اللحظة.</p>
   </article>${connected?'':setup()}`);
  const upd=stamp?new Date(stamp).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'}):'';
  return narrow(`${subhead('book','الختمة','٣٠ جزءًا نتقاسمها: كل جزء يستوعب ١٠ قرّاء، واللي حجز الجزء هو اللي يفتحه ويقراه.','green')}${banner}
   ${progress()}
   <article class="card">
    <div class="row khatma-head"><h2>الأجزاء</h2><span class="smallnote">${name?`إنت: ${esc(name)}`:'من غير اسم'}</span></div>
    <div class="juz-grid">${Array.from({length:JUZ},(_,i)=>tile(i+1)).join('')}</div>
    <div class="khatma-foot">
     <button type="button" class="pill" data-k="refresh">${icon('beads','chev')} تحديث</button>
     ${upd?`<span class="smallnote">آخر تحديث ${upd}</span>`:''}
    </div>
    ${err?`<p class="form-error">${esc(err)}</p>`:''}
    <p class="smallnote">دوس على أي جزء يفتحلك الجزء نفسه من أول آية لآخر آية. الجزء الواحد بياخد ${N(MAX)} أشخاص، ولما يكمل بيظهر «مكتمل» ومحدش يقدر يحجز فيه تاني.</p>
   </article>
   <article class="card">
    <div class="row"><h2>دعاء ختم القرآن</h2>${pill('#khatmdua','افتح الدعاء')}</div>
    <p class="smallnote">لما تخلّص جزءك أو تخلّص المصحف: أدعية من القرآن والسنة الصحيحة تناسب اللحظة.</p>
   </article>
   ${mineCard()}
   ${connected?`<div class="cites">${pill('#info','عن أثر وحفظ البيانات','soft')}</div>`:setup()}`);
 }
 function claimBar(n){
  const list=membersOf(n);
  const me=list.find(x=>x.d===myDev());
  const full=list.length>=MAX;
  if(me){
   return `<div class="card juz-claim" id="juz-claim">
    <div class="row"><b>إنت في الجزء ده</b><span class="juz-badge${me.done?' is-full':''}">${me.done?'قراءتك أتممت':`${N(list.length)}/${N(MAX)}`}</span></div>
    <div class="row-btns"><button type="button" class="pill ${me.done?'':'primary'}" data-k="done" data-juz="${n}" aria-pressed="${me.done?'true':'false'}">${me.done?'أعد فتحها':'علّم قراءتي أتممت'}</button><button type="button" class="pill" data-k="release" data-juz="${n}">سيب الجزء</button></div>
   </div>`;
  }
  if(full){
   return `<div class="card juz-claim" id="juz-claim"><div class="row"><b>الجزء مكتمل</b><span class="juz-badge is-full">${N(MAX)}/${N(MAX)}</span></div><p class="smallnote">${list.map(x=>esc(x.n)).join('، ')}</p><p class="smallnote">مفيش مكان لحد تاني في الجزء ده، بس تقدر تقراه عادي.</p></div>`;
  }
  return `<div class="card juz-claim" id="juz-claim">
   <div class="row"><b>الجزء ${N(n)} فيه ${N(list.length)} من ${N(MAX)}</b>${list.length?`<span class="juz-badge">${N(list.length)}/${N(MAX)}</span>`:''}</div>
   ${list.length?`<p class="smallnote">${list.map(x=>esc(x.n)).join('، ')}</p>`:''}
   <button type="button" class="pill primary" data-k="claim" data-juz="${n}">احجز الجزء ده</button>
  </div>`;
 }
 async function juzPage(n){
  await juzMeta();
  const m=meta&&meta[n];
  const head=subhead('book',`الجزء ${N(n)}`,m?`من ${esc(m.sura)} · آية ${N(m.a)} — الجزء لوحده من أوله لآخره.`:'الجزء لوحده من أوله لآخره.');
  const tools=`<div class="row-btns juz-tools">${pill('#khatma',`${icon('right','chev')} كل الأجزاء`)}${n>1?pill(`#khatma/${n-1}`,`${icon('right','chev')} الجزء ${N(n-1)}`,'soft'):''}${n<JUZ?pill(`#khatma/${n+1}`,`الجزء ${N(n+1)} ${icon('arrow','chev')}`,'soft'):''}</div>`;
  if(!m)return narrow(`${head}<div class="card"><p class="msg">مش قادرين نفتح الجزء ده دلوقتي.</p></div>`);
  const next=meta[n+1]||null;
  let c;
  try{
   const idx=await getQuranIndex();
   c=[{v:[idx.opener]}];
   const lastS=next?next.s:114;
   for(let s=m.s;s<=lastS;s++)c[s-1]=await getSura(s);
  }catch{return narrow(`${head}<div class="card"><p class="msg">النص محتاج اتصال بالإنترنت أول مرة.</p></div>`)}
  const parts=[];
  const basmala=c[0].v[0];
  const bare=x=>x.normalize('NFD').replace(/\p{M}/gu,'');
  for(let s=m.s;s<=114;s++){
   if(next&&s>next.s)break;
   const sura=c[s-1];
   if(!sura)break;
   const from=s===m.s?m.a:1;
   const to=next&&s===next.s?next.a-1:sura.length;
   if(to<from)continue;
   const rows=[];
   for(let a=from;a<=to;a++){
    const raw=sura.v[a-1]||'';
    let body=raw,open='';
    if(a===1&&s!==1&&s!==9){
     const first=raw.split(' ',4).join(' ');
     if(bare(first)===bare(basmala)&&raw.length>first.length+1){open=first;body=raw.slice(first.length+1)}
    }
    rows.push(`${open?`<p class="verse juz-basmala">${esc(open)}</p>`:''}<p class="verse"><span class="verse-index" aria-label="آية ${N(a)}">${N(a)}</span> ${esc(body)}</p>`);
   }
   parts.push(`<section class="juz-sura-block"><h3 class="juz-sura-title">سورة ${esc(sura.name)}</h3>${rows.join('')}</section>`);
  }
  return narrow(`${head}${tools}${claimBar(n)}<div class="card reader juz-reader">${parts.join('')}</div>${tools}
   <div class="cites"><a href="https://tanzil.net/download/" target="_blank" rel="noopener noreferrer">النص: مشروع تنزيل</a></div>`);
 }
 async function page(sub){
  const n=Number(sub);
  if(Number.isInteger(n)&&n>=1&&n<=JUZ)return juzPage(n);
  return grid();
 }
 function paint(){
  const sub=(location.hash.split('/')[1]||'');
  if(sub)return false;
  const v=document.getElementById('view');
  if(!v||!v.querySelector('.juz-grid')&&!v.querySelector('#khatma-name'))return false;
  v.innerHTML=grid();
  return true;
 }
 function repaintBar(n){
  const el=document.getElementById('juz-claim');
  if(!el)return false;
  const box=document.createElement('div');
  box.innerHTML=claimBar(n);
  el.replaceWith(box.firstElementChild);
  return true;
 }
 async function act(op,extra={}){
  if(busy)return;
  busy=true;
  try{
   if(!api()){
    const s=local();
    const juz=extra.juz;
    const l=s.juz[juz]||(s.juz[juz]=[]);
    const i=l.findIndex(x=>x.d===myDev());
    if(op==='claim'){if(i<0&&l.length<MAX)l.push({n:myName(),d:myDev(),done:false,t:Date.now()})}
    if(op==='done'&&i>=0)l[i].done=true;
    if(op==='undo'&&i>=0)l[i].done=false;
    if(op==='release'&&i>=0){l.splice(i,1);if(!l.length)delete s.juz[juz]}
    saveLocal(s);state=s;
    return;
   }
   const data=await call({op,juz:extra.juz,dev:myDev(),name:op==='claim'?myName():undefined});
   absorb(data);
   if(data.note==='full')say('الجزء ده كمل، فيه ١٠ قرّاء.');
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
  if(k==='juz'){openJuz(juz);return true}
  if(k==='claim'){
   act('claim',{juz}).then(()=>{repaintBar(juz);say(`الجزء ${N(juz)} بقى معاك.`)});
   return true;
  }
  if(k==='done'){
   const me=membersOf(juz).find(x=>x.d===myDev());
   if(!me){say('الجزء ده مش معاك.');return true}
   const back=!!me.done;
   act(back?'undo':'done',{juz}).then(()=>{repaintBar(juz);say(back?`رجعنا الجزء ${N(juz)} مفتوح.`:`تمّت قراءة الجزء ${N(juz)}.`)});
   return true;
  }
  if(k==='release'){
   const now=Date.now();
   if(!(relJuz===juz&&now<relUntil)){
    relJuz=juz;relUntil=now+6000;
    say(`متأكد إنك عايز تسيب الجزء ${N(juz)}؟ اضغط تاني في ٦ ثواني.`);
    return true;
   }
   relJuz=0;relUntil=0;
   act('release',{juz}).then(()=>{repaintBar(juz);say(`سيبت الجزء ${N(juz)}.`)});
   return true;
  }
  return false;
 }
 return {page,after,click};
}
