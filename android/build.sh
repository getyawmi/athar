#!/usr/bin/env bash
# بناء APK موقّع لأثر بدون Gradle: aapt2 ثم javac ثم d8 ثم zipalign ثم apksigner.
# المتطلبات: JDK 17، وأدوات أندرويد (build-tools + platform android.jar).
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-/tmp/sdk}}"
BUILD_TOOLS="${BUILD_TOOLS:-$SDK/android-14}"
PLATFORM_JAR="${PLATFORM_JAR:-$SDK/android-34-ext12/android.jar}"
if [ -n "${JAVA_HOME:-}" ]; then PATH="$JAVA_HOME/bin:$PATH"; fi
VERSION_CODE="${VERSION_CODE:-}"
VERSION_NAME="${VERSION_NAME:-}"
OUT="$HERE/build"
MANIFEST_VERSION_NAME="$(grep -o 'android:versionName="[^"]*"' "$HERE/AndroidManifest.xml" | head -1 | cut -d'"' -f2)"
APK_NAME="athar-${VERSION_NAME:-$MANIFEST_VERSION_NAME}.apk"
VER_FLAGS=()
if [ -n "$VERSION_CODE" ]; then VER_FLAGS+=(--version-code "$VERSION_CODE"); fi
if [ -n "$VERSION_NAME" ]; then VER_FLAGS+=(--version-name "$VERSION_NAME"); fi
KEYSTORE="${KEYSTORE:-$HERE/keystore.jks}"
KS_ALIAS="${KS_ALIAS:-athar}"
# الباسورد مش بيتحفظ في الريبو؛ لازم ييجي من البيئة (أو من secrets في GitHub Actions).
if [ -z "${KS_PASS:-}" ]; then
  echo "لازم تحدد KS_PASS (باسورد مفتاح التوقيع) قبل البناء." >&2
  echo "مثال: KS_PASS='...' KEYSTORE=/path/keystore.jks android/build.sh" >&2
  exit 1
fi

echo "== 1/7 تحديث أصول الموقع داخل التطبيق"
SITE="$(cd "$HERE/.." && pwd)"
if [ -f "$SITE/app.js" ]; then
  rm -rf "$HERE/assets/www"
  mkdir -p "$HERE/assets/www"
  ( cd "$SITE" && tar -cf - --exclude=.git --exclude=android --exclude=.github . ) \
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
  --min-sdk-version 26 --target-sdk-version 34 \
  ${VER_FLAGS[@]+"${VER_FLAGS[@]}"} \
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
if [ ! -f "$KEYSTORE" ]; then
  echo "مفيش ملف مفتاح توقيع على المسار: $KEYSTORE" >&2
  echo "حدّد المسار بـ KEYSTORE، أو حط المفتاح في android/keystore.jks محليًا (الملف ده مش بيتحفظ في الريبو)." >&2
  exit 1
fi
"$BUILD_TOOLS/apksigner" sign --ks "$KEYSTORE" --ks-key-alias "$KS_ALIAS" \
  --ks-pass "pass:$KS_PASS" --key-pass "pass:$KS_PASS" \
  --out "$OUT/dist/$APK_NAME" "$OUT/aligned.apk"
"$BUILD_TOOLS/apksigner" verify --print-certs "$OUT/dist/$APK_NAME"

ls -la "$OUT/dist/$APK_NAME"
echo "تم: $OUT/dist/$APK_NAME"
