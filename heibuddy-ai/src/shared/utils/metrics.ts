import { logger } from './logger';

/**
 * Lightweight metrics helper.
 * In production, this pushes to CloudWatch via embedded metric format.
 * In development, it logs structured data for local debugging.
 */

export interface MetricPoint {
  namespace: string;
  metricName: string;
  value: number;
  unit: 'Count' | 'Milliseconds' | 'None';
  dimensions?: Record<string, string>;
}

/**
 * Record a metric point.
 * Uses CloudWatch Embedded Metric Format (EMF) in production,
 * structured log in development.
 */
export function recordMetric(point: MetricPoint): void {
  const isProduction = process.env.NODE_ENV === 'production';

  if (isProduction) {
    // CloudWatch EMF format — picked up by CloudWatch agent automatically
    console.log(
      JSON.stringify({
        _aws: {
          Timestamp: Date.now(),
          CloudWatchMetrics: [
            {
              Namespace: point.namespace,
              Dimensions: [Object.keys(point.dimensions || {})],
              Metrics: [
                { Name: point.metricName, Unit: point.unit },
              ],
            },
          ],
        },
        ...point.dimensions,
        [point.metricName]: point.value,
      })
    );
  } else {
    logger.debug('Metric', {
      namespace: point.namespace,
      metric: point.metricName,
      value: point.value,
      unit: point.unit,
      ...point.dimensions,
    });
  }
}

/** Convenience: record engine processing duration */
export function recordEngineDuration(
  engineName: string,
  durationMs: number
): void {
  recordMetric({
    namespace: 'HeiBuddy/AI',
    metricName: 'EngineProcessingDuration',
    value: durationMs,
    unit: 'Milliseconds',
    dimensions: { EngineName: engineName },
  });
}

/** Convenience: record engine invocation count */
export function recordEngineInvocation(
  engineName: string,
  success: boolean
): void {
  recordMetric({
    namespace: 'HeiBuddy/AI',
    metricName: success ? 'EngineSuccess' : 'EngineFailure',
    value: 1,
    unit: 'Count',
    dimensions: { EngineName: engineName },
  });
}
