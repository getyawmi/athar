// التنزيل والتشغيل بدون إنترنت
import {ADHAN} from './prayer.js';
const MEDIA='athar-media-v1';
const KEY='layali.media';
let deferred=null;
if(typeof window!=='undefined')window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e});
export const canInstall=()=>!!deferred;
// صفحة تنزيل نسخة أندرويد. الزرار بيفضل دايماً شغال: لو المتصفح مش بيدعم
// التثبيت بزرار واحد (زي الـWebView جوه التطبيق) بنوّدي على صفحة التنزيل
// بدل ما الزرار يعمل حاجة ولا حاجة.
export const APK_PAGE='./download/';
// جوه التطبيق، صفحة التنزيل المدمجة مالهاش لازمة للتثبيت: زرار التثبيت لازم
// يفتح صفحة التنزيل الحقيقية على النت، والتطبيق بيحوّل أي لينك برّه للسفاري أو كروم.
export const LIVE_APK='https://getyawmi.github.io/athar/download/';
const inNative=()=>typeof window!=='undefined'&&!!window.AtharNative;
const dlPage=()=>inNative()?LIVE_APK:APK_PAGE;
export async function promptInstall(){if(!deferred)return 'no';deferred.prompt();const r=await deferred.userChoice;deferred=null;return r&&r.outcome}
const mb=n=>n<1048576?(Math.round(n/1024)+' كيلوبايت'):((n/1048576).toFixed(1)+' ميجابايت');
export function offlineUI({icon,subhead,narrow,pill,esc,N,st,say,external,getQuranIndex}){
 let busy=false,progress=0;
 const media=()=>st.get(KEY,null)||{quran:[],adhan:[]};
 const saveMedia=m=>st.set(KEY,m);
 const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 async function sizeOf(urls){
  if(!('caches' in window)||!urls.length)return 0;
  const c=await caches.open(MEDIA); let total=0;
  for(const u of urls){const r=await c.match(u); if(r){const b=await r.clone().blob(); total+=b.size}}
  return total;
 }
 async function download(urls,onProgress){
  const c=await caches.open(MEDIA); let done=0;
  for(const u of urls){
   const hit=await c.match(u);
   if(!hit){
    const r=await fetch(u,{mode:'cors'});
    if(r.ok)await c.put(u,r.clone());
   }
   done++; onProgress&&onProgress(done,urls.length);
  }
 }
 async function quranUrls(){
  const c=(await getQuranIndex()).suras;
  const urls=[];
  for(const s of c){ if(s.n>=78){ for(let a=1;a<=s.length;a++) urls.push(`https://everyayah.com/data/Alafasy_128kbps/${String(s.n).padStart(3,'0')}${String(a).padStart(3,'0')}.mp3`) } }
  return urls;
 }
 const adhanUrls=()=>ADHAN.map(a=>a.url);
 function page(){
  const m=media();
  return narrow(`${subhead('info','التنزيل ودون إنترنت','ثبّت أثر على الشاشة، ونزّل ما يحتاج إنترنت قبل أن تنقطع.','green')}
  <article class="card">
   <h2>تثبيت التطبيق</h2>
   <p>${standalone()?'أثر مفتوح الآن كتطبيق مثبّت على الشاشة.':'إذا ثبّتَّ أثر على الشاشة الرئيسية، فُتح مباشرة من غير المتصفح، ويعمل دون إنترنت في الأقسام المحفوظة.'}</p>
   <div class="row-btns">${standalone()||inNative()?`<span class="status-chip">مثبَّت</span><a class="pill" href="${dlPage()}">صفحة التنزيل</a>`:(canInstall()?`<button type="button" class="pill primary" data-install="1">ثبّت أثر</button><a class="pill" href="${dlPage()}">نسخة أندرويد (APK)</a>`:`<a class="pill primary" href="${dlPage()}">نزّل تطبيق أندرويد</a>`)}</div>
   <p class="smallnote" id="install-note">${standalone()||inNative()?'أثر مفتوح من النسخة المثبَّتة. وفي صفحة التنزيل آخر نسخة أندرويد إن أردت تحديثها.':(canInstall()?'المتصفح يدعم التثبيت بزر واحد، وفيه كذلك نسخة أندرويد (APK) من صفحة التنزيل.':'إذا لم يعمل الزر: من كروم اختر «إضافة إلى الشاشة الرئيسية» من القائمة، ومن سفاري على الآيفون اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية». ونسخة أندرويد من صفحة التنزيل.')}</p>
  </article>
  <article class="card">
   <h2>المكتبة والحكايات</h2>
   <p>كتب المكتبة والحكايات والأذكار والقرآن المكتوب كلها داخل التطبيق، وتُحفظ على جهازك أول مرة تفتحها، وبعد ذلك تعمل دون إنترنت.</p>
   <p class="smallnote">لا تحتاج تنزيلًا إضافيًا.</p>
  </article>
  <article class="card">
   <h2>الصوت</h2>
   <p>التلاوات والأذان متدفقة من الإنترنت. لو نزّلتيها هنا، تشتغل بدون اتصال.</p>
   <div class="media-row"><div><b>الأذان (٥ تسجيلات)</b><small data-size="adhan">${m.adhan.length?'محفوظ':'غير محفوظ'}</small></div>
    <div class="row-btns"><button type="button" class="pill" data-dl="adhan" ${busy?'disabled':''}>تنزيل</button><button type="button" class="pill" data-rm="adhan">مسح</button></div></div>
   <div class="media-row"><div><b>تلاوة جزء عمّ (العفاسي)</b><small data-size="quran">${m.quran.length?'محفوظ':'غير محفوظ'}</small></div>
    <div class="row-btns"><button type="button" class="pill" data-dl="quran" ${busy?'disabled':''}>تنزيل</button><button type="button" class="pill" data-rm="quran">مسح</button></div></div>
   <p class="smallnote" id="dl-state">${busy?'جارٍ التنزيل…':'جزء عمّ حجمه حوالي ٢٠ ميجابايت، والأذان حوالي ٨ ميجابايت. التنزيل على واي فاي أسرع.'}</p>
  </article>`);
 }
 async function refreshSizes(){
  const m=media();
  for(const g of ['adhan','quran']){
   const el=document.querySelector(`[data-size="${g}"]`); if(!el)continue;
   const bytes=await sizeOf(m[g]);
   el.textContent=m[g].length?(mb(bytes)+' على الجهاز'):'غير محفوظ';
  }
 }
 async function start(kind){
  if(busy)return; busy=true; progress=0;
  const st_=document.getElementById('dl-state');
  const setP=(d,t)=>{if(st_)st_.textContent=`جارٍ التنزيل… ${Math.round(d/t*100)}%`};
  if(st_)st_.textContent='جارٍ التنزيل…';
  try{
   const urls=kind==='adhan'?adhanUrls():await quranUrls();
   await download(urls,setP);
   const m=media(); m[kind]=urls; saveMedia(m);
   if(st_)st_.textContent='تم التنزيل. الصوت شغال بدون إنترنت.';
   say('تم تنزيل الصوت.');
  }catch(e){
   if(e&&e.name==='AbortError'){ if(st_)st_.textContent='وقف التنزيل لأن التطبيق قفل. اضغطي «تنزيل» تكمّل من حيث وقفت.'; }
   else { if(st_)st_.textContent='تعذّر إكمال التنزيل. جرّبي على اتصال أفضل.'; say('تعذّر التنزيل.'); }
  }
  busy=false; await refreshSizes();
 }
 async function remove(kind){
  const m=media();
  if(!m[kind].length){say('لا يوجد شيء محفوظ هنا.');return}
  const c=await caches.open(MEDIA);
  for(const u of m[kind])await c.delete(u);
  m[kind]=[]; saveMedia(m);
  await refreshSizes(); say('تم مسح الملفات المحفوظة.');
 }
 async function click(b){
  if('install' in b.dataset){
   const r=await promptInstall();
   if(r==='no'){location.href=dlPage();return true}
   const note=document.getElementById('install-note');
   if(r==='dismissed'&&note)note.textContent='إذا لم يعمل الزر، فنسخة أندرويد موجودة في صفحة التنزيل.';
   return true;
  }
  if(b.dataset.dl){await start(b.dataset.dl);return true}
  if(b.dataset.rm){await remove(b.dataset.rm);return true}
  return false;
 }
 if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(document.hidden&&busy&&ctrl)ctrl.abort()});
 function after(){refreshSizes()}
 return {page,click,after};
}
