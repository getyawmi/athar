// المناسبات الهجرية: التواريخ بتتحسب بتقويم أم القرى من المتصفح نفسه (مش حساب يدوي)،
// والتاريخ الفعلي بيختلف بحسب رؤية الهلال في كل بلد. والفضل من القرآن والسنة الصحيحة بس.
const FMT=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'});
function parts(d){
 const o={};
 for(const p of FMT.formatToParts(d))o[p.type]=p.value;
 return {d:Number(o.day),m:Number(o.month),y:Number(o.year)};
}
function addDays(d,n){const x=new Date(d);x.setHours(12,0,0,0);x.setDate(x.getDate()+n);return x}
function nextFor(m,d){
 const today=new Date();today.setHours(12,0,0,0);
 for(let i=0;i<=800;i++){
  const c=addDays(today,i),h=parts(c);
  if(h.m===m&&h.d===d)return {date:c,days:i,hijri:h};
 }
 return null;
}
const OCC=[
 {id:'ashura',m:1,d:10,ar:'عاشوراء',en:'Ashura',arDate:'١٠ محرم',enDate:'10 Muharram',
  arV:'صيام يوم عاشوراء بيكفّر سنة اللي فاتت، والنهارده اللي نجّى الله فيه موسى عليه السلام.',enV:'Fasting Ashura wipes out the previous year, and it is the day Allah saved Musa.',
  arR:'مسلم ١١٦٢ · البخاري ٢٠٠٤',enR:'Muslim 1162 · Al-Bukhari 2004'},
 {id:'arafah',m:12,d:9,ar:'يوم عرفة',en:'The day of Arafah',arDate:'٩ ذو الحجة',enDate:'9 Dhul-Hijjah',
  arV:'صيام يوم عرفة لغير الحاج بيكفّر سنتين: سنة ماضية وسنة جاية.',enV:'Fasting Arafah, for one not on Hajj, wipes out two years: the past and the coming.',
  arR:'مسلم ١١٦٢',enR:'Muslim 1162'},
 {id:'adha',m:12,d:10,ar:'الأضحى ويوم النحر',en:'Eid al-Adha and the day of sacrifice',arDate:'١٠ ذو الحجة',enDate:'10 Dhul-Hijjah',
  arV:'يوم النحر، فيه صلاة العيد والأضحية، والله أمر نبيه بالصلاة والنحر.',enV:'The day of sacrifice: the Eid prayer and the udhiyah, and Allah commanded His Prophet to pray and sacrifice.',
  arR:'الكوثر ٢',enR:'Al-Kawthar 2'},
 {id:'ten',m:12,d:1,ar:'عشر ذي الحجة',en:'The first ten of Dhul-Hijjah',arDate:'١–١٠ ذو الحجة',enDate:'1-10 Dhul-Hijjah',
  arV:'ما فيش أيام العمل الصالح فيها أحبّ إلى الله من العشر دي.',enV:'No days are dearer to Allah for good deeds than these ten.',
  arR:'البخاري ٩٦٩',enR:'Al-Bukhari 969'},
 {id:'newyear',m:1,d:1,ar:'أول السنة الهجرية',en:'The Hijri new year',arDate:'١ محرم',enDate:'1 Muharram',
  arV:'مفيش دليل على تخصيص أول محرم بعبادة معيّنة، وأفضل الصيام بعد رمضان شهر الله المحرم.',enV:'There is no evidence for a special act of worship on 1 Muharram; the best fasting after Ramadan is in the month of Allah, Muharram.',
  arR:'مسلم ١١٦٣',enR:'Muslim 1163'},
 {id:'qadr',m:9,d:27,ar:'ليلة القدر (أرجى الليالي)',en:'Laylat al-Qadr (the most hoped-for night)',arDate:'٢٧ رمضان',enDate:'27 Ramadan',
  arV:'ليلة القدر في العشر الأواخر من رمضان، وأرجى لياليها الليالي الوترية. والليلة دي مش مؤكدة إنها ٢٧، دي اللي بنرجّحها ونطلبها كلها.',enV:'Laylat al-Qadr is in the last ten nights of Ramadan, most hoped for on the odd nights. It is not certain to be the 27th; that is the night most often hoped for, and we seek all ten.',
  arR:'البخاري ٢٠١٧',enR:'Al-Bukhari 2017'}
];
const HARAM=[
 {ar:'ذو القعدة',en:'Dhul-Qa‘dah',m:11},{ar:'ذو الحجة',en:'Dhul-Hijjah',m:12},
 {ar:'محرم',en:'Muharram',m:1},{ar:'رجب',en:'Rajab',m:7}
];
export function hijriUI({icon,subhead,narrow,esc,N,isEN}){
 const EN={
  title:'Hijri occasions',desc:'The Hijri year’s occasions, how many days are left, and the virtue of each from the Quran and the authentic Sunnah.',
  note:'Dates are computed from the Umm al-Qura calendar inside your browser. The actual date differs with the moon sighting in each country, so a day either way is normal.',
  today:'Today',days:n=>n===0?'Today':n===1?'Tomorrow':`In ${n} days`,
  haram:'The sacred months',haramNote:'Allah made four months sacred: Dhul-Qa‘dah, Dhul-Hijjah, Muharram and Rajab. Wrongdoing in them is heavier, and fasting and good deeds are encouraged.',
  haramNow:'We are in',haramNot:'We are not in a sacred month now. The next one is',
  quran:'“The number of months with Allah is twelve… so do not wrong yourselves in them.” (At-Tawbah 36)'
 };
 const AR={
  title:'المناسبات الهجرية',desc:'مناسبات السنة الهجرية، وفاضل كام يوم عليها، وفضل كل واحدة من القرآن والسنة الصحيحة.',
  note:'التواريخ محسوبة بتقويم أم القرى من المتصفح نفسه. والتاريخ الفعلي بيختلف بحسب رؤية الهلال في كل بلد، فيوم فوق أو تحت حاجة طبيعية.',
  today:'النهارده',days:n=>n===0?'النهارده':n===1?'بكرة':`باقي ${N(n)} يوم`,
  haram:'الأشهر الحرم',haramNote:'ربنا حرّم أربعة شهور: ذو القعدة وذو الحجة ومحرم ورجب. والظلم فيهم أشد، والصيام والعمل الصالح فيهم مطلوب.',
  haramNow:'إحنا في',haramNot:'إحنا مش في شهر حرام دلوقتي. اللي جاي',
  quran:'«إِنَّ عِدَّةَ الشُّهُورِ عِندَ اللَّهِ اثْنَا عَشَرَ شَهْرًا... فَلَا تَظْلِمُوا فِيهِنَّ أَنفُسَكُمْ» (التوبة ٣٦)'
 };
 const T=()=>isEN()?EN:AR;
 function page(){
  const t=T(), en=isEN();
  const today=parts(new Date());
  const rows=OCC.map(o=>{const n=nextFor(o.m,o.d);return {o,n}}).filter(x=>x.n).sort((a,b)=>a.n.days-b.n.days);
  const gfmt=d=>new Intl.DateTimeFormat(en?'en-GB':'ar-EG',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(d);
  const haram=HARAM.find(h=>h.m===today.m);
  const nextHaram=(()=>{let best=null;for(const h of HARAM){const n=nextFor(h.m,1);if(n&&(!best||n.days<best.n.days))best={h,n}}return best})();
  return narrow(`${subhead('star',t.title,t.desc,'gold')}
  <article class="card"><p class="smallnote">${esc(t.note)}</p></article>
  <article class="card hg-haram">
   <div class="row"><h2>${esc(t.haram)}</h2><span class="smallnote">${esc(HARAM.map(h=>en?h.en:h.ar).join(' · '))}</span></div>
   <p class="smallnote">${esc(t.haramNote)}</p>
   <p class="hg-now">${haram?`${esc(t.haramNow)} <b>${esc(en?haram.en:haram.ar)}</b>`:`${esc(t.haramNot)} <b>${esc(en?nextHaram.h.en:nextHaram.h.ar)}</b> · ${esc(t.days(nextHaram.n.days))}`}</p>
   <p class="quote hg-q">${esc(t.quran)}</p>
  </article>
  <div class="stack">
  ${rows.map(({o,n})=>`<article class="card hg-card">
   <div class="row"><h2>${esc(en?o.en:o.ar)}</h2><span class="hg-days">${esc(t.days(n.days))}</span></div>
   <p class="smallnote">${esc(en?o.enDate:o.arDate)} · ${esc(gfmt(n.date))}${en?'':` · ${N(n.hijri.y)}هـ`}</p>
   <p>${esc(en?o.enV:o.arV)}</p>
   <p class="rule-ref">${esc(en?o.enR:o.arR)}</p>
  </article>`).join('')}
  </div>`);
 }
 return {page};
}
