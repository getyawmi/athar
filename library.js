import {LIBRARY} from './library-content.js';
import {BOOKS_INDEX} from './books-index.js';
const byId=id=>BOOKS_INDEX.find(b=>b.id===id);
// كل كتاب في ملف لوحده، بيتحمّل أول ما تفتحه بس
const bookCache=new Map();
function full(b){
 if(bookCache.has(b.id))return bookCache.get(b.id);
 const p=import('./books/'+b.id+'.js').then(m=>m.BOOK).catch(e=>{bookCache.delete(b.id);throw e});
 bookCache.set(b.id,p);return p;
}
export function libraryUI({icon,swatch,subhead,narrow,pill,esc,N,external,st,say}){
 const posKey=id=>'book.'+id;
 // إعدادات القراءة: حجم الخط وأسلوبه، محفوظة على الجهاز
 const SKEY='library.size', FKEY='library.font';
 const SIZES=[16,18,20,22,24,26,28];
 // أربع خطوط للقراءة: أميري (خط المصحف)، نسخ، كوفي، وعادي (خط الموبايل).
 // خطوط نسخ وكوفي ملفاتها مش بتتحمّل غير لما تختارها، والقائمة بتعرض اسم كل خط بخطه
 // من ملف صغير (٢ كيلو) عشان تعرف تفرق بينهم من غير ما تجرب.
 const FONTS={
  amiri:{fam:"'Amiri Quran','Noto Sans Arabic',serif",label:'أميري',full:null,lh:2.08},
  naskh:{fam:"'Athar Naskh','Noto Sans Arabic',serif",label:'نسخ',full:'Athar Naskh',lh:2.02},
  kufi:{fam:"'Athar Kufi','Noto Sans Arabic',sans-serif",label:'كوفي',full:'Athar Kufi',lh:2.02},
  sans:{fam:"'Noto Sans Arabic',system-ui,sans-serif",label:'عادي',full:null,lh:1.95}
 };
 const KEYS=Object.keys(FONTS);
 const size=()=>{const v=st.get(SKEY,20);return SIZES.includes(v)?v:20};
 const font=()=>{const v=st.get(FKEY,'amiri');return FONTS[v]?v:'amiri'};
 const styleAttr=()=>`--book-size:${size()}px;--book-font:${FONTS[font()].fam};--book-lh:${FONTS[font()].lh}`;
 const fontPills=()=>KEYS.map(k=>`<button type="button" class="pill lib-font${k===font()?' on':''}" data-libfont="${k}" aria-pressed="${k===font()}"><span class="lib-font-label f-${k}">${FONTS[k].label}</span></button>`).join('');
 function applyStyle(){
  const el=document.querySelector('.book-reader'); if(!el)return;
  const f=FONTS[font()];
  el.style.setProperty('--book-size',size()+'px');
  el.style.setProperty('--book-font',f.fam);
  el.style.setProperty('--book-lh',String(f.lh));
  for(const b of document.querySelectorAll('[data-libfont]'))b.setAttribute('aria-pressed',String(b.dataset.libfont===font()));
  const n=document.querySelector('[data-libsize-note]');
  if(n)n.textContent=String(size()).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);
 }
 function click(b){
  if(b.dataset.libretry){
   const id=b.dataset.libretry;
   bookCache.delete(id);
   const v=document.getElementById('view');
   if(v)v.innerHTML=bookLoading(byId(id));
   window.dispatchEvent(new HashChangeEvent('hashchange'));
   return true;
  }
  if(b.dataset.libsize){
   const cur=size(), i=SIZES.indexOf(cur), next=SIZES[Math.max(0,Math.min(SIZES.length-1,i+Number(b.dataset.libsize)))];
   st.set(SKEY,next); applyStyle(); return true;
  }
  if(b.dataset.libfont){
   const k=b.dataset.libfont; if(!FONTS[k])return true;
   st.set(FKEY,k);
   const full=FONTS[k].full;
   if(full&&document.fonts&&document.fonts.load){try{document.fonts.load('20px "'+full+'"').then(()=>applyStyle()).catch(()=>{})}catch{}}
   for(const el of document.querySelectorAll('[data-libfont]')){const on=el.dataset.libfont===k;el.setAttribute('aria-pressed',String(on));el.classList.toggle('on',on)}
   applyStyle(); return true;
  }
  return false;
 }
 function position(id){const p=st.get(posKey(id),null);if(!p||!Number.isInteger(p.s))return null;const b=byId(id);const hs=(b&&b.h)||null;if(p.h&&hs){const k=hs.indexOf(p.h);if(k>=0)return k}if(hs&&p.s>=hs.length)return null;return p.s}
 function savePosition(id,s,h){st.set(posKey(id),{s,h:h||null})}
 function bookCard(id){
  const b=byId(id); if(!b)return '';
  const p=position(id);
  return `<a class="card book-card" href="#library/book/${b.id}">
   <div class="book-head"><b>${esc(b.title)}</b><small>${esc(b.author)} · ${esc(b.died)}</small></div>
   ${b.school?`<p class="book-school"><span class="school-chip">${esc(b.school)}</span></p>`:''}
   <p>${esc(b.about)}</p>
   <div class="cites"><span class="smallnote">${N(b.n)} فصلًا · نص كامل داخل التطبيق</span>${p!==null?`<span class="status-chip">تابع من ${esc(b.h[p]||'')}</span>`:''}</div>
  </a>`;
 }
 function bookLoading(b){
  return narrow(`${subhead('book',b.title,`${b.author} · ${b.died}`)}
  <article class="card book-wait" role="status" aria-live="polite">
   <span class="spin" aria-hidden="true"></span>
   <div><b>بنفتح ${esc(b.title)}…</b><p class="smallnote">أول مرة بس. بعد كده الكتاب بيتحفظ على جهازك ويفتح من غير نت.</p></div>
  </article>`);
 }
 function bookFailed(b){
  return narrow(`${subhead('book',b.title,`${b.author} · ${b.died}`)}
  <article class="card error" role="alert">
   <b>الكتاب لسه ما اتحمّلش على جهازك</b>
   <p class="smallnote">محتاج نت مرة واحدة عشان يتحمّل، وبعدها هيفتح من غير نت. لو النت واصل وبرضه مش راضي يفتح، جرّب تاني.</p>
   <div class="row-btns"><a href="#library/book/${b.id}" class="pill primary" data-libretry="${b.id}">جرّب تاني</a>${pill('#library','رجوع')}</div>
  </article>`);
 }
 async function page(arg){
  const parts=(arg||'').split('/');
  if(parts[0]==='book'&&parts[1]){
   const b=byId(parts[1]); if(!b)return page('');
   const view=document.getElementById('view');
   if(view&&!bookCache.has(b.id))view.innerHTML=bookLoading(b);
   let book;
   try{book=await full(b)}catch(e){return bookFailed(b)}
   if(parts[2]!==undefined)return reader(book,Math.max(0,Math.min(book.sections.length-1,Number(parts[2])||0)));
   return bookPage(book);
  }
  const c=LIBRARY.find(x=>x.id===arg);
  if(c)return narrow(`${subhead(c.icon,c.title,c.desc,c.color)}${pill('#library','كل الأقسام')}<div class="stack">${c.books.map(bookCard).join('')}</div><p class="smallnote">الكتب المنشورة هنا نصوصها كاملة داخل التطبيق، ولا تحتاج اتصالًا بعد أول فتح.${c.id==='hadith'?' وفي الأربعين النووية شرح مبسط لكل حديث.':''}</p>`);
  return narrow(`${subhead('book','المكتبة','كتب تُقرأ داخل أثر: تفسير وحديث وسيرة وعقيدة، مع مصدر كل كتاب وطبعته.','blue')}
  <div class="stack">${LIBRARY.map(c=>`<a class="card cat-card" href="#library/${c.id}">${swatch(c.icon,c.color)}<div><b>${esc(c.title)}</b><small>${esc(c.desc)}</small><span class="smallnote">${N(c.books.length)} كتب</span></div>${icon('arrow','chev')}</a>`).join('')}</div>
  <p class="smallnote">كل كتاب هنا نصّه الكامل داخل التطبيق، ومصدره وطبعته مذكوران في أول الكتاب. لا روابط تُخرجك من أثر.</p>`);
 }
 function bookPage(b){
  const p=position(b.id);
  const meta=byId(b.id)||{};
  return narrow(`${subhead('book',b.title,`${b.author} · ${b.died} · ${N(b.sections.length)} فصلًا`)}
  <article class="card"><p>${esc(b.about)}</p>
   ${meta.school?`<p class="book-school"><span class="school-chip">${esc(meta.school)}</span></p>`:''}
   <div class="cites">${external(b.source.url,'المصدر: '+b.source.label)}<span class="smallnote">${esc(b.edition)}</span></div>
   <div class="row-btns">${pill(`#library/book/${b.id}/${p!==null?p:0}`,p!==null?`تابع من ${esc(b.sections[p].h)}`:'ابدأ القراءة','primary')}${pill('#library','رجوع')}</div>
  </article>
  <article class="card"><h2>الفهرس</h2><ol class="toc">${b.sections.map((s,i)=>`<li><a href="#library/book/${b.id}/${i}">${esc(s.h||('فصل '+N(i+1)))}</a></li>`).join('')}</ol></article>`);
 }
 function reader(b,idx){
  const s=b.sections[idx];
  savePosition(b.id,idx,s&&s.h);
  return narrow(`<div class="reader-bar"><a class="pill" href="#library/book/${b.id}">${icon('right','chev')} الفهرس</a><span class="smallnote">${esc(b.title)} · ${N(idx+1)} من ${N(b.sections.length)}</span></div>
  <div class="lib-tools">
   <div class="lib-group"><span class="smallnote">حجم الخط</span>
    <button type="button" class="pill sq" data-libsize="-1" aria-label="تصغير الخط">−</button>
    <span class="smallnote lib-size-note" data-libsize-note>${N(size())}</span>
    <button type="button" class="pill sq" data-libsize="1" aria-label="تكبير الخط">+</button>
   </div>
   <div class="lib-group"><span class="smallnote">الخط</span>
    ${fontPills()}
   </div>
  </div>
  <article class="card book-reader" style="${styleAttr()}"><h1 tabindex="-1">${esc(s.h||('فصل '+N(idx+1)))}</h1>
   ${s.p.map(p=>/^(فصل|تنبيه|مسألة)$/.test(p)?`<h3 class="sub">${esc(p)}</h3>`:`<p>${esc(p)}</p>`).join('')}
   ${s.ex?`<div class="explain"><b>شرح مبسط</b><p>${esc(s.ex)}</p></div>`:''}
   <div class="cites">${external(b.source.url,'المصدر: '+b.source.label)}<span class="smallnote">${esc(b.edition)}</span></div>
  </article>
  <div class="pagination">${idx>0?pill(`#library/book/${b.id}/${idx-1}`,`${icon('right','chev')} الفصل السابق`):'<span></span>'}${idx<b.sections.length-1?pill(`#library/book/${b.id}/${idx+1}`,`الفصل التالي ${icon('arrow','chev')}`):pill('#library/book/'+b.id,'الفهرس')}</div>`);
 }
 return {page,click};
}
