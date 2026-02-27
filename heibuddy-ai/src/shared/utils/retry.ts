import { logger } from './logger';

interface RetryOptions {
  maxRetries: number;
  baseDelayMs: number;
  maxDelayMs: number;
  /** Return true if the error is retryable */
  retryPredicate?: (error: unknown) => boolean;
}

const DEFAULT_OPTIONS: RetryOptions = {
  maxRetries: 3,
  baseDelayMs: 500,
  maxDelayMs: 5000,
  retryPredicate: isRetryableError,
};

/**
 * Exponential backoff retry with jitter.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  label: string,
  options: Partial<RetryOptions> = {}
): Promise<T> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  let lastError: unknown;

  for (let attempt = 0; attempt <= opts.maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (
        attempt === opts.maxRetries ||
        !opts.retryPredicate?.(error)
      ) {
        break;
      }

      const delay = Math.min(
        opts.baseDelayMs * Math.pow(2, attempt) + Math.random() * 200,
        opts.maxDelayMs
      );

      logger.warn(`Retry ${attempt + 1}/${opts.maxRetries} for "${label}"`, {
        delayMs: Math.round(delay),
        error: error instanceof Error ? error.message : String(error),
      });

      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

/** Checks if an error is retryable (AWS throttling, network errors) */
export function isRetryableError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;

  const retryableCodes = [
    'ThrottlingException',
    'TooManyRequestsException',
    'ServiceUnavailableException',
    'ModelTimeoutException',
    'ECONNRESET',
    'ETIMEDOUT',
    'ENOTFOUND',
  ];

  const errorName = (error as { name?: string }).name || '';
  const errorCode = (error as { code?: string }).code || '';

  return (
    retryableCodes.includes(errorName) ||
    retryableCodes.includes(errorCode)
  );
}
