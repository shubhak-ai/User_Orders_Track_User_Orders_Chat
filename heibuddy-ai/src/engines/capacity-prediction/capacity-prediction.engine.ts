import { BaseEngine } from '../_base/base.engine';
import { ENGINE_NAMES } from '../../shared/constants/engine-names';
import type { EngineInput } from '../../shared/types/engine.types';

/** Placeholder input for CapacityPredictionEngine */
export interface CapacityPredictionInput {
  [key: string]: unknown;
}

/** Placeholder output for CapacityPredictionEngine */
export interface CapacityPredictionOutput {
  [key: string]: unknown;
}

/**
 * CapacityPredictionEngine
 *
 * Placeholder implementation. Will be replaced with real domain logic.
 */
export class CapacityPredictionEngine extends BaseEngine<
  CapacityPredictionInput,
  CapacityPredictionOutput
> {
  readonly name = ENGINE_NAMES.CAPACITY_PREDICTION;
  readonly version = '0.1.0';

  protected async execute(
    _input: EngineInput<CapacityPredictionInput>,
  ): Promise<CapacityPredictionOutput> {
    throw new Error('Not implemented yet');
  }
}

export default CapacityPredictionEngine;
