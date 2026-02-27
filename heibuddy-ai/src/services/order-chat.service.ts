/**
 * Order Chat Service
 * Business logic for User ↔ Delivery Partner order chat system
 */

import { DynamoDB } from 'aws-sdk';
import { v4 as uuidv4 } from 'uuid';
import {
  OrderChat,
  ChatMessage,
  ChatParticipant,
  GetOrCreateChatRequest,
  GetOrCreateChatResponse,
  SendMessageRequest,
  SendMessageResponse,
  GetMessagesRequest,
  GetMessagesResponse,
  MarkAsReadRequest,
  MarkAsReadResponse,
  SenderRole,
} from '../shared/types/chat.types';
import { apiGet } from '../shared/clients/api.client';
import { redisGet, redisSet, redisDelete } from '../shared/clients/redis.client';
import { logger } from '../shared/utils/logger';
import { config } from '../config';
import { NotFoundError, ForbiddenError, ValidationError } from '../shared/utils/errors';

const dynamoDB = new DynamoDB.DocumentClient({
  region: config.aws.region,
  ...(config.dynamodb.endpoint && { endpoint: config.dynamodb.endpoint }),
});

const TABLE_NAME = 'heibuddy-order-chats';
const CHAT_CACHE_TTL = 300; // 5 minutes
const MESSAGES_CACHE_TTL = 60; // 1 minute

// ─── Helper: Generate Timestamp Key ──────────────────────────────────────

function generateTimestampKey(date: Date = new Date()): string {
  return date.toISOString().replace(/[-:\.]/g, '').substring(0, 17); // YYYYMMDDTHHmmssSSS
}

// ─── Helper: Verify Order Ownership ──────────────────────────────────────

async function verifyOrderAccess(
  orderId: string,
  userId: string,
  userRole: SenderRole
): Promise<{ canAccess: boolean; partnerId: string | null }> {
  try {
    // Fetch order details from main API
    const order = await apiGet<{
      OrderId: string;
      UserId: string;
      PartnerId: string | null;
      OrderStatus: string;
    }>(`/api/v1/orders/${orderId}`, {}, { internalKey: config.api.internalKey });

    if (userRole === 'user' && order.UserId === userId) {
      return { canAccess: true, partnerId: order.PartnerId };
    }

    if (userRole === 'partner' && order.PartnerId === userId) {
      return { canAccess: true, partnerId: order.PartnerId };
    }

    return { canAccess: false, partnerId: null };
  } catch (error: any) {
    if (error.statusCode === 404) {
      throw new NotFoundError(`Order ${orderId} not found`);
    }
    throw error;
  }
}

// ─── Helper: Get Participant Info ────────────────────────────────────────

async function getParticipantInfo(
  userId: string,
  role: SenderRole
): Promise<ChatParticipant | null> {
  try {
    if (role === 'user') {
      const user = await apiGet<{
        UserId: string;
        Name: string;
        ProfileImage: string | null;
      }>(`/api/v1/users/${userId}`, {}, { internalKey: config.api.internalKey });

      return {
        userId: user.UserId,
        userName: user.Name,
        userImage: user.ProfileImage,
        role: 'user',
        status: 'offline', // Will be updated by WebSocket
        lastSeenAt: null,
      };
    }

    if (role === 'partner') {
      const partner = await apiGet<{
        PartnerId: string;
        Name: string;
        ProfileImage: string | null;
        IsOnline: boolean;
      }>(`/api/v1/partners/${userId}`, {}, { internalKey: config.api.internalKey });

      return {
        userId: partner.PartnerId,
        userName: partner.Name,
        userImage: partner.ProfileImage,
        role: 'partner',
        status: partner.IsOnline ? 'online' : 'offline',
        lastSeenAt: null,
      };
    }

    return null;
  } catch (error: any) {
    logger.warn('Failed to fetch participant info', { userId, role, error });
    return null; // Return null if API fails (graceful degradation)
  }
}

