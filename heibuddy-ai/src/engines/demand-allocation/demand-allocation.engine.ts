import { BaseEngine } from '../_base/base.engine';
import { ENGINE_NAMES } from '../../shared/constants/engine-names';
import type { EngineInput } from '../../shared/types/engine.types';

/** Placeholder input for DemandAllocationEngine */
export interface DemandAllocationInput {
  [key: string]: unknown;
}

/** Placeholder output for DemandAllocationEngine */
export interface DemandAllocationOutput {
  [key: string]: unknown;
}

/**
 * DemandAllocationEngine
 *
 * Placeholder implementation. Will be replaced with real domain logic.
 */
export class DemandAllocationEngine extends BaseEngine<
  DemandAllocationInput,
  DemandAllocationOutput
> {
  readonly name = ENGINE_NAMES.DEMAND_ALLOCATION;
  readonly version = '0.1.0';

  protected async execute(
    _input: EngineInput<DemandAllocationInput>,
  ): Promise<DemandAllocationOutput> {
    throw new Error('Not implemented yet');
  }
}

export default DemandAllocationEngine;
