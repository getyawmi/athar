// واجهة إنجليزية لأثر: قاموس نصوص + تمريرة على الصفحة بعد كل رسم.
// القاموس بيترجم نص الواجهة بس. النص القرآني والكتب والأذكار بتفضل عربي،
// والأقسام اللي لسه مش إنجليزي بيظهر عليها تنبيه واضح.
const KEY='lang';
export const EN_ONLY_BANNER='This section is available in Arabic only for now.';
const AR_ONLY=new Set(['library','kids','prophets','dhikr','duas','sunnah','names','journey','impact','friday','ruqyah','baqarah','gallery','fasting','daily']);
let L='ar';
const D={
// القايمة السفلية والهيدر
'الرئيسية':'Home','القرآن':'Quran','الصيام':'Fasting','زكاة الفطر':'Zakat al-Fitr','حاسبة زكاة الفطر':'Zakat al-Fitr calculator','ليلة القدر':'Laylat al-Qadr','الصلوات الخمس':'The five prayers','دعاء ختم القرآن':'Dua at the end of the Quran','ابدأ من هنا':'Start here','المناسبات الهجرية':'Hijri occasions','عاشوراء وعرفة والأشهر الحرم':'Ashura, Arafah and the sacred months','دليل قصير لأول مرة':'A short first-time guide','أدعية الختم من القرآن والسنة':'Duas for finishing, from the Quran and Sunnah','علامة لكل صلاة في اليوم':'A tick for each prayer of the day','علاماتها ودعاؤها وخطة العشر الأواخر':'Its signs, its dua, and a plan for the last ten nights','الأذكار':'Dhikr','المزيد':'More','أحكام التجويد':'Tajweed rules','أشهر الأحكام بأمثلتها من القرآن':'The best-known rules, with Quranic examples','التجويد':'Tajweed',
'أثر':'Athar','رفيقك في الشهر الكريم':'Your companion in the blessed month',
'تفعيل الوضع الليلي':'Switch to dark mode','تفعيل الوضع النهاري':'Switch to light mode',
'ثبّت التطبيق':'Get the app','سياسة الخصوصية':'Privacy policy',
'القرآن والذكر':'Quran and dhikr','العبادة والمواقيت':'Worship and times','المواسم':'Seasons and occasions','المناسبات':'Hijri occasions','المكتبة':'Library','التطبيق':'The app',
'الختمة':'Khatma','الحفظ':'Memorisation','دعاء الختم':'Closing dua','البقرة':'Al-Baqarah','الأسماء':'The names','الرقية':'Ruqyah','السبحة':'Tasbih','الأدعية':'Duas',
'المواقيت':'Prayer times','الصلوات':'Prayers','الصيام':'Fasting','الزكاة':'Zakat','القبلة':'Qibla','التنبيهات':'Reminders','الصوت':'Voice',
'القدر':'Al-Qadr','الجمعة':'Friday','الرحلة':'Journey','السنة':'Sunnah','الأطفال':'Children','الصور':'Images',
'التنزيل':'Download','الدليل':'Guide','عن أثر':'About Athar',
// أزرار عامة
'إغلاق':'Close','رجوع':'Back','تم':'Done','تمت':'Done','إيقاف':'Stop','محفوظ':'Saved','غير محفوظ':'Not saved',
'الفهرس':'Contents','كل الأقسام':'All sections','الآن':'Now','فصل':'Chapter','محلية':'Local','على الجهاز':'On this device',
'الآية السابقة':'Previous verse','الآية التالية':'Next verse','ابدأ القراءة':'Start reading','اقرأ':'Read',
'تصغير الخط':'Smaller text','تكبير':'Bigger','المصدر:':'Source:','ال':'-',
'رجّعها مفتوحة':'Open it again','تعديل':'Edit','خلّصت':'Done','خلصت':'Done',
'المشاركة بتفتح تطبيقات جهازك، ولو مش متاحة بتلاقي نسخ اللينك وواتساب وتيليجرام.':'Sharing opens your apps; if none is available you can copy the link or use WhatsApp or Telegram.',
// المزيد
'كل أقسام أثر في مكان واحد.':'Every part of Athar in one place.',
'الختمة':'Khatma','٣٠ جزء بينا كلنا':'30 juz together','الصيام':'Fasting','سجلّ الصيام والقضاء':'Fasting and make-up log',
'القبلة':'Qibla','اتجاه الكعبة من مكانك':'The Kaaba direction from where you are',
'التنزيل ودون إنترنت':'Download and offline','تثبيت التطبيق وتنزيل الصوت':'Install the app and download audio',
'رحلة رمضان':'Ramadan journey','٣٠ يوم من الخير':'30 days of good',
'المواقيت':'Prayer times','مواقيت الصلاة والأذان':'Prayer times and adhan',
'المكتبة':'Library','تفسير وحديث وسيرة وعقيدة':'Tafsir, hadith, seerah and creed',
'السبحة':'Tasbih','عدّاد الذكر':'Dhikr counter','الأدعية':'Duas','من القرآن والسنة':'From the Quran and Sunnah',
'يوم الجمعة':'Friday','الصلاة على النبي والكهف':'Salawat and al-Kahf',
'الرقية الشرعية':'Ruqyah','آيات وأدعية الشفاء':'Verses and duas for healing',
'ورد البقرة':'Al-Baqarah wird','٨ أوراد على ٨ أيام':'8 portions over 8 days',
'التنبيهات الصوتية':'Voice alerts','صوت للتنبيهات وذكر على الشاشة':'Sound for alerts and on-screen dhikr',
'السنة':'Sunnah','أحاديث مختارة':'Selected hadiths','أحاديث مختارة في الأخلاق والمعاملات، وكل حديث معاه شرح مبسط.':'Selected hadiths on character and dealings, each with a simple explanation.',
'للأطفال':'For children','قصص الصحابة وحكايات الطبيعة':'Companions and nature stories',
'صور تشاركها':'Shareable images','أحاديث وآيات للتحميل والمشاركة':'Hadiths and verses to download and share',
'أسماء الله الحسنى':'Names of Allah','الأسماء ومعانيها وأدلتها':'The names, their meanings and proofs',
'التنبيهات':'Reminders','تنبيهات اليوم':'Today’s reminders','عن أثر':'About Athar','كل الأقسام':'All sections',
'حفظ السور':'Surah memorisation','اختار سورة وامتحن حفظك':'Pick a surah and test yourself',
'عن المصادر وحفظ البيانات والعمل دون إنترنت.':'Sources, saved data and working offline.',
// المواقيت
'مواقيت الصلاة':'Prayer times','الفجر':'Fajr','الشروق':'Sunrise','الظهر':'Dhuhr','العصر':'Asr','المغرب':'Maghrib','العشاء':'Isha',
'الطريقة':'Method','المكان':'Location','موقعي الحالي':'My current location','تم تغيير المكان.':'Location changed.',
'تم تغيير طريقة الحساب.':'Calculation method changed.','جارٍ تحديد موقعك…':'Finding your location…',
'لم نتمكن من تحديد الموقع. اختاري مدينة من الأزرار.':'We could not find your location. Pick a city from the list.',
'لم نتمكن من تحديد الموقع. يمكنك اختيار مدينة من القائمة.':'We could not find your location. Pick a city from the list.',
'المتصفح لا يدعم تحديد الموقع.':'This browser does not support location.',
'محسوبة فلكيًا على جهازك بحسب موقعك، ومعها الطريقة والمكان حتى تراجعها.':'Calculated on your device from your location; the method and place are shown so you can check them.',
'الطريقة المتبعة في مصر والسودان وليبيا.':'The method used in Egypt, Sudan and Libya.',
'الهيئة المصرية العامة للمساحة':'Egyptian General Authority of Survey',
'رابطة العالم الإسلامي':'Muslim World League','جامعة العلوم الإسلامية بكراتشي':'University of Islamic Sciences, Karachi',
'الجمعية الإسلامية لأمريكا الشمالية':'Islamic Society of North America',
'تستخدم في أمريكا الشمالية.':'Used in North America.',
'تستخدم في أوروبا وأمريكا الجنوبية وأجزاء من أفريقيا.':'Used in Europe, South America and parts of Africa.',
'تستخدم في باكستان والهند وبنجلاديش وأفغانستان.':'Used in Pakistan, India, Bangladesh and Afghanistan.',
'رئاسة الشؤون الدينية التركية (ديانت)':'Presidency of Religious Affairs, Turkey (Diyanet)',
'الطريقة اللي بتستعملها ديانت في تركيا وأوروبا.':'The method used by Diyanet in Turkey and Europe.',
'الطريقة المعتمدة في الإمارات.':'The method adopted in the UAE.',
'الجمعية الإسلامية للبوشناق في ألمانيا (IGBD)':'Islamic Community of Bosniaks in Germany (IGBD)',
'الجمعية الإسلامية للبوشناق في ألمانيا، وبتنشر تقويمها السنوي لكل مدينة.':'The Islamic Community of Bosniaks in Germany, which publishes a yearly calendar for each city.',
'تقدير لخطوط العرض العالية حسب رئاسة الشؤون الدينية التركية (قرار هيئة الشؤون الدينية العليا رقم ٦١ لسنة ٢٠٠٩)':'High-latitude estimate following Turkey’s Diyanet (High Council of Religious Affairs decision no. 61 of 2009)',
'خطوط العرض العالية · اضغطي للتفاصيل':'High latitudes · tap for details',
'خدمة مواقيت مستقلة':'Independent prayer-time service',
'العشاء بعد المغرب بتسعين دقيقة.':'Isha is 90 minutes after Maghrib.',
'والعشاء بعد المغرب ٩٠ دقيقة':'Isha 90 minutes after Maghrib','وزاوية العشاء':'Isha angle',
'تشغيل الأذان':'Play adhan','إيقاف الأذان':'Stop adhan','جارٍ تشغيل الأذان.':'Playing the adhan…',
'تعذّر تشغيل الأذان.':'Could not play the adhan.','تعذّر تشغيل الأذان. تأكد من الاتصال بالإنترنت.':'Could not play the adhan. Check your connection.',
'تم إيقاف الأذان.':'Adhan stopped.','المتصفح منع التشغيل التلقائي. اضغط تشغيل الأذان.':'The browser blocked autoplay. Tap play adhan.',
'المتصفح منع التشغيل. جرّب من صفحة المواقيت.':'The browser blocked playback. Try from the prayer times page.',
'المتصفح منع التشغيل. دوسي على الزرار تاني.':'The browser blocked playback. Tap the button again.',
'التلاوة:':'Recitation:','تشغيل أو إيقاف التلاوة':'Play or stop recitation','الصوت مفعّل.':'Sound is on.',
'الأذان شغّال دلوقتي.':'The adhan is playing now.','تم إيقاف الصوت.':'Sound stopped.',
'اقتربت صلاة …':'A prayer is approaching…','الدعاء بعد الأذان':'Dua after the adhan',
'بصوت الشيخ سليمان الشويهي بعد ما الأذان يخلص.':'In the voice of Sheikh Sulaiman al-Shuwaish after the adhan.',
// القبلة
'اتجاه الكعبة':'Kaaba direction','اتجاه الكعبة من مكانك، بالدرجات، وبالبوصلة لو الموبايل فيها حساس اتجاه.':'The Kaaba direction from your place, in degrees, with a compass if your phone has a heading sensor.',
'البوصلة شغالة، والسهم بيدور مع الموبايل.':'The compass is live; the arrow turns with your phone.',
'البوصلة متوقفة. لو المتصفح مش بيسمح بالحساس، استخدمي الرقم فوق مع بوصلة عادية: خلي الشمال قصادك، ولفّي':'The compass is not available. If the browser blocks the sensor, use the number above with an ordinary compass: face north and turn',
'° ناحية اليمين.':'° to the right.','المتصفح رفض إذن البوصلة.':'The browser refused the compass permission.',
'المتصفح مش بيبعت حساس الاتجاه. استخدمي الرقم مع بوصلة عادية.':'This browser does not send heading data. Use the number with an ordinary compass.',
'تعذّر تشغيل البوصلة في هذا المتصفح.':'The compass could not start in this browser.',
'المتصفح ما بيدعمش الإذن ده.':'This browser does not support that permission.',
'ما قدرناش نطلب الإذن.':'We could not request permission.',
// السبحة
'اختر الذكر':'Choose the dhikr','اختر الذكر اللي بتعدّه، وكل ذكر بيحفظ عدّه لوحده على جهازك.':'Pick the dhikr you are counting; each one keeps its own count on your device.',
'عدد الذكر':'Count','عدّاد الذكر':'Dhikr counter','إعادة العدّ':'Reset the count','تم تصفير العدّ.':'Count reset.',
'سبحان الله':'SubhanAllah','الحمد لله':'Alhamdulillah','لا إله إلا الله':'La ilaha illa Allah','الله أكبر':'Allahu akbar',
'أستغفر الله':'Astaghfirullah','سبحان الله وبحمده':'SubhanAllah wa bihamdih','لا حول ولا قوة إلا بالله':'La hawla wa la quwwata illa billah',
'تمت':'Done','كل الأذكار':'All dhikr',
// التنبيهات
'تنبيهات اليوم':'Today’s reminders','خمس تنبيهات في أوقات محددة، والتطبيق مفتوح أو مقفول.':'Five reminders at set times, with the app open or closed.',
'ذكر في نص اليوم':'Dhikr mid-day','دقيقة ذكر في نص اليوم.':'A minute of dhikr mid-day.',
'الصلاة على النبي ﷺ كل ٣ ساعات':'Salawat every 3 hours','الصلاة على النبي ﷺ':'Salawat on the Prophet ﷺ',
'هل صليت على النبي اليوم؟':'Have you sent salawat today?','حان موعد أذكار الصباح':'Time for the morning dhikr',
'حان موعد أذكار المساء':'Time for the evening dhikr','أذكار الصباح جاهزة، ابدأ بيها يومك.':'The morning dhikr is ready; start your day with it.',
'أذكار المساء جاهزة.':'The evening dhikr is ready.','تنبيهات صوتية جاهزة، وذكر بيظهر على الشاشة، كله بيشتغل والتطبيق مفتوح.':'Voice reminders and on-screen dhikr work while the app is open.',
'إغلاق التنبيه':'Dismiss','اسمح بإشعارات الهاتف':'Allow phone notifications','إشعارات الهاتف مفعّلة على المتصفح ده.':'Phone notifications are enabled in this browser.',
'إشعارات الهاتف مرفوضة من إعدادات المتصفح. تقدر تسمح بيها من إعدادات الموقع.':'Phone notifications are blocked in the browser settings. You can allow them from the site settings.',
'المتصفح ده ما بيدعمش إشعارات الهاتف. التنبيه هيظهر جوّه التطبيق بس.':'This browser does not support phone notifications. Reminders will show inside the app only.',
'المتصفح ده ما بيدعمش إشعارات الهاتف. التنبيهات بتظهر جوّه التطبيق بس.':'This browser does not support phone notifications. Reminders will show inside the app only.',
'بنتحقق من حالة الإشعارات…':'Checking notification status…','اتفعّلت الإشعارات.':'Notifications are on.',
'ما قدرناش نفعّل الإشعارات.':'We could not turn notifications on.','المتصفح ما قدرش يبعت الإشعار.':'The browser could not send the notification.',
'الإشعارات مرفوضة من إعدادات المتصفح.':'Notifications are blocked in the browser settings.',
'فعّلي الإشعارات لأثر من الإعدادات.':'Allow notifications for Athar from settings.',
'اسمحي لأثر بالمنبهات الدقيقة من الإعدادات.':'Allow precise alarms for Athar from settings.',
'لو الإشعار ده وصلك، يبقى الإشعارات شغالة على الجهاز.':'If you got this notification, notifications work on your device.',
'تجربة من أثر':'Test from Athar','بعتناه، شوف الشاشة.':'Sent; check your screen.',
'انتهت المهلة':'Timed out','رد غير مفهوم':'Unexpected response','كارت صغير يختفي لوحده بعد ٢٠ ثانية.':'A small card that disappears on its own after 20 seconds.',
// القرآن والفهرس
'القرآن الكريم':'The Quran','المصحف كاملًا':'The full Quran',
'المصحف كاملًا بالرسم العثماني، مع علامة للعودة إلى موضع القراءة.':'The full Quran in the Uthmani script, with a bookmark to return to where you were.',
'بحث في القرآن':'Search the Quran','اكتب أي كلمة وتطلعلك كل الآيات اللي فيها':'Type any word and see every verse that contains it',
'ابحث في آيات القرآن':'Search the verses of the Quran','ابحث عن سورة بالاسم أو الرقم':'Search for a surah by name or number',
'اكتب كلمة أو أكتر، والبحث بيلاقيها في المصحف كله من غير تشكيل ولا همزات.':'Type one or more words; the search covers the whole Quran, ignoring diacritics and hamza forms.',
'اكتب كلمة… مثل: الصبر':'Type a word… e.g. patience','٦٢٣٦ آية جاهزة. اكتب أي كلمة أو جزء من آية.':'6,236 verses ready. Type any word or part of a verse.',
'محتاجة اتصال بالإنترنت أول مرة عشان البحث يحمّل نص المصحف. بعد كده بيشتغل بدون إنترنت.':'The first search needs a connection to load the text; after that it works offline.',
'مفيش نتايج':'No results','نتيجة':'result','نتائج':'results','صفحة':'page','صفحات':'pages',
'النص القرآني: مشروع تنزيل':'Quran text: Tanzil Project','النص: مشروع تنزيل':'Text: Tanzil Project',
'مصدر النص والرخصة: مشروع تنزيل':'Text source and licence: Tanzil Project','بيانات السور والأجزاء':'Surah and juz data',
'بيانات القرآن':'Quran data','النص الأصلي وإشعار حقوق النشر':'Original text and copyright notice',
'مشروع تنزيل':'Tanzil Project','التفسير محتاج اتصال بالإنترنت أول مرة.':'The tafsir needs a connection the first time.',
'التفسير: التفسير الميسر — صادر عن مجمع الملك فهد لطبع المصحف الشريف، عن طريق QuranEnc.com':'Tafsir: al-Tafsir al-Muyassar — King Fahd Complex for the Printing of the Holy Quran, via QuranEnc.com',
'معنى الآية':'Meaning of the verse','وصلت لآخر المصحف. تقبّل الله.':'You reached the end of the Quran. May Allah accept it.',
'تم حفظ علامة القراءة.':'Bookmark saved.','أزيلت علامة القراءة.':'Bookmark removed.','لم يتم حفظ العلامة في هذا المتصفح.':'The bookmark could not be saved in this browser.',
'آية اليوم':'Verse of the day','آية قصيرة تقراها وتفكّر فيها.':'A short verse to read and reflect on.',
'تعذّر تحميل آية اليوم. افتحي الصفحة مرة تانية.':'Could not load the verse of the day. Reload the page.',
'تعذّر فتح نص الآية الآن.':'Could not open the verse text now.',
'حديث اليوم':'Hadith of the day','سؤال بسيط قبل ما اليوم يكمل.':'A small question before the day ends.',
// الختمة
'٣٠ جزءًا نتقاسمها: كل جزء يستوعب ١٠ قرّاء، واللي حجز الجزء هو اللي يفتحه ويقراه.':'Thirty juz shared between us: each juz holds 10 readers, and whoever reserves a juz opens and reads it.',
'الجزء ده كمل، فيه ١٠ قرّاء.':'This juz is full with 10 readers.','الجزء ده مش معاك.':'This juz is not yours.',
'الجزء لوحده من أوله لآخره.':'The juz on its own, from start to end.','مكتمل':'Complete','اتوصّلت المجموعة.':'Group connected.',
'اكتب اسمك الأول.':'Write your first name.','من غير اسم':'Without a name','مثلًا: سارة':'For example: Sarah',
'مفيش اسم بالبحث ده.':'No name matches that search.','دوّر على اسم':'Search a name','اكتب اسمك الأول.':'Write your first name.',
'الرابط مش صحيح. لازم يبدأ بـ https:// وينتهي بـ /exec':'The link is not valid. It must start with https:// and end with /exec',
'الشبكة واقفة. هنحاول نكمّل أول ما ترجع.':'The network is down. We will continue when it is back.',
'مفيش كود متاح دلوقتي. اضغطي «اعرض الكود» تاني.':'No code available now. Tap “show the code” again.',
'مفيش كود متاح دلوقتي. جرّبي تفعيل الإشعارات تاني.':'No code available now. Try enabling notifications again.',
'انسخ الكود بيدك من الصندوق.':'Copy the code by hand from the box.',
'ما قدرناش ننسخ هنا. افتح «الكود على جيت هاب» وانسخه من هناك.':'We could not copy here. Open “the code on GitHub” and copy it there.',
// حفظ السور
'اختار سورة، خبّي الآيات، وامتحن نفسك آية آية.':'Pick a surah, hide the verses and test yourself verse by verse.',
'اختار سورة وامتحن حفظك':'Pick a surah and test yourself','من آية':'From verse','إلى آية':'To verse',
'اخفِ الكل':'Hide all','أظهر الكل':'Show all','أول كلمة كتلميح':'First word as a hint','اضغط لتكشف':'Tap to reveal',
'كمّل من حيث وقفت':'Continue where you left off','كل السور':'All surahs','اقرأ السورة':'Read the surah',
'اختبر حفظك':'Test your memory','خلصت السورة كلها. ربنا يثبّت اللي حفظته.':'You finished the surah. May Allah keep it firm.',
// التنزيل ودون إنترنت
'التنزيل ودون إنترنت':'Download and offline','ثبّت أثر على الشاشة، ونزّل اللي بيحتاج إنترنت قبل ما تقطع.':'Install Athar on your screen and download what needs a connection before you go offline.',
'المتصفح بيدعم التثبيت بزرار واحد.':'This browser supports one-tap install.','مثبَّت':'Installed',
'أثر مفتوح الآن كتطبيق مثبَّت على الشاشة.':'Athar is open as an installed app.',
'لو الزرار مش شغال عندك: من كروم اختاري «إضافة إلى الشاشة الرئيسية» من القائمة، ومن سفاري على الآيفون اضغطي زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».':'If the button does not work: in Chrome choose “Add to Home screen” from the menu; in Safari on iPhone tap Share, then “Add to Home Screen”.',
'لو ثبّتّي أثر على الشاشة الرئيسية، بيفتح على طول من غير المتصفح، وبيشتغل بدون إنترنت في الأقسام المحفوظة.':'Once installed, Athar opens straight from your home screen and works offline for the saved sections.',
'جارٍ التنزيل…':'Downloading…','تم التنزيل. الصوت شغال بدون إنترنت.':'Downloaded. The audio works offline.',
'تعذّر التنزيل.':'Download failed.','تعذّر إكمال التنزيل. جرّبي على اتصال أفضل.':'The download did not finish. Try on a better connection.',
'وقف التنزيل لأن التطبيق قفل. اضغطي «تنزيل» تكمّل من حيث وقفت.':'The download stopped because the app closed. Tap “download” to continue where it stopped.',
'جزء عمّ حجمه حوالي ٢٠ ميجابايت، والأذان حوالي ٨ ميجابايت. التنزيل على واي فاي أسرع.':'Juz Amma is about 20 MB and the adhan about 8 MB. Downloading on Wi-Fi is faster.',
'ميجابايت':'MB','كيلوبايت':'KB','تم مسح الملفات المحفوظة.':'Saved files cleared.',
'جارٍ تجهيز المحتوى للقراءة دون إنترنت…':'Preparing the content for offline reading…',
'تم الحفظ على هذا الجهاز. يمكنك الآن القراءة دون إنترنت.':'Saved on this device. You can read offline now.',
'لم يكتمل الحفظ دون إنترنت. أعد فتح الصفحة وأنت متصل أو جرّب متصفحًا يدعم هذه الميزة.':'The offline save did not finish. Reload while connected, or try a browser that supports it.',
'لا يوجد شيء محفوظ هنا.':'Nothing saved here yet.','تعذّر الاتصال':'Connection failed','تعذّر الحفظ':'Could not save',
// عن أثر
'المصادر وحفظ البيانات':'Sources and saved data','دون إنترنت':'Offline','المصادر':'Sources','الصور':'Images',
'علامة القراءة والتفضيلات':'Bookmarks and preferences',
// أخطاء عامة
'تعذّر فتح المحتوى الآن':'Could not open the content now',
'إذا كانت هذه زيارتك الأولى، اتصل بالإنترنت وحاول مرة أخرى.':'If this is your first visit, connect to the internet and try again.',
'المحاولة مرة أخرى':'Try again','لم يتم حفظ التفضيل في هذا المتصفح.':'The preference could not be saved in this browser.',
'ما قدرناش نحفظ الإعداد.':'We could not save the setting.','لم يتم الحفظ في هذا المتصفح.':'Not saved in this browser.',
'لم يتم حفظ اختيار الأذان في هذا المتصفح.':'The adhan choice could not be saved in this browser.',
'مفيش مدينة بالاسم ده. جرّبي اسم تاني، أو استخدمي موقعك الحالي.':'No city by that name. Try another name, or use your current location.',
'اكتبي اسم المدينة بالعربي أو بالإنجليزي، مثل برلين أو Berlin':'Type the city name in Arabic or English, e.g. Berlin',
'القاهرة، مصر':'Cairo, Egypt','مكة المكرمة':'Makkah','دبي':'Dubai','أم القرى (مكة المكرمة)':'Umm al-Qura (Makkah)',
// الأيام
'الأحد':'Sunday','أحد':'Sun','اثنين':'Mon','ثلاثاء':'Tue','أربعاء':'Wed','خميس':'Thu','جمعة':'Fri','سبت':'Sat',
'غدًا':'Tomorrow','آخر ٧ أيام':'Last 7 days','الشهر السابق':'Previous month','كل الأيام':'All days','التاريخ والساعة':'Date and time',
// الصيام
'صمت':'Fasted','أفطرت':'Broke the fast','تم تسجيل صيام اليوم.':'Today’s fast is recorded.','تم تسجيل الفطر اليوم.':'Today as not fasted is recorded.',
'تم مسح علامة اليوم.':'Today’s mark cleared.','ما ينفعش تعلّمي يوم لسه ما جاش.':'You cannot mark a day that has not come yet.',
'صفحة اليوم':'Today','سجلّك الشخصي: صمتِ النهارده ولا لأ، وعدد الأيام، واللي عليك من قضاء.':'Your log: whether you fasted today, the number of days, and what you owe in make-up fasts.',
'الصدق في الصيام':'Truthfulness while fasting','بركة السحور':'The blessing of suhoor','تعجيل الإفطار':'Breaking the fast early',
'عند الإفطار':'At iftar','+ يوم قضاء':'+ make-up day','− يوم':'− day',
// عام
'مفيش نتايج':'No results','تعذّر الاتصال':'Connection failed','جارٍ التنزيل…':'Downloading…',
'مفيش ملاحظات':'No notes','اتسجّلت الصدقة النهارده.':'Today’s charity is recorded.','اتشالت من النهارده.':'Removed from today.',
'أضف':'Add','بحث':'Search','عرض':'View','المزيد من':'More from'
};

