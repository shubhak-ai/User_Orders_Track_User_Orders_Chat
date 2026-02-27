/**
 * Order Chat Service
 * API client for User ↔ Delivery Partner order chat
 */

import { fetchAuthSession } from 'aws-amplify/auth';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3002';
const WS_URL = process.env.EXPO_PUBLIC_WS_URL || 'ws://localhost:3002/ws/chat';

// ─── Types ────────────────────────────────────────────────────────────────

export type SenderRole = 'user' | 'partner' | 'system';
export type MessageType = 'text' | 'image' | 'system';
export type ParticipantStatus = 'online' | 'offline' | 'typing';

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

export interface ChatMessage {
  messageId: string;
  chatId: string;
  senderId: string;
  senderRole: SenderRole;
  message: string;
  messageType: MessageType;
  metadata?: Record<string, any>;
  readAt: string | null;
  createdAt: string;
}

export interface ChatParticipant {
  userId: string;
  userName: string;
  userImage: string | null;
  role: SenderRole;
  status: ParticipantStatus;
  lastSeenAt: string | null;
}

export interface GetOrCreateChatResponse {
  success: boolean;
  data: {
    chat: OrderChat;
    participant: ChatParticipant | null;
    messages: ChatMessage[];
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

// ─── Authentication Helper ────────────────────────────────────────────────

async function getAuthToken(): Promise<string> {
  try {
    const session = await fetchAuthSession();
    const token = session.tokens?.accessToken?.toString();

    if (!token) {
      throw new Error('No access token available');
    }

    return token;
  } catch (error) {
    console.error('Failed to get auth token:', error);
    throw new Error('Authentication failed');
  }
}

// ─── API Functions ────────────────────────────────────────────────────────

/**
 * Get or create chat for an order
 */
export async function getOrCreateChat(orderId: string): Promise<GetOrCreateChatResponse> {
  const token = await getAuthToken();

  const response = await fetch(`${API_URL}/api/v1/orders/${orderId}/chat`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: { message: 'Failed to fetch chat' } }));
    throw new Error(error.error?.message || 'Failed to fetch chat');
  }

  return response.json();
}

/**
 * Send a message
 */
export async function sendMessage(
  orderId: string,
  message: string,
  messageType: MessageType = 'text',
  metadata?: Record<string, any>
): Promise<SendMessageResponse> {
  const token = await getAuthToken();

  const response = await fetch(`${API_URL}/api/v1/orders/${orderId}/chat/message`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message,
      message_type: messageType,
      metadata,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: { message: 'Failed to send message' } }));
    throw new Error(error.error?.message || 'Failed to send message');
  }

  return response.json();
}

/**
 * Get messages with pagination
 */
export async function getMessages(
  orderId: string,
  cursor?: string,
  limit: number = 50
): Promise<GetMessagesResponse> {
  const token = await getAuthToken();

  const params = new URLSearchParams();
  if (cursor) params.append('cursor', cursor);
  params.append('limit', limit.toString());

  const response = await fetch(
    `${API_URL}/api/v1/orders/${orderId}/chat/messages?${params.toString()}`,
    {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: { message: 'Failed to fetch messages' } }));
    throw new Error(error.error?.message || 'Failed to fetch messages');
  }

  return response.json();
}

/**
 * Mark messages as read
 */
export async function markAsRead(
  orderId: string,
  lastReadMessageId?: string
): Promise<MarkAsReadResponse> {
  const token = await getAuthToken();

  const response = await fetch(`${API_URL}/api/v1/orders/${orderId}/chat/read`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      last_read_message_id: lastReadMessageId,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: { message: 'Failed to mark as read' } }));
    throw new Error(error.error?.message || 'Failed to mark as read');
  }

  return response.json();
}

// ─── WebSocket Client ─────────────────────────────────────────────────────

export type WsChatEventType =
  | 'message_new'
  | 'message_read'
  | 'participant_typing'
  | 'participant_online'
  | 'participant_offline'
  | 'error';

