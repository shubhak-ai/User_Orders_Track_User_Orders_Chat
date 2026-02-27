import { BaseEngine } from '../_base/base.engine';
import { ENGINE_NAMES } from '../../shared/constants/engine-names';
import type { EngineInput } from '../../shared/types/engine.types';

/** Placeholder input for CustomerSupportEngine */
export interface CustomerSupportInput {
  [key: string]: unknown;
}

/** Placeholder output for CustomerSupportEngine */
export interface CustomerSupportOutput {
  [key: string]: unknown;
}

/**
 * CustomerSupportEngine
 *
 * Placeholder implementation. Will be replaced with real domain logic.
 */
export class CustomerSupportEngine extends BaseEngine<
  CustomerSupportInput,
  CustomerSupportOutput
> {
  readonly name = ENGINE_NAMES.CUSTOMER_SUPPORT;
  readonly version = '0.1.0';

  protected async execute(
    _input: EngineInput<CustomerSupportInput>,
  ): Promise<CustomerSupportOutput> {
    throw new Error('Not implemented yet');
  }
}

export default CustomerSupportEngine;
