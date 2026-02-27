import type {
  IEngine,
  EngineInput,
  EngineOutput,
  EngineHealthStatus,
} from '../../shared/types/engine.types';
import { logger } from '../../shared/utils/logger';
import {
  recordEngineDuration,
  recordEngineInvocation,
} from '../../shared/utils/metrics';

/**
 * Abstract base class for all HeiBuddy AI engines.
 *
 * Provides:
 * - Standardised input/output wrapping
 * - Automatic duration tracking and metrics
 * - Structured error handling
 * - Health check scaffolding
 *
 * Subclasses implement `execute()` with their domain logic.
 * The base class handles the boilerplate in `process()`.
 *
 * @example
 * ```typescript
 * class TrustScoreEngine extends BaseEngine<TrustInput, TrustOutput> {
 *   readonly name = ENGINE_NAMES.TRUST_SCORE;
 *   readonly version = '1.0.0';
 *
 *   protected async execute(input: EngineInput<TrustInput>): Promise<TrustOutput> {
 *     // Your domain logic here
 *     return { score: 0.85, factors: [...] };
 *   }
 * }
 * ```
 */
export abstract class BaseEngine<TInput = unknown, TOutput = unknown>
  implements IEngine<TInput, TOutput>
{
  abstract readonly name: string;
  abstract readonly version: string;

  /**
   * Override this with engine-specific processing logic.
   * Throw an error to signal failure — the base class catches it.
   */
  protected abstract execute(input: EngineInput<TInput>): Promise<TOutput>;

  /**
   * Public entry point. Wraps execute() with metrics, logging, error handling.
   */
  async process(input: EngineInput<TInput>): Promise<EngineOutput<TOutput>> {
    const startTime = Date.now();

    logger.info(`[${this.name}] Processing`, {
      requestId: input.requestId,
      userId: input.userId,
    });

    try {
      const result = await this.execute(input);
      const durationMs = Date.now() - startTime;

      recordEngineDuration(this.name, durationMs);
      recordEngineInvocation(this.name, true);

      logger.info(`[${this.name}] Complete`, {
        requestId: input.requestId,
        durationMs,
      });

      return {
        requestId: input.requestId,
        engineName: this.name,
        success: true,
        data: result,
        durationMs,
      };
    } catch (error) {
      const durationMs = Date.now() - startTime;

      recordEngineDuration(this.name, durationMs);
      recordEngineInvocation(this.name, false);

      logger.error(`[${this.name}] Failed`, {
        requestId: input.requestId,
        durationMs,
        error: error instanceof Error ? error.message : String(error),
      });

      return {
        requestId: input.requestId,
        engineName: this.name,
        success: false,
        data: null,
        error: {
          code: `${this.name.toUpperCase()}_ERROR`,
          message:
            error instanceof Error ? error.message : 'Unknown engine error',
          recoverable: true,
        },
        durationMs,
      };
    }
  }

  /**
   * Override for engine-specific health checks (e.g., verify Bedrock access).
   * Default implementation returns healthy.
   */
  async healthCheck(): Promise<EngineHealthStatus> {
    return {
      healthy: true,
      engine: this.name,
      version: this.version,
    };
  }
}
