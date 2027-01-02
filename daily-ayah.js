import {isEN} from './i18n.js';
// آية اليوم: آية واحدة لكل الناس في نفس اليوم، ونصها من المصحف اللي جوه التطبيق بلا أي تعديل.
// نص القرآن في الكارت وفي الصورة زي ما هو بلا تعديل، والصورة فيها الآية بس.
// تحت الآية في الكارت بلوك «معنى الآية»: نص التفسير الميسر كامل من غير اختصار،
// ونفس التفسير موجود تحت كل آية في القارئ.
// الاختيار من المصحف كله: ٦٢٣٦ آية، بترتيب المصحف، من غير أي فلتر ولا انتقاء بموضوع،
// فكل الناس بتشوف نفس الآية في نفس اليوم، والآية بتتغيّر كل يوم.
const TOTAL=6236;
let IDX=null, cache=null;

function dayNumber(){
 const d=new Date();
 const start=Date.UTC(2024,0,1);
 const today=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());
 return Math.max(0,Math.floor((today-start)/86400000));
}
// التفسير الميسر لكل آية، نفس ملفات التفسير اللي في القارئ (assets/tafsir/NNN.json)
const tafCache=new Map();
function tafsirFor(s){
 if(tafCache.has(s))return tafCache.get(s);
 const p3=String(s).padStart(3,'0');
 const pr=fetch(`./assets/tafsir/${p3}.json`).then(r=>{if(!r.ok)throw new Error('tafsir');return r.json()});
 tafCache.set(s,pr);
 return pr;
}
async function index(){
 if(IDX)return IDX;
 const r=await fetch('./assets/quran/index.json');
 if(!r.ok)throw new Error('index');
 IDX=await r.json();
 return IDX;
}
async function sura(n){
 const p3=String(n).padStart(3,'0');
 const r=await fetch(`./assets/quran/s/${p3}.json`);
 if(!r.ok)throw new Error('sura');
 return r.json();
}
// بنختار من المصحف كله (٦٢٣٦ آية)، فالناتج ثابت لنفس اليوم عند كل المستخدمين وبيتغيّر كل يوم.
export async function today(){
 if(cache)return cache;
 const idx=await index();
 let k=dayNumber()%TOTAL, s=1;
 for(const item of (idx.suras||[])){
  if(k<item.length){s=item.n;break}
  k-=item.length;
 }
 const S=await sura(s);
 const text=(S.v||[])[k]||'';
 cache={s,a:k+1,text,name:S.name||'',length:S.length};
 return cache;
}

function wrap(ctx,text,maxW){
 const words=text.split(/\s+/).filter(Boolean);
 const lines=[];let line='';
 for(const w of words){
  const t=line?line+' '+w:w;
  if(ctx.measureText(t).width<=maxW||!line)line=t;
  else{lines.push(line);line=w}
 }
 if(line)lines.push(line);
 return lines;
}
// قسمة متوازنة على سطرين: بنجرّب كل نقطة قطع ونختار اللي بيخلّي السطرين أقرب لبعض في الطول
function wrap2(ctx,text){
 const words=text.split(/\s+/).filter(Boolean);
 if(words.length<2)return [text];
 let best=null,bestW=Infinity;
 for(let i=1;i<words.length;i++){
  const l1=words.slice(0,i).join(' '), l2=words.slice(i).join(' ');
  const w=Math.max(ctx.measureText(l1).width,ctx.measureText(l2).width);
  if(w<bestW){bestW=w;best=[l1,l2]}
 }
 return best||[text];
}

// بيرسم بطاقة الآية على كانفس ويرجع blob صورة PNG
export async function makeImage(ay){
 const W=1080;
 let H=1350;
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const ctx=cv.getContext('2d');
 try{await document.fonts.load('400 64px "Amiri Quran"')}catch(e){}
 try{await document.fonts.load('700 40px "Noto Sans Arabic"')}catch(e){}

 ctx.direction='rtl';ctx.textAlign='center';ctx.textBaseline='middle';
 // اسم أثر فوق
 ctx.fillStyle='#2f5a4c';ctx.font='700 46px "Noto Sans Arabic", serif';
 ctx.fillText('أثر',W/2,140);
 ctx.fillStyle='#a8845a';ctx.font='400 24px "Noto Sans Arabic", serif';
 ctx.fillText('آية اليوم',W/2,190);
 // نص الآية: أكبر مقاس ممكن، ولو الآية طويلة بنزوّد ارتفاع الصورة لحد ما تبان كاملة
 ctx.textBaseline='alphabetic';
 const availW=W-190;
 const L0=(ay.text||'').length;
 const maxLines=L0<25?1:L0<120?2:99;
 let size=L0<25?230:L0<60?170:L0<120?120:76,lines=[],lh=0;
 for(;size>=22;size-=2){
  ctx.font=`400 ${size}px "Amiri Quran", serif`;
  lines=maxLines===2?wrap2(ctx,ay.text):wrap(ctx,ay.text,availW);
  lh=size*(lines.length<=2?1.45:1.75);
  const widest=Math.max(...lines.map(l=>ctx.measureText(l).width));
  const need=lines.length*lh;
  const h=Math.max(1350,Math.round(need+560));
  if(widest<=availW&&h<=3600&&lines.length<=maxLines){H=h;break}
 }
 if(H!==cv.height){cv.height=H}
 ctx.fillStyle='#f8f2e4';ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='#c9a063';ctx.lineWidth=6;ctx.strokeRect(34,34,W-68,H-68);
 ctx.strokeStyle='#e0c69a';ctx.lineWidth=2;ctx.strokeRect(52,52,W-104,H-104);
 ctx.direction='rtl';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='#2f5a4c';ctx.font='700 46px "Noto Sans Arabic", serif';
 ctx.fillText('أثر',W/2,140);
 ctx.fillStyle='#a8845a';ctx.font='400 24px "Noto Sans Arabic", serif';
 ctx.fillText('آية اليوم',W/2,190);
 ctx.textBaseline='alphabetic';
 const blockH=(lines.length-1)*lh;
 const startY=H/2-blockH/2+size*0.35;
 ctx.fillStyle='#1f3d33';ctx.font=`400 ${size}px "Amiri Quran", serif`;
 lines.forEach((l,i)=>ctx.fillText(l,W/2,startY+i*lh));
 // المرجع
 ctx.fillStyle='#2f5a4c';ctx.font='700 32px "Noto Sans Arabic", serif';
 ctx.fillText(`سورة ${ay.name} · الآية ${arNum(ay.a)}`,W/2,H-200);
 ctx.fillStyle='#a8845a';ctx.font='400 24px "Noto Sans Arabic", serif';
 ctx.fillText('من تطبيق أثر',W/2,H-150);
 return await new Promise(res=>cv.toBlob(b=>res(b),'image/png'));
}

