# 🚀 Quick Setup Guide - User Orders Chat

## ⏱ 10-Minute Setup

Follow these steps to get the order chat system up and running.

---

## 📋 Prerequisites

- ✅ Node.js 18+ installed
- ✅ DynamoDB Local running (or AWS account)
- ✅ Redis running
- ✅ AWS Cognito configured
- ✅ Backend server (heibuddy-ai) set up
- ✅ Frontend app (HeiBuddy) set up

---

## 🔧 Step 1: Database Setup (2 minutes)

### Option A: Local DynamoDB

```bash
# Start DynamoDB Local (if not already running)
docker run -d -p 8000:8000 amazon/dynamodb-local

# Create table
cd /Users/heibuddyai/Desktop/heibuddy/heibuddy-ai
aws dynamodb create-table \
  --cli-input-json file://database/dynamodb/order-chats-schema.json \
  --endpoint-url http://localhost:8000

# Verify table
aws dynamodb describe-table \
  --table-name heibuddy-order-chats \
  --endpoint-url http://localhost:8000
```

### Option B: AWS DynamoDB

```bash
# Create production table
aws dynamodb create-table \
  --cli-input-json file://database/dynamodb/order-chats-schema.json \
  --region ap-south-1

# Enable backups
aws dynamodb update-continuous-backups \
  --table-name heibuddy-order-chats \
  --point-in-time-recovery-specification PointInTimeRecoveryEnabled=true \
  --region ap-south-1
```

---

## 🖥 Step 2: Backend Setup (3 minutes)

### Verify Configuration

Check `.env` file has these variables:
```bash
cd /Users/heibuddyai/Desktop/heibuddy/heibuddy-ai
cat .env | grep -E "DYNAMODB|REDIS|COGNITO"
```

Should show:
```env
DYNAMODB_ENDPOINT=http://localhost:8000  # or empty for AWS
REDIS_HOST=localhost
REDIS_PORT=6379
COGNITO_USER_POOL_ID=ap-south-1_CVhaihBrT
COGNITO_CLIENT_ID=3lupqh0090a3skf5nbfgu4c5bo
COGNITO_PARTNER_USER_POOL_ID=ap-south-1_ikCGK99ot
```

### Start Backend Server

```bash
cd /Users/heibuddyai/Desktop/heibuddy/heibuddy-ai
npm run dev
```

**Expected Output:**
```
✓ Server started on port: 3002
✓ WebSocket server initialised on /ws
✓ WebSocket server initialised on /ws/chat  ← LOOK FOR THIS
✓ 29 AI engines registered
✓ Redis connected
```

### Test Endpoints

```bash
# Health check
curl http://localhost:3002/api/v1/health/live
# Should return: {"status":"alive"}

# Chat endpoint (without auth, should return 401)
curl http://localhost:3002/api/v1/orders/TEST-123/chat
# Should return: {"error":{"code":"UNAUTHORIZED","message":"Missing token"}}
```

✅ **If you see "Missing token" error, the chat routes are working!**

---

## 📱 Step 3: Frontend Setup (2 minutes)

### Update Environment

```bash
cd /Users/heibuddyai/Desktop/heibuddy/heibuddy/HeiBuddy
nano .env
```

Add/verify:
```env
EXPO_PUBLIC_API_URL=http://10.0.2.2:3002
EXPO_PUBLIC_WS_URL=ws://10.0.2.2:3002/ws/chat
```

### Start App

```bash
npx expo start
```

Press `a` for Android emulator or scan QR code on device.

---

## 🧪 Step 4: Test End-to-End (3 minutes)

### Get Test JWT Token

**Method 1: From Mobile App (Easiest)**
1. Open app
2. Log in with test account
3. Check console logs for access token
4. Copy the token

**Method 2: From AWS CLI**
```bash
aws cognito-idp admin-initiate-auth \
  --user-pool-id ap-south-1_CVhaihBrT \
  --client-id 3lupqh0090a3skf5nbfgu4c5bo \
  --auth-flow ADMIN_NO_SRP_AUTH \
  --auth-parameters USERNAME=test@example.com,PASSWORD=YourPassword
```

### Run API Tests

```bash
export JWT_TOKEN="your-jwt-token-here"
export ORDER_ID="ORD-TEST-123"
./test-order-chat-api.sh
```

**Expected Output:**
```
✓ PASSED (HTTP 200) - Get or Create Chat
✓ PASSED (HTTP 201) - Send Text Message
✓ PASSED (HTTP 200) - Get Messages
✓ PASSED (HTTP 200) - Mark as Read
```

### Test in Mobile App

1. Navigate to an order (or use order ID: `ORD-TEST-123`)
2. Click **"Chat with Partner"** button (add this to order screen if not present)
3. You should see:
   - Chat screen loads
   - Partner name in header
   - Online/offline status
   - Empty chat or existing messages
4. Send a test message
5. Message should appear instantly (optimistic UI)
6. Check backend logs for confirmation