// ===== دفعة تانية من النصوص =====
Object.assign(D,{
'رحلة رمضان · 30 يوم':'Ramadan journey · 30 days',
'مش مهم عملت إيه.. المهم سبت إيه وراك':'What matters is what you leave behind',
'ابدأ رحلة رمضان':'Start the Ramadan journey','ثبّت التطبيق على تليفونك':'Install Athar on your phone',
'التاريخ الهجري':'Hijri date','الصلاة القادمة':'Next prayer','تتغير كل يوم':'Changes every day','يتغيّر كل يوم':'Changes every day',
'شارك الصورة':'Share the image','اقرأ السورة':'Read the surah','شرح مبسط':'Simple explanation','باقي الأحاديث':'More hadiths',
'التاريخ الهجري محسوب على تقويم أم القرى داخل المتصفح، وقد يختلف يومًا عن تقويم بلدك.':'The Hijri date is computed in your browser from the Umm al-Qura calendar and may differ by a day from your country’s calendar.',
'رفيقك في رمضان':'Your companion in Ramadan','اختر ما تحب تبدأ بيه':'Pick where to start',
'صباح ومساء ونوم':'Morning, evening and sleep','تفسير وحديث وسيرة':'Tafsir, hadith and seerah',
'أحاديث وآيات وأذكار وأدعية':'Hadiths, verses, dhikr and duas','سؤال وورد اليوم':'Today’s question and wird',
'لحظة للسؤال، وقرآن ودعاء':'A moment for a question, Quran and dua','قصص الأنبياء':'Stories of the prophets',
'حكايات مصوّرة من القرآن للصغير والكبير':'Illustrated stories from the Quran for young and old','كل التنبيهات مقفولة':'All reminders are off',
// المواقيت
'مواقيت اليوم':'Today’s times','الإمساك (آخر وقت السحور)':'Imsak (last time for suhoor)',
'الإمساك احتياط، والفجر هو بداية الصيام. والوقت ده هو وقت الفجر نفسه، والاحتياط مسؤوليتك.':'Imsak is a precaution; the fast begins at Fajr. This time is Fajr itself, and the precaution is up to you.',
'المكان والطريقة':'Place and method','طريقة الحساب':'Calculation method','إعدادات متقدمة':'Advanced settings',
'دوّري على مدينتك':'Search your city','استخدم موقعي الحالي':'Use my current location',
'الطريقة المتبعة في مصر والسودان وليبيا. زاوية الفجر 19.5° وزاوية العشاء 17.5°.':'The method used in Egypt, Sudan and Libya. Fajr angle 19.5°, Isha angle 17.5°.',
'تعديل يدوي بالدقايق لكل صلاة: رقم بالسالب بيقدّم الوقت، وبالموجب بيأخّره. التعديل بيتحفظ على جهازك، ومسؤوليته عليك، والأرقام دي مش ناتجة عن طريقة حساب معتمدة.':'Manual adjustment in minutes for each prayer: a negative number makes the time earlier, a positive one later. The adjustment is saved on your device, it is your responsibility, and these numbers do not come from an approved calculation method.',
'الحساب يجري داخل التطبيق من مواضع الشمس (الميل والانحراف) وتحويلها إلى توقيت محلي، ولا يُرسل موقعك إلى أي خادم. راجعنا الحساب على طريقة الهيئة المصرية العامة للمساحة، ويمكنك مقارنته بـخدمة مواقيت مستقلة أو بأذان مسجدك.':'The times are computed inside the app from the sun’s positions (declination and equation of time) and converted to local time; your location is never sent to any server. We checked the calculation against the Egyptian General Authority of Survey method, and you can compare it with an independent prayer-time service or your mosque’s adhan.',
'الأذان':'Adhan','يمكنك تشغيل أذان عند اقتراب وقت الصلاة من هذه الصفحة. الملفات متدفقة من ويكيميديا كومنز، ومصدر كل تسجيل مكتوب تحته.':'You can play an adhan as each prayer approaches from this page. The files stream from Wikimedia Commons, and each recording’s source is written under it.',
'التسجيل':'Recording','أذان (تسجيل حر)':'Adhan (free recording)','أذان بصوت عاقب عزيز':'Adhan by Aqab Aziz',
'أذان (تسجيل من ويكيميديا)':'Adhan (Wikimedia recording)','أذان (تسجيل Andrewler)':'Adhan (Andrewler recording)',
'أذان من المسجد النبوي':'Adhan from the Prophet’s Mosque','بعد الأذان: الصلاة على النبي ﷺ ثم الدعاء':'After the adhan: salawat, then the dua',
'الصلاة: صحيح البخاري 3370الدعاء: صحيح البخاري 614':'Salawat: Sahih al-Bukhari 3370 · Dua: Sahih al-Bukhari 614',
'نفس النص بيظهر في التطبيق المثبَّت بعد الأذان.':'The same text appears in the installed app after the adhan.',
// القبلة
'من الشمال، باتجاه عقارب الساعة':'From north, clockwise','ش':'N','ق':'E','ج':'S','غ':'W',
'فعّل الموقع':'Enable location','شغّل البوصلة':'Start the compass','مكة':'Makkah',
'الموقع بيتحفظ على جهازك وبس، وبيستخدم كمان في مواقيت الصلاة.':'Your location is saved on your device only, and is also used for prayer times.',
// السبحة
'من 33':'of 33','الدورات:':'Rounds:','اليوم:':'Today:','تصفير هذا الذكر':'Reset this dhikr','عدّك اليوم':'Today’s count',
'العدّاد أداة للمتابعة فقط، ولا يُحدّد عددًا واجبًا. يُحفظ على جهازك ولا يُرسل لأي مكان، ويُصفَّر في أي وقت.':'The counter is only a helper; it does not set a required number. It is saved on your device, never sent anywhere, and can be reset at any time.',
// التنبيهات
'إشعارات والتطبيق مقفول':'Notifications with the app closed','أذكار الصباح':'Morning dhikr','أذكار المساء':'Evening dhikr',
'شوف شكله':'Preview it','آية العصر':'Afternoon verse','إزاي بتشتغل؟':'How it works',
'لما الساعة توصل للوقت المحدد والتطبيق مفتوح، تظهر لك بطاقة فيها الذكر أو الآية. ولو فعّلت الإشعارات، بتوصلك كمان والتطبيق مقفول.':'When the clock reaches the set time and the app is open, a card with the dhikr or verse appears. If you allow notifications, they also reach you with the app closed.',
'الأوقات دي بتوقيت جهازك. تقدر تقفل أي تنبيه من غير ما تقفل الباقي.':'These times follow your device clock. You can turn off any reminder without turning off the rest.',
'قبل الصلاة بخمس دقايق':'Five minutes before each prayer',
'بيوصلك تنبيه «اقتربت صلاة الفجر» ومعاه وقت الأذان، قبل كل صلاة بخمس دقايق، محسوب على المدي':'You get an “a prayer is approaching” alert with the adhan time, five minutes before each prayer',
'ولو التطبيق مفتوح في وقت الصلاة نفسه، الأذان بيشتغل جوّه التطبيق بالتسجيل اللي اخترته من ص':'If the app is open at the prayer time itself, the adhan plays inside the app with the recording you chose from',
// التنزيل
'تثبيت التطبيق':'Install the app','المكتبة والحكايات':'Library and stories',
'كتب المكتبة والحكايات والأذكار والقرآن المكتوب كلها جوه التطبيق، وبتتحفظ على جهازك أول مرة':'The books, stories, dhikr and written Quran are all inside the app and saved on your device the first time',
'مش محتاجة تنزيل إضافي.':'No extra download needed.','الصوت':'Audio',
'التلاوات والأذان متدفقة من الإنترنت. لو نزّلتيها هنا، تشتغل بدون اتصال.':'Recitations and the adhan stream from the internet. Download them here to use them offline.',
'الأذان (5 تسجيلات)':'Adhan (5 recordings)','غير محفوظ':'Not saved','تنزيل':'Download','مسح':'Clear',
'تلاوة جزء عمّ (العفاسي)':'Juz Amma recitation (Alafasy)',
// الختمة
'اسمك إيه؟':'What’s your name?','أول اسم بس، هو اللي هيظهر جنب الجزء اللي هتاخده.':'First name only; it appears next to the juz you take.',
'يلا نبدأ':'Let’s start','٣٠ جزء بينا كلنا · احجز جزءك واقراه':'30 juz together · reserve your juz and read it',
'اختار سورة، خبّي الآيات، وامتحن نفسك':'Pick a surah, hide the verses and test yourself',
// المصحف
'آية آية':'Verse by verse','صفحة المصحف':'Quran page','استمع للسورة':'Listen to the surah',
'القارئ':'Reciter','مشاري العفاسي':'Mishary Alafasy','محمود خليل الحصري':'Mahmoud Khalil al-Husary',
'محمد صديق المنشاوي (مرتّل)':'Muhammad Siddiq al-Minshawi (murattal)','عبد الباسط عبد الصمد (مرتّل)':'Abdul Basit Abdus-Samad (murattal)',
'عبد الرحمن السديس':'Abdurrahman al-Sudais','المنشاوي (مجوّد)':'Al-Minshawi (mujawwad)','الحصري (مجوّد)':'Al-Husary (mujawwad)',
'ياسر الدوسري':'Yasser al-Dosari','التلاوات متدفقة من':'Recitations stream from',
'ولا تُحمَّل داخل التطبيق. التلاوة بتكمّل لوحدها للسورة اللي بعدها. اختر قارئًا آخر من القا':'They are not downloaded inside the app. Recitation continues on its own to the next surah. Choose another reciter from the list',
'فهرس السور':'Surah index','+ تكبير':'+ Bigger','− تصغير':'− Smaller','السورة السابقة':'Previous surah','السورة التالية':'Next surah',
'التفسير: التفسير الميسر — صادر عن مجمع الملك فهد لطباعة المصحف الشريف، عن طريق QuranEnc.com':'Tafsir: al-Tafsir al-Muyassar — King Fahd Complex for the Printing of the Holy Quran, via QuranEnc.com',
'البحث على نص المصحف كله (6236 آية) بالرسم العثماني من مشروع تنزيل، زي باقي المصحف في أثر.':'Search covers the whole Quran text (6,236 verses) in the Uthmani script from the Tanzil Project, the same text as the rest of the Quran in Athar.',
'الاختبار لنفسك: مفيش نتيجة بتتسجّل ولا حد بيشوفها. آخر سورة ونطاق بس هما اللي بيتحفظوا على جهازك.':'This test is for you: no score is recorded and nobody sees it. Only your last surah and range are saved on your device.',
'مفيش آية فيها «':'No verse contains “'
});


