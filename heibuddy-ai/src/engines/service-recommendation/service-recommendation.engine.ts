import { BaseEngine } from '../_base/base.engine';
import { ENGINE_NAMES } from '../../shared/constants/engine-names';
import type { EngineInput } from '../../shared/types/engine.types';

/** Placeholder input for ServiceRecommendationEngine */
export interface ServiceRecommendationInput {
  [key: string]: unknown;
}

/** Placeholder output for ServiceRecommendationEngine */
export interface ServiceRecommendationOutput {
  [key: string]: unknown;
}

/**
 * ServiceRecommendationEngine
 *
 * Placeholder implementation. Will be replaced with real domain logic.
 */
export class ServiceRecommendationEngine extends BaseEngine<
  ServiceRecommendationInput,
  ServiceRecommendationOutput
> {
  readonly name = ENGINE_NAMES.SERVICE_RECOMMENDATION;
  readonly version = '0.1.0';

  protected async execute(
    _input: EngineInput<ServiceRecommendationInput>,
  ): Promise<ServiceRecommendationOutput> {
    throw new Error('Not implemented yet');
  }
}

export default ServiceRecommendationEngine;
