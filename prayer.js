// مواقيت الصلاة: حساب فلكي محلي داخل المتصفح.
// الطريقة: مواضع الشمس (الميل والانحراف) تُحسب بمعادلات فلكية معروفة،
// ثم تُحوَّل الزوايا إلى أوقات بحسب خط الطول وخط العرض والمنطقة الزمنية.
const D=Math.PI/180;
const sin=x=>Math.sin(x*D), cos=x=>Math.cos(x*D), tan=x=>Math.tan(x*D);
const asin=x=>Math.asin(x)/D, acos=x=>Math.acos(x)/D, atan2=(y,x)=>Math.atan2(y,x)/D, acot=x=>Math.atan(1/x)/D;

export const METHODS=[
 {id:'egypt',name:'الهيئة المصرية العامة للمساحة',fajr:19.5,isha:17.5,note:'الطريقة المتبعة في مصر والسودان وليبيا.'},
 {id:'mwl',name:'رابطة العالم الإسلامي',fajr:18,isha:17,note:'تستخدم في أوروبا وأمريكا الجنوبية وأجزاء من أفريقيا.'},
 {id:'igbd',name:'الجمعية الإسلامية للبوشناق في ألمانيا (IGBD)',fajr:18,isha:17,note:'الجمعية الإسلامية للبوشناق في ألمانيا، وبتنشر تقويمها السنوي لكل مدينة.'},
 {id:'diyanet',name:'رئاسة الشؤون الدينية التركية (ديانت)',fajr:18,isha:17,hl:'diyanet',note:'الطريقة اللي بتستعملها ديانت في تركيا وأوروبا.'},
 {id:'makkah',name:'أم القرى (مكة المكرمة)',fajr:18.5,isha:'90min',note:'العشاء بعد المغرب بتسعين دقيقة.'},
 {id:'karachi',name:'جامعة العلوم الإسلامية بكراتشي',fajr:18,isha:18,note:'تستخدم في باكستان والهند وبنجلاديش وأفغانستان.'},
 {id:'isna',name:'الجمعية الإسلامية لأمريكا الشمالية',fajr:15,isha:15,note:'تستخدم في أمريكا الشمالية.'},
 {id:'dubai',name:'دبي',fajr:18.2,isha:18.2,note:'الطريقة المعتمدة في الإمارات.'}
];
const METHOD_KEY='layali.prayer';
export const IMSAK_BEFORE=10; // دقايق الإمساك قبل الفجر

