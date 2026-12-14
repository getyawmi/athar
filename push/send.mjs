// مرسِل تنبيهات أثر اليومية.
// بيشتغل من GitHub Actions كل ٥ دقايق، وبيبعت التنبيه لما يكون وقت القاهرة
// داخل نافذة بداية الموعد. المفتاح السري والاشتراك بيتقروا من أسرار المستودع
// بس، ومفيش أي حاجة عن جهاز حد بتتكتب في المستودع. الاشتراك لوحده مش كفاية
// لأي حد يبعت: التوقيع لازم بالمفتاح السري.
import webpush from 'web-push';

const VAPID_PUBLIC='BPthm2Vxy58x1_3C53KObKRUXDd-lVDkl1HjxlEClXwEvThxy-QOHbgY1kR9zPAZfZCzrl1x9GxUEUMVVNzaYOA';
const VAPID_PRIVATE=(process.env.VAPID_PRIVATE_KEY||'').trim();
const SUBJECT=process.env.VAPID_SUBJECT||'https://getyawmi.github.io/athar/';
const TZ='Africa/Cairo';
const WINDOW_MINUTES=Number(process.env.WINDOW_MINUTES||10);
const DRY=process.env.DRY==='1';

// نفس مواعيد التطبيق في reminders.js، عشان اللي يوصله على الشاشة هو اللي
// بيلاقيه جوّه التطبيق.
const SLOTS=[
  {id:'morning',h:5,m:0,title:'أذكار الصباح',body:'أذكار الصباح جاهزة، ابدأ بيها يومك.',url:'#dhikr/morning'},
  {id:'dhikr',h:13,m:0,title:'ذكر في نص اليوم',body:'دقيقة ذكر في نص اليوم.',url:'#dhikr'},
  {id:'salawat',h:14,m:0,title:'هل صليت على النبي اليوم؟',body:'سؤال بسيط قبل ما اليوم يكمل.',url:'#daily'},
  {id:'verse',h:16,m:0,title:'آية العصر',body:'آية قصيرة تقراها وتفكّر فيها.',url:'#quran'},
  {id:'evening',h:17,m:0,title:'أذكار المساء',body:'أذكار المساء جاهزة.',url:'#dhikr/evening'}
];

function cairoNow(){
  const parts=new Intl.DateTimeFormat('en-GB',{timeZone:TZ,hour:'2-digit',minute:'2-digit',hour12:false,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  const get=t=>Number(parts.find(p=>p.type===t).value);
  return {date:`${get('year')}-${get('month')}-${get('day')}`,minutes:get('hour')*60+get('minute')};
}

// الاشتراك بييجي من سرّ المستودع SUBSCRIPTION_JSON بس. مفيش اشتراك في الملفات،
// ومفيش أي حاجة عن الجهاز بتتكتب في اللوج أو في أي أرتيفاكت. السرّ ممكن يكون
// جيسون زي ما هو، أو الكود اللي التطبيق بيطلعه (base64url لجيسون).
function loadSubscriptions(){
  const raw=(process.env.SUBSCRIPTION_JSON||'').trim();
  if(!raw)return [];
  let text=raw;
  if(!text.startsWith('{')&&!text.startsWith('[')){
    try{text=Buffer.from(text,'base64url').toString('utf8')}catch{}
  }
  let data;
  try{data=JSON.parse(text)}catch{console.error('SUBSCRIPTION_JSON is not valid JSON or a valid activation code');return []}
  const list=Array.isArray(data)?data:(Array.isArray(data.subscriptions)?data.subscriptions:[data]);
  return list.filter(s=>s&&s.endpoint&&s.keys&&s.keys.p256dh&&s.keys.auth);
}

async function main(){
  if(!VAPID_PRIVATE){console.error('VAPID_PRIVATE_KEY is missing');process.exit(1)}
  webpush.setVapidDetails(SUBJECT,VAPID_PUBLIC,VAPID_PRIVATE);
  const {date,minutes}=cairoNow();
  const forced=(process.env.FORCE_SLOT||'').trim();
  if(forced&&!SLOTS.some(s=>s.id===forced)){console.error(`unknown slot: ${forced}`);process.exit(1)}
  const due=forced?SLOTS.filter(s=>s.id===forced):SLOTS.filter(s=>{const start=s.h*60+s.m;return minutes>=start&&minutes<start+WINDOW_MINUTES});
  if(!due.length){console.log(`${date} ${String(Math.floor(minutes/60)).padStart(2,'0')}:${String(minutes%60).padStart(2,'0')} Cairo - nothing due`);return}
  const subs=loadSubscriptions();
  if(!subs.length){console.log(`${date}: ${due.map(s=>s.id).join(',')} due, but no device is activated yet`);return}
  for(const slot of due){
    const payload=JSON.stringify({id:slot.id,title:slot.title,body:slot.body,url:slot.url,tag:`athar-${slot.id}`,at:new Date().toISOString()});
    for(const sub of subs){
      if(DRY){console.log(`${slot.id}: dry run, not sent`);continue}
      try{
        const res=await webpush.sendNotification(sub,payload,{TTL:1800,urgency:'high'});
        console.log(`${slot.id}: sent, status ${res.statusCode}`);
      }catch(e){
        const code=e&&e.statusCode;
        console.log(`${slot.id}: failed status=${code||'?'} ${e&&e.body?String(e.body).slice(0,160):''}`);
        // 404/410 معناها إن الاشتراك خلص (مسح بيانات، أو إعادة تثبيت). مفيش
        // فايدة من إعادة المحاولة كل ٥ دقايق، فبنطلع بنجاح وبنكتب السبب.
        if(code===404||code===410)console.log('SUBSCRIPTION_GONE: the device needs to re-send its code from the app');
        else process.exitCode=0;
      }
    }
  }
}

main().catch(e=>{console.error(e);process.exit(1)});
