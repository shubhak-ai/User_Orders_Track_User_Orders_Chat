# 🔐 Authentication Fix - Complete Guide

## Problems Found & Fixed

### ✅ Problem 1: Wrong Token Type (FIXED)
**Issue:** Frontend was sending `idToken` instead of `accessToken`
**Location:** `heibuddy/HeiBuddy/services/orderTrackingService.ts:122`
**Fix:** Changed from `session.tokens?.idToken` to `session.tokens?.accessToken`
**Status:** ✅ FIXED

### ⚠️ Problem 2: Cognito Pool Mismatch (NEEDS ACTION)
**Issue:** Backend and frontend use different Cognito User Pools
**Backend Pool:** `ap-south-1_1P95AOq4e`
**Frontend Pool:** `ap-south-1_CVhaihBrT`
**Status:** ⚠️ REQUIRES DECISION

---

## 🚀 Quick Fix Instructions

### Step 1: Choose Which Pool to Use

You need to decide which Cognito pool should be the "source of truth":

**Option A: Use Frontend Pool (Recommended)**
- Users are already registered in frontend pool
- No data migration needed
- Just update backend config

**Option B: Use Backend Pool**
- Update frontend config
- Users may need to re-register

### Step 2: Apply the Fix

#### If choosing Option A (Frontend Pool):

```bash
# 1. Stop the backend server (Ctrl+C in terminal)

# 2. Edit heibuddy-ai/.env
# Change these lines:
COGNITO_USER_POOL_ID=ap-south-1_CVhaihBrT
COGNITO_CLIENT_ID=3lupqh0090a3skf5nbfgu4c5bo

# 3. Restart backend
cd heibuddy-ai
npm run dev
```

#### If choosing Option B (Backend Pool):

```bash
# 1. Stop Expo (Ctrl+C in terminal)

# 2. Edit heibuddy/HeiBuddy/.env
# Change these lines:
EXPO_PUBLIC_AWS_USER_POOL_ID=ap-south-1_1P95AOq4e
EXPO_PUBLIC_AWS_CLIENT_ID=5n6h098nqefsunj9iep9bq4t7o

# 3. Restart Expo with cache clear
cd heibuddy/HeiBuddy
npm start --clear
```

### Step 3: Test the Integration

1. **Launch the app** on emulator
2. **Log in** with your credentials
3. **Navigate** to Orders section
4. **Check** - should now work without 401 errors!

---

## 📋 What Was Changed

### File: `orderTrackingService.ts`

**Before (WRONG):**
```typescript
const token = session.tokens?.idToken?.toString();
```

**After (CORRECT):**
```typescript
const token = session.tokens?.accessToken?.toString();
```

**Why?**
- Backend auth middleware expects **access tokens** (line 22 of `auth.middleware.ts`)
- Access tokens are for API authentication
- ID tokens are for user information only

---

## 🧪 How to Verify It's Working

### Test 1: Check Token in App

Add this debug code temporarily to any screen after login:

```typescript
import { fetchAuthSession } from 'aws-amplify/auth';

// After user logs in:
const session = await fetchAuthSession();
console.log('Access Token:', session.tokens?.accessToken?.toString().substring(0, 50));
console.log('Token valid:', !!session.tokens?.accessToken);
```

### Test 2: Manual API Test

```bash
# 1. Get token from app logs (from above)
TOKEN="eyJraWQiOiJ..."

# 2. Test orders endpoint
curl -X GET "http://localhost:3002/api/v1/orders" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"

# Expected: Success response or error from main API
# NOT: 401 Unauthorized
```

### Test 3: Check Backend Logs

Backend logs should show:
```
info: Fetching user orders {"userId":"user-uuid","status":undefined,"page":1,"limit":10}
```

NOT:
```
warn: JWT verification failed for both pools
```

---

## 🔍 Understanding the Fix

### Authentication Flow (After Fix):

