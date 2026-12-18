#!/usr/bin/env bash
# بناء APK موقّع لأثر بدون Gradle: aapt2 ثم javac ثم d8 ثم zipalign ثم apksigner.
# المتطلبات: JDK 17، وأدوات أندرويد (build-tools + platform android.jar).
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-/tmp/sdk}}"
BUILD_TOOLS="${BUILD_TOOLS:-$SDK/android-14}"
TARGET_SDK="${TARGET_SDK:-36}"
PLATFORM_JAR="${PLATFORM_JAR:-$SDK/android-${TARGET_SDK}/android.jar}"
if [ -n "${JAVA_HOME:-}" ]; then PATH="$JAVA_HOME/bin:$PATH"; fi
VERSION_CODE="${VERSION_CODE:-}"
VERSION_NAME="${VERSION_NAME:-}"
OUT="$HERE/build"
MANIFEST_VERSION_NAME="$(grep -o 'android:versionName="[^"]*"' "$HERE/AndroidManifest.xml" | head -1 | cut -d'"' -f2)"
APK_NAME="athar-${VERSION_NAME:-$MANIFEST_VERSION_NAME}.apk"
VER_FLAGS=()
if [ -n "$VERSION_CODE" ]; then VER_FLAGS+=(--version-code "$VERSION_CODE"); fi
if [ -n "$VERSION_NAME" ]; then VER_FLAGS+=(--version-name "$VERSION_NAME"); fi
# من غير --replace-version، aapt2 بيحقن الرقم بس لو المانيفست مش محدد نسخة
REPLACE_FLAGS=()
if [ ${#VER_FLAGS[@]} -gt 0 ]; then REPLACE_FLAGS+=(--replace-version); fi
KEYSTORE="${KEYSTORE:-}"
KS_PASS="${KS_PASS:-}"
KS_ALIAS="${KS_ALIAS:-athar}"
# بصمة الشهادة المتوقعة (بداية SHA-256). مفتاح 2027 بيبدأ بـ BF:A7:FA
EXPECT_CERT_SHA256="${EXPECT_CERT_SHA256:-BF:A7:FA}"

echo "== 1/7 تحديث أصول الموقع داخل التطبيق"
SITE="$(cd "$HERE/.." && pwd)"
if [ -f "$SITE/app.js" ]; then
  rm -rf "$HERE/assets/www"
  mkdir -p "$HERE/assets/www"
  ( cd "$SITE" && tar -cf - --exclude=.git --exclude=android --exclude=.github --exclude=assets/share . ) \
    | ( cd "$HERE/assets/www" && tar -xf - )
fi

rm -rf "$OUT"
mkdir -p "$OUT/gen" "$OUT/classes" "$OUT/dex" "$OUT/dist"

echo "== 2/7 aapt2 compile"
"$BUILD_TOOLS/aapt2" compile --dir "$HERE/res" -o "$OUT/res.zip"

echo "== 3/7 aapt2 link"
"$BUILD_TOOLS/aapt2" link -o "$OUT/base.apk" \
  -I "$PLATFORM_JAR" \
  --manifest "$HERE/AndroidManifest.xml" \
  -R "$OUT/res.zip" \
  -A "$HERE/assets" \
  --java "$OUT/gen" \
  --min-sdk-version 26 --target-sdk-version "$TARGET_SDK" \
  ${VER_FLAGS[@]+"${VER_FLAGS[@]}"} \
  ${REPLACE_FLAGS[@]+"${REPLACE_FLAGS[@]}"} \
  --auto-add-overlay

echo "== 4/7 javac"
find "$HERE/src" "$OUT/gen" -name '*.java' > "$OUT/sources.txt"
if ! javac -encoding UTF-8 -nowarn -source 8 -target 8 -bootclasspath "$PLATFORM_JAR" -d "$OUT/classes" @"$OUT/sources.txt" 2>"$OUT/javac.log"; then
  cat "$OUT/javac.log"; exit 1
fi
grep -v 'bootstrap class path\|source value 8\|target value 8\|To suppress warnings' "$OUT/javac.log" || true

echo "== 5/7 d8"
( cd "$OUT/classes" && jar cf "$OUT/classes.jar" . )
"$BUILD_TOOLS/d8" --release --lib "$PLATFORM_JAR" --min-api 26 --output "$OUT/dex" "$OUT/classes.jar"

echo "== 6/7 حزم classes.dex"
cp "$OUT/base.apk" "$OUT/unsigned.apk"
( cd "$OUT/dex" && zip -q -X "$OUT/unsigned.apk" classes.dex )
"$BUILD_TOOLS/zipalign" -f -p 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"

echo "== 7/7 توقيع"
if [ -z "$KEYSTORE" ] || [ ! -f "$KEYSTORE" ]; then
  echo "   مفيش مفتاح توقيع (KEYSTORE مش متحدد أو الملف مش موجود)."
  echo "   النسخة دي غير موقّعة، للفحص بس، ومش تتبعت لحد."
  cp "$OUT/aligned.apk" "$OUT/dist/${APK_NAME%.apk}-unsigned.apk"
  ls -la "$OUT/dist/${APK_NAME%.apk}-unsigned.apk"
  echo "تم (بدون توقيع): $OUT/dist/${APK_NAME%.apk}-unsigned.apk"
  exit 0
fi
"$BUILD_TOOLS/apksigner" sign --ks "$KEYSTORE" --ks-key-alias "$KS_ALIAS" \
  --ks-pass "pass:$KS_PASS" --key-pass "pass:$KS_PASS" \
  --out "$OUT/dist/$APK_NAME" "$OUT/aligned.apk"
FP="$("$BUILD_TOOLS/apksigner" verify --print-certs "$OUT/dist/$APK_NAME" | grep 'SHA-256 digest' | head -1 | sed 's/.*: //')"
echo "   بصمة الشهادة SHA-256: $FP"
# المقارنة بتتجاهل النقطتين وحالة الحروف، وبتقبل بادئة زي BF:A7:FA
FP_NORM="$(printf '%s' "$FP" | tr -d ':' | tr 'a-f' 'A-F')"
EXP_NORM="$(printf '%s' "${EXPECT_CERT_SHA256:-}" | tr -d ':' | tr 'a-f' 'A-F')"
if [ -z "$EXP_NORM" ]; then
  echo "   تحذير: مفيش بصمة متوقعة (EXPECT_CERT_SHA256)، اتخطّت المطابقة."
elif [ "${FP_NORM#"$EXP_NORM"}" != "$FP_NORM" ]; then
  echo "   البصمة مطابقة للمتوقع ($EXPECT_CERT_SHA256…)."
else
  echo "   خطأ: البصمة مش مطابقة للمتوقع (${EXPECT_CERT_SHA256}…). التوقيع بمفتاح غلط، والملف اتمسح."
  rm -f "$OUT/dist/$APK_NAME" "$OUT/dist/$APK_NAME.idsig"; exit 1
fi
ls -la "$OUT/dist/$APK_NAME"
echo "تم: $OUT/dist/$APK_NAME"
