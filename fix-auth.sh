#!/bin/bash

echo "=========================================="
echo "  HeiBuddy Authentication Fix Script"
echo "=========================================="
echo ""
echo "This script will sync your Cognito User Pool configuration"
echo "between frontend and backend."
echo ""
echo "Current Configuration:"
echo "----------------------"
echo "Backend Pool:  ap-south-1_1P95AOq4e"
echo "Frontend Pool: ap-south-1_CVhaihBrT"
echo ""
echo "⚠️  These don't match! Choose which one to use:"
echo ""
echo "1. Use FRONTEND pool (ap-south-1_CVhaihBrT) - Update backend"
echo "   └─ Recommended if users are already registered in frontend"
echo ""
echo "2. Use BACKEND pool (ap-south-1_1P95AOq4e) - Update frontend"
echo "   └─ Recommended if backend pool is your production pool"
echo ""
read -p "Enter your choice (1 or 2): " choice

if [ "$choice" = "1" ]; then
    echo ""
    echo "Updating BACKEND to match frontend..."
    echo "--------------------------------------"

    # Backup first
    cp heibuddy-ai/.env heibuddy-ai/.env.backup
    echo "✓ Backup created: heibuddy-ai/.env.backup"

    # Update backend .env
    sed -i.bak 's/COGNITO_USER_POOL_ID=ap-south-1_1P95AOq4e/COGNITO_USER_POOL_ID=ap-south-1_CVhaihBrT/' heibuddy-ai/.env
    sed -i.bak 's/COGNITO_CLIENT_ID=5n6h098nqefsunj9iep9bq4t7o/COGNITO_CLIENT_ID=3lupqh0090a3skf5nbfgu4c5bo/' heibuddy-ai/.env
    rm heibuddy-ai/.env.bak

    echo "✓ Backend configuration updated"
    echo ""
    echo "New Backend Configuration:"
    echo "  COGNITO_USER_POOL_ID=ap-south-1_CVhaihBrT"
    echo "  COGNITO_CLIENT_ID=3lupqh0090a3skf5nbfgu4c5bo"
    echo ""
    echo "⚠️  IMPORTANT: Restart your backend server:"
    echo "  1. Stop current server (Ctrl+C)"
    echo "  2. Run: cd heibuddy-ai && npm run dev"

elif [ "$choice" = "2" ]; then
    echo ""
    echo "Updating FRONTEND to match backend..."
    echo "--------------------------------------"

    # Backup first
    cp heibuddy/HeiBuddy/.env heibuddy/HeiBuddy/.env.backup
    echo "✓ Backup created: heibuddy/HeiBuddy/.env.backup"

    # Update frontend .env
    sed -i.bak 's/EXPO_PUBLIC_AWS_USER_POOL_ID=ap-south-1_CVhaihBrT/EXPO_PUBLIC_AWS_USER_POOL_ID=ap-south-1_1P95AOq4e/' heibuddy/HeiBuddy/.env
    sed -i.bak 's/EXPO_PUBLIC_AWS_CLIENT_ID=3lupqh0090a3skf5nbfgu4c5bo/EXPO_PUBLIC_AWS_CLIENT_ID=5n6h098nqefsunj9iep9bq4t7o/' heibuddy/HeiBuddy/.env
    rm heibuddy/HeiBuddy/.env.bak

    echo "✓ Frontend configuration updated"
    echo ""
    echo "New Frontend Configuration:"
    echo "  EXPO_PUBLIC_AWS_USER_POOL_ID=ap-south-1_1P95AOq4e"
    echo "  EXPO_PUBLIC_AWS_CLIENT_ID=5n6h098nqefsunj9iep9bq4t7o"
    echo ""
    echo "⚠️  IMPORTANT: Restart Expo:"
    echo "  1. Stop Expo (Ctrl+C)"
    echo "  2. Run: cd heibuddy/HeiBuddy && npm start --clear"
    echo "  3. Users will need to log in again"

else
    echo ""
    echo "❌ Invalid choice. Exiting."
    exit 1
fi

echo ""
echo "=========================================="
echo "✓ Configuration updated successfully!"
echo "=========================================="
echo ""
echo "Next Steps:"
echo "1. Restart the server/app as shown above"
echo "2. Log in to the mobile app"
echo "3. Navigate to Orders section"
echo "4. Should work without 401 errors!"
echo ""
echo "📖 For detailed information, see:"
echo "   - AUTHENTICATION_FIX.md"
echo "   - AUTHENTICATION_SETUP.md"
echo ""
