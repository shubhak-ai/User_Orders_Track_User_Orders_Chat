#!/bin/bash

# Git Push Script for HeiBuddy App
# Run this script to commit and push your code to Git

set -e

echo "🚀 HeiBuddy App - Git Push Script"
echo "=================================="
echo ""

# Check if git user is configured
if [ -z "$(git config user.name)" ] || [ -z "$(git config user.email)" ]; then
    echo "⚠️  Git user not configured!"
    echo ""
    echo "Please set your Git identity first:"
    echo "  git config --global user.name \"Your Name\""
    echo "  git config --global user.email \"your.email@example.com\""
    echo ""
    echo "Or set it only for this repository:"
    echo "  git config user.name \"Your Name\""
    echo "  git config user.email \"your.email@example.com\""
    echo ""
    exit 1
fi

echo "✅ Git user configured: $(git config user.name) <$(git config user.email)>"
echo ""

# Check if remote is configured
if [ -z "$(git remote get-url origin 2>/dev/null)" ]; then
    echo "📦 No remote repository configured yet."
    echo ""
    echo "To add a remote repository:"
    echo "  git remote add origin <YOUR_REPOSITORY_URL>"
    echo ""
    echo "Example:"
    echo "  git remote add origin https://github.com/yourusername/heibuddy-app.git"
    echo ""
    read -p "Do you want to add a remote repository now? (y/n) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        read -p "Enter repository URL: " REPO_URL
        git remote add origin "$REPO_URL"
        echo "✅ Remote repository added!"
    else
        echo "Skipping remote setup. You can add it later with:"
        echo "  git remote add origin <YOUR_REPOSITORY_URL>"
    fi
fi

# Show current status
echo ""
echo "📊 Current status:"
git status --short | head -20
echo ""

# Create commit
read -p "Create initial commit? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    git commit -m "Initial commit: HeiBuddy React Native app

- Expo-based React Native application
- Voice assistant integration
- Partner and User dashboards
- AWS Cognito authentication
- Android and iOS support"
    echo "✅ Commit created!"
else
    echo "Skipping commit."
    exit 0
fi

# Push to remote
if git remote get-url origin >/dev/null 2>&1; then
    echo ""
    read -p "Push to remote repository? (y/n) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        # Set main branch
        git branch -M main 2>/dev/null || true
        
        echo "📤 Pushing to remote..."
        git push -u origin main
        echo ""
        echo "✅ Successfully pushed to remote repository!"
    else
        echo "Skipping push. You can push later with:"
        echo "  git push -u origin main"
    fi
else
    echo ""
    echo "ℹ️  No remote repository configured. To push later:"
    echo "  1. Add remote: git remote add origin <URL>"
    echo "  2. Push: git push -u origin main"
fi

echo ""
echo "✨ Done!"
