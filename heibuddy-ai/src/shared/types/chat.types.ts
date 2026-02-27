/**
 * Order Chat Types
 * Type definitions for User ↔ Delivery Partner order chat system
 */

// ─── Chat Roles ───────────────────────────────────────────────────────────
export type SenderRole = 'user' | 'partner' | 'system';

// ─── Message Types ────────────────────────────────────────────────────────
export type MessageType = 'text' | 'image' | 'system';

// ─── Participant Status ───────────────────────────────────────────────────
export type ParticipantStatus = 'online' | 'offline' | 'typing';

// ─── Order Chat ───────────────────────────────────────────────────────────
export interface OrderChat {
  chatId: string;
  orderId: string;
  userId: string;
  partnerId: string | null;
  lastMessage: string | null;
  lastMessageAt: string | null;
  userReadAt: string | null;
  partnerReadAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Chat Message ─────────────────────────────────────────────────────────
export interface ChatMessage {
  messageId: string;
  chatId: string;
  senderId: string;
  senderRole: SenderRole;
  message: string;
  messageType: MessageType;
  metadata?: Record<string, any>; // For image URLs, system event data, etc.
  readAt: string | null;
  createdAt: string;
}

// ─── Chat Participant ─────────────────────────────────────────────────────
export interface ChatParticipant {
  userId: string;
  userName: string;
  userImage: string | null;
  role: SenderRole;
  status: ParticipantStatus;
  lastSeenAt: string | null;
}

// ─── API Request DTOs ─────────────────────────────────────────────────────

export interface GetOrCreateChatRequest {
  orderId: string;
  userId: string;
  userRole: SenderRole; // 'user' or 'partner'
}

export interface SendMessageRequest {
  orderId: string;
  userId: string;
  userRole: SenderRole;
  message: string;
  messageType: MessageType;
  metadata?: Record<string, any>;
}

export interface GetMessagesRequest {
  orderId: string;
  userId: string;
  userRole: SenderRole;
  cursor?: string; // messageId to paginate from
  limit?: number;
}

export interface MarkAsReadRequest {
  orderId: string;
  userId: string;
  userRole: SenderRole;
  lastReadMessageId: string;
}

// ─── API Response DTOs ────────────────────────────────────────────────────

export interface GetOrCreateChatResponse {
  success: boolean;
  data: {
    chat: OrderChat;
    participant: ChatParticipant | null; // Other participant (partner or user)
    messages: ChatMessage[]; // Recent messages (last 50)
    hasMore: boolean;
  };
}

export interface SendMessageResponse {
  success: boolean;
  data: {
    message: ChatMessage;
  };
}

export interface GetMessagesResponse {
  success: boolean;
  data: {
    messages: ChatMessage[];
    hasMore: boolean;
    nextCursor: string | null;
  };
}

export interface MarkAsReadResponse {
  success: boolean;
  data: {
    readAt: string;
  };
}

// ─── WebSocket Event Types ────────────────────────────────────────────────

export type WsChatAction =
  | 'join_chat'
  | 'leave_chat'
  | 'send_message'
  | 'typing_start'
  | 'typing_stop'
  | 'mark_read'
  | 'message_new'
  | 'message_read'
  | 'participant_typing'
  | 'participant_online'
  | 'participant_offline'
  | 'error';

export interface WsChatIncomingMessage {
  action: Extract<
    WsChatAction,
    'join_chat' | 'leave_chat' | 'send_message' | 'typing_start' | 'typing_stop' | 'mark_read'
  >;
  token: string; // JWT access token for authentication
  orderId: string;
  message?: string; // For send_message
  messageType?: MessageType; // For send_message
  metadata?: Record<string, any>; // For send_message
  lastReadMessageId?: string; // For mark_read
}

export interface WsChatOutgoingMessage {
  action: Extract<
    WsChatAction,
    'message_new' | 'message_read' | 'participant_typing' | 'participant_online' | 'participant_offline' | 'error'
  >;
  orderId?: string;
  message?: ChatMessage; // For message_new
  senderId?: string; // For typing/online/offline
  senderRole?: SenderRole; // For typing/online/offline
  readAt?: string; // For message_read
  readBy?: SenderRole; // For message_read
  code?: string; // For error
  error?: string; // For error
  recoverable?: boolean; // For error
}

// ─── Chat Room Tracking ───────────────────────────────────────────────────
export interface ChatRoom {
  orderId: string;
  chatId: string;
  userId: string | null;
  partnerId: string | null;
  userSocketId: string | null;
  partnerSocketId: string | null;
  userTyping: boolean;
  partnerTyping: boolean;
  lastActivity: number;
}