export interface WsChatEvent {
  action: WsChatEventType;
  orderId?: string;
  message?: ChatMessage;
  senderId?: string;
  senderRole?: SenderRole;
  readAt?: string;
  readBy?: SenderRole;
  code?: string;
  error?: string;
  recoverable?: boolean;
}

export type WsChatEventHandler = (event: WsChatEvent) => void;

/**
 * Order Chat WebSocket Client
 */
export class OrderChatSocket {
  private ws: WebSocket | null = null;
  private token: string | null = null;
  private orderId: string | null = null;
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private eventHandlers: Map<WsChatEventType, Set<WsChatEventHandler>> = new Map();
  private isManualClose = false;

  /**
   * Connect to WebSocket server and join chat
   */
  async connect(orderId: string): Promise<void> {
    this.orderId = orderId;
    this.token = await getAuthToken();
    this.isManualClose = false;

    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(WS_URL);

        this.ws.onopen = () => {
          console.log('[OrderChat] WebSocket connected');
          this.reconnectAttempts = 0;

          // Join chat room
          this.send({
            action: 'join_chat',
            token: this.token!,
            orderId: this.orderId!,
          });

          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data) as WsChatEvent;
            console.log('[OrderChat] Message received:', data.action);

            // Emit to registered handlers
            const handlers = this.eventHandlers.get(data.action);
            if (handlers) {
              handlers.forEach((handler) => handler(data));
            }
          } catch (error) {
            console.error('[OrderChat] Failed to parse message:', error);
          }
        };

        this.ws.onerror = (error) => {
          console.error('[OrderChat] WebSocket error:', error);
          reject(error);
        };

        this.ws.onclose = (event) => {
          console.log('[OrderChat] WebSocket closed:', event.code, event.reason);

          if (!this.isManualClose && this.reconnectAttempts < this.maxReconnectAttempts) {
            this.scheduleReconnect();
          }
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Disconnect from WebSocket
   */
  disconnect(): void {
    this.isManualClose = true;

    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    if (this.ws) {
      // Send leave_chat before closing
      if (this.ws.readyState === WebSocket.OPEN) {
        this.send({
          action: 'leave_chat',
          token: this.token!,
          orderId: this.orderId!,
        });
      }

      this.ws.close();
      this.ws = null;
    }
  }

  /**
   * Send a message
   */
  sendMessage(message: string, messageType: MessageType = 'text', metadata?: Record<string, any>): void {
    this.send({
      action: 'send_message',
      token: this.token!,
      orderId: this.orderId!,
      message,
      messageType,
      metadata,
    });
  }

  /**
   * Send typing indicator
   */
  startTyping(): void {
    this.send({
      action: 'typing_start',
      token: this.token!,
      orderId: this.orderId!,
    });
  }

  /**
   * Stop typing indicator
   */
  stopTyping(): void {
    this.send({
      action: 'typing_stop',
      token: this.token!,
      orderId: this.orderId!,
    });
  }

  /**
   * Mark messages as read
   */
  markRead(lastReadMessageId?: string): void {
    this.send({
      action: 'mark_read',
      token: this.token!,
      orderId: this.orderId!,
      lastReadMessageId,
    });
  }

  /**
   * Register event handler
   */
  on(event: WsChatEventType, handler: WsChatEventHandler): void {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event)!.add(handler);
  }

  /**
   * Unregister event handler
   */
  off(event: WsChatEventType, handler: WsChatEventHandler): void {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.delete(handler);
    }
  }

  /**
   * Send raw message to WebSocket
   */
  private send(data: any): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    } else {
      console.warn('[OrderChat] Cannot send message - WebSocket not connected');
    }
  }

  /**
   * Schedule reconnect with exponential backoff
   */
  private scheduleReconnect(): void {
    this.reconnectAttempts++;
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);

    console.log(`[OrderChat] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);

    this.reconnectTimeout = setTimeout(() => {
      if (this.orderId) {
        this.connect(this.orderId).catch((error) => {
          console.error('[OrderChat] Reconnect failed:', error);
        });
      }
    }, delay);
  }
}

export default {
  getOrCreateChat,
  sendMessage,
  getMessages,
  markAsRead,
  OrderChatSocket,
};