function sunPosition(jd){
 const d=jd-2451545.0;
 const g=357.529+0.98560028*d, q=280.459+0.98564736*d;
 const L=q+1.915*sin(g)+0.020*sin(2*g);
 const e=23.439-0.00000036*d;
 const RA=atan2(cos(e)*sin(L),cos(L))/15;
 const decl=asin(sin(e)*sin(L));
 let eqt=q/15-RA; eqt=((eqt+12)%24+24)%24-12;
 return {decl,eqt};
}
function julian(y,m,day){if(m<=2){y-=1;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+day+B-1524.5}
function hoursToDate(base, hours){
 const t=new Date(base.getFullYear(),base.getMonth(),base.getDate(),0,0,0,0);
 return new Date(t.getTime()+Math.round(hours*3600000));
}
// الوقت الشمسي الحقيقي إلى ساعة محلية
function hourAngle(angle,lat,decl){
 const c=(-sin(angle)-sin(lat)*sin(decl))/(cos(lat)*cos(decl));
 if(c>1||c<-1)return null;
 return acos(c)/15;
}

// قاعدة خطوط العرض العالية عند ديانت: قرار هيئة الشؤون الدينية العليا رقم ٦١ بتاريخ ١٠ يونيو ٢٠٠٩.
// العشاء ثلث الليل الشرعي وبحد أقصى ساعة وعشرين بعد المغرب، والإمساك = الشروق ناقص (مدة المغرب-العشاء + ١٠ دقايق)،
// وفوق خط ٦٢ تُستعمل مواقيت خط ٦٢. أي تقدير هنا منسوب للقرار، مش معايرة على جدولهم المطبوع.
export const HL_LABEL={diyanet:'تقدير لخطوط العرض العالية حسب رئاسة الشؤون الدينية التركية (قرار هيئة الشؤون الدينية العليا رقم ٦١ لسنة ٢٠٠٩)'};
const DAY_MS=86400000;
function diyanetHighLat(times){
 const sunrise=times.sunrise, maghrib=times.maghrib;
 if(!sunrise||!maghrib)return;
 let isha=times.isha, fajr=times.fajr;
 if(isha&&fajr)return;
 const cap=80*60000, ten=10*60000;
 const needIsha=!isha, needFajr=!fajr;
 let interval=isha?(isha-maghrib):cap;
 for(let k=0;k<3;k++){
  const imsak=fajr||new Date(sunrise.getTime()-(interval+ten));
  const night=(imsak.getTime()+DAY_MS)-maghrib.getTime();
  const ishaIv=Math.min(night/3,cap);
  if(needIsha)isha=new Date(maghrib.getTime()+ishaIv);
  if(needFajr)fajr=new Date(sunrise.getTime()-((isha-maghrib)+ten));
  interval=isha-maghrib;
 }
 times.isha=isha; times.fajr=fajr; times.highLat='diyanet';
}

export function computeTimes(date, opts){
 const optsIn=opts;
 let {lat,lng,tz,method='egypt'}=opts;
 const asrMethod=opts.asr||'standard';
 const M=METHODS.find(m=>m.id===method)||METHODS[0];
 if(M.hl==='diyanet'&&Math.abs(lat)>62)lat=lat>0?62:-62;
 const jd=julian(date.getFullYear(),date.getMonth()+1,date.getDate());
 const {decl,eqt}=sunPosition(jd);
 const dhuhr=12+tz-lng/15-eqt;
 const shadow=asrMethod==='hanafi'?2:1;
 const asrAngle=-acot(shadow+tan(Math.abs(lat-decl)));
 const horizon=hourAngle(0.833,lat,decl);
 const h={};
 const haFajr=hourAngle(M.fajr,lat,decl), haIsha=M.isha==='90min'?null:hourAngle(M.isha,lat,decl), haAsr=hourAngle(asrAngle,lat,decl);
 h.fajr=haFajr===null?null:dhuhr-haFajr;
 h.sunrise=horizon===null?null:dhuhr-horizon;
 h.dhuhr=dhuhr;
 h.asr=haAsr===null?null:dhuhr+haAsr;
 h.maghrib=horizon===null?null:dhuhr+horizon;
 h.isha=M.isha==='90min'?(horizon===null?null:dhuhr+horizon+1.5):(haIsha===null?null:dhuhr+haIsha);
 const times={};
 for(const k of ['fajr','sunrise','dhuhr','asr','maghrib','isha']) times[k]=h[k]===null?null:hoursToDate(date,h[k]);
 times.sunset=times.maghrib;
 if(M.hl==='diyanet')diyanetHighLat(times);
 const off=opts.offsets||{};
 for(const k of ['fajr','dhuhr','asr','maghrib','isha']){
  const m=Number(off[k]||0);
  if(times[k]&&m)times[k]=new Date(times[k].getTime()+m*60000);
 }
 times.sunset=times.maghrib;
 // الإمساك: عشر دقايق قبل الفجر زي الهيئة المصرية، إلا حيث يكون الفجر مقدَّرًا بقاعدة منشورة (ديانت).
 times.imsak=times.fajr?new Date(times.fajr.getTime()-IMSAK_BEFORE*60000):null;
 times.imsakRule=times.highLat==='diyanet'?'diyanet':'fajr';
 return {times,method:M,decl,eqt};
}

export const PRAYERS=[['fajr','الفجر'],['sunrise','الشروق'],['dhuhr','الظهر'],['asr','العصر'],['maghrib','المغرب'],['isha','العشاء']];

export function nextPrayer(now, times){
 const order=['fajr','dhuhr','asr','maghrib','isha'];
 for(const k of order){const t=times[k];if(t&&t>now)return {key:k,at:t};}
 return {key:'fajr',at:null,tomorrow:true};
}
// الوقت بأرقام لاتينية: الرقم ٥ العربي (دائرة) بيتلخبط مع ٠ (نقطة) على الشاشات الصغيرة.
const FMT_TIME=new Intl.DateTimeFormat('ar-EG-u-nu-latn',{hour:'2-digit',minute:'2-digit',hour12:true});
export function fmt(t){if(!t)return '—';return FMT_TIME.format(t)}

export const ADHAN=[
 {id:'cc0',name:'أذان (تسجيل حر)',url:'https://upload.wikimedia.org/wikipedia/commons/b/b0/Beautiful_adhan.ogg',who:'Adam-synagda',lic:'CC0',licurl:'https://creativecommons.org/publicdomain/zero/1.0/',page:'https://commons.wikimedia.org/wiki/File:Beautiful_adhan.ogg'},
 {id:'aqib',name:'أذان بصوت عاقب عزيز',url:'https://upload.wikimedia.org/wikipedia/commons/7/7d/The_Adhan_-_Muslim_Call_to_Prayer_-_Aaqib_Azeez.mp3',who:'عاقب عزيز',lic:'CC0',licurl:'https://creativecommons.org/publicdomain/zero/1.0/',page:'https://commons.wikimedia.org/wiki/File:The_Adhan_-_Muslim_Call_to_Prayer_-_Aaqib_Azeez.mp3'},
 {id:'commons',name:'أذان (تسجيل من ويكيميديا)',url:'https://upload.wikimedia.org/wikipedia/commons/d/d2/Islamic_call_to_worship.oga',who:'Mahfoudou',lic:'CC BY-SA 4.0',licurl:'https://creativecommons.org/licenses/by-sa/4.0/',page:'https://commons.wikimedia.org/wiki/File:Islamic_call_to_worship.oga'},
 {id:'azan',name:'أذان (تسجيل Andrewler)',url:'https://upload.wikimedia.org/wikipedia/commons/8/86/Azan.ogg',who:'Andrewler',lic:'CC BY-SA 4.0',licurl:'https://creativecommons.org/licenses/by-sa/4.0/',page:'https://commons.wikimedia.org/wiki/File:Azan.ogg'},
 {id:'madinah',name:'أذان من المسجد النبوي',url:'https://upload.wikimedia.org/wikipedia/commons/7/7c/33937_ejaz215_call-to-prayer-from-the-prophet-s-mo.ogg',who:'ejaz215',lic:'CC BY 3.0',licurl:'https://creativecommons.org/licenses/by/3.0/',page:'https://commons.wikimedia.org/wiki/File:33937_ejaz215_call-to-prayer-from-the-prophet-s-mo.ogg'}
];

// سطر الحقوق القصير اللي بيتعرض جنب اختيار التسجيل: بس لما الرخصة بتطلب نسب، ومن غير رابط.
export function adhanCreditLine(a){
 if(!a)return '';
 if(!a.who||/^cc0$/i.test(a.lic||'')||/public domain/i.test(a.lic||''))return '';
 return `تسجيل ${a.who}، رخصة ${a.lic}`;
}

// فرق التوقيت بالساعات لمنطقة زمنية معينة في لحظة معينة، بحساب التوقيت الصيفي من بيانات المنطقة نفسها.
// مابيعتمدش على إعدادات جهاز المستخدم لو اتحددت منطقة المدينة.
export function tzOffsetAt(tzName,date){
 if(!tzName)return -date.getTimezoneOffset()/60;
 try{
  const dtf=new Intl.DateTimeFormat('en-US',{timeZone:tzName,hour12:false,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'});
  const p={};for(const part of dtf.formatToParts(date))p[part.type]=part.value;
  const asUTC=Date.UTC(+p.year,+p.month-1,+p.day,(+p.hour)%24,+p.minute,+p.second);
  return Math.round((asUTC-date.getTime())/60000)/60;
 }catch(e){return -date.getTimezoneOffset()/60}
}
export function deviceTz(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){return ''}}
const DEFAULT={lat:30.0444,lng:31.2357,label:'القاهرة، مصر',method:'egypt',offsets:{},tz:''};
export function loadSettings(st){return Object.assign({},DEFAULT,st.get('prayer',{})||{})}
export function saveSettings(st,obj){return st.set('prayer',obj)}
export {DEFAULT};
