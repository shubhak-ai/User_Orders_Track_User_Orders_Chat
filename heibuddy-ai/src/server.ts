import { app } from './app';
import { config } from './config';
import { logger } from './shared/utils/logger';
import { setupWebSocket } from './websocket';
import { warmCategoryCache } from './services/category.service';

async function startServer(): Promise<void> {
  try {
    const { registerAllEngines } = await import('./engines');
    registerAllEngines();

    const server = app.listen(config.server.port, () => {
      logger.info('Server started', {
        port: config.server.port,
        env: config.server.nodeEnv,
      });
    });

    // WebSocket server on /ws path
    setupWebSocket(server);

    // Pre-warm category cache (non-blocking)
    warmCategoryCache().catch(() => {});


    // Graceful shutdown
    const shutdown = async (signal: string) => {
      logger.info(`Received ${signal}, shutting down gracefully...`);

      server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
      });

      // Force shutdown after 30 seconds
      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 30000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    logger.error('Failed to start server', { error });
    process.exit(1);
  }
}

startServer();
