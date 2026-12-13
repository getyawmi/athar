// السبحة الإلكترونية
const KEY='layali.tasbih';
const today=()=>new Date().toISOString().slice(0,10);
export function tasbihUI({icon,subhead,narrow,esc,N,st,say}){
 function load(){
  const raw=st.get('tasbih',null)||{};
  if(raw.date!==today())return {date:today(),count:0,cycle:0,total:raw.total||0,target:raw.target||33};
  return Object.assign({date:today(),count:0,cycle:0,total:0,target:33},raw);
 }
 let s=load();
 const save=()=>st.set('tasbih',s);
 function digits(){
  const total=Math.max(s.target,s.count);
  return `<div class="tasbih-count" aria-live="polite"><b>${N(s.count)}</b><small>من ${N(s.target)}</small></div>`;
 }
 function page(){
  const words=s.target===33?'سبحان الله · الحمد لله · الله أكبر':s.target===100?'سبحان الله وبحمده':'ذكر';
  return narrow(`${subhead('beads','السبحة','عدّاد للذكر، يحفظ عدّك على هذا الجهاز ويعود من حيث توقّفت.','gold')}
  <article class="card tasbih">
   <div class="tasbih-targets" role="group" aria-label="عدد الذكر">
    ${[33,100,1000].map(t=>`<button type="button" class="pill tab" data-tasbih-target="${t}" ${s.target===t?'aria-current="page"':''}>${N(t)}</button>`).join('')}
   </div>
   <button type="button" class="tasbih-btn" data-tasbih-add aria-label="عدّ ذكرًا">${digits()}<span class="tasbih-hint">اضغط للعدّ</span></button>
   <div class="tasbih-meta"><span>الدورات: <b>${N(s.cycle)}</b></span><span>اليوم: <b>${N(s.total)}</b></span></div>
   <div class="tasbih-actions">
    <button type="button" class="pill" data-tasbih-reset>تصفير العدّ</button>
    <span class="smallnote">${esc(words)}</span>
   </div>
   <p class="smallnote">العدّاد أداة للمتابعة فقط، ولا يُحدّد عددًا واجبًا. يُحفظ العدد على جهازك ولا يُرسل لأي مكان.</p>
  </article>`);
 }
 function renderPage(){
  const view=document.getElementById('view');
  if(!view)return;
  const card=view.querySelector('.tasbih');
  if(!card)return;
  card.querySelector('.tasbih-btn').innerHTML=digits()+'<span class="tasbih-hint">اضغط للعدّ</span>';
  card.querySelector('.tasbih-meta').innerHTML=`<span>الدورات: <b>${N(s.cycle)}</b></span><span>اليوم: <b>${N(s.total)}</b></span>`;
 }
 function click(b){
  if(!('tasbihAdd' in b.dataset)&&!b.dataset.tasbihTarget&&!('tasbihReset' in b.dataset))return false;
  if(b.dataset.tasbihTarget){
   s.target=Number(b.dataset.tasbihTarget);s.count=0;s.cycle=0;save();
   const view=document.getElementById('view');
   view.querySelectorAll('[data-tasbih-target]').forEach(x=>x.setAttribute('aria-current',String(Number(x.dataset.tasbihTarget)===s.target)));
   renderPage();return true;
  }
  if('tasbihReset' in b.dataset){s.count=0;s.cycle=0;save();renderPage();say('تم تصفير العدّ.');return true}
  s.count+=1;s.total+=1;
  if(s.count>=s.target){s.count=0;s.cycle+=1;say('تمّت الدورة. تقبّل الله.')}
  if(navigator.vibrate)try{navigator.vibrate(12)}catch{}
  save();renderPage();return true;
 }
 return {page,click};
}
