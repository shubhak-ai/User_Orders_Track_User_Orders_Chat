# Authentication Setup Guide

## 🔐 Current Issue

The backend and frontend are configured with **different Cognito User Pools**, causing authentication to fail.

### Backend Configuration (`heibuddy-ai/.env`):
```
COGNITO_USER_POOL_ID=ap-south-1_1P95AOq4e
COGNITO_CLIENT_ID=5n6h098nqefsunj9iep9bq4t7o
```

### Frontend Configuration (`heibuddy/HeiBuddy/.env`):
```
EXPO_PUBLIC_AWS_USER_POOL_ID=ap-south-1_CVhaihBrT
EXPO_PUBLIC_AWS_CLIENT_ID=3lupqh0090a3skf5nbfgu4c5bo
```

## ❗ These Don't Match!

When a user logs in through the mobile app:
1. ✅ Frontend authenticates with pool `ap-south-1_CVhaihBrT`
2. ✅ Gets a JWT token from that pool
3. ❌ Sends token to backend
4. ❌ Backend tries to verify with pool `ap-south-1_1P95AOq4e`
5. ❌ **Verification fails** → 401 Unauthorized

---

## 🔧 Solution: Sync Cognito Pools

You have **two options**:

### Option 1: Update Backend to Match Frontend (Recommended)

Update `heibuddy-ai/.env`:

```bash
# Change from:
COGNITO_USER_POOL_ID=ap-south-1_1P95AOq4e
COGNITO_CLIENT_ID=5n6h098nqefsunj9iep9bq4t7o

# To match frontend:
COGNITO_USER_POOL_ID=ap-south-1_CVhaihBrT
COGNITO_CLIENT_ID=3lupqh0090a3skf5nbfgu4c5bo
```

**Then restart the backend:**
```bash
# Stop current server (Ctrl+C)
# Then:
npm run dev
```

### Option 2: Update Frontend to Match Backend

Update `heibuddy/HeiBuddy/.env`:

```bash
# Change from:
EXPO_PUBLIC_AWS_USER_POOL_ID=ap-south-1_CVhaihBrT
EXPO_PUBLIC_AWS_CLIENT_ID=3lupqh0090a3skf5nbfgu4c5bo

# To match backend:
EXPO_PUBLIC_AWS_USER_POOL_ID=ap-south-1_1P95AOq4e
EXPO_PUBLIC_AWS_CLIENT_ID=5n6h098nqefsunj9iep9bq4t7o
```

**Then restart Expo:**
```bash
# Stop Expo (Ctrl+C)
# Then:
npm start
```

---

## 🧪 How to Test After Fixing

### Step 1: Get a Valid Token

**Method A: From Mobile App (After Login)**

Add this to any screen after login:

```typescript
import { fetchAuthSession } from 'aws-amplify/auth';

const session = await fetchAuthSession();
const token = session.tokens?.accessToken?.toString();
console.log('Token:', token);
```

**Method B: Using AWS CLI**

```bash
aws cognito-idp initiate-auth \
  --auth-flow USER_PASSWORD_AUTH \
  --client-id YOUR_CLIENT_ID \
  --auth-parameters USERNAME=user@example.com,PASSWORD=yourpassword \
  --region ap-south-1
```

### Step 2: Test API with Token

```bash
# Replace YOUR_TOKEN with actual token
TOKEN="eyJraWQiOiJ..."

# Test orders endpoint
curl -X GET "http://localhost:3002/api/v1/orders" \
  -H "Authorization: Bearer $TOKEN" \
  | jq .

# Expected: Success response or error from main API (not 401)
```

---

## 🔍 Understanding the Authentication Flow

```
┌─────────────┐
│ Mobile App  │
└──────┬──────┘
       │ 1. User logs in
       ↓
┌─────────────────┐
│ AWS Cognito     │  Pool: ap-south-1_CVhaihBrT (frontend)
│ User Pool       │  or   ap-south-1_1P95AOq4e (backend)
└──────┬──────────┘
       │ 2. Returns JWT token
       ↓
┌─────────────┐
│ Mobile App  │
└──────┬──────┘
       │ 3. Includes token in API calls
       │    Authorization: Bearer <token>
       ↓
┌─────────────────┐
│ Backend API     │
│ (heibuddy-ai)   │
└──────┬──────────┘
       │ 4. Verifies token with Cognito
       ↓
┌─────────────────┐
│ AWS Cognito     │  ⚠️ MUST be SAME pool!
│ User Pool       │
└─────────────────┘
       │ 5. Token valid?
       ↓
    ✅ Yes → Process request
    ❌ No  → 401 Unauthorized
```

