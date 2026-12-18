#!/usr/bin/env bash
# بناء AAB موقّع لأثر (لجوجل بلاي) بدون Gradle:
# aapt2 --proto-format ثم javac ثم d8 ثم bundletool build-bundle ثم jarsigner.
#
# المتطلبات:
#   - JDK 17 (JAVA_HOME)
#   - Android SDK: build-tools;36.0.0 و platforms;android-36 (ANDROID_SDK_ROOT)
#   - bundletool-all-*.jar (BUNDLETOOL)
#   - مفتاح الرفع بره الريبو (KEYSTORE) وكلمته في ملف (KS_PASS_FILE)
#
# مثال:
#   JAVA_HOME=/path/jdk17 ANDROID_SDK_ROOT=/path/sdk BUNDLETOOL=/path/bundletool.jar \
#   KEYSTORE=$HOME/keys/athar-upload.jks KS_PASS_FILE=$HOME/keys/pass.txt \
#   VERSION_CODE=19 VERSION_NAME=2.8 ./android/build-aab.sh
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
SITE="$(cd "$HERE/.." && pwd)"
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}"
TARGET_SDK="${TARGET_SDK:-36}"
BUILD_TOOLS="${BUILD_TOOLS:-$SDK/build-tools/36.0.0}"
PLATFORM_JAR="${PLATFORM_JAR:-$SDK/platforms/android-$TARGET_SDK/android.jar}"
BUNDLETOOL="${BUNDLETOOL:-}"
KEYSTORE="${KEYSTORE:-}"
KS_PASS_FILE="${KS_PASS_FILE:-}"
KS_ALIAS="${KS_ALIAS:-athar-upload}"
VERSION_CODE="${VERSION_CODE:-}"
VERSION_NAME="${VERSION_NAME:-}"
OUT="${OUT:-$HERE/build-aab}"

[ -n "$SDK" ] || { echo "خطأ: ANDROID_SDK_ROOT مش متحدد."; exit 1; }
[ -x "$BUILD_TOOLS/aapt2" ] || { echo "خطأ: مفيش aapt2 في $BUILD_TOOLS"; exit 1; }
[ -f "$PLATFORM_JAR" ] || { echo "خطأ: مفيش android.jar في $PLATFORM_JAR"; exit 1; }
[ -n "$BUNDLETOOL" ] && [ -f "$BUNDLETOOL" ] || { echo "خطأ: BUNDLETOOL مش متحدد أو الملف مش موجود."; exit 1; }
[ -n "$KEYSTORE" ] && [ -f "$KEYSTORE" ] || { echo "خطأ: KEYSTORE مش متحدد أو الملف مش موجود. ممنوع استخدام مفتاح الريبو للنشر."; exit 1; }
[ -n "$KS_PASS_FILE" ] && [ -f "$KS_PASS_FILE" ] || { echo "خطأ: KS_PASS_FILE مش متحدد أو الملف مش موجود."; exit 1; }
case "$KEYSTORE" in
  "$HERE"/*) echo "خطأ: مفتاح الرفع جوه مجلد الريبو. لازم يكون بره."; exit 1;;
esac

MANIFEST_VERSION_NAME="$(grep -o 'android:versionName="[^"]*"' "$HERE/AndroidManifest.xml" | head -1 | cut -d'"' -f2)"
VN="${VERSION_NAME:-$MANIFEST_VERSION_NAME}"
VC="${VERSION_CODE:-$(grep -o 'android:versionCode="[^"]*"' "$HERE/AndroidManifest.xml" | head -1 | cut -d'"' -f2)}"
AAB="$OUT/athar-$VN.aab"

echo "== 1/6 نسخ الموقع داخل التطبيق"
rm -rf "$HERE/assets/www"
mkdir -p "$HERE/assets/www"
( cd "$SITE" && tar -cf - --exclude=.git --exclude=android --exclude=.github --exclude=assets/share . ) \
  | ( cd "$HERE/assets/www" && tar -xf - )

rm -rf "$OUT"
mkdir -p "$OUT/gen" "$OUT/classes" "$OUT/dex" "$OUT/module"

echo "== 2/6 aapt2 compile + link (proto)"
"$BUILD_TOOLS/aapt2" compile --dir "$HERE/res" -o "$OUT/res.zip"
"$BUILD_TOOLS/aapt2" link -o "$OUT/base.apk" \
  -I "$PLATFORM_JAR" \
  --manifest "$HERE/AndroidManifest.xml" \
  -R "$OUT/res.zip" \
  -A "$HERE/assets" \
  --java "$OUT/gen" \
  --min-sdk-version 26 --target-sdk-version "$TARGET_SDK" \
  --version-code "$VC" --version-name "$VN" \
  --proto-format --auto-add-overlay

echo "== 3/6 javac + d8"
find "$HERE/src" "$OUT/gen" -name '*.java' > "$OUT/sources.txt"
javac -encoding UTF-8 -nowarn -source 8 -target 8 -bootclasspath "$PLATFORM_JAR" \
  -d "$OUT/classes" @"$OUT/sources.txt"
( cd "$OUT/classes" && jar cf "$OUT/classes.jar" . )
"$BUILD_TOOLS/d8" --release --lib "$PLATFORM_JAR" --min-api 26 --output "$OUT/dex" "$OUT/classes.jar"

echo "== 4/6 تجهيز الموديول"
cd "$OUT/module"
unzip -q "$OUT/base.apk" -d .
mkdir -p dex manifest
cp "$OUT/dex/classes.dex" dex/classes.dex
mv AndroidManifest.xml manifest/AndroidManifest.xml
rm -f "$OUT/base.zip"
zip -q -X -r "$OUT/base.zip" .

echo "== 5/6 bundletool build-bundle"
java -jar "$BUNDLETOOL" build-bundle --modules="$OUT/base.zip" --output="$OUT/athar-$VN-unsigned.aab"

echo "== 6/6 توقيع بمفتاح الرفع"
cp "$OUT/athar-$VN-unsigned.aab" "$AAB"
jarsigner -keystore "$KEYSTORE" -storepass "$(cat "$KS_PASS_FILE")" -keypass "$(cat "$KS_PASS_FILE")" "$AAB" "$KS_ALIAS"

echo "== تحقّق"
java -jar "$BUNDLETOOL" validate --bundle="$AAB" | head -5
jarsigner -verify "$AAB" | head -2
ls -la "$AAB"
echo "تم: $AAB"
