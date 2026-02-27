import { Router } from 'express';
import { engineRegistry } from '../engines/_base';

const router = Router();

/** Kubernetes liveness probe — is the process alive? */
router.get('/live', (_req, res) => {
  res.json({ status: 'alive' });
});

/** Kubernetes readiness probe — is the service ready to accept traffic? */
router.get('/ready', async (_req, res) => {
  try {
    // Basic check: can we respond?
    res.json({
      status: 'ready',
      engines: engineRegistry.listNames().length,
    });
  } catch {
    res.status(503).json({ status: 'not_ready' });
  }
});

/** Detailed health check — engine-level status */
router.get('/detail', async (_req, res) => {
  const results = await engineRegistry.healthCheckAll();
  const allHealthy = results.every((r) => r.healthy);

  res.status(allHealthy ? 200 : 503).json({
    status: allHealthy ? 'healthy' : 'degraded',
    engines: results,
  });
});

/** Version info */
router.get('/version', (_req, res) => {
  res.json({
    service: 'heibuddy-ai',
    version: process.env.npm_package_version || '1.0.0',
    nodeEnv: process.env.NODE_ENV || 'development',
  });
});

export { router as healthRoutes };
