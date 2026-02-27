import type { IEngine, EngineHealthStatus } from '../../shared/types/engine.types';
import { logger } from '../../shared/utils/logger';

/**
 * Runtime registry that holds references to all instantiated engines.
 *
 * Engines register themselves at startup. The registry is used by:
 * - LangGraph nodes to resolve engines by name
 * - Health check endpoint to verify all engines
 * - Global Control Plane to coordinate engines
 */
class EngineRegistry {
  private engines = new Map<string, IEngine>();

  /** Register an engine instance. Overwrites if name already exists. */
  register(engine: IEngine): void {
    if (this.engines.has(engine.name)) {
      logger.warn(`Engine "${engine.name}" re-registered (overwritten)`);
    }
    this.engines.set(engine.name, engine);
    logger.info(`Engine registered: ${engine.name} v${engine.version}`);
  }

  /** Get an engine by name. Returns undefined if not registered. */
  get<TInput = unknown, TOutput = unknown>(
    name: string
  ): IEngine<TInput, TOutput> | undefined {
    return this.engines.get(name) as
      | IEngine<TInput, TOutput>
      | undefined;
  }

  /** Get an engine by name, throwing if not found. */
  getOrThrow<TInput = unknown, TOutput = unknown>(
    name: string
  ): IEngine<TInput, TOutput> {
    const engine = this.get<TInput, TOutput>(name);
    if (!engine) {
      throw new Error(
        `Engine "${name}" not registered. Available: ${this.listNames().join(', ')}`
      );
    }
    return engine;
  }

  /** List all registered engine names. */
  listNames(): string[] {
    return Array.from(this.engines.keys());
  }

  /** Run health checks on all registered engines. */
  async healthCheckAll(): Promise<EngineHealthStatus[]> {
    const results = await Promise.allSettled(
      Array.from(this.engines.values()).map((engine) =>
        engine.healthCheck()
      )
    );

    return results.map((result, index) => {
      const engineName = Array.from(this.engines.keys())[index];
      if (result.status === 'fulfilled') {
        return result.value;
      }
      return {
        healthy: false,
        engine: engineName,
        version: 'unknown',
        details: {
          error:
            result.reason instanceof Error
              ? result.reason.message
              : String(result.reason),
        },
      };
    });
  }

  /** Number of registered engines. */
  get size(): number {
    return this.engines.size;
  }
}

/** Singleton engine registry */
export const engineRegistry = new EngineRegistry();
