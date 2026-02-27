# Git Repository Setup Guide

## Step 1: Configure Git (if not already done)

Set your Git username and email (required for commits):

```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

Or set it only for this repository:

```bash
cd /Users/chandrasekar/MyProject/Yugasis/HeiBuddyApp
git config user.name "Your Name"
git config user.email "your.email@example.com"
```

## Step 2: Stage All Files

```bash
cd /Users/chandrasekar/MyProject/Yugasis/HeiBuddyApp
git add .
```

## Step 3: Create Initial Commit

```bash
git commit -m "Initial commit: HeiBuddy React Native app"
```

## Step 4: Create Remote Repository

1. Go to GitHub/GitLab/Bitbucket and create a new repository
2. Copy the repository URL (e.g., `https://github.com/yourusername/heibuddy-app.git`)

## Step 5: Add Remote and Push

```bash
# Add remote repository
git remote add origin <YOUR_REPOSITORY_URL>

# Push to remote
git branch -M main
git push -u origin main
```

## Alternative: If you already have a repository URL

If you already have a Git repository URL, you can add it directly:

```bash
git remote add origin <YOUR_REPOSITORY_URL>
git branch -M main
git add .
git commit -m "Initial commit: HeiBuddy React Native app"
git push -u origin main
```

## What's Included in .gitignore

The `.gitignore` file excludes:
- `node_modules/` - Dependencies (should be installed via npm/yarn)
- `.expo/` - Expo build cache
- `build/` - Build outputs
- `.env` - Environment variables (sensitive data)
- `*.apk`, `*.aab` - Android build artifacts
- `ios/Pods/` - CocoaPods dependencies
- `.DS_Store` - macOS system files
- And other temporary/build files
