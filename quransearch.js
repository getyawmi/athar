// بحث في القرآن: المستخدم بيكتب كلمة عادية (من غير تشكيل ولا همزات) وبيطلعله كل آية فيها الكلمة،
// والنص المعروض هو نص المصحف نفسه اللي جوه التطبيق، والتظليل على مكان الكلمة.
// الفهرس بيتبني من نص المصحف اللي التطبيق بيستخدمه أصلًا، فمفيش أي ملف زيادة بيتنزّل،
// وبعد أول تحميل البحث بيشتغل بدون إنترنت زي باقي أقسام التطبيق.
const AR='٠١٢٣٤٥٦٧٨٩';
const LIMIT=60;
const MARKS=/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/;
let CAT=null, ROWS=null, READY=null, lastQuery='';

const arNum=n=>String(n).replace(/[0-9]/g,d=>AR[+d]);
const esc=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const isSpace=c=>c===' '||c==='\u00A0'||c==='\n'||c==='\t'||c==='\r';
function fold(c){
 if(c==='ٱ'||c==='أ'||c==='إ'||c==='آ')return 'ا';
 if(c==='ى')return 'ي';
 if(c==='ة')return 'ه';
 if(c==='ؤ')return 'و';
 if(c==='ئ')return 'ي';
 return c;
}
// الرسم العثماني بيكتب الألف في بعض الكلمات واو أو ألف خنجرية (ٱلصَّلَوٰة، ٱلرَّحْمَٰن)،
// وبيكتب الياء في «إبراهيم» ياء صغيرة (ۧ)، فبنحوّلها كلها لحروف عادية قبل البحث.
const SMALL_YEH='\u06E7', TATWEEL='\u0640', SUP_ALEF='\u0670';
// بيرجّع النص المطبَّع ومعاه خريطة لكل حرف: مكانه في النص الأصلي (عشان التظليل)
function normalizeMap(text){
 const out=[], map=[];
 for(let i=0;i<text.length;i++){
  const ch=text[i];
  if(isSpace(ch)){
   if(!out.length||out[out.length-1]===' ')continue;
   out.push(' '); map.push(i); continue;
  }
  if(ch===TATWEEL)continue;
  if(ch===SMALL_YEH){out.push('ي'); map.push(i); continue}
  if(ch===SUP_ALEF){out.push('ا'); map.push(i); continue}
  if(ch==='و'&&text[i+1]===SUP_ALEF){out.push('ا'); map.push(i); i++; continue}
  for(const c of ch.normalize('NFKD')){
   if(MARKS.test(c)||/\p{M}/u.test(c))continue;
   const f=fold(c);
   if(isSpace(f))continue;
   out.push(f); map.push(i);
  }
 }
 return {n:out.join(''), map};
}
export const normalize=text=>normalizeMap(text).n;
// نسخة من غير حروف الألف: عشان «الرحمن» تلاقي «ٱلرَّحْمَٰن» و«كتاب» تلاقي «كِتَٰب»
const stripAlText=t=>t.replace(/ا/g,'');
function stripAl(src){
 let n='';const map=[];
 for(let i=0;i<src.n.length;i++){if(src.n[i]==='ا')continue;n+=src.n[i];map.push(src.map[i])}
 return {n,map};
}

const tokens=q=>normalize(String(q||'')).trim().split(/\s+/).filter(Boolean);
function dropAl(t){
 return t.map(w=>(w.length>3&&w.startsWith('ال'))?w.slice(2):w);
}

