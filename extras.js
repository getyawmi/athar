import {QUESTIONS, READINGS, DAILY_DUA} from './extras-content.js';
export function extrasUI({icon,swatch,pill,subhead,narrow,esc,N,st,external,getCatalog,getQuranIndex,getSura}){
 const qty=READINGS.length;
 const salawatKey='salawat-date';
 const today=()=>{const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
 const salawat=()=>`<article class="card salawat"><label><input id="salawat-today" type="checkbox" ${st.get(salawatKey,'')===today()?'checked':''}> <span>هل صليت على النبي اليوم؟</span></label><p class="smallnote">علامة شخصية، بتتجدّد كل يوم وبتفضل على جهازك.</p></article>`;
 function syncSalawat(){const box=document.getElementById('salawat-today');if(box)box.checked=st.get(salawatKey,'')===today()}
 function change(e){if(e.target.id!=='salawat-today')return;if(!st.set(salawatKey,e.target.checked?today():''))syncSalawat()}
 window.addEventListener('focus',syncSalawat);document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncSalawat()});
 const ayahLink=(s,a)=>`#quran/${s}/${a}`;
 const label=(c,s,a,b)=>`${esc(c[s-1].name)} · ${N(a)}${a===b?'':` إلى ${N(b)}`}`;
 function dailyCta(n=st.get('journey-day',1)){return `<a href="#daily/${n}" class="home-feature daily-cta">${swatch('hands','rose')}<div><b>سؤال وورد اليوم</b><span>لحظة للسؤال، وقرآن ودعاء</span></div>${icon('arrow','chev')}</a>`}
 async function daily(v){const d=Number(v??st.get('journey-day',1));const n=Number.isInteger(d)&&d>0&&d<=qty?d:1;const [s,a,b]=READINGS[n-1];const [ds,da,db]=DAILY_DUA[n-1];const opener=(await getQuranIndex()).opener;const c=[{v:[opener]}];for(const q of new Set([s,ds]))c[q-1]=await getSura(q);const reading=(s,a,b)=>`<ol class="daily-verses">${c[s-1].v.slice(a-1,b).map((v,i)=>{const bas=v.split(' ',4).join(' ');const bare=x=>x.normalize('NFD').replace(/\p{M}/gu,'');const separate=i+a===1&&s!==1&&s!==9&&bare(bas)===bare(c[0].v[0])&&v.length>bas.length+1;return `<li class="quote">${separate?`<span class="day-basmala">${esc(bas)}</span> `:''}${esc(separate?v.slice(bas.length+1):v)} <span class="verse-index">${N(a+i)}</span></li>`}).join('')}</ol><div class="cites"><a href="${ayahLink(s,a)}">${label(c,s,a,b)}</a>${external('https://tanzil.net/download/','النص: مشروع تنزيل')}</div>`;
 return narrow(`${subhead('hands',`سؤال وورد · اليوم ${N(n)}`,'اقتراح للقراءة والدعاء، من غير عدد أو فضل مخصوص لليوم.','rose')}<div class="day-control">${n>1?pill(`#daily/${n-1}`,`${icon('right','chev')} السابق`):'<span></span>'}${pill(`#journey/${n}`,'محطات اليوم','soft')}${n<qty?pill(`#daily/${n+1}`,`التالي ${icon('arrow','chev')}`):'<span></span>'}</div><div class="stack">${salawat()}<article class="card"><h2>سؤال اليوم</h2><p class="station-text">${QUESTIONS[n-1]}</p><p class="smallnote">فكّر فيه وحدك أو تحدّث فيه مع الأسرة. ولا توجد إجابة واحدة صحيحة.</p></article><article class="card"><h2>ورد القرآن</h2>${reading(s,a,b)}</article><article class="card"><h2>ورد الدعاء</h2><p class="smallnote">الآيات معروضة بنصّها كاملًا، بما فيها سياق الدعاء.</p>${reading(ds,da,db)}</article></div>`)}
 function prophetsCta(){return `<a href="#prophets" class="home-feature prophets-cta">${swatch('star','lilac')}<div><b>قصص الأنبياء</b><span>حكايات مصوّرة من القرآن للصغير والكبير</span></div>${icon('arrow','chev')}</a>`}
 async function prophets(v,part){
  const top=subhead('star','قصص الأنبياء','حكايات طويلة من القرآن، تُقرأ بصوت واحد. مفيش تصوير لأي نبي في الرسومات.','lilac');
  let P;try{P=(await import('./prophets-content.js')).PROPHETS}catch{return narrow(`${top}<p class="msg">تعذّر فتح القصص. جرّب تحديث الصفحة.</p>`)}
  const ix=v===undefined||v===''?null:Number(v);
  if(ix===null||!P[ix])return narrow(`${top}<p class="smallnote">كل حكاية مبنية على آيات القرآن وأحاديث الصحيح، وفي آخر كل جزء مراجعه. الحكايات الطويلة مقسومة أجزاء، يمكن أن تقرأها في عدة جلسات.</p><div class="prophet-grid">${P.map((r,i)=>`<a href="#prophets/${i}" class="card prophet-tile"><img class="scene" src="./assets/prophets/${r.art}.svg" alt="${esc(r.alt)}" width="800" height="320" loading="lazy"><div class="row"><h2>${esc(r.title)}</h2>${icon('arrow','chev')}</div><small class="smallnote">${esc(r.kind)} · ${r.parts.length>1?`${N(r.parts.length)} أجزاء · ${N(r.minutes)} دقائق للجزء`:`${N(r.minutes)} دقائق`}</small><p class="story-intro">${esc(r.intro)}</p></a>`).join('')}</div>`);
  const r=P[ix];
  const k=Math.max(0,Math.min(r.parts.length-1,Number(part)||0));
  const pt=r.parts[k];
  let c=null;try{c=(await getQuranIndex()).suras}catch{}
  const sname=n=>c&&c[n-1]?c[n-1].name:'';
  const refLabel=(s,a,b)=>a?`${sname(s)} · ${N(a)}${b&&b!==a?` إلى ${N(b)}`:''}`:sname(s);
  const refLink=([s,a,b])=>a?`<a href="${ayahLink(s,a)}">${esc(refLabel(s,a,b))}</a>`:`<a href="${ayahLink(s,1)}">${esc(sname(s))}</a>`;
  const ranges=pt.refs.reduce((acc,r)=>{const l=acc[acc.length-1];if(l&&l[0]===r[0]&&l[2]+1===r[1])l[2]=r[1];else acc.push([r[0],r[1],r[1]]);return acc},[]);
  const body=pt.b.map(blk=>{
    if(blk.h)return `<h3>${esc(blk.h)}</h3>`;
    if(blk.q){
      const foot=blk.src?esc(blk.src):(blk.ref?`<a href="${ayahLink(blk.ref[0],blk.ref[1]||1)}">${esc(refLabel(blk.ref[0],blk.ref[1]))}</a>`:'');
      return `<blockquote class="hadith-quote"><p>«${esc(blk.q)}»</p><footer>${foot}</footer></blockquote>`;
    }
    return `<p>${esc(blk.p)}</p>`;
  }).join('');
  const parts=r.parts.length>1?`<div class="prophet-parts" aria-label="أجزاء الحكاية">${r.parts.map((x,i)=>`<a class="pill${i===k?' primary':''}" href="#prophets/${ix}/${i}" ${i===k?'aria-current="page"':''}>${N(i+1)}</a>`).join('')}</div>`:'';
  return narrow(`${top}<div class="reader-tools">${pill('#prophets',`${icon('right','chev')} كل القصص`)}</div>
  <article class="card prophet prophet-reader">
   <img class="scene" src="./assets/prophets/${r.art}.svg" alt="${esc(r.alt)}" width="800" height="320">
   <div class="prophet-part-meta"><span class="status-chip">${esc(r.kind)}</span><span class="smallnote">${esc(r.title)}${r.parts.length>1?` · الجزء ${N(k+1)} من ${N(r.parts.length)}`:''} · ${N(r.minutes)} دقائق</span></div>
   <h2>${esc(pt.h)}</h2>
   ${k===0?`<p class="story-lead">${esc(r.intro)}</p>`:''}
   ${parts}
   ${body}
   <aside class="lesson"><b>الدرس</b><p>${esc(pt.lesson)}</p></aside>
   <p class="smallnote">${esc(r.hadith)}</p>
   <div class="cites prophet-refs">${ranges.map(refLink).join('')}${external('https://tanzil.net/download/','النص القرآني: مشروع تنزيل')}</div>
   <div class="pagination">${k>0?pill(`#prophets/${ix}/${k-1}`,`${icon('right','chev')} الجزء السابق`):(ix>0?pill(`#prophets/${ix-1}`,`${icon('right','chev')} الحكاية السابقة`):'<span></span>')}${k<r.parts.length-1?pill(`#prophets/${ix}/${k+1}`,`الجزء التالي ${icon('arrow','chev')}`,'primary'):(ix<P.length-1?pill(`#prophets/${ix+1}`,`الحكاية التالية ${icon('arrow','chev')}`,'primary'):pill('#prophets','كل القصص'))}</div>
  </article>`);
 }
 return {daily,prophets,dailyCta,prophetsCta,change};
}
