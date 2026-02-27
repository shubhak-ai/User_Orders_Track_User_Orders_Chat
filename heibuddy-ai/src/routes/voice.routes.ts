import { Router, Request, Response } from 'express';
import { checkServiceAvailability, type CheckServicesRequest } from '../services/voice-availability.service';
import { logger } from '../shared/utils/logger';

const router = Router();

/**
 * POST /api/voice/check-services
 *
 * Webhook endpoint called by ElevenLabs server tool.
 * Checks vendor/product availability for a given category or subcategory.
 *
 * Body: { category?: string, subcategory?: string, product?: string }
 * Returns: { available: boolean, services: [...], message: string }
 */
router.post('/check-services', async (req: Request, res: Response) => {
  try {
    const { category, subcategory, product } = req.body as CheckServicesRequest;

    logger.info('Voice check-services webhook called', { category, subcategory, product });

    const result = await checkServiceAvailability({ category, subcategory, product });

    logger.info('Voice check-services result', {
      available: result.available,
      serviceCount: result.services.length,
    });

    res.json(result);
  } catch (error) {
    logger.error('Voice check-services webhook error', { error });
    res.status(500).json({
      available: false,
      services: [],
      message: 'Unable to check service availability right now.',
    });
  }
});

export { router as voiceRoutes };
