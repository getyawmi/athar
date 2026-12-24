// ليلة القدر: فضلها، ومتى نلتمسها، وعلاماتها من الصحيحين، ودعاؤها، وخطة عملية للعشر الأواخر.
// كل نص منقول بلفظه من صحيح البخاري وصحيح مسلم وسنن ابن ماجه وسنن الترمذي، ورابط المصدر تحت كل واحد.
const KEY='layali.qadr';
const SURAH=["بِّسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ إِنَّآ أَنزَلْنَٰهُ فِى لَيْلَةِ ٱلْقَدْرِ", "وَمَآ أَدْرَىٰكَ مَا لَيْلَةُ ٱلْقَدْرِ", "لَيْلَةُ ٱلْقَدْرِ خَيْرٌ مِّنْ أَلْفِ شَهْرٍ", "تَنَزَّلُ ٱلْمَلَٰٓئِكَةُ وَٱلرُّوحُ فِيهَا بِإِذْنِ رَبِّهِم مِّن كُلِّ أَمْرٍ", "سَلَٰمٌ هِىَ حَتَّىٰ مَطْلَعِ ٱلْفَجْرِ"];
const SURAH_EN=["Indeed, We sent it [i.e., the Qur’ān] down during the Night of Decree.", "And what can make you know what is the Night of Decree?", "The Night of Decree is better than a thousand months.", "The angels and the Spirit [i.e., Gabriel] descend therein by permission of their Lord for every matter.[1955]", "Peace it is[1956] until the emergence of dawn."];
const PLAN=[
 {id:'quran',ar:'ورد قرآن كل يوم',en:'A portion of Quran every day',arD:'ولو صفحة واحدة، من غير انقطاع.',enD:'Even one page, without a break.'},
 {id:'qiyam',ar:'قيام الليل ولو ركعتين',en:'Night prayer, even two rak‘ahs',arD:'مهما بلغ التعب، ركعتان خفيفتان.',enD:'However tired you are, two light rak‘ahs.'},
 {id:'dua',ar:'دعاء العفو كل ليلة',en:'The forgiveness dua each night',arD:'«اللهم إنك عفو تحب العفو فاعف عني».',enD:'“Allahumma innaka ‘afuwwun tuhibbul-‘afwa fa‘fu ‘anni.”'},
 {id:'sadaqa',ar:'صدقة كل ليلة',en:'A charity each night',arD:'ولو جنيه، والأفضل تسرّها.',enD:'Even a pound, and better to keep it private.'},
 {id:'imam',ar:'تصلي مع الإمام لحد ما يخلص',en:'Pray with the imam until he finishes',arD:'التراويح أو التهجد، في المسجد أو على النت.',enD:'Taraweeh or tahajjud, in the mosque or online.'},
 {id:'itikaf',ar:'اعتكاف إن أمكن',en:'I‘tikaf if you can',arD:'أو ساعة في المسجد بنية الاعتكاف.',enD:'Even an hour in the mosque with the intention.'},
 {id:'plan27',ar:'تجهيز ليلة ٢٧ من بدري',en:'Prepare for the 27th ahead of time',arD:'رتّب يومك حتى يفرغ ليلك للعبادة.',enD:'Clear your day so the night is free.'}
];
export function qadrUI({icon,subhead,narrow,esc,N,st,say,isEN}){
 const EN={
  title:'Laylat al-Qadr',desc:'Better than a thousand months: its signs from the authentic collections, its dua, and a practical plan for the last ten nights.',
  virtue:'Its virtue',virtueNote:'The whole surah, from the Quran text on this site.',
  when:'When to look for it',when1:'Look for it in the odd nights of the last ten nights of Ramadan.',
  when2:'The Companions were shown it in the last seven, so whoever is looking for it should look there.',
  when3:'Whoever stands in it in faith, seeking reward, his previous sins are forgiven.',
  nights:'The last ten nights',nightsHint:'Tap a night when you have stood in prayer during it.',
  odd:'odd',even:'even',nightLabel:'night',
  signs:'Its signs',signs1:'From the signs the Prophet ﷺ told us: the sun rises on its morning white, with no rays.',
  signs2:'The signs are not a condition, and missing them is no reason to worry. We listed only what is in the two Sahihs; other well-known signs are disputed, so we left them out.',
  dua:'Its dua',duaIntro:'Aisha asked the Prophet ﷺ what to say if she knew which night it was, and he taught her this.',
  duaNote:'Ibn Majah 3850, graded sahih. Tirmidhi 3513 has it with “karim” added (“‘afuwwun karimun”), and it is graded hasan sahih there.',
  plan:'A plan for the last ten nights',planHint:'A practical order, not an act of worship in itself. The evidence for the night prayer, the dua and i‘tikaf is in the cards above.',
  progress:n=>`${n} of ${PLAN.length}`,
  done:'Saved on this device.',
  itikafRef:'He ﷺ used to observe i‘tikaf in the last ten nights of Ramadan.',
  src:'Sources: Sahih al-Bukhari, Sahih Muslim, Sunan Ibn Majah, Jami‘ at-Tirmidhi.'
 };
 const AR={
  title:'ليلة القدر',desc:'خير من ألف شهر: علاماتها من الصحيح، ودعاؤها، وخطة عملية للعشر الأواخر.',
  virtue:'فضلها',virtueNote:'السورة كاملة، بالنص القرآني المكتوب في التطبيق.',
  when:'متى نلتمسها',when1:'تحرَّوها في الوتر من العشر الأواخر من رمضان.',
  when2:'رأى الصحابة ليلة القدر في السبع الأواخر، فمن كان متحرّيها فليتحرّها فيها.',
  when3:'من قامها إيمانًا واحتسابًا غُفر له ما تقدّم من ذنبه.',
  nights:'الليالي العشر',nightsHint:'سجّل الليلة عند قيامك فيها.',
  odd:'وتر',even:'شفع',nightLabel:'ليلة',
  signs:'علاماتها',signs1:'من العلامات التي ذكرها النبي ﷺ: أن الشمس تطلع صبيحة يومها بيضاء لا شعاع لها.',
  signs2:'والعلامات ليست شرطًا، ومن لم يرها فلا يقلق. ذكرنا ما ثبت في الصحيحين فقط، والعلامات المشهورة الأخرى فيها كلام عند أهل العلم فتركناها.',
  dua:'دعاؤها',duaIntro:'سألت عائشة النبي ﷺ: لو عرفت أي ليلة هي، ماذا أقول فيها؟ فعلّمها هذا الدعاء.',
  duaNote:'سنن ابن ماجه ٣٨٥٠، صحّحه الألباني ودار السلام. وفي الترمذي ٣٥١٣ بزيادة «كريم»: «عفوٌّ كريم»، وحسّنه الترمذي وصحّحه الألباني.',
  plan:'خطة العشر الأواخر',planHint:'هذه الخطة ترتيب عملي وليست عبادة في ذاتها. وأدلة قيام الليلة والدعاء والاعتكاف في البطاقات أعلاه.',
  progress:n=>`${N(n)} من ${N(PLAN.length)}`,
  done:'تُحفظ الخطة على جهازك.',
  itikafRef:'كان رسول الله ﷺ يعتكف العشر الأواخر من رمضان.',
  src:'المصادر: صحيح البخاري، صحيح مسلم، سنن ابن ماجه، جامع الترمذي.'
 };
 const T=()=>isEN()?EN:AR;
 const load=()=>{const raw=st.get(KEY,null)||{};return {plan:raw&&typeof raw.plan==='object'&&raw.plan?raw.plan:{},nights:raw&&typeof raw.nights==='object'&&raw.nights?raw.nights:{}}};
 let s=load();
 const save=()=>st.set(KEY,s);
 const planDone=id=>!!s.plan[id];
 const planCount=()=>PLAN.filter(x=>planDone(x.id)).length;
 const link=(href,text)=>`<a href="${href}" target="_blank" rel="noopener">${esc(text)}</a>`;
 function nightsGrid(){
  const out=[];
  for(let n=21;n<=30;n++){
   const on=!!s.nights[n], odd=n%2===1;
   out.push(`<button type="button" class="lq-night${on?' on':''}${odd?' odd':''}" data-lq-night="${n}" aria-pressed="${on}"><b>${N(n)}</b><small>${odd?T().odd:T().even}</small></button>`);
  }
  return out.join('');
 }
 function planList(){
  const en=isEN();
  return PLAN.map(x=>{const on=planDone(x.id);return `<button type="button" class="sad-item${on?' on':''}" data-lq-plan="${x.id}" aria-pressed="${on}"><span class="sad-tick">${on?icon('check','chev'):''}</span><span class="sad-body"><b>${esc(en?x.en:x.ar)}</b><small>${esc(en?x.enD:x.arD)}</small></span></button>`}).join('');
 }
 function page(){
  const en=isEN(), t=T();
  const bukhari2017='تَحَرَّوْا لَيْلَةَ الْقَدْرِ فِي الْوِتْرِ مِنَ الْعَشْرِ الْأَوَاخِرِ مِنْ رَمَضَانَ';
  const muslim1165='أَرَى رُؤْيَاكُمْ قَدْ تَوَاطَأَتْ فِي السَّبْعِ الْأَوَاخِرِ، فَمَنْ كَانَ مُتَحَرِّيَهَا فَلْيَتَحَرَّهَا فِي السَّبْعِ الْأَوَاخِرِ';
  const bukhari1901='مَنْ قَامَ لَيْلَةَ الْقَدْرِ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ';
  const muslim762='هِيَ اللَّيْلَةُ الَّتِي أَمَرَنَا بِهَا رَسُولُ اللَّهِ ﷺ بِقِيَامِهَا، هِيَ لَيْلَةُ صَبِيحَةِ سَبْعٍ وَعِشْرِينَ، وَأَمَارَتُهَا أَنْ تَطْلُعَ الشَّمْسُ فِي صَبِيحَةِ يَوْمِهَا بَيْضَاءَ لَا شُعَاعَ لَهَا';
  const dua='اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي';
  return narrow(`${subhead('star',t.title,t.desc,'gold')}
  <article class="card">
   <h2>${t.virtue}</h2>
   <p class="quote">${SURAH.map(v=>`«${esc(v)}»`).join(' ')}</p>
   ${en?`<div class="lq-trans">${SURAH_EN.map(v=>`<p>${esc(v)}</p>`).join('')}</div>`:''}
   <p class="rule-ref">${link('https://quran.com/97',en?'Surah al-Qadr 97':'سورة القدر ٩٧')}</p>
   <p class="smallnote">${en?'Translation of the meaning: Noor International Center (QuranEnc).':'السورة كاملة، بالنص القرآني المكتوب في التطبيق.'}</p>
  </article>
  <article class="card zk-evid">
   <h2>${t.when}</h2>
   <p class="quote">«${esc(bukhari2017)}»</p>
   <p class="rule-ref">${link('https://sunnah.com/bukhari:2017',en?'Sahih al-Bukhari 2017':'صحيح البخاري ٢٠١٧')}</p>
   <p class="quote">«${esc(muslim1165)}»</p>
   <p class="rule-ref">${link('https://sunnah.com/muslim:1165',en?'Sahih Muslim 1165':'صحيح مسلم ١١٦٥')}</p>
   <p class="quote">«${esc(bukhari1901)}»</p>
   <p class="rule-ref">${link('https://sunnah.com/bukhari:1901',en?'Sahih al-Bukhari 1901':'صحيح البخاري ١٩٠١')}</p>
  </article>
  <article class="card">
   <h2>${t.nights}</h2>
   <p class="smallnote">${t.nightsHint}</p>
   <div class="lq-nights">${nightsGrid()}</div>
  </article>
  <article class="card zk-evid">
   <h2>${t.signs}</h2>
   <p>${t.signs1}</p>
   <p class="quote">«${esc(muslim762)}»</p>
   <p class="rule-ref">${link('https://sunnah.com/muslim:762',en?'Sahih Muslim 762':'صحيح مسلم ٧٦٢')}</p>
   <p class="smallnote">${t.signs2}</p>
  </article>
  <article class="card">
   <h2>${t.dua}</h2>
   <p>${t.duaIntro}</p>
   <p class="quote lq-dua">«${esc(dua)}»</p>
   <p class="rule-ref">${link('https://sunnah.com/ibnmajah:3850',en?'Sunan Ibn Majah 3850':'سنن ابن ماجه ٣٨٥٠')} · ${link('https://sunnah.com/tirmidhi:3513',en?'Jami‘ at-Tirmidhi 3513':'جامع الترمذي ٣٥١٣')}</p>
   <p class="smallnote">${t.duaNote}</p>
  </article>
  <article class="card">
   <h2>${t.plan}</h2>
   <p class="smallnote">${t.planHint}</p>
   <div class="sad-list">${planList()}</div>
   <div class="row"><span class="sl-score"><b id="lq-count">${isEN()?planCount():N(planCount())}</b><span>${isEN()?`of ${PLAN.length}`:`من ${N(PLAN.length)}`}</span></span><span class="smallnote">${t.done}</span></div>
  </article>
  <article class="card">
   <p class="quote" style="font-size:19px">«${esc('كَانَ رَسُولُ اللَّهِ ﷺ يَعْتَكِفُ الْعَشْرَ الْأَوَاخِرَ مِنْ رَمَضَانَ')}»</p>
   <p class="rule-ref">${link('https://sunnah.com/bukhari:2025',en?'Sahih al-Bukhari 2025':'صحيح البخاري ٢٠٢٥')}</p>
   <p class="smallnote">${t.src}</p>
  </article>`);
 }
 function refresh(){
  const c=document.getElementById('lq-count');if(c)c.textContent=isEN()?String(planCount()):N(planCount());
  const g=document.querySelector('.lq-nights');if(g)g.innerHTML=nightsGrid();
  const l=document.querySelector('.sad-list');if(l&&document.querySelector('[data-lq-plan]'))l.innerHTML=planList();
 }
 function click(b){
  if(b.dataset.lqNight!==undefined){
   const n=Number(b.dataset.lqNight);
   if(!Number.isInteger(n))return true;
   if(s.nights[n])delete s.nights[n];else s.nights[n]=true;
   save();refresh();return true;
  }
  if(b.dataset.lqPlan){
   const id=b.dataset.lqPlan;
   if(!PLAN.some(x=>x.id===id))return true;
   if(s.plan[id])delete s.plan[id];else s.plan[id]=true;
   save();refresh();return true;
  }
  return false;
 }
 return {page,click};
}
