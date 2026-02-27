import { BaseEngine } from '../_base/base.engine';
import { ENGINE_NAMES } from '../../shared/constants/engine-names';
import type { EngineInput } from '../../shared/types/engine.types';

/** Placeholder input for RouteOptimizationEngine */
export interface RouteOptimizationInput {
  [key: string]: unknown;
}

/** Placeholder output for RouteOptimizationEngine */
export interface RouteOptimizationOutput {
  [key: string]: unknown;
}

/**
 * RouteOptimizationEngine
 *
 * Placeholder implementation. Will be replaced with real domain logic.
 */
export class RouteOptimizationEngine extends BaseEngine<
  RouteOptimizationInput,
  RouteOptimizationOutput
> {
  readonly name = ENGINE_NAMES.ROUTE_OPTIMIZATION;
  readonly version = '0.1.0';

  protected async execute(
    _input: EngineInput<RouteOptimizationInput>,
  ): Promise<RouteOptimizationOutput> {
    throw new Error('Not implemented yet');
  }
}

export default RouteOptimizationEngine;
