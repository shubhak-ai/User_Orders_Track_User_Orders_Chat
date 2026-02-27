import { BaseEngine } from '../_base/base.engine';
import { ENGINE_NAMES } from '../../shared/constants/engine-names';
import type { EngineInput } from '../../shared/types/engine.types';

/** Placeholder input for AutomationDecisionEngine */
export interface AutomationDecisionInput {
  [key: string]: unknown;
}

/** Placeholder output for AutomationDecisionEngine */
export interface AutomationDecisionOutput {
  [key: string]: unknown;
}

/**
 * AutomationDecisionEngine
 *
 * Placeholder implementation. Will be replaced with real domain logic.
 */
export class AutomationDecisionEngine extends BaseEngine<
  AutomationDecisionInput,
  AutomationDecisionOutput
> {
  readonly name = ENGINE_NAMES.AUTOMATION_DECISION;
  readonly version = '0.1.0';

  protected async execute(
    _input: EngineInput<AutomationDecisionInput>,
  ): Promise<AutomationDecisionOutput> {
    throw new Error('Not implemented yet');
  }
}

export default AutomationDecisionEngine;
