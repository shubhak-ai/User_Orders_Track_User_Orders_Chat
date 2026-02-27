import { BaseEngine } from '../_base/base.engine';
import { ENGINE_NAMES } from '../../shared/constants/engine-names';
import type { EngineInput } from '../../shared/types/engine.types';

/** Placeholder input for GrowthReferralEngine */
export interface GrowthReferralInput {
  [key: string]: unknown;
}

/** Placeholder output for GrowthReferralEngine */
export interface GrowthReferralOutput {
  [key: string]: unknown;
}

/**
 * GrowthReferralEngine
 *
 * Placeholder implementation. Will be replaced with real domain logic.
 */
export class GrowthReferralEngine extends BaseEngine<
  GrowthReferralInput,
  GrowthReferralOutput
> {
  readonly name = ENGINE_NAMES.GROWTH_REFERRAL;
  readonly version = '0.1.0';

  protected async execute(
    _input: EngineInput<GrowthReferralInput>,
  ): Promise<GrowthReferralOutput> {
    throw new Error('Not implemented yet');
  }
}

export default GrowthReferralEngine;
