import { BaseEngine } from '../_base/base.engine';
import { ENGINE_NAMES } from '../../shared/constants/engine-names';
import type { EngineInput } from '../../shared/types/engine.types';

/** Placeholder input for VoiceCommandEngine */
export interface VoiceCommandInput {
  [key: string]: unknown;
}

/** Placeholder output for VoiceCommandEngine */
export interface VoiceCommandOutput {
  [key: string]: unknown;
}

/**
 * VoiceCommandEngine
 *
 * Placeholder implementation. Will be replaced with real domain logic.
 */
export class VoiceCommandEngine extends BaseEngine<
  VoiceCommandInput,
  VoiceCommandOutput
> {
  readonly name = ENGINE_NAMES.VOICE_COMMAND;
  readonly version = '0.1.0';

  protected async execute(
    _input: EngineInput<VoiceCommandInput>,
  ): Promise<VoiceCommandOutput> {
    throw new Error('Not implemented yet');
  }
}

export default VoiceCommandEngine;
