import {NAMES} from './names-content.js';
// أسماء الله الحسنى: قائمة الأسماء اللي جت في القرآن بدليل، وكل اسم معاه معناه والآية.
export function namesUI({icon,subhead,narrow,esc,N}){
 const AR='٠١٢٣٤٥٦٧٨٩';
 const an=n=>String(n).replace(/[0-9]/g,d=>AR[+d]);
 const UNPROVEN=['الخافض','الرافع','المعز','المذل','العدل','الجليل','الباعث','المحصي','المبدئ','المعيد','المميت','الواجد','الماجد','القادر','الوالي','المنتقم','المقسط','المغني','المانع','الضار','النافع','الهادي','الباقي','الرشيد','الصبور'];
 let idx=null;
 function index(){if(!idx)idx=fetch('./assets/quran/index.json').then(r=>r.json());return idx}
 function page(){
  return narrow(`${subhead('star','أسماء الله الحسنى',`${an(NAMES.length)} اسمًا ثابتًا بدليل من القرآن أو السنة، وقائمة منفصلة بأسماء القائمة المشهورة التي لا دليل عليها.`,'gold')}
  <article class="card names-intro">
   <p>قال رسول الله ﷺ: «إِنَّ لِلَّهِ تِسْعَةً وَتِسْعِينَ اسْمًا، مِائَةً إِلَّا وَاحِدًا، مَنْ أَحْصَاهَا دَخَلَ الْجَنَّةَ» — رواه البخاري ومسلم.</p>
   <p class="smallnote">الصفحة دي فيها ${an(NAMES.length)} اسمًا، كل اسم بدليله: آية من القرآن، أو حديث صحيح من البخاري ومسلم أو غيرهما من كتب السنة المعتمدة. والأسماء التي لا دليل صريح عليها في القرآن ولا في حديث صحيح تركناها خارج القائمة.</p>
  </article>
  <div class="searchbar">${icon('beads','chev')}<input type="search" id="namesearch" placeholder="دوّر على اسم" aria-label="بحث في أسماء الله الحسنى"></div>
  <div class="stack" id="nameslist">${list(NAMES)}</div>
  <section class="names-weak">
   <h2>أسماء في القائمة المشهورة</h2>
   <p class="smallnote">هذه الأسماء من قائمة التسعة والتسعين المشهورة التي رواها الترمذي، وإسنادها ضعيف، ولا دليل صريح عليها في القرآن ولا في حديث صحيح، فلا نعرضها أسماء ثابتة لله سبحانه، ونذكرها هنا للأمانة فقط.</p>
   <div class="weak-grid">${UNPROVEN.map(n=>`<span class="weak-name">${esc(n)}</span>`).join('')}</div>
  </section>`);
 }
 function list(arr){
  if(!arr.length)return '<p class="msg">مفيش اسم بالبحث ده.</p>';
  return arr.map((x,i)=>`<details class="card nm"${i===0?' open':''}>
   <summary><span class="nm-name">${esc(x.name)}</span>${icon('arrow','chev')}</summary>
   <p class="nm-mean">${esc(x.mean)}</p>
   <div class="quote nm-verse"><p>${esc(x.text)}</p></div>
   ${x.h?`<p class="smallnote nm-src"><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.h)}</a></p>`
     :`<p class="smallnote" data-ref="${x.s}:${x.a}">سورة ${esc(suraName(x.s))} · الآية ${an(x.a)}</p>`}
  </details>`).join('');
 }
 let names=null;
 function suraName(s){
  if(names&&names[s-1])return names[s-1];
  return '—';
 }
 async function after(){
  try{const d=await index();names=(d.suras||[]).map(x=>x.name);}catch(e){}
  const listEl=document.querySelector('#nameslist');
  if(listEl){
   // نحدّث أسماء السور بعد ما تتحمّل
   for(const el of listEl.querySelectorAll('[data-ref]')){
    const [s,a]=el.dataset.ref.split(':').map(Number);
    if(names)el.textContent=`سورة ${names[s-1]||''} · الآية ${an(a)}`;
   }
  }
  const box=document.querySelector('#namesearch');
  if(box)box.addEventListener('input',()=>{
   const q=box.value.trim();
   const arr=q?NAMES.filter(x=>x.name.includes(q)||x.mean.includes(q)):NAMES;
   const target=document.querySelector('#nameslist');
   if(target)target.innerHTML=list(arr);
  });
 }
 return {page,after};
}
