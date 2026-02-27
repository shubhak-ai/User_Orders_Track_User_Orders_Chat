import { BaseEngine } from '../_base/base.engine';
import { ENGINE_NAMES } from '../../shared/constants/engine-names';
import type { EngineInput } from '../../shared/types/engine.types';

/** Placeholder input for PartnerDiscoveryEngine */
export interface PartnerDiscoveryInput {
  [key: string]: unknown;
}

/** Placeholder output for PartnerDiscoveryEngine */
export interface PartnerDiscoveryOutput {
  [key: string]: unknown;
}

/**
 * PartnerDiscoveryEngine
 *
 * Placeholder implementation. Will be replaced with real domain logic.
 */
export class PartnerDiscoveryEngine extends BaseEngine<
  PartnerDiscoveryInput,
  PartnerDiscoveryOutput
> {
  readonly name = ENGINE_NAMES.PARTNER_DISCOVERY;
  readonly version = '0.1.0';

  protected async execute(
    _input: EngineInput<PartnerDiscoveryInput>,
  ): Promise<PartnerDiscoveryOutput> {
    throw new Error('Not implemented yet');
  }
}

export default PartnerDiscoveryEngine;