Object.assign(D,{
'الموقع بيتحفظ على جهازك وبس، وبيستخدم كمان في مواقيت الصلاة. لو رفضتي الإذن، اختاري مدينة من الأزرار.':'Your location is saved on your device only and is also used for prayer times. If you decline, pick a city from the buttons.',
'العدّاد أداة للمتابعة فقط، ولا يُحدّد عددًا واجبًا. يُحفظ على جهازك ولا يُرسل لأي مكان، ويبدأ من جديد كل يوم.':'The counter is only a helper; it does not set a required number. It is saved on your device, never sent anywhere, and starts again each day.',
'لما الساعة توصل للوقت المحدد والتطبيق مفتوح، تظهر لك بطاقة فيها الذكر أو الآية. ولو فعّلت إشعارات الهاتف، التنبيه بيوصل كمان على شاشة التليفون والتطبيق مقفول.':'When the clock reaches the set time and the app is open, a card with the dhikr or verse appears. If you allow phone notifications, the reminder also reaches your phone screen with the app closed.',
'بيوصلك تنبيه «اقتربت صلاة الفجر» ومعاه وقت الأذان، قبل كل صلاة بخمس دقايق، محسوب على المدينة والطريقة اللي اخترتها. وقبل الفجر بيقولك كمان إنه آخر وقت السحور (الإمساك). والضغط على التنبيه بيفتح صفحة المواقيت.':'You get an “a prayer is approaching” alert with the adhan time, five minutes before each prayer, calculated for the city and method you chose. Before Fajr it also tells you that suhoor time (imsak) is ending. Tapping the reminder opens the prayer times page.',
'ولو التطبيق مفتوح في وقت الصلاة نفسه، الأذان بيشتغل جوّه التطبيق بالتسجيل اللي اخترته من صفحة المواقيت. الأذان نفسه ما بيشتغلش والتطبيق مقفول.':'If the app is open at the prayer time itself, the adhan plays inside the app with the recording you chose on the prayer times page. The adhan does not play while the app is closed.',
'كتب المكتبة والحكايات والأذكار والقرآن المكتوب كلها جوه التطبيق، وبتتحفظ على جهازك أول مرة تفتحيها، وبعد كده تشتغل بدون إنترنت.':'The library books, stories, dhikr and the written Quran are all inside the app. They are saved on your device the first time you open them, and then work offline.',
'ولا تُحمَّل داخل التطبيق. التلاوة بتكمّل لوحدها للسورة اللي بعدها. اختر قارئًا آخر من القائمة.':'They are not downloaded inside the app. Recitation continues on its own to the next surah. Choose another reciter from the list.',
'الاختبار لنفسك: مفيش نتيجة بتتسجل ولا حد بيشوفها. آخر سورة ونطاق بس هما اللي بيتحفظوا على جهازك.':'This test is for you: no score is recorded and nobody sees it. Only your last surah and range are saved on your device.',
'النص: مشروع تنزيلبيانات السور والأجزاء':'Text: Tanzil Project · Surah and juz data',
'ثبّت أثر':'Install Athar','القاهرة':'Cairo','المصحف':'Quran'
});
let CITY=null;
export function loadCities(){
 if(CITY)return;
 import('./cities.js').then(m=>{CITY=new Map((m.CITIES||[]).map(c=>[c.ar,c.en]))}).catch(()=>{});
}