function esc(s){return String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
// أرقام عربية-هندية زي باقي التطبيق (٦٢٣)
const AR='٠١٢٣٤٥٦٧٨٩';
export function arNum(n){return String(n).replace(/[0-9]/g,d=>AR[+d])}

export function card(){
 return `<article class="card daily-ayah" data-ayah-card>
  <div class="row"><h2>آية اليوم</h2><span class="smallnote">تتغير كل يوم</span></div>
  <div data-ayah-body><p class="smallnote">جارٍ تحميل آية اليوم…</p></div>
 </article>`;
}

export function hydrate(){
 const cardEl=document.querySelector('[data-ayah-card]');
 if(!cardEl)return;
 const body=cardEl.querySelector('[data-ayah-body]');
 today().then(ay=>{
  const L=(ay.text||'').length;
  const scale=L<25?1.6:L<60?1.28:L<140?1.06:L<300?0.94:0.8;
  body.innerHTML=`<p class="quote ayah-daily" style="font-size:calc(var(--read-size) * ${scale})">${esc(ay.text)}</p>
   ${isEN()?'<p class="verse-en" data-ayah-en></p>':''}
   <p class="smallnote">سورة ${esc(ay.name)} · الآية ${arNum(ay.a)}</p>
   <div data-ayah-mean></div>
   <div class="row-btns">
    <button type="button" class="pill primary" data-ayah-share>شارك الصورة</button>
    <a class="pill" href="#quran/${ay.s}/${ay.a}">اقرأ السورة</a>
   </div>
   <p class="smallnote" data-ayah-msg hidden></p>`;
  if(isEN()){
   const slot=body.querySelector('[data-ayah-en]');
   if(slot)fetch('./assets/quran-en/'+String(ay.s).padStart(3,'0')+'.json').then(r=>r.ok?r.json():null).then(d=>{
    const t=d&&d.v&&d.v[ay.a-1];
    if(t)slot.textContent=t;
   }).catch(()=>{});
  }
  const msg=t=>{const el=body.querySelector('[data-ayah-msg]');if(el){el.hidden=false;el.textContent=t}};
  // معنى الآية: التفسير الميسر كامل، ولو التحميل فشل (أول زيارة بدون إنترنت) البلوك بيفضل مخفي
  // معنى الآية بيتحمّل بس لما الكارت يقرّب يبان، مش مع أول فتحة للصفحة (الملف ~٨٥ كيلو)
  const meanBox=body.querySelector('[data-ayah-mean]');
  if(meanBox){
   const fill=()=>{
    tafsirFor(ay.s).then(d=>{
     const t=((d&&d.v)||[])[ay.a-1];
     if(!t)return;
     meanBox.innerHTML=`<div class="explain ayah-mean"><b>معنى الآية</b><p>${esc(t)}</p></div>
      <p class="smallnote">التفسير الميسر — مجمع الملك فهد لطباعة المصحف الشريف، عن طريق QuranEnc.com</p>`;
    }).catch(()=>{});
   };
   if('IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting){io.disconnect();fill();return}}},{rootMargin:'300px'});
    io.observe(meanBox);
   }else fill();
  }
  body.querySelector('[data-ayah-share]').addEventListener('click',async()=>{
   try{
    const blob=await makeImage(ay);
    if(!blob){msg('تعذّر إنشاء الصورة على الجهاز ده.');return}
    const file=new File([blob],`athar-ayah-${ay.s}-${ay.a}.png`,{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){
     try{await navigator.share({files:[file],text:`سورة ${ay.name} · الآية ${ay.a}`})}catch(e){}
     return;
    }
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');a.href=url;a.download=file.name;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),4000);
    msg('اتحفظت الصورة في جهازك، وتقدري تبعتيها على واتساب أو فيسبوك.');
   }catch(e){msg('تعذّر إنشاء الصورة.')}
  });
 }).catch(()=>{body.innerHTML='<p class="smallnote">تعذّر تحميل آية اليوم. افتحي الصفحة مرة تانية.</p>'});
}
