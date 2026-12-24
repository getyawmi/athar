// متابعة الصلوات الخمس: علامة لكل صلاة في اليوم، وعدّاد، وآخر سبعة أيام. بتتحفظ على الجهاز.
const KEY='layali.salah';
const PRAYERS=[
 {id:'fajr',ar:'الفجر',en:'Fajr'},
 {id:'dhuhr',ar:'الظهر',en:'Dhuhr'},
 {id:'asr',ar:'العصر',en:'Asr'},
 {id:'maghrib',ar:'المغرب',en:'Maghrib'},
 {id:'isha',ar:'العشاء',en:'Isha'}
];
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const todayIso=()=>iso(new Date());
export function salahUI({icon,subhead,narrow,esc,N,st,say,isEN}){
 const EN={
  title:'The five prayers',desc:'A tick for each prayer, day by day. Saved on your device only.',
  today:'Today',of:'of',done:'prayed',tap:'Tap a prayer when you have prayed it.',
  week:'The last seven days',weekHint:'The number under each day is how many of the five you marked.',
  virtue:'Its virtue',
  h1:'Five prayers in a day and night are due from every Muslim; nothing else is due except what you volunteer.',
  h2:'The five prayers are like a river at your door: whoever washes in it five times a day, nothing of his dirt remains.',
  note:'This is a personal log to help you keep track, not a ruling. If you miss a prayer, the way back is to pray it and ask Allah’s forgiveness; the details of making up missed prayers differ between scholars, so ask one for your case.',
  saved:'Saved on this device.',
  cleared:'Today’s marks are cleared.',
  src:'Sources: Sahih al-Bukhari 46 and 528.'
 };
 const AR={
  title:'الصلوات الخمس',desc:'علامة لكل صلاة، يوم بيوم. وبتتحفظ على جهازك بس.',
  today:'النهارده',of:'من',done:'صلّيتها',tap:'دوسي على الصلاة لما تصلّيها.',
  week:'آخر سبعة أيام',weekHint:'الرقم تحت كل يوم هو عدد الصلوات اللي علّمتيها من الخمسة.',
  virtue:'فضلها',
  h1:'خمس صلوات في اليوم والليلة، مفيش غيرهم إلا اللي تتطوّعي بيه.',
  h2:'الصلوات الخمس زي نهر على بابك بتغتسلي فيه خمس مرات في اليوم: مفيش حاجة من الدرن بتفضل.',
  note:'ده سجلّ شخصي للمتابعة، مش حكم شرعي. ولو فاتتك صلاة، الرجوع إنك تصلّيها وتستغفري، وتفاصيل القضاء بتختلف بين أهل العلم فاسألي حد منهم عن حالتك.',
  saved:'السجل محفوظ على جهازك.',
  cleared:'اتمسحت علامات النهارده.',
  src:'المصادر: صحيح البخاري ٤٦ و٥٢٨.'
 };
 const T=()=>isEN()?EN:AR;
 const load=()=>{const raw=st.get(KEY,null)||{};const log=raw&&typeof raw.log==='object'&&raw.log?raw.log:{};return {log}};
 let s=load();
 const save=()=>st.set(KEY,s);
 const list=day=>{const l=s.log[day];return Array.isArray(l)?l.filter(id=>PRAYERS.some(p=>p.id===id)):[]};
 const has=(day,id)=>list(day).includes(id);
 const count=day=>list(day).length;
 const weekDay=()=>{const out=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=iso(d);const n=count(k);out.push(`<div class="sad-day${n?' has':''}"><span>${esc(new Intl.DateTimeFormat(isEN()?'en-GB':'ar-EG',{weekday:'short'}).format(d))}</span><b>${N(n)}</b></div>`)}return out.join('')};
 const num=v=>isEN()?String(v):N(v);
 function page(){
  const t=T(), day=todayIso(), n=count(day);
  const dateLine=new Intl.DateTimeFormat(isEN()?'en-GB':'ar-EG',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
  return narrow(`${subhead('star',t.title,t.desc,'blue')}
  <article class="card">
   <div class="row"><div><b>${t.today}</b><br><span class="smallnote">${esc(dateLine)}</span></div><span class="sl-score"><b id="sl-count">${num(n)}</b><span>${t.of} ${num(5)}</span></span></div>
   <p class="smallnote">${t.tap}</p>
   <div class="sl-grid">${PRAYERS.map(p=>{const on=has(day,p.id);return `<button type="button" class="sl-cell${on?' on':''}" data-sl="${p.id}" aria-pressed="${on}"><span class="sl-tick">${on?icon('check','chev'):''}</span><b>${esc(isEN()?p.en:p.ar)}</b></button>`}).join('')}</div>
   <div class="sl-bar"><i id="sl-fill" style="width:${n*20}%"></i></div>
   <div class="row-btns"><button type="button" class="pill" data-sl-clear>${isEN()?'Clear today':'مسح النهارده'}</button></div>
  </article>
  <article class="card">
   <div class="row"><h2>${t.week}</h2></div>
   <div class="sad-week" id="sl-week">${weekDay()}</div>
   <p class="smallnote">${t.weekHint}</p>
  </article>
  <article class="card zk-evid">
   <h2>${t.virtue}</h2>
   <p class="quote">«${esc('خَمْسُ صَلَوَاتٍ فِي الْيَوْمِ وَاللَّيْلَةِ')}»</p>
   <p class="rule-ref">${t.h1}</p>
   <p class="rule-ref"><a href="https://sunnah.com/bukhari:46" target="_blank" rel="noopener">${isEN()?'Sahih al-Bukhari 46':'صحيح البخاري ٤٦'}</a></p>
   <p class="quote">«${esc('أَرَأَيْتُمْ لَوْ أَنَّ نَهَرًا بِبَابِ أَحَدِكُمْ يَغْتَسِلُ فِيهِ كُلَّ يَوْمٍ خَمْسًا، مَا تَقُولُ ذَلِكَ يُبْقِي مِنْ دَرَنِهِ')}»</p>
   <p class="rule-ref">${t.h2}</p>
   <p class="rule-ref"><a href="https://sunnah.com/bukhari:528" target="_blank" rel="noopener">${isEN()?'Sahih al-Bukhari 528':'صحيح البخاري ٥٢٨'}</a></p>
  </article>
  <article class="card">
   <p class="smallnote">${t.note}</p>
   <p class="smallnote">${t.saved}</p>
   <p class="smallnote">${t.src}</p>
  </article>`);
 }
 function refresh(){
  const day=todayIso();
  const c=document.getElementById('sl-count');if(c)c.textContent=num(count(day));
  const f=document.getElementById('sl-fill');if(f)f.style.width=`${count(day)*20}%`;
  const g=document.querySelector('.sl-grid');
  if(g)g.innerHTML=PRAYERS.map(p=>{const on=has(day,p.id);return `<button type="button" class="sl-cell${on?' on':''}" data-sl="${p.id}" aria-pressed="${on}"><span class="sl-tick">${on?icon('check','chev'):''}</span><b>${esc(isEN()?p.en:p.ar)}</b></button>`}).join('');
  const w=document.getElementById('sl-week');if(w)w.innerHTML=weekDay();
 }
 function click(b){
  if(b.dataset.sl){
   const id=b.dataset.sl, day=todayIso();
   if(!PRAYERS.some(p=>p.id===id))return true;
   const set=new Set(list(day));
   if(set.has(id))set.delete(id);else set.add(id);
   if(set.size)s.log[day]=[...set];else delete s.log[day];
   save();refresh();return true;
  }
  if(b.dataset.slClear!==undefined){delete s.log[todayIso()];save();refresh();say(T().cleared);return true}
  return false;
 }
 return {page,click};
}
