# 🏗 Architecture Documentation - User Orders Chat

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                                 │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                    HeiBuddy Mobile App                        │  │
│  │                   (React Native + Expo)                       │  │
│  │                                                               │  │
│  │  ┌──────────────────┐         ┌─────────────────────────┐   │  │
│  │  │ Chat UI Screen   │         │ OrderChatSocket         │   │  │
│  │  │ (order-chat.tsx) │ ◄─────► │ (WebSocket Client)      │   │  │
│  │  │                  │         │ - Auto-reconnect        │   │  │
│  │  │ - Message list   │         │ - Event handlers        │   │  │
│  │  │ - Input field    │         │ - Typing debounce       │   │  │
│  │  │ - Quick replies  │         │                         │   │  │
│  │  └──────────────────┘         └─────────────────────────┘   │  │
│  │          │                              │                    │  │
│  │          │ REST API                     │ WebSocket         │  │
│  │          ↓                              ↓                    │  │
│  │  ┌─────────────────────────────────────────────────────────┐│  │
│  │  │         orderChatService.ts (API Client)                ││  │
│  │  │  - getOrCreateChat()                                    ││  │
│  │  │  - sendMessage()                                        ││  │
│  │  │  - getMessages()                                        ││  │
│  │  │  - markAsRead()                                         ││  │
│  │  └─────────────────────────────────────────────────────────┘│  │
│  └──────────────────────────────────────────────────────────────┘  │
└──────────────────────────┬──────────────────┬───────────────────────┘
                           │                  │
                           │ HTTPS            │ WSS
                           │                  │
┌──────────────────────────┴──────────────────┴───────────────────────┐
│                         API GATEWAY / ALB                            │
│                    (Load Balancer + SSL/TLS)                         │
│                                                                      │
│  - Route HTTP requests to backend                                   │
│  - Upgrade WebSocket connections                                    │
│  - Health checks on /api/v1/health/live                            │
│  - Idle timeout: 3600s (for WebSocket)                             │
└──────────────────────────┬──────────────────┬───────────────────────┘
                           │                  │
                           ↓                  ↓
┌─────────────────────────────────────────────────────────────────────┐
│                      APPLICATION LAYER                               │
│                     (heibuddy-ai service)                            │
│                   Node.js + TypeScript + Express                     │
│                                                                      │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                    Express HTTP Server                        │  │
│  │                      (Port 3002)                              │  │
│  └────────────────────┬─────────────────────┬────────────────────┘  │
│                       │                     │                       │
│                       │ REST                │ WebSocket            │
│                       ↓                     ↓                       │
│  ┌──────────────────────────┐   ┌─────────────────────────────┐   │
│  │   Chat Routes            │   │  WebSocket Handler          │   │
│  │ (order-chat.routes.ts)   │   │  (chat.ws.ts)               │   │
│  │                          │   │                             │   │
│  │ GET    /orders/:id/chat  │   │ - join_chat                 │   │
│  │ POST   .../chat/message  │   │ - leave_chat                │   │
│  │ GET    .../chat/messages │   │ - send_message              │   │
│  │ PATCH  .../chat/read     │   │ - typing_start/stop         │   │
│  │                          │   │ - mark_read                 │   │
│  │ ✓ JWT Auth (authMW)      │   │ ✓ JWT Auth (verifyToken)    │   │
│  └────────────┬─────────────┘   └──────────────┬──────────────┘   │
│               │                                 │                   │
│               └─────────────┬───────────────────┘                   │
│                             ↓                                       │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │               Order Chat Service Layer                        │  │
│  │            (order-chat.service.ts)                           │  │
│  │                                                               │  │
│  │  Core Functions:                                             │  │
│  │  • getOrCreateChat(orderId, userId, role)                    │  │
│  │  • sendMessage(orderId, userId, role, message)               │  │
│  │  • getMessages(orderId, userId, role, cursor, limit)         │  │
│  │  • markAsRead(orderId, userId, role, messageId)              │  │
│  │                                                               │  │
│  │  Helper Functions:                                           │  │
│  │  • verifyOrderAccess() - Check user/partner owns order       │  │
│  │  • getParticipantInfo() - Fetch user/partner details        │  │
│  │  • generateTimestampKey() - Create message sort keys         │  │
│  │                                                               │  │
│  │  Business Logic:                                             │  │
│  │  ✓ Access control (order ownership)                          │  │
│  │  ✓ Chat creation on-demand                                   │  │
│  │  ✓ Message validation (length, type)                         │  │
│  │  ✓ Cache management (TTL strategy)                           │  │
│  │  ✓ Pagination (cursor-based)                                 │  │
│  │  ✓ Read receipt tracking                                     │  │
│  └────────────┬───────────────────────┬────────────────────────┘  │
│               │                       │                           │
│               ↓                       ↓                           │
│  ┌──────────────────────┐  ┌──────────────────────────────┐     │
│  │   DynamoDB Client    │  │     Redis Client              │     │
│  │   (AWS SDK)          │  │     (ioredis)                 │     │
│  │                      │  │                               │     │
│  │ - DocumentClient     │  │ - get(key)                    │     │
│  │ - get()              │  │ - set(key, value, ttl)        │     │
│  │ - put()              │  │ - delete(key)                 │     │
│  │ - query()            │  │                               │     │
│  │ - update()           │  │ Cache Strategy:               │     │
│  └──────────────────────┘  │ - Chats: 5min TTL             │     │
│                             │ - Messages: 1min TTL          │     │
│                             │ - Pattern: chat:order:{id}    │     │
│                             └──────────────────────────────┘     │
└──────────────────────────┬──────────────────┬───────────────────────┘
                           │                  │
                           ↓                  ↓