Object.assign(D,{
'على الشاشة بهدوء':'Quiet on-screen reminders','ذكر على الشاشة':'Dhikr on screen',
'ذكر بيظهر على الشاشة من غير أي صوت، وآية اليوم وحديث اليوم مرة كل واحد في يومه. دوس على الكارت يقفل، ومش بيفتح حاجة تانية.':'A dhikr appears on screen with no sound at all, and the verse and hadith of the day once each. Tap the card to dismiss it; it never opens anything else.',
'كل ربع ساعة':'every 15 minutes','كل نص ساعة':'every 30 minutes','كل ساعة':'every hour','كل ساعتين':'every 2 hours',
'ساعات الهدوء':'Quiet hours','شوف شكل الكارت':'Preview the card','ذكر':'Dhikr','إغلاق':'Close',
'دوس في أي مكان تقفلها.':'Tap anywhere to dismiss.','آية اليوم':'Verse of the day','حديث اليوم':'Hadith of the day',
'الذكر على الشاشة اتفعّل.':'On-screen dhikr is on.','الذكر على الشاشة اتقفل.':'On-screen dhikr is off.',
'بيظهر والتطبيق مفتوح، وبيوصل كإشعار صامت على شاشة التليفون والتطبيق مقفول. في ساعات الهدوء مفيش أي حاجة بتظهر خالص. والتنبيهات الصوتية (الأذان والدعاء والصلاة على النبي وأذكار الصباح والمساء) زي ما هي مش اتغيرت.':'It appears while the app is open, and arrives as a silent notification on your phone screen with the app closed. During quiet hours nothing appears at all. The audio alerts (adhan, dua, salawat, morning and evening adhkar) are unchanged.'
});

