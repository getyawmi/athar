import {isEN} from './i18n.js';
// حديث اليوم: حديث واحد لكل الناس في نفس اليوم، وبيتغيّر كل يوم.
// المجموعة هي نفس أحاديث التطبيق الصحيحة (٢٨ في صفحة السنة) + أحاديث زيادة في daily-hadith-content.js،
// وكل حديث معاه شرح مبسط بنفس أسلوب صفحة السنة: ٣ إلى ٥ سطور بلغة سهلة.
import {SUNNAH} from './sunnah-content.js';
import {DAILY_EXTRA} from './daily-hadith-content.js';

let POOL=null, cache=null;

// نفس حساب اليوم اللي في آية اليوم، فالاتنين بيتغيّروا مع بعض عند منتصف الليل
function dayNumber(){
 const d=new Date();
 const start=Date.UTC(2024,0,1);
 const today=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());
 return Math.max(0,Math.floor((today-start)/86400000));
}
function pool(){
 if(POOL)return POOL;
 const seen=new Set(); const out=[];
 for(const h of [...SUNNAH,...DAILY_EXTRA]){
  if(!h||!h.text||!h.ex||seen.has(h.id))continue;
  seen.add(h.id); out.push(h);
 }
 POOL=out; return POOL;
}
export function today(){
 if(cache)return cache;
 const p=pool();
 cache=p.length?p[dayNumber()%p.length]:null;
 return cache;
}
function esc(s){return String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}

export function card(){
 return `<article class="card daily-hadith" data-hadith-card>
  <div class="row"><h2>حديث اليوم</h2><span class="smallnote">يتغيّر كل يوم</span></div>
  <div data-hadith-body><p class="smallnote">جارٍ تحميل حديث اليوم…</p></div>
  ${isEN()?'<p class="smallnote ar-note" data-no-i18n>The hadith of the day is in Arabic only for now.</p>':''}
 </article>`;
}

export function hydrate(){
 const cardEl=document.querySelector('[data-hadith-card]');
 if(!cardEl)return;
 const body=cardEl.querySelector('[data-hadith-body]');
 const h=today();
 if(!h){cardEl.remove();return}
 const src=h.source||{};
 const L=(h.text||'').length;
 const scale=L<110?'-1px':L<200?'-5px':'-8px';
 body.innerHTML=`<p class="smallnote">${esc(h.title||'')}</p>
  <div class="quote hadith-daily" style="font-size:calc(var(--read-size) ${scale})"><p>${esc(h.text)}</p></div>
  ${h.who?`<p class="smallnote">${esc(h.who)}</p>`:''}
  <div class="explain"><b>شرح مبسط</b><p>${esc(h.ex)}</p></div>
  <div class="cites">${src.url?`<a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.label||'المصدر')}</a>`:''}</div>
  <div class="row-btns"><a class="pill" href="#sunnah">باقي الأحاديث</a></div>`;
}
