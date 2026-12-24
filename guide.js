// دليل البداية: كارت بيظهر أول مرة يفتح فيها حد التطبيق، وصفحة كاملة في المزيد.
const KEY='guide.seen';
export function guideUI({icon,subhead,narrow,esc,pill,st,say,isEN}){
 const EN={
  title:'Start here',desc:'Six short lines that walk you through Athar, then use it however you like.',
  cardTitle:'New to Athar?',cardLine:'Six short lines and you will know where everything is.',cardCta:'Show me around',cardSkip:'No thanks',
  steps:[
   {t:'Prayer times and adhan',d:'Times are computed for your own place. Choose the adhan voice from the prayer times page, and the adhan plays inside the app.',link:'#prayer',label:'Prayer times'},
   {t:'The Quran',d:'Open any surah, change the text size, and drop a bookmark where you stopped. There is also a search inside the Quran.',link:'#quran',label:'Open the Quran'},
   {t:'Dhikr',d:'Morning, evening and sleep dhikr, and every one of them with its source.',link:'#dhikr',label:'Dhikr'},
   {t:'The khatma',d:'Thirty juz shared between everyone: claim one, read it, mark it done. And a dua for finishing.',link:'#khatma',label:'The khatma'},
   {t:'The library',d:'Tafsir, hadith, seerah and creed, with whole books inside the app, and the fasting rules and the daily hadith.',link:'#library',label:'The library'},
   {t:'Reminders',d:'Today’s reminders, quiet on-screen cards, quiet hours, and a reminder before iftar. All of it saved on your device.',link:'#reminders',label:'Reminders'}
  ],
  foot:'No account and no sign-up. Everything you mark stays on your device. And you can install the app on your phone from the download page.',
  install:'Install the app',more:'All sections',done:'Got it',
  saved:'This card will not show again once you close it.'
 };
 const AR={
  title:'ابدأ من هنا',desc:'ستة سطور قصيرة تعرّفك على أثر، وبعدها استخدمه زي ما تحب.',
  cardTitle:'أول مرة في أثر؟',cardLine:'ستة سطور وتعرف مكان كل حاجة.',cardCta:'عرّفني',cardSkip:'لا شكرًا',
  steps:[
   {t:'المواقيت والأذان',d:'المواقيت محسوبة على مكانك انت. وتقدر تختار صوت الأذان من صفحة المواقيت، والأذان بيشتغل جوّه التطبيق.',link:'#prayer',label:'المواقيت'},
   {t:'القرآن',d:'افتح أي سورة، وكبّر الخط، وحطّ علامة تقف عندها. وفيه بحث في القرآن.',link:'#quran',label:'افتح القرآن'},
   {t:'الأذكار',d:'أذكار الصباح والمساء والنوم، وكل ذكر معاه دليله.',link:'#dhikr',label:'الأذكار'},
   {t:'الختمة',d:'٣٠ جزء بينا كلنا: احجز جزء، اقراه، وعلّمه لما تخلص. وفيه دعاء الختم.',link:'#khatma',label:'الختمة'},
   {t:'المكتبة',d:'تفسير وحديث وسيرة وعقيدة، وكتب كاملة جوّه التطبيق، وأحكام الصيام وحديث اليوم.',link:'#library',label:'المكتبة'},
   {t:'التنبيهات',d:'تنبيهات اليوم، والذكر الهادي على الشاشة، وساعات الهدوء، وتنبيه قبل الإفطار. وكله بيتحفظ على جهازك.',link:'#reminders',label:'التنبيهات'}
  ],
  foot:'مفيش حساب ولا تسجيل، وكل حاجة بتعلّمها بتفضل على جهازك. وتقدر تثبّت التطبيق على تليفونك من صفحة التنزيل.',
  install:'ثبّت التطبيق',more:'كل الأقسام',done:'تمام',
  saved:'الكارت ده مش هيظهر تاني بعد ما تقفله.'
 };
 const T=()=>isEN()?EN:AR;
 const seen=()=>st.get(KEY,false)===true;
 function card(){
  if(seen())return '';
  const t=T();
  return `<article class="card guide-card" id="guide-card">
   <div class="row"><h2>${esc(t.cardTitle)}</h2>${icon('star','chev')}</div>
   <p class="smallnote">${esc(t.cardLine)}</p>
   <div class="tools"><button type="button" class="pill primary" data-guide-open>${esc(t.cardCta)}</button><button type="button" class="pill" data-guide-skip>${esc(t.cardSkip)}</button></div>
  </article>`;
 }
 function page(){
  const t=T();
  return narrow(`${subhead('info',t.title,t.desc,'gold')}
  <div class="stack guide-steps">
   ${t.steps.map((s,i)=>`<article class="card guide-step"><div class="guide-num">${i+1}</div><div><h2>${esc(s.t)}</h2><p class="smallnote">${esc(s.d)}</p>${pill(s.link,s.label,'soft')}</div></article>`).join('')}
  </div>
  <article class="card"><p class="smallnote">${esc(t.foot)}</p><div class="tools">${pill('#offline',t.install)}${pill('#more',t.more)}</div></article>`);
 }
 function click(b){
  if(b.hasAttribute('data-guide-open')){st.set(KEY,true);location.hash='#guide';return true}
  if(b.hasAttribute('data-guide-skip')||b.hasAttribute('data-guide-done')){st.set(KEY,true);say(T().saved);if(location.hash.startsWith('#guide'))location.hash='#home';else{const el=document.getElementById('guide-card');if(el)el.remove()}return true}
  return false;
 }
 return {card,page,click};
}
