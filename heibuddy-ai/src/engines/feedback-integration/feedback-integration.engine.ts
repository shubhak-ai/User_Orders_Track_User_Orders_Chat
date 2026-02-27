import { BaseEngine } from '../_base/base.engine';
import { ENGINE_NAMES } from '../../shared/constants/engine-names';
import type { EngineInput } from '../../shared/types/engine.types';

/** Placeholder input for FeedbackIntegrationEngine */
export interface FeedbackIntegrationInput {
  [key: string]: unknown;
}

/** Placeholder output for FeedbackIntegrationEngine */
export interface FeedbackIntegrationOutput {
  [key: string]: unknown;
}

/**
 * FeedbackIntegrationEngine
 *
 * Placeholder implementation. Will be replaced with real domain logic.
 */
export class FeedbackIntegrationEngine extends BaseEngine<
  FeedbackIntegrationInput,
  FeedbackIntegrationOutput
> {
  readonly name = ENGINE_NAMES.FEEDBACK_INTEGRATION;
  readonly version = '0.1.0';

  protected async execute(
    _input: EngineInput<FeedbackIntegrationInput>,
  ): Promise<FeedbackIntegrationOutput> {
    throw new Error('Not implemented yet');
  }
}

export default FeedbackIntegrationEngine;
