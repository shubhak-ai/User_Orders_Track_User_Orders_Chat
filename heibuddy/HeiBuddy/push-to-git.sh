#!/bin/bash

# Push HeiBuddy code to GitHub feature branch
# This script will add your SSH key and push to HeiBuddy_feature branch

set -e

echo "🚀 Pushing HeiBuddy code to GitHub"
echo "==================================="
echo ""

# Check if SSH key is already added
if ssh-add -l 2>/dev/null | grep -q "id_ed25519_heibuddy"; then
    echo "✅ SSH key already loaded"
else
    echo "🔑 Adding SSH key..."
    echo "You'll be prompted for your passphrase..."
    ssh-add ~/.ssh/id_ed25519_heibuddy
    echo "✅ SSH key added"
fi

echo ""
echo "📤 Pushing to HeiBuddy_feature branch..."
cd /Users/chandrasekar/MyProject/Yugasis/HeiBuddyApp/HeiBuddy
git push -u origin HeiBuddy_feature

echo ""
echo "✅ Successfully pushed to https://github.com/heibuddyysplai/heibuddy/tree/HeiBuddy_feature"
