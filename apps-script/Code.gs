/**
 * أثر — ختمة رمضان: خادم المجموعة الواحدة.
 * كل جزء بياخد لغاية ١٠ قرّاء، وكل واحد بيعلّم قراءته لوحده.
 * مفيش حسابات، الاسم الأول بس.
 *
 * النشر: Deploy ← Manage deployments ← تعديل ← Version: New version ← Deploy
 * (النشر الجديد بيفضل على نفس رابط /exec.)
 *
 * الرد بـ JSONP عشان الصفحة تقراه من أي شبكة من غير مشاكل CORS.
 */
var KEY = 'khatma_v1';
var MAX = 10;
var JUZ = 30;

function doGet(e) {
  var p = (e && e.parameter) || {};
  var out;
  try {
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      out = handle_(p);
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    out = { ok: false, error: 'busy' };
  }
  var cb = p.cb && /^[A-Za-z_$][A-Za-z0-9_$.]{0,60}$/.test(p.cb) ? p.cb : null;
  var body = cb ? cb + '(' + JSON.stringify(out) + ');' : JSON.stringify(out);
  return ContentService
    .createTextOutput(body)
    .setMimeType(cb ? ContentService.MimeType.JAVASCRIPT : ContentService.MimeType.JSON);
}

function handle_(p) {
  var props = PropertiesService.getScriptProperties();
  var st = read_(props);
  var op = String(p.op || 'state');
  if (op === 'state') return reply_(st, 'ok');

  var dev = String(p.dev || '');
  if (!/^[A-Za-z0-9_-]{8,40}$/.test(dev)) return { ok: false, error: 'device' };
  var juz = parseInt(p.juz, 10);
  if (!(juz >= 1 && juz <= JUZ)) return { ok: false, error: 'juz' };
  var key = String(juz);
  var list = st.juz[key] || [];
  var at = -1;
  for (var i = 0; i < list.length; i++) if (list[i].d === dev) at = i;

  if (op === 'claim') {
    var name = cleanName_(p.name);
    if (!name) return { ok: false, error: 'name' };
    if (at >= 0) {
      list[at].n = name;
    } else {
      if (list.length >= MAX) return reply_(st, 'full');
      list.push({ n: name, d: dev, done: false, t: Date.now() });
    }
    st.juz[key] = list;
  } else if (op === 'done' || op === 'undo') {
    if (at < 0) return reply_(st, 'notyours');
    list[at].done = (op === 'done');
    list[at].t = Date.now();
    st.juz[key] = list;
  } else if (op === 'release') {
    if (at >= 0) list.splice(at, 1);
    if (list.length) st.juz[key] = list; else delete st.juz[key];
  } else {
    return { ok: false, error: 'op' };
  }
  write_(props, st);
  return reply_(st, 'ok');
}

function read_(props) {
  var raw = props.getProperty(KEY);
  var st = null;
  if (raw) {
    try { st = JSON.parse(raw); } catch (e) { st = null; }
  }
  if (!st || typeof st !== 'object' || !st.juz || typeof st.juz !== 'object') st = { juz: {} };
  var out = { juz: {} };
  for (var k in st.juz) {
    if (!st.juz.hasOwnProperty(k)) continue;
    var v = st.juz[k];
    var arr;
    if (Object.prototype.toString.call(v) === '[object Array]') arr = v;
    else if (v && typeof v === 'object' && v.d) arr = [v];
    else arr = [];
    var clean = [];
    for (var i = 0; i < arr.length && clean.length < MAX; i++) {
      var m = arr[i];
      if (!m || typeof m !== 'object' || !m.d) continue;
      clean.push({
        n: cleanName_(m.n) || '؟',
        d: String(m.d).slice(0, 40),
        done: !!m.done,
        t: Number(m.t) || Date.now()
      });
    }
    if (clean.length) out.juz[k] = clean;
  }
  return out;
}

function write_(props, st) {
  props.setProperty(KEY, JSON.stringify(st));
}

function reply_(st, note) {
  return { ok: true, note: note, juz: st.juz };
}

function cleanName_(raw) {
  return String(raw == null ? '' : raw)
    .replace(/[<>"'&\\]/g, '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 24);
}
