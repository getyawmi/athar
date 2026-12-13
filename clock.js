// التاريخ الهجري والميلادي والساعة
const AR='ar-EG';
export function hijri(date=new Date()){
 try{
  const f=new Intl.DateTimeFormat(AR+'-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'});
  return f.format(date).replace('هـ','هـ');
 }catch{return ''}
}
export function gregorian(date=new Date()){
 return new Intl.DateTimeFormat(AR,{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(date);
}
export function clockTime(date=new Date()){
 return new Intl.DateTimeFormat(AR,{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true}).format(date);
}
export function dateBar(){
 return `<section class="card datebar" aria-label="التاريخ والساعة">
  <div class="datebar-main"><div><small>التاريخ الهجري</small><b id="hijri-date">${hijri()}</b></div>
  <div class="clockbox"><span id="clock-now">${clockTime()}</span><small>${gregorian()}</small></div></div>
  <p class="smallnote">التاريخ الهجري محسوب على تقويم أم القرى داخل المتصفح، وقد يختلف يومًا عن تقويم بلدك.</p>
 </section>`;
}
let timer=null, watching=false;
function stop(){if(timer){clearInterval(timer);timer=null}}
function needed(){return !!(document.getElementById('clock-now')||document.getElementById('hijri-date')||document.querySelector('[data-countdown]'))}
export function startClock(){
 if(!watching){watching=true;document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else startClock()});}
 if(document.hidden||!needed()){stop();return}
 const tick=()=>{
  const now=new Date();
  const c=document.getElementById('clock-now');
  if(c)c.textContent=clockTime(now);
  for(const el of document.querySelectorAll('[data-countdown]')){
   const iso=el.getAttribute('data-countdown');
   if(!iso){continue}
   const diff=new Date(iso)-now;
   if(diff<=0){el.textContent='الآن';continue}
   const hh=Math.floor(diff/3600000),mm=Math.floor(diff%3600000/60000),ss=Math.floor(diff%60000/1000);
   const n=x=>new Intl.NumberFormat('ar-EG',{useGrouping:false}).format(x);
   el.textContent=hh>0?`باقي ${n(hh)} ساعة و${n(mm)} دقيقة`:`باقي ${n(mm)} دقيقة و${n(ss)} ثانية`;
  }
  const h=document.getElementById('hijri-date');
  if(h){const v=hijri(now);if(v&&h.textContent!==v)h.textContent=v;}
 };
 tick();
 stop();
 timer=setInterval(tick,1000);
}
