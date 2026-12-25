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
// قائمة الذكر بتتقرا من assets/quiet-pool.json، وكل واحد فيها متأكد من مصدره:
// قرآن (نص المصحف نفسه) أو حديث في البخاري/مسلم أو حديث حكم عليه الألباني أو
// دار السلام بالصحة. اللي كان فيه ضعف أو خلاف اتشال، مش موجود هنا.
// الاحتياطي ده لو الملف مش موجود لأي سبب: أربعة أذكار متأكدة بمصادرها.
const FALLBACK=[
 {t:'سُبْحَانَ اللهِ وَبِحَمْدِهِ، سُبْحَانَ اللهِ العَظِيمِ',s:'صحيح البخاري ٦٦٨٢'},
 {t:'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',s:'صحيح البخاري ٦٣٠٧'},
 {t:'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ',s:'صحيح البخاري ٦٣٨٤'},
 {t:'سُبْحَانَ اللهِ وَبِحَمْدِهِ عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ',s:'صحيح مسلم ٢٧٢٦'}
];
const POOL_URL='./assets/quiet-pool.json';
const PICKED='layali.quiet.picked';
let POOL=null;

// بيختار ذكر مختلف كل مرة: مفيش تكرار لنفس الذكر قبل ما تعدّي ٨ مرات،
// ومستحيل يتكرر اللي لسه ظاهر حالًا.
function pickDhikr(list){
 let hist=[];
 try{hist=JSON.parse(localStorage.getItem(PICKED)||'[]')}catch{hist=[]}
 if(!Array.isArray(hist))hist=[];
 const last=hist.length?hist[hist.length-1]:-1;
 const keep=Math.max(0,Math.min(8,list.length-2));
 const recent=new Set(hist.slice(-keep));
 let idxs=list.map((_,i)=>i).filter(i=>!recent.has(i)&&i!==last);
 if(!idxs.length)idxs=list.map((_,i)=>i).filter(i=>i!==last);
 if(!idxs.length)idxs=list.map((_,i)=>i);
 const i=idxs[Math.floor(Math.random()*idxs.length)];
 try{localStorage.setItem(PICKED,JSON.stringify([...hist,i].slice(-12)))}catch{}
 return list[i];
}
async function dhikrPool(){
 if(POOL)return POOL;
 try{
  const r=await fetch(new URL(POOL_URL,document.baseURI),{cache:'no-cache'});
  const d=await r.json();
  const list=(d.dhikr||[]).map(x=>typeof x==='string'?{t:x,s:''}:x).filter(x=>x&&x.t);
  POOL=list.length?list:FALLBACK;
 }catch{POOL=FALLBACK}
 return POOL;
}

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
 const d=pickDhikr(await dhikrPool());
 return {kind:'dhikr',label:'ذكر',text:d.t,note:d.s||''};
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
