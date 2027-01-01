import {SHARE,SHARE_URL,CATS} from './share-content.js';
// مكتبة الصور: شبكة مصغّرة بتتحمّل عند الطلب، فلتر بالنوع، وصفحة صورة كبيرة فيها حفظ ومشاركة.
export function shareUI({icon,subhead,narrow,pill,esc,N,say}){
 const file=id=>`./assets/share/${id}.jpg`;
 const thumb=id=>`./assets/share/th/${id}.jpg`;
 const abs=id=>new URL(file(id),SHARE_URL).href;
 const native=typeof window!=='undefined'&&!!window.AtharNative;
 const catName=c=>(CATS.find(x=>x[0]===c)||CATS[0])[1];
 const inCat=c=>c==='all'?SHARE:SHARE.filter(x=>x.cat===c);
 const isCat=c=>CATS.some(x=>x[0]===c);

 function grid(cat){
  const c=isCat(cat)?cat:'all';
  const list=inCat(c);
  const chips=CATS.map(([k,label])=>`<a class="share-chip${k===c?' on':''}" href="#gallery/${k}"${k===c?' aria-current="page"':''}>${label} <b>${N(inCat(k).length)}</b></a>`).join('');
  const tiles=list.map((s,i)=>`<a class="share-tile" href="#gallery/${c}/${i}"><img src="${thumb(s.id)}" alt="${esc(s.text)}" width="540" height="960" loading="lazy" decoding="async"></a>`).join('');
  return narrow(`${subhead('lamp','صور تشاركها',`${N(SHARE.length)} صورة بأحاديث وآيات وأذكار وأدعية وأسماء الله وقصص الأنبياء، كل واحدة بمصدرها. حمّلها أو شاركها.`,'gold')}
  <div class="share-filters" role="tablist">${chips}</div>
  <div class="share-grid">${tiles}</div>
  <p class="smallnote">كل صورة مكتوب عليها مصدرها. والصور تُحمَّل عند فتح الصفحة، وليست محفوظة داخل التطبيق.</p>`);
 }

 function detail(cat,i){
  const c=isCat(cat)?cat:'all';
  const list=inCat(c);
  const idx=Number(i);
  if(!Number.isInteger(idx)||idx<0||idx>=list.length)return grid(c);
  const s=list[idx];
  const prev=idx>0?`<a class="pill soft" href="#gallery/${c}/${idx-1}">${icon('right','chev')} السابقة</a>`:'<span></span>';
  const next=idx<list.length-1?`<a class="pill soft" href="#gallery/${c}/${idx+1}">التالية ${icon('arrow','chev')}</a>`:'<span></span>';
  const save=native
   ?`<button type="button" class="pill primary" data-save="${s.id}">حفظ في الجهاز</button>`
   :`<a class="pill primary" href="${file(s.id)}" download="athar-${s.id}.jpg" data-dl="${s.id}">حفظ في الجهاز</a>`;
  return narrow(`${subhead('lamp','صور تشاركها','كل صورة بمصدرها. حمّلها أو شاركها.','gold')}
  <article class="share-view">
   <img class="share-full" src="${file(s.id)}" alt="${esc(s.text)}" width="1080" height="1920" decoding="async">
   <div class="share-meta"><span class="status-chip">${esc(catName(s.cat))}</span><span class="smallnote">${N(idx+1)} من ${N(list.length)}</span></div>
   <p class="share-text">${esc(s.text)}</p>
   <p class="share-src">${esc(s.src)}</p>
   <div class="row-btns share-actions">
    ${save}
    <button type="button" class="pill" data-share="${s.id}">مشاركة</button>
   </div>
   <div class="share-alt" hidden>
    <button type="button" class="pill soft" data-copy="${s.id}">نسخ اللينك</button>
    <a class="pill soft" href="https://wa.me/?text=${encodeURIComponent(`«${s.text}»\n${s.src}\n${abs(s.id)}`)}" target="_blank" rel="noopener">واتساب</a>
    <a class="pill soft" href="https://t.me/share/url?url=${encodeURIComponent(abs(s.id))}&text=${encodeURIComponent(`«${s.text}» — ${s.src}`)}" target="_blank" rel="noopener">تيليجرام</a>
   </div>
   <p class="smallnote">${native?'الصورة بتتحفظ في مجلد التنزيلات على جهازك.':'المشاركة تفتح تطبيقات جهازك، وإن لم تكن متاحة فستجد نسخ الرابط وواتساب وتيليجرام.'}</p>
   <div class="share-nav">${prev}${pill(`#gallery/${c}`,`كل ${catName(c)}`,'soft')}${next}</div>
  </article>`);
 }

 function page(v,w){
  if(v===undefined)return grid('all');
  if(isCat(v))return w===undefined?grid(v):detail(v,w);
  return grid('all');
 }

 // حفظ الصورة في المتصفح: بنجيب الصورة كـblob وننزّلها بزرار تحميل، ولو فشل بنفتحها ونقول لها تحفظها
 if(!native){
  (document.getElementById('view')||document.body).addEventListener('click',async e=>{
   const a=e.target.closest('a[data-dl]');
   if(!a)return;
   e.preventDefault();
   const id=a.dataset.dl;
   try{
    const r=await fetch(file(id),{cache:'force-cache'});
    if(!r.ok)throw new Error('fetch');
    const b=await r.blob();
    const u=URL.createObjectURL(b);
    const t=document.createElement('a');
    t.href=u;t.download=`athar-${id}.jpg`;t.rel='noopener';
    document.body.appendChild(t);t.click();t.remove();
    setTimeout(()=>URL.revokeObjectURL(u),15000);
    say('الصورة اتنزّلت في مجلد التنزيلات.');
   }catch(err){
    window.open(file(id),'_blank','noopener');
    say('إن لم يبدأ التحميل تلقائيًا، فاضغط مطولًا على الصورة واختر «حفظ الصورة».');
   }
  });
 }

 async function doShare(id){
  const s=SHARE.find(x=>x.id===id);
  if(!s)return;
  const url=abs(id);
  const text=`«${s.text}»\n${s.src}\n${SHARE_URL}`;
  if(navigator.share){
   try{
    try{
     const r=await fetch(file(id));
     const b=await r.blob();
     const f=new File([b],`athar-${id}.jpg`,{type:'image/jpeg'});
     if(navigator.canShare&&navigator.canShare({files:[f]})){
      await navigator.share({files:[f],text:text});
      return;
     }
    }catch(e){}
    await navigator.share({text:text,url:url});
    return;
   }catch(e){}
  }
  const alt=document.querySelector('.share-alt');
  if(alt){alt.hidden=!alt.hidden;if(!alt.hidden)say('اختر تطبيقًا أو انسخ الرابط.');return}
  location.href='https://wa.me/?text='+encodeURIComponent(text);
 }

 async function copyLink(id){
  const url=abs(id);
  try{await navigator.clipboard.writeText(url);say('تم نسخ رابط الصورة.')}
  catch(e){
   const t=document.createElement('textarea');t.value=url;document.body.appendChild(t);t.select();
   try{document.execCommand('copy');say('تم نسخ رابط الصورة.')}catch(_){say('لم نتمكن من النسخ، اضغط مطولًا على الصورة وانسخ الرابط.')}
   t.remove();
  }
 }

 function saveNative(id){
  const bridge=window.AtharNative;
  if(bridge&&typeof bridge.saveImage==='function'){bridge.saveImage(abs(id));return true}
  return false;
 }

 function click(b){
  if(b.dataset.share){doShare(b.dataset.share);return true}
  if(b.dataset.copy){copyLink(b.dataset.copy);return true}
  if(b.dataset.save){if(!saveNative(b.dataset.save))location.href=abs(b.dataset.save);return true}
  return false;
 }

 return {page,click};
}
