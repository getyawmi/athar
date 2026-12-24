// athar-push — مرسِل إشعارات أثر اليومية.
// كرون كل دقيقة على Cloudflare Workers (مجاني، ١٤٤٠ طلب في اليوم).
// الاشتراك والمفتاح السري في أسرار الـ worker، ومفيش أي بيانات جهاز في جيت.
// المتصفح بتاع صاحب التطبيق ما بيكلّمش الـ worker خالص: الاشتراك بيتبعت مرة
// واحدة ككود ويتحط هنا كسرّ.

const VAPID_PUBLIC = 'BPthm2Vxy58x1_3C53KObKRUXDd-lVDkl1HjxlEClXwEvThxy-QOHbgY1kR9zPAZfZCzrl1x9GxUEUMVVNzaYOA';
const TZ = 'Africa/Cairo';
const WINDOW_MINUTES = 10;

// نفس مواعيد التطبيق في reminders.js
const SLOTS = [
  { id: 'morning', h: 5, m: 0, title: 'أذكار الصباح', body: 'أذكار الصباح جاهزة، ابدأ بيها يومك.', url: '#dhikr/morning' },
  { id: 'dhikr', h: 13, m: 0, title: 'ذكر في نص اليوم', body: 'دقيقة ذكر في نص اليوم.', url: '#dhikr' },
  { id: 'salawat', h: 14, m: 0, title: 'هل صليت على النبي اليوم؟', body: 'سؤال بسيط قبل ما اليوم يكمل.', url: '#daily' },
  { id: 'verse', h: 16, m: 0, title: 'آية العصر', body: 'آية قصيرة تقراها وتفكّر فيها.', url: '#quran' },
  { id: 'evening', h: 17, m: 0, title: 'أذكار المساء', body: 'أذكار المساء جاهزة.', url: '#dhikr/evening' }
];

const enc = s => new TextEncoder().encode(s);

// للاختبار المحلي بس
// ===== تنبيهات الشاشة الهادية =====
// ذكر كل نص ساعة من ٦ الصبح لـ١٠ بالليل، وآية اليوم ٩ الصبح، وحديث اليوم ٨ بالليل.
// الإشعار نفسه صامت، والقرار النهائي (مقفول؟ ساعات هدوء؟ فاصل الوقت؟) بيتاخد
// في الـ service worker من إعدادات صاحب الجهاز، فالمرسِل ما بيعرفش إعدادات حد.
const QUIET = [];
for (let h = 6; h <= 22; h++) {
  for (const m of [0, 30]) {
    if (h === 9 && m === 0) continue;   // آية اليوم واخدة الموعد ده
    if (h === 20 && m === 0) continue;  // وحديث اليوم واخد الموعد ده
    QUIET.push({ id: 'quiet-dhikr-' + h + '-' + m, h, m, kind: 'quiet', what: 'dhikr' });
  }
}
QUIET.push({ id: 'quiet-ayah', h: 9, m: 0, kind: 'quiet', what: 'ayah' });
QUIET.push({ id: 'quiet-hadith', h: 20, m: 0, kind: 'quiet', what: 'hadith' });
const ALL = SLOTS.concat(QUIET);

export { SLOTS, QUIET, ALL, dueSlots, cairoNow };

function b64u(bytes) {
  let s = '';
  const a = new Uint8Array(bytes);
  for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function unb64u(str) {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  const s = atob((str + pad).replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}
function concat(...parts) {
  const len = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(len);
  let off = 0;
  for (const p of parts) { out.set(p, off); off += p.length; }
  return out;
}

function cairoNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(date);
  const get = t => Number(parts.find(p => p.type === t).value);
  return { date: `${get('year')}-${get('month')}-${get('day')}`, minutes: get('hour') * 60 + get('minute') };
}

function payloadFor(slot) {
  if (slot.kind === 'quiet') {
    return JSON.stringify({ kind: 'quiet', what: slot.what, tag: 'athar-quiet', at: new Date().toISOString() });
  }
  return JSON.stringify({ id: slot.id, title: slot.title, body: slot.body, url: slot.url, tag: `athar-${slot.id}`, at: new Date().toISOString() });
}

async function hkdf(ikm, salt, info, len) {
  const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, len * 8);
  return new Uint8Array(bits);
}

