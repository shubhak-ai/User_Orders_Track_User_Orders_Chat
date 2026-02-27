import { BaseEngine } from '../_base/base.engine';
import { ENGINE_NAMES } from '../../shared/constants/engine-names';
import type { EngineInput } from '../../shared/types/engine.types';

/** Placeholder input for TrustScoreEngine */
export interface TrustScoreInput {
  [key: string]: unknown;
}

/** Placeholder output for TrustScoreEngine */
export interface TrustScoreOutput {
  [key: string]: unknown;
}

/**
 * TrustScoreEngine
 *
 * Placeholder implementation. Will be replaced with real domain logic.
 */
export class TrustScoreEngine extends BaseEngine<
  TrustScoreInput,
  TrustScoreOutput
> {
  readonly name = ENGINE_NAMES.TRUST_SCORE;
  readonly version = '0.1.0';

  protected async execute(
    _input: EngineInput<TrustScoreInput>,
  ): Promise<TrustScoreOutput> {
    throw new Error('Not implemented yet');
  }
}

export default TrustScoreEngine;