// ─── Get or Create Chat ───────────────────────────────────────────────────

export async function getOrCreateChat(
  request: GetOrCreateChatRequest
): Promise<GetOrCreateChatResponse> {
  const { orderId, userId, userRole } = request;

  logger.info('Getting or creating chat', { orderId, userId, userRole });

  // Verify access
  const { canAccess, partnerId } = await verifyOrderAccess(orderId, userId, userRole);
  if (!canAccess) {
    throw new ForbiddenError('You do not have access to this order');
  }

  // Check cache
  const cacheKey = `chat:order:${orderId}`;
  const cached = await redisGet(cacheKey);
  if (cached) {
    logger.debug('Returning cached chat', { orderId });
    return JSON.parse(cached);
  }

  // Try to fetch existing chat
  const chatMetadata = await dynamoDB
    .get({
      TableName: TABLE_NAME,
      Key: {
        PK: `ORDER#${orderId}`,
        SK: 'CHAT#METADATA',
      },
    })
    .promise();

  let chat: OrderChat;
  let isNewChat = false;

  if (chatMetadata.Item) {
    // Chat exists
    chat = {
      chatId: chatMetadata.Item.chatId,
      orderId: chatMetadata.Item.orderId,
      userId: chatMetadata.Item.userId,
      partnerId: chatMetadata.Item.partnerId,
      lastMessage: chatMetadata.Item.lastMessage,
      lastMessageAt: chatMetadata.Item.lastMessageAt,
      userReadAt: chatMetadata.Item.userReadAt,
      partnerReadAt: chatMetadata.Item.partnerReadAt,
      createdAt: chatMetadata.Item.createdAt,
      updatedAt: chatMetadata.Item.updatedAt,
    };
  } else {
    // Create new chat
    const chatId = uuidv4();
    const now = new Date().toISOString();

    // Determine actual user ID (not the requester, but the order owner)
    const orderUserId =
      userRole === 'user' ? userId : (await verifyOrderAccess(orderId, userId, 'user')).partnerId;

    chat = {
      chatId,
      orderId,
      userId: orderUserId || userId, // Fallback to requester if order owner not found
      partnerId: partnerId || null,
      lastMessage: null,
      lastMessageAt: null,
      userReadAt: null,
      partnerReadAt: null,
      createdAt: now,
      updatedAt: now,
    };

    // Store in DynamoDB
    await dynamoDB
      .put({
        TableName: TABLE_NAME,
        Item: {
          PK: `ORDER#${orderId}`,
          SK: 'CHAT#METADATA',
          EntityType: 'Chat',
          ...chat,
          GSI1PK: `USER#${chat.userId}`,
          GSI1SK: `CHAT#${now}`,
          ...(partnerId && {
            GSI2PK: `PARTNER#${partnerId}`,
            GSI2SK: `CHAT#${now}`,
          }),
        },
      })
      .promise();

    isNewChat = true;
    logger.info('Created new chat', { chatId, orderId });
  }

  // Get recent messages (last 50)
  const messagesResult = await dynamoDB
    .query({
      TableName: TABLE_NAME,
      KeyConditionExpression: 'PK = :chatId AND begins_with(SK, :msgPrefix)',
      ExpressionAttributeValues: {
        ':chatId': `CHAT#${chat.chatId}`,
        ':msgPrefix': 'MSG#',
      },
      Limit: 50,
      ScanIndexForward: false, // DESC order (most recent first)
    })
    .promise();

  const messages: ChatMessage[] = (messagesResult.Items || [])
    .map((item) => ({
      messageId: item.messageId,
      chatId: item.chatId,
      senderId: item.senderId,
      senderRole: item.senderRole,
      message: item.message,
      messageType: item.messageType,
      metadata: item.metadata,
      readAt: item.readAt,
      createdAt: item.createdAt,
    }))
    .reverse(); // Reverse to ASC order for display

  // Get participant info (the other person in the chat)
  const otherRole = userRole === 'user' ? 'partner' : 'user';
  const otherUserId = userRole === 'user' ? chat.partnerId : chat.userId;
  const participant = otherUserId ? await getParticipantInfo(otherUserId, otherRole) : null;

  const response: GetOrCreateChatResponse = {
    success: true,
    data: {
      chat,
      participant,
      messages,
      hasMore: messages.length === 50,
    },
  };

  // Cache response
  await redisSet(cacheKey, JSON.stringify(response), CHAT_CACHE_TTL);

  return response;
}

