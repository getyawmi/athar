// أحكام التجويد: ملخّص لأشهر الأحكام في رواية حفص عن عاصم، بأمثلة من القرآن.
// مفيش تلوين للنص القرآني في الإصدار ده: مفيش نسخة مرخّصة موثوقة من نص ملوّن بأحكام التجويد.
export function tajweedUI({icon,subhead,narrow,esc,isEN}){
 const EN={
  title:'Tajweed rules',desc:'The best-known rules of recitation in the riwayah of Hafs, each with a Quranic example.',
  intro:'A summary, not a substitute for a teacher: recitation is learned by hearing and repeating. The examples are words, and the surah reference is given so you can hear them in the Quran.',
  note:'The colour-coded tajweed mushaf is not in this build: we could not find a properly licensed, reliable tajweed-annotated Quran text, and marking up the words of Allah ourselves is not something we will guess at. What is here is the rules page alone.',
  learn:'Learn more',
  rules:[
   {t:'Ghunnah',d:'A nasal sound held for two counts, on a doubled nun or meem.',ex:'إِنَّ',ref:'Al-Baqarah 4'},
   {t:'Izhar (clear)',d:'A silent nun or tanween followed by a throat letter (ء ه ع ح غ خ) is pronounced clearly.',ex:'مَنْ آمَنَ',ref:'Al-Baqarah 13'},
   {t:'Idgham (merging)',d:'A silent nun or tanween followed by one of (ي ر م ل و ن) merges into it.',ex:'مِنْ رَبِّهِمْ',ref:'Al-Baqarah 5'},
   {t:'Iqlab (turning)',d:'A silent nun followed by ba turns into a meem with ghunnah.',ex:'مِنْ بَعْدِ',ref:'Al-Baqarah 27'},
   {t:'Ikhfa (hiding)',d:'A silent nun or tanween followed by any of the remaining fifteen letters is hidden with ghunnah.',ex:'أَنْفُسَهُمْ',ref:'Al-Baqarah 9'},
   {t:'Qalqalah',d:'A bounce on the letters (ق ط ب ج د) when they carry sukun, stronger at a stop.',ex:'أَحَدْ',ref:'Al-Ikhlas 1'},
   {t:'Natural madd',d:'Two counts on a long vowel with no hamzah or sukun after it.',ex:'قَالَ',ref:'Al-Baqarah 30'},
   {t:'Connected madd',d:'Four to five counts when the long vowel and the hamzah are in the same word.',ex:'جَاءَ',ref:'Al-Baqarah 258'},
   {t:'Separated madd',d:'Four to five counts when the long vowel ends a word and the hamzah starts the next.',ex:'مَا أَنْزَلَ',ref:'Al-Baqarah 4'},
   {t:'The lam of “al-”',d:'A sun letter merges the lam (الشَّمْس), a moon letter keeps it clear (الْقَمَر).',ex:'الشَّمْس · الْقَمَر',ref:'Ash-Shams 1 · Al-Qamar 1'}
  ]
 };
 const AR={
  title:'أحكام التجويد',desc:'أشهر أحكام التلاوة في رواية حفص عن عاصم، وكل حكم معاه مثال من القرآن.',
  intro:'دي خلاصة مش بديل عن معلّم: التجويد بيتعلّم بالسماع والتلقين. والأمثلة كلمات، ومكتوب جنبها السورة والآية عشان تسمعها في المصحف.',
  note:'المصحف الملوّن بأحكام التجويد مش في الإصدار ده: ما لقيناش نص قرآني ملوّن بالتجويد بترخيص سليم وموثوق، وإننا نعلّم أحكام على كلام الله بالتخمين مش هنعمله. اللي هنا صفحة الأحكام لوحدها.',
  learn:'اقرا السورة',
  rules:[
   {t:'الغنّة',d:'صوت في الأنف بيتشدّ حركتين، في النون والميم المشددتين.',ex:'إِنَّ',ref:'البقرة ٤'},
   {t:'الإظهار الحلقي',d:'لو جاء بعد النون الساكنة أو التنوين حرف من حروف الحلق (ء هـ ع ح غ خ) بتنطق النون واضحة.',ex:'مَنْ آمَنَ',ref:'البقرة ١٣'},
   {t:'الإدغام',d:'لو جاء بعد النون الساكنة أو التنوين حرف من (ي ر م ل و ن) بتدخل النون فيه.',ex:'مِنْ رَبِّهِمْ',ref:'البقرة ٥'},
   {t:'الإقلاب',d:'لو جاء بعد النون الساكنة باء بتتحول ميم مخفاة مع غنّة.',ex:'مِنْ بَعْدِ',ref:'البقرة ٢٧'},
   {t:'الإخفاء',d:'لو جاء بعد النون الساكنة أو التنوين أي حرف من الخمسة عشر الباقية بتتخفى النون مع غنّة.',ex:'أَنْفُسَهُمْ',ref:'البقرة ٩'},
   {t:'القلقلة',d:'اهتزاز في الحرف لما يكون ساكنًا، وحروفه (ق ط ب ج د)، وبتقوى في الوقف.',ex:'أَحَدْ',ref:'الإخلاص ١'},
   {t:'المد الطبيعي',d:'حركتان، لما يكون حرف المد مش بعده همزة ولا سكون.',ex:'قَالَ',ref:'البقرة ٣٠'},
   {t:'المد المتصل',d:'٤ لـ٥ حركات، لما يكون حرف المد والهمزة في نفس الكلمة.',ex:'جَاءَ',ref:'البقرة ٢٥٨'},
   {t:'المد المنفصل',d:'٤ لـ٥ حركات، لما يكون حرف المد في آخر كلمة والهمزة في أول اللي بعدها.',ex:'مَا أَنْزَلَ',ref:'البقرة ٤'},
   {t:'لام التعريف',d:'الحرف الشمسي بيدخل فيه اللام (الشَّمْس)، والقمري بتظهر فيه اللام (الْقَمَر).',ex:'الشَّمْس · الْقَمَر',ref:'الشمس ١ · القمر ١'}
  ]
 };
 const T=()=>isEN()?EN:AR;
 function page(){
  const t=T();
  return narrow(`${subhead('book',t.title,t.desc,'lilac')}
  <article class="card"><p class="smallnote">${esc(t.intro)}</p></article>
  <div class="stack tj-list">
   ${t.rules.map((r,i)=>`<article class="card tj-rule"><div class="row"><h2>${esc(r.t)}</h2><span class="tj-num">${isEN()?i+1:['١','٢','٣','٤','٥','٦','٧','٨','٩','١٠'][i]}</span></div>
    <p class="smallnote">${esc(r.d)}</p>
    <p class="quote tj-ex">«${esc(r.ex)}»</p>
    <p class="rule-ref">${esc(r.ref)}</p></article>`).join('')}
  </div>
  <article class="card"><p class="smallnote">${esc(t.note)}</p></article>`);
 }
 return {page};
}