// RFC 8291: aes128gcm
async function encryptPush(sub, payload) {
  const uaPub = unb64u(sub.keys.p256dh);
  const authSecret = unb64u(sub.keys.auth);
  const as = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', as.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, as.privateKey, 256));
  const ikm = await hkdf(shared, authSecret, concat(enc('WebPush: info\0'), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(ikm, salt, enc('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(ikm, salt, enc('Content-Encoding: nonce\0'), 12);
  const plain = concat(enc(payload), new Uint8Array([2]));
  const aes = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce, tagLength: 128 }, aes, plain));
  const rs = new Uint8Array(4);
  new DataView(rs.buffer).setUint32(0, 4096);
  return concat(salt, rs, new Uint8Array([asPub.length]), asPub, ct);
}

// VAPID (ES256) مع المفتاح السري بتاع التطبيق
async function vapidAuth(endpoint, env) {
  const origin = new URL(endpoint).origin;
  const pub = unb64u(VAPID_PUBLIC);
  const jwk = {
    kty: 'EC', crv: 'P-256', ext: true,
    d: env.VAPID_PRIVATE_KEY,
    x: b64u(pub.subarray(1, 33)),
    y: b64u(pub.subarray(33, 65))
  };
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const header = b64u(enc(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claims = b64u(enc(JSON.stringify({
    aud: origin,
    exp: Math.floor(Date.now() / 1000) + 12 * 3600,
    sub: env.VAPID_SUBJECT || 'https://getyawmi.github.io/athar/'
  })));
  const signingInput = `${header}.${claims}`;
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc(signingInput));
  return `vapid t=${signingInput}.${b64u(new Uint8Array(sig))}, k=${VAPID_PUBLIC}`;
}

function parseSubs(raw) {
  const raw2 = (raw || '').trim();
  if (!raw2) return [];
  let text = raw2;
  // ممكن يكون جيسون زي ما هو، أو كود التفعيل اللي التطبيق بيطلعه (base64url).
  if (!text.startsWith('{') && !text.startsWith('[')) {
    try { text = new TextDecoder().decode(unb64u(text)); } catch { return []; }
  }
  let data;
  try { data = JSON.parse(text); } catch { return []; }
  const list = Array.isArray(data) ? data : (Array.isArray(data.subscriptions) ? data.subscriptions : [data]);
  return list.filter(s => s && s.endpoint && s.keys && s.keys.p256dh && s.keys.auth);
}

async function sendTo(sub, payload, env) {
  const authorization = await vapidAuth(sub.endpoint, env);
  const body = await encryptPush(sub, payload);
  const res = await fetch(sub.endpoint, {
    method: 'POST',
    headers: {
      Authorization: authorization,
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
      TTL: '1800',
      Urgency: 'high'
    },
    body
  });
  return res.status;
}

function dueSlots(minutes, force) {
  if (force) return ALL.filter(s => s.id === force);
  // نافذة ١٠ دقايق، وبنبعت عند :00 و :05 بس، عشان لو الجولة اللي في :00
  // اتأخرت أو ضاعت، اللي بعدها تغطيها.
  return ALL.filter(s => {
    const since = minutes - (s.h * 60 + s.m);
    return since >= 0 && since < WINDOW_MINUTES && since % 5 === 0;
  });
}

async function run(env, force) {
  const { minutes } = cairoNow();
  const due = dueSlots(minutes, force);
  if (!due.length) return { sent: [], note: 'nothing due' };
  const subs = parseSubs(env.SUBSCRIPTION);
  if (!subs.length) return { sent: [], note: 'no device activated' };
  const sent = [];
  for (const slot of due) {
    const payload = payloadFor(slot);
    for (const sub of subs) {
      try {
        sent.push({ slot: slot.id, status: await sendTo(sub, payload, env) });
      } catch (e) {
        sent.push({ slot: slot.id, error: String(e && e.message || e).slice(0, 120) });
      }
    }
  }
  return { sent };
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(run(env).then(r => console.log(JSON.stringify(r))));
  },
  async fetch(request, env) {
    const url = new URL(request.url);
    const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });
    if (url.pathname === '/health') {
      return json({ ok: true, now: new Date().toISOString(), cairo: cairoNow(), slots: ALL.map(s => s.id), hasSub: parseSubs(env.SUBSCRIPTION).length > 0 });
    }
    if (url.pathname === '/test') {
      if (!env.TEST_KEY || url.searchParams.get('key') !== env.TEST_KEY) return new Response('not found', { status: 404 });
      return json(await run(env, url.searchParams.get('slot') || 'morning'));
    }
    return new Response('athar-push', { status: 200 });
  }
};
