# DynamoDB Schema - Order Chats

## Table Design: Single Table Pattern

The `heibuddy-order-chats` table uses a single-table design pattern for optimal performance.

### Access Patterns

| Pattern | Description | Keys |
|---------|-------------|------|
| Get chat by order ID | Retrieve chat metadata | `PK: ORDER#<orderId>`, `SK: CHAT#METADATA` |
| Get messages by chat | Retrieve all messages for a chat | `PK: CHAT#<chatId>`, `SK: MSG#<timestamp>#<messageId>` |
| Get user's chats | List all chats for a user | `GSI1PK: USER#<userId>`, `GSI1SK: CHAT#<timestamp>` |
| Get partner's chats | List all chats for a partner | `GSI2PK: PARTNER#<partnerId>`, `GSI2SK: CHAT#<timestamp>` |
| Cursor pagination | Paginate messages | Query with `ExclusiveStartKey` |

### Key Structure

#### Primary Key (PK/SK)

**Chat Metadata:**
```
PK: ORDER#<orderId>
SK: CHAT#METADATA
```

**Chat Messages:**
```
PK: CHAT#<chatId>
SK: MSG#<timestamp>#<messageId>
```

#### GSI1 (User Chats)

```
GSI1PK: USER#<userId>
GSI1SK: CHAT#<updatedAt>
```

#### GSI2 (Partner Chats)

```
GSI2PK: PARTNER#<partnerId>
GSI2SK: CHAT#<updatedAt>
```

### Item Examples

#### Chat Metadata Item

```json
{
  "PK": "ORDER#ORD-123456",
  "SK": "CHAT#METADATA",
  "EntityType": "Chat",
  "chatId": "chat-uuid-123",
  "orderId": "ORD-123456",
  "userId": "user-uuid-456",
  "partnerId": "partner-uuid-789",
  "lastMessage": "I'm on my way!",
  "lastMessageAt": "2026-02-18T10:30:00Z",
  "userReadAt": "2026-02-18T10:29:00Z",
  "partnerReadAt": "2026-02-18T10:30:00Z",
  "createdAt": "2026-02-18T09:00:00Z",
  "updatedAt": "2026-02-18T10:30:00Z",
  "GSI1PK": "USER#user-uuid-456",
  "GSI1SK": "CHAT#2026-02-18T10:30:00Z",
  "GSI2PK": "PARTNER#partner-uuid-789",
  "GSI2SK": "CHAT#2026-02-18T10:30:00Z"
}
```

#### Message Item

```json
{
  "PK": "CHAT#chat-uuid-123",
  "SK": "MSG#20260218103000000#msg-uuid-001",
  "EntityType": "Message",
  "messageId": "msg-uuid-001",
  "chatId": "chat-uuid-123",
  "senderId": "partner-uuid-789",
  "senderRole": "partner",
  "message": "I'm on my way!",
  "messageType": "text",
  "metadata": null,
  "readAt": "2026-02-18T10:30:05Z",
  "createdAt": "2026-02-18T10:30:00Z"
}
```

## Deployment

### Local Development

```bash
# Create table locally
aws dynamodb create-table \
  --cli-input-json file://order-chats-schema.json \
  --endpoint-url http://localhost:8000

# Verify table
aws dynamodb describe-table \
  --table-name heibuddy-order-chats \
  --endpoint-url http://localhost:8000
```

### Production

```bash
# Create table in AWS
aws dynamodb create-table \
  --cli-input-json file://order-chats-schema.json \
  --region ap-south-1

# Enable Point-in-Time Recovery
aws dynamodb update-continuous-backups \
  --table-name heibuddy-order-chats \
  --point-in-time-recovery-specification PointInTimeRecoveryEnabled=true \
  --region ap-south-1

# Enable auto-scaling (if not using PAY_PER_REQUEST)
# Configure through AWS Console or CloudFormation
```

## Querying Examples

### Get Chat Metadata

```typescript
const params = {
  TableName: 'heibuddy-order-chats',
  Key: {
    PK: `ORDER#${orderId}`,
    SK: 'CHAT#METADATA'
  }
};
const result = await dynamoDB.get(params).promise();
```

### Get Messages (Paginated)

```typescript
const params = {
  TableName: 'heibuddy-order-chats',
  KeyConditionExpression: 'PK = :chatId AND SK BETWEEN :start AND :end',
  ExpressionAttributeValues: {
    ':chatId': `CHAT#${chatId}`,
    ':start': 'MSG#',
    ':end': 'MSG#~'
  },
  Limit: 50,
  ScanIndexForward: true // ASC order
};
const result = await dynamoDB.query(params).promise();
```

### Get User's Chats

```typescript
const params = {
  TableName: 'heibuddy-order-chats',
  IndexName: 'GSI1',
  KeyConditionExpression: 'GSI1PK = :userId',
  ExpressionAttributeValues: {
    ':userId': `USER#${userId}`
  },
  ScanIndexForward: false // DESC order (most recent first)
};
const result = await dynamoDB.query(params).promise();
```

## Performance Optimization

1. **Composite Sort Keys**: Messages use `MSG#<timestamp>#<messageId>` for stable cursor pagination
2. **GSI Overloading**: GSI1 and GSI2 enable efficient lookup by user and partner
3. **Sparse Indexes**: Only chat metadata items have GSI keys (reduces index size)
4. **Batch Operations**: Use `batchGetItem` for fetching multiple chats
5. **TTL**: Consider adding TTL attribute to auto-archive old messages

## Cost Optimization

- **PAY_PER_REQUEST**: Recommended for variable workload
- **Provisioned**: Consider if traffic is predictable and high-volume
- **Auto-scaling**: Enable for provisioned capacity to handle bursts
- **Item Size**: Keep metadata items small (<4KB) to reduce costs
