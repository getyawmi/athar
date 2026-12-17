import {SHARE,SHARE_URL} from './share-content.js';
// مكتبة الصور: شبكة مصغّرة بتتحمّل عند الطلب، وصفحة صورة كبيرة فيها حفظ ومشاركة.
export function shareUI({icon,subhead,narrow,pill,esc,N,say}){
 const file=id=>`./assets/share/${id}.jpg`;
 const thumb=id=>`./assets/share/th/${id}.jpg`;
 const abs=id=>new URL(file(id),SHARE_URL).href;
 const native=typeof window!=='undefined'&&window.AtharNative;
 const at=i=>SHARE[i];

 function grid(){
  const tiles=SHARE.map((s,i)=>`<a class="share-tile" href="#gallery/${i}"><img src="${thumb(s.id)}" alt="${esc(s.text)}" width="540" height="960" loading="lazy" decoding="async"></a>`).join('');
  return narrow(`${subhead('lamp','صور تشاركها','أحاديث وآيات وأدعية بتصميم أثر، جاهزة للتحميل والمشاركة على واتساب وغيره.','gold')}
  <div class="share-grid">${tiles}</div>
  <p class="smallnote">كل صورة فيها مصدرها مكتوب عليها. الصور بتتحمّل وأنت بتفتح الصفحة، ومش متحطّة جوه التطبيق. تقدر تشاركها زي ما هي أو تحفظها على جهازك.</p>`);
 }

 function detail(i){
  const s=at(i);
  const prev=i>0?`<a class="pill soft" href="#gallery/${i-1}">${icon('right','chev')} اللي قبلها</a>`:'<span></span>';
  const next=i<SHARE.length-1?`<a class="pill soft" href="#gallery/${i+1}">اللي بعدها ${icon('arrow','chev')}</a>`:'<span></span>';
  const save=native
   ?`<a class="pill primary" href="${abs(s.id)}" target="_blank" rel="noopener">افتح الصورة للحفظ</a>`
   :`<a class="pill primary" href="${file(s.id)}" download="athar-${s.id}.jpg">حفظ في الجهاز</a>`;
  return narrow(`${subhead('lamp','صور تشاركها','كل صورة بمصدرها. حمّلها أو شاركها.','gold')}
  <article class="share-view">
   <img class="share-full" src="${file(s.id)}" alt="${esc(s.text)}" width="1080" height="1920" decoding="async">
   <div class="share-meta"><span class="status-chip">${esc(s.kind)}</span><span class="smallnote">${N(i+1)} من ${N(SHARE.length)}</span></div>
   <p class="share-text">${esc(s.text)}</p>
   <p class="share-src">${esc(s.src)}</p>
   <div class="row-btns share-actions">
    ${save}
    <button type="button" class="pill" data-share="${s.id}">مشاركة</button>
   </div>
   <p class="smallnote">${native?'الحفظ في التطبيق بيفتح الصورة في المتصفح: اضغط مطوّل عليها واختار «تنزيل الصورة».':'لو زرار المشاركة مش متاح في المتصفح، هيتبعت لينك الصورة على واتساب.'}</p>
   <div class="share-nav">${prev}${pill('#gallery','كل الصور','soft')}${next}</div>
  </article>`);
 }

 function page(v){
  const i=Number(v);
  return Number.isInteger(i)&&i>=0&&i<SHARE.length?detail(i):grid();
 }

 async function doShare(id){
  const s=SHARE.find(x=>x.id===id);
  if(!s)return;
  const text=`«${s.text}»\n${s.src}\n${SHARE_URL}`;
  const url=new URL(file(id),location.href).href;
  try{
   if(navigator.share){
    try{
     const r=await fetch(url);
     const b=await r.blob();
     const f=new File([b],`athar-${id}.jpg`,{type:'image/jpeg'});
     if(navigator.canShare&&navigator.canShare({files:[f]})){
      await navigator.share({files:[f],text:text});
      return;
     }
    }catch(e){}
    await navigator.share({text:text});
    return;
   }
  }catch(e){}
  location.href='https://wa.me/?text='+encodeURIComponent(text);
 }

 function click(b){
  if(b.dataset.share){doShare(b.dataset.share);return true}
  return false;
 }

 return {page,click};
}
