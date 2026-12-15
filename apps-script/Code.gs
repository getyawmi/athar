/**
 * أثر — ختمة رمضان: خادم المجموعة الواحدة.
 * كل جزء بياخد لغاية ١٠ قرّاء، وكل واحد بيعلّم قراءته لوحده.
 * مفيش حسابات، الاسم الأول بس.
 *
 * النشر: Deploy ← Manage deployments ← تعديل ← Version: New version ← Deploy
 * (النشر الجديد بيفضل على نفس رابط /exec.)
 *
 * الرد بـ JSONP عشان الصفحة تقراه من أي شبكة من غير مشاكل CORS.
 *
 * قواعد الأمان في المخزن:
 *  - مفيش أي مسح أو إعادة تعيين من غير تحقق من صاحب الحجز: done/undo/release
 *    بترجع "notyours" من غير ما تكتب حاجة لو الجهاز مش صاحب الحجز.
 *  - المخزن اللي موجود ومش مقروء (JSON بايظ) مش بيتكتب عليه خالص — بنرجع error.
 *  - قبل كل كتابة بنحفظ نسخة احتياطية (khatma_v1_bak). لو المخزن الأساسي اختفى
 *    أو فضى والنسخة الاحتياطية فيها حجوزات، بنرجّع النسخة بدل ما نبدأ من الصفر.
 *  - المخزن عمره ما بيتشال: الحالة الفاضية بتتكتب {} صريحة، عشان نعرف نفرّق
 *    بين "مفيش مخزن" و"مخزن فاضي".
 *  - أي اختبار لازم يستخدم store=test عشان يكتب على مخزن منفصل (khatma_v1_test)
 *    وميلامسش حجوزات الناس.
 */
var KEY = 'khatma_v1';
var TEST_KEY = 'khatma_v1_test';
var BAK_SUFFIX = '_bak';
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

function storeKey_(p) {
  return String(p.store || '') === 'test' ? TEST_KEY : KEY;
}

function handle_(p) {
  var props = PropertiesService.getScriptProperties();
  var key = storeKey_(p);
  var op = String(p.op || 'state');
  var read = read_(props, key);
  if (read.error) {
    Logger.log('read error ' + key + ': ' + read.error);
    return { ok: false, error: read.error };
  }
  var st = read.state;

  if (op === 'state') return reply_(st, 'ok');

  var dev = String(p.dev || '');
  if (!/^[A-Za-z0-9_-]{8,40}$/.test(dev)) return { ok: false, error: 'device' };
  var juz = parseInt(p.juz, 10);
  if (!(juz >= 1 && juz <= JUZ)) return { ok: false, error: 'juz' };
  var k = String(juz);
  var list = st.juz[k] || [];
  var at = -1;
  for (var i = 0; i < list.length; i++) if (list[i].d === dev) at = i;

  var changed = false;
  if (op === 'claim') {
    var name = cleanName_(p.name);
    if (!name) return { ok: false, error: 'name' };
    if (at >= 0) {
      if (list[at].n !== name) { list[at].n = name; changed = true; }
    } else {
      if (list.length >= MAX) return reply_(st, 'full');
      list.push({ n: name, d: dev, done: false, t: Date.now() });
      st.juz[k] = list;
      changed = true;
    }
  } else if (op === 'done' || op === 'undo') {
    if (at < 0) return reply_(st, 'notyours');
    var v = (op === 'done');
    if (!!list[at].done !== v) { list[at].done = v; list[at].t = Date.now(); changed = true; }
  } else if (op === 'release') {
    if (at < 0) return reply_(st, 'notyours');
    list.splice(at, 1);
    if (list.length) st.juz[k] = list; else delete st.juz[k];
    changed = true;
  } else {
    return { ok: false, error: 'op' };
  }

  if (changed) write_(props, key, st);
  return reply_(st, 'ok');
}

function read_(props, key) {
  var raw = null;
  try {
    raw = props.getProperty(key);
  } catch (e) {
    return { error: 'read' };
  }
  var bak = null;
  try {
    bak = props.getProperty(key + BAK_SUFFIX);
  } catch (e) {
    bak = null;
  }

  if (raw == null || raw === '') {
    var b = bak ? parse_(bak) : null;
    if (b && count_(b) > 0) {
      Logger.log('restore from backup ' + key + ': claims=' + count_(b));
      return { state: b, restored: true };
    }
    return { state: { juz: {} }, fresh: true };
  }

  var st = parse_(raw);
  if (!st) return { error: 'state' };
  return { state: st };
}

function parse_(raw) {
  var st = null;
  try { st = JSON.parse(raw); } catch (e) { return null; }
  if (!st || typeof st !== 'object' || !st.juz || typeof st.juz !== 'object') return null;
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

function count_(st) {
  var n = 0;
  for (var k in st.juz) if (st.juz.hasOwnProperty(k)) n += st.juz[k].length;
  return n;
}

function write_(props, key, st) {
  var raw = JSON.stringify({ juz: st.juz });
  try {
    var prev = props.getProperty(key);
    if (prev && prev !== raw) props.setProperty(key + BAK_SUFFIX, prev);
  } catch (e) {
    Logger.log('backup failed ' + key);
  }
  props.setProperty(key, raw);
  Logger.log('write ' + key + ' claims=' + count_(st));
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