┌─────────────────────────────────────────────────────────────────────┐
│                      DATA LAYER                                      │
│                                                                      │
│  ┌──────────────────────────────────┐  ┌─────────────────────────┐ │
│  │        DynamoDB Table            │  │     Redis Cache         │ │
│  │   heibuddy-order-chats           │  │                         │ │
│  │                                  │  │  In-memory KV store     │ │
│  │  Single-Table Design:            │  │  - Fast reads           │ │
│  │                                  │  │  - Auto-expiration      │ │
│  │  Chat Metadata:                  │  │  - Pattern matching     │ │
│  │  PK: ORDER#<orderId>             │  │                         │ │
│  │  SK: CHAT#METADATA               │  │  Keys:                  │ │
│  │  + chatId, userId, partnerId     │  │  - chat:order:{id}      │ │
│  │  + lastMessage, lastMessageAt    │  │  - messages:{chatId}:*  │ │
│  │  + userReadAt, partnerReadAt     │  │                         │ │
│  │  + GSI1PK (user lookup)          │  └─────────────────────────┘ │
│  │  + GSI2PK (partner lookup)       │                              │
│  │                                  │                              │
│  │  Chat Messages:                  │                              │
│  │  PK: CHAT#<chatId>               │                              │
│  │  SK: MSG#<timestamp>#<msgId>     │                              │
│  │  + senderId, senderRole          │                              │
│  │  + message, messageType          │                              │
│  │  + metadata, readAt, createdAt   │                              │
│  │                                  │                              │
│  │  Indexes:                        │                              │
│  │  - GSI1: User's chats            │                              │
│  │  - GSI2: Partner's chats         │                              │
│  │                                  │                              │
│  │  Access Patterns:                │                              │
│  │  ✓ Get chat by order ID          │                              │
│  │  ✓ Get messages by chat ID       │                              │
│  │  ✓ Get user's chats (paginated)  │                              │
│  │  ✓ Get partner's chats (pag.)    │                              │
│  │  ✓ Cursor pagination             │                              │
│  └──────────────────────────────────┘                              │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                                 │
│                                                                      │
│  ┌─────────────────────────┐  ┌──────────────────────────────────┐ │
│  │   AWS Cognito           │  │   HeiBuddy Main API              │ │
│  │   (Authentication)      │  │   (User/Partner/Order Data)      │ │
│  │                         │  │                                  │ │
│  │  User Pool:             │  │  Endpoints:                      │ │
│  │  ap-south-1_CVhaihBrT   │  │  - GET /api/v1/orders/{id}       │ │
│  │                         │  │  - GET /api/v1/users/{id}        │ │
│  │  Partner Pool:          │  │  - GET /api/v1/partners/{id}     │ │
│  │  ap-south-1_ikCGK99ot   │  │                                  │ │
│  │                         │  │  Purpose:                        │ │
│  │  Token Validation:      │  │  - Verify order ownership        │ │
│  │  ✓ JWT verification     │  │  - Fetch participant info        │ │
│  │  ✓ Token expiry check   │  │  - Get user/partner details      │ │
│  │  ✓ Role extraction      │  │                                  │ │
│  └─────────────────────────┘  └──────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagrams

