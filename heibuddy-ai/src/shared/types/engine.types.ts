/**
 * Base interface that every AI engine must implement.
 *
 * Engines are the core processing units of the HeiBuddy AI service.
 * Each engine is responsible for a specific domain (e.g., intent understanding,
 * trust scoring, emotion detection). Engines can be invoked synchronously
 * (within a LangGraph node) or asynchronously (via Lambda workers).
 *
 * @example
 * ```typescript
 * class TrustScoreEngine extends BaseEngine {
 *   readonly name = ENGINE_NAMES.TRUST_SCORE;
 *   readonly version = '1.0.0';
 *   async process(input) { ... }
 *   async healthCheck() { return { healthy: true }; }
 * }
 * ```
 */

/** Health status returned by engine health checks */
export interface EngineHealthStatus {
  healthy: boolean;
  engine: string;
  version: string;
  latencyMs?: number;
  details?: Record<string, unknown>;
}

/** Standard engine input wrapper */
export interface EngineInput<T = unknown> {
  /** Unique request identifier for tracing */
  requestId: string;
  /** User ID (from Cognito JWT) */
  userId?: string;
  /** Session ID (for multi-turn context) */
  sessionId?: string;
  /** Engine-specific payload */
  data: T;
  /** Additional metadata */
  metadata?: Record<string, unknown>;
}

/** Standard engine output wrapper */
export interface EngineOutput<T = unknown> {
  /** Same requestId from input, for correlation */
  requestId: string;
  /** Engine that produced this output */
  engineName: string;
  /** Whether processing succeeded */
  success: boolean;
  /** Engine-specific result data */
  data: T | null;
  /** Error details if success is false */
  error?: {
    code: string;
    message: string;
    recoverable: boolean;
  };
  /** Processing duration in milliseconds */
  durationMs: number;
}

/** Interface every engine must implement */
export interface IEngine<TInput = unknown, TOutput = unknown> {
  /** Unique engine name from ENGINE_NAMES constant */
  readonly name: string;
  /** Semantic version of the engine implementation */
  readonly version: string;
  /** Process an input and return structured output */
  process(input: EngineInput<TInput>): Promise<EngineOutput<TOutput>>;
  /** Verify the engine and its dependencies are operational */
  healthCheck(): Promise<EngineHealthStatus>;
}
