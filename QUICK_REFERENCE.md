# 📋 Quick Reference - User Orders Chat

## 🚀 Quick Start (3 Commands)

```bash
# 1. Create DynamoDB table
aws dynamodb create-table \
  --cli-input-json file://heibuddy-ai/database/dynamodb/order-chats-schema.json \
  --endpoint-url http://localhost:8000

# 2. Backend already running ✅ (check with: curl http://localhost:3002/api/v1/health/live)

# 3. Start frontend
cd heibuddy/HeiBuddy && npx expo start
```

---

## 🔑 Essential Commands

### Backend

```bash
# Start server
cd heibuddy-ai && npm run dev

# Check health
curl http://localhost:3002/api/v1/health/live

# View logs
tail -f /private/tmp/claude-501/.../b690914.output

# Stop server
pkill -f "ts-node-dev"
```

### Database

```bash
# DynamoDB Local - Start
docker run -d -p 8000:8000 amazon/dynamodb-local

# Create table
aws dynamodb create-table \
  --cli-input-json file://heibuddy-ai/database/dynamodb/order-chats-schema.json \
  --endpoint-url http://localhost:8000

# List tables
aws dynamodb list-tables --endpoint-url http://localhost:8000

# Check table
aws dynamodb describe-table \
  --table-name heibuddy-order-chats \
  --endpoint-url http://localhost:8000
```

### Testing

```bash
# API tests
export JWT_TOKEN="your-token"
./test-order-chat-api.sh

# WebSocket test
npm install -g wscat
wscat -c ws://localhost:3002/ws/chat
# Then send: {"action":"join_chat","token":"JWT","orderId":"ORD-123"}

# Health check
curl http://localhost:3002/api/v1/health/live
```

---

## 📡 API Endpoints

```bash
BASE_URL=http://localhost:3002/api/v1

# Get or create chat
curl $BASE_URL/orders/{orderId}/chat \
  -H "Authorization: Bearer $JWT_TOKEN"

# Send message
curl -X POST $BASE_URL/orders/{orderId}/chat/message \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello!","message_type":"text"}'

# Get messages
curl $BASE_URL/orders/{orderId}/chat/messages?limit=50 \
  -H "Authorization: Bearer $JWT_TOKEN"

# Mark as read
curl -X PATCH $BASE_URL/orders/{orderId}/chat/read \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{}'
```

---

## 🔌 WebSocket Events

### Connect & Join
```json
{"action":"join_chat","token":"JWT_TOKEN","orderId":"ORD-123"}
```

### Send Message
```json
{"action":"send_message","token":"JWT","orderId":"ORD-123","message":"Hello!","messageType":"text"}
```

### Typing
```json
{"action":"typing_start","token":"JWT","orderId":"ORD-123"}
{"action":"typing_stop","token":"JWT","orderId":"ORD-123"}
```

### Leave
```json
{"action":"leave_chat","token":"JWT","orderId":"ORD-123"}
```

---

## 🗂 File Locations

### Backend
```
heibuddy-ai/src/
├── routes/order-chat.routes.ts       # REST endpoints
├── services/order-chat.service.ts    # Business logic
├── shared/types/chat.types.ts        # TypeScript types
└── websocket/chat.ws.ts              # WebSocket handler
```

### Frontend
```
heibuddy/HeiBuddy/
├── app/order-chat.tsx                # Chat UI screen
└── services/orderChatService.ts      # API + WebSocket client
```

### Database
```
heibuddy-ai/database/
├── dynamodb/order-chats-schema.json  # DynamoDB schema
└── migrations/create-order-chats-tables.sql  # SQL alternative
```

### Documentation
```
├── USER_ORDERS_CHAT_IMPLEMENTATION.md  # Complete guide
├── USER_ORDERS_CHAT_SUMMARY.md         # Summary
├── SETUP_ORDERS_CHAT.md                # Setup guide
├── ARCHITECTURE_ORDERS_CHAT.md         # Architecture
├── DEPLOYMENT_STATUS.md                # Current status
├── QUICK_REFERENCE.md                  # This file
├── test-order-chat-api.sh              # Test script
└── postman-order-chat-collection.json  # Postman
```

