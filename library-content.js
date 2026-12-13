// مكتبة: كتب في التفسير والحديث والسيرة والعقيدة، وكل كتاب مربوط بمصدره المنشور.
export const LIBRARY=[
 {id:'tafsir',title:'التفسير',icon:'book',color:'blue',desc:'كتب تفسير يرجع إليها القارئ عند تدبّر آية.',books:[
  {id:'ibnkathir',title:'تفسير القرآن العظيم',author:'ابن كثير الدمشقي',died:'ت ٧٧٤هـ',desc:'من أشهر كتب التفسير بالمأثور، يجمع بين الآية والحديث وأقوال السلف، ويُعرف بـ«تفسير ابن كثير».',source:{label:'المكتبة الشاملة',url:'https://shamela.ws/book/1509'}},
  {id:'saadi',title:'تيسير الكريم الرحمن',author:'عبد الرحمن بن ناصر السعدي',died:'ت ١٣٧٦هـ',desc:'تفسير موجز قريب العبارة، يعتني بمعاني الآيات وما تُرشد إليه من عمل، ويُعرف بـ«تفسير السعدي».',source:{label:'المكتبة الشاملة',url:'https://shamela.ws/book/42'}},
  {id:'jalalayn',title:'تفسير الجلالين',author:'جلال الدين المحلي وجلال الدين السيوطي',died:'ت ٨٦٤هـ و ٩١١هـ',desc:'تفسير مختصر جدًا، بدأه المحلي وأكمله السيوطي، ويُستعان به على فهم المعنى الإجمالي للآية.',source:{label:'المكتبة الشاملة',url:'https://shamela.ws/book/12876'}}
 ]},
 {id:'hadith',title:'الحديث',icon:'star',color:'gold',desc:'من دواوين السنة إلى متون مختارة للحفظ.',books:[
  {id:'nawawi40',title:'الأربعون النووية',author:'يحيى بن شرف النووي',died:'ت ٦٧٦هـ',desc:'اثنان وأربعون حديثًا جمعها النووي في أصول الدين وقواعده. النص كامل داخل التطبيق، مع رقم كل حديث في سنّة.كوم.',source:{label:'sunnah.com — الأربعون النووية',url:'https://sunnah.com/nawawi40'},read:'nawawi40'},
  {id:'bukhari',title:'صحيح البخاري',author:'محمد بن إسماعيل البخاري',died:'ت ٢٥٦هـ',desc:'أصح كتاب بعد كتاب الله عند أهل السنة، مرتّب على الأبواب الفقهية.',source:{label:'sunnah.com — صحيح البخاري',url:'https://sunnah.com/bukhari'}},
  {id:'muslim',title:'صحيح مسلم',author:'مسلم بن الحجاج النيسابوري',died:'ت ٢٦١هـ',desc:'ثاني الصحيحين، يتميّز بحسن الترتيب وجمع طرق الحديث في موضع واحد.',source:{label:'sunnah.com — صحيح مسلم',url:'https://sunnah.com/muslim'}},
  {id:'riyad',title:'رياض الصالحين',author:'يحيى بن شرف النووي',died:'ت ٦٧٦هـ',desc:'جمع فيه النووي أحاديث في الأخلاق والعبادات والمعاملات، مرتّبة على الأبواب.',source:{label:'sunnah.com — رياض الصالحين',url:'https://sunnah.com/riyadussalihin'}}
 ]},
 {id:'seerah',title:'السيرة',icon:'leaf',color:'green',desc:'كتب في سيرة النبي ﷺ وشمائله.',books:[
  {id:'raheeq',title:'الرحيق المختوم',author:'صفي الرحمن المباركفوري',died:'ت ١٤٢٧هـ',desc:'بحث في السيرة النبوية، من أشهر ما كُتب في العصر الحديث، حصل على جائزة رابطة العالم الإسلامي.',source:{label:'تحميل الكتاب (إسلام هاوس)',url:'https://d1.islamhouse.com/data/ar/ih_books/single_010/ar-alraheq-almakhtum.pdf'}},
  {id:'mukhtasar',title:'مختصر سيرة الرسول ﷺ',author:'محمد بن عبد الوهاب',died:'ت ١٢٠٦هـ',desc:'متن مختصر في السيرة، يعرض الأحداث الكبرى من المولد إلى الوفاة بعبارة قريبة.',source:{label:'المكتبة الشاملة',url:'https://shamela.ws/book/31465'}},
  {id:'shamail',title:'الشمائل المحمدية',author:'محمد بن عيسى الترمذي',died:'ت ٢٧٩هـ',desc:'أحاديث في صفة النبي ﷺ وخلقه ولباسه وطعامه، جمعها صاحب السنن.',source:{label:'المكتبة الشاملة',url:'https://shamela.ws/book/13037'}}
 ]},
 {id:'aqeedah',title:'العقيدة',icon:'moon',color:'lilac',desc:'متون في أصول الاعتقاد يبدأ بها الطالب.',books:[
  {id:'wasitiyya',title:'العقيدة الواسطية',author:'أحمد بن تيمية',died:'ت ٧٢٨هـ',desc:'متن مختصر في أصول الاعتقاد، كتبه ابن تيمية جوابًا لأهل واسط، ويُدرَّس في كثير من البلدان.',source:{label:'المكتبة الشاملة',url:'https://shamela.ws/book/18098'}},
  {id:'tawhid',title:'كتاب التوحيد',author:'محمد بن عبد الوهاب',died:'ت ١٢٠٦هـ',desc:'كتاب يجمع آيات وأحاديث في التوحيد، مرتّب على أبواب تنتهي بمسائل عملية.',source:{label:'المكتبة الشاملة',url:'https://shamela.ws/book/11318'}},
  {id:'usul',title:'ثلاثة الأصول',author:'محمد بن عبد الوهاب',died:'ت ١٢٠٦هـ',desc:'متن صغير في ثلاثة أصول: معرفة الله، ومعرفة دين الإسلام، ومعرفة النبي ﷺ.',source:{label:'المكتبة الشاملة',url:'https://shamela.ws/book/11126'}}
 ]}
];
