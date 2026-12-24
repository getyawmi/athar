// تنبيهات الشاشة الهادية: ذكر كل نص ساعة، وآية اليوم، وحديث اليوم.
// بتظهر صامتة تمامًا (مفيش صوت ولا اهتزاز)، وبتروح بمجرد ما تدوس عليها، ومش بتفتح حاجة.
// الإعدادات بتتخزن على الجهاز، وبتتحفظ كمان في الكاش عشان الـ service worker
// يقراها وهو بيستقبل الإشعار والتطبيق مقفول.
import {today as ayahToday} from './daily-ayah.js';
import {today as hadithToday} from './daily-hadith.js';

const KEY='quiet';
const CACHE='athar-quiet';
const FILE='./__quiet-state';
const DEFAULTS={on:true,every:30,from:23,to:6};
const DHIKR=[
 'سبحان الله وبحمده، سبحان الله العظيم',
 'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير',
 'أستغفر الله وأتوب إليه',
 'اللهم صل وسلم على نبينا محمد',
 'سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر',
 'لا حول ولا قوة إلا بالله',
 'حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم',
 'يا حي يا قيوم برحمتك أستغيث، أصلح لي شأني كله ولا تكلني إلى نفسي طرفة عين',
 'اللهم إني أسألك العفو والعافية',
 'اللهم آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار',
 'سبحان الله وبحمده عدد خلقه، ورضا نفسه، وزنة عرشه، ومداد كلماته',
 'اللهم إني أصبحت أشهدك، وأشهد حملة عرشك، وملائكتك، وجميع خلقك، أنك أنت الله لا إله إلا أنت'
];

export function settings(st){
 const v=(st&&st.get(KEY,DEFAULTS))||{};
 const n=x=>Number.isInteger(x)?x:DEFAULTS[x===undefined?'every':'every'];
 return {
  on: v.on!==false,
  every: [15,30,60,120].includes(v.every)?v.every:DEFAULTS.every,
  from: Number.isInteger(v.from)&&v.from>=0&&v.from<=23?v.from:DEFAULTS.from,
  to: Number.isInteger(v.to)&&v.to>=0&&v.to<=23?v.to:DEFAULTS.to
 };
}
export function save(st,patch){
 const next={...settings(st),...patch};
 const ok=st.set(KEY,next);
 if(ok)mirror(next);
 return ok;
}
// نسخة للـ service worker
export async function mirror(s){
 try{
  const c=await caches.open(CACHE);
  const prev=await c.match(FILE).then(r=>r?r.json():null).catch(()=>null);
  const body=JSON.stringify({...s,lastShown:(prev&&prev.lastShown)||0});
  await c.put(FILE,new Response(body,{headers:{'Content-Type':'application/json'}}));
 }catch{}
}
export async function readState(){
 try{const c=await caches.open(CACHE);const r=await c.match(FILE);return r?await r.json():null}catch{return null}
}
export async function writeState(patch){
 try{
  const cur=(await readState())||{};
  const c=await caches.open(CACHE);
  await c.put(FILE,new Response(JSON.stringify({...cur,...patch}),{headers:{'Content-Type':'application/json'}}));
 }catch{}
}
export function inQuietHours(s,date=new Date()){
 const h=date.getHours();
 if(s.from===s.to)return false;
 if(s.from<s.to)return h>=s.from&&h<s.to;
 return h>=s.from||h<s.to; // بيعدّي نص الليل
}
const AR='٠١٢٣٤٥٦٧٨٩';
const ar=n=>String(n).replace(/[0-9]/g,d=>AR[+d]);
export function everyLabel(m){return m===15?'كل ربع ساعة':m===30?'كل نص ساعة':m===60?'كل ساعة':'كل ساعتين'}

// الكارت اللي بيتعرض في التطبيق لما يكون مفتوح، ونفس محتواه بيروح كإشعار صامت
// لما يكون مقفول.
export async function content(){
 const kind=pick();
 if(kind==='ayah'){
  const ay=await ayahToday();
  return {kind,label:'آية اليوم',text:ay.text,note:`سورة ${ay.name} · الآية ${ar(ay.a)}`,s:ay.s,a:ay.a};
 }
 if(kind==='hadith'){
  const h=hadithToday();
  if(h)return {kind,label:'حديث اليوم',text:h.text,note:(h.title||'')+(h.source&&h.source.label?` · ${h.source.label}`:'')};
 }
 const i=Math.floor(Date.now()/(30*60*1000))%DHIKR.length;
 return {kind:'dhikr',label:'ذكر',text:DHIKR[i],note:''};
}
// التبديل بين الأنواع: الذكر هو الأساس، والآية والحديث مرة في اليوم لكل واحد
function pick(){
 const d=new Date(),h=d.getHours();
 const dayKey=d.toISOString().slice(0,10);
 let seen={};
 try{seen=JSON.parse(localStorage.getItem('layali.quiet.seen')||'{}')}catch{}
 if(h>=9&&h<12&&seen.ayah!==dayKey){try{localStorage.setItem('layali.quiet.seen',JSON.stringify({...seen,ayah:dayKey}))}catch{};return 'ayah'}
 if(h>=19&&h<22&&seen.hadith!==dayKey){try{localStorage.setItem('layali.quiet.seen',JSON.stringify({...seen,hadith:dayKey}))}catch{};return 'hadith'}
 return 'dhikr';
}
export function cardHtml(c){
 return `<div class="reminder-card quiet-card" data-quiet-card>
  <div class="reminder-head"><b>${c.label}</b><button class="pill" type="button" data-quiet-close aria-label="إغلاق">إغلاق</button></div>
  <p class="${c.kind==='dhikr'?'quiet-dhikr':'quote'}">${c.text}</p>
  ${c.note?`<p class="smallnote">${c.note}</p>`:''}
  <p class="smallnote quiet-hint">اضغط في أي مكان لتُغلق.</p>
 </div>`;
}
