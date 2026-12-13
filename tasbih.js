// السبحة: عدّاد لكل ذكر على حدة
const KEY='layali.tasbih';
const today=()=>new Date().toISOString().slice(0,10);
export const DHIKR=[
 {id:'subhan',text:'سبحان الله',target:33},
 {id:'hamd',text:'الحمد لله',target:33},
 {id:'akbar',text:'الله أكبر',target:34},
 {id:'tahlil',text:'لا إله إلا الله',target:100},
 {id:'subhanhamd',text:'سبحان الله وبحمده',target:100},
 {id:'salawat',text:'اللهم صلّ وسلّم على سيدنا محمد',target:100},
 {id:'istighfar',text:'أستغفر الله',target:100},
 {id:'hawla',text:'لا حول ولا قوة إلا بالله',target:100},
 {id:'khams',text:'سبحان الله والحمد لله ولا إله إلا الله والله أكبر',target:100}
];
export function tasbihUI({icon,subhead,narrow,esc,N,st,say}){
 function load(){
  const raw=st.get('tasbih',null)||{};
  if(raw.date!==today())return {date:today(),active:raw.active||'subhan',counts:{},totals:{},targets:raw.targets||{}};
  return Object.assign({date:today(),active:'subhan',counts:{},totals:{},targets:{}},raw);
 }
 let s=load();
 const save=()=>st.set('tasbih',s);
 const target=id=>s.targets[id]||(DHIKR.find(d=>d.id===id)||{}).target||33;
 const count=id=>s.counts[id]||0;
 function page(){
  const a=DHIKR.find(d=>d.id===s.active)||DHIKR[0];
  return narrow(`${subhead('beads','السبحة','اختر الذكر اللي بتعدّه، وكل ذكر بيحفظ عدّه لوحده على جهازك.','gold')}
  <article class="card tasbih">
   <div class="dhikr-chips" role="group" aria-label="اختر الذكر">
    ${DHIKR.map(d=>`<button type="button" class="chip ${d.id===a.id?'is-active':''}" data-dhikr="${d.id}">${esc(d.text)}</button>`).join('')}
   </div>
   <button type="button" class="tasbih-btn" data-tasbih-add aria-label="عدّ ${esc(a.text)}">
    <span class="tasbih-count"><b>${N(count(a.id))}</b><small>من ${N(target(a.id))}</small></span>
    <span class="tasbih-hint">${esc(a.text)}</span>
   </button>
   <div class="tasbih-meta"><span>الدورات: <b>${N(Math.floor((s.totals[a.id]||0)/target(a.id)))}</b></span><span>اليوم: <b>${N(s.totals[a.id]||0)}</b></span></div>
   <div class="tasbih-targets" role="group" aria-label="عدد الذكر">
    ${[33,100,1000].map(t=>`<button type="button" class="pill tab" data-tasbih-target="${t}" ${target(a.id)===t?'aria-current="page"':''}>${N(t)}</button>`).join('')}
   </div>
   <div class="tasbih-actions"><button type="button" class="pill" data-tasbih-reset>تصفير هذا الذكر</button></div>
  </article>
  <article class="card"><h2>عدّك اليوم</h2>
   <ul class="dhikr-list">${DHIKR.map(d=>`<li ${d.id===a.id?'class="is-active"':''}><span>${esc(d.text)}</span><b>${N(s.totals[d.id]||0)}</b></li>`).join('')}</ul>
   <p class="smallnote">العدّاد أداة للمتابعة فقط، ولا يُحدّد عددًا واجبًا. يُحفظ على جهازك ولا يُرسل لأي مكان، ويبدأ من جديد كل يوم.</p>
  </article>`);
 }
 function refresh(){
  const view=document.getElementById('view'); if(!view||!view.querySelector('.tasbih'))return;
  view.innerHTML=page();
 }
 function click(b){
  const view=document.getElementById('view');
  if(b.dataset.dhikr){s.active=b.dataset.dhikr;save();refresh();return true}
  if(b.dataset.tasbihTarget){
   const a=s.active;s.targets[a]=Number(b.dataset.tasbihTarget);s.counts[a]=0;save();refresh();return true;
  }
  if('tasbihReset' in b.dataset){const a=s.active;s.counts[a]=0;s.totals[a]=0;save();refresh();say('تم تصفير العدّ.');return true}
  if('tasbihAdd' in b.dataset){
   const a=s.active;
   s.counts[a]=(s.counts[a]||0)+1; s.totals[a]=(s.totals[a]||0)+1;
   if(navigator.vibrate)try{navigator.vibrate(12)}catch{}
   if(s.counts[a]>=target(a)){s.counts[a]=0;save();refresh();say('تمّت الدورة. تقبّل الله.')}
   else {save();
    const el=view.querySelector('.tasbih-count'); if(el)el.innerHTML=`<b>${N(s.counts[a])}</b><small>من ${N(target(a))}</small>`;
    const m=view.querySelector('.tasbih-meta'); if(m)m.innerHTML=`<span>الدورات: <b>${N(Math.floor((s.totals[a]||0)/target(a)))}</b></span><span>اليوم: <b>${N(s.totals[a]||0)}</b></span>`;
    const list=view.querySelector('.dhikr-list'); if(list)list.innerHTML=DHIKR.map(d=>`<li ${d.id===a?'class="is-active"':''}><span>${esc(d.text)}</span><b>${N(s.totals[d.id]||0)}</b></li>`).join('');
   }
   return true;
  }
  return false;
 }
 return {page,click};
}