// ─── Send Message ─────────────────────────────────────────────────────────

export async function sendMessage(request: SendMessageRequest): Promise<SendMessageResponse> {
  const { orderId, userId, userRole, message: messageText, messageType, metadata } = request;

  logger.info('Sending message', { orderId, userId, userRole, messageType });

  // Verify access
  const { canAccess } = await verifyOrderAccess(orderId, userId, userRole);
  if (!canAccess) {
    throw new ForbiddenError('You do not have access to this order');
  }

  // Validate message
  if (!messageText || messageText.trim().length === 0) {
    throw new ValidationError('Message cannot be empty');
  }

  if (messageText.length > 5000) {
    throw new ValidationError('Message too long (max 5000 characters)');
  }

  // Get chat
  const chatResult = await getOrCreateChat({ orderId, userId, userRole });
  const chat = chatResult.data.chat;

  // Create message
  const messageId = uuidv4();
  const now = new Date();
  const timestamp = generateTimestampKey(now);
  const isoTimestamp = now.toISOString();

  const chatMessage: ChatMessage = {
    messageId,
    chatId: chat.chatId,
    senderId: userId,
    senderRole: userRole,
    message: messageText.trim(),
    messageType: messageType || 'text',
    metadata: metadata || null,
    readAt: null,
    createdAt: isoTimestamp,
  };

  // Store message in DynamoDB
  await dynamoDB
    .put({
      TableName: TABLE_NAME,
      Item: {
        PK: `CHAT#${chat.chatId}`,
        SK: `MSG#${timestamp}#${messageId}`,
        EntityType: 'Message',
        ...chatMessage,
      },
    })
    .promise();

  // Update chat metadata (last message)
  await dynamoDB
    .update({
      TableName: TABLE_NAME,
      Key: {
        PK: `ORDER#${orderId}`,
        SK: 'CHAT#METADATA',
      },
      UpdateExpression:
        'SET lastMessage = :msg, lastMessageAt = :msgAt, updatedAt = :updatedAt, GSI1SK = :gsi1sk, GSI2SK = :gsi2sk',
      ExpressionAttributeValues: {
        ':msg': chatMessage.message,
        ':msgAt': isoTimestamp,
        ':updatedAt': isoTimestamp,
        ':gsi1sk': `CHAT#${isoTimestamp}`,
        ':gsi2sk': `CHAT#${isoTimestamp}`,
      },
    })
    .promise();

  // Invalidate cache
  await redisDelete(`chat:order:${orderId}`);
  await redisDelete(`messages:${chat.chatId}:*`); // Pattern delete (if supported)

  logger.info('Message sent successfully', { messageId, chatId: chat.chatId });

  return {
    success: true,
    data: {
      message: chatMessage,
    },
  };
}

// ─── Get Messages (Paginated) ─────────────────────────────────────────────

