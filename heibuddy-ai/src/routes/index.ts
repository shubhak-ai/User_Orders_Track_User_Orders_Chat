import { Router } from 'express';
import { healthRoutes } from './health.routes';
import { aiRoutes } from './ai.routes';
import { voiceRoutes } from './voice.routes';
import { orderTrackingRoutes } from './order-tracking.routes';
import { orderChatRoutes } from './order-chat.routes';

const router = Router();

router.use('/health', healthRoutes);
router.use('/ai', aiRoutes);
router.use('/voice', voiceRoutes);
router.use('/orders', orderTrackingRoutes);
router.use('/orders', orderChatRoutes); // Nested under /orders for /orders/:orderId/chat

export { router as routes };
