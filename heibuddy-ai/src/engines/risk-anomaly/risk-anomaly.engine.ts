import { BaseEngine } from '../_base/base.engine';
import { ENGINE_NAMES } from '../../shared/constants/engine-names';
import type { EngineInput } from '../../shared/types/engine.types';

/** Placeholder input for RiskAnomalyEngine */
export interface RiskAnomalyInput {
  [key: string]: unknown;
}

/** Placeholder output for RiskAnomalyEngine */
export interface RiskAnomalyOutput {
  [key: string]: unknown;
}

/**
 * RiskAnomalyEngine
 *
 * Placeholder implementation. Will be replaced with real domain logic.
 */
export class RiskAnomalyEngine extends BaseEngine<
  RiskAnomalyInput,
  RiskAnomalyOutput
> {
  readonly name = ENGINE_NAMES.RISK_ANOMALY;
  readonly version = '0.1.0';

  protected async execute(
    _input: EngineInput<RiskAnomalyInput>,
  ): Promise<RiskAnomalyOutput> {
    throw new Error('Not implemented yet');
  }
}

export default RiskAnomalyEngine;