### Test WebSocket

```bash
# Install wscat if not already installed
npm install -g wscat

# Connect to WebSocket
wscat -c ws://localhost:3002/ws/chat

# After connected, send:
{"action":"join_chat","token":"YOUR_JWT_TOKEN","orderId":"ORD-TEST-123"}

# You should see: WebSocket connection from... in backend logs

# Send a message:
{"action":"send_message","token":"YOUR_JWT_TOKEN","orderId":"ORD-TEST-123","message":"Hello from wscat!"}

# You should see the message in the app and backend logs
```

---

## 🎉 Step 5: Verify Everything Works

### Checklist

- [ ] Backend server running (port 3002)
- [ ] DynamoDB table created
- [ ] Redis connected
- [ ] Health check returns `{"status":"alive"}`
- [ ] Chat endpoint returns 401 without auth
- [ ] Frontend app running
- [ ] Can navigate to chat screen
- [ ] Can send messages
- [ ] Messages appear in real-time
- [ ] WebSocket connects successfully
- [ ] Typing indicator works
- [ ] Online status updates

### If Something Doesn't Work

**Backend won't start:**
```bash
# Check Node version
node --version  # Should be 18+

# Reinstall dependencies
npm install

# Check logs
npm run dev 2>&1 | tee backend.log
```

**DynamoDB errors:**
```bash
# Check if DynamoDB Local is running
curl http://localhost:8000
# Should return: {"__type":"com.amazon.coral.service#UnknownOperationException"...}

# List tables
aws dynamodb list-tables --endpoint-url http://localhost:8000

# If table doesn't exist, create it again
aws dynamodb create-table --cli-input-json file://database/dynamodb/order-chats-schema.json --endpoint-url http://localhost:8000
```

**Redis errors:**
```bash
# Check if Redis is running
redis-cli ping
# Should return: PONG

# If not running:
redis-server
```

**Frontend can't connect:**
```bash
# For Android Emulator, use 10.0.2.2 instead of localhost
EXPO_PUBLIC_API_URL=http://10.0.2.2:3002

# For iOS Simulator or real device on same network:
EXPO_PUBLIC_API_URL=http://YOUR_LOCAL_IP:3002

# Find your local IP:
# macOS: ipconfig getifaddr en0
# Linux: hostname -I | awk '{print $1}'
```

**401 Unauthorized errors:**
```bash
# Verify JWT token is valid
echo $JWT_TOKEN | cut -d'.' -f2 | base64 -d 2>/dev/null | jq

# Check Cognito pool IDs match between frontend and backend
grep COGNITO_USER_POOL_ID heibuddy-ai/.env
grep EXPO_PUBLIC_AWS_USER_POOL_ID heibuddy/HeiBuddy/.env
# These should match!
```

---

## 📚 Next Steps

1. **Read Full Documentation:**
   - [USER_ORDERS_CHAT_IMPLEMENTATION.md](USER_ORDERS_CHAT_IMPLEMENTATION.md) - Complete guide
   - [USER_ORDERS_CHAT_SUMMARY.md](USER_ORDERS_CHAT_SUMMARY.md) - Summary

2. **Import Postman Collection:**
   - Open Postman
   - Import `postman-order-chat-collection.json`
   - Set `JWT_TOKEN` and `ORDER_ID` variables
   - Run requests

3. **Add Chat Button to Order Screens:**
   - Order tracking screen ([order-tracking.tsx](heibuddy/HeiBuddy/app/order-tracking.tsx))
   - Orders list screen ([orders-list.tsx](heibuddy/HeiBuddy/app/orders-list.tsx))

4. **Test with Real Orders:**
   - Create a real order in the system
   - Test chat between user and partner accounts
   - Verify real-time messaging

5. **Deploy to Staging:**
   - Follow deployment guide in implementation doc
   - Test on staging environment
   - Monitor logs and metrics

---

## 🆘 Need Help?

**Common Questions:**

**Q: Where do I add the chat button?**
A: In `order-tracking.tsx`, add a button that navigates to `/order-chat?orderId=${orderId}`

**Q: How do I test with two users?**
A: Open two emulators/devices, log in as user and partner, send messages

**Q: Can I use MySQL instead of DynamoDB?**
A: Yes! Use the SQL schema in `database/migrations/create-order-chats-tables.sql`

**Q: WebSocket keeps disconnecting?**
A: Check ALB timeout settings (should be 3600s), verify network connection

**Q: Messages not appearing?**
A: Check backend logs, verify WebSocket connection, check DynamoDB permissions

---

## ✅ Setup Complete!

You should now have:
- ✅ Backend running with chat endpoints
- ✅ WebSocket server for real-time messaging
- ✅ DynamoDB table for message persistence
- ✅ Frontend chat UI working
- ✅ End-to-end testing passing

**Ready to start chatting!** 💬

---

**Setup Time:** ~10 minutes
**Last Updated:** February 18, 2026
