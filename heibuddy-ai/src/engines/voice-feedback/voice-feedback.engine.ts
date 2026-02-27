import { BaseEngine } from '../_base/base.engine';
import { ENGINE_NAMES } from '../../shared/constants/engine-names';
import type { EngineInput } from '../../shared/types/engine.types';

/** Placeholder input for VoiceFeedbackEngine */
export interface VoiceFeedbackInput {
  [key: string]: unknown;
}

/** Placeholder output for VoiceFeedbackEngine */
export interface VoiceFeedbackOutput {
  [key: string]: unknown;
}

/**
 * VoiceFeedbackEngine
 *
 * Placeholder implementation. Will be replaced with real domain logic.
 */
export class VoiceFeedbackEngine extends BaseEngine<
  VoiceFeedbackInput,
  VoiceFeedbackOutput
> {
  readonly name = ENGINE_NAMES.VOICE_FEEDBACK;
  readonly version = '0.1.0';

  protected async execute(
    _input: EngineInput<VoiceFeedbackInput>,
  ): Promise<VoiceFeedbackOutput> {
    throw new Error('Not implemented yet');
  }
}

export default VoiceFeedbackEngine;
