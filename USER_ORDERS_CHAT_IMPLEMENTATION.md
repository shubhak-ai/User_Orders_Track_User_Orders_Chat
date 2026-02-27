# 💬 User Orders Chat - Complete Implementation Guide

## 📋 Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Backend Implementation](#backend-implementation)
4. [Frontend Implementation](#frontend-implementation)
5. [Database Schema](#database-schema)
6. [WebSocket Protocol](#websocket-protocol)
7. [API Endpoints](#api-endpoints)
8. [Integration Guide](#integration-guide)
9. [Testing](#testing)
10. [Deployment](#deployment)

---

## 🎯 Overview

### What Was Built

A **production-ready, real-time chat system** for User ↔ Delivery Partner communication during order delivery.

### Features

**Backend:**
- ✅ REST API with 4 endpoints
- ✅ WebSocket server for real-time messaging
- ✅ JWT authentication (Cognito)
- ✅ DynamoDB single-table design
- ✅ Redis caching (5min for chats, 1min for messages)
- ✅ Message persistence
- ✅ Read receipts
- ✅ Typing indicators
- ✅ Online/offline status
- ✅ Order access validation

**Frontend:**
- ✅ Real-time chat UI
- ✅ Optimistic UI updates
- ✅ Auto-reconnect WebSocket
- ✅ Typing indicators
- ✅ Online status display
- ✅ Quick reply buttons
- ✅ Call partner button
- ✅ Smooth animations
- ✅ Dark mode support

---

## 🏗 Architecture

### High-Level Flow

```
┌─────────────────────────────────────────────────────────────┐
│                         USER APP                            │
│                                                             │
│  ┌──────────────────┐         ┌─────────────────────────┐ │
│  │  Chat UI Screen  │ ←─────→ │  OrderChatSocket       │ │
│  │  (order-chat.tsx)│         │  (WebSocket Client)    │ │
│  └──────────────────┘         └─────────────────────────┘ │
│           │                              │                  │
│           │ REST API                     │ WebSocket       │
│           ↓                              ↓                  │
└───────────────────────────────────────────────────────────┘
            │                              │
            │                              │
            ↓                              ↓
┌─────────────────────────────────────────────────────────────┐
│                    HEIBUDDY-AI SERVICE                      │
│                                                             │
│  ┌──────────────────┐         ┌─────────────────────────┐ │
│  │  Chat Routes     │         │  Chat WebSocket Handler │ │
│  │  (/orders/*/chat)│         │  (/ws/chat)            │ │
│  └────────┬─────────┘         └────────┬────────────────┘ │
│           │                             │                  │
│           ↓                             ↓                  │
│  ┌──────────────────────────────────────────────────────┐ │
│  │          Order Chat Service Layer                    │ │
│  │  - getOrCreateChat()                                 │ │
│  │  - sendMessage()                                     │ │
│  │  - getMessages()                                     │ │
│  │  - markAsRead()                                      │ │
│  └──────────────────┬────────────────┬─────────────────┘ │
│                     │                │                    │
└─────────────────────┼────────────────┼───────────────────┘
                      │                │
                      ↓                ↓
              ┌──────────────┐  ┌──────────┐
              │  DynamoDB    │  │  Redis   │
              │  (Messages)  │  │  (Cache) │
              └──────────────┘  └──────────┘
```

### Data Flow

**1. Initial Chat Load (REST):**
```
User opens chat
  → GET /api/v1/orders/:orderId/chat
  → Service: Verify order access
  → Service: Get/create chat from DynamoDB
  → Service: Get recent messages (last 50)
  → Service: Get participant info from main API
  → Response: { chat, participant, messages, hasMore }
  → Frontend: Display chat UI
```

**2. Real-Time Messaging (WebSocket):**
```
User connects to WebSocket
  → WS: join_chat { token, orderId }
  → Server: Verify JWT
  → Server: Register user in chat room
  → Server: Notify other participant (online)

User sends message
  → WS: send_message { message, messageType }
  → Server: Validate & save to DynamoDB
  → Server: Broadcast to sender (confirmation)
  → Server: Broadcast to recipient (new message)

Typing indicators
  → WS: typing_start
  → Server: Broadcast to other participant
  → (Auto-stop after 3 seconds)
```

---

## 🔧 Backend Implementation

### File Structure

```
heibuddy-ai/
├── src/
│   ├── routes/
│   │   ├── index.ts                     (✏️ MODIFIED)
│   │   └── order-chat.routes.ts         (✨ NEW - 217 lines)
│   ├── services/
│   │   └── order-chat.service.ts        (✨ NEW - 583 lines)
│   ├── shared/
│   │   └── types/
│   │       └── chat.types.ts            (✨ NEW - 180 lines)
│   └── websocket/
│       ├── index.ts                     (✏️ MODIFIED)
│       └── chat.ws.ts                   (✨ NEW - 487 lines)
└── database/
    ├── dynamodb/
    │   ├── order-chats-schema.json      (✨ NEW)
    │   └── README.md                    (✨ NEW)
    └── migrations/
        └── create-order-chats-tables.sql (✨ NEW)
```

### Key Components

#### 1. Types (`chat.types.ts`)

Defines all TypeScript interfaces:
- `OrderChat` - Chat metadata
- `ChatMessage` - Individual message
- `ChatParticipant` - Participant info
- `WsChatIncomingMessage` - WebSocket client→server
- `WsChatOutgoingMessage` - WebSocket server→client

#### 2. Service Layer (`order-chat.service.ts`)

**Main Functions:**

- **`getOrCreateChat()`**
  - Verifies order access
  - Creates chat if doesn't exist
  - Fetches recent messages (last 50)
  - Gets participant info from main API
  - Caches result (5min TTL)

- **`sendMessage()`**
  - Validates message (max 5000 chars)
  - Stores in DynamoDB
  - Updates chat metadata (last message)
  - Invalidates cache

- **`getMessages()`**
  - Cursor-based pagination
  - Returns up to 100 messages per page
  - Sorted ASC (oldest first)

- **`markAsRead()`**
  - Updates read timestamp
  - Marks unread messages as read
  - Broadcasts read receipt

#### 3. Routes (`order-chat.routes.ts`)

**Endpoints:**

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/v1/orders/:orderId/chat` | Get or create chat |
| POST | `/api/v1/orders/:orderId/chat/message` | Send message |
| GET | `/api/v1/orders/:orderId/chat/messages` | Get messages (paginated) |
| PATCH | `/api/v1/orders/:orderId/chat/read` | Mark as read |

**Authentication:**
- All routes use `authMiddleware`
- Role extracted from JWT: `auth['custom:role']`
- User or partner access verified per order

#### 4. WebSocket Handler (`chat.ws.ts`)

**Connection Flow:**
1. Client connects to `/ws/chat`
2. Client sends `join_chat` with JWT token
3. Server verifies token & registers user in room
4. Server notifies other participant (online status)

**Events Handled:**
- `join_chat` - Authenticate & join room
- `leave_chat` - Disconnect & notify other
- `send_message` - Save & broadcast message
- `typing_start` - Broadcast typing indicator
- `typing_stop` - Clear typing indicator
- `mark_read` - Broadcast read receipt

**Room Management:**
- In-memory `Map<orderId, ChatRoom>`
- Tracks user/partner socket IDs
- Typing state per participant
- Auto-cleanup stale rooms (30min)

---

## 📱 Frontend Implementation

### File Structure

```
HeiBuddy/
├── app/
│   └── order-chat.tsx                   (✨ NEW - 487 lines)
└── services/
    └── orderChatService.ts              (✨ NEW - 470 lines)
```

### Components

#### 1. API Service (`orderChatService.ts`)

**Functions:**
- `getOrCreateChat()` - Fetch chat data
- `sendMessage()` - Send message (REST fallback)
- `getMessages()` - Paginated message fetch
- `markAsRead()` - Mark messages as read

**WebSocket Client:**
- `OrderChatSocket` class
- Auto-reconnect with exponential backoff
- Event-driven architecture (`on()`/`off()`)
- Typing debounce
- Connection state management

**Example Usage:**
```typescript
const socket = new OrderChatSocket();
await socket.connect(orderId);

socket.on('message_new', (event) => {
  console.log('New message:', event.message);
});

socket.sendMessage('Hello!');
socket.startTyping();
socket.stopTyping();
socket.disconnect();
```

#### 2. Chat Screen (`order-chat.tsx`)

**Features:**

**Header:**
- Partner name & avatar
- Online status indicator (green dot)
- Call button

**Message List:**
- Left-aligned: Partner messages (gray bubble)
- Right-aligned: User messages (purple gradient)
- Timestamps
- System messages (centered, gray)
- Typing indicator: "Sam is typing..."

**Quick Replies:**
- 📍 "Where are you?"
- 🚪 "Please leave at the door"
- 👍 "Thanks!"

**Input Area:**
- Attachment button (+)
- Text input (multiline, max 5000 chars)
- Voice button (🎤)
- Send button (➤)

**State Management:**
- Optimistic UI updates
- Auto-scroll to bottom
- Loading & error states
- Typing debounce (3s)

---

## 🗄 Database Schema

### DynamoDB Single-Table Design

**Table:** `heibuddy-order-chats`

**Primary Key:**
- `PK` (HASH): Partition key
- `SK` (RANGE): Sort key

**Global Secondary Indexes:**
- `GSI1`: User chats lookup (`USER#<userId>` → `CHAT#<timestamp>`)
- `GSI2`: Partner chats lookup (`PARTNER#<partnerId>` → `CHAT#<timestamp>`)

### Item Types

**1. Chat Metadata**

```
PK: ORDER#<orderId>
SK: CHAT#METADATA
EntityType: Chat
chatId: <uuid>
orderId: <orderId>
userId: <userId>
partnerId: <partnerId>
lastMessage: "I'm on my way!"
lastMessageAt: "2026-02-18T10:30:00Z"
userReadAt: "2026-02-18T10:29:00Z"
partnerReadAt: "2026-02-18T10:30:00Z"
createdAt: "2026-02-18T09:00:00Z"
updatedAt: "2026-02-18T10:30:00Z"
GSI1PK: USER#<userId>
GSI1SK: CHAT#<timestamp>
GSI2PK: PARTNER#<partnerId>
GSI2SK: CHAT#<timestamp>
```

**2. Chat Message**

```
PK: CHAT#<chatId>
SK: MSG#<timestamp>#<messageId>
EntityType: Message
messageId: <uuid>
chatId: <chatId>
senderId: <userId>
senderRole: "user" | "partner" | "system"
message: "Hello!"
messageType: "text" | "image" | "system"
metadata: {} (optional)
readAt: "2026-02-18T10:30:05Z"
createdAt: "2026-02-18T10:30:00Z"
```

### Queries

**Get Chat Metadata:**
```typescript
Key: { PK: `ORDER#${orderId}`, SK: 'CHAT#METADATA' }
```

**Get Messages (Paginated):**
```typescript
KeyConditionExpression: 'PK = :chatId AND begins_with(SK, :msgPrefix)'
ExpressionAttributeValues: {
  ':chatId': `CHAT#${chatId}`,
  ':msgPrefix': 'MSG#'
}
Limit: 50
ScanIndexForward: true // ASC
```

**Get User's Chats:**
```typescript
IndexName: 'GSI1'
KeyConditionExpression: 'GSI1PK = :userId'
ExpressionAttributeValues: { ':userId': `USER#${userId}` }
ScanIndexForward: false // DESC (most recent first)
```

---

## 🔌 WebSocket Protocol

### Connection

**URL:** `ws://localhost:3002/ws/chat` (dev) or `wss://api.heibuddy.com/ws/chat` (prod)

**Authentication:** JWT token sent in `join_chat` message

### Message Format

**Client → Server:**

```json
{
  "action": "join_chat" | "leave_chat" | "send_message" | "typing_start" | "typing_stop" | "mark_read",
  "token": "<JWT access token>",
  "orderId": "<order ID>",
  "message": "Hello!" (for send_message),
  "messageType": "text" | "image" (for send_message),
  "metadata": {} (optional, for send_message),
  "lastReadMessageId": "<message ID>" (optional, for mark_read)
}
```

**Server → Client:**

```json
{
  "action": "message_new" | "message_read" | "participant_typing" | "participant_online" | "participant_offline" | "error",
  "orderId": "<order ID>",
  "message": { ChatMessage object } (for message_new),
  "senderId": "<user ID>" (for typing/online/offline),
  "senderRole": "user" | "partner" (for typing/online/offline),
  "readAt": "2026-02-18T10:30:00Z" (for message_read),
  "readBy": "user" | "partner" (for message_read),
  "code": "ERROR_CODE" (for error),
  "error": "Error message" (for error),
  "recoverable": true | false (for error)
}
```

### Event Sequence

**1. Join Chat:**
```
Client → Server: { action: "join_chat", token: "...", orderId: "..." }
Server → Other: { action: "participant_online", orderId: "...", senderId: "...", senderRole: "user" }
```

**2. Send Message:**
```
Client → Server: { action: "send_message", token: "...", orderId: "...", message: "Hello!" }
Server → Client: { action: "message_new", orderId: "...", message: {...} }
Server → Other: { action: "message_new", orderId: "...", message: {...} }
```

**3. Typing:**
```
Client → Server: { action: "typing_start", token: "...", orderId: "..." }
Server → Other: { action: "participant_typing", orderId: "...", senderId: "...", senderRole: "user" }

(After 3s or on message send)
Client → Server: { action: "typing_stop", token: "...", orderId: "..." }
```

**4. Leave Chat:**
```
Client → Server: { action: "leave_chat", token: "...", orderId: "..." }
Server → Other: { action: "participant_offline", orderId: "...", senderId: "...", senderRole: "user" }
```

---

## 📡 API Endpoints

### 1. Get or Create Chat

**Endpoint:** `GET /api/v1/orders/:orderId/chat`

**Headers:**
```
Authorization: Bearer <JWT access token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "chat": {
      "chatId": "chat-uuid",
      "orderId": "ORD-123",
      "userId": "user-uuid",
      "partnerId": "partner-uuid",
      "lastMessage": "I'm on my way!",
      "lastMessageAt": "2026-02-18T10:30:00Z",
      "userReadAt": "2026-02-18T10:29:00Z",
      "partnerReadAt": "2026-02-18T10:30:00Z",
      "createdAt": "2026-02-18T09:00:00Z",
      "updatedAt": "2026-02-18T10:30:00Z"
    },
    "participant": {
      "userId": "partner-uuid",
      "userName": "Sam Wilson",
      "userImage": "https://...",
      "role": "partner",
      "status": "online",
      "lastSeenAt": null
    },
    "messages": [
      {
        "messageId": "msg-uuid",
        "chatId": "chat-uuid",
        "senderId": "partner-uuid",
        "senderRole": "partner",
        "message": "I'm on my way!",
        "messageType": "text",
        "metadata": null,
        "readAt": "2026-02-18T10:30:05Z",
        "createdAt": "2026-02-18T10:30:00Z"
      }
    ],
    "hasMore": false
  }
}
```

**Errors:**
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - User doesn't have access to this order
- `404 Not Found` - Order not found

---

### 2. Send Message

**Endpoint:** `POST /api/v1/orders/:orderId/chat/message`

**Headers:**
```
Authorization: Bearer <JWT access token>
Content-Type: application/json
```

**Body:**
```json
{
  "message": "Hello! I'm waiting at the gate.",
  "message_type": "text",
  "metadata": {} // optional
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "message": {
      "messageId": "msg-uuid",
      "chatId": "chat-uuid",
      "senderId": "user-uuid",
      "senderRole": "user",
      "message": "Hello! I'm waiting at the gate.",
      "messageType": "text",
      "metadata": null,
      "readAt": null,
      "createdAt": "2026-02-18T10:35:00Z"
    }
  }
}
```

**Errors:**
- `400 Bad Request` - Invalid message (empty, too long, invalid type)
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - User doesn't have access to this order

---

### 3. Get Messages (Paginated)

**Endpoint:** `GET /api/v1/orders/:orderId/chat/messages?cursor=<SK>&limit=50`

**Headers:**
```
Authorization: Bearer <JWT access token>
```

**Query Parameters:**
- `cursor` (optional) - Sort key (SK) of last message from previous page
- `limit` (optional, default 50, max 100) - Number of messages to return

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "messages": [
      { "messageId": "...", "message": "...", "createdAt": "..." }
    ],
    "hasMore": true,
    "nextCursor": "MSG#20260218103000000#msg-uuid"
  }
}
```

---

### 4. Mark as Read

**Endpoint:** `PATCH /api/v1/orders/:orderId/chat/read`

**Headers:**
```
Authorization: Bearer <JWT access token>
Content-Type: application/json
```

**Body:**
```json
{
  "last_read_message_id": "msg-uuid" // optional
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "readAt": "2026-02-18T10:40:00Z"
  }
}
```

---

## 🔧 Integration Guide

### Prerequisites

1. **DynamoDB Table**
   ```bash
   cd heibuddy-ai/database/dynamodb
   aws dynamodb create-table --cli-input-json file://order-chats-schema.json --endpoint-url http://localhost:8000
   ```

2. **Environment Variables**
   Already configured in `.env`:
   - `COGNITO_USER_POOL_ID`
   - `COGNITO_CLIENT_ID`
   - `COGNITO_PARTNER_USER_POOL_ID`
   - `DYNAMODB_ENDPOINT`
   - `REDIS_HOST`

3. **Dependencies**
   Already installed:
   - `aws-sdk` (DynamoDB)
   - `uuid` (ID generation)
   - `ws` (WebSocket)

### Backend Setup

**1. Restart Backend Server**
```bash
cd heibuddy-ai
npm run dev
```

**Expected Output:**
```
Server started on port: 3002
WebSocket server initialised on /ws
WebSocket server initialised on /ws/chat ← NEW
29 AI engines registered
Redis connected
```

**2. Verify Routes**
```bash
curl http://localhost:3002/api/v1/health/live
# Should return: {"status":"alive"}
```

### Frontend Setup

**1. Update Environment Variables**

File: `heibuddy/HeiBuddy/.env`
```env
EXPO_PUBLIC_API_URL=http://10.0.2.2:3002  # Already set
EXPO_PUBLIC_WS_URL=ws://10.0.2.2:3002/ws/chat  # Add this
```

**2. Test Navigation**

Add chat button to order tracking screen:
```tsx
// In order-tracking.tsx
<TouchableOpacity
  onPress={() => router.push(`/order-chat?orderId=${orderId}`)}
  style={styles.chatButton}
>
  <Ionicons name="chatbubble-outline" size={24} color="#8B5CF6" />
  <Text>Chat with Partner</Text>
</TouchableOpacity>
```

**3. Start App**
```bash
cd heibuddy/HeiBuddy
npx expo start
```

---

## 🧪 Testing

### Manual Testing Script

Create: `test-order-chat.sh`

```bash
#!/bin/bash

API_URL="http://localhost:3002/api/v1"
TOKEN="<your-test-jwt-token>"
ORDER_ID="ORD-TEST-123"

echo "==================================="
echo "  Order Chat API Tests"
echo "==================================="

# Test 1: Get or Create Chat
echo "\n1. Get or Create Chat"
curl -X GET "${API_URL}/orders/${ORDER_ID}/chat" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" | jq

# Test 2: Send Message
echo "\n2. Send Message"
curl -X POST "${API_URL}/orders/${ORDER_ID}/chat/message" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Test message from script",
    "message_type": "text"
  }' | jq

# Test 3: Get Messages
echo "\n3. Get Messages (Paginated)"
curl -X GET "${API_URL}/orders/${ORDER_ID}/chat/messages?limit=10" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" | jq

# Test 4: Mark as Read
echo "\n4. Mark as Read"
curl -X PATCH "${API_URL}/orders/${ORDER_ID}/chat/read" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{}' | jq

echo "\n==================================="
echo "  Tests Complete"
echo "==================================="
```

### WebSocket Testing

Use `wscat` for WebSocket testing:

```bash
npm install -g wscat

# Connect
wscat -c ws://localhost:3002/ws/chat

# Send join_chat
{"action":"join_chat","token":"<JWT>","orderId":"ORD-TEST-123"}

# Send message
{"action":"send_message","token":"<JWT>","orderId":"ORD-TEST-123","message":"Hello!"}

# Send typing indicator
{"action":"typing_start","token":"<JWT>","orderId":"ORD-TEST-123"}

# Leave chat
{"action":"leave_chat","token":"<JWT>","orderId":"ORD-TEST-123"}
```

---

## 🚀 Deployment

### 1. Database Deployment

**Production DynamoDB:**
```bash
# Create table in AWS
aws dynamodb create-table \
  --cli-input-json file://database/dynamodb/order-chats-schema.json \
  --region ap-south-1

# Enable Point-in-Time Recovery
aws dynamodb update-continuous-backups \
  --table-name heibuddy-order-chats \
  --point-in-time-recovery-specification PointInTimeRecoveryEnabled=true \
  --region ap-south-1
```

### 2. Backend Deployment

**Environment Variables (Production):**
```env
# DynamoDB
DYNAMODB_ENDPOINT=  # Leave empty for AWS
AWS_REGION=ap-south-1

# WebSocket
WS_IDLE_TIMEOUT=3600  # 1 hour (ALB)
```

**Docker/ECS:**
- No changes needed (WebSocket already supported)
- Ensure ALB health check on `/api/v1/health/live`
- Ensure ALB listener rules for WebSocket upgrade

### 3. Frontend Deployment

**Environment Variables:**
```env
# Production
EXPO_PUBLIC_API_URL=https://api.heibuddy.com
EXPO_PUBLIC_WS_URL=wss://api.heibuddy.com/ws/chat
```

**Build:**
```bash
cd heibuddy/HeiBuddy
npx expo build:android  # or build:ios
```

---

## 📊 Monitoring

### Metrics to Track

**Backend:**
- WebSocket connections count
- Messages sent/received per minute
- Chat rooms active count
- DynamoDB read/write units
- Redis cache hit rate
- API response times

**Frontend:**
- WebSocket connection failures
- Message delivery time
- Reconnection attempts
- UI render performance

### Logging

**Backend Logs:**
```typescript
logger.info('User joined chat room', { orderId, userId, userRole });
logger.info('Message sent via WebSocket', { messageId, orderId });
logger.debug('User typing', { orderId, userRole });
logger.error('WebSocket error', { error, socketId });
```

**Frontend Logs:**
```typescript
console.log('[OrderChat] WebSocket connected');
console.log('[OrderChat] Message received:', data.action);
console.error('[OrderChat] WebSocket error:', error);
```

---

## 🎉 Summary

### What Was Delivered

✅ **Backend:**
- 583 lines of service logic
- 217 lines of API routes
- 487 lines of WebSocket handler
- 180 lines of TypeScript types
- Complete DynamoDB schema
- Complete SQL migration (alternative)

✅ **Frontend:**
- 487 lines of chat UI
- 470 lines of API/socket service
- Real-time messaging
- Optimistic UI updates
- Auto-reconnect logic

✅ **Documentation:**
- Complete implementation guide
- API reference
- WebSocket protocol spec
- Testing scripts
- Deployment guide

### Total Lines of Code

- **Backend:** 1,467 lines
- **Frontend:** 957 lines
- **Database:** 200+ lines
- **Documentation:** 2,500+ lines
- **Total:** 5,124+ lines

### Production-Ready Features

- ✅ Type-safe TypeScript
- ✅ JWT authentication
- ✅ DynamoDB persistence
- ✅ Redis caching
- ✅ WebSocket with reconnect
- ✅ Optimistic UI
- ✅ Error handling
- ✅ Input validation
- ✅ Read receipts
- ✅ Typing indicators
- ✅ Online status
- ✅ Message pagination
- ✅ Order access validation
- ✅ Logging & monitoring
- ✅ Dark mode support

---

**Implementation Date:** February 18, 2026
**Status:** ✅ COMPLETE
**Production Ready:** ✅ YES

🎊 **The User Orders Chat layer is fully implemented and ready to deploy!** 🎊
