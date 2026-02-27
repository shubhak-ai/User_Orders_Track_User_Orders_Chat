# Building Signed AAB for Google Play Store

## Quick Build Command

```bash
cd android
./gradlew bundleRelease
```

The signed AAB file will be generated at:
```
android/app/build/outputs/bundle/release/app-release.aab
```

## Keystore Information

- **Keystore File**: `android/app/heibuddy-release.keystore`
- **Key Alias**: `heibuddy-key`
- **Store Password**: `heibuddy123`
- **Key Password**: `heibuddy123`
- **Validity**: 10,000 days (~27 years)

## Important Notes

⚠️ **SECURITY**: The keystore passwords are currently hardcoded in `build.gradle`. For production:
1. Store credentials securely using environment variables or `gradle.properties`
2. Never commit the keystore file or passwords to git
3. Keep a backup of the keystore file in a secure location

## Using Environment Variables (Recommended)

1. Create `android/keystore.properties` (add to .gitignore):
```properties
MYAPP_RELEASE_STORE_FILE=heibuddy-release.keystore
MYAPP_RELEASE_STORE_PASSWORD=your_secure_password
MYAPP_RELEASE_KEY_ALIAS=heibuddy-key
MYAPP_RELEASE_KEY_PASSWORD=your_secure_password
```

2. Update `build.gradle` to load from properties file (already configured)

## Upload to Play Store

1. Go to Google Play Console
2. Navigate to your app → Release → Testing → Closed testing
3. Create a new release
4. Upload the AAB file: `android/app/build/outputs/bundle/release/app-release.aab`
5. Fill in release notes and submit for review

## File Size

- Current AAB size: ~59 MB
- This is normal for React Native apps with native dependencies
