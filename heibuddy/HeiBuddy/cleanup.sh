#!/bin/bash

# HeiBuddy App - Cleanup Script
# Removes build artifacts, caches, and temporary files to reduce project size

set -e

echo "🧹 HeiBuddy App - Cleanup Script"
echo "================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to calculate directory size
get_size() {
    if [ -d "$1" ] || [ -f "$1" ]; then
        du -sh "$1" 2>/dev/null | cut -f1
    else
        echo "0"
    fi
}

# Function to remove directory/file with size info
remove_with_info() {
    if [ -d "$1" ] || [ -f "$1" ]; then
        SIZE=$(get_size "$1")
        echo -e "${YELLOW}Removing:${NC} $1 (${SIZE})"
        rm -rf "$1"
        echo -e "${GREEN}✅ Removed${NC}"
    else
        echo -e "${YELLOW}Skipping:${NC} $1 (not found)"
    fi
}

# Get initial size
echo "📊 Calculating initial project size..."
INITIAL_SIZE=$(du -sh . 2>/dev/null | cut -f1)
echo "Initial size: ${INITIAL_SIZE}"
echo ""

# Android build artifacts
echo "🔨 Cleaning Android build artifacts..."
remove_with_info "android/app/build"
remove_with_info "android/app/.cxx"
remove_with_info "android/build"
remove_with_info "android/.gradle"
echo ""

# iOS build artifacts
echo "🍎 Cleaning iOS build artifacts..."
remove_with_info "ios/build"
remove_with_info "ios/DerivedData"
echo ""

# Release files
echo "📦 Removing release files..."
remove_with_info "*.apk"
remove_with_info "*.aab"
remove_with_info "*.ipa"
remove_with_info "release"
echo ""

# Expo cache
echo "⚡ Cleaning Expo cache..."
remove_with_info ".expo"
remove_with_info ".expo-shared"
remove_with_info "dist"
remove_with_info "web-build"
echo ""

# Clean build artifacts from node_modules (safe - will be regenerated)
echo ""
echo "🧹 Cleaning build artifacts from node_modules..."
BUILD_ARTIFACTS_SIZE=$(find node_modules -type d -name "build" -path "*/android/build" -exec du -ch {} + 2>/dev/null | tail -1 | cut -f1)
if [ ! -z "$BUILD_ARTIFACTS_SIZE" ] && [ "$BUILD_ARTIFACTS_SIZE" != "0" ]; then
    echo -e "${YELLOW}Found build artifacts in node_modules: ${BUILD_ARTIFACTS_SIZE}${NC}"
    find node_modules -type d -name "build" -path "*/android/build" -exec rm -rf {} \; 2>/dev/null
    echo -e "${GREEN}✅ Cleaned build artifacts from node_modules${NC}"
else
    echo -e "${YELLOW}No build artifacts found in node_modules${NC}"
fi
echo ""

# Node modules (optional)
echo ""
read -p "Do you want to remove entire node_modules? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "📚 Removing node_modules..."
    remove_with_info "node_modules"
    echo ""
    echo "💡 Run 'npm install' to reinstall dependencies"
fi

# iOS Pods (optional)
echo ""
read -p "Do you want to remove iOS Pods? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "📦 Removing iOS Pods..."
    remove_with_info "ios/Pods"
    remove_with_info "ios/Podfile.lock"
    echo ""
    echo "💡 Run 'cd ios && pod install && cd ..' to reinstall Pods"
fi

# Log files
echo ""
echo "📝 Cleaning log files..."
find . -name "*.log" -type f -delete 2>/dev/null && echo -e "${GREEN}✅ Removed log files${NC}" || echo -e "${YELLOW}No log files found${NC}"
find . -name "*.tmp" -type f -delete 2>/dev/null && echo -e "${GREEN}✅ Removed temp files${NC}" || echo -e "${YELLOW}No temp files found${NC}"
echo ""

# macOS files
echo "🍎 Cleaning macOS system files..."
find . -name ".DS_Store" -type f -delete 2>/dev/null && echo -e "${GREEN}✅ Removed .DS_Store files${NC}" || echo -e "${YELLOW}No .DS_Store files found${NC}"
echo ""

# Get final size
echo "📊 Calculating final project size..."
FINAL_SIZE=$(du -sh . 2>/dev/null | cut -f1)
echo ""
echo "================================"
echo -e "${GREEN}✨ Cleanup Complete!${NC}"
echo "================================"
echo "Initial size: ${INITIAL_SIZE}"
echo "Final size:   ${FINAL_SIZE}"
echo ""
echo "💡 To rebuild:"
echo "   - npm install (if node_modules was removed)"
echo "   - cd ios && pod install && cd .. (if Pods was removed)"
echo "   - npx expo start --clear (to clear Expo cache)"
echo ""
