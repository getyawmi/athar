// القبلة: الاتجاه إلى الكعبة من موقعك
import {loadSettings,saveSettings,METHODS,computeTimes} from './prayer.js';
const KAABA={lat:21.4225,lng:39.8262};
const D=Math.PI/180;
export function bearing(lat,lng){
 const p1=lat*D,p2=KAABA.lat*D,dl=(KAABA.lng-lng)*D;
 const y=Math.sin(dl)*Math.cos(p2), x=Math.cos(p1)*Math.sin(p2)-Math.sin(p1)*Math.cos(p2)*Math.cos(dl);
 return (Math.atan2(y,x)/D+360)%360;
}
export function qiblaUI({icon,subhead,narrow,pill,esc,N,st,say,external}){
 let heading=null,listening=false;
 const settings=()=>loadSettings(st);
 function dial(deg,headingDeg){
  const rot=headingDeg===null?deg:(deg-headingDeg);
  return `<div class="dial" role="img" aria-label="اتجاه القبلة ${Math.round(deg)} درجة من الشمال">
   <div class="dial-face"><span class="dial-n">ش</span><span class="dial-e">ق</span><span class="dial-s">ج</span><span class="dial-w">غ</span>
    <div class="needle" style="transform:rotate(${rot}deg)"><span class="kaaba">${icon('star','chev')}</span></div>
    <div class="dial-center">${headingDeg===null?'':N(Math.round(headingDeg))+'°'}</div>
   </div></div>`;
 }
 function page(){
  const s=settings(), b=bearing(s.lat,s.lng);
  return narrow(`${subhead('moon','القبلة','اتجاه الكعبة من مكانك، بالدرجات، وبالبوصلة لو الموبايل فيها حساس اتجاه.','blue')}
  <article class="card">
   <p class="place-line">${icon('star','chev')} <b>${esc(s.label)}</b> <span class="smallnote">(${s.lat.toFixed(4)}, ${s.lng.toFixed(4)})</span></p>
   <div class="qibla-num"><b>${N(Math.round(b))}°</b><span>من الشمال، باتجاه عقارب الساعة</span></div>
   ${dial(b,heading)}
   <div class="row-btns">
    <button type="button" class="pill primary" data-qibla="geo">فعّل الموقع</button>
    <button type="button" class="pill" data-qibla="compass">شغّل البوصلة</button>
    <button type="button" class="pill" data-qibla="cairo">القاهرة</button>
    <button type="button" class="pill" data-qibla="makkah">مكة</button>
   </div>
   <p class="smallnote" id="qibla-state">${heading===null?('البوصلة متوقفة. لو المتصفح مش بيسمح بالحساس، استخدمي الرقم فوق مع بوصلة عادية: خلي الشمال قصادك، ولفّي '+N(Math.round(b))+'° ناحية اليمين.'):'البوصلة شغالة، والسهم بيدور مع الموبايل.'}</p>
   <p class="smallnote">الموقع بيتحفظ على جهازك وبس، وبيستخدم كمان في مواقيت الصلاة. لو رفضتي الإذن، اختاري مدينة من الأزرار.</p>
  </article>`);
 }
 function paint(){
  const el=document.querySelector('.qibla-num b'); if(!el)return;
  const s=settings(); const b=bearing(s.lat,s.lng);
  const host=document.querySelector('.dial');
  if(host)host.outerHTML=dial(b,heading);
 }
 function onOrient(e){
  let h=null;
  if(typeof e.webkitCompassHeading==='number')h=e.webkitCompassHeading;
  else if(e.absolute&&typeof e.alpha==='number')h=360-e.alpha;
  if(h!==null&&!Number.isNaN(h)){heading=h;paint()}
 }
 function stopCompass(){
  window.removeEventListener('deviceorientationabsolute',onOrient,true);
  window.removeEventListener('deviceorientation',onOrient,true);
  listening=false; heading=null;
 }
 function startCompass(){
  if(listening)return true;
  const start=()=>{
   window.addEventListener('deviceorientationabsolute',onOrient,true);
   window.addEventListener('deviceorientation',onOrient,true);
   listening=true;
   const st=document.getElementById('qibla-state'); if(st)st.textContent='البوصلة شغالة، والسهم بيدور مع الموبايل.';
  };
  if(window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission==='function'){
   DeviceOrientationEvent.requestPermission().then(r=>{if(r==='granted')start();else say('المتصفح رفض إذن البوصلة.')}).catch(()=>say('تعذّر تشغيل البوصلة في هذا المتصفح.'));
  }else start();
  setTimeout(()=>{if(heading===null)say('المتصفح مش بيبعت حساس الاتجاه. استخدمي الرقم مع بوصلة عادية.')},1500);
  return true;
 }
 function click(b){
  const a=b.dataset.qibla; if(!a)return false;
  if(a==='geo'){
   if(!navigator.geolocation){say('المتصفح لا يدعم تحديد الموقع.');return true}
   say('جارٍ تحديد موقعك…');
   navigator.geolocation.getCurrentPosition(pos=>{
    const s=Object.assign({},settings(),{lat:pos.coords.latitude,lng:pos.coords.longitude,label:'موقعي الحالي'});
    saveSettings(st,s);
    document.getElementById('view').innerHTML=page();
    say('تم تحديث الموقع.');
   },()=>say('لم نتمكن من تحديد الموقع. اختاري مدينة من الأزرار.'),{timeout:12000,maximumAge:600000});
   return true;
  }
  if(a==='compass')return startCompass();
  if(a==='cairo'||a==='makkah'){
   const preset=a==='cairo'?{lat:30.0444,lng:31.2357,label:'القاهرة، مصر'}:{lat:21.4225,lng:39.8262,label:'مكة المكرمة'};
   saveSettings(st,Object.assign({},settings(),preset));
   document.getElementById('view').innerHTML=page();say('تم تغيير المكان.');
   return true;
  }
  return false;
 }
 if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCompass()});
 return {page,click,startCompass,stop:stopCompass};
}
