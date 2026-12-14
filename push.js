// إشعارات الهاتف والتطبيق مقفول.
// أثر موقع ثابت بدون خادم، والشبكة اللي بيتفتح منها بتمنع خدمات كتير، فمفيش
// حاجة في التطبيق بتكلّم سيرفر. اللي بيحصل هنا: المتصفح بيعمل اشتراك إشعارات
// مع خدمة الإشعارات بتاعة جوجل، والاشتراك ده بيتحوّل لكود قصير. الكود بيتبعت
// مرة واحدة، والمرسِل المجدول بيبعت التنبيهات الخمسة كل يوم في مواعيدها.
// الاشتراك لوحده مش كفاية لأي حد يبعت تنبيه: لازم كمان المفتاح السري بتاع
// التطبيق، وهو مش موجود في الموقع.

export const VAPID='BPthm2Vxy58x1_3C53KObKRUXDd-lVDkl1HjxlEClXwEvThxy-QOHbgY1kR9zPAZfZCzrl1x9GxUEUMVVNzaYOA';
const LS='layali.push';

const b64ToU8=s=>{const pad='='.repeat((4-s.length%4)%4);const b=atob((s+pad).replace(/-/g,'+').replace(/_/g,'/'));const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const u8ToB64=u=>{let s='';for(const c of u)s+=String.fromCharCode(c);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};

export const supported=()=>typeof navigator!=='undefined'&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;

function codeOf(sub){
  const j=sub.toJSON();
  return u8ToB64(new TextEncoder().encode(JSON.stringify({endpoint:j.endpoint,keys:{p256dh:j.keys.p256dh,auth:j.keys.auth}})));
}

export async function current(){
  if(!supported())return {state:'unsupported'};
  let sub=null;
  try{
    const reg=await navigator.serviceWorker.ready;
    sub=await reg.pushManager.getSubscription();
  }catch{}
  if(sub)return {state:'subscribed',code:codeOf(sub)};
  if(Notification.permission==='denied')return {state:'denied'};
  if(Notification.permission==='granted')return {state:'ready'};
  return {state:'off'};
}

export async function enable(){
  if(!supported())return {ok:false,error:'unsupported'};
  let perm=Notification.permission;
  if(perm==='default'){try{perm=await Notification.requestPermission()}catch{perm='default'}}
  if(perm!=='granted')return {ok:false,error:perm==='denied'?'denied':'not-granted'};
  let reg;
  try{reg=await navigator.serviceWorker.ready}catch{return {ok:false,error:'no-sw'}}
  let sub=null;
  try{sub=await reg.pushManager.getSubscription()}catch{}
  if(!sub){
    try{sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64ToU8(VAPID)})}
    catch(e){return {ok:false,error:'subscribe',detail:String(e&&e.message||e)}}
  }
  const code=codeOf(sub);
  try{localStorage.setItem(LS,JSON.stringify({code,at:Date.now()}))}catch{}
  return {ok:true,code};
}

export async function disable(){
  try{
    const reg=await navigator.serviceWorker.ready;
    const sub=await reg.pushManager.getSubscription();
    if(sub)await sub.unsubscribe();
  }catch{}
  try{localStorage.removeItem(LS)}catch{}
  return {ok:true};
}

// إشعار تجريبي: بيتأكد إن إذن الإشعارات شغال على المتصفح وعلى أندرويد.
export async function test(){
  try{
    const reg=await navigator.serviceWorker.ready;
    await reg.showNotification('تجربة من أثر',{body:'لو الإشعار ده وصلك، يبقى الإشعارات شغالة على الجهاز.',icon:'./assets/icon-192.png',badge:'./assets/icon-192.png',lang:'ar',dir:'rtl',tag:'athar-test',data:{url:new URL('./#reminders',location.href).href}});
    return {ok:true};
  }catch(e){return {ok:false,error:String(e&&e.message||e)}}
}
