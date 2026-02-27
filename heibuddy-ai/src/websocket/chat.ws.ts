/**
 * Order Chat WebSocket Handler
 * Real-time chat functionality for User ↔ Delivery Partner communication
 */

import type WebSocket from 'ws';
import { verifyToken } from '../middlewares/auth.middleware';
import { logger } from '../shared/utils/logger';
import {
  WsChatIncomingMessage,
  WsChatOutgoingMessage,
  ChatRoom,
  SenderRole,
} from '../shared/types/chat.types';
import { sendMessage } from '../services/order-chat.service';

// ─── Chat Room State Management ───────────────────────────────────────────
// In-memory storage for active chat rooms (could be moved to Redis for scaling)

const chatRooms = new Map<string, ChatRoom>();
const userSockets = new Map<string, { ws: WebSocket; orderId: string; role: SenderRole }>();

/**
 * Get or create a chat room for an order
 */
function getOrCreateRoom(orderId: string): ChatRoom {
  let room = chatRooms.get(orderId);
  if (!room) {
    room = {
      orderId,
      chatId: '', // Will be set when first user joins
      userId: null,
      partnerId: null,
      userSocketId: null,
      partnerSocketId: null,
      userTyping: false,
      partnerTyping: false,
      lastActivity: Date.now(),
    };
    chatRooms.set(orderId, room);
  }
  return room;
}

/**
 * Handle chat WebSocket connection
 */
