// الجسر بين الموقع والتطبيق المثبَّت على أندرويد.
// الموقع بيبعت للتطبيق المكان وطريقة الحساب والتسجيل المختار وحالة تنبيهات اليوم،
// والتطبيق نفسه هو اللي بيجدول الأذان والتنبيهات، عشان تشتغل والتطبيق مقفول.
import {loadSettings} from './prayer.js';
import {settings as quietSettings} from './quiet.js';

export const inApp=()=>typeof window!=='undefined'&&!!window.AtharNative;

export function syncNative(st){
 if(!inApp()||!st)return false;
 try{
  const s=loadSettings(st);
  const rem=st.get('reminders',{})||{};
  const adhan=st.get('adhan',null)||s.adhan||'cc0';
  window.AtharNative.setConfig(JSON.stringify({lat:s.lat,lng:s.lng,method:s.method,adhan:adhan,reminders:rem,offsets:s.offsets||{},tz:s.tz||'',quiet:quietSettings(st)}));
  return true;
 }catch(e){return false}
}

export function nativeConfig(){
 if(!inApp())return null;
 try{return JSON.parse(window.AtharNative.getConfig()||'null')}catch(e){return null}
}
