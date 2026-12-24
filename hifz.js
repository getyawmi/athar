// حفظ السور: تختار سورة (أو جزء منها)، تتخبّى الآيات، وتكشفها آية آية لما تختبر نفسك.
// مفيش تسجيل ولا حفظ نتيجة: الاختبار لنفسك، والمحفوظ على الجهاز هو آخر سورة وآخر نطاق بس.
const KEY='hifz';
const bare=x=>String(x||'').normalize('NFD').replace(/\p{M}/gu,'');
export function hifzUI({icon,swatch,subhead,narrow,pill,esc,N,st,say,render,getQuranIndex,getSura,external,suraName,isEN}){
 const conf=()=>{const v=st.get(KEY,null);return {s:v&&Number.isInteger(v.s)&&v.s>=1&&v.s<=114?v.s:null,from:v&&Number.isInteger(v.from)?v.from:null,to:v&&Number.isInteger(v.to)?v.to:null,hint:!!(v&&v.hint)}};
 function save(patch){const c={...conf(),...patch};st.set(KEY,c);return c}
 let revealed=new Set();   // أرقام الآيات المكشوفة في السورة الحالية
 let curSura=null;         // رقم السورة اللي الـSet بتاعها شغال
 const key=n=>n;
 function versesOf(S,s,opener){
  return S.v.map((raw,i)=>{
   const n=i+1;
   const head=raw.split(' ',4).join(' ');
   const sep=i===0&&s!==1&&s!==9&&bare(head)===bare(opener)&&raw.length>head.length+1;
   return {n,basmala:sep?head:'',text:sep?raw.slice(head.length+1):raw};
  });
 }
 function rangeOf(len,c){
  const from=Math.min(Math.max(1,c.from||1),len);
  const to=Math.min(Math.max(from,c.to||len),len);
  return {from,to};
 }
 const ar=n=>N(n);
 function picker(){
  const c=conf();
  return narrow(`${subhead('book','حفظ السور','اختار سورة، خبّي الآيات، وامتحن نفسك آية آية.','green')}
  ${c.s?`<a class="card cat-card" href="#hifz/${c.s}">${swatch('book','gold')}<div><b>كمّل من حيث وقفت</b><small>سورة ${esc(indexNames[c.s-1]||'')}${c.from?` · من آية ${ar(c.from)} لآية ${ar(c.to||indexLen[c.s-1]||'')}`:''}</small></div>${icon('arrow','chev')}</a>`:''}
  <label class="searchbar">${icon('search')}<input id="hifzsearch" type="search" aria-label="ابحث عن سورة بالاسم أو الرقم" placeholder="ابحث عن سورة بالاسم أو الرقم" autocomplete="off"></label>
  <div class="suras" id="hifzsuras">${suraList()}</div>
  <p class="smallnote">الاختبار لنفسك: لا تُسجَّل نتيجة ولا يراها أحد. وآخر سورة ونطاق هما فقط ما يُحفظ على جهازك.</p>
  <div class="cites">${external('https://tanzil.net/','النص: مشروع تنزيل')}</div>`);
 }
 let indexNames=[], indexLen=[];
 function suraList(){
  const q=(document.getElementById('hifzsearch')?.value||'');
  const nq=bare(q).replace(/[أإآ]/g,'ا').trim();
  const list=indexNames.map((name,i)=>({n:i+1,name,len:indexLen[i]})).filter(s=>!nq||bare(s.name).includes(nq)||String(s.n)===nq);
  return list.map(s=>`<a href="#hifz/${s.n}" class="sura"><span class="badge">${ar(s.n)}</span>${esc((isEN&&isEN()&&suraName&&suraName(s.n))||s.name)}<small>${ar(s.len)} آية</small>${icon('arrow','chev')}</a>`).join('')||'<p class="msg">لا توجد سورة بهذا الاسم أو الرقم.</p>';
 }
 function rowsHtml(list,from,to,hint){
  return list.filter(v=>v.n>=from&&v.n<=to).map(v=>{
   const on=revealed.has(key(v.n));
   const first=(v.text.split(' ')[0]||'').replace(/[٠-٩0-9]+$/,'');
   return `<li class="hifz-row${on?' shown':''}" data-ayah="${v.n}">
    ${v.basmala?`<p class="hifz-basmala">${esc(v.basmala)}</p>`:''}
    <button type="button" class="hifz-btn${on?' shown':''}" data-hifz-reveal="${v.n}" aria-pressed="${on}" aria-label="اكشف الآية ${ar(v.n)}">
     <span class="hifz-num">${ar(v.n)}</span>
     <span class="hifz-text">${esc(v.text)}</span>
     <span class="hifz-mask" aria-hidden="true">${hint&&first?esc(first)+' …':'اضغط لتكشف'}</span>
    </button>
   </li>`;
  }).join('');
 }
 async function test(s){
  const idx=await getQuranIndex();
  const S=await getSura(s);
  if(!S)return picker();
  if(curSura!==s){revealed=new Set();curSura=s;if(conf().s!==s)save({s,from:null,to:null})}
  const c=save({s});
  const {from,to}=rangeOf(S.length,c);
  const hint=conf().hint;
  const total=to-from+1;
  const shown=[...revealed].filter(n=>n>=from&&n<=to).length;
  const opts=sel=>Array.from({length:S.length},(_,i)=>i+1).map(n=>`<option value="${n}" ${n===sel?'selected':''}>${ar(n)}</option>`).join('');
  return narrow(`${subhead('book',`سورة ${esc(S.name)}`,`${ar(S.length)} آية · اختبر حفظك من آية ${ar(from)} لآية ${ar(to)}`)}
  <div class="reader-tools">${pill('#hifz',`${icon('right','chev')} كل السور`)}${pill(`#quran/${s}`,`${icon('book','chev')} اقرأ السورة`)}</div>
  <div class="card hifz-panel">
   <div class="hifz-tools">
    <label class="hifz-pick">من آية <select data-hifz-from aria-label="من آية">${opts(from)}</select></label>
    <label class="hifz-pick">إلى آية <select data-hifz-to aria-label="إلى آية">${opts(to)}</select></label>
   </div>
   <div class="hifz-tools">
    <button type="button" class="pill" data-hifz-hide>اخفِ الكل</button>
    <button type="button" class="pill" data-hifz-show>أظهر الكل</button>
    <button type="button" class="pill" data-hifz-hint aria-pressed="${hint}">${icon('star','chev')} أول كلمة كتلميح</button>
   </div>
   <p class="hifz-count" data-hifz-count>${shown?`ظهر منها ${ar(shown)} من ${ar(total)} آية`:`${ar(total)} آية مخفية · اضغط على أي آية تكشفها`}</p>
  </div>
  <ul class="hifz-list">${rowsHtml(versesOf(S,s,idx.opener),from,to,hint)}</ul>
  <p class="smallnote">اضغط على الآية تكشفها. «أول كلمة كتلميح» بتوريك أول كلمة بس قبل ما تكشف.</p>`);
 }
 async function page(arg){
  const idx=await getQuranIndex();
  indexNames=idx.suras.map(x=>x.name);indexLen=idx.suras.map(x=>x.length);
  const s=Number(arg);
  if(Number.isInteger(s)&&s>=1&&s<=114)return test(s);
  return picker();
 }
 function count(){
  const el=document.querySelector('[data-hifz-count]');if(!el)return;
  const rows=[...document.querySelectorAll('.hifz-row')];
  const total=rows.length, shown=rows.filter(r=>revealed.has(key(Number(r.dataset.ayah)))).length;
  el.textContent=shown?`ظهر منها ${ar(shown)} من ${ar(total)} آية`:`${ar(total)} آية مخفية · اضغط على أي آية تكشفها`;
  if(shown===total&&total>1)say('أتممت السورة كلها. أسأل الله أن يثبّت ما حفظته.');
 }
 function setRow(row,on){
  const b=row.querySelector('[data-hifz-reveal]');
  row.classList.toggle('shown',on);
  if(b){b.classList.toggle('shown',on);b.setAttribute('aria-pressed',String(on))}
 }
 function click(b){
  if(b.dataset.hifzReveal){
   const n=Number(b.dataset.hifzReveal);
   const on=!revealed.has(key(n));
   if(on)revealed.add(key(n));else revealed.delete(key(n));
   setRow(b.closest('.hifz-row'),on);count();return true;
  }
  if('hifzHide' in b.dataset){revealed=new Set();for(const r of document.querySelectorAll('.hifz-row'))setRow(r,false);count();return true}
  if('hifzShow' in b.dataset){for(const r of document.querySelectorAll('.hifz-row')){revealed.add(key(Number(r.dataset.ayah)));setRow(r,true)}count();return true}
  if('hifzHint' in b.dataset){
   const on=!conf().hint;save({hint:on});b.setAttribute('aria-pressed',String(on));
   for(const r of document.querySelectorAll('.hifz-row')){
    const mask=r.querySelector('.hifz-mask');if(!mask)continue;
    const t=r.querySelector('.hifz-text')?.textContent||'';
    const first=(t.split(' ')[0]||'').replace(/[٠-٩0-9]+$/,'');
    mask.textContent=on&&first?first+' …':'اضغط لتكشف';
   }
   return true;
  }
  return false;
 }
 function change(el){
  if(el.matches('[data-hifz-from]')||el.matches('[data-hifz-to]')){
   const box=el.closest('.hifz-panel');
   const from=Number(box.querySelector('[data-hifz-from]').value);
   const to=Number(box.querySelector('[data-hifz-to]').value);
   const c=conf();
   save(from<=to?{from,to}:{from:el.matches('[data-hifz-from]')?from:to,to:el.matches('[data-hifz-from]')?from:to});
   revealed=new Set();render();
   return true;
  }
  return false;
 }
 function input(el){
  if(el.id==='hifzsearch'){const box=document.getElementById('hifzsuras');if(box)box.innerHTML=suraList();return true}
  return false;
 }
 return {page,click,change,input};
}