```
1. User logs in via mobile app
   ↓
2. Cognito returns tokens:
   - accessToken ← We use THIS one ✅
   - idToken
   - refreshToken
   ↓
3. Frontend calls order API with accessToken
   ↓
4. Backend verifies accessToken with Cognito
   ↓
5. ✅ Token valid → Returns orders
   or
   ❌ Token invalid → 401 Unauthorized
```

### Why Access Token?

**Access Token:**
- Purpose: API authentication
- Contains: User ID, scopes, client ID
- Used for: Backend API calls
- Backend expects: `token_use: "access"` (line 22 of auth.middleware.ts)

**ID Token:**
- Purpose: User information
- Contains: Email, name, groups, etc.
- Used for: Display user info
- Backend rejects: Wrong token type

---

## ⚙️ Backend Token Verification

From `auth.middleware.ts`:

```typescript
const userVerifier = CognitoJwtVerifier.create({
  userPoolId: config.cognito.userPoolId,  // Must match frontend!
  tokenUse: 'access',                      // Expects ACCESS token
  clientId: config.cognito.clientId,       // Must match frontend!
});
```

This is why:
1. ✅ Token type must be "access"
2. ✅ Pool ID must match
3. ✅ Client ID must match

---

## 📊 Comparison: Before vs After

### Before Fix:

| Component | Token Type | Pool ID | Result |
|-----------|------------|---------|--------|
| Frontend sends | ID Token | CVhaihBrT | ❌ |
| Backend expects | Access Token | 1P95AOq4e | ❌ |
| **Result** | **Token Rejected** | **Pool Mismatch** | **401 Error** |

### After Fix:

| Component | Token Type | Pool ID | Result |
|-----------|------------|---------|--------|
| Frontend sends | ✅ Access Token | CVhaihBrT | ✅ |
| Backend expects | ✅ Access Token | CVhaihBrT* | ✅ |
| **Result** | **Token Accepted** | **Pool Match** | **Success** |

*After you update backend config

---

## 🎯 Action Items

### ✅ Already Done:
1. ✅ Fixed token type in `orderTrackingService.ts`
2. ✅ Created documentation

### 🔲 You Need To Do:
1. **Choose which Cognito pool to use**
2. **Update the .env file** (backend or frontend)
3. **Restart the server/app**
4. **Test the login and API calls**

---

## 🐛 Troubleshooting

### Still Getting 401?

**Check 1: Cognito pools match?**
```bash
# Backend
grep COGNITO_USER_POOL_ID heibuddy-ai/.env

# Frontend
grep EXPO_PUBLIC_AWS_USER_POOL_ID heibuddy/HeiBuddy/.env

# Should be SAME!
```

**Check 2: Using access token?**
```typescript
// In orderTrackingService.ts line 122:
const token = session.tokens?.accessToken?.toString();  // ✅ Correct
// NOT:
const token = session.tokens?.idToken?.toString();      // ❌ Wrong
```

**Check 3: Backend restarted?**
```bash
# Stop (Ctrl+C) and restart:
cd heibuddy-ai
npm run dev
```

**Check 4: Token not expired?**
```bash
# Tokens expire after 1 hour
# Log out and log in again
```

### Getting "Invalid token"?

This means:
- ❌ Token is from wrong Cognito pool
- ❌ Token has expired
- ❌ Pool IDs don't match
- ❌ Client IDs don't match

---

## 📞 Next Steps

1. **Decide on Cognito pool** (frontend or backend)
2. **Update the .env file** accordingly
3. **Restart services**
4. **Test end-to-end**:
   - Log in to app
   - Navigate to orders
   - Should see orders or "No orders" (not 401!)

---

## ✅ Success Criteria

You'll know it's working when:

✅ User can log in to app
✅ App doesn't show 401 errors
✅ Orders screen loads (even if empty)
✅ Backend logs show "Fetching user orders"
✅ No "JWT verification failed" in backend logs

---

**After following these steps, authentication will work perfectly!** 🎉