---

## 📝 What Each Token Contains

**Access Token** (what backend expects):
```json
{
  "sub": "user-uuid-here",
  "token_use": "access",
  "scope": "openid email",
  "auth_time": 1676543210,
  "exp": 1676546810,
  "iat": 1676543210,
  "jti": "token-id",
  "client_id": "your-client-id",
  "username": "user@example.com"
}
```

**ID Token** (contains user info):
```json
{
  "sub": "user-uuid-here",
  "token_use": "id",
  "email": "user@example.com",
  "email_verified": true,
  "cognito:groups": ["users"],
  "exp": 1676546810,
  "iat": 1676543210
}
```

---

## 🛠️ Quick Fix Script

I'll create an automated fix:

```bash
# Save this as fix-cognito-sync.sh

#!/bin/bash

echo "Which pool should we use?"
echo "1. Frontend pool (ap-south-1_CVhaihBrT) - Update backend"
echo "2. Backend pool (ap-south-1_1P95AOq4e) - Update frontend"
read -p "Choice (1 or 2): " choice

if [ "$choice" = "1" ]; then
    echo "Updating backend to match frontend..."
    # Update backend .env
    sed -i '' 's/COGNITO_USER_POOL_ID=ap-south-1_1P95AOq4e/COGNITO_USER_POOL_ID=ap-south-1_CVhaihBrT/' heibuddy-ai/.env
    sed -i '' 's/COGNITO_CLIENT_ID=5n6h098nqefsunj9iep9bq4t7o/COGNITO_CLIENT_ID=3lupqh0090a3skf5nbfgu4c5bo/' heibuddy-ai/.env
    echo "✓ Backend updated. Restart server: cd heibuddy-ai && npm run dev"
else
    echo "Updating frontend to match backend..."
    # Update frontend .env
    sed -i '' 's/EXPO_PUBLIC_AWS_USER_POOL_ID=ap-south-1_CVhaihBrT/EXPO_PUBLIC_AWS_USER_POOL_ID=ap-south-1_1P95AOq4e/' heibuddy/HeiBuddy/.env
    sed -i '' 's/EXPO_PUBLIC_AWS_CLIENT_ID=3lupqh0090a3skf5nbfgu4c5bo/EXPO_PUBLIC_AWS_CLIENT_ID=5n6h098nqefsunj9iep9bq4t7o/' heibuddy/HeiBuddy/.env
    echo "✓ Frontend updated. Restart Expo: cd heibuddy/HeiBuddy && npm start"
fi
```

---

## ✅ Verification Checklist

After fixing the Cognito pool mismatch:

- [ ] Backend `.env` has correct `COGNITO_USER_POOL_ID`
- [ ] Frontend `.env` has matching `EXPO_PUBLIC_AWS_USER_POOL_ID`
- [ ] Backend restarted
- [ ] Frontend restarted (clear cache: `npm start --clear`)
- [ ] User can log in to app
- [ ] Token is generated
- [ ] API call with token returns success (not 401)

---

## 🎯 Expected Behavior After Fix

**Before Fix:**
```bash
curl -H "Authorization: Bearer <token>" http://localhost:3002/api/v1/orders
# Response: {"error":{"code":"UNAUTHORIZED","message":"Invalid token"}}
```

**After Fix:**
```bash
curl -H "Authorization: Bearer <token>" http://localhost:3002/api/v1/orders
# Response: {"success":true,"data":{"orders":[...],"pagination":{...}}}
# Or: Error from main API (which is fine - means auth worked!)
```

---

## 📞 Still Having Issues?

Check these common problems:

1. **Token expired?**
   - Tokens expire after 1 hour
   - Log in again to get fresh token

2. **Wrong token type?**
   - Backend expects **access token** not ID token
   - Use `session.tokens?.accessToken` not `idToken`

3. **Cognito pool region mismatch?**
   - All pools should be in `ap-south-1`

4. **Client ID mismatch?**
   - Client ID must match the pool

---

## 📚 Related Files

- Backend auth: `heibuddy-ai/src/middlewares/auth.middleware.ts`
- Backend config: `heibuddy-ai/.env`
- Frontend config: `heibuddy/HeiBuddy/.env`
- Frontend auth: Uses AWS Amplify automatically

---

**Fix the Cognito pool mismatch and authentication will work perfectly!** 🔐
