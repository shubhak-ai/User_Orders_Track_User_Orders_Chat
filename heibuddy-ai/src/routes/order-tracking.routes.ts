/**
 * Order Tracking Routes
 * HTTP endpoints for user order tracking functionality
 */

import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import {
  getUserOrders,
  getOrderTracking,
  refreshOrderTracking,
} from '../services/order-tracking.service';
import { logger } from '../shared/utils/logger';

const router = Router();

/**
 * GET /api/v1/orders
 * Get user orders list with pagination and filtering
 */
router.get('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const auth = (req as any).auth;
    const userId = auth.sub;

    // Extract query parameters
    const {
      status,
      dateFrom,
      dateTo,
      page = '1',
      limit = '10',
    } = req.query;

    // Validate pagination parameters
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);

    if (isNaN(pageNum) || pageNum < 1) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'page must be a positive integer',
        },
      });
      return;
    }

    if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'limit must be between 1 and 100',
        },
      });
      return;
    }

    // Validate date format if provided
    if (dateFrom && isNaN(Date.parse(dateFrom as string))) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'dateFrom must be a valid ISO 8601 date',
        },
      });
      return;
    }

    if (dateTo && isNaN(Date.parse(dateTo as string))) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'dateTo must be a valid ISO 8601 date',
        },
      });
      return;
    }

    const result = await getUserOrders({
      userId,
      status: status as any,
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
      page: pageNum,
      limit: limitNum,
    });

    res.json(result);
  } catch (error) {
    logger.error('Error in GET /orders', { error });
    throw error; // Will be caught by error middleware
  }
});

/**
 * GET /api/v1/orders/:orderId/track
 * Get detailed order tracking information
 */
router.get(
  '/:orderId/track',
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      const auth = (req as any).auth;
      const userId = auth.sub;
      const { orderId } = req.params;

      // Validate orderId
      if (!orderId || typeof orderId !== 'string' || orderId.trim() === '') {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'orderId is required and must be a valid string',
          },
        });
        return;
      }

      const result = await getOrderTracking({
        orderId: orderId.trim(),
        userId,
      });

      res.json(result);
    } catch (error) {
      logger.error('Error in GET /orders/:orderId/track', {
        orderId: req.params.orderId,
        error,
      });
      throw error;
    }
  }
);

/**
 * POST /api/v1/orders/:orderId/refresh
 * Refresh order tracking data (invalidate cache and fetch fresh data)
 */
router.post(
  '/:orderId/refresh',
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      const auth = (req as any).auth;
      const userId = auth.sub;
      const { orderId } = req.params;

      // Validate orderId
      if (!orderId || typeof orderId !== 'string' || orderId.trim() === '') {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'orderId is required and must be a valid string',
          },
        });
        return;
      }

      const result = await refreshOrderTracking(orderId.trim(), userId);

      res.json(result);
    } catch (error) {
      logger.error('Error in POST /orders/:orderId/refresh', {
        orderId: req.params.orderId,
        error,
      });
      throw error;
    }
  }
);

/**
 * GET /api/v1/orders/:orderId
 * Get basic order details (no tracking info)
 */
router.get(
  '/:orderId',
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      const auth = (req as any).auth;
      const userId = auth.sub;
      const { orderId } = req.params;

      // Validate orderId
      if (!orderId || typeof orderId !== 'string' || orderId.trim() === '') {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'orderId is required and must be a valid string',
          },
        });
        return;
      }

      // Get tracking info which includes all order details
      const result = await getOrderTracking({
        orderId: orderId.trim(),
        userId,
      });

      res.json(result);
    } catch (error) {
      logger.error('Error in GET /orders/:orderId', {
        orderId: req.params.orderId,
        error,
      });
      throw error;
    }
  }
);

export { router as orderTrackingRoutes };