export function handleChatConnection(ws: WebSocket, request: any): void {
  let userId: string | null = null;
  let userRole: SenderRole | null = null;
  let currentOrderId: string | null = null;
  let socketId: string = `socket-${Date.now()}-${Math.random().toString(36).substring(7)}`;

  function send(msg: WsChatOutgoingMessage): void {
    if (ws.readyState === ws.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  }

  logger.info('New chat WebSocket connection', { socketId });

  ws.on('message', async (data: WebSocket.RawData) => {
    let message: WsChatIncomingMessage;

    try {
      message = JSON.parse(data.toString());
    } catch {
      send({
        action: 'error',
        code: 'INVALID_JSON',
        error: 'Invalid JSON message',
        recoverable: true,
      });
      return;
    }

    logger.info('Chat WS message received', {
      action: message.action,
      orderId: message.orderId,
      socketId,
    });

    try {
      switch (message.action) {
        case 'join_chat': {
          // Authenticate user
          if (!message.token) {
            send({
              action: 'error',
              code: 'AUTH_REQUIRED',
              error: 'Token is required',
              recoverable: false,
            });
            return;
          }

          try {
            const auth = await verifyToken(message.token);
            userId = auth.sub;
            userRole = (auth['custom:role'] === 'partner' ? 'partner' : 'user') as SenderRole;
          } catch (err) {
            send({
              action: 'error',
              code: 'AUTH_FAILED',
              error: 'Invalid token',
              recoverable: false,
            });
            ws.close();
            return;
          }

          // Join room
          const orderId = message.orderId;
          currentOrderId = orderId;
          const room = getOrCreateRoom(orderId);

          // Register user in room
          if (userRole === 'user') {
            room.userId = userId;
            room.userSocketId = socketId;
          } else if (userRole === 'partner') {
            room.partnerId = userId;
            room.partnerSocketId = socketId;
          }

          room.lastActivity = Date.now();
          userSockets.set(socketId, { ws, orderId, role: userRole });

          logger.info('User joined chat room', { orderId, userId, userRole, socketId });

          // Notify other participant
          const otherSocketId =
            userRole === 'user' ? room.partnerSocketId : room.userSocketId;
          if (otherSocketId) {
            const otherSocket = userSockets.get(otherSocketId);
            if (otherSocket) {
              const otherWs = otherSocket.ws;
              if (otherWs.readyState === otherWs.OPEN) {
                otherWs.send(
                  JSON.stringify({
                    action: 'participant_online',
                    orderId,
                    senderId: userId,
                    senderRole: userRole,
                  } as WsChatOutgoingMessage)
                );
              }
            }
          }

          break;
        }

        case 'leave_chat': {
          if (!userId || !userRole || !currentOrderId) {
            return;
          }

          const room = chatRooms.get(currentOrderId);
          if (room) {
            // Clear socket reference
            if (userRole === 'user') {
              room.userSocketId = null;
              room.userTyping = false;
            } else if (userRole === 'partner') {
              room.partnerSocketId = null;
              room.partnerTyping = false;
            }

            // Notify other participant
            const otherSocketId =
              userRole === 'user' ? room.partnerSocketId : room.userSocketId;
            if (otherSocketId) {
              const otherSocket = userSockets.get(otherSocketId);
              if (otherSocket) {
                const otherWs = otherSocket.ws;
                if (otherWs.readyState === otherWs.OPEN) {
                  otherWs.send(
                    JSON.stringify({
                      action: 'participant_offline',
                      orderId: currentOrderId,
                      senderId: userId,
                      senderRole: userRole,
                    } as WsChatOutgoingMessage)
                  );
                }
              }
            }

            // Clean up empty rooms
            if (!room.userSocketId && !room.partnerSocketId) {
              chatRooms.delete(currentOrderId);
            }
          }

          userSockets.delete(socketId);
          currentOrderId = null;

          logger.info('User left chat room', { userId, userRole, socketId });
          break;
        }

        case 'send_message': {
          if (!userId || !userRole) {
            send({
              action: 'error',
              code: 'NOT_JOINED',
              error: 'You must join a chat first',
              recoverable: true,
            });
            return;
          }

          if (!message.message || message.message.trim().length === 0) {
            send({
              action: 'error',
              code: 'EMPTY_MESSAGE',
              error: 'Message cannot be empty',
              recoverable: true,
            });
            return;
          }

          // Save message to database
          const result = await sendMessage({
            orderId: message.orderId,
            userId,
            userRole,
            message: message.message,
            messageType: message.messageType || 'text',
            metadata: message.metadata,
          });

          const chatMessage = result.data.message;

          // Broadcast to sender (confirmation)
          send({
            action: 'message_new',
            orderId: message.orderId,
            message: chatMessage,
          });

          // Broadcast to other participant
          const room = chatRooms.get(message.orderId);
          if (room) {
            const otherSocketId =
              userRole === 'user' ? room.partnerSocketId : room.userSocketId;
            if (otherSocketId) {
              const otherSocket = userSockets.get(otherSocketId);
              if (otherSocket) {
                const otherWs = otherSocket.ws;
                if (otherWs.readyState === otherWs.OPEN) {
                  otherWs.send(
                    JSON.stringify({
                      action: 'message_new',
                      orderId: message.orderId,
                      message: chatMessage,
                    } as WsChatOutgoingMessage)
                  );
                }
              }
            }

            // Clear typing indicator
            if (userRole === 'user') {
              room.userTyping = false;
            } else {
              room.partnerTyping = false;
            }
          }

          logger.info('Message sent via WebSocket', {
            messageId: chatMessage.messageId,
            orderId: message.orderId,
          });
          break;
        }

        case 'typing_start': {
          if (!userId || !userRole || !message.orderId) {
            return;
          }

          const room = chatRooms.get(message.orderId);
          if (room) {
            // Set typing flag
            if (userRole === 'user') {
              room.userTyping = true;
            } else {
              room.partnerTyping = true;
            }

            // Notify other participant
            const otherSocketId =
              userRole === 'user' ? room.partnerSocketId : room.userSocketId;
            if (otherSocketId) {
              const otherSocket = userSockets.get(otherSocketId);
              if (otherSocket) {
                const otherWs = otherSocket.ws;
                if (otherWs.readyState === otherWs.OPEN) {
                  otherWs.send(
                    JSON.stringify({
                      action: 'participant_typing',
                      orderId: message.orderId,
                      senderId: userId,
                      senderRole: userRole,
                    } as WsChatOutgoingMessage)
                  );
                }
              }
            }
          }

          logger.debug('User typing', { orderId: message.orderId, userRole });
          break;
        }

        case 'typing_stop': {
          if (!userId || !userRole || !message.orderId) {
            return;
          }

          const room = chatRooms.get(message.orderId);
          if (room) {
            // Clear typing flag
            if (userRole === 'user') {
              room.userTyping = false;
            } else {
              room.partnerTyping = false;
            }

            // Notify other participant
            const otherSocketId =
              userRole === 'user' ? room.partnerSocketId : room.userSocketId;
            if (otherSocketId) {
              const otherSocket = userSockets.get(otherSocketId);
              if (otherSocket) {
                const otherWs = otherSocket.ws;
                if (otherWs.readyState === otherWs.OPEN) {
                  // Just send participant_typing again with typing: false
                  // Or handle on client side - typing stops after 3s of inactivity
                }
              }
            }
          }

          logger.debug('User stopped typing', { orderId: message.orderId, userRole });
          break;
        }

        case 'mark_read': {
          if (!userId || !userRole) {
            send({
              action: 'error',
              code: 'NOT_JOINED',
              error: 'You must join a chat first',
              recoverable: true,
            });
            return;
          }

          // Mark as read in database (handled by REST API)
          // Here we just broadcast the read receipt

          const room = chatRooms.get(message.orderId);
          if (room) {
            const otherSocketId =
              userRole === 'user' ? room.partnerSocketId : room.userSocketId;
            if (otherSocketId) {
              const otherSocket = userSockets.get(otherSocketId);
              if (otherSocket) {
                const otherWs = otherSocket.ws;
                if (otherWs.readyState === otherWs.OPEN) {
                  otherWs.send(
                    JSON.stringify({
                      action: 'message_read',
                      orderId: message.orderId,
                      readBy: userRole,
                      readAt: new Date().toISOString(),
                    } as WsChatOutgoingMessage)
                  );
                }
              }
            }
          }

          logger.debug('Messages marked as read', { orderId: message.orderId, userRole });
          break;
        }

        default:
          send({
            action: 'error',
            code: 'UNKNOWN_ACTION',
            error: `Unknown action: ${(message as any).action}`,
            recoverable: true,
          });
      }
    } catch (error: any) {
      logger.error('Error handling chat WS message', { error, action: message.action });
      send({
        action: 'error',
        code: error.code || 'INTERNAL_ERROR',
        error: error.message || 'An error occurred',
        recoverable: true,
      });
    }
  });

  ws.on('close', () => {
    logger.info('Chat WebSocket closed', { socketId, userId, currentOrderId });

    // Clean up
    if (currentOrderId && userId && userRole) {
      const room = chatRooms.get(currentOrderId);
      if (room) {
        if (userRole === 'user') {
          room.userSocketId = null;
          room.userTyping = false;
        } else if (userRole === 'partner') {
          room.partnerSocketId = null;
          room.partnerTyping = false;
        }

        // Notify other participant
        const otherSocketId = userRole === 'user' ? room.partnerSocketId : room.userSocketId;
        if (otherSocketId) {
          const otherSocket = userSockets.get(otherSocketId);
          if (otherSocket) {
            const otherWs = otherSocket.ws;
            if (otherWs.readyState === otherWs.OPEN) {
              otherWs.send(
                JSON.stringify({
                  action: 'participant_offline',
                  orderId: currentOrderId,
                  senderId: userId,
                  senderRole: userRole,
                } as WsChatOutgoingMessage)
              );
            }
          }
        }

        // Clean up empty rooms
        if (!room.userSocketId && !room.partnerSocketId) {
          chatRooms.delete(currentOrderId);
        }
      }
    }

    userSockets.delete(socketId);
  });

  ws.on('error', (error) => {
    logger.error('Chat WebSocket error', { error, socketId });
  });
}

// ─── Cleanup: Remove stale rooms every 5 minutes ──────────────────────────
setInterval(() => {
  const now = Date.now();
  const STALE_THRESHOLD = 30 * 60 * 1000; // 30 minutes

  for (const [orderId, room] of chatRooms.entries()) {
    if (now - room.lastActivity > STALE_THRESHOLD && !room.userSocketId && !room.partnerSocketId) {
      chatRooms.delete(orderId);
      logger.debug('Removed stale chat room', { orderId });
    }
  }
}, 5 * 60 * 1000);
