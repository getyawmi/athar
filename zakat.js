// حاسبة زكاة الفطر: عدد الأفراد × المبلغ للفرد = الإجمالي. بتتحفظ على الجهاز.
// الأرقام والأحكام من دار الإفتاء المصرية وصحيح البخاري، والدليل مكتوب تحت كل حكم.
const KEY='layali.zakat';
const DEFAULT_PRICE=35;
const LAST_YEAR_AR='١٤٤٧هـ/٢٠٢٦م', LAST_YEAR_EN='1447 AH / 2026 CE';
export function zakatUI({icon,subhead,narrow,esc,N,st,say,isEN}){
 const EN={
  title:'Zakat al-Fitr',desc:'A simple calculator: people in the house × the amount per person = the total.',
  total:'Total',people:'Number of people',per:'Amount per person (EGP)',less:'Fewer',more:'More',
  reset:'Back to the official figure (35)',
  note:`Last official figure: 35 EGP per person as a minimum, set by Egypt's Dar al-Ifta for Ramadan ${LAST_YEAR_EN}. The 1448 AH figure has not been announced yet; it is announced before Ramadan. Change the amount as you like, and giving more is encouraged.`,
  who:'Who it is due for and when',
  whoP:'Zakat al-Fitr is due from every Muslim who is able, for himself and for those he supports (his wife, his children, and anyone he provides for).',
  time:'Its time is from the first day of Ramadan until just before the Eid al-Fitr prayer.',
  evid:'Evidence:',amount:'The amount',
  amountP:'The base is one sa‘ of the staple food of the country: dates, barley, wheat, rice and so on.',
  amountP2:`Egypt's Dar al-Ifta put one sa‘ at 2.04 kg of wheat per person, and it allows paying it in cash; the last figure it announced was 35 EGP per person as a minimum, with more encouraged. Some scholars require it to be given as food, so if you prefer that, give one sa‘ of the local staple.`,
  calcNote:'This calculator helps you work out the amount; it is not a fatwa. For a special case (travel, illness, a newborn) ask a scholar.',
  saved:'Your numbers are saved on this device only.',
  src:'Source: Dar al-Ifta al-Missriyyah'
 };
 const AR={
  title:'زكاة الفطر',desc:'حاسبة بسيطة: عدد أفراد الأسرة × المبلغ للفرد = الإجمالي.',
  total:'الإجمالي',people:'عدد الأفراد',per:'المبلغ للفرد (جنيه)',less:'أقل',more:'أكثر',
  reset:'إعادة السعر الرسمي (٣٥)',
  note:`آخر رقم رسمي: ٣٥ جنيهًا للفرد كحد أدنى، أعلنته دار الإفتاء المصرية لرمضان ${LAST_YEAR_AR}. ولم يُعلن رقم ١٤٤٨هـ بعد، ويُعلن قبل رمضان. ويمكنك تغيير المبلغ كما تشاء، والزيادة مستحبة.`,
  who:'على من تجب ومتى',
  whoP:'زكاة الفطر فريضة على كل مسلم قادر، عن نفسه وعن من يعولهم (زوجته وأولاده ومن على نفقته).',
  time:'ووقتها من أول يوم في رمضان إلى قبيل صلاة عيد الفطر.',
  evid:'الدليل:',amount:'المقدار',
  amountP:'الأصل صاع من غالب قوت البلد: تمر أو شعير أو قمح أو أرز وغيرها.',
  amountP2:`وقدّرت دار الإفتاء المصرية الصاع بـ٢.٠٤ كجم من القمح للفرد، وأجازت إخراجها نقدًا، وآخر رقم أعلنته كان ٣٥ جنيهًا للفرد كحد أدنى مع استحباب الزيادة. ومن العلماء من يوجب إخراجها طعامًا، فإن كان هذا ما تطمئن إليه: صاع من قوت البلد.`,
  calcNote:'هذه الحاسبة معينة على الحساب، وليست فتوى. وإن كانت لديك حالة خاصة (سفر، مرض، مولود جديد) فاسأل أهل العلم.',
  saved:'تُحفظ الأرقام على جهازك فقط.',
  src:'المصدر: دار الإفتاء المصرية'
 };
 const TXT=()=>(isEN()?EN:AR);
 const HADITH='فَرَضَ رَسُولُ اللَّهِ ﷺ زَكَاةَ الْفِطْرِ صَاعًا مِنْ تَمْرٍ أَوْ صَاعًا مِنْ شَعِيرٍ، عَلَى الْعَبْدِ وَالْحُرِّ، وَالذَّكَرِ وَالْأُنْثَى، وَالصَّغِيرِ وَالْكَبِيرِ مِنَ الْمُسْلِمِينَ، وَأَمَرَ بِهَا أَنْ تُؤَدَّى قَبْلَ خُرُوجِ النَّاسِ إِلَى الصَّلَاةِ';
 const HADITH_REF=()=>isEN()?'Sahih al-Bukhari 1503':'صحيح البخاري ١٥٠٣';
 const HADITH_EN='“The Messenger of Allah ﷺ made zakat al-fitr obligatory: a sa‘ of dates or a sa‘ of barley, on the slave and the free, the male and the female, the young and the old among the Muslims; and he ordered that it be paid before people go out for the prayer.” (Translation of the meaning.)';
 const load=()=>{const raw=st.get(KEY,null)||{};return {n:Number.isInteger(raw.n)?Math.max(0,Math.min(99,raw.n)):1,p:Number.isFinite(raw.p)?Math.max(0,raw.p):DEFAULT_PRICE}};
 let s=load();
 const save=()=>st.set(KEY,s);
 const total=()=>s.n*s.p;
 const money=v=>isEN()?`${v.toLocaleString('en-US')} EGP`:`${N(v)} جنيه`;
 const link=(href,text)=>`<a href="${href}" target="_blank" rel="noopener">${esc(text)}</a>`;
 function totalBox(){return `<div class="zk-total"><span>${TXT().total}</span><b id="zk-total">${money(total())}</b></div>`}
 function page(){
  const en=isEN(), T=TXT();
  return narrow(`${subhead('hands',T.title,T.desc,'green')}
  <article class="card" id="zakat-calc">
   ${totalBox()}
   <div class="zk-row">
    <label for="zk-n">${T.people}</label>
    <div class="zk-step">
     <button type="button" class="pill" data-zk-step="-1" aria-label="${T.less}">−</button>
     <input id="zk-n" type="number" inputmode="numeric" min="0" max="99" value="${s.n}" data-zk-input="n" aria-label="${T.people}">
     <button type="button" class="pill" data-zk-step="1" aria-label="${T.more}">+</button>
    </div>
   </div>
   <div class="zk-row">
    <label for="zk-p">${T.per}</label>
    <input id="zk-p" type="number" inputmode="numeric" min="0" max="100000" step="5" value="${s.p}" data-zk-input="p" aria-label="${T.per}">
   </div>
   <p class="smallnote">${T.note}</p>
   <div class="row-btns"><button type="button" class="pill" data-zk-reset>${T.reset}</button></div>
  </article>
  <article class="card zk-evid">
   <h2>${T.who}</h2>
   <p>${T.whoP}</p>
   <p>${T.time}</p>
   <p class="quote">«${HADITH}»</p>
   ${en?`<p class="rule-ref">${HADITH_EN}</p>`:''}
   <p class="rule-ref">${T.evid} ${link('https://sunnah.com/bukhari:1503',HADITH_REF())}</p>
  </article>
  <article class="card">
   <h2>${T.amount}</h2>
   <p>${T.amountP}</p>
   <p>${T.amountP2}</p>
   <p class="rule-ref">${link('https://www.dar-alifta.org/ar/articles/details/11042',en?'Dar al-Ifta al-Missriyyah — zakat al-fitr figure for 1447 AH':'دار الإفتاء المصرية — قيمة زكاة الفطر ١٤٤٧هـ')}</p>
  </article>
  <article class="card">
   <p class="smallnote">${T.calcNote}</p>
   <p class="smallnote">${T.saved}</p>
  </article>`);
 }
 function refresh(){const el=document.getElementById('zk-total');if(el)el.textContent=money(total())}
 function click(b){
  if(b.dataset.zkStep!==undefined){
   s.n=Math.max(0,Math.min(99,s.n+Number(b.dataset.zkStep)));
   const inp=document.getElementById('zk-n');if(inp)inp.value=s.n;
   save();refresh();return true;
  }
  if(b.dataset.zkReset!==undefined){
   s.p=DEFAULT_PRICE;const inp=document.getElementById('zk-p');if(inp)inp.value=s.p;
   save();refresh();say(isEN()?'The official figure is back.':'رجّعت السعر الرسمي.');return true;
  }
  return false;
 }
 function input(el){
  if(!el.dataset||!el.dataset.zkInput)return false;
  const raw=String(el.value).replace(/[^\d.]/g,'');
  const v=raw===''?0:Number(raw);
  if(!Number.isFinite(v))return true;
  if(el.dataset.zkInput==='n')s.n=Math.max(0,Math.min(99,Math.floor(v)));
  else s.p=Math.max(0,Math.min(100000,v));
  save();refresh();return true;
 }
 return {page,click,input};
}