export async function getMessages(request: GetMessagesRequest): Promise<GetMessagesResponse> {
  const { orderId, userId, userRole, cursor, limit = 50 } = request;

  logger.info('Getting messages', { orderId, userId, userRole, cursor, limit });

  // Verify access
  const { canAccess } = await verifyOrderAccess(orderId, userId, userRole);
  if (!canAccess) {
    throw new ForbiddenError('You do not have access to this order');
  }

  // Get chat
  const chatResult = await getOrCreateChat({ orderId, userId, userRole });
  const chat = chatResult.data.chat;

  // Build query params
  const queryParams: DynamoDB.DocumentClient.QueryInput = {
    TableName: TABLE_NAME,
    KeyConditionExpression: 'PK = :chatId AND begins_with(SK, :msgPrefix)',
    ExpressionAttributeValues: {
      ':chatId': `CHAT#${chat.chatId}`,
      ':msgPrefix': 'MSG#',
    },
    Limit: Math.min(limit, 100), // Max 100 per request
    ScanIndexForward: true, // ASC order (oldest first)
  };

  // Add cursor for pagination
  if (cursor) {
    // Cursor is the SK of the last message from previous page
    queryParams.ExclusiveStartKey = {
      PK: `CHAT#${chat.chatId}`,
      SK: cursor,
    };
  }

  const result = await dynamoDB.query(queryParams).promise();

  const messages: ChatMessage[] = (result.Items || []).map((item) => ({
    messageId: item.messageId,
    chatId: item.chatId,
    senderId: item.senderId,
    senderRole: item.senderRole,
    message: item.message,
    messageType: item.messageType,
    metadata: item.metadata,
    readAt: item.readAt,
    createdAt: item.createdAt,
  }));

  const nextCursor = result.LastEvaluatedKey?.SK || null;
  const hasMore = !!result.LastEvaluatedKey;

  return {
    success: true,
    data: {
      messages,
      hasMore,
      nextCursor,
    },
  };
}

// ─── Mark as Read ─────────────────────────────────────────────────────────

export async function markAsRead(request: MarkAsReadRequest): Promise<MarkAsReadResponse> {
  const { orderId, userId, userRole, lastReadMessageId } = request;

  logger.info('Marking messages as read', { orderId, userId, userRole, lastReadMessageId });

  // Verify access
  const { canAccess } = await verifyOrderAccess(orderId, userId, userRole);
  if (!canAccess) {
    throw new ForbiddenError('You do not have access to this order');
  }

  // Get chat
  const chatResult = await getOrCreateChat({ orderId, userId, userRole });
  const chat = chatResult.data.chat;

  const now = new Date().toISOString();

  // Update chat metadata with read timestamp
  const readAtField = userRole === 'user' ? 'userReadAt' : 'partnerReadAt';
  await dynamoDB
    .update({
      TableName: TABLE_NAME,
      Key: {
        PK: `ORDER#${orderId}`,
        SK: 'CHAT#METADATA',
      },
      UpdateExpression: `SET ${readAtField} = :readAt, updatedAt = :updatedAt`,
      ExpressionAttributeValues: {
        ':readAt': now,
        ':updatedAt': now,
      },
    })
    .promise();

  // Mark unread messages as read (batch update)
  // Get unread messages first
  const unreadMessages = await dynamoDB
    .query({
      TableName: TABLE_NAME,
      KeyConditionExpression: 'PK = :chatId AND begins_with(SK, :msgPrefix)',
      FilterExpression: 'attribute_not_exists(readAt) AND senderRole <> :myRole',
      ExpressionAttributeValues: {
        ':chatId': `CHAT#${chat.chatId}`,
        ':msgPrefix': 'MSG#',
        ':myRole': userRole,
      },
    })
    .promise();

  // Batch update read status
  if (unreadMessages.Items && unreadMessages.Items.length > 0) {
    const updatePromises = unreadMessages.Items.map((item) =>
      dynamoDB
        .update({
          TableName: TABLE_NAME,
          Key: {
            PK: item.PK,
            SK: item.SK,
          },
          UpdateExpression: 'SET readAt = :readAt',
          ExpressionAttributeValues: {
            ':readAt': now,
          },
        })
        .promise()
    );

    await Promise.all(updatePromises);
  }

  // Invalidate cache
  await redisDelete(`chat:order:${orderId}`);

  logger.info('Messages marked as read', { orderId, count: unreadMessages.Items?.length || 0 });

  return {
    success: true,
    data: {
      readAt: now,
    },
  };
}
