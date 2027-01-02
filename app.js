import {dateBar,startClock} from './clock.js';
import * as I from './i18n.js';
// زرار التثبيت: في المتصفح بيفضل جوّه الموقع، وجوه التطبيق بيفتح صفحة التنزيل
// الحقيقية عشان التحميل والتثبيت يشتغلوا من المتصفح.
export const LIVE_DOWNLOAD='https://getyawmi.github.io/athar/download/';
const dlPage=()=>inApp()?LIVE_DOWNLOAD:'./download/';
if(typeof document!=='undefined')document.addEventListener('click',e=>{
 const a=e.target&&e.target.closest?e.target.closest('a[href]'):null;
 if(!a||!inApp())return;
 const h=a.getAttribute('href');
 if(h==='./download/'||h==='download/'){e.preventDefault();location.href=LIVE_DOWNLOAD}
},true);
if(typeof document!=='undefined'){
 const fixFoot=()=>{if(!inApp())return;const f=document.getElementById('dl-foot');if(f)f.setAttribute('href',LIVE_DOWNLOAD)};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fixFoot);else fixFoot();
}
import {inApp,syncNative} from './native.js';
// الأجزاء التقيلة بتتحمّل عند أول استخدام ليها، مش مع أول فتح للتطبيق.
const lazy={};
const load=name=>lazy[name]||(lazy[name]=import(`./${name}.js`));
let CONTENT,STORIES,SUNNAH,DUAS,FRIDAY,RUQYAH,WIRD_BAQARA,VOICE,J,X,R,P,A,T,L,F,K,Q,O,ADHAN,G,D,QS,H,NM,HF,ZK,LQ,SL,KD,GD,HJ,TJ;
const $=s=>document.querySelector(s), V=$('#view');
const N=n=>new Intl.NumberFormat('ar-EG',{useGrouping:false}).format(n);
const esc=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const st={get:(key, fallback)=>{try{return JSON.parse(localStorage.getItem(`layali.${key}`))??fallback}catch{return fallback}},set:(key,value)=>{try{localStorage.setItem(`layali.${key}`,JSON.stringify(value));return true}catch{return false}}};
if(inApp())syncNative(st);
let size=st.get('font',29), bookmark=st.get('mark',null), counts={}, offline='loading', renderId=0, catalog;
I.initLang(st);
let enNames=null;
function ensureEnNames(){if(enNames||!I.isEN())return Promise.resolve();return fetch('./assets/quran-en/sura-names.json').then(r=>r.ok?r.json():null).then(a=>{enNames=a||[]}).catch(()=>{enNames=[]})}
const suraName=n=>(I.isEN()&&enNames&&enNames[n-1])?enNames[n-1]:null;
const metaUrl='https://tanzil.net/docs/quran_metadata', tanzilUrl='https://tanzil.net/download/';
const icons={moon:'<path d="M20.8 14.2A8.7 8.7 0 0 1 9.8 3.1a8.8 8.8 0 1 0 11 11.1Z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',home:'<path d="m3 11 9-8 9 8v9H3zm6 9v-7h6v7"/>',book:'<path d="M12 6s-4-4-10-2v14c6-2 10 2 10 2s4-4 10-2V4c-6-2-10 2-10 2Zm0 0v14"/>',beads:'<circle cx="12" cy="10" r="7.4" stroke-dasharray="1 3.1" stroke-width="2.3"/><path d="M12 18v2m-2 1h4m-3 1h2"/>',hands:'<path d="M9 13V6a1.5 1.5 0 0 0-3 0v6L4 9l-1 1 2 6 4 4h6l4-4 2-6-1-1-2 3V6a1.5 1.5 0 0 0-3 0v7m-3-11v5"/>',star:'<path d="M20.8 14.2A8.7 8.7 0 0 1 9.8 3.1a8.8 8.8 0 1 0 11 11.1Z"/>',lamp:'<path d="M12 3v3m-5 5 5-5 5 5-2 7-3 3-3-3-2-7Zm0 0h10m-5 0v7m-3 0h6m-3 3v1"/>',arrow:'<path d="M19 12H5m6-6-6 6 6 6"/>',right:'<path d="M5 12h14m-6-6 6 6-6 6"/>',mark:'<path d="M6 4h12v17l-6-4-6 4V4Z"/>',search:'<circle cx="10.8" cy="10.8" r="6"/><path d="m15 15 5 5"/>',heart:'<path d="M3.5 12a5 5 0 0 1 8.5-5 5 5 0 0 1 8.5 5C19 15 12 20 12 20s-7-5-8.5-8Z"/>',leaf:'<path d="M4 20c4-7 9-8 14-13M7 17c-6-7 3-11 13-12-1 11-4 17-13 12Z"/>',plate:'<ellipse cx="12" cy="15" rx="9" ry="4"/><path d="M3 15v2c0 2 4 4 9 4s9-2 9-4v-2M9 13c-3-2-3-6 0-7 4 0 4 5 1 7m4-1c-2-3 0-7 3-6 2 1 1 5-1 6"/>',check:'<path d="m5 12 4 4L19 6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/>',close:'<path d="M6 6l12 12M18 6 6 18"/>',dua:'<path d="M7 12V7.2a1.4 1.4 0 0 1 2.8 0V12"/><path d="M9.8 12V6.2a1.4 1.4 0 0 1 2.8 0V12"/><path d="M12.6 12V6.8a1.4 1.4 0 0 1 2.8 0V13"/><path d="M15.4 12.6V9.4a1.4 1.4 0 0 1 2.8 0v5.8a5.4 5.4 0 0 1-5.4 5.4h-1.3a5.4 5.4 0 0 1-4.9-3.2l-1.2-2.9a1.3 1.3 0 0 1 2.3-1.2l.9 2.1"/>',coin:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9"/><path d="M9.6 9.9h3.1a1.9 1.9 0 0 1 0 3.8H9.9"/>',bookopen:'<path d="M12 6.6C10 5.1 7.5 4.7 4 4.9v13c3.5-.2 6 .2 8 1.7 2-1.5 4.5-1.9 8-1.7v-13c-3.5-.2-6 .2-8 1.7Z"/><path d="M12 6.6v13"/>',books:'<path d="M4 5h4.5v14H4z"/><path d="M9.5 6.6h4.4V19H9.5z"/><path d="M15 8.2h4.6V19H15z"/>',moonstar:'<path d="M20.6 14.4A8.7 8.7 0 0 1 9.6 3.4a8.8 8.8 0 1 0 11 11Z"/>',calendar:'<rect x="3.5" y="5.5" width="17" height="15" rx="2.5"/><path d="M8 3.5v4M16 3.5v4M3.5 10.5h17"/>',mosque:'<path d="M12 3.6c2.6 2 4 3.6 4 5.4H8c0-1.8 1.4-3.4 4-5.4Z"/><path d="M4 20.5v-8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8"/><path d="M3.5 20.5h17M10 20.5v-4a2 2 0 0 1 4 0v4"/>',volume:'<path d="M4 9.5h3.5L13 5.5v13L7.5 14.5H4z"/><path d="M16.5 9a4 4 0 0 1 0 6"/><path d="M19 6.5a7.5 7.5 0 0 1 0 11"/>',image:'<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m4.6 17.6 4.6-4.2 3.3 3 2.6-2.3 4.3 4"/>',download:'<path d="M12 4v10"/><path d="m8 10.6 4 4 4-4"/><path d="M5 19.5h14"/>',compass:'<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/>',route:'<circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/><path d="M9 6.5h5.5a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h6"/>',bell:'<path d="M18 16.5V11a6 6 0 0 0-12 0v5.5L4.5 19h15Z"/><path d="M10 19a2 2 0 0 0 4 0"/>',pen:'<path d="M4 20l1.2-4.2L16.4 4.6a2.1 2.1 0 0 1 3 3L8.2 18.8 4 20Z"/><path d="m14.6 6.4 3 3"/>',};
const icon=(name,cl='')=>`<svg class="ico ${cl}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const parts=[['home','الرئيسية','home'],['fasting','الصيام','star'],['quran','القرآن','book'],['dhikr','الأذكار','beads'],['more','المزيد','info']];
const swatch=(i,c='')=>`<span class="swatch ${c}">${icon(i)}</span>`;
const pill=(href,text,style='')=>`<a href="${href}" class="pill ${style}">${text}</a>`;
const subhead=(name,title,desc,color='')=>`<header class="subhead">${swatch(name,color)}<div><h1 tabindex="-1">${title}</h1><p>${desc}</p></div></header>`;
const narrow=(html)=>`<div class="narrow">${html}</div>`;
const srcLink=(url,name)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)}</a>`;
// في صفحات الاستخدام بنكتب اسم المصدر كنص عادي بدون رابط؛ الروابط كلها في صفحة المصادر.
const external=(url,name)=>esc(name);
const say=txt=>{$('#announcement').textContent=I.isEN()?(I.tr(txt)??txt):txt};
const PALETTES={green:['أخضر','#f8f3e8','#132822'],blue:['أزرق','#f2f5f8','#0f1e2a'],plum:['بنفسجي','#f7f3f8','#1c1524'],sand:['رملي','#faf6ed','#241c12']};
function currentPalette(){const p=st.get('palette','green');return PALETTES[p]?p:'green'}
function applyPalette(){document.documentElement.dataset.palette=currentPalette();applyTheme();return currentPalette()}
function applyTheme(){const theme=st.get('theme','light');document.documentElement.dataset.theme=theme;const b=$('#theme');b.innerHTML=icon(theme==='dark'?'sun':'moon');b.setAttribute('aria-label',theme==='dark'?'تفعيل الوضع النهاري':'تفعيل الوضع الليلي');const pal=PALETTES[document.documentElement.dataset.palette]||PALETTES.green;document.querySelector('meta[name=theme-color]').content=theme==='dark'?pal[2]:pal[1]}
$('#lang').addEventListener('click',()=>{I.setLang(I.isEN()?'ar':'en',st);render({focus:true})});
$('#theme').addEventListener('click',()=>{if(st.set('theme',document.documentElement.dataset.theme==='dark'?'light':'dark'))applyTheme();else say('لم يتم حفظ التفضيل في هذا المتصفح.')});
$('#view').addEventListener('click',e=>{const b=e.target.closest('[data-palette]');if(!b)return;if(!st.set('palette',b.dataset.palette)){say('لم يتم حفظ التفضيل في هذا المتصفح.');return}applyPalette();render({focus:true})});
const deps=()=>({icon,swatch,pill,subhead,narrow,esc,N,st,say,render,getCatalog,getQuranIndex,getSura,external,suraName,isEN:I.isEN});
async function need(...names){
 if(names.includes('journey')&&!X)await need('extras');
 for(const n of names){
  if(n==='extras'&&!X)X=(await load('extras')).extrasUI(deps());
  if(n==='journey'&&!J)J=(await load('journey')).journeyUI({...deps(),dailyCta:X.dailyCta});
  if(n==='reminders'&&!R)R=(await load('reminders')).remindersUI(deps());
  if(n==='prayerui'&&!P)P=(await load('prayerui')).prayerUI(deps());
  if(n==='audio'&&!A)A=(await load('audio')).audioUI(deps());
  if(n==='tasbih'&&!T)T=(await load('tasbih')).tasbihUI(deps());
  if(n==='library'&&!L)L=(await load('library')).libraryUI(deps());
  if(n==='fasting'&&!F)F=(await load('fasting')).fastingUI(deps());
  if(n==='zakat'&&!ZK)ZK=(await load('zakat')).zakatUI(deps());
  if(n==='qadr'&&!LQ)LQ=(await load('laylat')).qadrUI(deps());
  if(n==='salah'&&!SL)SL=(await load('salah')).salahUI(deps());
  if(n==='khatmdua'&&!KD)KD=(await load('khatmdua')).khatmDuaUI(deps());
  if(n==='guide'&&!GD)GD=(await load('guide')).guideUI(deps());
  if(n==='hijri'&&!HJ)HJ=(await load('hijri')).hijriUI(deps());
  if(n==='tajweed'&&!TJ)TJ=(await load('tajweed')).tajweedUI(deps());
  if(n==='khatma'&&!K)K=(await load('khatma')).khatmaUI(deps());
  if(n==='qibla'&&!Q)Q=(await load('qibla')).qiblaUI(deps());
  if(n==='offline'&&!O)O=(await load('offline')).offlineUI(deps());
  if(n==='content'&&!CONTENT)CONTENT=(await load('content')).CONTENT;
  if(n==='stories'&&!STORIES)STORIES=(await load('stories')).STORIES;
  if(n==='sunnah'&&!SUNNAH)SUNNAH=(await load('sunnah-content')).SUNNAH;
  if(n==='duas'&&!DUAS)DUAS=(await load('duas-content')).DUAS;
  if(n==='friday'&&!FRIDAY)FRIDAY=(await load('friday-content')).FRIDAY;
  if(n==='ruqyah'&&!RUQYAH)RUQYAH=(await load('ruqyah-content')).RUQYAH;
  if(n==='baqarah'&&!WIRD_BAQARA)WIRD_BAQARA=(await load('wird-content')).WIRD_BAQARA;
  if(n==='voice'&&!VOICE)VOICE=(await load('voice')).voiceUI(deps());
  if(n==='share'&&!G)G=(await load('share')).shareUI(deps());
  if(n==='dailyayah'&&!D){try{D=await load('daily-ayah')}catch{D=null}}
  if(n==='dailyhadith'&&!H){try{H=await load('daily-hadith')}catch{H=null}}
  if(n==='names'&&!NM)NM=(await load('names')).namesUI(deps());
  if(n==='hifz'&&!HF)HF=(await load('hifz')).hifzUI(deps());
  if(n==='quransearch'&&!QS)QS=(await load('quransearch')).quranSearchUI(deps());
 }
}
let pendingSura=null;
function initHome(){return `<section class="hero art"><div class="hero-bg" aria-hidden="true"></div><div class="hero-text"><div class="eyebrow">${icon('star','chev')} رحلة رمضان · ٣٠ يوم</div><h1 tabindex="-1">أثر</h1><p>رمضان يمضي، ويبقى أثرك</p>${pill('#journey',`ابدأ رحلة رمضان ${icon('arrow','chev')}`)}<div class="hero-alt"><a href="${dlPage()}">ثبّت التطبيق على هاتفك</a></div></div></section><div class="home-top">${dateBar()}${P.homeCard()}</div>${D?D.card():''}${H?H.card():''}<section aria-labelledby="explore"><div class="section-head"><h2 id="explore">رفيقك في رمضان</h2><p>اختر ما تحب تبدأ بيه</p></div><div class="home-sections"><div class="tiles">${[['quran','القرآن','book','المصحف كاملًا',''],['dhikr','الأذكار','beads','صباح ومساء ونوم','gold'],['prayer','المواقيت','moon','مواقيت الصلاة والأذان','blue'],['khatma','الختمة','mark','٣٠ جزء نتشاركها','gold'],['library','المكتبة','book','تفسير وحديث وسيرة','lilac'],['tasbih','السبحة','beads','عدّاد الذكر','green'],['qibla','القبلة','moon','اتجاه الكعبة','blue'],['duas','الأدعية','hands','من القرآن والسنة','rose'],['sunnah','السنة','star','أحاديث مختارة','blue'],['kids','للأطفال','lamp','قصص الصحابة وحكايات الطبيعة','lilac'],['gallery','صور تشاركها','lamp','أحاديث وآيات وأذكار وأدعية','gold']].map(([key,title,i,detail,c])=>`<a href="#${key}" class="tile">${swatch(i,c)}<span><b>${title}</b><small>${detail}</small></span><span class="arrow">${icon('arrow','chev')}</span></a>`).join('')}</div></div></section><div class="home-extras">${X.dailyCta()}${X.prophetsCta()}${R.homeCard()}</div>${bookmark?`<div class="tools home-bookmark">${pill(markHref(),`تابع القراءة ${icon('mark','chev')}`)}</div>`:''}`}
function getCatalog(){if(catalog)return catalog;catalog=Promise.all(['./assets/tanzil-uthmani.txt','./assets/tanzil-metadata.xml'].map(async u=>{const r=await fetch(u);if(!r.ok)throw new Error('Quran data');return r.text()})).then(([raw,xml])=>{const d=new DOMParser().parseFromString(xml,'application/xml');const suras=Array.from(d.querySelectorAll('suras > sura'),s=>({n:+s.getAttribute('index'),name:s.getAttribute('name'),length:+s.getAttribute('ayas'),v:[]}));if(suras.length!==114)throw new Error('Quran metadata');let num=0;for(const l of raw.split(/\r?\n/)){const m=/^(\d+)\|(\d+)\|(.+)$/u.exec(l);if(!m)continue;const s=suras[+m[1]-1];if(!s||s.v.length+1!==+m[2])throw new Error('Quran sequence');s.v.push(m[3]);num++}if(num!==6236||suras.some(s=>s.v.length!==s.length))throw new Error('Quran count');suras.pages=Array.from(d.querySelectorAll('pages > page'),p=>({n:+p.getAttribute('index'),s:+p.getAttribute('sura'),a:+p.getAttribute('aya')}));if(suras.pages.length!==604)throw new Error('Quran pages');return suras}).catch(e=>{catalog=null;throw e});return catalog}
let qIdx=null;const suraCache=new Map();
const p3s=n=>String(n).padStart(3,'0');
function getQuranIndex(){if(qIdx)return qIdx;qIdx=fetch('./assets/quran/index.json').then(r=>{if(!r.ok)throw new Error('Quran index');return r.json()}).catch(e=>{qIdx=null;throw e});return qIdx}
function getSura(n){if(!(n>=1&&n<=114))return Promise.resolve(null);if(suraCache.has(n))return suraCache.get(n);const p=fetch(`./assets/quran/s/${p3s(n)}.json`).then(r=>{if(!r.ok)throw new Error('Quran sura');return r.json()}).catch(e=>{suraCache.delete(n);throw e});suraCache.set(n,p);return p}
function refText(ref,src){if(!src)return '';return ref[1]?(src.v[`${ref[0]}:${ref[1]}`]||''):(src.full[ref[0]]||'')}
function counter(k,total){const current=counts[k]??0;return `<div class="counter" data-counter="${k}"><span aria-live="polite">${N(current)} من ${N(total)}</span><div><button type="button" class="reset" data-count="${k}" data-reset="true" aria-label="إعادة العدّ">إعادة</button><button type="button" class="pill primary" data-count="${k}" data-limit="${total}" ${current>=total?'disabled':''}>${current>=total?'تمّ':'+ مرّة'}</button></div></div>`}
function religious(r,src=null,group=''){return `<article class="card"><h2>${esc(r.title)}</h2>${r.note?`<p class="smallnote">${esc(r.note)}</p>`:''}<div class="quote">${r.text?`<p>${esc(r.text)}</p>`:`<ul>${(r.refs||[]).map(ref=>`<li>${esc(refText(ref,src))}</li>`).join('')}</ul>`}</div>${r.ex?`<div class="explain"><b>شرح مبسط</b><p>${esc(r.ex)}</p></div>`:''}<div class="cites">${(r.sources||[]).map(s=>external(s.url,s.label)).join('')}${r.refs&&src?r.refs.map(ref=>`<a href="#quran/${ref[0]}${ref[1]?`/${ref[1]}`:''}">${esc(src.names[ref[0]]||'')}${ref[1]?` ${N(ref[1])}`:''}</a>`).join('')+external(tanzilUrl,'النص: مشروع تنزيل'):''}</div>${r.count?counter(`${group}-${r.id}`,r.count):''}</article>`}
const norm=s=>s.normalize('NFKD').replace(/\p{M}|ـ/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replaceAll('ة','ه').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim().replace(/^سوره\s+/,'');
function suraList(c){return c.map(s=>`<a href="#quran/${s.n}" class="sura"><span class="badge">${N(s.n)}</span>${esc(suraName(s.n)||s.name)}<small>${N(s.length)} آية</small>${icon('arrow','chev')}</a>`).join('')||'<p class="msg">لا توجد سورة بهذا الاسم أو الرقم.</p>'}
function audioResume(c){
 const a=st.get('audio',{})||{};
 if(!a.s||a.s<1||a.s>114)return '';
 const su=c[a.s-1];if(!su)return '';
 const n=Math.max(1,Math.min(su.length,a.a||1));
 return pill(`#quran/${a.s}/${n}`,`${icon('arrow','chev')} كمّل التلاوة من ${esc(su.name)} · آية ${N(n)}`,'soft');
}
const markHref=()=>bookmark?(bookmark.m==='page'&&bookmark.p?`#quran/p/${bookmark.p}`:`#quran/${bookmark.s}/${bookmark.a}`):'#quran';
let verses=null;
function getVerses(){if(verses)return verses;verses=fetch('./assets/verses-used.json').then(r=>{if(!r.ok)throw new Error('verses');return r.json()}).catch(e=>{verses=null;throw e});return verses}
function pageOf(pages,s,a){let lo=0,hi=pages.length-1,ans=1;while(lo<=hi){const m=(lo+hi)>>1;const p=pages[m];if(p.s<s||(p.s===s&&p.a<=a)){ans=p.n;lo=m+1}else hi=m-1}return ans}
function ayahsOf(c,p){const pages=c.pages,cur=pages[p-1],next=pages[p];const out=[];let s=cur.s,a=cur.a;
 while(s<=114){const sura=c[s-1];if(!sura)break;
  for(let i=a;i<=sura.length;i++){if(next&&s===next.s&&i>=next.a)return out;out.push({s,a:i,text:sura.v[i-1]})}
  s++;a=1;if(next&&s>next.s)break}
 return out}
function modePills(s,p){return `<div class="row-btns modes"><a class="pill ${s?'':'primary'}" href="#quran/${s||''}">آية آية</a><a class="pill ${s?'primary':''}" href="#quran/p/${p}">صفحة المصحف</a></div>`}
function quranIndex(idx){
 const suras=idx.suras,pages=idx.pages;
 const p=bookmark?(bookmark.m==='page'&&bookmark.p?bookmark.p:pageOf(pages,bookmark.s,bookmark.a)):1;
 return `${subhead('book','القرآن الكريم','المصحف كاملًا بالرسم العثماني، مع علامة للعودة إلى موضع القراءة.')}
 <a class="card cat-card khatma-entry" href="#khatma">${swatch('mark','gold')}<div><b>الختمة</b><small>٣٠ جزء نتشاركها · احجز جزءك واقراه</small></div>${icon('arrow','chev')}</a>
 <a class="card cat-card" href="#hifz">${swatch('book','green')}<div><b>حفظ السور</b><small>اختار سورة، خبّي الآيات، وامتحن نفسك</small></div>${icon('arrow','chev')}</a>
 <a class="card cat-card" href="#quran/search">${swatch('search','green')}<div><b>بحث في القرآن</b><small>اكتب أي كلمة لتظهر لك كل الآيات التي فيها</small></div>${icon('arrow','chev')}</a>
 <div class="reader-tools">${bookmark?pill(markHref(),`${icon('mark','chev')} تابع ${bookmark.m==='page'?'من صفحة '+N(bookmark.p):'من '+esc(suras[bookmark.s-1]?.name??'')+' · '+N(bookmark.a)}`,'soft'):''}${audioResume(suras)}</div>
 ${modePills('',p)}
 <label class="searchbar">${icon('search')}<input id="surasearch" type="search" aria-label="ابحث عن سورة بالاسم أو الرقم" placeholder="ابحث عن سورة بالاسم أو الرقم" autocomplete="off"></label>
 <div class="suras" id="suras">${suraList(suras)}</div>
 <div class="cites">${external(tanzilUrl,'النص: مشروع تنزيل')}${external(metaUrl,'بيانات السور والأجزاء')}</div>`}
function quranSura(S,s,a,pages,opener){
 
 return narrow(`${subhead('book',I.isEN()?`Surah ${esc(suraName(s)||S.name)}`:`سورة ${esc(S.name)}`,I.isEN()?`${N(S.length)} verses · Uthmani text from the Tanzil Project`:`${N(S.length)} آية · النص العثماني من مشروع تنزيل`)}${A.bar(S)}
 <div class="reader-tools">${pill('#quran',`${icon('right','chev')} فهرس السور`)}${pill(`#hifz/${s}`,`${icon('star','chev')} اختبر حفظك`)}<button class="pill" type="button" data-entrans aria-pressed="${enTransOn()}">${enTransOn()?'English ✓':'English'}</button><button class="pill" type="button" data-font="2" aria-label="تكبير نص القرآن">+ تكبير</button><button class="pill" type="button" data-font="-2" aria-label="تصغير نص القرآن">− تصغير</button></div>
 ${modePills(s,pageOf(pages,s,a||1))}
 <div class="card reader">${S.v.map((raw,i)=>{const basmala=raw.split(' ',4).join(' ');const bare=x=>x.normalize('NFD').replace(/\p{M}/gu,'');const separated=i===0&&s!==1&&s!==9&&bare(basmala)===bare(opener)&&raw.length>basmala.length+1;const n=i+1;return `${separated?`<p class="verse">${esc(basmala)}</p>`:''}<div class="verse-row" id="ayah-${n}"><p class="verse">${esc(separated?raw.slice(basmala.length+1):raw)} <span class="verse-index" aria-label="آية ${N(n)}">${N(n)}</span></p><button class="mark" type="button" data-mark="${s}:${n}" aria-label="علامة عند الآية ${N(n)}" aria-pressed="${bookmark?.s===s&&bookmark?.a===n&&bookmark?.m!=='page'}">${icon('mark','chev')}</button></div>`}).join('')}</div>
 <div class="pagination">${s>1?pill(`#quran/${s-1}`,`${icon('right','chev')} السورة السابقة`):'<span></span>'}${s<114?pill(`#quran/${s+1}`,`السورة التالية ${icon('arrow','chev')}`):''}</div>
 <div class="cites">${external(tanzilUrl,'مصدر النص والرخصة: مشروع تنزيل')}</div>`)}
const enTransCache=new Map();
function enTransFor(s){if(enTransCache.has(s))return enTransCache.get(s);const p=fetch('./assets/quran-en/'+p3s(s)+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{enTransCache.delete(s);throw e});enTransCache.set(s,p);return p}
const EN_TRANS_CREDIT='<div class="cites en-credit"><span class="smallnote">English translation of the meanings: Noor International Center, version V1.1.2 — via QuranEnc.com. This is a translation of the meanings of the Quran, not the Quran itself.</span><a href="https://quranenc.com/en/home/about/usage" target="_blank" rel="noopener">Terms</a></div>';
const enTransOn=()=>st.get('en.trans',I.isEN());
async function bindTranslation(s){
 const reader=document.querySelector('#view .card.reader');
 if(!reader||!enTransOn())return;
 let d=null;
 try{d=await enTransFor(s)}catch{return}
 for(const row of reader.querySelectorAll('.verse-row')){
  const n=Number((row.id||'').replace('ayah-',''));
  if(!n||row.querySelector('.verse-en'))continue;
  const t=(d.v||[])[n-1];if(!t)continue;
  const notes=((d.f||[])[n-1]||'').trim();
  const p=document.createElement('p');
  p.className='verse-en';
  p.innerHTML=esc(t).replace(/\[(\d+)\]/g,'<sup>[$1]</sup>');
  const holder=row.querySelector('.verse')||row;
  holder.insertAdjacentElement('afterend',p);
  if(notes){
   const det=document.createElement('details');
   det.className='verse-notes';
   const cnt=(t.match(/\[(\d+)\]/g)||[]).length;
   det.innerHTML='<summary>Notes'+(cnt?' ('+cnt+')':'')+'</summary><p>'+esc(notes)+'</p>';
   p.insertAdjacentElement('afterend',det);
  }
 }
 const card=reader;
 if(!card.querySelector('.en-credit'))card.insertAdjacentHTML('beforeend',EN_TRANS_CREDIT);
}


// بعض الصفحات بتبني محتواها بعد الرسم (الختمة، التنبيهات، التنزيل، آية اليوم)،
// فالمراقب ده بيترجم أي جزء جديد يظهر بدل ما يفضل عربي في واجهة إنجليزي.
let enMO=null, enTimer=null, enApplying=false;
function armWatcher(){
 if(enMO)return;
 enMO=new MutationObserver(()=>{
  if(enApplying||!I.isEN())return;
  clearTimeout(enTimer);
  enTimer=setTimeout(()=>{enApplying=true;I.apply(V);enApplying=false},80);
 });
 enMO.observe(V,{childList:true,subtree:true,characterData:true});
}

const tafsirCache=new Map();
function tafsirFor(n){if(tafsirCache.has(n))return tafsirCache.get(n);const p=fetch(`./assets/tafsir/${p3s(n)}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{tafsirCache.delete(n);throw e});tafsirCache.set(n,p);return p}
const TAFSIR_NOTE='التفسير: التفسير الميسر — صادر عن مجمع الملك فهد لطباعة المصحف الشريف، عن طريق QuranEnc.com';
// سطر «تفسير» تحت كل آية: مقفول افتراضيًا، وبيحمّل تفسير السورة مرة واحدة أول ما يتفتح
function bindTafsir(s){
 const reader=document.querySelector('#view .card.reader');
 if(!reader||reader.dataset.tafsirBound)return;
 reader.dataset.tafsirBound='1';
 for(const row of reader.querySelectorAll('.verse-row')){
  const n=Number((row.id||'').replace('ayah-',''));
  if(!n||row.querySelector('[data-tafsir]'))continue;
  const btn=document.createElement('button');
  btn.type='button';btn.className='tafsir-btn';btn.dataset.tafsir=n;btn.setAttribute('aria-expanded','false');btn.textContent='معنى الآية';btn.setAttribute('aria-label','معنى الآية');
  const box=document.createElement('div');
  box.className='tafsir';box.id=`tafsir-${n}`;box.hidden=true;
  row.appendChild(btn);row.appendChild(box);
 }
 const note=document.createElement('p');
 note.className='smallnote tafsir-note';note.textContent=TAFSIR_NOTE;
 reader.insertAdjacentElement('afterend',note);
 reader.addEventListener('click',async e=>{
  const b=e.target.closest('[data-tafsir]');if(!b)return;
  // الدوسة دي ما توصلش للي فوق: أي إعادة رسم بتقفل البلوك اللي اتفتح للتو
  e.stopPropagation();
  const n=Number(b.dataset.tafsir);const box=document.getElementById(`tafsir-${n}`);if(!box)return;
  if(!box.hidden){box.hidden=true;b.setAttribute('aria-expanded','false');return}
  box.hidden=false;b.setAttribute('aria-expanded','true');
  if(box.dataset.filled)return;
  box.textContent='…';
  try{const d=await tafsirFor(s);box.textContent=d.v[n-1]||'';box.dataset.filled='1'}
  catch{box.textContent='التفسير محتاج اتصال بالإنترنت أول مرة.'}
 });
 // الآية اللي جاية من كارت «آية اليوم»: بنفتح معناها على طول
 const parts=(location.hash.slice(1)||'').split('/');
 const target=parts[0]==='quran'&&parts.length>2?Number(parts[2]):0;
 if(Number.isInteger(target)&&target>0){
  const btn0=reader.querySelector(`[data-tafsir="${target}"]`);
  if(btn0&&btn0.getAttribute('aria-expanded')==='false')btn0.click();
 }
}
function quranPageView(c,p){
 const pages=c.pages,cur=pages[p-1],ay=ayahsOf(c,p);
 const opener=c[0].v[0],bare=x=>x.normalize('NFD').replace(/\p{M}/gu,'');
 let html='',last=0;
 for(const x of ay){
  if(x.s!==last){
   last=x.s;
   html+=`<h3 class="mushaf-sura">سورة ${esc(c[x.s-1].name)}</h3>`;
   if(x.s!==1&&x.s!==9&&x.a===1){const b=c[x.s-1].v[0].split(' ',4).join(' ');if(bare(b)===bare(opener))html+=`<p class="mushaf-basmala">${esc(b)}</p>`}
  }
  let t=x.text;
  if(x.a===1&&x.s!==1&&x.s!==9){const b=t.split(' ',4).join(' ');if(bare(b)===bare(opener)&&t.length>b.length+1)t=t.slice(b.length+1)}
  html+=`<span class="mushaf-ayah">${esc(t)}<span class="verse-index">${N(x.a)}</span></span> `;
 }
 const saved=bookmark&&bookmark.m==='page'&&bookmark.p===p;
 return narrow(`${subhead('book',`صفحة ${N(p)}`,`${esc(c[cur.s-1].name)} · صفحة ${N(p)} من ٦٠٤ · الرسم العثماني من مشروع تنزيل`)}
 <div class="reader-tools">${pill('#quran',`${icon('right','chev')} فهرس السور`)}<button class="pill ${saved?'primary':''}" type="button" data-savemark="${cur.s}:${cur.a}:${p}" aria-pressed="${saved?'true':'false'}">${icon('mark','chev')} احفظ موضعي هنا</button><button class="pill" type="button" data-font="2" aria-label="تكبير نص القرآن">+ تكبير</button><button class="pill" type="button" data-font="-2" aria-label="تصغير نص القرآن">− تصغير</button></div>
 ${modePills(cur.s,p)}
 <div class="card reader mushaf" id="mushaf-page">${html}</div>
 <div class="pagination">${p>1?pill(`#quran/p/${p-1}`,`${icon('right','chev')} الصفحة السابقة`):'<span></span>'}${p<604?pill(`#quran/p/${p+1}`,`الصفحة التالية ${icon('arrow','chev')}`):''}</div>
 <p class="smallnote">الزر بيحفظ مكانك بالصفحة، وترجع له من فهرس السور في أي وقت.</p>
 <div class="cites">${external(tanzilUrl,'مصدر النص والرخصة: مشروع تنزيل')}</div>`)}
function duasPage(src,cat){
 const pills=`<div class="row-btns modes">${[['','الكل'],...DUAS.map(c=>[c.id,c.title])].map(([k,t])=>`<a class="pill ${cat===k?'primary':''}" href="#duas${k?'/'+k:''}">${esc(t)}</a>`).join('')}</div>`;
 const show=cat?DUAS.filter(c=>c.id===cat):DUAS;
 if(!show.length)return duasPage(src,'');
 const body=show.map(c=>`<section><h2 class="sec-title">${esc(c.title)}</h2><div class="stack">${c.items.map(r=>religious(r,src,'dua-'+c.id)).join('')}</div></section>`).join('');
 return narrow(`${subhead('hands','الأدعية','أدعية من القرآن والسنة لأحوال مختلفة، ومع كل دعاء مصدره ورقمه.','rose')}${pills}${body}`)}
function sunnahPage(src){
 const items=SUNNAH.map(r=>({id:r.id,title:r.title,text:r.text,note:r.who,sources:r.source?[r.source]:[],ex:r.ex}));
 return narrow(`${subhead('star','السنة والحديث','أحاديث مختارة في الأخلاق والمعاملات، وكل حديث معاه شرح مبسط.','blue')}<div class="stack">${items.map(r=>religious(r,src,'sunnah')).join('')}</div><p class="smallnote">نص كل حديث منقول بلفظه من مصدره، والشرح المبسط صياغة توضّح المعنى بلغة سهلة.</p>`)}
async function fridayPage(src){
 await need('friday');
 const f=FRIDAY;
 const salawat=f.salawat.map(x=>`<article class="card"><h2>${esc(x.title)}</h2><div class="quote"><p>${esc(x.text)}</p></div><div class="cites">${x.source?external(x.source.url,x.source.label):''}${x.note?`<span class="smallnote">${esc(x.note)}</span>`:''}</div>${x.count?counter('salawat-'+x.id,x.count):''}</article>`).join('');
 return narrow(`${subhead('star','يوم الجمعة','سورة الكهف، وفضل اليوم، وصيغ الصلاة على النبي ﷺ، وأدعية.','gold')}
 <a class="card cat-card" href="#quran/18">${swatch('book','blue')}<div><b>سورة الكهف</b><small>${esc(f.kahf.note)}</small></div>${icon('arrow','chev')}</a>
 <div class="cites">${external(f.kahf.source.url,f.kahf.source.label)}</div>
 <div class="stack">${f.virtues.map(r=>religious(r,src,'friday')).join('')}</div>
 <h2 class="sec-title">الصلاة على النبي ﷺ</h2>
 <div class="stack">${salawat}</div>
 <h2 class="sec-title">أدعية</h2>
 <div class="stack">${f.duas.map(r=>religious(r,src,'friday-dua')).join('')}</div>`)}
function ruqyahPage(src){
 const items=RUQYAH.items.map(r=>({id:r.id,title:r.title,text:r.text,refs:r.refs,note:r.note,sources:r.source?[r.source]:[]}));
 return narrow(`${subhead('hands','الرقية الشرعية','آيات من القرآن وأدعية ثابتة عن النبي ﷺ، والشفاء من الله.','blue')}<p class="smallnote">${esc(RUQYAH.intro)}</p><div class="stack">${items.map(r=>religious(r,src,'ruqyah')).join('')}</div>`)}
function baqarahPage(){
 const W=WIRD_BAQARA;const done=st.get('wird.baqara',[]);
 const rows=W.parts.map(p=>{const isDone=done.includes(p.n);return `<div class="wird-row${isDone?' is-done':''}"><a href="#quran/2/${p.from}"><b>${esc(p.label)}</b><small>آية ${N(p.from)} إلى ${N(p.to)}</small></a><button type="button" class="pill${isDone?' primary':''}" data-wird="${p.n}" aria-pressed="${isDone?'true':'false'}">${isDone?'أتممت':'علّم كمقروء'}</button></div>`}).join('');
 const pct=Math.round(done.length/W.parts.length*100);
 return narrow(`${subhead('book','ورد سورة البقرة','البقرة ٢٨٦ آية، ٨ أوراد، وكل ورد في حدود ٣٦ آية.','green')}
 <p class="smallnote">${esc(W.intro)}</p>
 <article class="card"><div class="row"><b>${N(done.length)} من ${N(W.parts.length)}</b><span class="khatma-pct">${N(pct)}٪</span></div><div class="khatma-bar" role="img" aria-label="${N(done.length)} من ${N(W.parts.length)} ورد مقروء"><span style="width:${pct}%"></span></div></article>
 <article class="card"><h2>الأوراد</h2><div class="wird-list">${rows}</div></article>
 <div class="stack">${W.virtues.map(r=>religious(r,null,'wird'))}</div>`)}
async function kids(idx){const stories=STORIES;const top=`${subhead('lamp','للأطفال','قصص الصحابة وحكايات من الطبيعة، للقراءة معًا، وفكرة بسيطة نجربها.','lilac')}${pill('#prophets','قصص الأنبياء','soft')}`;
 if(idx===null){const tile=(s,i)=>`<a class="card story-tile" href="#kids/${i}"><figure class="tile-photo"><img src="./assets/nature/${s.hero.img.src}" alt="${esc(s.hero.img.alt)}" width="1000" height="667" loading="lazy"></figure><div class="tile-body"><b>${esc(s.title)}</b><small>${esc(s.kind)} · ${N(s.minutes)} دقائق قراءة</small><p class="story-intro">${esc(s.intro)}</p><span class="more-link">كمّل قراية ${icon('arrow','chev')}</span></div></a>`;const groups=[['قصص الصحابة','حكايات الصحابة، ونص الحديث المذكور مع كل حكاية.',s=>s.kind.includes('الصحابة')],['حكايات من الطبيعة','من آيات القرآن وحكايات خيالية، بصور من الطبيعة.',s=>!s.kind.includes('الصحابة')]];const secs=groups.map(([title,desc,match])=>{const list=stories.map((s,i)=>[s,i]).filter(([s])=>match(s));return list.length?`<div class="section-head"><h2>${title}</h2><p>${desc}</p></div><div class="story-grid">${list.map(([s,i])=>tile(s,i)).join('')}</div>`:''}).join('');return narrow(`${top}${secs}`)}
 const r=stories[idx];let verses='';
 if(r.refs&&r.refs.length){try{const c=await Promise.all(r.refs.map(([su])=>getSura(su)));verses=`<div class="story-verses">${r.refs.map(([s,a],i)=>`<p class="quote">${esc(c[i].v[a-1])} <span class="verse-index">${N(a)}</span></p>`).join('')}</div><div class="cites">${r.refs.map(([s,a],i)=>`<a href="#quran/${s}/${a}">${esc(c[i].name)} · ${N(a)}</a>`).join('')}${external(tanzilUrl,'النص: مشروع تنزيل')}</div>`}catch{verses=''}}
 const noCredit=lic=>/public domain|cc0|ملكية عامة/i.test(String(lic||''));
const creditLine=c=>{if(!c||noCredit(c.license))return '';return `صورة: ${esc(c.who||'')} · ${esc(c.license||'')}`};
const fig=im=>{const cl=creditLine(im.credit);return `<figure class="story-photo"><img src="./assets/nature/${im.src}" alt="${esc(im.alt)}" width="1000" height="667" loading="lazy"><figcaption>${esc(im.caption)}${cl?`<br><span class="credit">${cl}</span>`:''}</figcaption></figure>`};
 const body=r.body.map(blk=>{
  if(blk.img)return fig(blk.img);
  if(blk.q)return `<blockquote class="hadith-quote"><p>${esc(blk.q)}</p><footer>${external(blk.src.url,blk.src.label)}</footer></blockquote>`;
  return `<h3>${esc(blk.h)}</h3><p>${esc(blk.p)}</p>`;
 }).join('');
 return narrow(`${top}<article class="card story">
 ${fig(r.hero.img)}
 <div class="story-meta"><span class="status-chip">${esc(r.kind)}</span><span class="smallnote">${N(idx+1)} من ${N(stories.length)} · ${N(r.minutes)} دقائق قراءة</span></div>
 <h2>${esc(r.title)}</h2>
 <p class="story-lead">${esc(r.intro)}</p>
 ${body}
 <aside class="lesson"><b>ماذا نجرّب اليوم؟</b><p>${esc(r.lesson)}</p></aside>
 ${r.sources&&r.sources.length?`<div class="cites"><span class="smallnote">النص الحديثي منقول بلفظه من المصدر، وسياق الحكاية صياغة مبسطة للأطفال.</span>${r.sources.map(x=>external(x.url,x.label)).join('')}</div>`:'<p class="smallnote">حكاية مكتوبة لأثر، وليست رواية دينية.</p>'}
 ${verses}
 <div class="pagination">${idx>0?pill(`#kids/${idx-1}`,`${icon('right','chev')} الحكاية السابقة`):'<span></span>'}${idx<stories.length-1?pill(`#kids/${idx+1}`,`الحكاية التالية ${icon('arrow','chev')}`):pill('#kids','كل الحكايات')}</div>
 </article>`)}
function more(){
 const GROUPS=[
  ['القرآن والذكر',[['khatma','الختمة','mark','gold'],['hifz','الحفظ','book','green'],['khatmdua','دعاء الختم','dua','green'],['baqarah','البقرة','bookopen','green'],['tajweed','التجويد','pen','green'],['names','الأسماء','star','gold'],['ruqyah','الرقية','heart','blue'],['tasbih','السبحة','beads','green'],['duas','الأدعية','hands','rose']]],
  ['العبادة والمواقيت',[['prayer','المواقيت','moon','blue'],['salah','الصلوات','check','blue'],['fasting','الصيام','sun','gold'],['zakat','الزكاة','coin','green'],['qibla','القبلة','arrow','blue'],['reminders','التنبيهات','bell','gold'],['voice','الصوت','volume','gold']]],
  ['المواسم',[['qadr','القدر','moonstar','gold'],['hijri','المناسبات','calendar','gold'],['friday','الجمعة','mosque','gold'],['journey','الرحلة','route','']]],
  ['المكتبة',[['library','المكتبة','books','lilac'],['sunnah','السنة','leaf','blue'],['kids','الأطفال','lamp','lilac'],['gallery','الصور','image','gold']]],
  ['التطبيق',[['offline','التنزيل','download','green'],['guide','الدليل','compass','gold'],['info','عن أثر','info','']]]
 ];
 const cur=currentPalette();
 const palSec=`<section class="more-sec"><h2 class="more-sec-title">لون التطبيق</h2><div class="pal-row">${Object.entries(PALETTES).map(([k,v])=>`<button class="pal" type="button" data-palette="${k}" aria-pressed="${k===cur}"><span class="pal-dot pal-${k}"></span><b>${v[0]}</b></button>`).join('')}</div><p class="smallnote">اللون بيتحفظ على الجهاز، وبيشتغل مع الوضع النهاري والليلي.</p></section>`;
 return narrow(`<header class="more-head"><h1 tabindex="-1">المزيد</h1><p>كل أقسام أثر في مكان واحد.</p></header>${palSec}${GROUPS.map(([title,items])=>`<section class="more-sec"><h2 class="more-sec-title">${title}</h2><div class="more-grid">${items.map(([k,t,i,c])=>`<a class="more-tile" href="#${k}">${swatch(i,c)}<b>${t}</b></a>`).join('')}</div></section>`).join('')}`);
}
function allCredits(){const seen=new Map();for(const st of STORIES){for(const im of [st.hero&&st.hero.img,...st.body.filter(x=>x.img).map(x=>x.img)]){if(im&&im.credit&&!seen.has(im.src))seen.set(im.src,im.credit)}}return [...seen.values()]}
function info(){const external=srcLink;return narrow(`${subhead('info','عن أثر','عن المصادر وحفظ البيانات والعمل دون إنترنت.') }<div class="stack sources"><article class="card"><h2>دون إنترنت</h2><p id="off-status">${offlineCopy()}</p><p>افتح التطبيق مرة وأنت متصل وانتظر اكتمال الحفظ. بعد ذلك تعمل أقسام التطبيق داخله دون إنترنت، ما دامت بيانات الموقع محفوظة في المتصفح. التلاوات والأذان والمكتبة تحتاج اتصالًا لأنها متدفقة من مصادرها.</p></article><article class="card"><h2>المصادر</h2><p>نص القرآن بالرسم العثماني وبيانات السور من ${external(tanzilUrl,'مشروع تنزيل')}. ${external('./assets/tanzil-uthmani.txt','النص الأصلي وإشعار حقوق النشر')} · ${external(metaUrl,'بيانات القرآن')}.</p><p>الأذكار من «حصن المسلم» للأستاذ سعيد بن علي بن وهف القحطاني، ورقم كل ذكر هو رقمه في الكتاب على ${external('https://sunnah.com/hisn','سنّة.كوم')}، ويظهر رابط المصدر تحت كل ذكر.</p><p>الأحاديث والأدعية من صحيح البخاري وصحيح مسلم وسنن أبي داود وسنن الترمذي وسنن ابن ماجه، برقم المرجع ورابطه. ونص كل حديث منقول بلفظه، والشرح المبسط الموجود تحته صياغة توضّح معناه بلغة سهلة وليس نصًّا منقولًا.</p><p>أذكار النوم من «حصن المسلم» بأرقامها (٩٩ إلى ١٠٨)، وفضل سورة الملك من سنن الترمذي ٢٨٩١. الرقية الشرعية آيات قرآنية وأحاديث بأرقامها (البخاري ٥٠١٧ و٥٦٧٥، مسلم ٢١٨٦، الترمذي ٢٠٨٣). صفحة يوم الجمعة فيها فضل اليوم (مسلم ٨٥٤، البخاري ٩٣٥، أبو داود ١٠٤٧) وصيغ الصلاة على النبي ﷺ (البخاري ٣٣٧٠ و٣٣٦٩، مسلم ٤٠٦)، وفضل سورة الكهف رواه الحاكم (٣٣٩٢) والبيهقي (٦٢٠٩) وصححه الألباني.</p><p>المواقيت محسوبة داخل التطبيق فلكيًا من مواضع الشمس، والطريقة والمكان معروضان في صفحة المواقيت حتى تراجعها. التلاوات متدفقة من ${external('https://everyayah.com/','everyayah.com')}.</p><p>تسجيلات الأذان كلها من ويكيميديا كومنز، وكل واحد منها برخصته:</p><ul class="credits">${ADHAN.map(a=>`<li>${esc(a.name)} — تسجيل ${external(a.page,a.who)} · ${external(a.licurl,a.lic)}</li>`).join('')}</ul><p>صوت الإقامة من تسجيل «Iqama during Ramadan» لـdaSupremo على ${external('https://commons.wikimedia.org/wiki/File:Iqama_during_Ramadan.wav','ويكيميديا كومنز')}، برخصة ${external('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')}. وأذان الفجر بالتثويب من مكتبة ${external('https://islamhouse.com/ar/audios/808260/','«الأذان بأصوات متعددة»')} على IslamHouse.com. وأصوات مدفع الإفطار والإمساك من ${external('https://archive.org/details/Red_Library_Guns_Artillery','«Red Library: Guns Artillery»')} على أرشيف الإنترنت، ملكية عامة ${external('https://creativecommons.org/publicdomain/zero/1.0/','CC0 1.0')}.</p><p>الدعاء بعد الأذان بصوت الشيخ سليمان الشويهي، من حصن المسلم الصوتي، مصدره ${external('https://islamhouse.com/','IslamHouse.com')}. وزيادة «إنك لا تخلف الميعاد» ليست في رواية البخاري المشهورة، وجاءت في بعض النسخ وفي سنن البيهقي، وضعّفها الألباني.</p><p>خطوط القراءة في المكتبة: أميري (خط المصحف) ونسخ وكوفي وخط الواجهة، وكلها بترخيص SIL Open Font License المجاني للاستخدام والتوزيع.</p><p>كتب المكتبة نصوصها كاملة داخل التطبيق، وكل كتاب مكتوب في أوله مصدره وطبعته: العقيدة الواسطية ومختصر سيرة الرسول ﷺ من ويكي مصدر، وتفسير البغوي من quran.com، والأربعون النووية من سنّة.كوم. كل هذه الكتب لمؤلفين ماتوا قبل قرون، ونصوصها في الملك العام.</p><p>الأصول الثلاثة لمحمد بن عبد الوهاب (ت ١٢٠٦هـ): المتن كما كتبه المؤلف، من طبعة «مؤلفات الشيخ محمد بن عبد الوهاب» الجزء الأول (جامعة الإمام محمد بن سعود)، من غير حواشي الطبع ولا ترقيم صفحاته.</p><p>الآجرومية لابن آجروم (ت ٧٢٣هـ): المتن فقط، من غير مقدمة المحقق ولا حواشيه ولا ترقيم طبعته، مأخوذة من نسخة المكتبة الشاملة (كتاب ١١٣٧١).</p><p>قصص الصحابة صياغة مبسطة مبنية على الأحاديث المذكورة معها، ونص الحديث منقول بلفظه. الحكايات الخيالية مميّزة بوضوح ولا تُنسب للدين. قصص الأنبياء حكايات طويلة مبنية على آيات القرآن والحديث الصحيح فقط: مشاهد موسّعة بلغة بسيطة، وفي آخر كل جزء أرقام الآيات، وسطر يوضّح ما جاء من الحديث. ولا فيها روايات إسرائيلية ولا أحاديث ضعيفة، وما لم يقله القرآن تركناه من غير تخمين. ويُحمَّل الملف عند فتح صفحة القصص، لا مع أول فتح للتطبيق.</p></article><article class="card"><h2>علامة القراءة والتفضيلات</h2><p>لا يتطلب التطبيق حسابًا. تُحفظ علامة القراءة وحجم خط المصحف والوضع الليلي وتقدّم الرحلة وسجلّ الأثر وعدّاد السبحة والقارئ المختار في متصفحك، ولا يرسلها التطبيق إلى أي خادم.</p><p>للإضافة إلى شاشة الهاتف، افتح قائمة المتصفح واختر «إضافة إلى الشاشة الرئيسية» إذا كان الخيار متاحًا.</p><p>تنبيهات اليوم تُحفظ على الجهاز كذلك، ويمكن إيقاف أي واحد منها أو فتحه من صفحة التنبيهات.</p><p>${pill('#reminders','تنبيهات اليوم')}</p></article><article class="card"><h2>الصور</h2><p>كل صور الحكايات من ويكيميديا كومنز، واسم صاحب كل صورة ورخصتها مكتوبين تحتها وفي القائمة دي. لا تُصوّر الصور نبيًّا ولا صحابيًّا ولا أي شخصية، بل طبيعة وأماكن وأشياء. الرسمة الكبيرة في أول التطبيق صُمّمت خصيصًا لأثر.</p><ul class="credits">${allCredits().map(c=>`<li>${external(c.page,c.who)} · ${external(c.licurl,c.license)}</li>`).join('')}</ul></article></div>`)}

function infoEN(){const external=srcLink;return narrow(`${subhead('info','About Athar','Sources, saved data and working offline.')}
<div class="stack sources">
<article class="card"><h2>Offline</h2><p id="off-status">${offlineCopy()}</p><p>Open the app once while you are connected and wait for the save to finish. After that the app works inside your browser while its data is stored. Recitations, the adhan and the library need a connection because they stream from their sources.</p></article>
<article class="card"><h2>Sources</h2>
<p>The Quran text in the Uthmani script and the surah data come from ${external(tanzilUrl,'the Tanzil Project')}. ${external('./assets/tanzil-uthmani.txt','The original text and its copyright notice')}.</p>
<p>The tafsir is al-Tafsir al-Muyassar, published by the King Fahd Complex for the Printing of the Holy Quran, via QuranEnc.com.</p>
<p>The English translation of the meanings is by Noor International Center (version V1.1.2), published through QuranEnc.com and re-published under its terms. It is a translation of the meanings of the Quran, not the Quran itself, and it is shown with its version and publisher as those terms require. ${external('https://quranenc.com/en/home/about/usage','QuranEnc terms')}</p>
<p>Dhikr is taken from Hisn al-Muslim by Sa‘id ibn Ali ibn Wahf al-Qahtani, and each item keeps its number in the book on ${external('https://sunnah.com/hisn','sunnah.com')}, with the source link under it.</p>
<p>Hadiths come from Sahih al-Bukhari, Sahih Muslim, Sunan Abu Dawud, Sunan al-Tirmidhi and Sunan Ibn Majah, with the reference number and link. Each hadith text is quoted word for word; the short explanation under it is our own plain-language wording, not a quotation.</p>
<p>Prayer times are computed inside the app from the sun’s positions; the method and place are shown on the prayer times page so you can check them. Recitations stream from ${external('https://everyayah.com/','everyayah.com')}. The adhan recordings are from Wikimedia Commons and each one is credited with its licence in the Arabic version of this page. The iqama is the recording “Iqama during Ramadan” by daSupremo on ${external('https://commons.wikimedia.org/wiki/File:Iqama_during_Ramadan.wav','Wikimedia Commons')}, licensed ${external('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')}. The Fajr adhan with the tathwib is from the ${external('https://islamhouse.com/ar/audios/808260/','“Adhan in many voices” library')} on IslamHouse.com. The iftar and imsak cannon sounds are from ${external('https://archive.org/details/Red_Library_Guns_Artillery','“Red Library: Guns Artillery”')} on the Internet Archive, released as ${external('https://creativecommons.org/publicdomain/zero/1.0/','CC0 1.0')}. The dua after the adhan is in the voice of Sheikh Sulaiman al-Shuwaish, from the Hisn al-Muslim audio, published by ${external('https://islamhouse.com/','IslamHouse.com')}.</p>
<p>The library books are full texts inside the app, and each book opens with its source and edition. Their authors died centuries ago and the texts are in the public domain.</p>
<p>The companion stories and the stories of the prophets are simplified retellings built only on the Quranic verses and authentic hadith cited with them: no Israelite traditions and no weak hadith. What the Quran does not say, we left unsaid.</p>
<p>Reader fonts are Amiri, Naskh, Kufi and the interface font, all under the SIL Open Font License.</p></article>
<article class="card"><h2>Bookmarks and preferences</h2><p>The app needs no account. Your bookmark, the Quran text size, night mode, journey progress, tasbih count, chosen reciter, language and reader font are saved in your browser and never sent to any server.</p><p>To add the app to your phone screen, open the browser menu and choose “Add to Home screen” if it is available.</p></article>
<article class="card"><h2>Language</h2><p>The interface and the Quran translation are available in English. The library, the stories, dhikr, duas and the names of Allah are in Arabic only for now, and they are marked as such inside the app.</p></article>
<article class="card"><h2>Images</h2><p>Story images come from Wikimedia Commons, with the photographer and licence written under each one. No image depicts a prophet, a companion or any person: they are nature, places and objects. The large illustration on the home screen was made for Athar.</p></article>
</div>`)}

function offlineCopy(){return offline==='ready'?'تم الحفظ على هذا الجهاز. يمكنك الآن القراءة دون إنترنت.':offline==='failed'?'لم يكتمل الحفظ دون إنترنت. أعد فتح الصفحة وأنت متصل أو جرّب متصفحًا يدعم هذه الميزة.':'جارٍ تجهيز المحتوى للقراءة دون إنترنت…'}
function updateOffline(s){offline=s;if($('#off-status'))$('#off-status').textContent=offlineCopy()}
function renderNav(route){$('#nav').innerHTML=parts.map(([id,title,i])=>`<a class="navlink" href="#${id}" ${id===route?'aria-current="page"':''}>${icon(i)}<span>${title}</span></a>`).join('')}
async function render({focus=false}={}){
 if(location.hash==='#main-content')return;
 const k=++renderId;
 let [route,v,ayah]=(location.hash.slice(1)||'home').split('/');
 const routes=[...parts.map(q=>q[0]),'info','impact','daily','prophets','reminders','prayer','library','tasbih','duas','sunnah','kids','fasting','qibla','offline','journey','khatma','friday','ruqyah','baqarah','voice','gallery','names','hifz','zakat','qadr','salah','khatmdua','guide','hijri','tajweed'];
 if(!routes.includes(route))route='home';
 renderNav(['impact','daily','journey'].includes(route)?'home':['prophets','kids'].includes(route)?'kids':['prayer','library','tasbih','duas','sunnah','reminders','info','qibla','offline','friday','ruqyah','baqarah','voice','gallery','zakat','qadr','salah','khatmdua','guide','hijri','tajweed'].includes(route)?'more':['khatma','hifz'].includes(route)?'quran':route);
 document.documentElement.style.setProperty('--read-size',`${size}px`);
 try{
  let html,c;
  if(I.isEN()&&(route==='quran'||route==='hifz'))await ensureEnNames();
  if(route==='home'){await need('prayerui','extras','journey','reminders','dailyayah','dailyhadith','guide');html=GD.card()+initHome()}
  if(route==='reminders'){await need('reminders');html=R.page()}
  if(route==='prayer'){await need('prayerui');html=P.page()}
  if(route==='tasbih'){await need('tasbih');html=T.page()}
  if(route==='library'){await need('library');html=await L.page(location.hash.slice(1).split('/').slice(1).join('/'))}
  if(route==='more')html=more();
  if(route==='fasting'){await need('fasting');html=F.page()}
  if(route==='zakat'){await need('zakat');html=ZK.page()}
  if(route==='qadr'){await need('qadr');html=LQ.page()}
  if(route==='salah'){await need('salah');html=SL.page()}
  if(route==='khatmdua'){await need('khatmdua');html=KD.page()}
  if(route==='guide'){await need('guide');html=GD.page()}
  if(route==='hijri'){await need('hijri');html=HJ.page()}
  if(route==='tajweed'){await need('tajweed');html=TJ.page()}
  if(route==='names'){await need('names');html=NM.page()}
  if(route==='hifz'){await need('hifz');html=await HF.page(location.hash.slice(1).split('/').slice(1).join('/'))}
  if(route==='khatma'){await need('khatma');html=await K.page(v)}
  if(route==='qibla'){await need('qibla');html=Q.page()}
  if(route==='offline'){await need('offline');html=O.page()}
  if(route==='info'){if(I.isEN()){html=infoEN()}else{await need('stories');ADHAN=(await load('prayer')).ADHAN;html=info()}}
  if(route==='journey'){await need('journey');html=await J.journey(v)}
  if(route==='impact'){await need('journey');html=J.impact(v)}
  if(route==='gallery'){await need('share');html=G.page(v,ayah)}
  if(route==='daily'){await need('extras');html=await X.daily(v)}
  if(route==='prophets'){await need('extras');html=await X.prophets(v,ayah)}
  if(route==='kids'){await need('stories');const idx=v===undefined?null:Number(v);html=await kids(idx!==null&&Number.isInteger(idx)&&idx>=0&&idx<STORIES.length?idx:null)}
  if(route==='sunnah'){await need('sunnah');const src=await getVerses();html=sunnahPage(src)}
  if(route==='dhikr'){await need('content');const src=await getVerses();const g=Object.prototype.hasOwnProperty.call(CONTENT.dhikr,v)?v:'morning';html=narrow(`${subhead('beads','الأذكار','مختارات للصباح والمساء وقبل النوم، مع عدّاد للمتابعة.','gold')}<div class="tabs" aria-label="وقت الذكر">${[['morning','الصباح'],['evening','المساء'],['sleep','النوم'],['adhan','بعد الأذان']].map(([key,label])=>`<a class="pill tab" href="#dhikr/${key}" ${key===g?'aria-current="page"':''}>${label}</a>`).join('')}</div><div class="stack">${CONTENT.dhikr[g].map(r=>religious(r,src,g)).join('')}</div>`)}
  if(route==='duas'){await need('duas');const src=await getVerses();html=duasPage(src,v)}
  if(route==='friday'){await need('content');const src=await getVerses();html=await fridayPage(src)}
  if(route==='ruqyah'){await need('ruqyah');const src=await getVerses();html=ruqyahPage(src)}
  if(route==='baqarah'){await need('baqarah');html=baqarahPage()}
  if(route==='voice'){await need('voice');html=VOICE.page()}
  if(route==='quran'){
   await need('audio');
   if(v==='search'){await need('quransearch');if(k!==renderId)return;html=QS.page()}
   else if(v==='p'){
    c=await getCatalog();if(k!==renderId)return;
    html=quranPageView(c,Math.max(1,Math.min(604,Number(ayah)||1)));
   }else{
    const s=Number(v);
    if(Number.isInteger(s)&&s>=1&&s<=114){
     const idx=await getQuranIndex();const S=await getSura(s);
     if(k!==renderId)return;
     html=quranSura(S,s,ayah,idx.pages,idx.opener);pendingSura=S;
    }else{
     const idx=await getQuranIndex();
     c=idx.suras;
     if(k!==renderId)return;
     html=quranIndex(idx);
    }
   }
  }
  if(k!==renderId)return;
  if(I.isEN()&&I.arOnlyRoute(route))html=I.bannerHtml()+html;
  // إعادة الرسم مش بتصفّر مكان القارئ: بنحفظ السكرول والأقسام المفتوحة
  // (زي «إعدادات متقدمة») ونرجّعهم بعد الرسم، عشان الدوس على قسم ما يرجّعش لفوق.
  const keepScroll=window.scrollY;
  const keepOpen=[...V.querySelectorAll('details[open]')].map(d=>{const s=d.querySelector('summary');return s?s.textContent.trim():''});
  const sameRoute=document.documentElement.dataset.route===route;
  document.documentElement.dataset.route=route;
  V.innerHTML=html;
  if(sameRoute){
   if(keepOpen.length)for(const d of V.querySelectorAll('details')){const s=d.querySelector('summary');if(s&&keepOpen.includes(s.textContent.trim()))d.open=true}
   if(keepScroll>0)requestAnimationFrame(()=>{window.scrollTo(0,keepScroll)});
  }
  if(route!=='quran'&&A)A.stop();
  if(route==='quran'&&v!=='p'){const qs=Number(v);if(Number.isInteger(qs)&&qs>=1&&qs<=114){bindTafsir(qs);bindTranslation(qs)}}
  if(route!=='qibla'&&Q)Q.stop();
  if(pendingSura&&A){A.bind(pendingSura);pendingSura=null}
  startClock();
  if(route==='offline')O.after();
  if(route==='khatma')K.after();
  if(route==='home'&&D)D.hydrate();
  if(route==='home'&&H)H.hydrate();
  if(route==='quran'&&v==='search'&&QS)QS.after();
  if(route==='reminders')R.after();
  if(route==='names'&&NM)NM.after();
  const h=V.querySelector('h1');
  if(I.isEN()){I.apply(document);document.documentElement.lang='en';document.documentElement.dir='ltr'}
  const ttl=I.isEN()?(I.tr(h?.textContent??'')??(h?.textContent??'')):(h?.textContent??'');
  document.title=I.isEN()?(route==='home'?'Athar':`${ttl} | Athar`):(route==='home'?'أثر':`${ttl} | أثر`);
  if(I.isEN())armWatcher();
  const lb=$('#lang');if(lb){lb.textContent=I.isEN()?'ع':'EN';lb.setAttribute('aria-label',I.isEN()?'التبديل إلى العربية':'Switch to English');lb.title=I.isEN()?'العربية':'English'}
  if(route==='quran'&&$('#surasearch'))$('#surasearch').addEventListener('input',e=>{const query=norm(e.target.value);$('#suras').innerHTML=suraList(c.filter(s=>norm(s.name).includes(query)||String(s.n)===query))});
  if(route==='quran'&&v!=='p'&&/^\d{1,3}$/.test(ayah??'')&&document.getElementById(`ayah-${+ayah}`)){const a=document.getElementById(`ayah-${+ayah}`);a.setAttribute('tabindex','-1');a.focus({preventScroll:true});a.scrollIntoView({block:'start'})}
  else if(focus){window.scrollTo(0,0);h?.focus({preventScroll:true})}
 }catch(e){if(k===renderId)V.innerHTML='<div class="card error"><h1 tabindex="-1">تعذّر فتح المحتوى الآن</h1><p>إذا كانت هذه زيارتك الأولى، اتصل بالإنترنت وحاول مرة أخرى.</p><button type="button" class="pill" data-retry>المحاولة مرة أخرى</button></div>'}
}
V.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(VOICE&&VOICE.click(b))return;if(L&&L.click&&L.click(b))return;if(HF&&HF.click&&HF.click(b))return;
  if(K&&K.click(b))return;if(J&&J.click(b))return;if(R&&R.click(b))return;if(P&&P.click(b))return;if(A&&A.click(b))return;if(T&&T.click(b))return;if(F&&F.click(b))return;if(ZK&&ZK.click(b))return;if(LQ&&LQ.click(b))return;if(TJ&&TJ.click(b))return;if(SL&&SL.click(b))return;if(GD&&GD.click(b))return;if(Q&&Q.click(b))return;if(G&&G.click(b))return;if(O&&O.click(b))return;if('retry' in b.dataset){render();return}if(b.dataset.savemark){const [s,a,p]=b.dataset.savemark.split(':').map(Number);const next={s,a,p,m:'page'};if(!st.set('mark',next)){say('لم يتم حفظ العلامة في هذا المتصفح.');return}bookmark=next;for(const el of V.querySelectorAll('[data-savemark]')){el.classList.toggle('primary',el===b);el.setAttribute('aria-pressed',String(el===b))}say(`تم حفظ موضعك في صفحة ${N(p)}.`);return}if(b.dataset.wird){const n=Number(b.dataset.wird);const list=st.get('wird.baqara',[]);const has=list.includes(n);const next=has?list.filter(x=>x!==n):[...list,n].sort((a,b)=>a-b);if(!st.set('wird.baqara',next)){say('لم يتم الحفظ في هذا المتصفح.');return}render();return}if(b.dataset.count){const k=b.dataset.count;const parent=b.closest('.counter');const limit=+(parent.querySelector('[data-limit]').dataset.limit);counts[k]=b.dataset.reset?0:Math.min(limit,(counts[k]??0)+1);parent.outerHTML=counter(k,limit);const n=V.querySelector(`[data-counter="${k}"]`);(b.dataset.reset?n.querySelector('.reset'):n.querySelector('[data-limit]:not(:disabled)')??n.querySelector('.reset')).focus({preventScroll:true});return}if(b.dataset.mark){const [s,a]=b.dataset.mark.split(':').map(Number);const same=bookmark?.s===s&&bookmark?.a===a;const next=same?null:{s,a,m:'ayah'};if(!st.set('mark',next)){say('لم يتم حفظ العلامة في هذا المتصفح.');return}bookmark=next;for(const el of V.querySelectorAll('[data-mark]'))el.setAttribute('aria-pressed',String(!same&&el===b));say(same?'أزيلت علامة القراءة.':'تم حفظ علامة القراءة.');return}if('entrans' in b.dataset){const on=!enTransOn();if(!st.set('en.trans',on)){say('لم يتم حفظ التفضيل في هذا المتصفح.');return}render();return}if(b.dataset.font){size=Math.max(23,Math.min(43,size+Number(b.dataset.font)));st.set('font',size);document.documentElement.style.setProperty('--read-size',`${size}px`);say(`حجم الخط ${N(size)}`)}});
V.addEventListener('submit',e=>{if(J)J.submit(e)});
V.addEventListener('input',e=>{if(ZK&&ZK.input&&ZK.input(e.target))return;if(HF&&HF.input&&HF.input(e.target))return;if(QS&&QS.input&&QS.input(e))return;if(P&&P.input&&P.input(e))return});
V.addEventListener('change',e=>{if(HF&&HF.change&&HF.change(e.target))return;if(VOICE&&VOICE.change(e.target))return;if(R&&R.change(e))return;if(P&&P.change(e))return;if(A&&A.change(e))return;if(X&&X.change(e))return});
const layer=$('#reminder-layer');
layer.addEventListener('click',e=>{if(e.target.closest('[data-quiet-card]')){R.close();return}const t=e.target.closest('[data-reminder-close],[data-reminder-preview]');if(!t)return;if(t.hasAttribute('data-reminder-close'))R.close();else R.click(t)});
layer.addEventListener('change',e=>R.change(e));
document.addEventListener('keydown',e=>{if(e.key==='Escape')R.close()});
window.addEventListener('hashchange',()=>render({focus:true}));applyPalette();render();startClock();need('reminders').then(()=>R.init()).catch(()=>{});if(st.get('voice',{}).unlocked)need('voice').then(()=>VOICE.sync()).catch(()=>{});
if('serviceWorker' in navigator&&!window.AtharNative){const hadController=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadController&&!window.__swReloaded){window.__swReloaded=1;location.reload()}});navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(async()=>{if(!navigator.serviceWorker.controller){await new Promise((res,rej)=>{const timer=setTimeout(()=>rej(Error('SW control')),15000);navigator.serviceWorker.addEventListener('controllerchange',()=>{clearTimeout(timer);res()},{once:true});if(navigator.serviceWorker.controller){clearTimeout(timer);res()}})}const hit=await caches.match(new URL('./index.html',location.href));updateOffline(hit?'ready':'failed')}).catch(()=>updateOffline('failed'))}else updateOffline(window.AtharNative?'ready':'failed');
/* عدّاد الزوار: طلب واحد بعد ما الصفحة تفتح. من غير كوكيز ولا أي حاجة تتخزن على جهاز الزائر. */
const STATS_URL='https://script.google.com/macros/s/AKfycbzJmMT6-foHW62g7du5v1PH16iKfDvdC3cO-orN5IhJCmZ_dpSZuJeFnV3fK0vr2cY5/exec';
function countVisit(){try{
 if(navigator.onLine===false)return;
 let src='';try{src=document.referrer?new URL(document.referrer).hostname:''}catch{}
 let utm='';try{utm=new URLSearchParams(location.search).get('utm_source')||''}catch{}
 const path=(location.hash||'#home').replace(/^#/,'').split('/')[0].replace(/[^a-zA-Z0-9_-]/g,'').slice(0,20)||'home';
 const body=JSON.stringify({p:path,s:String(src).slice(0,80),u:String(utm).slice(0,16),a:window.AtharNative?1:0});
 if(navigator.sendBeacon){navigator.sendBeacon(STATS_URL,new Blob([body],{type:'text/plain;charset=UTF-8'}));return}
 fetch(STATS_URL,{method:'POST',body:body,mode:'no-cors',keepalive:true}).catch(()=>{});
}catch{}}
if(document.readyState==='complete')setTimeout(countVisit,900);else window.addEventListener('load',()=>setTimeout(countVisit,900));