### 1. Initial Chat Load (REST API)

```
User opens chat screen
        │
        ├─► GET /api/v1/orders/{orderId}/chat
        │   Headers: Authorization: Bearer {JWT}
        │
        ↓
┌──────────────────────────────────────────────────────────────┐
│ Backend: order-chat.routes.ts                                │
│ 1. Extract JWT from Authorization header                     │
│ 2. Verify JWT with authMiddleware                            │
│ 3. Extract userId and role from token                        │
└───────────────────────┬──────────────────────────────────────┘
                        │
                        ↓
┌──────────────────────────────────────────────────────────────┐
│ Service: getOrCreateChat()                                    │
│ 1. Check Redis cache (key: chat:order:{orderId})             │
│    ├─► Cache HIT → Return cached response                    │
│    └─► Cache MISS → Continue                                 │
│                                                               │
│ 2. Verify order access with main API                         │
│    GET /api/v1/orders/{orderId}                              │
│    ├─► User owns order? → Allow                              │
│    └─► Partner assigned? → Allow                             │
│    └─► Else → 403 Forbidden                                  │
│                                                               │
│ 3. Get chat from DynamoDB                                    │
│    Key: { PK: ORDER#{orderId}, SK: CHAT#METADATA }           │
│    ├─► Exists → Use existing                                 │
│    └─► Not exists → Create new chat                          │
│                                                               │
│ 4. Get recent messages (last 50)                             │
│    Query: PK = CHAT#{chatId}, SK begins_with MSG#            │
│    ScanIndexForward: false (DESC), Limit: 50                 │
│                                                               │
│ 5. Get participant info from main API                        │
│    GET /api/v1/users/{partnerId} or /api/v1/partners/{userId}│
│                                                               │
│ 6. Build response                                            │
│    { chat, participant, messages, hasMore }                  │
│                                                               │
│ 7. Cache response (TTL: 5min)                                │
└───────────────────────┬──────────────────────────────────────┘
                        │
                        ↓
                   Return response
                        │
                        ↓
        Frontend displays chat UI
```

### 2. Send Message (WebSocket)

```
User types and sends message
        │
        ├─► WS: send_message
        │   { action: "send_message", token, orderId, message, messageType }
        │
        ↓
┌──────────────────────────────────────────────────────────────┐
│ WebSocket Handler: chat.ws.ts                                │
│ 1. Verify JWT token                                          │
│ 2. Extract userId and role                                   │
│ 3. Verify user is in chat room                               │
└───────────────────────┬──────────────────────────────────────┘
                        │
                        ↓
┌──────────────────────────────────────────────────────────────┐
│ Service: sendMessage()                                        │
│ 1. Verify order access                                       │
│ 2. Validate message (not empty, < 5000 chars)                │
│ 3. Get or create chat                                        │
│ 4. Generate messageId and timestamp                          │
│ 5. Save message to DynamoDB                                  │
│    PK: CHAT#{chatId}                                         │
│    SK: MSG#{timestamp}#{messageId}                           │
│ 6. Update chat metadata (lastMessage, lastMessageAt)         │
│ 7. Invalidate Redis cache                                    │
└───────────────────────┬──────────────────────────────────────┘
                        │
                        ↓
             Return message object
                        │
                        ├──────────────────────┐
                        │                      │
                        ↓                      ↓
            ┌────────────────────┐  ┌──────────────────────┐
            │ Broadcast to Sender│  │ Broadcast to Recipient│
            │ (Confirmation)     │  │ (New Message)        │
            │                    │  │                      │
            │ WS: message_new    │  │ WS: message_new      │
            │ { message }        │  │ { message }          │
            └────────────────────┘  └──────────────────────┘
                    │                        │
                    ↓                        ↓
        User sees message         Other user sees message
        (already displayed        (displays new message)
         optimistically)
```

### 3. Typing Indicator (WebSocket)

```
User starts typing
        │
        ├─► WS: typing_start
        │   { action: "typing_start", token, orderId }
        │
        ↓
┌──────────────────────────────────────────────────────────────┐
│ WebSocket Handler                                             │
│ 1. Get chat room by orderId                                  │
│ 2. Set typing flag (userTyping = true or partnerTyping)      │
│ 3. Get other participant's socket                            │
│ 4. Broadcast to other participant                            │
└───────────────────────┬──────────────────────────────────────┘
                        │
                        ↓
                WS: participant_typing
                { orderId, senderId, senderRole }
                        │
                        ↓
            Other user sees "Sam is typing..."
                        │
                        │ (After 3 seconds of inactivity)
                        │
                        ↓
                WS: typing_stop
                        │
                        ↓
                Typing indicator clears
```

