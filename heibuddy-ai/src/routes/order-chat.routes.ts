/**
 * Order Chat Routes
 * HTTP endpoints for User ↔ Delivery Partner order chat
 */

import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import {
  getOrCreateChat,
  sendMessage,
  getMessages,
  markAsRead,
} from '../services/order-chat.service';
import { logger } from '../shared/utils/logger';
import { SenderRole } from '../shared/types/chat.types';

const router = Router();

/**
 * GET /api/v1/orders/:orderId/chat
 * Get or create chat for an order
 */
router.get('/:orderId/chat', authMiddleware, async (req: Request, res: Response) => {
  try {
    const auth = (req as any).auth;
    const userId = auth.sub;
    const { orderId } = req.params;

    // Determine user role from token claims or header
    const userRole: SenderRole = auth['custom:role'] === 'partner' ? 'partner' : 'user';

    const result = await getOrCreateChat({
      orderId,
      userId,
      userRole,
    });

    res.json(result);
  } catch (error) {
    logger.error('Error in GET /orders/:orderId/chat', { error, orderId: req.params.orderId });
    throw error;
  }
});

/**
 * POST /api/v1/orders/:orderId/chat/message
 * Send a new message in the chat
 */
router.post('/:orderId/chat/message', authMiddleware, async (req: Request, res: Response) => {
  try {
    const auth = (req as any).auth;
    const userId = auth.sub;
    const { orderId } = req.params;
    const { message, message_type, metadata } = req.body;

    // Validate input
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'message is required and must be a non-empty string',
        },
      });
      return;
    }

    if (message.length > 5000) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'message must be less than 5000 characters',
        },
      });
      return;
    }

    if (message_type && !['text', 'image', 'system'].includes(message_type)) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'message_type must be one of: text, image, system',
        },
      });
      return;
    }

    // Determine user role
    const userRole: SenderRole = auth['custom:role'] === 'partner' ? 'partner' : 'user';

    const result = await sendMessage({
      orderId,
      userId,
      userRole,
      message: message.trim(),
      messageType: message_type || 'text',
      metadata: metadata || undefined,
    });

    res.status(201).json(result);
  } catch (error) {
    logger.error('Error in POST /orders/:orderId/chat/message', {
      error,
      orderId: req.params.orderId,
    });
    throw error;
  }
});

/**
 * GET /api/v1/orders/:orderId/chat/messages
 * Get paginated messages for a chat
 */
router.get('/:orderId/chat/messages', authMiddleware, async (req: Request, res: Response) => {
  try {
    const auth = (req as any).auth;
    const userId = auth.sub;
    const { orderId } = req.params;
    const { cursor, limit = '50' } = req.query;

    // Validate pagination
    const limitNum = parseInt(limit as string, 10);
    if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'limit must be between 1 and 100',
        },
      });
      return;
    }

    // Determine user role
    const userRole: SenderRole = auth['custom:role'] === 'partner' ? 'partner' : 'user';

    const result = await getMessages({
      orderId,
      userId,
      userRole,
      cursor: cursor as string | undefined,
      limit: limitNum,
    });

    res.json(result);
  } catch (error) {
    logger.error('Error in GET /orders/:orderId/chat/messages', {
      error,
      orderId: req.params.orderId,
    });
    throw error;
  }
});

/**
 * PATCH /api/v1/orders/:orderId/chat/read
 * Mark messages as read
 */
router.patch('/:orderId/chat/read', authMiddleware, async (req: Request, res: Response) => {
  try {
    const auth = (req as any).auth;
    const userId = auth.sub;
    const { orderId } = req.params;
    const { last_read_message_id } = req.body;

    // last_read_message_id is optional - if not provided, mark all as read
    if (last_read_message_id && typeof last_read_message_id !== 'string') {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'last_read_message_id must be a string',
        },
      });
      return;
    }

    // Determine user role
    const userRole: SenderRole = auth['custom:role'] === 'partner' ? 'partner' : 'user';

    const result = await markAsRead({
      orderId,
      userId,
      userRole,
      lastReadMessageId: last_read_message_id || '',
    });

    res.json(result);
  } catch (error) {
    logger.error('Error in PATCH /orders/:orderId/chat/read', {
      error,
      orderId: req.params.orderId,
    });
    throw error;
  }
});

export { router as orderChatRoutes };