Object.assign(D,{
'نزّل تطبيق أندرويد':'Download the Android app','نسخة أندرويد (APK)':'Android version (APK)','صفحة التنزيل':'Download page',
'أثر مفتوح من النسخة المثبَّتة. صفحة التنزيل فيها آخر نسخة أندرويد لو حبيت تحدّثها.':'Athar is open from the installed version. The download page has the latest Android build if you want to update.',
'المتصفح بيدعم التثبيت بزرار واحد، وفيه كمان نسخة أندرويد (APK) من صفحة التنزيل.':'This browser supports one-tap install; the Android version (APK) is on the download page too.'
});

const EN_DAYS={'الأحد':'Sunday','الاثنين':'Monday','الثلاثاء':'Tuesday','الأربعاء':'Wednesday','الخميس':'Thursday','الجمعة':'Friday','السبت':'Saturday'};
const EN_MONTHS={'يناير':'January','فبراير':'February','مارس':'March','أبريل':'April','مايو':'May','يونيو':'June','يوليو':'July','أغسطس':'August','سبتمبر':'September','أكتوبر':'October','نوفمبر':'November','ديسمبر':'December'};
const HIJRI={'محرم':'Muharram','صفر':'Safar','ربيع':'Rabi I','ربيع الأول':'Rabi I','ربيع الآخر':'Rabi II','جمادى':'Jumada I','جمادى الأولى':'Jumada I','جمادى الآخرة':'Jumada II','رجب':'Rajab','شعبان':'Sha‘ban','رمضان':'Ramadan','شوال':'Shawwal','ذو القعدة':'Dhul-Qa‘dah','ذو الحجة':'Dhul-Hijjah'};
let EN_NAMES=null, AR_NAMES=null;
export function loadNames(){
 if(EN_NAMES)return Promise.resolve();
 return Promise.all([fetch('./assets/quran-en/sura-names.json').then(r=>r.json()),fetch('./assets/quran/index.json').then(r=>r.json())])
  .then(([en,ar])=>{EN_NAMES=en;AR_NAMES=(ar.suras||[]).map(s=>s.name)}).catch(()=>{});
}
const ATTRS=['aria-label','placeholder','title','alt'];
const SKIP='[data-no-i18n],.verse,.quote,.book-reader,.dhikr-text,.hadith-quote,.ayah-mean,.names-weak,.hifz-text,.hifz-basmala';
const arDigits={'٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9'};
const toEn=s=>s.replace(/[٠-٩]/g,d=>arDigits[d]).replace(/٫/g,'.');
const RULES=[
 [/^(\d+) آية$/,m=>`${m[1]} verses`],
 [/^(\d+) آيات$/,m=>`${m[1]} verses`],
 [/^(\d+) كتب$/,m=>`${m[1]} books`],
 [/^من آية (\d+) لآية (\d+)$/,m=>`Verses ${m[1]}–${m[2]}`],
 [/^ظهر منها (\d+) من (\d+) آية$/,m=>`${m[1]} of ${m[2]} revealed`],
 [/^(\d+) آية مخفية · اضغط على أي آية تكشفها$/,m=>`${m[1]} verses hidden · tap any verse to reveal it`],
 [/^(.+) · اليوم (\d+)$/,m=>`${m[1]} · day ${m[2]}`],
 [/^الجزء (\d+)$/,m=>`Juz ${m[1]}`],
 [/^صفحة (\d+)$/,m=>`Page ${m[1]}`],
 [/^(\d+) نتيجة$/,m=>`${m[1]} result`],
 [/^(\d+) نتائج$/,m=>`${m[1]} results`],
 [/^تم حفظ موضعك في صفحة (\d+)\.$/,m=>`Bookmark saved at page ${m[1]}.`],
 [/^حجم الخط (\d+)$/,m=>`Text size ${m[1]}`],
 [/^(\d{1,2}):(\d{2}) (ص|م)$/,m=>`${+m[1]}:${m[2]} ${m[3]==='ص'?'AM':'PM'}`],
 [/^(\d{1,2}):(\d{2}):(\d{2}) (ص|م)$/,m=>`${+m[1]}:${m[2]}:${m[3]} ${m[4]==='ص'?'AM':'PM'}`],
 [/^باقي (\d+) ساعة و(\d+) دقيقة$/,m=>`${m[1]}h ${m[2]}m left`],
 [/^باقي (\d+) ساعة$/,m=>`${m[1]}h left`],
 [/^باقي (\d+) دقيقة$/,m=>`${m[1]}m left`],
 [/^(الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت)، (\d+) (\S+) (\d+)$/,m=>`${EN_DAYS[m[1]]}, ${m[2]} ${EN_MONTHS[m[3]]||m[3]} ${m[4]}`],
 [/^(\d+) (\S+) (\d+) هـ$/,m=>`${m[1]} ${HIJRI[m[2]]||m[2]} ${m[3]} AH`],
 [/^التاريخ: (\d+) (\S+) (\d+) · المنطقة الزمنية: (\S+)$/,m=>`Date: ${m[1]} ${EN_MONTHS[m[2]]||m[2]} ${m[3]} · Time zone: ${m[4]}`],
 [/^الآية (\d+) من (\d+)$/,m=>`Verse ${m[1]} of ${m[2]}`],
 [/^سورة (.+) · الآية (\d+)$/,m=>{const i=AR_NAMES?AR_NAMES.indexOf(m[1]):-1;return i>=0?`Surah ${EN_NAMES[i]} · verse ${m[2]}`:`Surah ${m[1]} · verse ${m[2]}`}],
 [/^السورة (.+)$/,m=>m[1]],
 [/^البوصلة متوقفة\. لو المتصفح مش بيسمح بالحساس، استخدمي الرقم فوق مع بوصلة عادية: خلي الشمال قصادك، ولفّي (\d+)° ناحية اليمين\.$/,m=>`The compass is not available. If the browser blocks the sensor, use the number above with an ordinary compass: face north and turn ${m[1]}° to the right.`],
 [/^(\d{1,2}):(\d{2}) (ص|م) · غدًا$/,m=>`${+m[1]}:${m[2]} ${m[3]==='ص'?'AM':'PM'} · tomorrow`],
 [/^(.+?) · (\d{1,2}):(\d{2}) (ص|م) · غدًا$/,m=>`${D[m[1]]||m[1]} · ${+m[2]}:${m[3]} ${m[4]==='ص'?'AM':'PM'} · tomorrow`],
 [/^(.+?) · (\d{1,2}):(\d{2}) (ص|م)$/,m=>`${D[m[1]]||m[1]} · ${+m[2]}:${m[3]} ${m[4]==='ص'?'AM':'PM'}`],
 [/^التفسير الميسر.*$/,()=>'Tafsir al-Muyassar — King Fahd Complex for the Printing of the Holy Quran, via QuranEnc.com'],
];
export function lang(){return L}
export function isEN(){return L==='en'}
export function dir(){return L==='en'?'ltr':'rtl'}
export function setLang(l,st){
 L=l==='en'?'en':'ar';
 if(L==='en'){loadNames();loadCities()}
 try{st&&st.set(KEY,L)}catch{}
 const h=document.documentElement;
 h.lang=L==='en'?'en':'ar';h.dir=dir();
 return L;
}
export function initLang(st){
 let v='ar';try{v=st.get(KEY,'ar')}catch{}
 const l=setLang(v==='en'?'en':'ar',null);
 if(l==='en')loadNames();
 return l;
}
export function tr(s){
 const t=s.trim();if(!t)return null;
 if(D[t])return D[t];
 const ascii=toEn(t);
 if(D[ascii])return D[ascii];
 if(CITY&&CITY.has(t))return CITY.get(t);
 for(const [re,fn] of RULES){const m=ascii.match(re);if(m)return fn(m)}
 return null;
}
export function arOnlyRoute(r){return AR_ONLY.has(r)}
export function bannerHtml(){
 return `<div class="card en-banner" data-no-i18n><b>متاح بالعربي فقط</b><p>This section is available in Arabic only for now. The English version is coming in a later update.</p></div>`;
}
export function apply(root){
 if(L!=='en'||!root)return 0;
 let n=0;
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:node=>{
  const p=node.parentElement;if(!p)return NodeFilter.FILTER_REJECT;
  if(p.closest(SKIP))return NodeFilter.FILTER_REJECT;
  const tag=p.tagName;if(tag==='SCRIPT'||tag==='STYLE'||tag==='NOSCRIPT')return NodeFilter.FILTER_REJECT;
  return node.nodeValue&&node.nodeValue.trim()?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;
 }});
 const hits=[];
 while(walk.nextNode())hits.push(walk.currentNode);
 for(const node of hits){
  const raw=node.nodeValue,lead=raw.match(/^\s*/)[0],trail=raw.match(/\s*$/)[0];
  const val=tr(raw);
  if(val!==null){node.nodeValue=lead+val+trail;n++}
  else if(/[٠-٩]/.test(raw)){node.nodeValue=lead+toEn(raw.trim())+trail;n++}
 }
 for(const el of root.querySelectorAll('[aria-label],[placeholder],[title]')){
  if(el.closest(SKIP))continue;
  for(const a of ATTRS){
   const v=el.getAttribute(a);if(!v)continue;
   const t=tr(v);if(t!==null){el.setAttribute(a,t);n++}
   else if(/[٠-٩]/.test(v)){el.setAttribute(a,toEn(v));n++}
  }
 }
 return n;
}