---

## 🔧 Configuration

### Backend (.env)
```env
PORT=3002
DYNAMODB_ENDPOINT=http://localhost:8000
REDIS_HOST=localhost
REDIS_PORT=6379
COGNITO_USER_POOL_ID=ap-south-1_CVhaihBrT
COGNITO_CLIENT_ID=3lupqh0090a3skf5nbfgu4c5bo
```

### Frontend (.env)
```env
EXPO_PUBLIC_API_URL=http://10.0.2.2:3002
EXPO_PUBLIC_WS_URL=ws://10.0.2.2:3002/ws/chat
```

---

## 🐛 Common Issues

### Backend won't start
```bash
npm install  # Install dependencies
node --version  # Check version (18+)
lsof -ti:3002  # Check port conflict
```

### DynamoDB errors
```bash
docker ps  # Check if DynamoDB running
curl http://localhost:8000  # Test connection
aws dynamodb list-tables --endpoint-url http://localhost:8000
```

### 401 Unauthorized
```bash
# Check token
echo $JWT_TOKEN | cut -d'.' -f2 | base64 -d | jq

# Verify Cognito pool match
grep COGNITO_USER_POOL_ID heibuddy-ai/.env
grep EXPO_PUBLIC_AWS_USER_POOL_ID heibuddy/HeiBuddy/.env
```

### Frontend can't connect
```bash
# Android emulator: use 10.0.2.2
# iOS simulator: use localhost or your IP
# Real device: use your local IP

# Find local IP:
ipconfig getifaddr en0  # macOS
hostname -I | awk '{print $1}'  # Linux
```

---

## 📊 Status Check

```bash
# Backend health
curl http://localhost:3002/api/v1/health/live

# DynamoDB
aws dynamodb describe-table \
  --table-name heibuddy-order-chats \
  --endpoint-url http://localhost:8000

# Redis
redis-cli ping

# All services
echo "Backend: $(curl -s http://localhost:3002/api/v1/health/live | jq -r .status)"
echo "Redis: $(redis-cli ping)"
echo "DynamoDB: $(curl -s http://localhost:8000 2>&1 | grep -q Exception && echo 'Running' || echo 'Not running')"
```

---

## 🚀 Production Deployment

```bash
# 1. Create production DynamoDB table
aws dynamodb create-table \
  --cli-input-json file://database/dynamodb/order-chats-schema.json \
  --region ap-south-1

# 2. Update environment variables
# Backend: Remove DYNAMODB_ENDPOINT (use AWS)
# Frontend: Update to production URLs

# 3. Build and deploy
cd heibuddy-ai
npm run build
docker build -t heibuddy-ai .
# Deploy to ECS/EKS

cd ../heibuddy/HeiBuddy
npx expo build:android
# Deploy to Play Store
```

---

## 📚 Documentation Links

- **Setup:** [SETUP_ORDERS_CHAT.md](SETUP_ORDERS_CHAT.md)
- **Implementation:** [USER_ORDERS_CHAT_IMPLEMENTATION.md](USER_ORDERS_CHAT_IMPLEMENTATION.md)
- **Architecture:** [ARCHITECTURE_ORDERS_CHAT.md](ARCHITECTURE_ORDERS_CHAT.md)
- **Status:** [DEPLOYMENT_STATUS.md](DEPLOYMENT_STATUS.md)

---

## ✅ Quick Checklist

- [x] Backend running (port 3002)
- [x] Dependencies installed
- [x] Routes registered
- [x] WebSocket enabled
- [ ] DynamoDB table created
- [ ] JWT token obtained
- [ ] API tests passing
- [ ] Frontend running
- [ ] End-to-end working

---

**Last Updated:** February 18, 2026
**Status:** 🟢 Backend Running
**Next Step:** Create DynamoDB table
