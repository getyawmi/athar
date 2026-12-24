// آية اليوم: آية واحدة لكل الناس في نفس اليوم، ونصها من المصحف اللي جوه التطبيق بلا أي تعديل.
// مفيش تفسير ولا تعليق في الكارت ولا في الصورة: نص القرآن وبس، مع اسم السورة ورقم الآية واسم أثر.
// قايمة آيات اليوم: ٤٠ آية من الرحمة والتوكل والصبر والشكر والقرآن والصيام والدعاء والرجاء والاستقامة،
// كلها تتفهم لوحدها، والنص بيتاخد من ملف المصحف جوه التطبيق بالحرف.
const AYAT=[
 [39,53],
 [40,60],
 [2,186],
 [4,110],
 [42,25],
 [15,49],
 [9,51],
 [2,153],
 [2,156],
 [94,5],
 [94,6],
 [2,45],
 [3,200],
 [14,7],
 [2,152],
 [16,18],
 [16,97],
 [39,66],
 [17,82],
 [10,57],
 [54,17],
 [2,2],
 [38,29],
 [2,183],
 [2,201],
 [3,8],
 [25,74],
 [23,118],
 [71,28],
 [13,28],
 [3,139],
 [41,30],
 [6,160],
 [16,128],
 [51,56],
 [29,69],
 [47,7],
 [3,31],
 [46,13],
 [98,7],
];
let IDX=null, cache=null;

function dayNumber(){
 const d=new Date();
 const start=Date.UTC(2024,0,1);
 const today=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());
 return Math.max(0,Math.floor((today-start)/86400000));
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
// بنختار من القايمة المختارة، فالناتج ثابت لنفس اليوم عند كل المستخدمين وبيتغيّر كل يوم.
export async function today(){
 if(cache)return cache;
 const [s,a]=AYAT[dayNumber()%AYAT.length];
 const S=await sura(s);
 const text=(S.v||[])[a-1]||'';
 cache={s,a,text,name:S.name||'',length:S.length};
 return cache;
}
export {AYAT};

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

// بيرسم بطاقة الآية على كانفس ويرجع blob صورة PNG
export async function makeImage(ay){
 const W=1080,H=1350;
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const ctx=cv.getContext('2d');
 try{await document.fonts.load('400 64px "Amiri Quran"')}catch(e){}
 try{await document.fonts.load('700 40px "Noto Sans Arabic"')}catch(e){}
 ctx.fillStyle='#f8f2e4';ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='#c9a063';ctx.lineWidth=6;ctx.strokeRect(34,34,W-68,H-68);
 ctx.strokeStyle='#e0c69a';ctx.lineWidth=2;ctx.strokeRect(52,52,W-104,H-104);
 ctx.direction='rtl';ctx.textAlign='center';ctx.textBaseline='middle';
 // اسم أثر فوق
 ctx.fillStyle='#2f5a4c';ctx.font='700 46px "Noto Sans Arabic", serif';
 ctx.fillText('أثر',W/2,140);
 ctx.fillStyle='#a8845a';ctx.font='400 24px "Noto Sans Arabic", serif';
 ctx.fillText('آية اليوم',W/2,190);
 // نص الآية: بنختار أكبر مقاس يدخل في المساحة من غير قطع
 ctx.textBaseline='alphabetic';
 const availW=W-190, availH=H-560;
 let size=76,lines=[];
 for(;size>=26;size-=2){
  ctx.font=`400 ${size}px "Amiri Quran", serif`;
  lines=wrap(ctx,ay.text,availW);
  const lh=size*1.95;
  const widest=Math.max(...lines.map(l=>ctx.measureText(l).width));
  if(lines.length*lh<=availH&&widest<=availW&&lines.length<=9)break;
 }
 const lh=size*1.95;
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
  body.innerHTML=`<p class="quote ayah-daily">${esc(ay.text)}</p>
   <p class="smallnote">سورة ${esc(ay.name)} · الآية ${arNum(ay.a)}</p>
   <div class="row-btns">
    <button type="button" class="pill primary" data-ayah-share>شارك الصورة</button>
    <a class="pill" href="#quran/${ay.s}/${ay.a}">اقرأ السورة</a>
   </div>
   <p class="smallnote" data-ayah-msg hidden></p>`;
  const msg=t=>{const el=body.querySelector('[data-ayah-msg]');if(el){el.hidden=false;el.textContent=t}};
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
