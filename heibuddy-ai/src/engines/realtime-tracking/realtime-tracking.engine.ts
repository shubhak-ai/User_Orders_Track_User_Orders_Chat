import { BaseEngine } from '../_base/base.engine';
import { ENGINE_NAMES } from '../../shared/constants/engine-names';
import type { EngineInput } from '../../shared/types/engine.types';

/** Placeholder input for RealtimeTrackingEngine */
export interface RealtimeTrackingInput {
  [key: string]: unknown;
}

/** Placeholder output for RealtimeTrackingEngine */
export interface RealtimeTrackingOutput {
  [key: string]: unknown;
}

/**
 * RealtimeTrackingEngine
 *
 * Placeholder implementation. Will be replaced with real domain logic.
 */
export class RealtimeTrackingEngine extends BaseEngine<
  RealtimeTrackingInput,
  RealtimeTrackingOutput
> {
  readonly name = ENGINE_NAMES.REALTIME_TRACKING;
  readonly version = '0.1.0';

  protected async execute(
    _input: EngineInput<RealtimeTrackingInput>,
  ): Promise<RealtimeTrackingOutput> {
    throw new Error('Not implemented yet');
  }
}

export default RealtimeTrackingEngine;
