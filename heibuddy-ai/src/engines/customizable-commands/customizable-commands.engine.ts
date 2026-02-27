import { BaseEngine } from '../_base/base.engine';
import { ENGINE_NAMES } from '../../shared/constants/engine-names';
import type { EngineInput } from '../../shared/types/engine.types';

/** Placeholder input for CustomizableCommandsEngine */
export interface CustomizableCommandsInput {
  [key: string]: unknown;
}

/** Placeholder output for CustomizableCommandsEngine */
export interface CustomizableCommandsOutput {
  [key: string]: unknown;
}

/**
 * CustomizableCommandsEngine
 *
 * Placeholder implementation. Will be replaced with real domain logic.
 */
export class CustomizableCommandsEngine extends BaseEngine<
  CustomizableCommandsInput,
  CustomizableCommandsOutput
> {
  readonly name = ENGINE_NAMES.CUSTOMIZABLE_COMMANDS;
  readonly version = '0.1.0';

  protected async execute(
    _input: EngineInput<CustomizableCommandsInput>,
  ): Promise<CustomizableCommandsOutput> {
    throw new Error('Not implemented yet');
  }
}

export default CustomizableCommandsEngine;