const everyIn=(hay,t)=>{for(const w of t){if(hay.indexOf(w)<0)return false}return true};
function scan(t,skelT,phrase){
 const out=[];
 for(const row of ROWS){
  if(everyIn(row.full,t)){out.push({s:row.sura,a:row.a,rank:row.full.indexOf(phrase)>=0?0:1,tier:1,toks:t});continue}
  if(skelT.length&&everyIn(row.skel,skelT))out.push({s:row.sura,a:row.a,rank:2,tier:2,toks:skelT});
 }
 return out;
}
// ترتيب النتائج: الآيات اللي فيها العبارة زي ما هي الأول، وبعدين اللي فيها الكلمات،
// وبعدين اللي بتلاقيها لو شيلنا حروف الألف (زي «الرحمن» مع «ٱلرَّحْمَٰن»).
function run(query){
 const empty={rows:[],tokens:[]};
 if(!ROWS)return empty;
 const t=tokens(query);
 if(!t.length)return empty;
 const skelT=t.map(w=>w.replace(/ا/g,'')).filter(Boolean);
 let rows=scan(t,skelT,t.join(' '));
 if(!rows.length){
  const alt=dropAl(t);
  if(alt.join(' ')!==t.join(' '))rows=scan(alt,alt.map(w=>w.replace(/ا/g,'')).filter(Boolean),alt.join(' '));
 }
 // لو البحث أكتر من كلمة وطلع بكلمة واحدة بس، مش بنزوّد نتايج تقريبية عشان ما نلخبطش المستخدم
 if(t.length>1&&rows.some(r=>r.rank<2))rows=rows.filter(r=>r.rank<2);
 rows.sort((x,y)=>x.rank-y.rank||x.s-y.s||x.a-y.a);
 return {rows,tokens:t};
}
const verseText=(s,a)=>(CAT&&CAT[s-1]&&CAT[s-1].v[a-1])||'';
// تظليل الكلمة داخل نص الآية
function hitHTML(text,t,tier){
 let {n,map}=normalizeMap(text);
 if(tier===2){const sk=stripAl({n,map});n=sk.n;map=sk.map}
 const spans=[];
 for(const w of t){
  let i=n.indexOf(w);
  while(i>=0){
   const last=map[i+w.length-1];
   spans.push([map[i],(last===undefined?map[map.length-1]:last)+1]);
   i=n.indexOf(w,i+w.length);
  }
 }
 // بنوسّع التظليل لحد حدود الكلمة عشان الكلمة كلها تبان مظللة
 for(const sp of spans){
  while(sp[0]>0&&!isSpace(text[sp[0]-1]))sp[0]--;
  while(sp[1]<text.length&&!isSpace(text[sp[1]]))sp[1]++;
 }
 spans.sort((a,b)=>a[0]-b[0]);
 const merged=[];
 for(const sp of spans){
  const prev=merged[merged.length-1];
  if(prev&&sp[0]<=prev[1])prev[1]=Math.max(prev[1],sp[1]);
  else merged.push([sp[0],sp[1]]);
 }
 let html='',pos=0;
 for(const [a,b] of merged){
  html+=esc(text.slice(pos,a))+'<mark>'+esc(text.slice(a,b))+'</mark>';
  pos=b;
 }
 return html+esc(text.slice(pos));
}

