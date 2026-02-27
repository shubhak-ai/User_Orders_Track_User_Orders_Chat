# Building iOS App for App Store

## Prerequisites

1. **Apple Developer Account** ($99/year)
   - Sign up at: https://developer.apple.com/programs/
   - Required for App Store distribution

2. **macOS with Xcode**
   - Xcode 15+ installed
   - Command Line Tools installed

3. **Bundle Identifier**
   - Currently: `com.anonymous.HeiBuddy`
   - ⚠️ **CHANGE THIS** to your unique identifier (e.g., `com.heibuddy.app`)

## Step 1: Update Bundle Identifier

Update `app.json`:
```json
{
  "expo": {
    "ios": {
      "bundleIdentifier": "com.heibuddy.app"
    }
  }
}
```

## Step 2: Configure EAS Build for iOS

Update `eas.json` to add iOS build profiles:

```json
{
  "build": {
    "preview": {
      "ios": {
        "simulator": true
      }
    },
    "closed-testing": {
      "ios": {
        "buildConfiguration": "Release"
      }
    },
    "production": {
      "ios": {
        "buildConfiguration": "Release"
      }
    }
  }
}
```

## Step 3: Build Options

### Option A: Using EAS Build (Recommended - Cloud Build)

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure credentials (first time only)
eas build:configure

# Build for iOS App Store
eas build --platform ios --profile production

# Or for TestFlight (closed testing)
eas build --platform ios --profile closed-testing
```

**Advantages:**
- No need for Mac/Xcode locally
- Automatic certificate management
- Cloud-based builds

### Option B: Using Xcode (Local Build)

1. **Open project in Xcode:**
   ```bash
   cd ios
   pod install
   open HeiBuddy.xcworkspace
   ```

2. **Configure Signing:**
   - Select project → Signing & Capabilities
   - Enable "Automatically manage signing"
   - Select your Team (Apple Developer account)
   - Xcode will create certificates and provisioning profiles

3. **Build Archive:**
   - Product → Archive
   - Wait for archive to complete
   - Click "Distribute App"
   - Choose "App Store Connect"
   - Follow the upload wizard

## Step 4: App Store Connect Setup

1. **Create App:**
   - Go to: https://appstoreconnect.apple.com
   - My Apps → + → New App
   - Fill in app information
   - Bundle ID: `com.heibuddy.app` (must match)

2. **Upload Build:**
   - TestFlight → Internal Testing / External Testing
   - Upload the .ipa file (from EAS or Xcode)

3. **Submit for Review:**
   - Once testing is complete
   - App Store → Prepare for Submission
   - Fill in all required metadata
   - Submit for review

## Current iOS Configuration

✅ **Already Configured:**
- App icon (1024x1024)
- Splash screen
- Info.plist with permissions
- Privacy manifest (PrivacyInfo.xcprivacy)
- Entitlements file

⚠️ **Needs Update:**
- Bundle Identifier: Change from `com.anonymous.HeiBuddy` to unique ID
- Version: Currently 1.0.0 (update as needed)

## Quick Build Commands

### EAS Build (Cloud)
```bash
# Production build
eas build --platform ios --profile production

# Preview/TestFlight
eas build --platform ios --profile closed-testing
```

### Local Xcode Build
```bash
cd ios
pod install
open HeiBuddy.xcworkspace
# Then use Xcode GUI to archive and upload
```

## Important Notes

1. **Bundle Identifier**: Must be unique and registered in Apple Developer account
2. **Certificates**: EAS handles automatically, or Xcode manages if using local build
3. **TestFlight**: Free for up to 10,000 external testers
4. **Review Time**: Usually 24-48 hours for App Store review

## Troubleshooting

- **Signing Errors**: Ensure Apple Developer account is active
- **Bundle ID Conflicts**: Change to unique identifier
- **Missing Capabilities**: Add in Xcode → Signing & Capabilities

### dSYM Upload Errors

If you encounter errors like:
```
Upload Symbols Failed
The archive did not include a dSYM for the React.framework with the UUIDs [...]
```

**Solution**: The project has been configured to automatically generate and copy dSYMs for React Native frameworks. The following has been set up:

1. ✅ **DEBUG_INFORMATION_FORMAT** set to `dwarf-with-dsym` for Release builds
2. ✅ **Build script phase** added to copy dSYMs from React Native frameworks (React, ReactNativeDependencies, hermes)

**Verification Steps**:
1. Archive your app in Xcode (Product → Archive)
2. After archiving, check the build log for "Copying React Native framework dSYMs..." messages
3. Verify dSYMs are included:
   - Right-click the archive in Organizer
   - Select "Show in Finder"
   - Right-click the `.xcarchive` file → "Show Package Contents"
   - Navigate to `dSYMs` folder
   - Verify `React.framework.dSYM`, `ReactNativeDependencies.framework.dSYM`, and `hermes.framework.dSYM` are present

**If dSYMs are still missing**:
- Clean build folder (Product → Clean Build Folder, or Cmd+Shift+K)
- Delete derived data: `rm -rf ~/Library/Developer/Xcode/DerivedData`
- Run `cd ios && pod install` again
- Rebuild and archive

**For EAS Builds**: EAS Build automatically handles dSYM generation. If issues persist, ensure your `eas.json` production profile includes:
```json
{
  "build": {
    "production": {
      "ios": {
        "buildConfiguration": "Release"
      }
    }
  }
}
```
