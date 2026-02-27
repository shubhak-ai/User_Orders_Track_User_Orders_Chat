import { BaseEngine } from '../_base/base.engine';
import { ENGINE_NAMES } from '../../shared/constants/engine-names';
import type { EngineInput } from '../../shared/types/engine.types';

/** Placeholder input for AdvertisingEngine */
export interface AdvertisingInput {
  [key: string]: unknown;
}

/** Placeholder output for AdvertisingEngine */
export interface AdvertisingOutput {
  [key: string]: unknown;
}

/**
 * AdvertisingEngine
 *
 * Placeholder implementation. Will be replaced with real domain logic.
 */
export class AdvertisingEngine extends BaseEngine<
  AdvertisingInput,
  AdvertisingOutput
> {
  readonly name = ENGINE_NAMES.ADVERTISING;
  readonly version = '0.1.0';

  protected async execute(
    _input: EngineInput<AdvertisingInput>,
  ): Promise<AdvertisingOutput> {
    throw new Error('Not implemented yet');
  }
}

export default AdvertisingEngine;