// بحث إنجليزي: بيتحمّل فهرس الترجمة مرة واحدة بس أول ما حد يكتب بالإنجليزي.
let ENROWS=null, ENREADY=null, ENNAMES=[];
const isLatin=q=>/[a-z]/i.test(String(q||''));
async function enReady(){
 if(ENROWS)return true;
 if(ENREADY)return ENREADY;
 ENREADY=(async()=>{
  try{
   const [a,b]=await Promise.all([fetch('./assets/quran-en/search.json'),fetch('./assets/quran-en/sura-names.json')]);
   if(!a.ok)throw 0;
   ENROWS=await a.json();
   if(b.ok)ENNAMES=await b.json();
   return true;
  }catch{ENREADY=null;return false}
 })();
 return ENREADY;
}
export function quranSearchUI(deps){
 const {icon,subhead,narrow,N}=deps;
 let timer=null, failed=false;

 function page(){
  return narrow(`${subhead('search','بحث في القرآن','اكتب كلمة أو أكتر، والبحث بيلاقيها في المصحف كله من غير تشكيل ولا همزات.','green')}
  <div class="card">
   <label class="searchbar">${icon('search')}<input id="qsearch" type="search" aria-label="ابحث في آيات القرآن" placeholder="اكتب كلمة… مثل: الصبر" autocomplete="off" enterkeyhint="search"></label>
   <p class="smallnote" id="qstate" role="status" aria-live="polite">بنجهّز البحث… (أول مرة بنحمّل نص المصحف، وبعدها بيشتغل بدون إنترنت)</p>
  </div>
  <div class="stack" id="qresults"></div>
  <p class="smallnote">البحث على نص المصحف كله (٦٢٣٦ آية) بالرسم العثماني من مشروع تنزيل، زي باقي المصحف في أثر.</p>`);
 }

 const state=msg=>{const el=document.getElementById('qstate');if(el)el.textContent=msg};
 const results=html=>{const el=document.getElementById('qresults');if(el)el.innerHTML=html};

 async function ready(){
  if(ROWS)return true;
  if(READY)return READY;
  READY=(async()=>{
   try{CAT=await deps.getCatalog()}catch(e){failed=true;state('محتاجة اتصال بالإنترنت أول مرة عشان البحث يحمّل نص المصحف. بعد كده بيشتغل بدون إنترنت.');READY=null;return false}
   if(!CAT||!CAT.length){failed=true;state('تعذّر تحميل نص المصحف. جرّبي تاني بعد شوية.');READY=null;return false}
   const rows=[];
   for(const s of CAT){
    for(let i=0;i<s.v.length;i++){
     const full=normalize(s.v[i]);
     rows.push({sura:s.n,a:i+1,full,skel:stripAlText(full)});
    }
   }
   ROWS=rows;
   return true;
  })();
  return READY;
 }

 function render(q){
  const t=tokens(q);
  if(!t.length){results('');state('اكتب كلمة عشان تبدأ البحث.');return}
  const found=run(q);
  const rows=found.rows;
  if(!rows.length){results('');state(`مفيش آية فيها «${q.trim()}». جرّبي كلمة تانية أو جزء منها.`);return}
  const shown=rows.slice(0,LIMIT);
  state(rows.length>LIMIT
   ?`${N(rows.length)} آية فيها «${q.trim()}» — بنعرض أول ${N(LIMIT)}. ضيّقي البحث شوية.`
   :`${N(rows.length)} ${rows.length===1?'آية':'آية'} فيها «${q.trim()}».`);
  results(shown.map(r=>`<a class="card search-hit" href="#quran/${r.s}/${r.a}"><p class="quote">${hitHTML(verseText(r.s,r.a),r.toks,r.tier)}</p><small>سورة ${esc(CAT[r.s-1].name)} · الآية ${arNum(r.a)}</small></a>`).join(''));
 }

 function renderEN(q){
  const words=String(q||'').toLowerCase().split(/\s+/).filter(Boolean);
  if(!words.length){results('');state('Type a word to start searching.');return}
  const hits=ENROWS.filter(r=>words.every(w=>r[2].toLowerCase().includes(w))).slice(0,LIMIT+1);
  const total=hits.length;
  const shown=hits.slice(0,LIMIT);
  if(!shown.length){results('');state(`No verse contains “${q.trim()}”. Try another word or part of it.`);return}
  state(total>LIMIT?`${total}+ verses contain “${q.trim()}” — showing the first ${LIMIT}. Narrow the search a little.`:`${total} ${total===1?'verse contains':'verses contain'} “${q.trim()}”.`);
  const names=ENNAMES;
  results(shown.map(r=>{
   const re=new RegExp('('+words.map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','gi');
   const txt=esc(r[2]).replace(re,'<mark>$1</mark>');
   return `<a class="card search-hit" href="#quran/${r[0]}/${r[1]}"><p class="verse-en">${txt}</p><small>${esc(names[r[0]-1]||('Surah '+r[0]))} · verse ${r[1]}</small></a>`;
  }).join(''));
 }
 function input(e){
  if(!e.target||e.target.id!=='qsearch')return false;
  lastQuery=e.target.value;
  clearTimeout(timer);
  timer=setTimeout(async()=>{
   if(isLatin(lastQuery)){
    if(!ENROWS){const ok=await enReady();if(!ok){state('The English search needs a connection the first time. After that it works offline.');return}}
    renderEN(lastQuery);return;
   }
   if(!ROWS){const ok=await ready();if(!ok)return}
   render(lastQuery);
  },140);
  return true;
 }

 async function after(){
  const ok=await ready();
  if(ok)state('٦٢٣٦ آية جاهزة. اكتب أي كلمة أو جزء من آية.');
  const inp=document.getElementById('qsearch');
  if(inp&&lastQuery){inp.value=lastQuery;render(lastQuery)}
 }

 return {page,after,input};
}