### 4. Mark as Read (REST + WebSocket)

```
User views messages
        │
        ├─► PATCH /api/v1/orders/{orderId}/chat/read
        │   Body: { last_read_message_id }
        │
        ↓
┌──────────────────────────────────────────────────────────────┐
│ Service: markAsRead()                                         │
│ 1. Verify order access                                       │
│ 2. Update chat metadata (userReadAt or partnerReadAt)        │
│ 3. Query unread messages from DynamoDB                       │
│    Filter: senderRole <> myRole AND readAt IS NULL           │
│ 4. Batch update messages (set readAt)                        │
│ 5. Invalidate Redis cache                                    │
└───────────────────────┬──────────────────────────────────────┘
                        │
                        ↓
               Broadcast via WebSocket
                WS: message_read
                { orderId, readAt, readBy }
                        │
                        ↓
            Other user sees read receipts
            (checkmarks turn blue)
```

---

## Component Interaction Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                    ORDER CHAT SYSTEM INTERACTIONS                    │
└─────────────────────────────────────────────────────────────────────┘

Frontend (React Native)           Backend (Node.js)           Database
────────────────────────          ───────────────────         ────────

ChatScreen                        Routes                      DynamoDB
  │                                │                             │
  ├─► useEffect()                  │                             │
  │   └─► loadChat()               │                             │
  │       └─► API: getOrCreateChat()                             │
  │           └───────────────────►│                             │
  │                               Router                         │
  │                                │                             │
  │                               ├─► authMiddleware             │
  │                               │   (verify JWT)               │
  │                               │                             │
  │                               ├─► Service: getOrCreateChat()│
  │                               │   │                         │
  │                               │   ├─► Redis: get()          │
  │                               │   │   (cache check)         │
  │                               │   │                         │
  │                               │   ├─► verifyOrderAccess()   │
  │                               │   │   └─► Main API call     │
  │                               │   │                         │
  │                               │   ├─► DynamoDB: get()       │
  │                               │   │   └─────────────────────►│
  │                               │   │                         │
  │                               │   ├─► DynamoDB: query()     │
  │                               │   │   (messages)            │
  │                               │   │   └─────────────────────►│
  │                               │   │                         │
  │                               │   └─► getParticipantInfo()  │
  │                               │       └─► Main API call     │
  │                               │                             │
  │◄──────────────────────────────┤                             │
  │  { chat, participant, messages }                            │
  │                                                              │
  ├─► Display UI                                                │
  │                                                              │
  ├─► setupWebSocket()                                          │
  │   └─► OrderChatSocket.connect()                             │
  │       └──────────────────────►│                             │
  │                               WS Handler                    │
  │                               │                             │
  │       WS: join_chat           │                             │
  │   ────────────────────────────►│                             │
  │                               ├─► verifyToken()             │
  │                               ├─► Register in room          │
  │                               └─► Notify other participant  │
  │                                                              │
  ├─► User types message                                        │
  │   └─► handleSendMessage()                                   │
  │       ├─► Optimistic UI update                              │
  │       │   (show message immediately)                        │
  │       │                                                      │
  │       └─► WS: send_message                                  │
  │           └──────────────────►│                             │
  │                               │                             │
  │                               ├─► Service: sendMessage()    │
  │                               │   │                         │
  │                               │   ├─► DynamoDB: put()       │
  │                               │   │   (save message)        │
  │                               │   │   └─────────────────────►│
  │                               │   │                         │
  │                               │   └─► DynamoDB: update()    │
  │                               │       (chat metadata)       │
  │                               │       └─────────────────────►│
  │                               │                             │
  │       WS: message_new         │                             │
  │◄──────────────────────────────┤                             │
  │  (confirmation)               │                             │
  │                               │                             │
  │  Replace optimistic message   │                             │
  │  with server version          │                             │
  │                               │                             │
  │                               └─► Broadcast to other socket │
  │                                   WS: message_new           │
  │                                   └─────►Other User         │
  │                                                              │
  ├─► User starts typing                                        │
  │   └─► WS: typing_start                                      │
  │       └──────────────────────►│                             │
  │                               └─► Broadcast: participant_typing
  │                                   └─────►Other User         │
  │                                   ("Sam is typing...")       │
  │                                                              │
  └─► User views messages                                       │
      └─► API: markAsRead()                                     │
          └───────────────────────►│                             │
                                  │                             │
                                  ├─► Service: markAsRead()     │
                                  │   │                         │
                                  │   ├─► DynamoDB: update()    │
                                  │   │   (chat metadata)       │
                                  │   │   └─────────────────────►│
                                  │   │                         │
                                  │   └─► DynamoDB: batch update│
                                  │       (mark messages read)  │
                                  │       └─────────────────────►│
                                  │                             │
                                  └─► WS: message_read          │
                                      └─────►Other User         │
                                      (show read receipts)       │
