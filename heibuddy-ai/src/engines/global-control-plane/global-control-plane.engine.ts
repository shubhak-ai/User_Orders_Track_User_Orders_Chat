import { BaseEngine } from '../_base/base.engine';
import { engineRegistry } from '../_base/engine-registry';
import { ENGINE_NAMES } from '../../shared/constants/engine-names';
import type { EngineInput } from '../../shared/types/engine.types';
import { logger } from '../../shared/utils/logger';

// ─── Types ─────────────────────────────────────────────────────

export interface GlobalControlPlaneInput {
  engineNames?: string[];
  deep?: boolean;
}

export interface EngineHealthEntry {
  engineName: string;
  healthy: boolean;
  version: string;
  consecutiveFailures: number;
  circuitBreakerOpen: boolean;
  circuitBreakerOpenedAt?: string;
  isCritical: boolean;
  latencyMs?: number;
}

export interface GlobalControlPlaneOutput {
  overallStatus: 'healthy' | 'degraded' | 'critical';
  engines: EngineHealthEntry[];
  skippedEngines: string[];
  checkedAt: string;
}

// ─── Circuit Breaker State ─────────────────────────────────────

interface CircuitState {
  failures: number;
  lastFailureAt: number;
  openedAt: number | null;
}

const FAILURE_THRESHOLD = 5;
const FAILURE_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const HALF_OPEN_DELAY_MS = 60 * 1000;    // 1 minute

const CRITICAL_ENGINES: Set<string> = new Set([
  ENGINE_NAMES.INTENT_UNDERSTANDING,
  ENGINE_NAMES.AGENT_ORCHESTRATION,
]);

// In-memory circuit breaker state per engine
const circuitStates = new Map<string, CircuitState>();

function getCircuitState(name: string): CircuitState {
  if (!circuitStates.has(name)) {
    circuitStates.set(name, { failures: 0, lastFailureAt: 0, openedAt: null });
  }
  return circuitStates.get(name)!;
}

// ─── Public Utilities ──────────────────────────────────────────

export function recordFailure(engineName: string): void {
  const state = getCircuitState(engineName);
  const now = Date.now();

  // Reset if last failure is outside the window
  if (now - state.lastFailureAt > FAILURE_WINDOW_MS) {
    state.failures = 0;
  }

  state.failures += 1;
  state.lastFailureAt = now;

  if (state.failures >= FAILURE_THRESHOLD && !state.openedAt) {
    state.openedAt = now;
    logger.warn('Circuit breaker opened', { engineName, failures: state.failures });
  }
}

export function recordSuccess(engineName: string): void {
  const state = getCircuitState(engineName);
  state.failures = 0;
  state.openedAt = null;
}

export function shouldSkip(engineName: string): boolean {
  const state = getCircuitState(engineName);
  if (!state.openedAt) return false;

  const now = Date.now();
  // Half-open: allow one test request after delay
  if (now - state.openedAt >= HALF_OPEN_DELAY_MS) {
    return false;
  }

  return true;
}

export function isCritical(engineName: string): boolean {
  return CRITICAL_ENGINES.has(engineName);
}

// ─── Engine ────────────────────────────────────────────────────

export class GlobalControlPlaneEngine extends BaseEngine<
  GlobalControlPlaneInput,
  GlobalControlPlaneOutput
> {
  readonly name = ENGINE_NAMES.GLOBAL_CONTROL_PLANE;
  readonly version = '1.0.0';

  protected async execute(
    input: EngineInput<GlobalControlPlaneInput>,
  ): Promise<GlobalControlPlaneOutput> {
    const targetEngines = input.data.engineNames?.length
      ? input.data.engineNames
      : engineRegistry.listNames();

    const entries: EngineHealthEntry[] = [];
    const skippedEngines: string[] = [];
    let hasCriticalFailure = false;
    let hasDegradedEngine = false;

    for (const name of targetEngines) {
      if (name === this.name) continue; // Don't health-check ourselves

      const engine = engineRegistry.get(name);
      if (!engine) {
        skippedEngines.push(name);
        continue;
      }

      const state = getCircuitState(name);
      const isCircuitOpen = state.openedAt !== null && (Date.now() - state.openedAt < HALF_OPEN_DELAY_MS);
      const engineIsCritical = isCritical(name);

      let healthy = true;
      let latencyMs: number | undefined;

      if (input.data.deep && !isCircuitOpen) {
        const start = Date.now();
        try {
          const health = await engine.healthCheck();
          latencyMs = Date.now() - start;
          healthy = health.healthy;
        } catch {
          latencyMs = Date.now() - start;
          healthy = false;
        }
      } else {
        healthy = !isCircuitOpen;
      }

      if (!healthy) {
        if (engineIsCritical) hasCriticalFailure = true;
        else hasDegradedEngine = true;
      }

      entries.push({
        engineName: name,
        healthy,
        version: engine.version,
        consecutiveFailures: state.failures,
        circuitBreakerOpen: isCircuitOpen,
        circuitBreakerOpenedAt: state.openedAt ? new Date(state.openedAt).toISOString() : undefined,
        isCritical: engineIsCritical,
        latencyMs,
      });
    }

    let overallStatus: 'healthy' | 'degraded' | 'critical' = 'healthy';
    if (hasCriticalFailure) overallStatus = 'critical';
    else if (hasDegradedEngine) overallStatus = 'degraded';

    return {
      overallStatus,
      engines: entries,
      skippedEngines,
      checkedAt: new Date().toISOString(),
    };
  }
}

export default GlobalControlPlaneEngine;
