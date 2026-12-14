/**
 * أثر — ختمة رمضان: خادم المجموعة الواحدة.
 * مجموعة واحدة بس، الأعضاء بيتقاسموا الـ٣٠ جزء. مفيش حسابات، الاسم الأول بس.
 *
 * النشر: Deploy ← New deployment ← Web app
 *   Execute as: Me
 *   Who has access: Anyone
 * بعدها انسخ رابط /exec.
 *
 * الرد بـ JSONP عشان الصفحة تقراه من أي شبكة من غير مشاكل CORS.
 */
var KEY = 'khatma_v1';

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
  if (!(juz >= 1 && juz <= 30)) return { ok: false, error: 'juz' };
  var key = String(juz);
  var cur = st.juz[key];

  if (op === 'claim') {
    var name = cleanName_(p.name);
    if (!name) return { ok: false, error: 'name' };
    if (cur && cur.d && cur.d !== dev) return reply_(st, 'taken');
    st.juz[key] = { n: name, d: dev, done: false, t: Date.now() };
  } else if (op === 'done' || op === 'undo') {
    if (!cur) return reply_(st, 'empty');
    if (cur.d !== dev) return reply_(st, 'notyours');
    cur.done = (op === 'done');
    cur.t = Date.now();
  } else if (op === 'release') {
    if (cur && cur.d === dev) delete st.juz[key];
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
  return st;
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