```

---

## Security Architecture

### Authentication Flow

```
┌──────────────────────────────────────────────────────────────┐
│                    AUTHENTICATION FLOW                        │
└──────────────────────────────────────────────────────────────┘

User logs in                    AWS Cognito
    │                               │
    ├─► Amplify: signIn()          │
    │   └───────────────────────────►│
    │                               │
    │   ◄───────────────────────────┤
    │   { accessToken, idToken }    │
    │                               │
    ├─► Store accessToken           │
    │                               │
    │                               │
API Request                     Backend
    │                               │
    ├─► GET /orders/{id}/chat      │
    │   Header: Bearer {accessToken}│
    │   └───────────────────────────►│
    │                               │
    │                               ├─► authMiddleware
    │                               │   │
    │                               │   ├─► Extract token
    │                               │   │   from header
    │                               │   │
    │                               │   ├─► Verify JWT
    │                               │   │   with Cognito
    │                               │   │   public keys
    │                               │   │
    │                               │   ├─► Check expiry
    │                               │   │
    │                               │   ├─► Extract claims
    │                               │   │   - sub (userId)
    │                               │   │   - custom:role
    │                               │   │   - iss (issuer)
    │                               │   │
    │                               │   └─► req.auth = { sub, role, ... }
    │                               │
    │                               ├─► Route Handler
    │                               │   Uses req.auth.sub
    │                               │   and req.auth['custom:role']
    │                               │
    │   ◄───────────────────────────┤
    │   200 OK { data }             │
```

### Access Control Matrix

| Role | Can Join Chat | Can Send Message | Can Read Messages | Can Access Order |
|------|--------------|------------------|------------------|------------------|
| **Order Owner (User)** | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Yes |
| **Assigned Partner** | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Yes |
| **Other User** | ❌ No (403) | ❌ No (403) | ❌ No (403) | ❌ No (403) |
| **Other Partner** | ❌ No (403) | ❌ No (403) | ❌ No (403) | ❌ No (403) |
| **No Auth** | ❌ No (401) | ❌ No (401) | ❌ No (401) | ❌ No (401) |

---

## Scalability & Performance

### Caching Strategy

```
┌──────────────────────────────────────────────────────────────┐
│                      CACHING LAYERS                           │
└──────────────────────────────────────────────────────────────┘

Level 1: Redis Cache (L1)
├─► Chats: TTL 5min (300s)
│   Key: chat:order:{orderId}
│   Value: { chat, participant, messages, hasMore }
│
└─► Messages: TTL 1min (60s)
    Key: messages:{chatId}:cursor:{cursor}
    Value: { messages, hasMore, nextCursor }

Level 2: DynamoDB (L2)
├─► Chat Metadata: Persistent
│   Single item per order
│
└─► Messages: Persistent
    Many items per chat (paginated)

Cache Invalidation:
├─► On sendMessage() → Delete chat:order:{orderId}
└─► On markAsRead() → Delete chat:order:{orderId}
```

### Database Optimization

**DynamoDB Query Patterns:**

1. **Get Chat** (Single Read)
   - Partition Key: `ORDER#{orderId}`
   - Sort Key: `CHAT#METADATA`
   - Strongly consistent read
   - Cost: 1 RCU

2. **Get Messages** (Query)
   - Partition Key: `CHAT#{chatId}`
   - Sort Key Condition: `begins_with("MSG#")`
   - Eventually consistent read
   - Limit: 50 messages
   - Cost: ~1-2 RCU (depends on size)

3. **User's Chats** (GSI Query)
   - Index: GSI1
   - Partition Key: `USER#{userId}`
   - Eventually consistent read
   - Cost: 1 RCU per 4KB

