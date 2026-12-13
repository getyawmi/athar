import {LIBRARY} from './library-content.js';
import {NAWAWI40} from './nawawi40.js';
export function libraryUI({icon,swatch,subhead,narrow,pill,esc,N,external}){
 function bookCard(b){
  return `<article class="card book">
   <div class="book-head"><b>${esc(b.title)}</b><small>${esc(b.author)} · ${esc(b.died)}</small></div>
   <p>${esc(b.desc)}</p>
   <div class="cites">
    ${b.read?`<a class="pill primary" href="#library/${b.read}">اقرأه في التطبيق</a>`:''}
    ${external(b.source.url,'المصدر: '+b.source.label)}
   </div>
  </article>`;
 }
 function reader(){
  return narrow(`${subhead('star','الأربعون النووية','اثنان وأربعون حديثًا جمعها الإمام النووي، والنص كما هو على سنّة.كوم مع رقم كل حديث.','gold')}
  <div class="cites">${external('https://sunnah.com/nawawi40','النص والمصدر: sunnah.com — الأربعون النووية')}${pill('#library/hadith','رجوع إلى الحديث')}</div>
  <div class="stack">${NAWAWI40.map(h=>`<article class="card hadith-card" id="h${h.n}"><div class="hadith-head"><span class="badge">${N(h.n)}</span><b>الحديث ${N(h.n)}</b></div><p class="hadith-text">${esc(h.text)}</p><div class="cites">${external('https://sunnah.com/nawawi40:'+h.n,'سنّة.كوم — الحديث '+N(h.n))}</div></article>`).join('')}</div>`);
 }
 function page(cat){
  if(cat==='nawawi40')return reader();
  const c=LIBRARY.find(x=>x.id===cat);
  if(c){
   return narrow(`${subhead(c.icon,c.title,c.desc,c.color)}${pill('#library','كل الأقسام')}<div class="stack">${c.books.map(bookCard).join('')}</div><p class="smallnote">الكتب هنا مفتوحة على مصادرها المنشورة، والتطبيق لا يعيد نشر نصوصها إلا حيث كُتب ذلك صريحًا.</p>`);
  }
  return narrow(`${subhead('book','المكتبة','كتب في التفسير والحديث والسيرة والعقيدة، مع مصدر كل كتاب ورابطه.','blue')}
  <div class="stack">${LIBRARY.map(c=>`<a class="card cat-card" href="#library/${c.id}">${swatch(c.icon,c.color)}<div><b>${esc(c.title)}</b><small>${esc(c.desc)}</small><span class="smallnote">${N(c.books.length)} كتب</span></div>${icon('arrow','chev')}</a>`).join('')}</div>
  <p class="smallnote">نصوص الكتب ليست داخل التطبيق إلا ما نُصّ عليه، حفاظًا على حقوق الناشرين. الروابط تفتح الكتاب على المكتبة الشاملة أو إسلام هاوس أو سنّة.كوم.</p>`);
 }
 return {page};
}
