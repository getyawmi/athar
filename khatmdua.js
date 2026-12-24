// دعاء ختم القرآن: أدعية من القرآن والسنة الصحيحة تناسب المقام، مع بيان إنه مفيش دعاء مخصوص ثابت.
export function khatmDuaUI({icon,subhead,narrow,esc,isEN}){
 const EN={
  title:'Dua at the end of the Quran',desc:'Duas from the Quran and the authentic Sunnah that suit the moment you finish.',
  note:'The Prophet ﷺ did not leave one fixed dua for finishing the Quran, and the early Muslims used to gather and make dua when they completed it. What is below is not a set ritual: it is a choice of authentic duas that suit the moment, and you may add your own.',
  quran:'From the Quran',sunnah:'From the Sunnah',saved:'Nothing here is saved or counted; it is just for reading.',
  list:[
   {text:'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً إِنَّكَ أَنتَ الْوَهَّابُ',ref:'Al-Imran 8',href:'https://quran.com/3/8',mean:'Our Lord, do not let our hearts deviate after You have guided us, and grant us mercy from Yourself; You are the Giver.'},
   {text:'رَبَّنَا آتِنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا',ref:'Al-Kahf 10',href:'https://quran.com/18/10',mean:'Our Lord, give us mercy from Yourself and prepare for us a right course in our affair.'},
   {text:'وَقُل رَّبِّ زِدْنِي عِلْمًا',ref:'Ta-Ha 114',href:'https://quran.com/20/114',mean:'And say: My Lord, increase me in knowledge.'},
   {text:'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',ref:'Sunan Ibn Majah 925 — sahih',href:'https://sunnah.com/ibnmajah:925',mean:'O Allah, I ask You for knowledge that benefits, good provision, and accepted deeds.'},
   {text:'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عِلْمٍ لَا يَنْفَعُ، وَمِنْ قَلْبٍ لَا يَخْشَعُ، وَمِنْ نَفْسٍ لَا تَشْبَعُ، وَمِنْ دَعْوَةٍ لَا يُسْتَجَابُ لَهَا',ref:'Sahih Muslim 2722',href:'https://sunnah.com/muslim:2722',mean:'O Allah, I seek refuge in You from knowledge that does not benefit, a heart that is not humble, a soul that is never satisfied, and a supplication that is not answered.'}
  ]
 };
 const AR={
  title:'دعاء ختم القرآن',desc:'أدعية من القرآن والسنة الصحيحة تناسب اللحظة اللي بتخلص فيها المصحف.',
  note:'النبي ﷺ ما تركش دعاءً واحدًا مخصوصًا لختم القرآن، والسلف كانوا بيجتمعوا ويدعوا عند الختم. واللي تحت مش ورد لازم يتقال: دي أدعية ثابتة تناسب المقام، وتقدر تضيف عليها بدعائك.',
  quran:'من القرآن',sunnah:'من السنة',saved:'مفيش حاجة هنا بتتحفظ ولا بتتعدّ، دي للقراءة بس.',
  list:[
   {text:'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً إِنَّكَ أَنتَ الْوَهَّابُ',ref:'آل عمران ٨',href:'https://quran.com/3/8',mean:''},
   {text:'رَبَّنَا آتِنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا',ref:'الكهف ١٠',href:'https://quran.com/18/10',mean:''},
   {text:'وَقُل رَّبِّ زِدْنِي عِلْمًا',ref:'طه ١١٤',href:'https://quran.com/20/114',mean:''},
   {text:'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',ref:'سنن ابن ماجه ٩٢٥، صحّحه الألباني',href:'https://sunnah.com/ibnmajah:925',mean:''},
   {text:'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عِلْمٍ لَا يَنْفَعُ، وَمِنْ قَلْبٍ لَا يَخْشَعُ، وَمِنْ نَفْسٍ لَا تَشْبَعُ، وَمِنْ دَعْوَةٍ لَا يُسْتَجَابُ لَهَا',ref:'صحيح مسلم ٢٧٢٢',href:'https://sunnah.com/muslim:2722',mean:''}
  ]
 };
 const T=()=>isEN()?EN:AR;
 function page(){
  const t=T(), en=isEN();
  const quran=t.list.filter(x=>x.href.includes('quran.com'));
  const sunnah=t.list.filter(x=>x.href.includes('sunnah.com'));
  const item=x=>`<div class="kd-item"><p class="quote">«${esc(x.text)}»</p>${x.mean?`<p class="kd-mean">${esc(x.mean)}</p>`:''}<p class="rule-ref"><a href="${x.href}" target="_blank" rel="noopener">${esc(x.ref)}</a></p></div>`;
  return narrow(`${subhead('book',t.title,t.desc,'green')}
  <article class="card"><p class="smallnote">${t.note}</p></article>
  <article class="card"><h2>${t.quran}</h2><div class="kd-list">${quran.map(item).join('')}</div></article>
  <article class="card"><h2>${t.sunnah}</h2><div class="kd-list">${sunnah.map(item).join('')}</div></article>
  <article class="card"><p class="smallnote">${t.saved}</p></article>`);
 }
 return {page};
}
