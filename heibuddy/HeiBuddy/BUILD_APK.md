# Building APK for Testing

Use one of these methods to create an APK to test on your friend's Android phone.

---

## Option 1: EAS Build (Recommended – Easiest)

**Requires:** Expo account (free)

1. **Login to Expo** (one-time):
   ```bash
   npx eas login
   ```

2. **Build APK**:
   ```bash
   npm run build:apk:cloud
   ```
   Or:
   ```bash
   npx eas build --platform android --profile preview
   ```

3. **Download:** When the build finishes, you’ll get a link to download the APK. Share that link or the APK file with your friend.

---

## Option 2: Local Gradle Build

**Requires:** Android SDK, NDK, and Java

1. **Build APK**:
   ```bash
   cd android
   ./gradlew assembleRelease
   ```

2. **APK location**:
   ```
   android/app/build/outputs/apk/release/app-release.apk
   ```

3. **Share:** Copy this APK to your friend’s phone (e.g. via USB, cloud, or messaging) and install it. The device must allow installation from unknown sources.

---

## Option 3: Local EAS Build

**Requires:** Expo account + Android SDK/NDK

```bash
npx eas login
npm run build:apk:eas
```

This builds the APK on your machine instead of in the cloud.

---

## Installation on Friend's Phone

1. Send the APK file (Option 2) or download link (Option 1).
2. On the Android device: **Settings → Security → Enable "Install from unknown sources"** (or allow your file manager/browser).
3. Open the APK and tap **Install**.