**Pagination Strategy:**
- Cursor-based (not offset-based)
- Cursor = Sort Key (SK) of last message
- Stable pagination (no skipped/duplicate items)
- Works with real-time inserts

### WebSocket Scalability

```
┌──────────────────────────────────────────────────────────────┐
│                  WEBSOCKET SCALING STRATEGY                   │
└──────────────────────────────────────────────────────────────┘

Current (Single Instance):
├─► In-memory Map<orderId, ChatRoom>
├─► In-memory Map<socketId, SocketInfo>
└─► Works for: Up to 10K concurrent connections

Future (Multi-Instance with Redis):
├─► Redis Pub/Sub for broadcast
│   - Publish: chat:{orderId}:message
│   - Subscribe: All instances
│
├─► Redis Hash for room state
│   - Key: chatroom:{orderId}
│   - Fields: userId, partnerId, userSocketId, partnerSocketId
│
└─► Sticky Sessions (ALB)
    - Route same user to same instance
    - Enables in-memory socket lookup

Load Balancing:
├─► Application Load Balancer (ALB)
├─► Target Group: Multiple backend instances
├─► Health Check: /api/v1/health/live
└─► Session Affinity: Enabled (for WebSocket)
```

---

## Deployment Architecture

### Production Infrastructure

```
┌──────────────────────────────────────────────────────────────┐
│                    AWS PRODUCTION SETUP                       │
└──────────────────────────────────────────────────────────────┘

Internet
    │
    ↓
┌─────────────────────────────────────────┐
│         Route 53 (DNS)                  │
│   api.heibuddy.com → ALB                │
└─────────────────────────────────────────┘
    │
    ↓
┌─────────────────────────────────────────┐
│  Application Load Balancer (ALB)        │
│  - SSL/TLS termination                  │
│  - Health checks (/api/v1/health/live)  │
│  - Target groups (backend instances)    │
│  - Idle timeout: 3600s (WebSocket)      │
│  - Sticky sessions enabled              │
└─────────────────────────────────────────┘
    │
    ├─────────────────┬─────────────────┐
    ↓                 ↓                 ↓
┌─────────────┐ ┌─────────────┐ ┌─────────────┐
│ ECS Task 1  │ │ ECS Task 2  │ │ ECS Task 3  │
│ (Backend)   │ │ (Backend)   │ │ (Backend)   │
│             │ │             │ │             │
│ - Express   │ │ - Express   │ │ - Express   │
│ - WebSocket │ │ - WebSocket │ │ - WebSocket │
│ - Port 3002 │ │ - Port 3002 │ │ - Port 3002 │
└─────────────┘ └─────────────┘ └─────────────┘
    │                 │                 │
    └─────────────────┴─────────────────┘
                      │
    ┌─────────────────┴─────────────────┐
    │                                   │
    ↓                                   ↓
┌─────────────────────┐    ┌─────────────────────┐
│   DynamoDB          │    │   ElastiCache       │
│   (heibuddy-        │    │   (Redis)           │
│    order-chats)     │    │                     │
│                     │    │   - In-memory cache │
│ - PAY_PER_REQUEST   │    │   - 5-10 nodes      │
│ - Global Tables     │    │   - Cluster mode    │
│ - Point-in-time     │    │   - Auto-failover   │
│   recovery          │    │                     │
└─────────────────────┘    └─────────────────────┘
```

### Monitoring & Observability

**CloudWatch Metrics:**
- WebSocket connections (active count)
- Messages sent/received per minute
- DynamoDB read/write capacity
- Redis hit/miss ratio
- API response times (p50, p95, p99)
- Error rates (4xx, 5xx)

**CloudWatch Logs:**
- Application logs (Winston)
- ALB access logs
- WebSocket connection logs

**Alarms:**
- High error rate (> 1%)
- High latency (> 2s p99)
- WebSocket connection failures
- DynamoDB throttling
- Redis connection errors

---

## Summary

This architecture provides:

✅ **Scalability**: Horizontal scaling with load balancing
✅ **Performance**: Redis caching + DynamoDB queries
✅ **Real-time**: WebSocket with auto-reconnect
✅ **Security**: JWT authentication + order access validation
✅ **Reliability**: Auto-retry, error handling, health checks
✅ **Observability**: Comprehensive logging and metrics

**Ready for production deployment!** 🚀
